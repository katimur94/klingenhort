// Tages-Clip 15.12. – Meme „Ich: kurz AFK … / Mein Begleiter:“ (Begleiter aus 5.0/6.4): die Ritterin steht still (keine Taste, kein Angriff),
// der Jungdrache (LV 100) kämpft allein – echter Kampf in Akt 4 (Glutfeste). Held unverwundbar (P.inv), damit er stehen bleiben kann.
// Zähler: wie viele Gegner der Begleiter besiegt (Gegner, die sterben, während der Held nicht angreift) – je Bild in raw/afk/log.json
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1215 BASE=http://localhost:8766/ node scenes.js
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1215';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1215, base: BASE });
  const { ev } = R;
  await R.assets();
  const info = await ev(() => {
    __seed(15); window.__txtNo = /^\d+$/; const M = petM(); M.list.length = 0; M.act = null;
    const p = petGive('jungdrache', { lv: 100, gn: [80, 80, 80, 80, 80] }); p.nw = 0; window.__pet = p;
    __vp(3.8); __fight(0, 4, ['imp', 'chort', 'imp', 'glutschleim'], { keepN: 5, dist: 44 }); window.__camDX = 0; window.__camDY = -4;
    M.act = p.id; computeStats(); petPlace(false); __step(6); __snap();
    window.__lebend = new Set(enemies.filter(e => !e.dead)); window.__kills = 0; window.__log = [];
    return { n: PET_SP.jungdrache.n, lv: p.lv };
  });
  await R.cap('afk', 160, `i => { P.inv = 1; P.hp = P.st.hp; keys.KeyJ = keys.KeyA = keys.KeyD = keys.KeyW = keys.KeyS = false; __pet.xp = 0; PET_RT.cd = Math.min(PET_RT.cd, .3); if (i % 40 === 10) PET_RT.spc = 0;
    for (const e of __lebend) if (e.dead || e.hp <= 0) { __kills++; __lebend.delete(e); }
    for (const e of enemies) if (!e.dead && e.hp > 0) __lebend.add(e);
    if (enemies.filter(e => !e.dead).length < 4 && i < 140) { const a = Math.random() * 6.283; spawnEnemy(pick(__kinds), { x: P.x + Math.cos(a) * 50, y: P.y + Math.sin(a) * 34, instant: true }); }
    __log.push(__kills); }`);
  fs.writeFileSync(OUT + '/raw/afk/log.json', JSON.stringify(await ev(() => __log)));
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
