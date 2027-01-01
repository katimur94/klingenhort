// Krieg der Kronen 7 – Der Splitterthron (7.3): Finale der Chronik (Akt 4), Schlacht in drei Phasen, Enden, Kriegsjahre+.
// Prüft die Regeln: Freischaltung (Akt 2 entschieden, Akt 3 offen, 32 / 36 Kriegssiege), Aufbau der Schlacht (Thron, vier Reiche an deiner Seite,
// Konzil als Gegner, nie im Wechsel der Ziele, kein Hinterhalt, zählt für keinen Feldzug), Phase 1 (Schattenheer, läuft von selbst durch),
// Phase 2 (Schleier teilt sich zweimal, Trugbilder; Gnade: Zeichen am echten, Urteil: vier Kämpfer), Phase 3 (Hohler König, vier Kronen, jeder
// Beschuss angekündigt, Schutz durch zwei Splitter, danach wankt er), Obergrenze der Soldaten, Sieg, Niederlage und Wiederholen, Tod.
// Jedes Ende: Bedingung (Rang, Gnade/Urteil), Epilog 4–7 Zeilen, Wirkung auf Gold/Kriegsruf/Marken/Material, zuletzt gewähltes gilt, Zählung n/m.
// Kriegsjahre+: Stufe wirkt auf Leben, Schaden, Beschuss und Lohn, nur in Kriegsschlachten; Stufe 0 = wie bisher; nächste Stufe nach Thron-Sieg.
// Spielstand: alter Stand ohne Feld, kaputte Werte, Speichern und Laden, offene Entscheidung überlebt das Schließen.
// Dazu der getippte Ablauf (Handy hoch und quer, PC) mit Bildschirmfotos: Chronik → Schlacht → drei Phasen → Ergebnis → Entscheidung → Epilog → Stufe.
// Aufruf: node thron.js [ausgabeordner]   (BASE = Adresse des Spiels)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/klingenhort-test/thron';
const BASE = (process.env.BASE || 'http://localhost:8777/').replace(/\/?$/, '/');
const fails = [], ok = (c, msg) => { if (!c) fails.push(msg); console.log((c ? '  ok   ' : '  FAIL ') + msg); };
const HERO = () => {
  localStorage.clear(); loadAll();
  const c = newChar('knight', 'Söldner', 'normal', false); c.lv = 30; c.act = 4; c.maxAct = 4; c.st9 = 1; c.story = {}; for (let i = 1; i <= 12; i++) c.story['a' + i] = 1;
  SAVE.chars.push(c); activateChar(0); SAVE.meta.hide.intro = true; for (const a of ACH) SAVE.meta.ach[a.id] = 1;
  P.gear.weapon = makeItem({ slot: 'weapon', base: CLASSES[P.cls].start, tier: 3, rar: 3 }); computeStats(); P.hp = P.st.hp; P.map = genMap(P.act);
  const M = krM(); M.pro = 1; M.sg = 36; M.ch.a2_wahl = 1; M.ch.a4_1 = 1; M.r.aurelien.ruf = 400; M.r.karth.ruf = 700; M.r.nordmark.ruf = 100; saveChar(); persist();
};
const TOOLS = () => {
  window.schritte = (sek, vor) => { const n = Math.round(sek * 60); for (let i = 0; i < n; i++) { if (vor && vor(i) === false) return i / 60; hitStop = 0; slowmo = 0; update(1 / 60); T += 1 / 60; } return sek; };
  window.schlacht = (ziel, o) => { startRoom('krieg', 3, Object.assign({ krSeite: 'aurelien', krFeind: 'karth', fz: 1, krZiel: ziel || 'linie' }, o || {})); VR.hh = 0; return KR.on; };
  window.schutz = () => { P.inv = 1e9; P.hp = P.st.hp; KR.moral = 80; if (KR.ziel === 'linie') KR.zt = 60; };
  window.ende = win => { krEnd(win); KR.endT = 0; for (let i = 0; i < 4; i++) update(1 / 60); return state; };
  window.thron = w => { if (w != null) krM().ch.a2_wahl = w; krM().ch.a4_1 = 1; ON.th_los(); schritte(.1, schutz); return KR.on && KR.ziel === 'thron'; };
  window.toete = e => hurtEnemy(e, e.hp + 10, 0, 0, 0);
  window.lies = () => { let n = 0; while (DLG && n++ < 30) DLG.next(); return n; };   // Dialog durchblättern
  // Sieg am Thron und ein Ende wählen
  window.siegUnd = (k, w) => { thron(w); ende(true); ON.kr_weiter(); if (k) { ON.th_wahl(k); lies(); ON.th_fertig(); } return krM().th.e; };
  return true;
};
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const lauscher = (page, errs) => { page.on('pageerror', e => errs.push(e.message + ' @ ' + ((e.stack || '').split('\n')[1] || '').trim())); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('Konsole: ' + m.text().slice(0, 200)); }); };
  const regeln = async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'de-DE' }), errs = []; lauscher(page, errs);
    await page.goto(BASE + 'index.html'); await page.waitForTimeout(1200);
    const ev = (f, a) => page.evaluate(f, a);
    await ev(TOOLS); await ev(HERO);
    console.log('Der Splitterthron – Regeln');

    const A = await ev(() => {
      const o = {}, M = krM();
      o.daten = !!EN.kr_z_koenig && EN.kr_z_koenig.ai === 'krieg' && EN.kr_z_koenig.kr[0] === 'konzil' && EN.kr_z_koenig.cost >= 99 && !!KR_ZIEL.thron && !KR_ZIELE.includes('thron') && KR_AKT4[0].ab === 32 && KR_AKT4[1].ab === 36;
      const zu = () => !thOffen(0) && !thOffen(1); M.ch.a4_1 = 0;
      M.ch.a2_wahl = 0; M.sg = 40; o.ohneWahl = zu(); kriegChronik('map'); o.hinweis = /AKT 4 · DER SPLITTERTHRON/.test(panel.textContent) && /Akt 4 beginnt erst/.test(panel.textContent) && !panel.querySelector('[data-act="th_los"]');
      ON.th_los(); o.sperre = !KR.on && !DLG;
      M.ch.a2_wahl = 1; M.sg = 31; o.ab31 = zu(); M.sg = 32; o.ab32 = thOffen(0) && !thOffen(1); kriegChronik(); o.k1 = panel.querySelectorAll('[data-act="th_akt"]').length === 1 && !panel.querySelector('[data-act="th_los"]') && !/ENDEN GESEHEN/.test(panel.textContent);
      M.sg = 36; o.ab36 = thOffen(1); kriegChronik(); o.k2 = panel.querySelectorAll('[data-act="th_akt"]').length === 2 && !!panel.querySelector('[data-act="th_los"]') && /ENDEN GESEHEN/.test(panel.textContent) && !panel.querySelector('[data-act="th_st"]');
      // Texte: Gnade und Urteil erzählen anders, Banner kommt vor, Kapitel wird gemerkt
      const tx = i => KR_AKT4[i].L().map(l => l[1]).join(' '); const g = tx(0) + tx(1); M.ch.a2_wahl = 2; const u = tx(0) + tx(1); o.anders = g !== u && g.includes(bnText()) && u.includes(bnText()) && /Maske/.test(u); M.ch.a2_wahl = 1;
      ON.th_akt('0'); o.lesen = !!DLG && M.ch.a4_0 === 1 && /Akt 4/.test(panel.textContent); lies(); o.zurueck = /CHRONIK DER KRONEN/.test(panel.textContent);
      // der Sieg, der ein Kapitel öffnet, zeigt es im Ergebnis
      M.sg = 31; schlacht('linie'); ende(true); o.res = M.sg === 32 && !!panel.querySelector('[data-act="th_akt"][data-id="0:res"]'); M.sg = 36;
      // Kriegskarte: der Nebel in der Mitte
      KKV.sel = KK_START.indexOf(''); kkOpen('map'); o.karte = /Hier steht der Splitterthron/.test(panel.textContent);
      // erstes Mal: Kapitel 2 vor der Schlacht
      ON.th_los(); o.erst = !!DLG && M.ch.a4_1 === 1; lies(); o.start = KR.on && KR.ziel === 'thron' && state === 'play';
      return o;
    });
    ok(A.daten, 'Daten: der Hohle König als Einheit des Konzils, Schlacht-Ziel „thron“ nicht im Wechsel der Kriegsgebiete, Kapitel ab 32 und 36 Siegen');
    ok(A.ohneWahl && A.hinweis && A.sperre && A.ab31 && A.ab32 && A.ab36, 'Freischaltung: zu ohne Entscheidung in Akt 2, Kapitel 1 ab 32, Schlacht ab 36 Kriegssiegen');
    ok(A.k1 && A.k2 && A.anders && A.lesen && A.zurueck && A.res, 'Chronik zeigt Kapitel und Schlacht-Knopf; Gnade und Urteil erzählen anders, dein Banner kommt vor; neues Kapitel steht im Ergebnis');
    ok(A.karte && A.erst && A.start, 'Kriegskarte: der Nebel in der Mitte führt zum Thron; beim ersten Mal kommt Kapitel 2 vor der Schlacht');

    const B = await ev(() => {
      const o = {}, M = krM(); thron(1);
      o.seite = KR.side === 'karth' && KR.foe === 'konzil' && TH.ph === 1 && VR.hh === 0 && VR.w === 'nebel';   // Reich mit dem höchsten Kriegsruf
      const wer = new Set(KR.al.map(u => u.kr.w)); o.vier = ['aurelien', 'nordmark', 'sylvara', 'karth'].every(r => wer.has(r)) && KR.al.every(u => u.kr.team === 'karth'); o.feinde = enemies.every(e => e.kr && e.kr.team === 'konzil');
      o.kulisse = obs.filter(x => Math.hypot(x.x - TH.x, x.y - TH.y) < 24 && x.solid).length >= 3; const td = window.thThronBild; let gz = 0; window.thThronBild = (...a) => { gz++; return td(...a); }; render(); window.thThronBild = td; o.gemalt = gz === 1;
      o.hud = /SCHLAG DAS HEER ZURÜCK · 0\/34/.test($('krT').textContent) || /SCHLAG DAS HEER/.test($('krT').textContent);
      // Phase 1 läuft von selbst durch, wenn der Held nur dasteht und die Soldaten kämpfen
      const ks = window.krShot; let min = 9, max = 0, n = 0; window.krShot = (...a) => { const s = ks(...a); if (s && !s.own) { min = Math.min(min, s.max); n++; } return s; };
      o.t1 = schritte(150, () => { schutz(); max = Math.max(max, krCount()); if (TH.ph === 2) return false; }); o.ph2 = TH.ph === 2 && thGefallen() === TH_HEER; o.warn1 = min >= KR_WARN_MIN - .001 && n > 2; o.max = max;
      schritte(3, schutz); const S = TH.schl; o.schleier = !!S && S.def === EN.kr_z_schleier && enemies.includes(S);
      // Trugbilder: zwei, gleicher Name und gleicher Lebensbalken, bringen nichts
      S.st = 'move'; hurtEnemy(S, S.hp - S.maxHp * .6, 0, 0, 0); schritte(.05, schutz); o.teil = TH.split === 1 && TH.bilder.length === 2 && TH.bilder.every(e => e.name === S.name && e.hp / e.maxHp < S.hp / S.maxHp + .05 && e.hp / e.maxHp > S.hp / S.maxHp - .2 /* ein Verbündeter darf schon getroffen haben */ && e.hp < S.hp * .3 && e.def !== EN.kr_z_schleier && !e.xp && !e.gold);
      o.gnade = thZiel() === S && !KR.al.some(u => u.thb); const tp0 = M.tp.konzil;
      schritte(.8, schutz); toete(TH.bilder[0]); schritte(.05, schutz); o.bild = M.tp.konzil === tp0 && TH.ph === 2 && TH.split === 1;
      hurtEnemy(S, S.hp - S.maxHp * .3, 0, 0, 0); schritte(.8, schutz); o.teil2 = TH.teil === 2 && TH.bilder.length === 2;
      toete(S); schritte(.05, schutz); o.weg = TH.ph === 3 && !TH.bilder.length && M.tp.konzil === tp0 + 1;
      // Hohler König
      schritte(3.3, schutz); const k = TH.koenig; o.koenig = !!k && KR.hpt === k && k.t === 'kr_z_koenig' && k.sc > 1.5; min = 9; n = 0;
      const kronen = new Set(), arten = new Set(); window.krShot = (a, ...r) => { const s = ks(a, ...r); if (s && !s.own) { arten.add(a); min = Math.min(min, s.max); n++; } return s; };
      schritte(20, () => { schutz(); kronen.add(TH.krone); k.hp = Math.max(k.hp, k.maxHp * .8); const p = krPos(.5, .5 + .3 * Math.sin(KR.t)); P.x = p.x; P.y = p.y; });
      P.x = k.x + 20; P.y = k.y; TH.rt = 0; TH.mt = 3; schritte(.6, () => { schutz(); k.hp = k.maxHp * .8; }); window.krShot = ks;
      o.kronen = ['aurelien', 'nordmark', 'sylvara', 'karth'].every(r => kronen.has(r)) && ['katapult', 'ballista', 'pfeil', 'magie', 'ring'].every(a => arten.has(a)); o.warn3 = min >= KR_WARN_MIN - .001; o.n3 = n;
      // Schutz des Throns
      k.kr.sp = null; hurtEnemy(k, k.hp - k.maxHp * .49, 0, 0, 0); schritte(.05, schutz); o.schutz = TH.schutz === 1 && TH.splitter.length === 2; const h = k.hp; hurtEnemy(k, 500, 0, 0, 0); schritte(.05, schutz); o.fest = k.hp === h;
      toete(TH.splitter[0]); schritte(.1, schutz); o.eins = TH.schutz === 1 && thZiel() === TH.splitter[1]; toete(TH.splitter[1]); schritte(.05, schutz); o.wankt = !TH.schutz && k.stun > 3;
      render(); o.cap = krCount() <= KR_CAP;
      // Soldaten und Beschuss kratzen den König nur
      const h1 = k.hp; krDmg(k, 1e9, 0, 0); o.zaeh = h1 - k.hp <= k.maxHp * .011 && !KR.aus;
      const g0 = P.gold, r0 = krRuf('karth'), K = kkKarte(), sg = M.sg; K.fz = { p: 20, s: 'karth', f: 'sylvara', n: 1, auf: 1 };
      toete(k); o.sieg = KR.aus === 1; schritte(3, () => { P.inv = 1e9; }); o.res = state === 'menu' && /DER HOHLE KÖNIG IST GEFALLEN/.test(panel.textContent) && /Vor den Thron treten/.test(panel.textContent);
      o.fz = K.fz && K.fz.n === 1; K.fz = null; o.lohn = P.gold - g0 > kkLohn().gold && krRuf('karth') - r0 >= 65 && M.sg === sg + 1 && M.th.sg === 1 && M.th.w === 1;
      return o;
    });
    ok(B.seite && B.vier && B.feinde, 'Schlacht: Soldaten aller vier Reiche auf deiner Seite (Kriegsruf fürs beste Reich), Gegner nur das Konzil, Nebel, kein zusätzlicher Hinterhalt');
    ok(B.kulisse && B.gemalt && B.hud, 'Der Splitterthron steht fest auf dem Feld und wird gezeichnet; Anzeige oben zählt das Schattenheer');
    ok(B.ph2 && B.warn1 && B.max <= 22, `Phase 1: Schattenheer fällt (${TH_(B.t1)} s, wenn der Held nur zusieht), Beschuss angekündigt, höchstens ${B.max} Soldaten auf dem Feld`);
    ok(B.schleier && B.teil && B.teil2, 'Phase 2: der Schleier teilt sich zweimal in drei Gestalten – Trugbilder mit gleichem Namen und Balken, wenig Leben, ohne Lohn');
    ok(B.gnade && B.bild && B.weg, 'Gnade: der echte ist markiert; ein Trugbild zählt nicht als Sieg über den Schleier, der echte bringt die Trophäe und beendet die Phase');
    ok(B.koenig && B.kronen && B.warn3, `Phase 3: der Hohle König trägt alle vier Kronen und schießt mit Katapult, Balliste, Pfeilen, Meteoren und Ring (${B.n3} Einschläge, alle angekündigt)`);
    ok(B.schutz && B.fest && B.eins && B.wankt, 'Bei halbem Leben schützt ihn der Thron: kein Schaden, bis beide Splitter zerschlagen sind, dann wankt er');
    ok(B.cap && B.zaeh, 'Obergrenze der Soldaten hält; Soldaten und Beschuss nehmen dem König höchstens 1 % je Treffer');
    ok(B.sieg && B.res && B.lohn && B.fz, 'Sieg: Ergebnis mit „Vor den Thron treten“, Lohn obendrauf, zählt als Kriegssieg, aber für keinen Feldzug');

    const C = await ev(() => {
      const o = {}, M = krM(), t = M.th;
      ON.kr_weiter(); const ids = () => [...panel.querySelectorAll('[data-act="th_wahl"]')].map(b => b.dataset.id).join();
      o.ids = ids(); o.wahl = o.ids === 'selbst,frei,karth,maske'; o.wirk = [...panel.querySelectorAll('.vrwahl .krside')].every(x => /Wirkung: .{8,}/.test(x.textContent)); o.hinweis = /Noch nicht möglich: Aurelien, Nordmark, Sylvara/.test(panel.textContent) && /Marschall/.test(panel.textContent);
      ON.th_wahl('aurelien'); ON.th_wahl('bund'); o.sperre = t.w === 1 && !t.e;
      // Schließen mitten in der Entscheidung: bleibt offen
      persist(); loadAll(); activateChar(0); o.offen = krM().th.w === 1; kriegChronik('map'); o.knopf = !!panel.querySelector('[data-act="th_ent"]'); ON.th_ent(); o.wieder = ids() === 'selbst,frei,karth,maske';
      // Rang und bestes Reich
      const R = krM().r; for (const r of KR_AKTIV) R[r].ruf = 0; R.sylvara.ruf = 5; o.best = thWaehlbar().join() === 'selbst,frei,sylvara,maske'; for (const r of KR_AKTIV) R[r].ruf = 600; o.alle = thWaehlbar().length === 7; krM().ch.a2_wahl = 2; o.urteil = thWaehlbar().includes('bund') && !thWaehlbar().includes('maske') && thErreichbar().length === 7; krM().ch.a2_wahl = 1;
      // Epiloge: 4–7 Zeilen, alle verschieden, eigene Wirkung
      const E = Object.keys(TH_ENDE), tx = E.map(k => TH_ENDE[k].L()); o.epi = E.length === 8 && tx.every(L => L.length >= 4 && L.length <= 7 && L.every(l => l[1].length > 15 && (typeof l[0] === 'string' ? SPEAKERS[l[0]] : l[0].n))) && new Set(tx.map(L => L.map(l => l[1]).join())).size === 8 && new Set(E.map(thWirk)).size === 8 && E.every(k => iconURL(['pa', TH_ENDE[k].ic]).length > 100);
      // wählen: Epilog, Schluss-Tafel, Kriegsjahre+
      ON.th_wahl('selbst'); o.dlg = !!DLG && krM().th.w === 0; const n = lies(); o.zeilen = n === TH_ENDE.selbst.L().length; o.tafel = /DER SÖLDNERKÖNIG/.test(panel.textContent) && /Enden gesehen: 1\/7/.test(panel.textContent) && /KRIEGSJAHRE\+ FREIGESCHALTET/.test(panel.textContent);
      ON.th_fertig(); o.chronik = /ENDEN GESEHEN 1\/7/.test(panel.textContent) && panel.querySelectorAll('.thend .t').length === 7 && panel.querySelectorAll('.thend .t.aus').length === 6 && /Jetzt gilt „Der Söldnerkönig“/.test(panel.textContent) && panel.querySelectorAll('[data-act="th_st"]').length === 11 && panel.querySelectorAll('[data-act="th_st"]:not(:disabled)').length === 2;
      ON.th_epi('selbst'); o.nach = !!DLG; lies(); ON.th_epi('frei'); o.nachZu = !DLG;
      return o;
    });
    ok(C.wahl && C.wirk && C.hinweis && C.sperre, 'Entscheidung: selbst, zerschlagen, bestes Reich, Maske (Gnade) – jede Wirkung steht vor der Wahl; Reiche ohne Rang Marschall fehlen mit Hinweis' + (C.wahl ? '' : ' (' + C.ids + ')'));
    ok(C.offen && C.knopf && C.wieder, 'Spiel geschlossen, bevor entschieden ist: die Entscheidung wartet in der Chronik');
    ok(C.best && C.alle && C.urteil, 'Reiche: das beste immer, die anderen ab Marschall; Maske nur nach Gnade, Bund nur nach Urteil – je Held sieben Enden erreichbar');
    ok(C.epi && C.dlg && C.zeilen && C.tafel, 'Acht Enden mit eigenem Epilog (4–7 Zeilen), eigener Wirkung und eigenem Bild; Schluss-Tafel mit Wirkung und Kriegsjahre+');
    ok(C.chronik && C.nach && C.nachZu, 'Chronik: Enden gesehen 1/7, gesehene nachlesen, ungesehene verdeckt; Kriegsjahre+ Stufe 0 und 1 offen');

    const D = await ev(() => {
      // Wirkung: gleiche Schlacht, gleicher Zufall, einmal ohne und einmal mit Ende
      const o = {}, M = krM(), t = M.th, probe = (e, side, st) => { t.e = e || ''; t.st = st || 0; t.mx = Math.max(t.mx, t.st); for (const r of KR_AKTIV) M.r[r].ruf = 1000; for (const r of REICH_ORDER) M.tp[r] = 0; M.sg = 100; const r0 = Math.random; schlacht('linie', { krSeite: side || 'nordmark', krFeind: 'sylvara' }); KR.moral = 50; KR.caps = 0; Math.random = mulberry(5);
        const v = { g: P.gold, r: krRuf(KR.side), f: krRuf('sylvara'), m: M.r[KR.side].mk, e: P.mats.kriegseisen || 0, b: P.mats.bannerstoff || 0 }; krEnd(true); Math.random = r0;
        const z = { g: P.gold - v.g, r: krRuf(KR.side) - v.r, f: krRuf('sylvara') - v.f, m: M.r[KR.side].mk - v.m, e: P.mats.kriegseisen - v.e, b: P.mats.bannerstoff - v.b, L: KR.lohn }; KR.endT = 0; for (let i = 0; i < 4; i++) update(1 / 60); z.txt = panel.textContent; return z; };
      const N = probe(''), eq = (a, b, k) => k.every(x => a[x] === b[x]); o.basis = N.f === -5 && !N.L.th;
      const s = probe('selbst'); o.selbst = s.g === N.g + Math.round(N.g * .1) && eq(s, N, ['r', 'm', 'e', 'b', 'f']) && s.L.got[0].n === s.g && /Der Söldnerkönig/.test(s.txt);
      const f = probe('frei'); o.frei = f.f === 0 && eq(f, N, ['g', 'r', 'm', 'e', 'b']); krWahl(2); o.freiTxt = !/verliert dort/.test(panel.textContent);
      const n = probe('nordmark'), n2 = probe('karth'); o.reich = n.r === N.r + Math.round(N.r * .1) && eq(n, N, ['g', 'm', 'e', 'b', 'f']) && eq(n2, N, ['g', 'r', 'm', 'e', 'b', 'f']);
      const m = probe('maske'); o.maske = m.e === N.e + 1 && m.b === N.b + 1 && eq(m, N, ['g', 'r', 'm', 'f']) && m.L.got[1].n === m.e;
      const b = probe('bund'); o.bund = b.m === N.m + 1 && eq(b, N, ['g', 'r', 'e', 'b', 'f']);
      // Kriegsjahre+: Lohn je Stufe
      const k3 = probe('', 'nordmark', 3), k10 = probe('', 'nordmark', 10); o.lohn = k3.g === N.g + Math.round(N.g * .3) && k3.r === N.r + Math.round(N.r * .3) && k3.m === N.m + 2 && k10.g === N.g * 2 && k10.m === N.m + 5 && /Kriegsjahre\+ Stufe 3/.test(k3.txt);
      const v = probe('selbst', 'nordmark', 2); o.beides = v.g === N.g + Math.round(N.g * .3);
      // Gegner: Leben, Schaden, Beschuss, Maschinen – nur Feinde, nur im Krieg
      const mess = st => { t.st = st; t.e = ''; schlacht('maschine'); const e = enemies.find(x => x.t === 'kr_k_soeldner'), a = KR.al.find(x => x.t === 'kr_a_schild'), S = krShot('katapult', P.x, P.y, { team: 'karth' }), E = krShot('katapult', P.x, P.y, { team: 'aurelien' }); return { hp: e.maxHp, atk: e.atk, ahp: a.maxHp, aatk: a.atk, s: S.dmg, es: E.dmg, m: KR.zm.e.maxHp, hud: $('vrW').textContent }; };
      const g0 = mess(0), g5 = mess(5), q = (a, b2, f2) => Math.abs(a / b2 - f2) < .03; o.gegner = q(g5.hp, g0.hp, 1.6) && q(g5.atk, g0.atk, 1.3) && q(g5.s, g0.s, 1.3) && q(g5.m, g0.m, 1.6) && g5.ahp === g0.ahp && g5.aatk === g0.aatk && g5.es === g0.es; o.hud = /KRIEGSJAHRE\+ 5/.test(g5.hud) && !/KRIEGSJAHRE/.test(g0.hud);
      t.st = 5; krWahl(2); o.wahl = /Kriegsjahre\+ Stufe 5: Feinde \+60 % Leben/.test(panel.textContent); kkOpen('map'); o.karte = /Kriegsjahre\+ 5/.test(panel.textContent);
      KR.on = false; startRoom('kampf', 1); const x1 = spawnEnemy('orc', { x: 100, y: 100, instant: true }).maxHp; t.st = 0; const x0 = spawnEnemy('orc', { x: 100, y: 100, instant: true }).maxHp; o.nurKrieg = x0 === x1;
      return o;
    });
    ok(D.basis && D.selbst && D.frei && D.freiTxt, 'Wirkung: „Den Thron besteigen“ +10 % Gold, „Zerschlagen“ kein Kriegsruf-Verlust beim Gegner – sonst bleibt alles gleich');
    ok(D.reich && D.maske && D.bund, 'Wirkung: Reich +10 % Kriegsruf (nur für dieses Reich), Maske +1 Kriegseisen und Bannerstoff, Bund +1 Marke');
    ok(D.lohn && D.beides, 'Kriegsjahre+: je Stufe +10 % Gold und Kriegsruf, +1 Marke je zwei Stufen; mit der Wirkung eines Endes addiert');
    ok(D.gegner && D.nurKrieg, 'Kriegsjahre+ Stufe 5: Feinde und Maschinen +60 % Leben, +30 % Schaden (auch Beschuss) – deine Soldaten und normale Räume bleiben gleich');
    ok(D.hud && D.wahl && D.karte, 'Die Stufe steht in der Schlacht, in der Seitenwahl und auf der Kriegskarte');

    const E = await ev(() => {
      const o = {}, M = krM(), t = M.th; for (const r of KR_AKTIV) M.r[r].ruf = 700; t.st = 0; t.mx = 1; t.e = 'selbst'; t.g = { selbst: 1 };
      // Niederlage, wiederholen, Rückzug
      thron(1); ende(false); o.nl = t.nl === 1 && !t.w && /DER NEBEL SCHLIESST SICH/.test(panel.textContent) && /Rückzug zur Chronik/.test(panel.textContent); ON.kr_nochmal(); o.nochmal = KR.on && KR.ziel === 'thron' && KR.foe === 'konzil' && TH.ph === 1 && TH.schl === null;
      thPhase(3); schritte(.2, schutz); ende(false); ON.kr_rueckzug(); o.rueck = /CHRONIK DER KRONEN/.test(panel.textContent) && !KR.on;
      // Moral null = verloren; Tod → Raum wiederholen
      thron(1); KR.moral = 1; krMoral(-5); o.moral = KR.aus === -1; thron(1); thPhase(2); P.inv = 0; P.hp = 1; P.st.dodge = 0; hurtPlayer(1e6, null); o.tot = state === 'dead'; startRoom(G.type, G.row, G.extra); o.tod = KR.ziel === 'thron' && KR.foe === 'konzil' && TH.ph === 1; computeStats();
      // Urteil: vier Kämpfer, kein Zeichen
      thron(2); for (let i = 0; i < 30; i++) { const p = krPos(.6, Math.random()); krFoe('kr_z_assassine', p.x, p.y); const q = krPos(.3, Math.random()); krAlly('kr_a_schild', q.x, q.y); } krUpd(0);
      thPhase(2); const B = KR.al.filter(u => u.thb); o.urteil = B.length === 4 && new Set(B.map(u => u.kr.w)).size === 4 && B[0].maxHp > EN[B[0].t].hp * scaleOf(stageNum()).hm * 2.4 && krCount() <= KR_CAP; thPhase(2.5); o.ohneZeichen = TH.split === 1 && thZiel() === null;
      thPhase(3.5); o.p35 = TH.ph === 3 && TH.schutz === 1; thPhase(4); o.p4 = !TH.schutz && TH.wut === 1; ende(true);
      // anderes Ende: zuletzt gewähltes gilt, Zählung, Stufe öffnet sich nur auf der höchsten
      ON.kr_weiter(); o.bund = !!panel.querySelector('[data-id="bund"]') && !panel.querySelector('[data-id="maske"]') && /gilt gerade/.test(panel.textContent); ON.th_wahl('bund'); lies(); ON.th_fertig(); o.e2 = t.e === 'bund' && thZahl() === 2 && t.mx === 1;
      t.st = 1; siegUnd('frei', 2); o.mx2 = t.mx === 2 && t.st === 1 && t.e === 'frei'; siegUnd('frei', 2); o.mxBleibt = t.mx === 2 && t.g.frei === 2 && thZahl() === 3; ON.th_st('2'); siegUnd('karth', 2); o.mx3 = t.mx === 3 && t.st === 2 && t.e === 'karth';
      t.mx = 10; t.st = 10; siegUnd('selbst', 2); o.deckel = t.mx === 10; ON.th_st('11'); o.deckel2 = t.st === 10; ON.th_st('0'); o.null = t.st === 0; ON.th_st('x'); o.quatsch = t.st === 0;
      o.los = /Noch einmal um den Thron kämpfen/.test(panel.textContent);
      return o;
    });
    ok(E.nl && E.nochmal && E.rueck && E.moral && E.tot && E.tod, 'Niederlage (Moral oder Tod): sofort wiederholen beginnt bei Phase 1, Rückzug führt in die Chronik');
    ok(E.urteil && E.ohneZeichen && E.p35 && E.p4, 'Urteil: von jedem Reich ein starker Kämpfer (auch bei vollem Feld), der echte Schleier ist nicht markiert; thPhase springt in jede Phase');
    ok(E.bund && E.e2 && E.los, 'Schlacht erneut gewinnen und anders entscheiden: es gilt das zuletzt gewählte Ende, gesehene zählen weiter');
    ok(E.mx2 && E.mxBleibt && E.mx3 && E.deckel && E.deckel2 && E.null && E.quatsch, 'Kriegsjahre+: Sieg auf der höchsten offenen Stufe öffnet die nächste, Deckel 10, zurück auf 0 geht immer');

    const F = await ev(() => {
      const o = {}, kopie = () => JSON.parse(JSON.stringify(SAVE.meta)), T0 = krM().th;
      const alt = kopie(); delete alt.krieg.th; const fa = fixMeta(alt).krieg.th; o.alt = fa && fa.e === '' && fa.mx === 0 && fa.st === 0 && fa.w === 0 && !Object.keys(fa.g).length;
      const leer = kopie(); delete leer.krieg; o.leer = fixMeta(leer).krieg.th.mx === 0;
      const kaputt = th => { const k = kopie(); k.krieg.th = th; return fixMeta(k).krieg.th; };
      const a = kaputt({ e: 'quatsch', g: { frei: '2', xyz: 5, selbst: -3 }, w: 'ja', sg: 'x', nl: -4, st: 99, mx: 3.7 }); o.a = a.e === '' && a.g.frei === 2 && !('xyz' in a.g) && !a.g.selbst && a.w === 1 && a.sg === 0 && a.nl === 0 && a.mx === 3 && a.st === 3;
      const b = kaputt({ e: 'constructor', g: [], st: 5, mx: 5 }); o.b = b.e === '' && b.mx === 0 && b.st === 0; const c = kaputt('kaputt'), d = kaputt(null), n = kaputt({ e: 'frei' }); o.c = c.mx === 0 && d.mx === 0 && n.e === 'frei' && n.g.frei === 1 && n.mx === 1;
      const m = kaputt({ e: 'maske', g: { maske: 1 }, mx: 1 }); o.m = m.e === '';   // Stand mit Urteil: die Maske kann nicht gelten
      T0.st = 2; T0.mx = 4; persist(); loadAll(); activateChar(0); const L = krM().th; o.laden = L.st === 2 && L.mx === 4 && L.e === T0.e && L.g.frei === T0.g.frei; L.st = 0;
      hbBuild(); const H = HB.by['krieg:thron']; o.hb = !!H && /HOHLE KÖNIG/.test(H.b()) && /Kriegsschlacht/.test(H.b());
      // Leistungs-Modus und „Ruhiges Bild“ zeichnen ohne Fehler, jede Phase
      for (const st of ['perf', 'calm']) { SAVE.meta.settings[st] = true; thron(2); for (const p of [1, 2, 2.5, 3, 3.5, 4]) { if (p > 1) thPhase(p); schritte(.3, schutz); render(); } SAVE.meta.settings[st] = false; } ende(true); o.zeichnen = true;
      // außerhalb der Thron-Schlacht bleibt nichts zurück
      schlacht('linie'); schritte(.5, schutz); render(); o.sauber = !TH.on && TH.ph === 0 && KR.foe === 'karth' && KR.zm;
      return o;
    });
    ok(F.alt && F.leer && F.laden, 'Spielstand: alte Stände ohne das Feld laden mit Standard, neue werden gespeichert und gelesen');
    ok(F.a && F.b && F.c && F.m, 'Kaputte Werte: unbekannte Enden, falsche Typen und zu hohe Stufen werden gültig');
    ok(F.hb && F.zeichnen && F.sauber, 'Handbuch-Eintrag; Zeichnen in allen Phasen mit Leistungs-Modus und ruhigem Bild; danach ist eine normale Schlacht unberührt');
    // gestorben in einer Schlacht von der Kriegskarte oder am Thron → „Zurück zur Karte“: dorthin zurück, der Ort auf der Weltkarte bleibt; Raum-Schlacht wie immer
    const Z = await ev(() => {
      const o = {}, tot = () => { panel.innerHTML = '<button data-act="tomap">x</button>'; panel.firstChild.click(); }, pos = P.map.pos, prev = P.map.prev; P.map.pos = 'hier'; P.map.prev = 'davor';
      thron(1); P.gold = 100; tot(); o.thron = P.map.pos === 'hier' && !KR.on && P.gold === 80 && /CHRONIK DER KRONEN/.test(panel.textContent);
      schlacht('linie'); tot(); o.feldzug = P.map.pos === 'hier' && !KR.on && !!panel.querySelector('[data-act^="kk_"]');
      P.map.pos = pos; P.map.prev = prev; return o;
    });
    ok(Z.thron && Z.feldzug, 'gestorben am Thron oder im Feldzug: zurück in die Chronik bzw. auf die Kriegskarte, der Ort auf der Weltkarte bleibt' + (Z.thron && Z.feldzug ? '' : ' ' + JSON.stringify(Z)));
    ok(!errs.length, 'keine Fehler im Spiel oder in der Konsole' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await page.close();
  };
  const TH_ = v => Math.round(v);
  await regeln();

  // Getippter Ablauf mit Bildschirmfotos
  for (const [w, h, nm, touch, wahl] of [[390, 844, 'hoch', true, 1], [844, 390, 'quer', true, 2], [1280, 720, 'pc', false, 2]]) {
    console.log(`\nDer Splitterthron – Ablauf ${w}×${h}${touch ? ' (Touch)' : ' (Maus)'}, ${wahl === 1 ? 'Gnade' : 'Urteil'}`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'de-DE', hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
    const page = await ctx.newPage(), errs = []; lauscher(page, errs);
    await page.goto(BASE + 'index.html'); await page.waitForTimeout(1200);
    const ev = (f, a) => page.evaluate(f, a), shot = n => page.screenshot({ path: `${OUT}/${nm}-${n}.png` });
    const tap = async sel => { const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); if (touch) await el.tap(); else await el.click(); await page.waitForTimeout(160); };
    const layout = () => ev(touch => { const r = [], vw = innerWidth; for (const b of panel.querySelectorAll('button')) { const q = b.getBoundingClientRect(); if (!q.width) continue; const kopf = !!b.closest('.head'); if (q.left < -1 || q.right > vw + 1) r.push('breit: ' + b.textContent.trim().slice(0, 24)); if (touch && !kopf && b.dataset.act !== 'dlgskip' && q.height < 43.5) r.push('klein (' + Math.round(q.height) + '): ' + (b.textContent.trim() || b.getAttribute('aria-label')).slice(0, 24)); if (b.scrollWidth > b.clientWidth + 2) r.push('Knopf-Text zu breit: ' + b.textContent.trim().slice(0, 24)); } if (panel.scrollWidth > panel.clientWidth + 2) r.push('Tafel scrollt quer'); const H = $('krhud'); if (!H.hidden) { const q = H.getBoundingClientRect(); if (q.left < 0 || q.right > vw) r.push('Anzeige oben zu breit'); } return r; }, touch);
    const passt = async was => { const ln = await layout(); ok(!ln.length, was + ' passt aufs Bild' + (ln.length ? ': ' + ln.join('; ') : '')); };
    const cam_ = () => ev(() => { cam.x = clamp(P.x - VW / 2, 0, Math.max(0, AW - VW)); cam.y = clamp(P.y - VH / 2, 0, Math.max(0, AH - VH)); });
    const zu = async (u, v) => { await ev(([u, v]) => { const p = krPos(u, v); P.x = p.x; P.y = p.y; P.vx = P.vy = 0; P.inv = 1e9; KR.moral = 85; }, [u, v]); await cam_(); };
    await ev(TOOLS); await ev(HERO);
    await ev(w => { const M = krM(); M.ch.a2_wahl = w; M.ch.a4_1 = 0; M.r.nordmark.ruf = 650; M.tp.karth = 1; kriegChronik('map'); }, wahl);
    await page.locator('.krakt4').scrollIntoViewIfNeeded(); await shot('1-chronik'); await passt('Chronik mit Akt 4');
    await tap('[data-act="th_los"]'); ok(await ev(() => !!panel.querySelector('.dlg') && /Splitterthron/.test(panel.textContent)), 'Zur Schlacht: erst Kapitel 2'); await shot('2-kapitel');
    await tap('[data-act="dlgskip"]'); await page.waitForTimeout(500);
    ok(await ev(() => state === 'play' && KR.ziel === 'thron' && TH.ph === 1 && /SCHLAG DAS HEER/.test($('krT').textContent)), 'Phase 1 läuft: Schattenheer, Anzeige oben');
    await zu(.62, .5); await page.waitForTimeout(1300); await shot('3-heer'); await passt('Anzeige in der Schlacht');
    await zu(.82, .5); await page.waitForTimeout(400); await shot('4-thron');
    await zu(.55, .5); await ev(() => { thPhase(2); }); await page.waitForTimeout(900); await zu(.62, .5); await page.waitForTimeout(300); await shot('5-schleier');
    await ev(() => { thPhase(2.5); }); await page.waitForTimeout(1000); await shot('6-geteilt');
    ok(await ev(() => TH.split === 1 && /ECHTEN SCHLEIER/.test($('krT').textContent)), 'Phase 2: der Schleier ist geteilt, oben steht die Aufgabe');
    await ev(() => { thPhase(3); }); await zu(.62, .42); await page.waitForTimeout(600); await ev(() => { TH.folge = ['nordmark', 'aurelien', 'sylvara', 'karth']; TH.mt = 0; }); await page.waitForTimeout(700); await shot('7-koenig');
    ok(await ev(() => TH.ph === 3 && KR.shots.some(s => s.k === 'bolzen') && /HOHLE KÖNIG/.test($('krT').textContent)), 'Phase 3: der Hohle König mit der Eisenkrone, Fächer aus Bolzen angekündigt');
    await ev(() => { TH.mt = 9; TH.folge = ['karth']; thKroneRuf(TH.koenig); }); await page.waitForTimeout(900); await shot('8-asche');
    await ev(() => { thPhase(3.5); }); await zu(.7, .4); await page.waitForTimeout(700); await shot('9-schutz');
    ok(await ev(() => TH.schutz === 1 && /ZERSCHLAG DIE SPLITTER · 0\/2/.test($('krT').textContent)), 'Der Thron schützt den König, oben: Splitter 0/2');
    await ev(() => { for (const s of TH.splitter.slice()) toete(s); }); await page.waitForTimeout(300);
    await ev(() => { P.inv = 1e9; toete(TH.koenig); }); await page.waitForTimeout(600); await shot('10-gefallen');
    await page.waitForFunction(() => state === 'menu' && /IST GEFALLEN/.test(panel.textContent), null, { timeout: 8000 }); await page.waitForTimeout(300); await shot('11-ergebnis'); await passt('Ergebnis');
    await tap('[data-act="kr_weiter"]');
    ok(await ev(w => /DER THRON IST LEER/.test(panel.textContent) && !!panel.querySelector(`[data-act="th_wahl"][data-id="${w === 1 ? 'maske' : 'bund'}"]`), wahl), 'Entscheidung mit allen möglichen Enden'); await shot('12-entscheidung'); await passt('Entscheidung');
    await page.locator('[data-act="th_wahl"]').last().scrollIntoViewIfNeeded(); await shot('13-entscheidung-unten');
    await tap(`[data-act="th_wahl"][data-id="${wahl === 1 ? 'maske' : 'bund'}"]`); await shot('14-epilog'); await passt('Epilog');
    for (let i = 0; i < 9 && await page.locator('[data-act="dlgnext"]').count(); i++) await tap('[data-act="dlgnext"]');
    ok(await ev(() => /WIRKT AB JETZT/.test(panel.textContent) && /KRIEGSJAHRE\+ FREIGESCHALTET/.test(panel.textContent)), 'Schluss-Tafel: Wirkung und Kriegsjahre+'); await shot('15-ende'); await passt('Schluss-Tafel');
    await tap('[data-act="th_fertig"]'); await tap('[data-act="th_st"][data-id="1"]');
    ok(await ev(() => krM().th.st === 1 && /Stufe 1: Feinde \+12 % Leben/.test(panel.textContent)), 'Chronik: Kriegsjahre+ Stufe 1 per Antippen gewählt');
    await page.locator('.thend').scrollIntoViewIfNeeded(); await shot('16-enden'); await page.locator('.thst').scrollIntoViewIfNeeded(); await shot('17-stufe'); await passt('Enden und Kriegsjahre+');
    ok(!errs.length, 'keine Fehler im Spiel oder in der Konsole' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await browser.close();
  console.log(fails.length ? `\n${fails.length} FEHLER` : '\nDer Splitterthron: alles grün');
  process.exit(fails.length ? 1 : 0);
})();
