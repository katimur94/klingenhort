// Tages-Clip 30.12. – Jahresrückblick „Glow-up: Klingenhort im Oktober gegen heute“. Der Oktober kommt aus alt.js (älteste Version aus dem Repo), hier die Szenen von heute (7.3):
// drache: Pyraxis im Drachenhort, Magier mit Ultimativer · heer: Kriegsschlacht Aurelien gegen Karth · lande: Wiese in den Endlosen Landen mit Jungdrache
// akt: Sturmgipfel, Bogenschützin mit Ultimativer · zahlen: echte Zählungen aus den Spieldaten → info.json. Held unverwundbar, sonst echtes Spiel.
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1230 BASE=http://localhost:8766/ node scenes.js [assets,zahlen,drache,heer,lande,akt]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1230';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1230, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  if (R.want('zahlen')) { const z = await ev(() => ({ version: VERSION, klassen: Object.keys(CLASSES).length, gegner: Object.keys(EN).length, bosse: BOSSES.length, begleiter: Object.keys(PET_SP).length, biome: Object.keys(LANDE_BIOMES).length, reiche: Object.keys(REICHE).length })); fs.writeFileSync(OUT + '/raw/zahlen.json', JSON.stringify(z)); console.log(JSON.stringify(z)); }
  await ev(() => { window.__txtNo = /^\d+$/; });
  if (R.want('drache')) {
    await ev(() => { __seed(12); __vp(3); __fight(1, 8, ['drachling', 'imp', 'drachling'].filter(k => EN[k]), { boss: 'pyraxis', bx: 8, by: -44, keepN: 3 }); P.lv = 80; computeStats(); __step(16); __snap(); }).catch(async e => { console.log('drache', e.message.slice(0, 200)); console.log(await ev(() => BOSSES.map(b => b.type + ':' + b.name).join(', '))); });
    await R.cap('drache', 70, `i => { __keep(.4); __holdBoss(44); if (i === 6) { P.rage = 100; doUlt(); } }`);
  }
  if (R.want('heer')) {
    await ev(() => { __off(); activateChar(0); P.lv = 60; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); krM().pro = 1; krM().bn = { a: 4, b: 1, z: 3 }; G = null; __seed(5); __vp(2.6); KR.row = 3; startRoom('krieg', 3, { krSeite: 'aurelien', krFeind: 'karth', krZiel: 'linie' }); vrWetter('klar', 'tag'); VR.hh = 0; for (let i = 0; i < 170; i++) { P.inv = 1e9; __step(1); } const p = krPos(.5, .5); P.x = p.x; P.y = p.y; __step(20); __snap(); });
    await R.cap('heer', 60, `i => { P.inv = 1e9; P.hp = P.st.hp; let b = null, d = 1e9; for (const e of enemies) if (e.kr && !e.dead && !e.mach) { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < d) { d = q; b = e; } } const dx = b ? b.x - P.x : 0, dy = b ? b.y - P.y : 0, f = d > 18; keys.KeyD = f && dx > 4; keys.KeyA = f && dx < -4; keys.KeyS = f && dy > 4; keys.KeyW = f && dy < -4; keys.KeyJ = d < 60; if (d < 60) for (let s = 0; s < 3; s++) useSkill(s); }`);
  }
  if (R.want('akt')) {
    await ev(() => { __off(); __seed(99); const kinds = (BIOME_EN[biomeOf(9).key] || []).filter(k => EN[k]).slice(0, 4); __vp(3); __fight(3, 9, kinds, { keepN: 6, dist: 44 }); P.lv = 100; computeStats(); if (typeof SKY !== 'undefined') SKY.t = 99; __step(14); });
    await R.cap('akt', 50, `i => { __keep(.7); if (i === 8) { P.rage = 100; doUlt(); } }`);
  }
  if (R.want('lande')) {
    const f = await ev(() => { __off(); activateChar(0); lBegin(); SAVE.meta.lande.tips = 0xffff; const M = petM(); M.list.length = 0; const p = petGive('drache', { lv: 60 }) || petGive(Object.keys(PET_SP)[0], { lv: 60 }); if (p) { p.nw = 0; M.act = p.id; } computeStats(); petPlace(false); const W = ['wiese', 'wald'], f = {}; for (let r = 4; r < 900 && Object.keys(f).length < 1; r += 6) for (let a = 0; a < 24; a++) { const G = lRegAtC(Math.cos(a / 24 * 6.283) * r, Math.sin(a / 24 * 6.283) * r); if (W.includes(G.biome) && !f[G.biome]) f[G.biome] = [G.sx, G.sy]; } return f; });
    await ev(([x, y]) => { window.__ruhe = () => { LW.huntT = LW.rivT = 1e9; if (typeof KR !== 'undefined') KR.lt = 1e9; LW.hurtT = -99; P.inv = 1e9; P.hp = P.st.hp; }; lTeleport(x * LCK + LOFF, y * LCK + LOFF); __vp(2.6); for (let i = 0; i < 90; i++) { LW.tick = 0; __ruhe(); __step(1); for (const e of enemies) e.dead = true; enemies = []; } petPlace(false); __snap(); }, Object.values(f)[0]);
    await R.cap('lande', 50, `i => { __ruhe(); LW.tick = 0; keys.KeyD = true; keys.KeyS = i % 30 < 10; keys.KeyJ = false; }`);
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
