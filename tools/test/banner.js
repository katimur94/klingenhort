// Krieg der Kronen 6 – Dein Banner (7.2): eigenes Banner, Söldnertrupp, Trophäen (Kriegsbeute), Chronik Akt 3; dazu der Einhand-Modus.
// Prüft die Regeln: Banner speichern/laden (auch über localStorage), alter Spielstand ohne neue Felder, kaputte Werte, Farben nie gleich,
// Trupp anwerben (Gold, Höchstzahl, zu wenig Gold, Entlassen gibt Gold zurück), Trupp erscheint in der Schlacht (eigene Seite, stärker,
// Obergrenze), kämpft wirklich, kommt nach dem Tod im Raum wieder, ist nach dem Ende der Schlacht verbraucht; nicht in Probe-Schlachten.
// Trophäe nach Sieg über den Hauptmann, mit dem Bannerträger und in der Belagerung (nicht bei „Linie halten“, nicht bei Niederlage),
// je Reich gezählt, Bonus auf Kriegsruf (gedeckelt), Schleier → Banner der Hohlen Krone. Akt 3: zu bis zur Entscheidung in Akt 2,
// Kapitel nach 20/24/28 Siegen, Text je nach Gnade/Urteil, im Ergebnis zum Lesen. Einhand-Modus: aus = kein Angriff, an = greift an,
// sobald ein Gegner in Reichweite ist (Krieg und normaler Raum), Einstellung in der Steuerung.
// Dazu der getippte Ablauf (Handy hoch und quer, PC): Chronik → Banner gestalten → Trupp anwerben → Seitenwahl → Schlacht → Trophäe.
// Aufruf: node banner.js [ausgabeordner]   (BASE = Adresse des Spiels)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/klingenhort-test/banner';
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
  window.schlacht = (ziel, o) => { startRoom('krieg', 3, Object.assign({ krSeite: 'aurelien', krFeind: 'karth', fz: 1, krZiel: ziel || 'linie' }, o || {})); VR.hh = 0; return KR.on; };
  window.schutz = () => { P.inv = 1e9; P.hp = P.st.hp; KR.moral = 80; if (KR.ziel === 'linie') KR.zt = 60; };
  window.ende = win => { krEnd(win); KR.endT = 0; for (let i = 0; i < 4; i++) update(1 / 60); return state; };
  window.hauptmann = () => { KR.ht = 0; schritte(.1, schutz); const e = KR.hpt; if (e) hurtEnemy(e, e.hp + 10, 0, 0, 0); KR.endT = 0; for (let i = 0; i < 4; i++) update(1 / 60); return e; };
  window.hinterhalt = n => { VR.n = n || 4; VR.hh = KR.t + .05; VR.st = ''; schritte(1.2, schutz); return VR.list; };
  return true;
};
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  console.log('Dein Banner – Regeln');
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'de-DE' });
    const errs = []; page.on('pageerror', e => errs.push(e.message + ' @ ' + ((e.stack || '').split('\n')[1] || '').trim()));
    await page.goto(BASE + 'index.html'); await page.waitForTimeout(1200);
    const ev = (f, a) => page.evaluate(f, a);
    await ev(TOOLS); await ev(HERO);

    const A = await ev(() => {
      const o = {}, M = krM();
      o.std = M.bn.a === 0 && M.bn.b === 1 && M.bn.z === 0 && Array.isArray(M.tr.h) && !M.tr.h.length && M.tr.g === 0 && REICH_ORDER.every(r => M.tp[r] === 0);
      // alter Stand (7.1) ohne bn, tr, tp → Standard
      const alt = JSON.parse(JSON.stringify(SAVE.meta)); delete alt.krieg.bn; delete alt.krieg.tr; delete alt.krieg.tp; const fa = fixMeta(alt).krieg;
      o.alt = fa.bn && fa.bn.a === 0 && fa.bn.b === 1 && fa.bn.z === 0 && fa.tr && fa.tr.h.length === 0 && fa.tp && fa.tp.karth === 0 && fa.r.aurelien && fa.ch;
      // gestalten, speichern, wieder laden (localStorage)
      ON.bn_set('a:4'); ON.bn_set('b:2'); ON.bn_set('z:3'); persist();
      const roh = JSON.parse(localStorage.getItem(SAVE_KEY)); o.gespeichert = roh.meta.krieg.bn.a === 4 && roh.meta.krieg.bn.b === 2 && roh.meta.krieg.bn.z === 3;
      loadAll(); activateChar(0); o.geladen = krM().bn.a === 4 && krM().bn.b === 2 && krM().bn.z === 3;
      o.editor = /DEIN BANNER/.test(panel.textContent) && panel.querySelectorAll('[data-act="bn_set"]').length === BN_FARBEN.length * 2 + BN_ZEICHEN.length && panel.querySelector('[data-act="bn_set"][data-id="a:4"]').classList.contains('sel');
      o.text = bnText() === 'Blau und Weiß, darauf Stern';
      // gleiche Farbe → tauschen
      ON.bn_set('a:2'); o.tausch = krM().bn.a === 2 && krM().bn.b === 4;
      // kaputte Werte
      const k = JSON.parse(JSON.stringify(SAVE.meta)); k.krieg.bn = { a: 99, b: 'x', z: -1 }; k.krieg.tr = { h: ['foo', 'klinge', 'schuetze', 'klinge'], g: -5 }; k.krieg.tp = { karth: '3', nordmark: -2, xyz: 9 };
      const fk = fixMeta(k).krieg; o.kaputt = fk.bn.a === 0 && fk.bn.b === 1 && fk.bn.z === 0 && fk.tr.h.join() === 'klinge,schuetze' && fk.tr.g === 0 && fk.tp.karth === 3 && fk.tp.nordmark === 0 && !('xyz' in fk.tp);
      const gl = JSON.parse(JSON.stringify(SAVE.meta)); gl.krieg.bn = { a: 3, b: 3, z: 7 }; const fg = fixMeta(gl).krieg.bn; o.ungleich = fg.a === 3 && fg.b !== 3 && fg.z === 7;
      // Symbole: je Gestaltung ein eigenes Bild
      o.icon = iconURL(['pa', 'bn_0_1_0']) !== iconURL(['pa', 'bn_0_1_1']) && iconURL(['pa', 'bn_0_1_0']) !== iconURL(['pa', 'bn_4_1_0']) && REICH_ORDER.every(r => !!iconURL(['pa', 'bn_tp_' + r]));
      return o;
    });
    ok(A.std && A.alt, 'Spielstand: Standard-Banner (Rot/Gold/Schwert), leerer Trupp, keine Trophäen – alter Stand ohne die neuen Felder lädt und wird aufgefüllt');
    ok(A.gespeichert && A.geladen && A.editor && A.text, 'Banner gestalten (Grundfarbe, Zeichenfarbe, Wappenzeichen) wird gespeichert und nach dem Laden wieder gelesen; Editor zeigt 10 + 10 Farben und 8 Zeichen');
    ok(A.tausch && A.ungleich && A.kaputt, 'Beide Farben sind nie gleich (tauschen, Reparatur), kaputte Werte werden gültig, Trupp höchstens 2 bekannte Arten');
    ok(A.icon, 'Banner-Symbol je Gestaltung eigenes Bild, Trophäen-Symbol für jedes Reich');

    const B = await ev(() => {
      const o = {}, M = krM();
      P.gold = 100000; const pr = bnPreis(), st = stageNum(), lohn = (12 + st * 9) * 2.2; o.pr = pr; o.lohn = Math.round(lohn);
      o.preis = pr >= lohn * .2 && pr <= lohn * .4;
      const g0 = P.gold; ON.bn_werben('klinge:chr'); ON.bn_werben('schuetze:chr'); o.zwei = M.tr.h.join() === 'klinge,schuetze' && P.gold === g0 - 2 * pr && M.tr.g === 2 * pr;
      ON.bn_werben('klinge:chr'); o.max = M.tr.h.length === 2 && P.gold === g0 - 2 * pr;
      o.chronik = /SÖLDNERTRUPP/.test(panel.textContent) && /Dein Trupp: Schwertkämpfer, Fernkämpfer/.test(panel.textContent) && !!panel.querySelector('[data-act="bn_entl"]');
      ON.bn_entl('chr'); o.entl = P.gold === g0 && !M.tr.h.length && M.tr.g === 0;
      P.gold = pr - 1; ON.bn_werben('klinge:chr'); o.arm = !M.tr.h.length && P.gold === pr - 1; P.gold = 100000;
      o.typen = bnTyp('aurelien', 'klinge') === 'kr_a_ritter' && bnTyp('aurelien', 'schuetze') === 'kr_a_schuetze' && bnTyp('karth', 'schuetze') === 'kr_k_pyro' && bnTyp('nordmark', 'klinge') === 'kr_n_axt' && bnTyp('sylvara', 'schuetze') === 'kr_s_laeufer';
      // Seitenwahl zeigt den Trupp
      krWahl(2); o.wahl = /DEIN BANNER · SÖLDNERTRUPP/.test(panel.textContent) && !!panel.querySelector('[data-act="bn_werben"][data-id="klinge:wahl"]');
      ON.bn_werben('klinge:wahl'); o.wahl2 = M.tr.h.length === 1 && /Dein Trupp: Schwertkämpfer/.test(panel.textContent) && !!panel.querySelector('[data-act="kr_seite"]');
      ON.bn_werben('schuetze:wahl');
      // in der Schlacht: zwei Söldner der eigenen Seite, stärker, Obergrenze
      schlacht('linie'); const L = BN.list;
      o.da = L.length === 2 && L.every(u => KR.al.includes(u) && u.kr.team === 'aurelien' && u.ally && u.bnS) && L[0].t === 'kr_a_ritter' && L[1].t === 'kr_a_schuetze';
      const norm = KR.al.find(u => !u.bnS && u.t === 'kr_a_ritter') || KR.al.find(u => !u.bnS); o.stark = L[0].maxHp > EN.kr_a_ritter.hp * scaleOf(stageNum()).hm * 1.1 * 2;
      o.cap = krCount() <= KR_CAP;
      // sie kämpfen wirklich (Held unsichtbar)
      const ks = window.krStrike; let hiebe = 0; window.krStrike = (u, t) => { if (u.bnS && t && t !== P) hiebe++; return ks(u, t); };
      schritte(14, () => { schutz(); P.stealth = 99; for (const u of L) if (!u.dead) u.hp = u.maxHp; }); window.krStrike = ks; o.hiebe = hiebe;
      // ohne Ziel beim Helden
      P.stealth = 0; for (const e of enemies) if (e.kr) e.dead = true; KR.vt = KR.at = 1e9; KR.vres = 0; for (const m of KR.machs) m.cd = 1e9; const hp = krPos(.4, .5); P.x = hp.x; P.y = hp.y;
      schritte(10, schutz); o.nah = L.every(u => u.dead || Math.hypot(u.x - P.x, u.y - P.y) < 60);
      // steht genau hinter einem Hindernis: geht außen herum, statt ewig dagegen zu laufen (bis 7.3 blieb etwa 1 von 100 hängen)
      const obs0 = obs.slice(), kl = L[0], fix = () => { schutz(); P.x = hp.x; P.y = hp.y; }; o.umweg = [];
      if (!kl.dead) for (const [ax, ay] of [[-1, 0], [1, 0], [0, -1], [0, 1], [.7, .7]]) {
        schritte(1 / 60, fix); const z = krPos(kl.kr.hold, kl.kr.slot);
        obs.length = 0; obs.push({ k: 'fels', solid: 1, x: z.x + ax * 45, y: z.y + ay * 45, r: 16 }); kl.x = z.x + ax * 90; kl.y = z.y + ay * 90; kl.kr.tg = null; kl.kr.um = kl.kr.hg = 0; schritte(6, fix); o.umweg.push(Math.round(Math.hypot(kl.x - z.x, kl.y - z.y)));
      }
      obs.length = 0; obs.push(...obs0);
      // Tod und Raum wiederholen: Trupp kommt wieder mit (noch nicht verbraucht)
      startRoom('krieg', 3, G.extra); o.wieder = BN.list.length === 2 && M.tr.h.length === 2;
      // Probe-Schlacht: kein Trupp, nichts verbraucht
      schlacht('linie', { krProbe: 1 }); o.probe = !BN.list.length && M.tr.h.length === 2;
      // Ende der Schlacht: bezahlt (verbraucht), steht im Ergebnis
      schlacht('linie'); schritte(.5, schutz); ende(true); o.weg = !M.tr.h.length && M.tr.g === 0 && /Söldnertrupp/.test(panel.textContent);
      schlacht('linie'); o.leer = !BN.list.length;
      // Hinterhalt macht Platz, nimmt aber nie den Trupp
      M.ch.a2_wahl = 2; M.sg = 9; bnWerben('klinge'); schlacht('linie'); schritte(.3, schutz);
      for (let i = 0; i < 30; i++) { const p = krPos(.6, Math.random()); krFoe('kr_k_soeldner', p.x, p.y); const q = krPos(.3, Math.random()); krAlly('kr_a_schild', q.x, q.y); } krUpd(0);
      hinterhalt(5); o.hh = BN.list.length === 1 && !BN.list[0].dead && krCount() <= KR_CAP; ende(true);
      return o;
    });
    ok(B.preis, `Preis je Söldner ${B.pr} Gold (Grund-Siegeslohn der Stufe ${B.lohn}) – zwischen 20 und 40 %`);
    ok(B.zwei && B.max && B.entl && B.arm && B.chronik, 'Anwerben kostet Gold, höchstens 2, zu wenig Gold → nichts; Entlassen gibt alles zurück; Chronik zeigt den Trupp');
    ok(B.typen && B.wahl && B.wahl2, 'Söldner sind Einheiten der eigenen Seite (Klinge = stärkster Nahkämpfer, Schütze = Schütze/Magier); Anwerben auch in der Seitenwahl');
    ok(B.da && B.stark && B.cap, 'Schlacht: beide Söldner stehen bei den Verbündeten deiner Seite, mit mehr Leben; Obergrenze hält');
    ok(B.hiebe > 0 && B.nah, `Der Trupp kämpft (${B.hiebe} Hiebe/Schüsse) und hält sich ohne Ziel beim Helden`);
    ok(B.umweg.length === 5 && B.umweg.every(d => d < 30), `Hindernis genau im Weg: Söldner gehen außen herum und kommen an (Rest ${B.umweg.join(', ')})`);
    ok(B.wieder && B.probe && B.weg && B.leer, 'Raum wiederholen: Trupp kommt wieder mit; Probe-Schlacht ohne Trupp; nach dem Ende der Schlacht verbraucht (im Ergebnis genannt)');
    ok(B.hh, 'Ein Hinterhalt macht Platz auf dem Feld, nimmt aber nie den Söldnertrupp');

    const C = await ev(() => {
      const o = {}, M = krM(); M.ch.a2_wahl = 0; M.sg = 10;
      for (const r of REICH_ORDER) M.tp[r] = 0;
      schlacht('hauptmann'); const e = hauptmann(); o.hpt = !!e && KR.aus === 1 && M.tp.karth === 1 && KR.fahnen.some(f => f.r === 'karth');
      o.res = /TROPHÄE/.test(panel.textContent) && /Banner von Karth/.test(panel.textContent) && !!panel.querySelector('img[src="' + iconURL(['pa', 'bn_tp_karth']) + '"]');
      schlacht('hauptmann'); hauptmann(); o.zwei = M.tp.karth === 2 && bnTpZahl() === 1 && /2× erobert/.test(panel.textContent);
      schlacht('linie'); ende(true); o.linie = M.tp.karth === 2 && bnTpZahl() === 1;
      schlacht('hauptmann'); ende(false); o.verloren = M.tp.karth === 2;
      schlacht('banner', { krFeind: 'nordmark' }); ende(true); o.banner = M.tp.nordmark === 1;
      // Belagerung: Feldherr besiegt → Trophäe
      const K = kkKarte(); K.fz = null; const q = KK_NB[KK_FEST.sylvara].find(x => !KK_IST_FEST(x)); K.o[q] = 'aurelien'; ON.kk_bel(KK_FEST.sylvara + ':aurelien'); ON.kk_los(); VR.hh = 0;
      o.bel0 = KR.ziel === 'belagerung' && KR.foe === 'sylvara'; ende(true); o.bel = M.tp.sylvara === 1; K.fz = null;
      // Bonus: 3 Reiche = +9 % Kriegsruf
      schlacht('linie'); const r0 = krRuf('aurelien'); ende(true); const L = KR.lohn;
      o.bonus = Math.abs(bnBonus() - .09) < 1e-9 && L.bn.ruf === Math.round((L.ruf - L.bn.ruf) * bnBonus()) && krRuf('aurelien') - r0 === L.ruf && /Trophäen-Bonus/.test(panel.textContent);
      for (const r of REICH_ORDER) M.tp[r] = 5; o.max = bnBonus() === BN_TP_MAX && BN_TP_MAX === .15;
      M.tp.konzil = 0; M.tp.aurelien = 0;
      // Schleier selbst besiegen → Banner der Hohlen Krone
      M.ch.a2_wahl = 1; M.sg = 16; schlacht('linie'); schritte(.3, schutz); const H = hinterhalt(4), sh = H.find(x => x.def === EN.kr_z_schleier);
      hurtEnemy(sh, sh.hp + 10, 0, 0, 0); schritte(.1, schutz); o.konzil = M.tp.konzil === 1 && BN.tz === 1 && KR.on && !KR.aus;
      ende(true); o.konzilRes = /Schleier besiegt/.test(panel.textContent);
      // Liste im Kriegs-Menü
      kriegChronik('map'); o.liste = /TROPHÄEN/.test(panel.textContent) && panel.querySelectorAll('.bntp .t').length === 5 && panel.querySelectorAll('.bntp .t.aus').length === 1 && /noch nicht erobert/.test(panel.textContent);
      return o;
    });
    ok(C.hpt && C.res, 'Hauptmann besiegt → Banner von Karth als Trophäe (Fahne auf dem Feld, im Ergebnis mit Bild)');
    ok(C.zwei && C.linie && C.verloren, 'Je Reich eine Trophäe, Eroberungen werden gezählt; „Linie halten“ und Niederlagen bringen keine');
    ok(C.banner && C.bel0 && C.bel, 'Bannerträger-Sieg und Belagerung (Feldherr) bringen ebenfalls das Banner des Feindes');
    ok(C.bonus && C.max, 'Bonus: +3 % Kriegsruf je Trophäe auf jeden Sieg (steht im Ergebnis), höchstens +15 %');
    ok(C.konzil && C.konzilRes, 'Den Schleier selbst besiegen → Banner der Hohlen Krone (mitten in der Schlacht, Schlacht läuft weiter)');
    ok(C.liste, 'Chronik: Trophäen-Liste mit allen fünf Reichen, fehlende grau');

    const D = await ev(() => {
      const o = {}, M = krM();
      M.ch.a2_wahl = 0; M.sg = 28; o.zu = [0, 1, 2].every(i => !bnAkt3Offen(i)); kriegChronik('map'); o.hinweis = /AKT 3 · DEIN BANNER/.test(panel.textContent) && /Akt 3 beginnt erst/.test(panel.textContent) && !panel.querySelector('[data-act="bn_akt"]');
      ON.bn_akt('0'); o.gesperrt = !M.ch.a3_0;
      M.ch.a2_wahl = 1; M.sg = 20; o.g1 = bnAkt3Offen(0) && !bnAkt3Offen(1) && KR_AKT3[0].t() === 'Ein Banner im Nebel' && KR_AKT3[0].L().some(l => /Maske/.test(l[0].n || '')) && KR_AKT3[0].L()[0][1].includes(bnText());
      M.ch.a2_wahl = 2; o.u1 = KR_AKT3[0].t() === 'Das Bannerrecht' && KR_AKT3[0].L().some(l => /Bannerrecht/.test(l[1]));
      M.sg = 23; o.ab24 = !bnAkt3Offen(1); M.sg = 24; o.k2 = bnAkt3Offen(1) && !bnAkt3Offen(2);
      M.sg = 28; o.k3 = bnAkt3Offen(2);
      const tg = KR_AKT3[2].L().map(l => l[1]).join(' '); M.ch.a2_wahl = 1; const tn = KR_AKT3[2].L().map(l => l[1]).join(' '); o.anders = tg !== tn && /Karth/.test(tg);
      kriegChronik('map'); o.knoepfe = panel.querySelectorAll('[data-act="bn_akt"]').length === 3;
      ON.bn_akt('0'); o.dlg = !!panel.querySelector('.dlg') && /Akt 3/.test(panel.textContent) && M.ch.a3_0 === 1;
      o.gelesen = fixMeta(JSON.parse(JSON.stringify(SAVE.meta))).krieg.ch.a3_0 === 1;
      // Sieg, der ein Kapitel öffnet → im Ergebnis
      M.sg = 23; schlacht('linie'); ende(true); o.res = M.sg === 24 && !!panel.querySelector('[data-act="bn_akt"][data-id="1:res"]');
      M.ch.a2_wahl = 0; M.sg = 19; schlacht('linie'); ende(true); o.resZu = !panel.querySelector('[data-act="bn_akt"]');
      M.ch.a2_wahl = 1;
      return o;
    });
    ok(D.zu && D.hinweis && D.gesperrt, 'Akt 3 bleibt zu, solange in Akt 2 nicht entschieden ist (Hinweis in der Chronik)');
    ok(D.g1 && D.u1 && D.ab24 && D.k2 && D.k3 && D.anders, 'Akt 3: Kapitel nach 20/24/28 Siegen, Gnade und Urteil erzählen anders, Banner und Trophäen kommen im Text vor');
    ok(D.knoepfe && D.dlg && D.gelesen, 'Chronik zeigt die drei Kapitel, Lesen merkt sich a3_<i> im Spielstand');
    ok(D.res && D.resZu, 'Der Sieg, der ein Kapitel von Akt 3 öffnet, zeigt es im Ergebnis (ohne Entscheidung nicht)');

    const E = await ev(() => {
      const o = {}, c = ctlSet();
      const alt = JSON.parse(JSON.stringify(SAVE.meta)); delete alt.settings.ctl.one; SAVE.meta = fixMeta(alt); o.std = ctlSet().one === false;
      // Krieg: Gegner neben den Helden
      const sa = window.startAttack; let n = 0; window.startAttack = i => { n++; return sa(i); };
      schlacht('linie'); for (const e of enemies) if (e.kr) e.dead = true; KR.vt = KR.at = 1e9; KR.vres = 0; for (const m of KR.machs) m.cd = 1e9; schritte(.1, schutz);
      const p = krPos(.5, .5); P.x = p.x; P.y = p.y; const f = krFoe('kr_k_soeldner', P.x + 14, P.y); f.atk = 0; f.spd = 0;
      schritte(1, schutz); o.aus = n === 0 && !readInput().attack;
      ctlSet().one = true; o.an = readInput().attack; schritte(1, () => { schutz(); f.x = P.x + 14; f.y = P.y; }); o.krieg = n > 0;
      f.x = P.x + 150; f.y = P.y; n = 0; schritte(.6, () => { schutz(); f.x = P.x + 150; }); o.fern = n === 0 && !readInput().attack;
      // normaler Raum
      KR.on = false; startRoom('kampf', 1); setState('play'); schritte(8, () => { P.inv = 1e9; P.hp = P.st.hp; if (enemies.some(x => !x.dead && x.st !== 'spawn')) return false; });
      const e = enemies.find(x => !x.dead && x.st !== 'spawn'); n = 0;
      if (e) { schritte(1, () => { P.inv = 1e9; for (const x of enemies) if (x !== e) { x.x = P.x + 300; } e.x = P.x + 16; e.y = P.y; e.stun = 1; }); }
      o.raum = !!e && n > 0;
      ctlSet().one = false; n = 0; if (e && !e.dead) schritte(.6, () => { P.inv = 1e9; e.x = P.x + 16; e.y = P.y; }); o.raumAus = n === 0;
      window.startAttack = sa;
      setState('menu'); showControls(); o.knopf = /EINHAND-MODUS/.test(panel.textContent) && /EINHAND AUS/.test(panel.querySelector('[data-act="ctl_one"]').textContent);
      return o;
    });
    ok(E.std && E.aus, 'Einhand-Modus: Standard aus (auch für alte Stände) – kein automatischer Angriff');
    ok(E.an && E.krieg && E.fern, 'Einhand an: der Held greift von selbst an, sobald ein Gegner in Reichweite ist (Krieg); außer Reichweite nicht');
    ok(E.raum && E.raumAus, 'Einhand wirkt auch in einem normalen Raum; aus → wieder nur per Knopf');
    ok(E.knopf, 'Steuerung: Abschnitt „EINHAND-MODUS“ mit Schalter');

    const F = await ev(() => {
      const o = {}; bnWerben('klinge'); bnWerben('schuetze'); schlacht('linie'); schritte(.3, schutz);
      const hf = window.bnHeldFahne, sz = window.bnSoeldnerZeichen; let a = 0, b = 0; window.bnHeldFahne = () => { a++; return hf(); }; window.bnSoeldnerZeichen = u => { b++; return sz(u); };
      render(); SAVE.meta.settings.perf = true; render(); SAVE.meta.settings.perf = false; window.bnHeldFahne = hf; window.bnSoeldnerZeichen = sz;
      o.held = a === 2 && b === 4;
      KR.on = false; startRoom('kampf', 1); let c = 0; window.bnHeldFahne = () => { c++; }; render(); window.bnHeldFahne = hf; o.nurKrieg = c === 0;
      hbBuild(); o.hb = !!HB.by['krieg:banner'] && /Söldner/.test(HB.by['krieg:banner'].b()) && /Trophäe/.test(HB.by['krieg:banner'].b());
      return o;
    });
    ok(F.held && F.nurKrieg, 'Zeichnen: Banner auf dem Rücken des Helden und Fähnchen der Söldner in jeder Kriegsschlacht (auch Leistungs-Modus), sonst nicht');
    ok(F.hb, 'Handbuch: Eintrag „Dein Banner: Söldnertrupp und Trophäen“');
    ok(!errs.length, 'keine Fehler im Spiel' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await page.close();
  }

  // Getippter Ablauf mit Bildschirmfotos
  for (const [w, h, nm, touch] of [[390, 844, 'hoch', true], [844, 390, 'quer', true], [1280, 720, 'pc', false]]) {
    console.log(`\nDein Banner – Ablauf ${w}×${h}${touch ? ' (Touch)' : ' (Maus)'}`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'de-DE', hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(BASE + 'index.html'); await page.waitForTimeout(1200);
    const ev = (f, a) => page.evaluate(f, a), shot = n => page.screenshot({ path: `${OUT}/${nm}-${n}.png` });
    const tap = async sel => { const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); if (touch) await el.tap(); else await el.click(); await page.waitForTimeout(160); };
    const layout = () => ev(touch => { const r = [], vw = innerWidth; for (const b of panel.querySelectorAll('button')) { const q = b.getBoundingClientRect(); if (!q.width) continue; const kopf = !!b.closest('.head'); if (q.left < -1 || q.right > vw + 1) r.push('breit: ' + b.textContent.trim().slice(0, 24)); if (touch && !kopf && q.height < 43.5) r.push('klein (' + Math.round(q.height) + '): ' + (b.textContent.trim() || b.getAttribute('aria-label')).slice(0, 24)); } if (panel.scrollWidth > panel.clientWidth + 2) r.push('Tafel scrollt quer'); return r; }, touch);
    await ev(TOOLS); await ev(HERO);
    await ev(() => { const M = krM(); M.sg = 24; M.ch.a2_wahl = 2; M.tp.nordmark = 1; P.gold = 50000; kriegChronik('map'); });
    ok(await ev(() => /AKT 3 · DEIN BANNER/.test(panel.textContent) && /DEIN BANNER/.test(panel.textContent) && /SÖLDNERTRUPP/.test(panel.textContent) && /TROPHÄEN/.test(panel.textContent)), 'Chronik: Akt 3, Dein Banner, Söldnertrupp und Trophäen');
    await page.locator('.bnrow').first().scrollIntoViewIfNeeded(); await shot('1-chronik');
    let ln = await layout(); ok(!ln.length, 'Chronik passt aufs Bild' + (ln.length ? ': ' + ln.join('; ') : ''));
    await tap('[data-act="bn_edit"][data-id="chr"]');
    ok(await ev(() => /DEIN BANNER/.test(panel.textContent) && !!panel.querySelector('.bnvor img')), 'Banner-Editor mit Vorschau');
    await tap('[data-act="bn_set"][data-id="a:3"]'); await tap('[data-act="bn_set"][data-id="b:1"]'); await tap('[data-act="bn_set"][data-id="z:1"]');
    ok(await ev(() => { const b = krM().bn; return b.a === 3 && b.b === 1 && b.z === 1 && /Schwarz und Gold, darauf Krone/.test(panel.textContent); }), 'Antippen: Schwarz, Gold, Krone – Vorschau und Text folgen sofort');
    await shot('2-editor');
    ln = await layout(); ok(!ln.length, 'Editor passt aufs Bild (Knöpfe groß genug)' + (ln.length ? ': ' + ln.join('; ') : ''));
    await tap('[data-act="bn_zu"]');
    ok(await ev(() => /CHRONIK DER KRONEN/.test(panel.textContent)), '„Fertig“ führt zurück in die Chronik');
    await tap('[data-act="bn_werben"][data-id="klinge:chr"]');
    ok(await ev(() => krM().tr.h.join() === 'klinge' && /Dein Trupp: Schwertkämpfer/.test(panel.textContent)), 'Klinge angeworben (Chronik)');
    // Seitenwahl: zweiten Söldner anwerben, dann kämpfen
    await ev(() => { KR.row = 3; krWahl(3); });
    await page.locator('[data-act="bn_werben"]').first().scrollIntoViewIfNeeded(); await shot('3-seitenwahl');
    ln = await layout(); ok(!ln.length, 'Seitenwahl mit Trupp passt aufs Bild' + (ln.length ? ': ' + ln.join('; ') : ''));
    await tap('[data-act="bn_werben"][data-id="schuetze:wahl"]');
    ok(await ev(() => krM().tr.h.join() === 'klinge,schuetze' && !!panel.querySelector('[data-act="kr_seite"]')), 'Schütze angeworben (Seitenwahl), Seitenwahl bleibt offen');
    await tap('[data-act="kr_seite"]');
    await page.waitForTimeout(600);
    ok(await ev(() => state === 'play' && KR.on && BN.list.length === 2), 'Schlacht beginnt mit dem Trupp an deiner Seite');
    // Trophäen-Moment: Hauptmann im Bild besiegen
    await ev(() => { VR.hh = 0; KR.ziel = 'hauptmann'; KR.ht = 0; P.inv = 1e9; });
    await page.waitForTimeout(400);
    await ev(() => { const e = KR.hpt; P.x = e.x + 20; P.y = e.y; for (const u of BN.list) { u.x = P.x + 10; u.y = P.y + (u === BN.list[0] ? -12 : 12); } cam.x = clamp(P.x - VW / 2, 0, Math.max(0, AW - VW)); cam.y = clamp(P.y - VH / 2, 0, Math.max(0, AH - VH)); });
    await page.waitForTimeout(300); await shot('4-schlacht');
    await ev(() => { const e = KR.hpt; hurtEnemy(e, e.hp + 10, 0, 0, 0); });
    await page.waitForTimeout(700); await shot('5-trophaee');
    ok(await ev(() => KR.aus === 1 && krM().tp.karth + krM().tp.aurelien + krM().tp.sylvara + krM().tp.nordmark >= 2), 'Hauptmann besiegt → Trophäe (Fahne des Feindes neben dem Helden)');
    await page.waitForTimeout(2600);
    ok(await ev(() => /TROPHÄE/.test(panel.textContent) && /Söldnertrupp/.test(panel.textContent)), 'Ergebnis: Trophäe und Söldnertrupp');
    await shot('6-ergebnis');
    ln = await layout(); ok(!ln.length, 'Ergebnis passt aufs Bild' + (ln.length ? ': ' + ln.join('; ') : ''));
    // Steuerung: Einhand-Schalter per Antippen
    await ev(() => { setState('menu'); showControls(); });
    await tap('[data-act="ctl_one"]');
    ok(await ev(() => ctlSet().one === true && /EINHAND AN/.test(panel.querySelector('[data-act="ctl_one"]').textContent)), 'Steuerung: Einhand-Modus per Antippen an');
    await page.locator('[data-act="ctl_one"]').scrollIntoViewIfNeeded(); await shot('7-steuerung');
    ln = await layout(); ok(!ln.length, 'Steuerung passt aufs Bild' + (ln.length ? ': ' + ln.join('; ') : ''));
    ok(!errs.length, 'keine Fehler im Spiel' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await browser.close();
  console.log(fails.length ? `\n${fails.length} FEHLER` : '\nDein Banner: alles grün');
  process.exit(fails.length ? 1 : 0);
})();
