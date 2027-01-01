// Wisch-Gesten in Menüs (7.3, js/controls.js wischReiter): echte Finger-Bewegungen (Touch-Ereignisse des Browsers) wechseln den Reiter –
// Charakter, Händler, Chronik, Schmiede, Basar. Kein Wechsel: zu kurz, senkrecht, zu langsam, am Bildschirmrand, zwei Finger, Textfeld,
// in seitlich scrollenden Leisten, ausgeschaltet, über das Ende hinaus. Ein Wisch löst keinen Knopf darunter aus. Schalter in der Steuerung.
// Aufruf: node wisch.js [ausgabeordner]   (BASE = Adresse des Spiels)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/klingenhort-test/wisch';
const BASE = (process.env.BASE || 'http://localhost:8777/').replace(/\/?$/, '/');
const fails = [], ok = (c, msg) => { if (!c) fails.push(msg); console.log((c ? '  ok   ' : '  FAIL ') + msg); };
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const [name, w, h] of [['hoch', 390, 844], ['quer', 844, 390]]) {
    console.log('Wisch-Gesten – ' + name);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'de-DE' }), page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(BASE + 'index.html'); await page.waitForFunction(() => typeof wischReiter === 'function' && typeof loadAll === 'function'); await page.waitForTimeout(800);
    const ev = (f, a) => page.evaluate(f, a), cdp = await ctx.newCDPSession(page);
    await ev(() => {
      localStorage.clear(); loadAll(); const c = newChar('knight', 'Wischer', 'normal', false); c.lv = 30; c.act = 4; c.maxAct = 4; c.story = {}; for (let i = 1; i <= 12; i++) c.story['a' + i] = 1;
      SAVE.chars.push(c); activateChar(0); SAVE.meta.hide.intro = true; SAVE.meta.seenVer = VERSION; for (const a of ACH) SAVE.meta.ach[a.id] = 1;
      P.gear.weapon = makeItem({ slot: 'weapon', base: 'sword', tier: 3, rar: 3 }); computeStats(); P.hp = P.st.hp; P.map = genMap(4); saveChar(); persist(); setState('menu');
    });
    const T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y], id) => ({ x, y, id })) });
    // von (x, y) um (dx, dy) wischen
    const wisch = async (dx, dy, o = {}) => {
      const x = o.x || w / 2 - dx / 2, y = o.y || h * .6, n = 6, zwei = o.zwei ? [[x, y + 60]] : [];
      await T('touchStart', [[x, y], ...zwei]);
      for (let i = 1; i <= n; i++) { await T('touchMove', [[x + dx * i / n, y + dy * i / n], ...zwei]); if (o.ms) await page.waitForTimeout(o.ms / n); }
      await T('touchEnd', []); await page.waitForTimeout(60);
    };
    const tab = () => ev(() => { const L = panel.querySelector('.tabs[role="tablist"]'), b = L && L.querySelector('[aria-selected="true"]'); return b ? b.dataset.id : null; });
    const reiter = () => ev(() => [...panel.querySelector('.tabs[role="tablist"]').querySelectorAll('[role="tab"]')].map(b => b.dataset.id));

    await ev(() => openChar('gear')); const R = await reiter(); ok(await tab() === R[0] && R.length >= 5, `Charakter offen (${R.length} Reiter)`);
    await wisch(-150, 0); ok(await tab() === R[1], 'nach links wischen → nächster Reiter (Talente)');
    await page.screenshot({ path: `${OUT}/${name}-talente.png` });
    await wisch(150, 6); ok(await tab() === R[0], 'nach rechts wischen → voriger Reiter');
    await wisch(150, 0); ok(await tab() === R[0], 'am ersten Reiter passiert nach rechts nichts');
    await wisch(-30, 0); ok(await tab() === R[0], 'zu kurzes Wischen zählt nicht');
    await wisch(-70, -140); ok(await tab() === R[0], 'schräg/senkrecht (Scrollen) zählt nicht');
    await wisch(-150, 0, { ms: 1000 }); ok(await tab() === R[0], 'langsames Ziehen zählt nicht');
    await wisch(-150, 0, { zwei: 1 }); ok(await tab() === R[0], 'zwei Finger zählen nicht');
    await wisch(150, 0, { x: 6 }); await ev(() => openChar('tal')); await wisch(150, 0, { x: 6 }); ok(await tab() === R[1], 'am Bildschirmrand (Zurück-Geste) passiert nichts');
    // kein Knopf unter dem Finger wird ausgelöst
    const knopf = await ev(() => { openChar('gear'); window.__k = []; panel.addEventListener('click', e => __k.push(e.isTrusted ? 1 : 0)); const b = [...panel.querySelectorAll('button')].map(b => b.getBoundingClientRect()).find(r => r.top > innerHeight * .3 && r.bottom < innerHeight - 20 && r.left > 160); return b ? [b.left + b.width / 2, b.top + b.height / 2] : null; });
    if (knopf) { await wisch(-120, 0, { x: knopf[0], y: knopf[1] }); ok(await ev(() => __k.every(t => !t)) && await tab() === R[1], 'ein Wisch über einen Knopf drückt ihn nicht'); }
    // alle Reiter der Reihe nach, am letzten ist Schluss
    await ev(() => openChar('gear')); for (let i = 1; i < R.length; i++) await wisch(-150, 0, { y: h * .7 });
    const letzter = await tab(); await wisch(-150, 0, { y: h * .7 }); ok(letzter === R[R.length - 1] && await tab() === letzter, 'durch alle Reiter bis zum letzten – dann passiert nichts mehr (' + letzter + ')');
    // Sperren: Textfeld, seitlich scrollende Leiste, Karte
    ok(await ev(() => { const d = document.createElement('div'); d.innerHTML = '<input id="wx1"><div id="wx2" style="overflow-x:auto;width:50px"><span style="display:block;width:300px">x</span></div><canvas id="wx3"></canvas><p id="wx4">x</p>'; panel.append(d); const r = [$('wx1'), $('wx2').firstChild, $('wx3'), $('wx4')].map(wischSperre); d.remove(); return r.join() === 'true,true,true,false'; }), 'gesperrt auf Textfeldern, seitlich scrollenden Leisten und Karten');
    // Schalter
    await ev(() => showControls()); const b = page.locator('[data-act="ctl_wisch"]'); await b.scrollIntoViewIfNeeded();
    ok(/WISCHEN AN/.test(await b.textContent()), 'Steuerung: Schalter „Wischen“, Standard an'); await page.screenshot({ path: `${OUT}/${name}-steuerung.png` });
    // nach einem Schwung rollt der Browser noch aus: der erste Tipp hält das nur an und wird nie ein Klick – deshalb erst neutral auf die Überschrift tippen
    await page.locator('#panel h2').first().tap(); await page.waitForTimeout(400);
    await b.tap(); await page.waitForTimeout(60); ok(await ev(() => ctlSet().wisch === false && /WISCHEN AUS/.test(panel.querySelector('[data-act="ctl_wisch"]').textContent)), 'antippen → aus');
    await ev(() => openChar('gear')); await wisch(-150, 0); ok(await tab() === R[0], 'ausgeschaltet: Wischen tut nichts');
    await ev(() => { const s = SAVE.meta.settings.ctl; delete s.wisch; ctlSet(); }); ok(await ev(() => ctlSet().wisch === true), 'alter Spielstand ohne das Feld: an');
    ok(!errs.length, 'keine Fehler im Spiel' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await browser.close();
  console.log(fails.length ? `\n${fails.length} FEHLER` : '\nWisch-Gesten: alles grün');
  process.exit(fails.length ? 1 : 0);
})();
