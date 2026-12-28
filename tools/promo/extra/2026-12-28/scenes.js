// Tages-Clip 28.12. – Vorher/Nachher „Saison 2: Stufe 0 → 15 → 30“ (Saison 2 läuft seit 21.12., Aussehen seit 7.3 in js/data.js: c_saison2, a_saison2):
// lauf:  Ritterin mit schlichter Ausrüstung läuft durch den Frostgipfel (Akt 5, ohne Gegner), ohne Umhang; ab Bild 50 mit Wintermantel (Pass-Stufe 15),
//        ab Bild 100 dazu mit Aura (Stufe 30). Das Aussehen wird für die Aufnahme umgeschaltet, Mantel und Aura sind die echten Belohnungen.
// pass:  echter Saison-Pass; Stufe 15 wird mit dem echten Knopf „Abholen“ geholt (Punktestand für die Aufnahme auf Stufe 15 gesetzt) → info.json
// klasse0–3: jede der vier Klassen mit Mantel und Aura
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1228 BASE=http://localhost:8766/ node scenes.js [assets,lauf,pass,klasse0,klasse1,klasse2,klasse3]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1228';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1228, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    window.__txtNo = /^\d+$/;
    window.__kleid = st => { P.look.cape = -1; P.look.wings = null; P.look.ccape = st >= 15 ? 'c_saison2' : null; P.look.aura = st >= 30 ? 'a_saison2' : null; P.look = lookOf(P); };
    // Held k mit schlichter Ausrüstung (kein Leuchten, kein großer Zweihänder), damit man den Umhang sieht
    window.__ort = (sd, k, zoom, st) => {
      __seed(sd); __vp(zoom); __fight(k, 5, [], {}); enemies.length = 0; const b = ['sword', 'staff', 'dagger', 'bow'][k];
      P.gear.weapon = makeItem({ slot: 'weapon', base: b, form: WFORM[b][0].id, tier: 2, rar: 0 }); P.gear.armor = makeItem({ slot: 'armor', base: 'armor', tier: 2, rar: 0 }); P.gear.helm = null;
      P.lv = 40; computeStats(); __kleid(st); P.inv = 0; __step(6); __snap();
    };
    window.__geh = i => { G.phase = 'ruhe'; P.inv = 0; enemies.length = 0; __off(); const r = Math.floor((i + 13) / 25) % 2 === 0; keys.KeyD = r; keys.KeyA = !r; };
  });
  if (R.want('lauf')) {
    await ev(() => __ort(21, 0, 8.5, 0));
    await R.cap('lauf', 155, `i => { __geh(i); const st = i === 50 ? 15 : i === 100 ? 30 : 0; if (st) { __kleid(st); rings.push({ x: P.x, y: P.y, r: 4, max: 50, life: .5, max2: .5, col: st === 15 ? '#ffffff' : '#ff6a5a' }); } }`);
  }
  for (const k of [0, 1, 2, 3]) if (R.want('klasse' + k)) { await ev(k => __ort(40 + k, k, 6.5, 30), k); await R.cap('klasse' + k, 52, `i => __geh(i)`); }
  if (R.want('pass')) {
    await ev(() => { __off(); activateChar(0); P.lv = 40; SAVE.meta.cos = SAVE.meta.cos.filter(k => !/saison2/.test(k)); const M = szM(); M.cl = Array.from({ length: 14 }, (_, i) => i + 1); M.xp = 0; for (let s = 1; s <= 15; s++) M.xp += szNeed(s); M.xp += 120; G = null; openMap(); szOpen('map'); });
    const zeig = () => ev(() => { const c = document.querySelectorAll('.szc')[14]; c.scrollIntoView({ block: 'center' }); });
    await zeig(); const d = R.dir('pass');
    const vor = await ev(() => SAVE.meta.cos.includes('c_saison2'));
    for (const n of ['vor', 'nach']) { if (n === 'nach') { await page.locator('.szc').nth(14).locator('button').click(); await zeig(); } await page.waitForTimeout(150); await page.screenshot({ path: `${d}/${n}.jpg`, type: 'jpeg', quality: 92 }); }
    const box = await page.locator('.szc').nth(14).boundingBox();
    const info = await ev(() => ({ no: szNo(), tage: szDaysLeft(), hat: SAVE.meta.cos.includes('c_saison2'), cl: szM().cl.length, txt: document.querySelectorAll('.szc')[14].innerText, r30: JSON.stringify(szReward(30, 40)) }));
    fs.writeFileSync(d + '/info.json', JSON.stringify({ vor, box, ...info })); console.log(JSON.stringify({ vor, box, ...info }));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
