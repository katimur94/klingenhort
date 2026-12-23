// Tages-Clip 23.12. – Meme „Andere sammeln Sticker … / Ich:“ (Trophäen aus 7.2, js/banner.js): vier echte Kriegsschlachten mit dem Ziel
// „Hauptmann besiegen“, nacheinander im selben Spielstand; jeder Sieg bringt das Banner des Feindes. Der Held (LV 60) kämpft den Hauptmann selbst
// nieder (Grundangriff und Fähigkeiten mit echten Abklingzeiten, unverwundbar für die Aufnahme). Der Anfang jedes Kampfes läuft ohne Aufnahme,
// aufgenommen werden die letzten Schläge und das eroberte Banner.
// liste: danach die echte Trophäen-Liste in der Chronik der Kronen
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1223 BASE=http://localhost:8766/ node scenes.js
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1223';
const BASE = process.env.BASE || 'http://localhost:8766/';
const KAMPF = [['karth', 'aurelien'], ['nordmark', 'sylvara'], ['sylvara', 'nordmark'], ['aurelien', 'karth']];
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1223, base: BASE });
  const { ev, page } = R, info = [];
  await R.assets();
  await ev(() => {
    window.__txtNo = /^\d+$/; activateChar(0); P.lv = 60; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp; SAVE.meta.krieg.pro = 1;
    const M = krM(); M.sg = 10; M.ch.a2_wahl = 1; M.bn = { a: 3, b: 1, z: 5 }; M.tr = { h: [], g: 0 }; M.tp = {};
    window.__bild = () => {
      P.inv = 1; P.hp = P.st.hp; KR.moral = Math.max(KR.moral, 64); const e = KR.hpt;
      if (e && !e.dead && !KR.aus) { window.__c = [e.x, e.y]; const dx = e.x - P.x, dy = e.y + 4 - P.y, d = Math.hypot(dx, dy), f = d > 18; keys.KeyD = f && dx > 4; keys.KeyA = f && dx < -4; keys.KeyS = f && dy > 4; keys.KeyW = f && dy < -4; keys.KeyJ = d < 60; if (d < 70) for (let s = 0; s < CLASSES[P.cls].skills.length; s++) useSkill(s); }
      else __off();
    };
    window.__vor = (feind, seite, sd) => {
      G = null; __seed(sd); __vp(3.6); KR.row = 3; startRoom('krieg', 3, { krSeite: seite, krFeind: feind, krZiel: 'hauptmann' }); vrWetter('klar', 'tag'); VR.hh = 0; KR.ht = 0; __off();
      let n = 0; for (; n < 1500; n++) { __bild(); __step(1); const e = KR.hpt; if (KR.aus || (e && e.hp < e.maxHp * .1)) break; }
      __snap(); return { feind, seite, n, aus: KR.aus, hpt: KR.hpt && KR.hpt.name };
    };
  });
  for (let k = 0; k < KAMPF.length; k++) {
    const [feind, seite] = KAMPF[k], o = await ev(([f, s, sd]) => __vor(f, s, sd), [feind, seite, 40 + k]);
    await ev(() => { window.__sieg = -1; window.__pos = []; });
    await R.cap(feind, 84, `i => { __bild(); if (KR.aus && __sieg < 0) __sieg = i; __pos.push([(P.x - cam.x) * SCALE / innerWidth, (P.y - 10 - cam.y) * SCALE / innerHeight]); }`);
    info.push(Object.assign(o, await ev(() => ({ sieg: __sieg, pos: __pos.map(a => a.map(v => +v.toFixed(3))), ausEnde: KR.aus, tp: Object.assign({}, krM().tp), zahl: bnTpZahl(), bonus: bnBonus() })))); console.log(JSON.stringify({ ...info[k], pos: 0 }));
  }
  await ev(() => { kriegChronik(); }); const d = R.dir('liste');
  const box = await ev(() => { const t = [...panel.querySelectorAll('*')].filter(e => e.children.length === 0 && /troph/i.test(e.textContent))[0]; if (t) t.scrollIntoView({ block: 'center' }); const g = [...panel.querySelectorAll('img')].filter(e => e.closest('.t') && /erobert|Schleier/.test(e.closest('.t').textContent)).map(e => e.closest('.t').getBoundingClientRect()); const W = innerWidth, H = innerHeight; return { rect: [Math.min(...g.map(r => r.left)) / W, Math.min(...g.map(r => r.top)) / H, Math.max(...g.map(r => r.right)) / W, Math.max(...g.map(r => r.bottom)) / H], n: g.length, zahl: bnTpZahl() }; });
  await page.waitForTimeout(60); await page.screenshot({ path: d + '/0000.jpg', type: 'jpeg', quality: 92 });
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify({ info, box })); console.log(JSON.stringify(box));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
