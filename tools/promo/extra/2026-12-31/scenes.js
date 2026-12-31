// Tages-Clip 31.12. – Silvester „Welches Feuerwerk ist deins? 1–4“: die Ultimativen der vier Klassen mit Meisterschaft Stufe 50 (Legende) in der dunklen
// Schattenzitadelle (Akt 7). ult0 Ritterin, ult1 Magier, ult2 Assassine, ult3 Bogenschützin. Bild 0–39 Ruhe vor dem Countdown, bei Bild 40 wird die Ultimative gezündet.
// Helden unverwundbar, Gegner nachgefüllt, Wut für die Aufnahme voll. Namen der Fähigkeiten → raw/info<k>.json
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1231 BASE=http://localhost:8766/ node scenes.js [assets,ult0,ult1,ult2,ult3]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1231';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1231, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => { window.__txtNo = /./; });
  for (const k of [0, 1, 2, 3]) {
    if (!R.want('ult' + k)) continue;
    const info = await ev(k => {
      __seed(3100 + k); const kinds = (BIOME_EN[biomeOf(7).key] || []).filter(q => EN[q]).slice(0, 4);
      __fight(k, 7, kinds.concat(kinds), { keepN: 9, dist: 52, tanky: 1.5 }); const u = CLASSES[P.cls].ult; P.mastery = P.mastery || {}; P.mastery[u] = MCUM[50]; P.lv = 80; computeStats(); P.hp = P.st.hp;
      __vp(2.9); __step(3); __snap(); return { u, n: SKILLS[u].n, kl: CLASSES[P.cls].name, lv: mastLv(u) };
    }, k);
    await R.cap('ult' + k, 120, `i => { P.inv = 0; if (i < 40) { P.inv = 99; __off(); for (const e of enemies) { e.st = e.st === 'spawn' ? e.st : 'move'; e.stun = .2; } } else { __keep(0); P.inv = 0; P.hp = P.st.hp; keys.KeyJ = i > 60; } if (i === 40) { P.rage = 100; doUlt(); } }`);
    fs.writeFileSync(`${OUT}/raw/info${k}.json`, JSON.stringify(info)); console.log(JSON.stringify(info));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
