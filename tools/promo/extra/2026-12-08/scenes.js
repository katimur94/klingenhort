// Tages-Clip 08.12. – „9 Akte in 11 Sekunden“ (Tempo-Schnitt wie am 08.11., diesmal die Akte der Kampagne): je Akt ein echter Kampfraum
// mit den Lieblings-Gegnern seines Bioms (BIOME_EN, wie biomeFav im Spiel), Held kämpft kurz (__keep)
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1208 BASE=http://localhost:8766/ node scenes.js [akt1,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1208';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1208, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => { window.__txtNo = /^\d+$/; });
  const info = {};
  for (let a = 1; a <= 9; a++) {
    if (!R.want('akt' + a)) continue;
    info[a] = await ev(a => {
      __seed(a * 11); const st = (a - 1) * 7 + 3;
      const kinds = (BIOME_EN[biomeOf(a).key] || []).filter(k => EN[k] && EN[k].from <= st + 4).slice(0, 4);
      __vp(3.2); __fight(3, a, kinds, { keepN: 6, dist: 44 }); P.lv = 100; computeStats(); P.hp = P.st.hp; __step(14);
      return { biome: biomeOf(a).name, kinds, names: kinds.map(k => EN[k].name) };
    }, a);
    await R.cap('akt' + a, 30, `i => { __keep(.7); }`);
  }
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
