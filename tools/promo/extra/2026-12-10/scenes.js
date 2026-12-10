// Tages-Clip 10.12. – Frage „Welche mythische Aura willst du?“ (Aussehen der Beute, js/auras.js): derselbe Held, je ein mythischer
// Gegenstand angelegt (makeItem rar 6 + myth), die übrigen Teile schlicht (Seltenheit Selten, keine Aura) – die Aura kommt allein vom Mythischen.
// Dunkler Raum (Akt 7, ohne Gegner), Held läuft eine kleine Runde und schlägt zu.
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1210 BASE=http://localhost:8766/ node scenes.js [phoenix,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1210';
const BASE = process.env.BASE || 'http://localhost:8766/';
const LISTE = ['phoenix', 'krone', 'ernter', 'klinge'];
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1210, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    window.__txtNo = /./;
    activateChar(0); P.lv = 60; P.act = 7; P.maxAct = 9; P.map = genMap(7); computeStats(); P.hp = P.st.hp;
    window.__schlicht = () => { const C = CLASSES[P.cls]; P.gear.weapon = makeItem({ slot: 'weapon', base: C.weapons[0], tier: 5, rar: 2 }); P.gear.armor = makeItem({ slot: 'armor', tier: 5, rar: 2 }); P.gear.helm = makeItem({ slot: 'helm', tier: 5, rar: 2 }); };
    window.__mythisch = k => { const M = MYTHIC[k], C = CLASSES[P.cls]; __schlicht(); P.gear[M.slot] = makeItem({ slot: M.slot, base: M.slot === 'weapon' ? C.weapons[0] : M.slot, tier: 5, rar: 6, myth: k }); computeStats(); P.hp = P.st.hp; return { n: M.n, aura: AURA[k].n, slot: M.slot, any: !!auraNow() }; };
  });
  const info = {};
  for (const k of LISTE) {
    if (!R.want(k)) continue;
    info[k] = await ev(k => { __seed(k.length); __vp(4.4); startRoom('kampf', 3); G.waves = [{ list: [] }]; G.pending = []; G.t = 999; enemies = []; P.inv = 99; G.phase = 'fight'; const r = __mythisch(k); __step(6); __snap(); return r; }, k);
    await R.cap(k, 50, `i => { enemies = []; P.inv = 99; const t = i / 50 * 6.283; keys.KeyD = Math.cos(t) > .3; keys.KeyA = Math.cos(t) < -.3; keys.KeyS = Math.sin(t) > .5; keys.KeyW = Math.sin(t) < -.5; keys.KeyJ = i % 16 < 5; }`);
  }
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
