// Aufnahmen für den TikTok-Clip zu 7.2 „Krieg der Kronen 6 – Dein Banner“ (~16 s), alles echte Szenen aus js/banner.js:
// editor: „Dein Banner“ gestalten – echte Knöpfe werden angetippt (Grundfarbe, Wappenzeichen, Saum)
// trupp:  Kriegsschlacht Aurelien gegen Karth, Held mit eigenem Banner auf dem Rücken, zwei angeworbene Söldner (Klinge + Schütze) kämpfen mit
// tp:     Ziel „Hauptmann besiegen“: der Held besiegt den Hauptmann von Karth selbst → Trophäe, Karths Fahne steht neben ihm
// erg:    echtes Ergebnis der Schlacht mit der Trophäe
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.2 BASE=http://localhost:8766/ node scenes.js [szene,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-7.2';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 72, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  const ui = async (name, n, fn) => {
    const d = R.dir(name); for (let i = 0; i < n; i++) { if (fn) await ev(fn, i); await page.waitForTimeout(40); await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }); }
  };
  await ev(() => {
    window.__txtNo = /^\d+$/;
    activateChar(0); P.lv = 40; P.act = 8; P.maxAct = 9; P.map = genMap(8); computeStats(); P.hp = P.st.hp; SAVE.meta.krieg.pro = 1;
    const M = krM(); M.sg = 8; M.ch.a2_wahl = 1; M.bn = { a: 0, b: 1, z: 0 }; M.tp = {}; M.tr = { h: [], g: 0 };
    window.__keys = (w, a, s, d, j) => { keys.KeyW = !!w; keys.KeyA = !!a; keys.KeyS = !!s; keys.KeyD = !!d; keys.KeyJ = !!j; };
    window.__hold = () => { P.inv = 1; P.hp = P.st.hp; P.res = P.st.resMax; KR.moral = Math.max(KR.moral, 64); if (KR.ziel === 'linie') KR.zt = Math.max(KR.zt, 48); };
    window.__cam = (x, y) => { window.__camDX = x - P.x; window.__camDY = y - P.y + 10; };
    window.__kampf = (cx, cy, rad, only) => { let b = null, d = 1e9; for (const e of enemies) if (e.kr && !e.dead && !e.mach && (!only || only(e))) { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < d && Math.hypot(e.x - cx, e.y - cy) < rad) { d = q; b = e; } }
      const tx = b ? b.x : cx, ty = b ? b.y + 4 : cy, dx = tx - P.x, dy = ty - P.y, n = b ? 18 : 5, far = Math.hypot(dx, dy) > n; __keys(far && dy < -4, far && dx < -4, far && dy > 4, far && dx > 4, !!b && d < 60); return b; };
    window.__schlacht = (ziel, sd, pre) => { G = null; __seed(sd); __vp(3); KR.row = 3; P.gold += 5000; bnWerben('klinge'); bnWerben('schuetze');
      startRoom('krieg', 3, { krSeite: 'aurelien', krFeind: 'karth', krZiel: ziel }); vrWetter('klar', 'tag'); VR.hh = 0; __off();
      for (let i = 0; i < pre; i++) { __hold(); __step(1); } const p = krPos(.42, .5); P.x = p.x; P.y = p.y; for (const u of BN.list) { u.x = P.x - 14; u.y = P.y + (u === BN.list[0] ? -14 : 14); } __snap(); window.__c = [p.x, p.y]; };
  });
  // --- Banner gestalten (echte Knöpfe) ---
  if (R.want('editor')) {
    await ev(() => { bnEditor('chr'); });
    await ui('editor', 62, i => { const KL = { 8: 'a:6', 16: 'z:5', 24: 'a:4', 32: 'z:3', 40: 'a:3', 48: 'z:1' }; if (KL[i]) { const b = document.querySelector('[data-act="bn_set"][data-id="' + KL[i] + '"]'); if (b) b.click(); } });
    fs.writeFileSync(OUT + '/raw/editor/info.json', JSON.stringify(await ev(() => ({ bn: krM().bn, text: bnText() }))));
  }
  // --- Söldnertrupp in der Schlacht ---
  if (R.want('trupp')) {
    await ev(() => { krM().bn = { a: 3, b: 1, z: 1 }; __schlacht('linie', 5, 150); });
    await R.cap('trupp', 100, `i => { __hold(); __kampf(__c[0] + 30, __c[1], 80); __cam(__c[0] + 10, __c[1] - 6); }`);
    fs.writeFileSync(OUT + '/raw/trupp/info.json', JSON.stringify(await ev(() => ({ trupp: BN.list.map(u => [u.name, u.bnS, Math.round(u.hp), u.maxHp]), gold: krM().tr.g }))));
  }
  // --- Trophäe: Hauptmann selbst besiegen ---
  if (R.want('tp')) {
    await ev(() => { krM().bn = { a: 3, b: 1, z: 1 }; krM().tp = {}; __schlacht('hauptmann', 9, 20); KR.ht = 0; window.__tpI = -1; window.__hpv = []; });
    await R.cap('tp', 600, `i => { __hold(); const e = KR.hpt; if (i % 50 === 0) __hpv.push(e ? Math.round(100 * e.hp / e.maxHp) : -1); if (e && !e.dead) { window.__c = [e.x, e.y]; const b = __kampf(e.x, e.y, 400, q => q === e); if (b && Math.hypot(b.x - P.x, b.y - P.y) < 70) for (let s = 0; s < CLASSES[P.cls].skills.length; s++) useSkill(s); } else { __keys(); if (window.__tpI < 0 && KR.aus) window.__tpI = i; } __cam(__c[0], __c[1] - 6); }`);
    fs.writeFileSync(OUT + '/raw/tp/info.json', JSON.stringify(await ev(() => ({ tpI: window.__tpI, hpv: __hpv, aus: KR.aus, tp: krM().tp, hpt: KR.hpt && KR.hpt.name, fahnen: KR.fahnen.map(f => f.r) }))));
  }
  // --- Ergebnis ---
  if (R.want('erg')) {
    await ev(() => { if (!KR.aus) return; KR.endT = 0; for (let i = 0; i < 6; i++) update(1 / 60); });
    await ui('erg', 30, i => { const p = document.querySelector('#panel') || window.panel; if (p) p.scrollTop = 0; });
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
