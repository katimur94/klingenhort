// Tages-Clip 24.12. – Fund-Clip „Bescherung!“: die fünf Truhenarten der Endlosen Lande (LCH: Holz, Eisen, Gold, verschlossen, verflucht) im Schneefeld.
// Die Truhen sind für die Aufnahme in einer Reihe aufgestellt (freier Streifen im echten Schneefeld), sie öffnen sich wie im Spiel von selbst, wenn man nah dran ist
// (lOpenSpot): Beute echt gewürfelt (lRollSpot, Zufall durch __seed festgelegt), die verschlossene kostet einen Schlüssel, die verfluchte ruft Wächter.
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1224 BASE=http://localhost:8766/ node scenes.js
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1224';
const BASE = process.env.BASE || 'http://localhost:8766/', SEED = +(process.env.SEED || 24);
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1224, base: BASE });
  const { ev } = R;
  await R.assets();
  const ort = await ev(SEED => {
    activateChar(0); lBegin(); window.__txtNo = /^\d+$/; SAVE.meta.lande.tips = 0xffff; lMeta().keys = 1;
    const M = petM(); M.list.length = 0; const p = petGive('pinguin', { lv: 60 }); p.nw = 0; M.act = p.id; computeStats(); petPlace(false);
    window.__ruhe = () => { LW.huntT = LW.rivT = 1e9; KR.lt = 1e9; P.inv = 1e9; P.hp = P.st.hp; PET_RT.cd = PET_RT.spc = 9; };
    window.__leer = () => { for (const e of enemies) e.dead = true; enemies = []; };
    let f = null; for (let r = 4; r < 2600 && !f; r += 6) for (let a = 0; a < 24 && !f; a++) { const G = lRegAtC(Math.cos(a / 24 * 6.283) * r, Math.sin(a / 24 * 6.283) * r); if (G.biome === 'schnee') f = [G.sx, G.sy]; }
    lTeleport(f[0] * LCK + LOFF, f[1] * LCK + LOFF); __vp(3.6); for (let i = 0; i < 60; i++) { LW.tick = 0; __ruhe(); __step(1); __leer(); }
    // freien Streifen suchen (300 × 44 Spielpixel), damit niemand hinter Bäumen steht
    const X = P.x, Y = P.y; let best = null;
    for (let dy = -170; dy <= 170 && !best; dy += 10) for (let dx = -260; dx <= 20 && !best; dx += 12) { let ok = true; for (let x = -10; x <= 280 && ok; x += 10) for (let y = -26; y <= 30 && ok; y += 8) if (!lWalk(X + dx + x, Y + dy + y) || lBioAt(X + dx + x, Y + dy + y) !== 'schnee') ok = false; if (ok) best = [X + dx, Y + dy]; }
    if (!best) return { best };
    P.x = best[0]; P.y = best[1]; __seed(SEED); window.__t = []; window.__funde = [];
    const b0 = lBurst; lBurst = function (o, list) { __funde.push([o.t, list.map(e => e.t === 'item' ? ['item', e.it.name || itemName(e.it), e.it.rar] : e.t === 'gold' ? ['gold', e.n] : [e.t, e.k || (e.d && e.d.sp), e.n])]); return b0.apply(this, arguments); };
    ['holz', 'eisen', 'gold', 'schloss', 'fluch'].forEach((t, i) => { const x = P.x + 52 + i * 50, y = P.y - 10, cx = Math.floor((x - LOFF) / LCK), cy = Math.floor((y - LOFF) / LCK); const rec = [...LW.cm.values()].find(c => c.cx === cx && c.cy === cy); const o = { k: 'spot', t, x, y, r: 7, solid: true, z: .3, st: lStage(x, y), open: 0 }; lRecAdd(rec, o); __t.push(o); });
    petPlace(false); LW.tick = 0; __ruhe(); __step(3); __leer(); window.__camDX = 14; __snap(); window.__n = 0; window.__w = 0; window.__auf = [];
    return { best, st: lStage(P.x, P.y), rar: RAR.map(r => r.n || r.name) };
  }, SEED);
  console.log(JSON.stringify(ort)); if (!ort.best) process.exit(2);
  await R.cap('reihe', 250, `i => { __ruhe(); LW.tick = 0; keys.KeyA = keys.KeyW = keys.KeyS = keys.KeyJ = false; const o = __t[__n]; if (__n < 4) __leer();
    if (o && o.open && !__w) { __w = i; __auf.push(i); }
    if (__w && i - __w > 24) { __w = 0; __n++; }
    keys.KeyD = !!__t[__n] && !__w; }`);
  const info = await ev(() => ({ auf: __auf, funde: __funde, wache: enemies.filter(e => !e.dead).length, keys: lMeta().keys, rar: RAR.map(r => [r.n || r.name, r.c || r.col]) }));
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info)); console.log(JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
