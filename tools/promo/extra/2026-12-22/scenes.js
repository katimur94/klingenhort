// Tages-Clip 22.12. – Winter-/Begleiter-Clip „Weiße Weihnacht? Hier schon!“: die Schneegebiete der Endlosen Lande und das Pinguinküken
// (Begleiter, Angriff „Schneeball“, Spezial „Bauchrutscher“ ab LV 50). Orte werden in der festen Welt gesucht; der Schneefall ist der des Spiels.
// spazier: Schneefeld, Heldin läuft, der Pinguin watschelt hinterher
// schlacht: Schneefeld, Heldin steht nur da; der Pinguin (LV 60) wirft Schneebälle in seinem normalen Takt (nichts verkürzt), Zähler in log.json
// eis:     Ewiges Eis, Spaziergang
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1222 BASE=http://localhost:8766/ node scenes.js [assets,spazier,schlacht,eis]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1222';
const BASE = process.env.BASE || 'http://localhost:8766/';
const WANT = ['schnee', 'eiswueste'];
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1222, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  const found = await ev(WANT => {
    activateChar(0); lBegin(); window.__txtNo = /^\d+$/; SAVE.meta.lande.tips = 0xffff;
    const M = petM(); M.list.length = 0; const p = petGive('pinguin', { lv: 60 }); p.nw = 0; M.act = p.id; window.__pet = p; computeStats(); petPlace(false);
    window.__ruhe = () => { LW.huntT = LW.rivT = 1e9; if (typeof KR !== 'undefined') KR.lt = 1e9; LW.hurtT = -99; P.inv = 1e9; P.hp = P.st.hp; };
    window.__leer = () => { for (const e of enemies) e.dead = true; enemies = []; };
    window.__ort = ([x, y], s) => { lTeleport(x * LCK + LOFF, y * LCK + LOFF); __ruhe(); __leer(); __vp(s); for (let i = 0; i < 90; i++) { LW.tick = 0; __ruhe(); __step(1); __leer(); } petPlace(false); __snap(); };
    const f = {};
    for (let r = 4; r < 2600 && Object.keys(f).length < WANT.length; r += 6) for (let a = 0; a < 24; a++) { const G = lRegAtC(Math.cos(a / 24 * 6.283) * r, Math.sin(a / 24 * 6.283) * r); if (WANT.includes(G.biome) && !f[G.biome]) f[G.biome] = [G.sx, G.sy]; }
    return f;
  }, WANT);
  console.log(JSON.stringify(found));
  const lauf = `i => { __ruhe(); LW.tick = 0; __leer(); keys.KeyD = true; keys.KeyS = i % 30 < 10; keys.KeyJ = false; }`;
  if (R.want('spazier')) { await ev(f => __ort(f, 3.6), found.schnee); await R.cap('spazier', 60, lauf); }
  if (R.want('schlacht')) {
    const info = await ev(f => {
      __off(); __ort(f, 3.6); window.__log = []; window.__wurf = 0; window.__spez = 0; window.__sieg = 0;
      const pa = petAttack; petAttack = function () { __wurf++; return pa.apply(this, arguments); };
      const ps = petSpecial; petSpecial = function () { __spez++; return ps.apply(this, arguments); };
      ['frostoger', 'icez', 'eisgeist', 'icez'].forEach((k, i) => lSpawn(k, P.x + 50 + (i % 2) * 16, P.y - 34 + i * 22, {}));
      PET_RT.x = P.x + 16; PET_RT.y = P.y + 6; PET_RT.cd = .3; PET_RT.spc = 3.2; window.__camDX = 2; __snap();
      window.__leb = new Set(enemies.filter(e => !e.dead));
      return { n: enemies.length, namen: enemies.map(e => e.name || (e.def && e.def.name)), stufe: lStage(P.x, P.y), pet: PET_SP.pinguin.n, an: PET_SP.pinguin.an, sn: PET_SP.pinguin.sn, lv: __pet.lv };
    }, found.schnee);
    await R.cap('schlacht', 180, `i => { __ruhe(); LW.tick = 0; keys.KeyA = keys.KeyD = keys.KeyW = keys.KeyS = keys.KeyJ = false;
      for (const e of __leb) if (e.dead || e.hp <= 0) { __sieg++; __leb.delete(e); } __log.push([__wurf, __spez, __sieg]); }`);
    info.log = await ev(() => __log); fs.writeFileSync(OUT + '/raw/schlacht/info.json', JSON.stringify(info)); console.log(JSON.stringify({ ...info, log: info.log.filter((_, i) => i % 20 === 0) }));
    await ev(() => { window.__camDX = 0; });
  }
  if (R.want('eis')) { await ev(f => __ort(f, 3.2), found.eiswueste); await R.cap('eis', 50, lauf); }
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(await ev(() => ({ schnee: LANDE_BIOMES.schnee.n, eis: LANDE_BIOMES.eiswueste.n }))));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
