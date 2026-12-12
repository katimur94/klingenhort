// Tages-Clip 12.12. – Meme „Zwei streiten sich … und dann kommt das Schattenkonzil“ (Hinterhalt aus 7.1), echte Szenen:
// zwei:   Nordmark gegen Sylvara, beide Heere prallen aufeinander (weiter Blick)
// konzil: dieselbe Schlacht, Akt 2 offen – vrHinterhalt(): Schatten des Konzils kommen per Portal und kämpfen gegen BEIDE Heere
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1212 BASE=http://localhost:8766/ node scenes.js [zwei,konzil]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1212';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1212, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    window.__txtNo = /^\d+$/;
    activateChar(2); P.lv = 40; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp; SAVE.meta.krieg.pro = 1;
    krM().sg = 9; krM().ch.a2_wahl = 0;
    window.__hold = () => { P.inv = 1; P.hp = P.st.hp; P.res = P.st.resMax; KR.moral = Math.max(KR.moral, 64); if (KR.ziel === 'linie') KR.zt = Math.max(KR.zt, 48); };
    window.__cam = (x, y) => { window.__camDX = x - P.x; window.__camDY = y - P.y + 10; };
    __seed(4); __vp(2.7); KR.row = 3; startRoom('krieg', 3, { krSeite: 'nordmark', krFeind: 'sylvara', krZiel: 'linie' }); vrWetter('klar', 'abend'); VR.hh = 0; __off();
    for (let i = 0; i < 170; i++) { __hold(); __step(1); }
    const p = krPos(.42, .5); P.x = p.x; P.y = p.y; __snap(); window.__c = [krPos(.55, .5).x, krPos(.55, .5).y];
  });
  if (R.want('zwei')) await R.cap('zwei', 70, `i => { __hold(); keys.KeyJ = true; __cam(__c[0], __c[1]); }`);
  if (R.want('konzil')) {
    await R.cap('konzil', 130, `i => { __hold(); keys.KeyJ = true; if (i === 8) { VR.n = 5; vrHinterhalt(); const e = VR.list[0]; if (e) window.__c = [(e.x + __c[0]) / 2, (e.y + __c[1]) / 2]; } __cam(__c[0], __c[1]); }`);
    fs.writeFileSync(OUT + '/raw/konzil/info.json', JSON.stringify(await ev(() => ({ n: VR.list.length, team: VR.list.map(e => e.kr && e.kr.team), names: VR.list.map(e => e.name), lebend: VR.list.filter(e => !e.dead).length }))));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
