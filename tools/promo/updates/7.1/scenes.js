// Aufnahmen für den TikTok-Clip zu 7.1 „Krieg der Kronen 5 – Verrat“ (~16 s), alles echte Szenen aus js/verrat.js:
// nacht: Schlacht Aurelien gegen Karth bei Regen in der Nacht (vrWetter), die Ritterin kämpft
// hh:    Hinterhalt – Akt 2 offen (16 Kriegssiege), vrHinterhalt(): Schatten des Konzils kommen per Portal, angeführt vom Schleier, und kämpfen gegen beide Heere
// wahl:  Chronik Akt 2, Ende von Kapitel 2: die Entscheidung über die gefangene Maske (echte Knöpfe), „Gnade“ wird angetippt
// w_*:   kurze Schnitte: Nebel am Tag, Ascheregen am Abend, Regen in der Nacht (vrWetter in echten Schlachten)
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.1 BASE=http://localhost:8766/ node scenes.js [szene,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-7.1';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 71, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  const ui = async (name, n, fn) => {
    const d = R.dir(name), box = []; for (let i = 0; i < n; i++) { if (fn) await ev(fn, i); await page.waitForTimeout(40); await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
      box.push(await ev(() => { const r = e => { const q = e && e.getBoundingClientRect(); return q ? [q.left, q.top, q.width, q.height].map(Math.round) : null; };
        return { panel: r(panel), g: r(panel.querySelector('[data-id^="1:"]')), u: r(panel.querySelector('[data-id^="2:"]')), dlg: r(document.querySelector('#dlg') || null) }; })); }
    fs.writeFileSync(`${d}/box.json`, JSON.stringify(box));
  };
  await ev(() => {
    window.__txtNo = /^\d+$/;
    activateChar(0); P.lv = 40; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp; SAVE.meta.krieg.pro = 1;
    window.__keys = (w, a, s, d, j) => { keys.KeyW = !!w; keys.KeyA = !!a; keys.KeyS = !!s; keys.KeyD = !!d; keys.KeyJ = !!j; };
    window.__hold = () => { P.inv = 1; P.hp = P.st.hp; P.res = P.st.resMax; KR.moral = Math.max(KR.moral, 64); if (KR.ziel === 'linie') KR.zt = Math.max(KR.zt, 48); };
    window.__cam = (x, y) => { window.__camDX = x - P.x; window.__camDY = y - P.y + 10; };
    window.__kampf = (cx, cy, rad, only) => { let b = null, d = 1e9; for (const e of enemies) if (e.kr && !e.dead && !e.mach && (!only || only(e))) { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < d && Math.hypot(e.x - cx, e.y - cy) < rad) { d = q; b = e; } }
      const tx = b ? b.x : cx, ty = b ? b.y + 4 : cy, dx = tx - P.x, dy = ty - P.y, n = b ? 18 : 5, far = Math.hypot(dx, dy) > n; __keys(far && dy < -4, far && dx < -4, far && dy > 4, far && dx > 4, !!b && d < 60); return b; };
    window.__schlacht = (w, z, sd) => { G = null; __seed(sd); __vp(3); KR.row = 3; startRoom('krieg', 3, { krSeite: 'aurelien', krFeind: 'karth', krZiel: 'linie' }); vrWetter(w, z); VR.hh = 0; __off();
      for (let i = 0; i < 150; i++) { __hold(); __step(1); } const p = krPos(.45, .5); P.x = p.x; P.y = p.y; __snap(); window.__c = [p.x, p.y]; };
  });
  // --- Entscheidung (Akt 2, Kapitel 2) ---
  if (R.want('wahl')) {
    await ev(() => { const M = krM(); M.sg = 12; M.ch.a2_wahl = 0; vrWahlZeigen(''); panel.scrollTop = 0; });
    await ui('wahl', 44, i => { if (i === 28) { const b = panel.querySelector('[data-id^="1:"]'); if (b) b.click(); } });
    fs.writeFileSync(OUT + '/raw/wahl/info.json', JSON.stringify(await ev(() => ({ wahl: vrWahl() }))));
  }
  // --- Regen in der Nacht ---
  if (R.want('nacht')) {
    await ev(() => { krM().sg = 16; __schlacht('regen', 'nacht', 5); });
    await R.cap('nacht', 70, `i => { __hold(); __kampf(__c[0], __c[1], 70); __cam(__c[0], __c[1] - 6); }`);
  }
  // --- Hinterhalt ---
  if (R.want('hh')) {
    await ev(() => { krM().sg = 16; krM().ch.a2_wahl = 0; __schlacht('nebel', 'abend', 8); window.__vrN = 0; });
    await R.cap('hh', 130, `i => { __hold(); if (i === 10) { VR.n = 5; window.__vrN = vrHinterhalt(); const e = VR.list[0]; if (e) window.__c = [ (e.x + __c[0]) / 2, (e.y + __c[1]) / 2 ]; } const z = VR.list.filter(e => !e.dead); const b = __kampf(__c[0], __c[1], 90, i > 10 && z.length ? e => !!e.vr : null); __cam(__c[0], __c[1]); }`);
    fs.writeFileSync(OUT + '/raw/hh/info.json', JSON.stringify(await ev(() => ({ n: __vrN, names: VR.list.map(e => e.name), team: VR.list.map(e => e.kr && e.kr.team) }))));
  }
  // --- Wetter-Schnitte ---
  for (const [name, w, z, sd] of [['w_nebel', 'nebel', 'tag', 11], ['w_asche', 'asche', 'abend', 12], ['w_regen', 'regen', 'nacht', 13]]) {
    if (!R.want(name)) continue;
    await ev(([w, z, sd]) => { krM().sg = 0; __schlacht(w, z, sd); }, [w, z, sd]);
    await R.cap(name, 30, `i => { __hold(); __kampf(__c[0], __c[1], 70); __cam(__c[0], __c[1] - 6); }`);
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
