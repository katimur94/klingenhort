// Aufnahmen für den TikTok-Clip zu 7.0 „Krieg der Kronen 4 – Belagerung“ (~17 s), alles echte Bildschirme und Szenen aus js/belagerung.js:
// karte: Kriegskarte – die Festung von Karth antippen, „Festung belagern (für Aurelien)“ → die Belagerung steht
// tor:   Phase 1 – der Held schlägt auf das Burgtor ein (Leben des Tors schon weit unten: 7 %), Pfeile von der Mauer, das Tor bricht
// hof:   Phase 2 – im Burghof stehen und zuschlagen, die Zeit läuft ab (Rest-Zeit verkürzt) → der Feldherr erscheint mit Namen und Spruch
// fh:    Phase 3 – Kampf gegen Feldherrin Vex Aschenzunge, sie fällt
// sieg:  echtes Ergebnis „Festung geplündert“ mit Kasten FELDHERR
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.0 BASE=http://localhost:8766/ node scenes.js [szene,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-7.0';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 70, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  const ui = async (name, n, fn) => {
    const d = R.dir(name), box = []; for (let i = 0; i < n; i++) { if (fn) await ev(fn, i); await page.waitForTimeout(40); await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
      box.push(await ev(() => { const r = e => { const q = e && e.getBoundingClientRect(); return q ? [q.left, q.top, q.width, q.height].map(Math.round) : null; };
        return { panel: r(panel), fz: r(panel.querySelector('.kkfz')), bel: r(panel.querySelector('[data-act="kk_bel"]')), fh: r([...panel.querySelectorAll('.krziel')].find(e => /FELDHERR/.test(e.textContent))) }; })); }
    fs.writeFileSync(`${d}/box.json`, JSON.stringify(box));
  };
  await ev(() => {
    window.__txtNo = /^\d+$/;
    activateChar(0); P.lv = 40; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp; SAVE.meta.krieg.pro = 1;
    SAVE.meta.krieg.karte = kkDef();
    window.__keys = (w, a, s, d, j) => { keys.KeyW = !!w; keys.KeyA = !!a; keys.KeyS = !!s; keys.KeyD = !!d; keys.KeyJ = !!j; };
    window.__hold = () => { P.inv = 1; P.hp = P.st.hp; P.res = P.st.resMax; KR.moral = Math.max(KR.moral, 64); };
    window.__cam = (x, y) => { window.__camDX = x - P.x; window.__camDY = y - P.y + 10; };
    // auf ein Ziel zulaufen und zuschlagen (Abstand n)
    window.__auf = (e, n) => { if (!e || e.dead) { __keys(); return; } const dx = e.x - P.x, dy = e.y + 2 - P.y, far = Math.hypot(dx, dy) > (n || 18); __keys(far && dy < -4, far && dx < -4, far && dy > 4, far && dx > 4, !far); };
    window.__p = KK_FEST.karth; const K = kkKarte(); const q = KK_NB[__p].find(x => !KK_IST_FEST(x)); K.o[q] = 'aurelien';
  });
  // --- Kriegskarte: Festung antippen, belagern ---
  if (R.want('karte')) {
    await ev(() => { __off(); KKV.sel = -1; kkOpen('map'); panel.scrollTop = 0; });
    await ui('karte', 46, i => { if (i === 8) { KKV.sel = __p; kkOpen(); } if (i === 28) ON.kk_bel(__p + ':aurelien'); });
  }
  const schlacht = () => ev(() => { const K = kkKarte(); if (!K.fz) ON.kk_bel(__p + ':aurelien'); __seed(7); __vp(3); ON.kk_los(); __off(); for (let i = 0; i < 90; i++) { __hold(); __step(1); } });
  // --- Phase 1: das Tor ---
  if (R.want('tor')) {
    await schlacht();
    await ev(() => { const t = BEL.tor, g = KR.geo; P.x = t.x - (g.hz ? 26 : 0); P.y = t.y + (g.hz ? 0 : 26); __snap(); t.hp = Math.round(t.maxHp * .07); window.__c = [t.x, t.y]; });
    await R.cap('tor', 96, `i => { __hold(); if (BEL.ph === 1) __auf(BEL.tor, 16); else __keys(); __cam(__c[0], __c[1] + 6); }`);
    fs.writeFileSync(OUT + '/raw/tor/info.json', JSON.stringify(await ev(() => ({ ph: BEL.ph, hz: KR.geo.hz }))));
  }
  // --- Phase 2: Burghof → Feldherr erscheint ---
  if (R.want('hof')) {
    await ev(() => { if (!KR.on || BEL.ph !== 1) return; hurtEnemy(BEL.tor, BEL.tor.hp + 10, 0, 0, 0); for (let i = 0; i < 6; i++) { __hold(); __step(1); } });
    await ev(() => { P.x = BEL.hof.x - 8; P.y = BEL.hof.y; __snap(); BEL.ht = 2.1; window.__c = [BEL.hof.x + 12, BEL.hof.y]; });
    await R.cap('hof', 110, `i => { __hold(); P.x += (BEL.hof.x - 8 - P.x) * .3; P.y += (BEL.hof.y - P.y) * .3; __keys(0, 0, 0, 0, 1); __cam(__c[0], __c[1]); }`);
    fs.writeFileSync(OUT + '/raw/hof/info.json', JSON.stringify(await ev(() => ({ ph: BEL.ph, fh: BEL.fh && BEL.fh.name, ruf: BEL.ruf }))));
  }
  // --- Phase 3: Feldherrin ---
  if (R.want('fh')) {
    await ev(() => { if (BEL.ph !== 3) { BEL.ht = .01; for (let i = 0; i < 4; i++) { __hold(); __step(1); } } window.__fh = BEL.fh; });
    await R.cap('fh', 100, `i => { __hold(); const e = __fh; if (i === 40 && !e.dead) e.hp = Math.min(e.hp, e.maxHp * .06); __auf(e, 18); if (!e.dead) __cam((P.x + e.x) / 2, (P.y + e.y) / 2); }`);
    fs.writeFileSync(OUT + '/raw/fh/info.json', JSON.stringify(await ev(() => ({ tot: __fh.dead, aus: KR.aus }))));
  }
  // --- Ergebnis ---
  if (R.want('sieg')) {
    await ev(() => { __off(); if (KR.on && !KR.aus) { P.inv = 9; krEnd(true); } KR.endT = 0; for (let i = 0; i < 4; i++) update(1 / 60); panel.scrollTop = 0; });
    await page.waitForTimeout(300);
    await ui('sieg', 44, i => { const f = panel.querySelector('.krziel:last-of-type'); panel.scrollTop = Math.min(i * 6, 200); });
    fs.writeFileSync(OUT + '/raw/sieg/info.json', JSON.stringify(await ev(() => ({ t: panel.textContent.slice(0, 400) }))));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
