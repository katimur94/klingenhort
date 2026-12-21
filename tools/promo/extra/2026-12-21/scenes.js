// Tages-Clip 21.12. – Frage „Wen wirbst du an? 1 Schwertkämpfer · 2 Fernkämpfer“ (Söldnertrupp aus 7.2, js/banner.js):
// wahl:   echte Seitenwahl vor der Kriegsschlacht mit dem Abschnitt Söldnertrupp (Preise aus bnPreis)
// klinge: Kriegsschlacht Aurelien gegen Karth mit zwei angeworbenen Schwertkämpfern (bnWerben('klinge') ×2)
// fern:   dieselbe Schlacht mit zwei Fernkämpfern (bnWerben('schuetze') ×2)
// Held kämpft normal (nur Grundangriff, keine verkürzten Abklingzeiten), unverwundbar für die Aufnahme.
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1221 BASE=http://localhost:8766/ node scenes.js [assets,wahl,klinge,fern]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1221';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1221, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    window.__txtNo = /^\d+$/;
    activateChar(0); P.lv = 40; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp; SAVE.meta.krieg.pro = 1; P.gold += 20000;
    const M = krM(); M.sg = 10; M.ch.a2_wahl = 1; M.bn = { a: 4, b: 1, z: 3 }; M.tr = { h: [], g: 0 };
    window.__keys = (w, a, s, d, j) => { keys.KeyW = !!w; keys.KeyA = !!a; keys.KeyS = !!s; keys.KeyD = !!d; keys.KeyJ = !!j; };
    window.__hold = () => { P.inv = 1; P.hp = P.st.hp; P.res = P.st.resMax; KR.moral = Math.max(KR.moral, 64); if (KR.ziel === 'linie') KR.zt = Math.max(KR.zt, 48); };
    window.__cam = (x, y) => { window.__camDX = x - P.x; window.__camDY = y - P.y + 10; };
    window.__kampf = (cx, cy, rad) => { let b = null, d = 1e9; for (const e of enemies) if (e.kr && !e.dead && !e.mach) { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < d && Math.hypot(e.x - cx, e.y - cy) < rad) { d = q; b = e; } }
      const tx = b ? b.x : cx, ty = b ? b.y + 4 : cy, dx = tx - P.x, dy = ty - P.y, n = b ? 18 : 5, far = Math.hypot(dx, dy) > n; __keys(far && dy < -4, far && dx < -4, far && dy > 4, far && dx > 4, !!b && d < 60); return b; };
    window.__schlacht = (art, sd) => { G = null; __seed(sd); __vp(3); KR.row = 3; krM().tr = { h: [], g: 0 }; bnWerben(art); bnWerben(art);
      startRoom('krieg', 3, { krSeite: 'aurelien', krFeind: 'karth', krZiel: 'linie' }); vrWetter('klar', 'tag'); VR.hh = 0; __off();
      for (let i = 0; i < 150; i++) { __hold(); __step(1); } const p = krPos(.42, .5); P.x = p.x; P.y = p.y; for (const u of BN.list) { u.x = P.x - 14; u.y = P.y + (u === BN.list[0] ? -14 : 14); } __snap(); window.__c = [p.x, p.y]; };
  });
  if (R.want('wahl')) {
    const info = await ev(() => { krM().tr = { h: [], g: 0 }; krWahl(3); const b = document.querySelector('[data-act="bn_werben"]'); if (b) b.scrollIntoView({ block: 'center' }); return { preis: bnPreis(), knopf: b && b.textContent }; });
    const d = R.dir('wahl'); for (let i = 0; i < 4; i++) { await page.waitForTimeout(40); await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }); }
    fs.writeFileSync(d + '/info.json', JSON.stringify(info));
  }
  for (const [name, art, sd] of [['klinge', 'klinge', 3], ['fern', 'schuetze', 4]]) {
    if (!R.want(name)) continue;
    await ev(([art, sd]) => __schlacht(art, sd), [art, sd]);
    await R.cap(name, 100, `i => { __hold(); __kampf(__c[0] + 30, __c[1], 80); __cam(__c[0] + 10, __c[1] - 6); }`);
    fs.writeFileSync(OUT + '/raw/' + name + '/info.json', JSON.stringify(await ev(() => ({ trupp: BN.list.map(u => [u.bnS, u.def && u.def.name, u.dead ? 'tot' : 'lebt']) }))));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
