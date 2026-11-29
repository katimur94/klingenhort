// Tages-Clip „Welchen Begleiter nimmst du? 1–4“ (Frage-Format, Begleiter aus 5.0/6.4): vier echte Begleiter im Kampf neben der Ritterin
// b0 Jungdrache (Feuer) · b1 Mimikchen (beißt, sieht aus wie eine Truhe) · b2 Leuchtqualle (Blitz) · b3 Höllenhund (legendär) – je LV 60, Spezialangriff im Bild
// Aufruf: PROMO_OUT=/tmp/klingenhort-begleiter BASE=http://localhost:8766/ node scenes.js [b0,b1,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-begleiter';
const BASE = process.env.BASE || 'http://localhost:8766/';
const SETS = [['jungdrache', ['imp', 'chort', 'lavadaemon', 'imp'], 8], ['mimik', ['skeleton', 'zombie', 'geist', 'skeleton'], 7], ['qualle', ['icez', 'eisgeist', 'frostoger', 'icez'], 5], ['hoellenhund', ['orc', 'berserker', 'ogre', 'orc'], 4]];
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 29, base: BASE });
  const { ev } = R;
  await R.assets();
  const info = [];
  for (let i = 0; i < SETS.length; i++) {
    const [art, kinds, act] = SETS[i], nm = 'b' + i; if (!R.want(nm)) continue;
    info.push(await ev(([art, kinds, act, i]) => {
      __seed(29 + i); window.__txtNo = /^\d+$/; const M = petM(); M.list.length = 0; M.act = null;
      const p = petGive(art, { lv: 60, gn: [70, 70, 70, 70, 70] }); p.nw = 0; window.__pet = p;
      __vp(4); __fight(0, act, kinds, { keepN: 4, dist: 38, tanky: 3 }); window.__camDX = -12; window.__camDY = 2;
      M.act = p.id; computeStats(); petPlace(false); __keep(0); __step(10); __snap();
      return { art, n: PET_SP[art].n, t: PET_SP[art].t };
    }, [art, kinds, act, i]));
    await R.cap(nm, 66, `i => { __keep(0); keys.KeyJ = i % 20 < 12; window.__pet.xp = 0; PET_RT.cd = Math.min(PET_RT.cd, .3); if (i % 30 === 6) PET_RT.spc = 0; }`);
    // echtes Bild aus dem Begleiter-Menü (Charakter → Begleiter), mehrere Bilder für die Animation
    { const d = R.dir(nm + 'p'); await R.ev(() => { petView = window.__pet.id; openChar('pet'); });
      for (let j = 0; j < 6; j++) { await R.page.waitForTimeout(120); await R.page.locator('.petprev').first().screenshot({ path: `${d}/${j}.png` }); }
      await R.ev(() => { hideOverlay(); state = 'play'; }); }
  }
  if (info.length) fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info));
  console.log(JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
