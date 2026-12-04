// Krieg der Kronen 4 – Belagerung (7.0): Burgen in drei Phasen (Tor brechen, Burghof halten, Feldherr) und Feldherren als Rivalen.
// Prüft die Regeln: Belagerung nur an feindlichen Festungen mit einer Provinz der eigenen Seite daneben, Aufbau (Mauer, Tor, nur der Held
// bricht das Tor), Pfeile von der Mauer angekündigt, Burghof-Zeit läuft nur im Hof, Feldherr mit Namen und Stufe, Sieg plündert die Festung
// (Festung bleibt, Nachbarprovinz wechselt, Lohn), Feldherr steigt nach jeder Belagerung auf, Niederlage zählt auch, Spielstand (Standard,
// Reparatur, alter Stand). Dazu der getippte Ablauf (Handy hoch und quer, PC) mit Bildschirmfotos.
// Aufruf: node belagerung.js [ausgabeordner]   (BASE = Adresse des Spiels)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/klingenhort-test/belagerung';
const BASE = (process.env.BASE || 'http://localhost:8777/').replace(/\/?$/, '/');
const fails = [], ok = (c, msg) => { if (!c) fails.push(msg); console.log((c ? '  ok   ' : '  FAIL ') + msg); };
const HERO = () => {
  localStorage.clear(); loadAll();
  const c = newChar('knight', 'Söldner', 'normal', false); c.lv = 30; c.act = 4; c.maxAct = 4; c.st9 = 1; c.story = {}; for (let i = 1; i <= 12; i++) c.story['a' + i] = 1;
  SAVE.chars.push(c); activateChar(0); SAVE.meta.hide.intro = true; for (const a of ACH) SAVE.meta.ach[a.id] = 1;
  P.gear.weapon = makeItem({ slot: 'weapon', base: CLASSES[P.cls].start, tier: 3, rar: 3 }); computeStats(); P.hp = P.st.hp; P.map = genMap(P.act); SAVE.meta.krieg.pro = 1; saveChar(); persist();
};
const TOOLS = () => {
  window.schritte = (sek, vor) => { const n = Math.round(sek * 60); for (let i = 0; i < n; i++) { if (vor && vor(i) === false) return i / 60; hitStop = 0; slowmo = 0; update(1 / 60); T += 1 / 60; } return sek; };
  // Belagerung der Karth-Festung für Aurelien (eine Provinz Aureliens daneben)
  window.belagere = () => { const K = kkKarte(); K.fz = null; const p = KK_FEST.karth; const q = KK_NB[p].find(x => !KK_IST_FEST(x)); K.o[q] = 'aurelien'; ON.kk_bel(p + ':aurelien'); return { p, q }; };
  window.ende = win => { krEnd(win); KR.endT = 0; for (let i = 0; i < 4; i++) update(1 / 60); return state; };
  return true;
};
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  console.log('Belagerung – Regeln');
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'de-DE' });
    const errs = []; page.on('pageerror', e => errs.push(e.message + ' @ ' + ((e.stack || '').split('\n')[1] || '').trim()));
    await page.goto(BASE + 'index.html'); await page.waitForTimeout(1200);
    const ev = (f, a) => page.evaluate(f, a);
    await ev(TOOLS); await ev(HERO);
    const A = await ev(() => {
      const o = {}, K = kkKarte();
      o.daten = Object.keys(FELDHERR).every(r => REICHE[r].aktiv && FELDHERR[r].n().length > 5 && FELDHERR[r].k().length > 2) && !!KR_ZIEL.belagerung && !KR_ZIELE.includes('belagerung') && EN.kr_tor && EN.kr_tor.hidden;
      // nur an feindlichen Festungen mit eigener Provinz daneben
      K.fz = null; ON.kk_bel(KK_FEST.karth + ':karth'); o.eigen = !K.fz;
      ON.kk_bel(KK_FEST.karth + ':nordmark'); o.ohneGrenze = !K.fz;   // Nordmark grenzt zum Start nicht an Karths Festung
      ON.kk_bel('3:aurelien'); o.keineFestung = !K.fz;
      const b = belagere(); o.start = !!K.fz && K.fz.auf === 2 && K.fz.p === KK_FEST.karth && K.fz.s === 'aurelien' && K.fz.f === 'karth';
      ON.kk_fz(kkGrenzen(K)[0][0] + ':' + kkGrenzen(K)[0][1] + ':1'); o.einer = K.fz.auf === 2;
      // Spielstand: Feldzug-Art 2 bleibt erhalten, Unsinn wird repariert
      o.fix = kkFix(JSON.parse(JSON.stringify(K))).fz.auf === 2 && !kkFix(Object.assign({}, JSON.parse(JSON.stringify(K)), { fz: { p: 3, s: 'aurelien', f: 'karth', auf: 2 } })).fz;
      const fh = belFix({ karth: { lv: 999, sg: -3, nl: 'x' }, quatsch: 1 }); o.fhFix = fh.karth.lv === BEL_MAX && fh.karth.sg === 0 && fh.karth.nl === 0 && !fh.quatsch && fh.nordmark.lv === 0;
      const alt = JSON.parse(JSON.stringify(SAVE.meta)); delete alt.krieg.fh; o.alt = !!fixMeta(alt).krieg.fh.karth;
      const roh = JSON.parse(JSON.stringify(SAVE.meta)); roh.krieg.fh.sylvara.lv = 7; o.bleibt = fixMeta(roh).krieg.fh.sylvara.lv === 7;
      window.__b = b; return o;
    });
    ok(A.daten, 'Vier Feldherren mit Namen (je aktives Reich), Ziel „Belagerung“ nur von der Kriegskarte (nicht im Wechsel der Kriegsgebiete), Burgtor als eigener Gegner');
    ok(A.eigen && A.ohneGrenze && A.keineFestung, 'Belagern geht nur an einer feindlichen Festung, an die eine Provinz der eigenen Seite grenzt');
    ok(A.start && A.einer, 'Belagerung beginnt als Feldzug auf der Kriegskarte – daneben kein zweiter Feldzug');
    ok(A.fix && A.fhFix && A.alt && A.bleibt, 'Spielstand: Belagerung bleibt gespeichert, Unsinn wird repariert; Feldherren: Standard, Grenzen, alter Stand ohne Feldherren lädt');

    const B = await ev(() => {
      const o = {}; Math.random = mulberry(70);
      ON.kk_los(); o.los = state === 'play' && KR.on && KR.ziel === 'belagerung' && KR.side === 'aurelien' && KR.foe === 'karth' && BEL.ph === 1;
      o.mauer = BEL.wall.length >= 12 && BEL.wall.every(w => w.solid) && !!BEL.tor && BEL.tor.tor === 1 && BEL.torO.solid && BEL.tor.maxHp > 1000;
      // Soldaten schlagen das Tor nicht – nur der Held
      const ks = window.krShot; let np = 0, minW = 9; window.krShot = (a, x, y, op) => { const s = ks(a, x, y, op); if (s && a === 'pfeil' && op && op.team === 'karth' && !op.from) { np++; minW = Math.min(minW, s.max); } return s; };
      P.inv = 1e9; const h0 = BEL.tor.hp; schritte(8, () => { P.inv = 1e9; KR.moral = 80; }); o.soldaten = BEL.tor.hp === h0; window.krShot = ks;
      // Pfeile von der Mauer: angekündigt, mindestens KR_WARN_MIN
      o.pfeile = np >= 2 && minW >= KR_WARN_MIN - .001; o.np = np;
      // Tor einschlagen
      hurtEnemy(BEL.tor, BEL.tor.hp + 10, 0, 0, 0); schritte(.2, () => { P.inv = 1e9; });
      o.tor = BEL.ph === 2 && BEL.torO.dead && !BEL.torO.solid;
      // Burghof: Zeit läuft nur im Hof
      const h1 = BEL.ht; P.x = BEL.hof.x - 120; P.y = BEL.hof.y; schritte(2, () => { P.inv = 1e9; KR.moral = 80; P.x = BEL.hof.x - 120; P.y = BEL.hof.y; }); o.draussen = BEL.ht === h1;
      schritte(3, () => { P.inv = 1e9; KR.moral = 80; P.x = BEL.hof.x; P.y = BEL.hof.y; }); o.drin = BEL.ht < h1 - 2.5;
      BEL.ht = .05; schritte(.3, () => { P.inv = 1e9; KR.moral = 80; P.x = BEL.hof.x; P.y = BEL.hof.y; });
      o.fh = BEL.ph === 3 && KR.hpt === BEL.fh && BEL.fh.name === FELDHERR.karth.n() && BEL.fh.maxHp > 0 && krCount() <= KR_CAP;
      o.hp0 = BEL.fh.maxHp;
      // Feldherr besiegen → Sieg, Festung geplündert
      const g0 = P.gold, r0 = krRuf('aurelien'), K = kkKarte();
      hurtEnemy(BEL.fh, BEL.fh.hp + 10, 0, 0, 0); schritte(3.5, () => { P.inv = 1e9; });
      o.sieg = state === 'menu' && /SIEG/.test(panel.textContent) && /geplündert/.test(panel.textContent) && /FELDHERR/.test(panel.textContent);
      o.festung = K.o[KK_FEST.karth] === 'karth' && !K.fz && K.log.some(e => e.k === 'bel') && KK_NB[KK_FEST.karth].filter(q => K.o[q] === 'aurelien').length >= 2;
      o.lohn = P.gold - g0 > 0 && krRuf('aurelien') - r0 >= 100;
      const R = belFh('karth'); o.rivale = R.sg === 1 && R.nl === 0 && R.lv === 1;
      ON.kr_weiter(); o.zurueck = /KRIEGSKARTE/.test(panel.querySelector('.head').textContent);
      // zweite Belagerung: der Feldherr ist stärker; Niederlage zählt auch und lässt ihn aufsteigen
      belagere(); ON.kk_los(); hurtEnemy(BEL.tor, BEL.tor.hp + 10, 0, 0, 0); schritte(.2, () => { P.inv = 1e9; }); BEL.ht = .05; schritte(.3, () => { P.inv = 1e9; KR.moral = 80; P.x = BEL.hof.x; P.y = BEL.hof.y; });
      o.staerker = BEL.fh && BEL.fh.maxHp > o.hp0 && BEL.fh.fhLv === 1;
      ende(false); const R2 = belFh('karth'); o.niederlage = R2.nl === 1 && R2.lv === 2 && /steigt auf/.test(panel.textContent) && !!kkKarte().fz;
      // normale Schlachten zählen nicht für eine Belagerung
      ON.kr_rueckzug(); startRoom('krieg', 3, { krSeite: 'aurelien', krFeind: 'karth', fz: 1, krZiel: 'linie' }); ende(true); o.normal = kkKarte().fz && kkKarte().fz.auf === 2;
      return o;
    });
    ok(B.los && B.mauer, 'Zur Belagerung: Burgmauer quer übers Feld (feste Hindernisse), Burgtor in der Mitte mit viel Leben');
    ok(B.soldaten, 'Soldaten schlagen das Tor nicht ein – das ist Aufgabe des Helden');
    ok(B.pfeile, `Pfeile von der Mauer: ${B.np} Salven in 8 s, angekündigt wie jeder Beschuss (mindestens KR_WARN_MIN)`);
    ok(B.tor, 'Phase 1 → 2: Tor gebrochen, die Lücke in der Mauer ist offen');
    ok(B.draussen && B.drin, 'Phase 2: die Zeit im Burghof läuft nur, solange der Held drinsteht');
    ok(B.fh, 'Phase 3: der Feldherr von Karth tritt mit Namen an (Obergrenze der Soldaten hält)');
    ok(B.sieg && B.festung && B.lohn, 'Sieg: Festung geplündert (bleibt beim Reich), eine Nachbarprovinz wechselt, Bericht schreibt mit, Lohn ≥ 100 Kriegsruf');
    ok(B.rivale && B.zurueck, 'Feldherr merkt sich den Sieg und steigt auf; Weiter → Kriegskarte');
    ok(B.staerker && B.niederlage, 'Nächste Belagerung: der Feldherr ist stärker; eine Niederlage zählt auch, er steigt erneut auf, die Belagerung bleibt offen');
    ok(B.normal, 'Normale Schlachten zählen nicht für eine Belagerung');
    ok(!errs.length, 'keine Fehler im Spiel' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await page.close();
  }

  // Getippter Ablauf mit Bildschirmfotos
  for (const [w, h, nm, touch] of [[390, 844, 'hoch', true], [844, 390, 'quer', true], [1280, 720, 'pc', false]]) {
    console.log(`\nBelagerung – Ablauf ${w}×${h}${touch ? ' (Touch)' : ' (Maus)'}`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'de-DE', hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(BASE + 'index.html'); await page.waitForTimeout(1200);
    const ev = (f, a) => page.evaluate(f, a), shot = n => page.screenshot({ path: `${OUT}/${nm}-${n}.png` });
    const tap = async sel => { const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); if (touch) await el.tap(); else await el.click(); await page.waitForTimeout(160); };
    const layout = () => ev(touch => { const r = [], vw = innerWidth; for (const b of panel.querySelectorAll('button')) { const q = b.getBoundingClientRect(); if (!q.width) continue; const kopf = !!b.closest('.head'); if (q.left < -1 || q.right > vw + 1) r.push('breit: ' + b.textContent.trim().slice(0, 24)); if (touch && !kopf && q.height < 43.5) r.push('klein (' + Math.round(q.height) + '): ' + (b.textContent.trim() || b.getAttribute('aria-label')).slice(0, 24)); } if (panel.scrollWidth > panel.clientWidth + 2) r.push('Tafel scrollt quer'); return r; }, touch);
    await ev(TOOLS); await ev(HERO);
    await ev(() => { const K = kkKarte(); const q = KK_NB[KK_FEST.karth].find(x => !KK_IST_FEST(x)); K.o[q] = 'aurelien'; kkOpen('map'); });
    await tap(`.kkp[data-id="${await ev(() => KK_FEST.karth)}"]`);
    ok(await ev(() => !!panel.querySelector('[data-act="kk_bel"][data-id$=":aurelien"]') && /Belagerung: Tor brechen/.test(panel.textContent)), 'Festung antippen: Knopf „Festung belagern (für Aurelien)“ mit Erklärung');
    await shot('1-festung');
    await tap('[data-act="kk_bel"][data-id$=":aurelien"]');
    ok(await ev(() => /BELAGERUNG/.test(panel.textContent) && /Feldherrin Vex/.test(panel.textContent) && !!panel.querySelector('[data-act="kk_los"]')), 'Belagerung steht oben: Festung, drei Phasen, der Feldherr mit Stufe');
    await shot('2-belagerung');
    let ln = await layout(); ok(!ln.length, 'Kriegskarte mit Belagerung passt aufs Bild' + (ln.length ? ': ' + ln.join('; ') : ''));
    await tap('[data-act="kk_los"]'); await page.waitForTimeout(600);
    ok(await ev(() => state === 'play' && KR.ziel === 'belagerung' && /BRICH DAS TOR/.test($('krT').textContent) && $('krZl').textContent === 'TOR'), 'Schlacht: oben „BRICH DAS TOR“ mit Leben des Tors');
    await ev(() => { P.inv = 1e9; const t = BEL.tor; P.x = t.x + (KR.geo.hz ? 30 : 0); P.y = t.y + (KR.geo.hz ? 0 : 30); cam.x = clamp(P.x - VW / 2, 0, Math.max(0, AW - VW)); cam.y = clamp(P.y - 10 - VH / 2, 0, Math.max(0, AH - VH)); });
    await page.waitForTimeout(700); await shot('3-tor');
    await ev(() => { hurtEnemy(BEL.tor, BEL.tor.hp + 10, 0, 0, 0); });
    await page.waitForTimeout(500);
    ok(await ev(() => BEL.ph === 2 && /BURGHOF/.test($('krT').textContent)), 'Tor gebrochen: oben „HALTE DEN BURGHOF“');
    await ev(() => { P.inv = 1e9; P.x = BEL.hof.x; P.y = BEL.hof.y; });
    await page.waitForTimeout(600); await shot('4-hof');
    await ev(() => { BEL.ht = .05; });
    await page.waitForTimeout(700);
    ok(await ev(() => BEL.ph === 3 && /VEX/.test($('krT').textContent)), 'Burghof gehalten: der Feldherr erscheint, oben sein Name');
    await shot('5-feldherr');
    await ev(() => { P.inv = 1e9; hurtEnemy(BEL.fh, BEL.fh.hp + 10, 0, 0, 0); });
    await page.waitForFunction(() => state === 'menu' && /SIEG/.test(panel.textContent), null, { timeout: 8000 });
    await page.waitForTimeout(300); await shot('6-sieg');
    ok(await ev(() => /geplündert/.test(panel.textContent) && /stärker zurück/.test(panel.textContent)), 'Ergebnis: Festung geplündert, der Feldherr kommt stärker zurück');
    ln = await layout(); ok(!ln.length, 'Ergebnis passt aufs Bild' + (ln.length ? ': ' + ln.join('; ') : ''));
    await tap('[data-act="kr_weiter"]');
    ok(await ev(() => /KRIEGSKARTE/.test(panel.querySelector('.head').textContent) && /plündert die Festung/.test(panel.textContent)), 'Zurück auf der Kriegskarte: der Bericht nennt die Plünderung');
    await ev(() => kriegChronik('map'));
    ok(await ev(() => /DIE FELDHERREN/.test(panel.textContent) && /Feldherrin Vex Aschenzunge/.test(panel.textContent) && /Stufe 2/.test(panel.textContent)), 'Chronik der Kronen: Abschnitt „Die Feldherren“ mit Stufe und Bilanz');
    await shot('7-chronik');
    ok(await ev(() => { hbBuild(); return !!HB.by['krieg:belagerung'] && /Burghof/.test(HB.by['krieg:belagerung'].b()); }), 'Handbuch: Eintrag „Belagerung und Feldherren“');
    ok(!errs.length, 'keine Fehler im Spiel' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await browser.close();
  console.log(fails.length ? `\n${fails.length} FEHLER` : '\nBelagerung: alles grün');
  process.exit(fails.length ? 1 : 0);
})();
