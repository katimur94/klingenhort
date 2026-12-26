// Tages-Clip 26.12. – Rätsel „Welcher Schleier ist echt? 1, 2 oder 3?“ (Schlacht um den Splitterthron, Phase 2, neu in 7.3, js/thron.js thTeilen):
// der Schleier teilt sich in drei Gestalten, zwei sind Trugbilder (nach „Urteil“ in Akt 2, also ohne den hellen Kreis der Maske).
// Die Ritterin schlägt nacheinander zu: Trugbilder zerfallen zu Rauch, der echte bleibt stehen. Echte Teilung, echte Treffer.
// Für die Aufnahme sind die Soldaten beider Seiten vom Platz genommen (freie Sicht) und die Heldin ist unverwundbar.
// Je Bild in raw/schleier/log.json: Lage der drei Gestalten im Bild (0…1) und ob sie noch stehen; Nummern von links nach rechts beim Standbild.
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1226 BASE=http://localhost:8766/ node scenes.js [assets,schleier]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1226';
const BASE = process.env.BASE || 'http://localhost:8766/', SEED = +(process.env.SEED || 1);
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1226, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  await ev(SEED => {
    window.__txtNo = /^\d+$/; activateChar(0); P.lv = 45; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp;
    const M = krM(); M.pro = 1; M.sg = 36; M.ch.a2_wahl = 2; M.ch.a4_1 = 1; M.r.karth.ruf = 700; M.bn = { a: 3, b: 1, z: 1 };
    G = null; __seed(SEED); __vp(3.4); ON.th_los(); __off(); __step(4); thPhase(2);
    window.__frei = () => { P.inv = 1e9; P.hp = P.st.hp; KR.moral = 85; for (const u of KR.al) u.dead = true; KR.al = KR.al.filter(u => !u.dead); for (const e of enemies) if (e.kr && e !== TH.schl && !TH.bilder.includes(e)) e.dead = true; enemies = enemies.filter(e => !e.dead); };
    const p = krPos(.5, .5); P.x = p.x; P.y = p.y; for (let i = 0; i < 40; i++) { __frei(); __step(1); } P.x = p.x; P.y = p.y; __off();
    TH.schl.x = P.x; TH.schl.y = P.y - 50; for (let i = 0; i < 4; i++) { __frei(); __step(1); } __snap(); window.__log = []; window.__alle = null; window.__ziel = 0;
  }, SEED);
  await R.cap('schleier', 230, `i => { __frei(); if (i === 16) { TH.schl.hp = Math.round(TH.schl.maxHp * .66); }
    if (!__alle && TH.split) __alle = [TH.bilder[0], TH.bilder[1], TH.schl];
    keys.KeyJ = keys.KeyA = keys.KeyD = keys.KeyW = keys.KeyS = false;
    if (__alle && i > 60) { const z = __alle.find(e => !e.dead); if (z) { const dx = z.x - P.x, dy = z.y + 4 - P.y, d = Math.hypot(dx, dy), f = d > 20; keys.KeyD = f && dx > 4; keys.KeyA = f && dx < -4; keys.KeyS = f && dy > 4; keys.KeyW = f && dy < -4; keys.KeyJ = d < 40; } }
    __log.push(__alle ? __alle.map(e => [+((e.x - cam.x) * SCALE / innerWidth).toFixed(3), +((e.y - 16 - cam.y) * SCALE / innerHeight).toFixed(3), e.dead || e.hp <= 0 ? 0 : 1, +(e.hp / e.maxHp).toFixed(2)]) : null); }`);
  const log = await ev(() => __log); fs.writeFileSync(OUT + '/raw/schleier/log.json', JSON.stringify(log));
  const t = log.findIndex(x => x), tot = k => log.findIndex(x => x && !x[k][2]); console.log(JSON.stringify({ SEED, geteilt: t, bild1: tot(0), bild2: tot(1), echt: tot(2), lage45: log[t + 26], ende: log[229] }));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
