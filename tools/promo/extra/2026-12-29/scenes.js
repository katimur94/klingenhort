// Tages-Clip 29.12. – Meme „Alle: der Thron ist zerbrochen … / Der Zwerg:“ (echtes Ende „Den Thron zerschlagen“ aus 7.3, js/thron.js TH_ENDE.frei):
// sieg:   die letzten Schläge gegen den Hohlen König (Heldin unverwundbar, vorher ohne Aufnahme bis unter 3 % Leben gekämpft) → info.json
// ende:   die echte Entscheidung (wahl.jpg) und danach die echten Zeilen des Epilogs, eine nach der anderen durchgetippt (z0.jpg …), Texte und Lage der Kästen in info.json, Köpfe der Figuren in kopf<n>.png
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1229 BASE=http://localhost:8766/ node scenes.js [assets,sieg,ende]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1229';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1229, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    window.__txtNo = /^\d+$/; activateChar(0); P.lv = 60; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp;
    const M = krM(); M.pro = 1; M.sg = 36; M.ch.a2_wahl = 1; M.ch.a4_1 = 1; M.r.karth.ruf = 700; M.bn = { a: 4, b: 1, z: 3 };
    window.__ran = e => { P.inv = 1e9; P.hp = P.st.hp; KR.moral = 85; if (!e || e.dead) { __off(); return; } const dx = e.x - P.x, dy = e.y + 6 - P.y, d = Math.hypot(dx, dy), f = d > 22; keys.KeyD = f && dx > 4; keys.KeyA = f && dx < -4; keys.KeyS = f && dy > 4; keys.KeyW = f && dy < -4; keys.KeyJ = d < 60; if (d < 70) for (let s = 0; s < CLASSES[P.cls].skills.length; s++) useSkill(s); };
  });
  if (R.want('sieg')) {
    const n = await ev(() => {
      G = null; __seed(29); __vp(3.3); ON.th_los(); __off(); __step(4); thPhase(4); __step(2); P.inv = 1e9; __snap(); let n = 0;
      TH.koenig.hp = TH.koenig.maxHp * .12; for (; n < 2500 && TH.koenig && !TH.koenig.dead && TH.koenig.hp > TH.koenig.maxHp * .03; n++) { __ran(TH.koenig); __step(1); }
      window.__sg = -1; window.__pos = []; return { n, hp: TH.koenig.hp / TH.koenig.maxHp };
    });
    await R.cap('sieg', 110, `i => { const k = TH.koenig; __ran(k); if (__sg < 0 && KR.aus) __sg = i; __pos.push([(k.x - cam.x) * SCALE / innerWidth, (k.y - 14 - cam.y) * SCALE / innerHeight]); }`);
    const s = Object.assign(n, await ev(() => ({ sieg: __sg, aus: KR.aus, pos: __pos }))); fs.writeFileSync(OUT + '/raw/sieg/info.json', JSON.stringify(s)); console.log(JSON.stringify({ ...s, pos: 0 }));
  }
  if (R.want('ende')) {
    const d = R.dir('ende'), shot = async n => { await page.waitForTimeout(80); await page.screenshot({ path: `${d}/${n}.jpg`, type: 'jpeg', quality: 92 }); };
    await ev(() => { G = null; thM().w = 1; thWahlZeigen(); });
    await ev(() => { const b = document.querySelector('[data-act="th_wahl"][data-id="frei"]'); b.scrollIntoView({ block: 'center' }); }); await shot('wahl');
    const box = await page.locator('[data-act="th_wahl"][data-id="frei"]').first().boundingBox();
    await page.locator('[data-act="th_wahl"][data-id="frei"]').first().click();
    const txt = [], kasten = [];
    for (let i = 0; i < 9; i++) { const t = await ev(() => DLG ? panel.innerText + '|' + (document.querySelector('#ov') || document.body).innerText.slice(0, 400) : null); if (t == null) break; txt.push(t); await shot('z' + i);
      const q = await ev(() => { const r = panel.getBoundingClientRect(), g = panel.querySelector('.dlg').getBoundingClientRect(), m = panel.querySelector('.dlg img'); return { k: [r.left, r.top, r.right, r.bottom], g: [g.left, g.top, g.right, g.bottom], u: m && m.src }; });
      if (q.u) R.saveData('ende/kopf' + i + '.png', q.u); delete q.u; kasten.push(q); await ev(() => DLG.next()); }
    await shot('danach');
    fs.writeFileSync(d + '/info.json', JSON.stringify({ box, txt, kasten })); console.log(JSON.stringify({ box, n: txt.length, txt: txt.map(t => t.slice(0, 160)) }));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
