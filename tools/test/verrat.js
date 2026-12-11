// Krieg der Kronen 5 – Verrat (7.1): das Schattenkonzil, Hinterhalte, Chronik Akt 2 mit Entscheidung, Wetter und Tageszeit.
// Prüft die Regeln: Konzil-Einheiten (Daten), Konzil ist nicht wählbar (Seitenwahl, Spielstand, Feldzug), Hinterhalt nur mit Akt 2 und nie bei
// Belagerungen, Hinterhalt erscheint am Feldrand (Obergrenze hält), Konzil kämpft gegen beide Heere und den Helden – und beide gegen das Konzil,
// Kill zählt normal, Entscheidung wird gespeichert und wirkt (Gnade: Vorwarnung, ein Schatten weniger; Urteil: Kriegsruf), alter Spielstand
// ohne neue Felder lädt, Kriegskarte zeigt das Konzil (erobert nicht mit), Wetter und Tageszeit werden gesetzt, „+1 Bauteil“.
// Dazu der getippte Ablauf (Handy hoch und quer, PC): Chronik zeigt Akt 2, Entscheidung per Antippen, Kriegskarte, Hinterhalt im Bild.
// Aufruf: node verrat.js [ausgabeordner]   (BASE = Adresse des Spiels)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/klingenhort-test/verrat';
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
  window.schlacht = (ziel, o) => { startRoom('krieg', 3, Object.assign({ krSeite: 'aurelien', krFeind: 'karth', fz: 1, krZiel: ziel || 'linie' }, o || {})); return KR.on; };
  window.schutz = () => { P.inv = 1e9; P.hp = P.st.hp; KR.moral = 80; if (KR.ziel === 'linie') KR.zt = 60; };
  window.ende = win => { krEnd(win); KR.endT = 0; for (let i = 0; i < 4; i++) update(1 / 60); return state; };
  // Hinterhalt sofort auslösen (n Schatten geplant) und abwarten, bis sie aus dem Portal sind
  window.hinterhalt = n => { VR.n = n || 4; VR.hh = KR.t + .05; VR.st = ''; schritte(1.2, schutz); return VR.list; };
  return true;
};
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  console.log('Verrat – Regeln');
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'de-DE' });
    const errs = []; page.on('pageerror', e => errs.push(e.message + ' @ ' + ((e.stack || '').split('\n')[1] || '').trim()));
    await page.goto(BASE + 'index.html'); await page.waitForTimeout(1200);
    const ev = (f, a) => page.evaluate(f, a);
    await ev(TOOLS); await ev(HERO);

    const A = await ev(() => {
      const o = {}, K = REICHE.konzil, ids = ['kr_z_assassine', 'kr_z_beschwoerer', 'kr_z_schleier'];
      o.en = ids.every(k => EN[k] && EN[k].ai === 'krieg' && EN[k].kr[0] === 'konzil' && EN[k].cost >= 99 && BODIES[EN[k].body] && BODIES[EN[k].body].sp === EN[k].sp && DYES.some(d => d.id === EN[k].dye) && EN[k].desc)
        && EN.kr_z_assassine.kr[1] === 'nah' && EN.kr_z_beschwoerer.kr[1] === 'magier' && EN.kr_z_schleier.kr[1] === 'hauptmann' && ['kr_z_assassine', 'kr_z_beschwoerer'].every(k => EN[k].dye === 'purpur');
      o.reich = K.schatten === 1 && !K.aktiv && K.einh.length >= 3 && K.einh.every(t => EN[t] && EN[t].kr[0] === 'konzil') && EN[K.hpt].kr[1] === 'hauptmann' && K.hptN === 'Der Schleier' && Array.isArray(K.masch) && !KR_AKTIV.includes('konzil') && !!iconURL(['pa', 'kr_w_konzil']);
      o.welle = poolFor(300).filter(k => EN[k].kr && EN[k].kr[0] === 'konzil').length === 0;
      // nicht wählbar: Seitenwahl, gespeicherte Seite, Feldzug, Kriegskasse
      krWahl(2); o.wahl = !panel.querySelector('[data-act="kr_seite"][data-id="konzil"]') && panel.querySelectorAll('[data-act="kr_seite"]').length === 2;
      ON.kr_seite('konzil'); o.seite = state !== 'play' && !KR.on;
      o.fix = krFix({ seite: 'konzil' }).seite === '';
      const Kk = kkKarte(); Kk.fz = null; const nb = KK_NB.findIndex((l, p) => Kk.o[p] && !KK_IST_FEST(p) && l.some(q => Kk.o[q] === '')); ON.kk_fz(nb + ':konzil:1'); o.fz = !Kk.fz;
      const mk = krM().r.konzil.mk; ON.kr_kasse('konzil:gold'); o.kasse = krM().r.konzil.mk === mk;
      // Spielstand: alter Stand ohne Entscheidung lädt; Entscheidung bleibt; Unsinn wird 0
      const alt = JSON.parse(JSON.stringify(SAVE.meta)); delete alt.krieg.ch; const fa = fixMeta(alt); o.alt = fa.krieg.ch && !fa.krieg.ch.a2_wahl;
      const neu = JSON.parse(JSON.stringify(SAVE.meta)); neu.krieg.ch.a2_wahl = 2; neu.krieg.ch.a2_1 = 1; const fn = fixMeta(neu); o.bleibt = fn.krieg.ch.a2_wahl === 2 && fn.krieg.ch.a2_1 === 1;
      const kaputt = JSON.parse(JSON.stringify(SAVE.meta)); kaputt.krieg.ch.a2_wahl = 'gnade'; o.kaputt = fixMeta(kaputt).krieg.ch.a2_wahl === 0;
      // Kriegskarte: Nebel-Provinzen gehören dem Konzil (bleiben '' im Spielstand), erobern nicht mit
      const leer = Kk.o.map((k, p) => k === '' ? p : -1).filter(p => p >= 0); o.k0 = leer.length === 2;
      const alt2 = kkFix({ o: KK_START.map((k, p) => p === leer[0] ? 'konzil' : k) }); o.kfix = alt2.o[leer[0]] === '' && alt2.o[leer[1]] === '';
      const T0 = { o: KK_START.slice(), t: 0, tag: 0, fz: null, fest: {}, log: [], nb: [] }; for (let d = 0; d < 400; d++) kkTag(T0, 1000 + d); o.stabil = leer.every(p => T0.o[p] === '') && KR_AKTIV.every(k => T0.o.includes(k));
      return o;
    });
    ok(A.en && A.reich && A.welle, 'Drei Konzil-Einheiten (Assassine nah, Beschwörer Magier, Der Schleier als Hauptmann; violett, KI „krieg“), REICHE.konzil gefüllt, nie in normalen Wellen');
    ok(A.wahl && A.seite && A.fix && A.fz && A.kasse, 'Das Konzil ist nicht wählbar: keine Karte in der Seitenwahl, kein Start, Spielstand verwirft „konzil“ als Seite, kein Feldzug, keine Kasse');
    ok(A.alt && A.bleibt && A.kaputt, 'Spielstand: alter Stand ohne Entscheidung lädt (keine Wahl), die Entscheidung bleibt gespeichert, Unsinn wird 0');
    ok(A.k0 && A.kfix && A.stabil, 'Kriegskarte: zwei Konzil-Provinzen bleiben „“ im Spielstand (auch aus kaputten Ständen) und ändern sich in 400 Kriegstagen nicht – die vier Reiche leben');

    const B = await ev(() => {
      const o = {}, M = krM(), rnd0 = Math.random;
      // Hinterhalt nur mit Akt 2, nie bei Belagerung – beim Start entschieden
      Math.random = () => .1; M.sg = 7; schlacht('linie'); o.ohneAkt2 = VR.hh === 0;
      M.sg = 8; schlacht('linie'); o.mitAkt2 = VR.hh >= 25 && VR.hh <= 40 && VR.n >= 3 && VR.n <= 5;
      Math.random = () => .9; schlacht('linie'); o.zufall = VR.hh === 0; Math.random = () => .1;
      const K = kkKarte(); K.fz = null; const q = KK_NB[KK_FEST.karth].find(x => !KK_IST_FEST(x)); K.o[q] = 'aurelien'; ON.kk_bel(KK_FEST.karth + ':aurelien'); ON.kk_los(); o.belagerung = KR.ziel === 'belagerung' && VR.hh === 0; K.fz = null;
      Math.random = rnd0; o.chance = VR_CHANCE;
      // Hinterhalt im Kampf: zur geplanten Zeit, am Feldrand, Obergrenze hält
      schlacht('linie'); VR.hh = 0; schritte(3, schutz); const n0 = krCount();
      const L = hinterhalt(5); o.n = L.length; o.da = VR.st === 'kampf' && L.length >= 3 && L.length <= 5 && L.every(e => e.kr.team === 'konzil' && e.st !== 'spawn') && krCount() <= KR_CAP;
      o.banner = /HINTERHALT/.test($('banTitle').textContent) && /beide Heere/.test($('banSub').textContent) && /HINTERHALT/.test($('vrW').textContent);
      // echter Kampf: wer trifft wen (Held unsichtbar, damit nur die Heere und die Schatten kämpfen)
      const ks = window.krStrike, paare = {}; window.krStrike = (u, t) => { if (t && t !== P && t.kr) paare[u.kr.team + '>' + t.kr.team] = 1; return ks(u, t); };
      for (const e of L) e.hp = e.maxHp = e.maxHp * 3; const kh = L.map(e => e.hp); let mitte = krPos(.5, .5);
      for (const e of L) { e.x = mitte.x + (Math.random() - .5) * 40; e.y = mitte.y + (Math.random() - .5) * 30; }
      schritte(10, () => { schutz(); P.stealth = 99; P.x = krPos(.05, .5).x; P.y = krPos(.05, .5).y; });
      window.krStrike = ks; o.paare = Object.keys(paare).sort().join(' ');
      o.beide = paare['konzil>aurelien'] && paare['konzil>karth'] && paare['aurelien>konzil'] && paare['karth>konzil'];
      o.verletzt = L.some((e, i) => e.dead || e.hp < kh[i]);
      // Feindschaft: Konzil ↔ Feind, Konzil ↔ Verbündete, Konzil → Held
      const k = L.find(e => !e.dead && e.def === EN.kr_z_assassine) || L.find(e => !e.dead) || L.find(e => e.def === EN.kr_z_assassine) || L[0], f = enemies.find(e => e.kr && !e.dead && e.kr.team === KR.foe), a = KR.al.find(u => !u.dead);
      const far = u => { u.x = KR.geo.hz ? BD.x0 + 8 : BD.x0 + 8; u.y = BD.y0 + 8; }, near = (u, d) => { u.x = k.x + d; u.y = k.y; };
      for (const u of KR.list) if (u !== k) far(u); P.stealth = 99; krUpd(0);
      near(f, 12); o.kf = krTarget(k) === f && krTarget(f) === k; far(f);
      near(a, 12); o.ka = krTarget(k) === a && krTarget(a) === k; far(a);
      P.stealth = 0; P.x = k.x + 10; P.y = k.y; o.kp = krTarget(k) === P;
      // Kill durch den Helden zählt normal; alle tot → abgewehrt (ohne Entscheidung: kein Kriegsruf)
      P.stealth = 0; const s0 = SAVE.meta.stats.krSold || 0, g0 = KR.gef, r0 = krRuf('aurelien'); const lebt = L.filter(e => !e.dead);
      for (const e of lebt) hurtEnemy(e, e.hp + 10, 0, 0, 0);
      schritte(.2, schutz); o.kill = (SAVE.meta.stats.krSold || 0) - s0 === lebt.length && KR.gef - g0 >= lebt.length;
      o.ab = VR.st === 'ab' && VR.ab === 1 && krRuf('aurelien') === r0;
      ende(true); o.res = /HINTERHALT/.test(panel.textContent) && /abgewehrt/.test(panel.textContent);
      // Urteil: +Kriegsruf bei der eigenen Seite nach jedem abgewehrten Hinterhalt
      M.ch.a2_wahl = 2; schlacht('linie'); VR.hh = 0; schritte(1, schutz); const L2 = hinterhalt(4); o.u_n = L2.length === 4; const r1 = krRuf('aurelien');
      for (const e of L2) hurtEnemy(e, e.hp + 10, 0, 0, 0); schritte(.2, schutz); o.urteil = krRuf('aurelien') - r1 >= VR_RUF && VR.ruf === VR_RUF;
      ende(true); o.u_res = new RegExp('\\+' + VR_RUF + ' Kriegsruf').test(panel.textContent);
      // Gnade: Flüstern VR_WARN Sekunden vorher, Orte markiert, ein Schatten weniger
      M.ch.a2_wahl = 1; schlacht('linie'); schritte(1, schutz); VR.n = 4; VR.hh = KR.t + VR_WARN + .6; VR.st = '';
      schritte(1, schutz); o.warn = VR.st === 'warn' && VR.pos && VR.pos.length === 3 && /Flüstern/.test($('toast').textContent);
      schritte(VR_WARN + .3, schutz); o.g_n = VR.st === 'kampf' && VR.list.length === 3;
      // ohne Gnade keine Warnung
      M.ch.a2_wahl = 2; schlacht('linie'); schritte(1, schutz); VR.n = 4; VR.hh = KR.t + 2; VR.st = ''; schritte(1, schutz); o.keineWarn = VR.st === '';
      // Obergrenze: volles Feld → Platz wird gemacht
      for (let i = 0; i < 30; i++) { const p = krPos(.6, Math.random()); krFoe('kr_k_soeldner', p.x, p.y); const q = krPos(.3, Math.random()); krAlly('kr_a_schild', q.x, q.y); } krUpd(0);
      const voll = krCount(); hinterhalt(5); o.cap = voll >= KR_CAP - 1 && krCount() <= KR_CAP && VR.list.length >= 2;
      // Schleier ab Kapitel 3
      M.sg = 16; schlacht('linie'); schritte(.5, schutz); const L3 = hinterhalt(4); o.schleier = L3.some(e => e.def === EN.kr_z_schleier && e.name === 'Der Schleier') && KR.hpt !== L3.find(e => e.def === EN.kr_z_schleier);
      const sh = L3.find(e => e.def === EN.kr_z_schleier); hurtEnemy(sh, sh.hp + 10, 0, 0, 0); schritte(.2, schutz); o.kein_sieg = KR.on && !KR.aus;
      // neues Kapitel von Akt 2 im Ergebnis
      M.ch.a2_wahl = 0; M.sg = 11; schlacht('linie'); VR.hh = 0; schritte(.3, schutz); ende(true); o.kapitel = M.sg === 12 && !!panel.querySelector('[data-act="vr_akt"][data-id="1:res"]') && /Akt 2/.test(panel.textContent);
      return o;
    });
    ok(B.ohneAkt2 && B.mitAkt2 && B.zufall && B.belagerung && B.chance === .25, `Hinterhalt: nur wenn Akt 2 offen ist (ab ${8} Kriegssiegen), Chance ${B.chance * 100} % beim Start entschieden, nach 25–40 s, nie bei Belagerungen`);
    ok(B.da && B.banner, `Hinterhalt erscheint (${B.n} Schatten aus dem Portal), Banner „HINTERHALT!“, Anzeige oben, Obergrenze hält`);
    ok(B.kf && B.ka && B.kp, 'Feindschaft: Konzil zielt auf Feind, Verbündete und den Helden – Feind und Verbündete zielen auf das Konzil');
    ok(B.beide && B.verletzt, 'Im echten Kampf: Konzil schlägt beide Heere, beide Heere schlagen das Konzil (' + B.paare + ')');
    ok(B.kill && B.ab && B.res, 'Kill eines Schattens durch den Helden zählt normal; alle besiegt → Hinterhalt abgewehrt (ohne Entscheidung kein Kriegsruf), steht im Ergebnis');
    ok(B.u_n && B.urteil && B.u_res, `Urteil: abgewehrter Hinterhalt bringt +${15} Kriegsruf bei der eigenen Seite (auch im Ergebnis)`);
    ok(B.warn && B.g_n && B.keineWarn, 'Gnade: ein Flüstern warnt vorher und markiert die Orte, ein Schatten weniger; ohne Gnade keine Warnung');
    ok(B.cap, 'Volles Feld: Platz wird gemacht, die Obergrenze hält');
    ok(B.schleier && B.kein_sieg, 'Ab Kapitel 3 führt der Schleier den Hinterhalt an – sein Fall beendet die Schlacht nicht');
    ok(B.kapitel, 'Der Sieg, der ein Kapitel von Akt 2 öffnet, zeigt es im Ergebnis zum Lesen');

    const C = await ev(() => {
      const o = {}, seen = new Set(), zeiten = new Set();
      for (let i = 0; i < 24; i++) { schlacht('linie'); seen.add(VR.w); zeiten.add(VR.z); if (!VR_WETTER[VR.w] || !VR_ZEIT[VR.z]) o.bad = 1; }
      o.vielfalt = seen.size >= 3 && zeiten.size >= 2;
      const K = kkKarte(); K.fz = null; const q = KK_NB[KK_FEST.karth].find(x => !KK_IST_FEST(x)); K.o[q] = 'aurelien'; ON.kk_bel(KK_FEST.karth + ':aurelien'); ON.kk_los(); o.bel = KR.ziel === 'belagerung' && !!VR_WETTER[VR.w] && !!VR_ZEIT[VR.z] && $('vrW').textContent.length > 3; K.fz = null;
      schlacht('linie'); vrWetter('regen', 'nacht'); o.nacht = bg.b.dark >= .5 && $('vrW').textContent === 'REGEN · NACHT';
      vrWetter('klar', 'tag'); o.tag = bg.b.dark <= .3;
      // Regen löscht Brände schneller
      const brand = () => { KR.fires.length = 0; KR.fires.push({ x: 0, y: 0, r: 10, life: 4.6, max: 4.6, tick: 9, dmg: 0, team: 'x', own: true }); schritte(2, schutz); return KR.fires.length ? KR.fires[0].life : 0; };
      const kl = brand(); vrWetter('regen', 'tag'); const rg = brand(); o.regen = rg < kl - .8;
      // Zeichnen: jedes Wetter, auch im Leistungs-Modus; Ankündigungen werden über Nacht/Nebel noch einmal gezeichnet
      for (const w of Object.keys(VR_WETTER)) for (const z of Object.keys(VR_ZEIT)) { vrWetter(w, z); render(); SAVE.meta.settings.perf = true; render(); SAVE.meta.settings.perf = false; }
      const kd = window.krDrawShot; let n = 0; window.krDrawShot = s => { n++; return kd(s); };
      vrWetter('nebel', 'nacht'); krShot('pfeil', P.x, P.y, { team: KR.foe }); render(); const nNacht = n; n = 0; vrWetter('klar', 'tag'); render(); window.krDrawShot = kd; o.ansage = nNacht === 2 && n === 1;
      return o;
    });
    ok(!C.bad && C.vielfalt && C.bel, 'Wetter (klar, Regen, Nebel, Ascheregen) und Tageszeit (Tag, Abend, Nacht) werden bei jeder Kriegsschlacht gewürfelt – auch bei Belagerungen');
    ok(C.nacht && C.tag && C.regen, 'Nacht dunkelt ab, Anzeige oben „REGEN · NACHT“; Regen löscht brennenden Boden schneller');
    ok(C.ansage, 'Bei Nacht und Nebel wird jede Ankündigung über dem Wetter noch einmal gezeichnet (am Tag nicht); Leistungs-Modus zeichnet ohne Fehler');

    const D = await ev(() => {
      const o = {}, lr = window.lootRule, sv = window.salvage, tx = window.txt, got = [];
      window.lootRule = () => 'zer'; window.txt = (x, y, s, c) => { got.push(s); return tx(x, y, s, c); };
      const drop = parts => { window.salvage = () => ({ parts }); pickups.length = 0; pickups.push({ k: 'loot', it: makeItem({ slot: 'weapon', base: CLASSES[P.cls].start, tier: 1, rar: 0 }), x: P.x, y: P.y, z: 0, vz: 0, vx: 0, vy: 0, t: 1 }); updPickups(1 / 60); };
      schlacht('linie'); schutz(); drop({ a: 1 }); drop({ a: 2, b: 1 });
      window.lootRule = lr; window.salvage = sv; window.txt = tx;
      o.eins = got.includes('+1 Bauteil'); o.drei = got.includes('+3 Bauteile'); o.got = got.join(' | ');
      return o;
    });
    ok(D.eins && D.drei, 'Auto-Zerlegen: „+1 Bauteil“ bei einem, „+3 Bauteile“ bei mehreren (' + D.got + ')');
    ok(!errs.length, 'keine Fehler im Spiel' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await page.close();
  }

  // Getippter Ablauf mit Bildschirmfotos
  for (const [w, h, nm, touch, wahl] of [[390, 844, 'hoch', true, 1], [844, 390, 'quer', true, 2], [1280, 720, 'pc', false, 1]]) {
    console.log(`\nVerrat – Ablauf ${w}×${h}${touch ? ' (Touch)' : ' (Maus)'}`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'de-DE', hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(BASE + 'index.html'); await page.waitForTimeout(1200);
    const ev = (f, a) => page.evaluate(f, a), shot = n => page.screenshot({ path: `${OUT}/${nm}-${n}.png` });
    const tap = async sel => { const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); if (touch) await el.tap(); else await el.click(); await page.waitForTimeout(160); };
    const layout = () => ev(touch => { const r = [], vw = innerWidth; for (const b of panel.querySelectorAll('button')) { const q = b.getBoundingClientRect(); if (!q.width) continue; const kopf = !!b.closest('.head'); if (q.left < -1 || q.right > vw + 1) r.push('breit: ' + b.textContent.trim().slice(0, 24)); if (touch && !kopf && q.height < 43.5) r.push('klein (' + Math.round(q.height) + '): ' + (b.textContent.trim() || b.getAttribute('aria-label')).slice(0, 24)); } if (panel.scrollWidth > panel.clientWidth + 2) r.push('Tafel scrollt quer'); return r; }, touch);
    await ev(TOOLS); await ev(HERO);
    await ev(() => { krM().sg = 12; kriegChronik('map'); });
    const ch = await ev(() => ({ h: /AKT 2 · VERRAT/.test(panel.textContent), b0: !!panel.querySelector('[data-act="vr_akt"][data-id="0"]'), b1: !!panel.querySelector('[data-act="vr_akt"][data-id="1"]'), b2: !!panel.querySelector('[data-act="vr_akt"][data-id="2"]'), hint: /Entscheidung/.test(panel.textContent) }));
    ok(ch.h && ch.b0 && ch.b1 && !ch.b2 && ch.hint, 'Chronik: Abschnitt „AKT 2 · VERRAT“ mit den Kapiteln 1 und 2 (12 Siege), Kapitel 3 noch zu, Hinweis auf die Entscheidung');
    await page.locator('.krakt2').first().scrollIntoViewIfNeeded(); await shot('1-chronik');
    await tap('[data-act="vr_akt"][data-id="1"]');
    ok(await ev(() => !!panel.querySelector('.dlg') && /Akt 2/.test((panel.querySelector('h2') || {}).textContent || '')), 'Kapitel 2 „Die Maske“ lässt sich lesen');
    await shot('2-maske');
    for (let i = 0; i < 6 && await ev(() => !!panel.querySelector('.dlg')); i++) await tap('[data-act="dlgnext"]');
    ok(await ev(() => /EINE ENTSCHEIDUNG/.test(panel.textContent) && panel.querySelectorAll('[data-act="vr_wahl"]').length === 2), 'Am Ende von Kapitel 2: die Entscheidung mit zwei Knöpfen (Gnade, Urteil)');
    await shot('3-entscheidung');
    let ln = await layout(); ok(!ln.length, 'Entscheidung passt aufs Bild' + (ln.length ? ': ' + ln.join('; ') : ''));
    await tap(`[data-act="vr_wahl"][data-id^="${wahl}:"]`);
    ok(await ev(w => krM().ch.a2_wahl === w && !!panel.querySelector('.dlg'), wahl), `Antippen speichert die Wahl (${wahl === 1 ? 'Gnade' : 'Urteil'}), eine Antwort folgt`);
    await tap('[data-act="dlgnext"]');
    ok(await ev(w => /CHRONIK DER KRONEN/.test(panel.textContent) && (w === 1 ? /Deine Wahl: Gnade/ : /Deine Wahl: Urteil/).test(panel.textContent), wahl), 'Zurück in der Chronik: die getroffene Entscheidung steht bei Akt 2');
    await ev(() => { krM().sg = 16; kriegChronik('map'); });
    const t3 = wahl === 1 ? 'Ein Flüstern im Nebel' : 'Das Urteil der Kronen';
    ok(await ev(t => !!panel.querySelector('[data-act="vr_akt"][data-id="2"]') && panel.querySelector('[data-act="vr_akt"][data-id="2"]').textContent.includes(t), t3), `Kapitel 3 offen (16 Siege) – Titel je nach Wahl: „${t3}“`);
    await page.locator('.krakt2').first().scrollIntoViewIfNeeded(); await shot('4-chronik-wahl');
    ln = await layout(); ok(!ln.length, 'Chronik mit Akt 2 passt aufs Bild' + (ln.length ? ': ' + ln.join('; ') : ''));
    await tap('[data-act="vr_akt"][data-id="2"]');
    ok(await ev(w => { const s = panel.textContent; return !!panel.querySelector('.dlg') && (w === 1 ? /Flüstern/ : /Tisch/).test(s); }, wahl), 'Kapitel 3 erzählt je nach Wahl anders');
    for (let i = 0; i < 6 && await ev(() => !!panel.querySelector('.dlg')); i++) await tap('[data-act="dlgnext"]');
    // Kriegskarte: das Konzil in der Mitte
    await ev(() => kkOpen('map'));
    ok(await ev(() => panel.querySelectorAll('.kkp.konzil img').length === 2 && /Das Schattenkonzil 2/.test(panel.querySelector('.kkleg').textContent)), 'Kriegskarte: zwei Provinzen des Schattenkonzils mit Wappen, Legende „Das Schattenkonzil 2“');
    const kp = await ev(() => kkKarte().o.indexOf(''));
    await tap(`.kkp[data-id="${kp}"]`);
    ok(await ev(() => /Hier sitzt das Schattenkonzil/.test(panel.textContent) && !panel.querySelector('[data-act="kk_fz"]')), 'Konzil-Provinz antippen: Erklärung, kein Feldzug möglich');
    await shot('5-karte');
    // Schlacht mit Hinterhalt, Regen bei Nacht
    await ev(() => { krM().sg = 9; schlacht('linie'); vrWetter('regen', 'nacht'); });
    await page.waitForTimeout(500);
    await ev(() => { hinterhalt(4); P.inv = 1e9; const e = VR.list[0]; P.x = e.x + (KR.geo.hz ? 0 : 40) * 0; P.y = e.y; cam.x = clamp(P.x - VW / 2, 0, Math.max(0, AW - VW)); cam.y = clamp(P.y - VH / 2, 0, Math.max(0, AH - VH)); krShot('katapult', P.x + 30, P.y, { team: KR.foe }); });
    await page.waitForTimeout(500);
    ok(await ev(() => state === 'play' && /REGEN · NACHT · HINTERHALT/.test($('vrW').textContent) && !$('krhud').hidden && VR.list.length >= 3), 'Schlacht: oben „REGEN · NACHT · HINTERHALT!“, die Schatten sind auf dem Feld');
    await shot('6-hinterhalt');
    ok(await ev(() => { hbBuild(); return !!HB.by['krieg:verrat'] && /Gnade/.test(HB.by['krieg:verrat'].b()) && /Regen/.test(HB.by['krieg:verrat'].b()); }), 'Handbuch: Eintrag „Verrat: Schattenkonzil, Hinterhalte, Wetter“');
    ok(!errs.length, 'keine Fehler im Spiel' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await browser.close();
  console.log(fails.length ? `\n${fails.length} FEHLER` : '\nVerrat: alles grün');
  process.exit(fails.length ? 1 : 0);
})();
