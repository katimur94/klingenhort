// Tages-Clip „Tour durch mein Versteck“ (schneller Schnitt, jede Station kurz): Versteck voll ausgebaut (jede Station auf ihrer Höchststufe –
// so, wie man sie im Spiel ausbauen kann), die Ritterin läuft je Station ein Stück davor entlang. Namen und Stufen aus BUILD (raw/info.json).
// Aufruf: PROMO_OUT=/tmp/klingenhort-tour BASE=http://localhost:8766/ node scenes.js
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-tour';
const BASE = process.env.BASE || 'http://localhost:8766/';
const ST = ['schmiede', 'alchemie', 'tempel', 'mine', 'garten', 'voliere', 'bibliothek', 'training'];
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 3, base: BASE });
  const { ev } = R;
  await R.assets();
  await ev(() => { __off(); __seed(5); activateChar(0); SAVE.meta.hide.intro = true; const b = SAVE.meta.hide.b; SAVE.meta.hide.q = [];
    for (const k in BUILD) if (!BUILD[k].fixed) b[k] = BUILD[k].lv.length; P.map = genMap(5); enterHideout(); __vp(4); P.inv = 1; __step(30); });
  const info = [];
  for (const id of ST) {
    info.push(await ev(id => { const p = hidePos(id); P.x = p.x - 26; P.y = p.y + 22; P.vx = P.vy = 0; window.__camDY = -10; __step(2); __snap(); return { id, n: BUILD[id].n, lv: SAVE.meta.hide.b[id], max: BUILD[id].lv.length, tot: hideTotal() }; }, id));
    await R.cap(id, 24, `i => { P.inv = 1; keys.KeyJ = false; keys.KeyD = i < 18; keys.KeyW = keys.KeyS = keys.KeyA = false; }`);
  }
  await ev(() => __off());
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info)); console.log(JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
