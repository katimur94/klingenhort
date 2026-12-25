// Aufnahmen für den TikTok-Clip zu 7.3 „Krieg der Kronen 7 – Der Splitterthron“, alles echte Szenen aus js/thron.js:
// heer:    Phase 1 – Schattenheer vor dem Splitterthron
// koenig_<Reich>: Phase 3 – der Hohle König; er wechselt die Krone und schießt mit der Waffe des Reichs (TH_KRONE), Held weicht aus und kämpft
//          (Reihenfolge der Kronen für die Aufnahme festgelegt: TH.folge; Held unverwundbar, echte Abklingzeiten)
// sieg:    die letzten Schläge gegen den König (vorher ohne Aufnahme bis unter 8 % Leben gekämpft), er zerfällt
// wahl:    die echte Entscheidung über den Thron (Knöpfe), „Den Thron zerschlagen“ wird angetippt · epilog: erste Zeile · stufen: Kriegsjahre+
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.3 BASE=http://localhost:8766/ node scenes.js [szene,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-7.3';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 73, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    window.__txtNo = /^\d+$/; activateChar(0); P.lv = 60; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp;
    const M = krM(); M.pro = 1; M.sg = 36; M.ch.a2_wahl = 1; M.ch.a4_1 = 1; M.r.karth.ruf = 700; M.bn = { a: 3, b: 1, z: 1 };
    window.__pos = [];
    window.__merk = e => { __pos.push([(P.x - cam.x) * SCALE / innerWidth, (P.y - 10 - cam.y) * SCALE / innerHeight, e ? (e.x - cam.x) * SCALE / innerWidth : -1, e ? (e.y - 14 - cam.y) * SCALE / innerHeight : -1].map(v => +v.toFixed(3))); };
    window.__start = (sd, ph, s) => { G = null; __seed(sd); __vp(s || 3.3); ON.th_los(); __off(); __step(4); if (ph) { thPhase(ph); __step(2); } P.inv = 1e9; __snap(); };
    // zum Ziel laufen und kämpfen; stark = auch Fähigkeiten (echte Abklingzeiten)
    window.__ran = (e, stark) => { P.inv = 1e9; P.hp = P.st.hp; KR.moral = 85; if (!e || e.dead) { __off(); return; } const dx = e.x - P.x, dy = e.y + 6 - P.y, d = Math.hypot(dx, dy), f = d > 22; keys.KeyD = f && dx > 4; keys.KeyA = f && dx < -4; keys.KeyS = f && dy > 4; keys.KeyW = f && dy < -4; keys.KeyJ = d < 60; if (stark && d < 70) for (let s = 0; s < CLASSES[P.cls].skills.length; s++) useSkill(s); };
    window.__nah = () => { let b = null, d = 1e9; for (const e of enemies) if (e.kr && !e.dead && !e.mach && e.kr.team !== 'wir') { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < d) { d = q; b = e; } } return b; };
  });
  if (R.want('heer')) { await ev(() => { __start(3, 0, 2.9); for (let i = 0; i < 150; i++) { __ran(__nah()); __step(1); } }); await R.cap('heer', 60, `i => { __ran(__nah(), 1); __merk(); }`); fs.writeFileSync(OUT + '/raw/heer/pos.json', JSON.stringify(await ev(() => __pos))); }
  for (const [k, krone] of ['nordmark', 'karth', 'aurelien'].entries()) {
    if (!R.want('koenig_' + krone)) continue;
    await ev(([k, krone]) => { __start(10 + k, 3, 3.3); TH.folge = [krone]; TH.mt = .5; __pos = []; }, [k, krone]);
    await R.cap('koenig_' + krone, 70, `i => { __ran(TH.koenig, 1); __merk(TH.koenig); }`);
    fs.writeFileSync(OUT + '/raw/koenig_' + krone + '/pos.json', JSON.stringify(await ev(() => __pos)));
  }
  if (R.want('sieg')) {
    const n = await ev(() => { __start(21, 3, 3.3); let n = 0; for (; n < 5000 && TH.koenig && !TH.koenig.dead && TH.koenig.hp > TH.koenig.maxHp * .03; n++) { let z = TH.koenig; if (TH.schutz) z = enemies.filter(e => !e.dead && e !== TH.koenig && e.def && /splitter/i.test((e.name || '') + (e.def.name || '') + (e.type || ''))).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0] || z; __ran(z, 1); __step(1); } __pos = []; window.__sg = -1; return { n, hp: TH.koenig && TH.koenig.hp / TH.koenig.maxHp, schutz: !!TH.schutz }; });
    await R.cap('sieg', 110, `i => { __ran(TH.koenig, 1); __merk(TH.koenig); if (__sg < 0 && KR.aus) __sg = i; }`);
    const s = Object.assign(n, await ev(() => ({ sieg: __sg, aus: KR.aus, pos: __pos }))); fs.writeFileSync(OUT + '/raw/sieg/info.json', JSON.stringify(s)); console.log(JSON.stringify({ ...s, pos: 0 }));
  }
  if (R.want('wahl')) {
    await ev(() => { G = null; thM().w = 1; thWahlZeigen(); }); const d = R.dir('wahl'), shot = async (n) => { await page.waitForTimeout(60); await page.screenshot({ path: `${d}/${n}.jpg`, type: 'jpeg', quality: 92 }); };
    await shot('0000'); await ev(() => { panel.scrollTop = 1e6; document.querySelector('#ov').scrollTop = 1e6; }); await shot('0001');
    const box = await ev(() => [...panel.querySelectorAll('[data-act="th_wahl"]')].map(b => b.dataset.id));
    await ev(() => ON.th_wahl('frei')); await shot('epilog'); await ev(() => { while (DLG) DLG.next(); }); await shot('ende'); await ev(() => { kriegChronik(); const b = panel.querySelector('.thst'); if (b) b.scrollIntoView({ block: 'center' }); }); await shot('stufen');
    console.log(JSON.stringify(box)); fs.writeFileSync(d + '/info.json', JSON.stringify(box));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
