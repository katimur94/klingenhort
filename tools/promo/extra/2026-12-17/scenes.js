// Tages-Clip 17.12. – Challenge „Wie viele Gegner in 10 Sekunden?“: Held 1 (activateChar(1)) in Akt 3 (Knochengruft), echter Kampf, Bot greift an,
// Fähigkeiten und Ultimative nur, wenn sie im Spiel bereit sind (keine verkürzten Abklingzeiten), Gegner werden nachgefüllt. Zähler = Gegner, die in den 10 s sterben (je Bild in raw/kampf/log.json).
// Held unverwundbar (P.inv), Aufnahme genau 300 Bilder = 10 s Echtzeit.
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1217 BASE=http://localhost:8766/ node scenes.js
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1217';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1217, base: BASE });
  const { ev } = R;
  await R.assets();
  const info = await ev(() => {
    __seed(17); window.__txtNo = /^\d+$/;
    __vp(3.2); __fight(1, 3, ['skeleton', 'zombie', 'geist', 'skelarcher'], { keepN: 9, dist: 46 }); P.lv = 50; computeStats(); P.hp = P.st.hp; __step(4); __snap();
    window.__lebend = new Set(enemies.filter(e => !e.dead)); window.__kills = 0; window.__log = [];
    return { cls: P.cls, name: CLASSES[P.cls].name, lv: P.lv };
  });
  await R.cap('kampf', 300, `i => { P.inv = 1; P.hp = P.st.hp; keys.KeyJ = true; const t = T * .6; keys.KeyD = Math.cos(t) > .4; keys.KeyA = Math.cos(t) < -.4; keys.KeyS = Math.sin(t) > .6; keys.KeyW = Math.sin(t) < -.6;
    if (enemies.filter(e => !e.dead).length < 9) { const a = Math.random() * 6.283; spawnEnemy(pick(__kinds), { x: P.x + Math.cos(a) * 60, y: P.y + Math.sin(a) * 40, instant: true }); }
    if (P.rage >= 100) doUlt(); for (let s = 0; s < 3; s++) if (P.cds[s] <= 0) useSkill(s);
    for (const e of __lebend) if (e.dead || e.hp <= 0) { __kills++; __lebend.delete(e); } for (const e of enemies) if (!e.dead && e.hp > 0) __lebend.add(e); __log.push(__kills); }`);
  fs.writeFileSync(OUT + '/raw/kampf/log.json', JSON.stringify(await ev(() => __log)));
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
