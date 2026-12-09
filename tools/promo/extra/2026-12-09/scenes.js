// Tages-Clip 09.12. – Meme „Der erste Boss … der letzte Boss“: echte Boss-Räume, Held spielt selbst (Bot wie am 24.11.)
// erst:  Akt 1 (Kerker), Boss des Akts, Ritterin LV 15
// letzt: Akt 9 (Sturmgipfel), Sturmkönig Aerok, dieselbe Ritterin auf LV 15 – kein Schutz, echter Schaden (Leben je Bild in log.json)
// Kamera: Mitte zwischen Held und Boss (beide im Bild)
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1209 BASE=http://localhost:8766/ node scenes.js [erst,letzt]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1209';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1209, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    window.__txtNo = null;
    window.__boss = () => enemies.find(e => e.boss && !e.dead);
    window.__bot = i => {
      const B = __boss(); let t = B, d = 1e9;
      for (const e of enemies) if (!e.dead && e.st !== 'spawn') { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < d && (!B || e === B || q < 40)) { d = q; t = e; } }
      keys.KeyW = keys.KeyA = keys.KeyS = keys.KeyD = false; keys.KeyJ = false;
      if (!t) return;
      const dx = t.x - P.x, dy = t.y - P.y, dd = Math.hypot(dx, dy);
      if (dd > 22) { keys.KeyD = dx > 6; keys.KeyA = dx < -6; keys.KeyS = dy > 6; keys.KeyW = dy < -6; }
      keys.KeyJ = dd < 40;
      for (let s = 0; s < 3; s++) if (P.cds[s] <= 0 && dd < 50 && i % 7 === s) useSkill(s);
      if (P.rage >= 100 && dd < 60) doUlt();
      if (P.hp < P.st.hp * .4 && P.potions > 0 && i % 30 === 0) usePotion && usePotion();
    };
    window.__raum = (act, lv) => { activateChar(0); P.lv = lv; P.act = act; P.maxAct = 9; P.map = genMap(act); computeStats(); P.hp = P.st.hp; P.potions = 3;
      __vp(3); startRoom('boss', 6); hideOverlay(); setState('play'); __off();
      for (let i = 0; i < 2400 && !__boss(); i++) { __bot(i); P.hp = P.st.hp; __step(1); }   // Vorwelle (nicht im Clip): Leben voll für den Boss
      P.hp = P.st.hp; __snap(); window.__log = []; const B = __boss(); return { boss: B && B.name, act, lv, maxHp: B && B.maxHp }; };
  });
  const info = {};
  for (const [name, act, lv, n] of [['erst', 1, 15, 110], ['letzt', 9, 15, 330]]) {
    if (!R.want(name)) continue;
    info[name] = await ev(([a, l]) => { __seed(a * 3); return __raum(a, l); }, [act, lv]);
    await R.cap(name, n, `i => { __bot(i); const B = enemies.find(e => e.boss); if (B && !B.dead) { window.__camDX = (B.x - P.x) / 2; window.__camDY = (B.y - P.y) / 2; } __log.push({ bh: B ? Math.max(0, B.hp / B.maxHp) : 0, ph: Math.max(0, P.hp / P.st.hp), dead: state !== 'play' }); }`);
    info[name].log = await ev(() => __log);
  }
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
