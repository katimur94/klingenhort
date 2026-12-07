// Tages-Clip 07.12. – Frage „Wen forderst du zuerst heraus?“: die vier Feldherren (neu in 7.0), jede*r in einer echten Belagerung:
// fh_<reich>: Belagerung der Festung dieses Reichs (für ein anderes Reich), Tor und Burghof übersprungen – Feldherr/Feldherrin erscheint mit Namen
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1207 BASE=http://localhost:8766/ node scenes.js [szene,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1207';
const BASE = process.env.BASE || 'http://localhost:8766/';
const PAARE = [['aurelien', 'nordmark'], ['nordmark', 'sylvara'], ['sylvara', 'karth'], ['karth', 'aurelien']];   // [Festung von, belagert für]
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1207, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    window.__txtNo = /^\d+$/;
    activateChar(1); P.lv = 40; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp; SAVE.meta.krieg.pro = 1;
    window.__hold = () => { P.inv = 1; P.hp = P.st.hp; P.res = P.st.resMax; KR.moral = Math.max(KR.moral, 64); };
    window.__cam = (x, y) => { window.__camDX = x - P.x; window.__camDY = y - P.y + 10; };
    window.__belagerung = (f, s, rest) => { G = null; SAVE.meta.krieg.karte = kkDef(); const K = kkKarte(), p = KK_FEST[f]; K.fz = null; const q = KK_NB[p].find(x => !KK_IST_FEST(x)); K.o[q] = s; ON.kk_bel(p + ':' + s); __vp(3); ON.kk_los(); __off();
      for (let i = 0; i < 60; i++) { __hold(); __step(1); }
      hurtEnemy(BEL.tor, BEL.tor.hp + 10, 0, 0, 0); for (let i = 0; i < 6; i++) { __hold(); __step(1); }
      P.x = BEL.hof.x - 8; P.y = BEL.hof.y; __snap(); BEL.ht = rest; window.__c = [BEL.hof.x + 12, BEL.hof.y]; return { ziel: KR.ziel, side: KR.side, foe: KR.foe }; };
  });
  const info = {};
  for (const [f, s] of PAARE) {
    const name = 'fh_' + f; if (!R.want(name)) continue;
    const st = await ev(([f, s]) => { __seed(f.length * 7); return __belagerung(f, s, .3); }, [f, s]);
    await R.cap(name, 58, `i => { __hold(); P.x += (BEL.hof.x - 8 - P.x) * .3; P.y += (BEL.hof.y - P.y) * .3; keys.KeyA = keys.KeyD = keys.KeyW = keys.KeyS = false; keys.KeyJ = i > 20; const e = BEL.fh; __cam(e ? (P.x + e.x) / 2 : __c[0], e ? (P.y + e.y) / 2 : __c[1]); }`);
    info[f] = Object.assign(st, await ev(() => ({ ph: BEL.ph, name: BEL.fh && BEL.fh.name, ruf: BEL.ruf, farbe: REICHE[KR.foe].c, reich: REICHE[KR.foe].n })));
  }
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
