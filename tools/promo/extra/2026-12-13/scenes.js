// Tages-Clip 13.12. – Frage „Welcher Vogel bringt deine Beute heim?“ (Magische Vögel & Voliere aus 6.2, bisher nie gezeigt):
// Endlose Lande (Wiese), Held steht, je Vogelart die echte Flug-Animation aus js/voegel.js (VG.fly – dieselbe, die birdSend auslöst)
// Daten (Name, Plätze) aus BIRDS. Kein Versand im Clip, nur der Abflug.
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1213 BASE=http://localhost:8766/ node scenes.js [spatz,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1213';
const BASE = process.env.BASE || 'http://localhost:8766/';
const LISTE = ['spatz', 'taube', 'rabe', 'eule', 'phoenix'];
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1213, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  const ort = await ev(() => {
    activateChar(3); lBegin(); window.__txtNo = /./;
    let f = null; for (let r = 4; r < 1200 && !f; r += 6) for (let a = 0; a < 24 && !f; a++) { const R = lRegAtC(Math.cos(a / 24 * 6.283) * r, Math.sin(a / 24 * 6.283) * r); if (R.biome === 'wiese') f = [R.sx, R.sy]; }
    const CALM = () => { LW.huntT = 1e9; LW.rivT = 1e9; for (const e of enemies) e.dead = true; enemies = []; LW.hurtT = -99; };
    window.__calm = CALM;
    lTeleport(f[0] * LCK + LOFF, f[1] * LCK + LOFF); CALM(); P.inv = 1e9; __vp(3.6); for (let i = 0; i < 60; i++) { LW.tick = 0; __step(1); CALM(); } P.face = 1; __snap();
    return f;
  });
  const info = {};
  for (const k of LISTE) {
    if (!R.want(k)) continue;
    info[k] = await ev(k => ({ n: BIRDS[k].n, slots: BIRDS[k].slots }), k);
    await R.cap(k, 46, `i => { __calm(); P.inv = 1e9; keys.KeyD = keys.KeyA = keys.KeyW = keys.KeyS = keys.KeyJ = false; P.face = 1; if (i === 4) { VG.fly.push({ k: '${k}', t0: T, x: P.x, y: P.y, dir: 1 }); birdChirp('${k}'); } }`);
  }
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify({ ort, info }));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
