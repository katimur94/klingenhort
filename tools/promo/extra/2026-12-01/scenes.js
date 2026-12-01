// Meme-Clip „Der Boss dachte, ich wäre neu“ (Instant-Replay-Format): echter Übungskampf aus dem Boss-Kodex, Mechanik „Todessprung“
// Der Boss springt dorthin, wo der Held steht (Schatten am Boden) – der Bot läuft raus, der Boss landet ins Leere. Kein Eingriff in den Kampf
// (Bot aus ../2026-11-10b/bot.js, keine Unverwundbarkeit). Aufgenommen ab der Ansage, bis ein Ausweichen ohne Treffer im Kasten ist.
// Aufruf: PROMO_OUT=/tmp/klingenhort-replay BASE=http://localhost:8766/ node scenes.js
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-replay';
const BASE = process.env.BASE || 'http://localhost:8766/';
const N = 75;
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1, base: BASE });
  const { ev, page } = R;
  await R.assets();
  await ev(require('../2026-11-10b/bot.js'));
  // Boss mit Todessprung (wenige andere Mechaniken)
  const id = await ev(() => { for (let i = 300; i < 900; i++) { const B = bossDef(i); const m = (B.m || B.mech || []).map(x => x.k || x); if (m.includes('leap') && m.length <= 3) return i; } return -1; });
  console.log('Boss', id, await ev(id => JSON.stringify(bossDef(id).m || bossDef(id).mech), id));
  let info = null;
  for (let take = 1; take <= 10 && !info; take++) {
    await ev(([s, id]) => { __setup(s, { id, react: .55, roll: .45, zoom: 3.4 }); window.__txtNo = /^-?\d+$|SCHWÄCHE|RESIST/; }, [take + 100, id]);
    const found = await ev(() => { for (let i = 0; i < 2000; i++) { __bot(i); __step(1); if (state !== 'play') return false; if (BZ.call && /TODESSPRUNG/.test(BZ.call.s) && BZ.call.t > 1.55) return true; } return false; });
    if (!found) { console.log('take', take, 'kein Sprung'); continue; }
    const d = R.dir('sprung'), log = [];
    for (let i = 0; i < N; i++) {
      log.push(await ev(i => { __bot(i); __step(1); const b = enemies.find(e => e.boss); return { hp: P.hp / P.st.hp, roll: P.roll > 0 ? 1 : 0, px: P.x, py: P.y, bx: b ? b.x : 0, by: b ? b.y : 0, z: b && b.z ? b.z : 0, fx: BZ.fx.filter(z => z.k === 'c').length }; }, i));
      await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
    }
    const hit = log.findIndex((x, i) => i && x.hp < log[i - 1].hp - .01);
    console.log('take', take, 'Treffer', hit, 'Rolle', log.findIndex(x => x.roll));
    const rl = log.findIndex(x => x.roll), mv = Math.hypot(log[N - 1].px - log[0].px, log[N - 1].py - log[0].py);
    if (hit < 0 && rl >= 0) info = { take, id, log, roll: rl, mv };
  }
  if (info) { info.boss = await ev(id => { const B = bossDef(id); return { name: B.name, band: bossRankName(id) }; }, id); fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info)); }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(info && !errs.length ? 0 : 1);
})();
