// Tages-Clip 14.12. – Mini-Tutorial „Gnade oder Urteil – was bringt was?“ (Entscheidung in Akt 2 aus 7.1), echte Wirkung im Kampf:
// gnade:  Wahl Gnade – vor dem Hinterhalt warnt das Flüstern (Toast) und markiert die Orte violett, dann kommen die Schatten (einer weniger)
// urteil: Wahl Urteil – Hinterhalt, der Held wehrt ihn ab → „+15 Kriegsruf“ (Toast aus vrAbgewehrt)
// Hinterhalt-Zeitpunkt per VR.hh vorgezogen (im Spiel zufällig nach 25–40 s); bei Urteil ab Bild 70 Rest-Leben der Schatten auf 1 gesetzt, damit es in den Clip passt
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1214 BASE=http://localhost:8766/ node scenes.js [gnade,urteil]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1214';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1214, base: BASE });
  const { ev } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    window.__txtNo = /^\d+$/;
    activateChar(0); P.lv = 60; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp; SAVE.meta.krieg.pro = 1; krM().sg = 13;
    window.__keys = (w, a, s, d, j) => { keys.KeyW = !!w; keys.KeyA = !!a; keys.KeyS = !!s; keys.KeyD = !!d; keys.KeyJ = !!j; };
    window.__hold = () => { P.inv = 1; P.hp = P.st.hp; P.res = P.st.resMax; KR.moral = Math.max(KR.moral, 64); if (KR.ziel === 'linie') KR.zt = Math.max(KR.zt, 48); };
    window.__cam = (x, y) => { window.__camDX = x - P.x; window.__camDY = y - P.y + 10; };
    window.__jag = (L) => { let b = null, d = 1e9; for (const e of L) if (!e.dead) { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < d) { d = q; b = e; } } if (!b) { __keys(); return null; } const dx = b.x - P.x, dy = b.y + 2 - P.y, far = d > 16; __keys(far && dy < -4, far && dx < -4, far && dy > 4, far && dx > 4, d < 40); return b; };
    window.__schlacht = (wahl, sd) => { G = null; krM().ch.a2_wahl = wahl; __seed(sd); __vp(3); KR.row = 3; startRoom('krieg', 3, { krSeite: 'aurelien', krFeind: 'karth', krZiel: 'linie' }); vrWetter('klar', 'tag'); VR.hh = 0; __off();
      for (let i = 0; i < 120; i++) { __hold(); __step(1); } const p = krPos(.45, .5); P.x = p.x; P.y = p.y; __snap(); window.__c = [p.x, p.y]; VR.n = 4; VR.st = ''; };
  });
  const info = {};
  if (R.want('gnade')) {
    await ev(() => { __schlacht(1, 3); VR.hh = KR.t + 4.2; });
    await R.cap('gnade', 160, `i => { __hold(); if (VR.pos && VR.st === 'warn' && !window.__cg) { const q = VR.pos[0]; window.__c = [(q.x + P.x) / 2, (q.y + P.y) / 2]; window.__cg = 1; } if (VR.st === 'kampf') __jag(VR.list); else __keys(); (window.__lg = window.__lg || []).push(VR.st); __cam(__c[0], __c[1]); }`);
    info.gnade = await ev(() => ({ st: VR.st, n: VR.list.length, wahl: vrWahl(), log: __lg })); await ev(() => { window.__lg = []; });
  }
  if (R.want('urteil')) {
    await ev(() => { window.__cg = 0; __schlacht(2, 5); VR.hh = KR.t + 1; window.__r0 = krRuf('aurelien'); });
    await R.cap('urteil', 150, `i => { __hold(); if (VR.st === 'kampf' && !window.__cg) { const q = VR.list[0]; window.__c = [(q.x + P.x) / 2, (q.y + P.y) / 2]; window.__cg = 1; } if (i >= 70 && VR.st === 'kampf') for (const e of VR.list) if (!e.dead) e.hp = Math.min(e.hp, 1); if (VR.st === 'kampf') __jag(VR.list); else __keys(); (window.__lg = window.__lg || []).push(VR.st); __cam(__c[0], __c[1]); }`);
    info.urteil = await ev(() => ({ st: VR.st, ruf: VR.ruf, plus: krRuf('aurelien') - __r0, wahl: vrWahl(), log: __lg }));
  }
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info));
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
