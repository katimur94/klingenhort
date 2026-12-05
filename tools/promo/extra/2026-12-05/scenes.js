// Tages-Clip 05.12. – Meme „Ich nach dem Sieg … und sie beim nächsten Mal“ (Feldherren als Rivalen, neu in 7.0), alles echte Szenen aus js/belagerung.js:
// fall:  erste Belagerung der Karth-Festung – Feldherrin Vex Aschenzunge (Stufe 1) fällt (ihr Leben ab Bild 20 auf 6 % gesetzt, damit es in den Clip passt)
// erg:   echter Ergebnis-Bildschirm: „… ist geschlagen – und kommt stärker zurück (Stufe 2)“
// rueck: zweite Belagerung derselben Festung (Tor und Burghof übersprungen) – sie erscheint als STUFE 2 mit ihrem echten Spruch für ein Wiedersehen
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1205 BASE=http://localhost:8766/ node scenes.js [szene,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1205';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1205, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  const ui = async (name, n, fn) => {
    const d = R.dir(name), box = []; for (let i = 0; i < n; i++) { if (fn) await ev(fn, i); await page.waitForTimeout(40); await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
      box.push(await ev(() => { const r = e => { const q = e && e.getBoundingClientRect(); return q ? [q.left, q.top, q.width, q.height].map(Math.round) : null; };
        return { panel: r(panel), fh: r([...panel.querySelectorAll('.krziel')].find(e => /FELDHERR/.test(e.textContent))) }; })); }
    fs.writeFileSync(`${d}/box.json`, JSON.stringify(box));
  };
  await ev(() => {
    window.__txtNo = /^\d+$/;
    activateChar(0); P.lv = 40; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp; SAVE.meta.krieg.pro = 1;
    SAVE.meta.krieg.karte = kkDef();
    window.__keys = (w, a, s, d, j) => { keys.KeyW = !!w; keys.KeyA = !!a; keys.KeyS = !!s; keys.KeyD = !!d; keys.KeyJ = !!j; };
    window.__hold = () => { P.inv = 1; P.hp = P.st.hp; P.res = P.st.resMax; KR.moral = Math.max(KR.moral, 64); };
    window.__cam = (x, y) => { window.__camDX = x - P.x; window.__camDY = y - P.y + 10; };
    window.__auf = (e, n) => { if (!e || e.dead) { __keys(); return; } const dx = e.x - P.x, dy = e.y + 2 - P.y, far = Math.hypot(dx, dy) > (n || 18); __keys(far && dy < -4, far && dx < -4, far && dy > 4, far && dx > 4, !far); };
    window.__p = KK_FEST.karth;
    // Belagerung starten und bis zur Feldherrin vorspulen: Tor einschlagen, im Burghof stehen, Rest-Zeit rest
    window.__belagerung = rest => { const K = kkKarte(); K.fz = null; const q = KK_NB[__p].find(x => !KK_IST_FEST(x)); K.o[q] = 'aurelien'; ON.kk_bel(__p + ':aurelien'); __vp(3); ON.kk_los(); __off();
      for (let i = 0; i < 60; i++) { __hold(); __step(1); }
      hurtEnemy(BEL.tor, BEL.tor.hp + 10, 0, 0, 0); for (let i = 0; i < 6; i++) { __hold(); __step(1); }
      P.x = BEL.hof.x - 8; P.y = BEL.hof.y; __snap(); BEL.ht = rest; window.__c = [BEL.hof.x + 12, BEL.hof.y]; };
  });
  // --- erste Begegnung: sie fällt ---
  if (R.want('fall')) {
    await ev(() => { __seed(5); __belagerung(.01); for (let i = 0; i < 4; i++) { __hold(); __step(1); } window.__fh = BEL.fh; });
    await R.cap('fall', 70, `i => { __hold(); const e = __fh; if (i === 20 && !e.dead) e.hp = Math.min(e.hp, e.maxHp * .06); __auf(e, 18); if (!e.dead) __cam((P.x + e.x) / 2, (P.y + e.y) / 2); }`);
    fs.writeFileSync(OUT + '/raw/fall/info.json', JSON.stringify(await ev(() => ({ tot: __fh.dead, aus: KR.aus, lv: __fh.fhLv }))));
  }
  // --- Ergebnis ---
  if (R.want('erg')) {
    await ev(() => { __off(); if (KR.on && !KR.aus) { P.inv = 9; krEnd(true); } KR.endT = 0; for (let i = 0; i < 4; i++) update(1 / 60); panel.scrollTop = 0; });
    await page.waitForTimeout(300);
    await ui('erg', 40);
    fs.writeFileSync(OUT + '/raw/erg/info.json', JSON.stringify(await ev(() => ({ fh: belFh('karth') }))));
  }
  // --- Wiedersehen: Stufe 2 ---
  if (R.want('rueck')) {
    await ev(() => { G = null; __seed(8); __belagerung(.45); });
    await R.cap('rueck', 130, `i => { __hold(); P.x += (BEL.hof.x - 8 - P.x) * .3; P.y += (BEL.hof.y - P.y) * .3; __keys(0, 0, 0, 0, 0); const e = BEL.fh; __cam(e ? (P.x + e.x) / 2 : __c[0], e ? (P.y + e.y) / 2 : __c[1]); }`);
    fs.writeFileSync(OUT + '/raw/rueck/info.json', JSON.stringify(await ev(() => ({ ph: BEL.ph, lv: BEL.fh && BEL.fh.fhLv, ruf: BEL.ruf, hp: BEL.fh && BEL.fh.maxHp }))));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
