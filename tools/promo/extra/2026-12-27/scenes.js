// Tages-Clip 27.12. – Boss-Tipp „Der Hohle König: warum macht dein Angriff nichts?“ (Thronschutz aus 7.3, js/thron.js thSchutz):
// Bei halbem Leben schützt ihn der Thron. Ritterin schlägt erst auf den König (Leben bleibt stehen), zerschlägt dann beide Thronsplitter
// und trifft ihn danach wieder. Ein durchgehender Kampf; Beginn per thPhase(3) kurz vor der Hälfte, Heldin unverwundbar, echte Abklingzeiten.
// Je Bild in raw/kampf/log.json: [Leben König 0…1, Schutz 0|1, zerschlagene Splitter, Heldin x,y, König x,y, Splitter1 x,y, Splitter2 x,y] (x,y als Bildanteil)
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1227 BASE=http://localhost:8766/ node scenes.js [assets,kampf]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1227';
const BASE = process.env.BASE || 'http://localhost:8766/', SEED = +(process.env.SEED || 6), N = +(process.env.N || 620), LV = +(process.env.LV || 60);
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1227, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  if (R.want('kampf')) {
    await ev(([SEED, LV]) => {
      window.__txtNo = /^\d+$/; activateChar(0); P.lv = LV; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp;
      const M = krM(); M.pro = 1; M.sg = 36; M.ch.a2_wahl = 1; M.ch.a4_1 = 1; M.bn = { a: 4, b: 1, z: 3 };
      G = null; __seed(SEED); __vp(2.6); ON.th_los(); __off(); __step(4); thPhase(3); __step(2); P.inv = 1e9;
      window.__log = []; window.__sch = -1;
      window.__zu = e => { P.inv = 1e9; P.hp = P.st.hp; KR.moral = 85; if (!e || e.dead) { __off(); return; } const dx = e.x - P.x, dy = e.y + 6 - P.y, d = Math.hypot(dx, dy), f = d > 22; keys.KeyD = f && dx > 4; keys.KeyA = f && dx < -4; keys.KeyS = f && dy > 4; keys.KeyW = f && dy < -4; keys.KeyJ = d < 60; if (d < 70) for (let s = 0; s < CLASSES[P.cls].skills.length; s++) useSkill(s); };
      window.__q = e => e ? [+((e.x - cam.x) * SCALE / innerWidth).toFixed(3), +((e.y - 14 - cam.y) * SCALE / innerHeight).toFixed(3)] : [-9, -9];
      for (let i = 0; i < 4000 && TH.koenig.hp > TH.koenig.maxHp * .56; i++) { __zu(TH.koenig); __step(1); }
      __snap();
    }, [SEED, LV]);
    await R.cap('kampf', N, `i => { const k = TH.koenig; if (TH.schutz && __sch < 0) __sch = i; const warte = __sch >= 0 && i < __sch + 170;
      const s = TH.splitter.filter(e => !e.dead).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
      __zu(TH.schutz && !warte ? s || k : k);
      __log.push([+(Math.max(0, k.hp) / k.maxHp).toFixed(4), TH.schutz ? 1 : 0, TH.splitter.filter(e => e.dead).length, ...__q(P), ...__q(k), ...__q(TH.splitter[0]), ...__q(TH.splitter[1])]); }`);
    const log = await ev(() => __log); fs.writeFileSync(OUT + '/raw/kampf/log.json', JSON.stringify(log));
    const f = g => log.findIndex(g), a = f(x => x[1]);
    console.log(JSON.stringify({ SEED, schutz: a, s1: f(x => x[2] === 1), s2: f(x => x[2] === 2), ende: log.findIndex((x, i) => i > a && a >= 0 && !x[1]), hp: log.filter((_, i) => i % 30 === 0).map(x => x[0]) }));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
