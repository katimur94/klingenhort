// Feature-Clip „Schmiede der Meister: dein eigenes Schwert“ (Schmiede aus 5.0, js/forge.js) – echte Bildschirme der Schmiede und echter Kampf
// teile:  Schritt 3 „Bauteile“ – drei Klingen (Meister) werden zu einer Großmeister-Klinge kombiniert (ON.fg_comb)
// vor:    Schritt 4 „Vorschau“ – Frostkern, Griff und Klinge ergeben das Schwert
// fertig: geschmiedet (ON.mw_make), Ergebnis-Ansicht
// kampf:  das neue Frost-Schwert gegen Feuer-Gegner (Schwäche: mehr Schaden)
// Aufruf: PROMO_OUT=/tmp/klingenhort-schmiede BASE=http://localhost:8766/ node scenes.js
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-schmiede';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 30, base: BASE });
  const { ev, page } = R;
  await R.assets();
  const ui = async (name, n, fn) => { const d = R.dir(name), box = []; for (let i = 0; i < n; i++) { if (fn) await ev(fn, i); await page.waitForTimeout(40); await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }); box.push(await ev(() => { const q = panel.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(Math.round); })); } fs.writeFileSync(`${d}/box.json`, JSON.stringify(box)); };
  await ev(() => {
    __seed(30); activateChar(0); P.lv = 40; P.act = 6; P.maxAct = 9; P.gold = 500000; for (const k in MATS) P.mats[k] = 999; P.parts = { 'klinge:6': 3, 'griff:7': 1, 'kern:frost:7': 1 };
    computeStats(); G = null; MW.slot = 'weapon'; MW.tier = -1; MW.pick = {}; MW.step = 1; mwInit(); wbTab = 'sch'; openWorkbench('smith'); MW.step = 3; openWorkbench(); panel.scrollTop = 0;
  });
  await ui('teile', 40, i => { if (i === 18) { ON.fg_comb('klinge:6'); panel.scrollTop = 0; } });
  await ev(() => { MW.step = 4; openWorkbench(); panel.scrollTop = 0; });
  await ui('vor', 30);
  const it = await ev(() => { ON.mw_make(); panel.scrollTop = 0; const f = P.bag.filter(x => x.mw).pop(); window.__mw = f; return f ? { name: itemName(f), el: f.el, rar: f.rar, dmg: Math.round(weaponDmg(f)) } : null; });
  console.log(JSON.stringify(it));
  await ui('fertig', 40);
  fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(it));
  await ev(() => { hideOverlay(); equipItem(window.__mw); computeStats(); window.__txtNo = null; __vp(3.6); __fight(0, 8, ['imp', 'lavadaemon', 'chort', 'imp', 'lavadaemon'], { keepN: 5, dist: 34, tanky: 2 }); __step(8); __snap(); });
  await R.cap('kampf', 75, `i => { __keep(0); P.cds[0] = 0; if (i % 25 === 8) useSkill(0); }`);
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
