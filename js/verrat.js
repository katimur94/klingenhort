'use strict';
/* =========================================================
   KLINGENHORT – Krieg der Kronen, Kapitel 5 „Verrat“ (7.1). Bauplan: docs/KRIEG-DER-KRONEN.md
   Hängt sich über HOOK/ON (js/core.js) an js/krieg.js (und zeigt das Konzil auf der Kriegskarte, js/kriegskarte.js).
   - Das Schattenkonzil (REICHE.konzil, schatten: 1) ist kein spielbares Reich: aktiv bleibt 0 (keine Seitenwahl, kein Feldzug, keine Kasse).
     Einheiten in EN: kr_z_assassine (nah, schnell), kr_z_beschwoerer (magier), kr_z_schleier (Hauptmann „Der Schleier“, Schattenring).
   - Hinterhalt: in normalen Kriegsschlachten (nicht Belagerung), sobald Akt 2 der Chronik offen ist, mit VR_CHANCE beim Start entschieden.
     Nach VR_AB Sekunden erscheinen VR.n (3–5) Schatten am Feldrand (Portal, also nie ohne Vorwarnung) und kämpfen gegen BEIDE Heere und
     den Helden: eigenes Team 'konzil' – krTarget/krImpact unterscheiden nur nach Team, so greifen alle Seiten einander an. KR_CAP gilt (vrPlatz).
     Ab Kapitel 3 führt der Schleier selbst den Hinterhalt an.
   - Chronik Akt 2 „Verrat“ (KR_AKT2): EIN gemeinsamer Akt, drei Kapitel nach Kriegssiegen gesamt (krM().sg ≥ ab). Kapitel 2 endet mit einer
     Entscheidung über die gefangene Maske: 1 = Gnade (freilassen), 2 = Urteil (ausliefern). Kapitel 3 erzählt je nach Wahl anders.
     Folgen: Gnade → ein Flüstern warnt VR_WARN Sekunden vor jedem Hinterhalt (Orte am Boden markiert), ein Schatten weniger.
     Urteil → +VR_RUF Kriegsruf bei deiner Seite für jeden abgewehrten Hinterhalt.
   - Wetter und Tageszeit (VR_WETTER, VR_ZEIT): jede Kriegsschlacht (auch Belagerung) würfelt beides beim Start. Fast nur Optik; Regen löscht
     brennenden Boden schneller. Nacht und Abend dunkeln über die Licht-Ebene ab (Feuer und Held leuchten), Ankündigungen von Beschuss werden
     über Wetter und Dunkel noch einmal gezeichnet – sie bleiben immer gut sichtbar. Leistungs-Modus: keine Wetter-Teilchen, „Ruhiges Bild“: halb so viele.
   Spielstand: SAVE.meta.krieg.ch (krFix prüft): a2_<i> = 1 (Kapitel gelesen), a2_wahl = 0 | 1 (Gnade) | 2 (Urteil). Alte Stände: Feld fehlt = 0.
   Schnittstelle: KR_AKT2, VR (laufende Schlacht: w, z, hh, n, st, list), vrWahl(), vrAkt2(), vrWetter(w, z), vrHinterhalt(), vrEnd(sieg),
     vrResHTML(lohn), vrChronikHTML()
   ========================================================= */

const VR_CHANCE = .25, VR_AB = [25, 40], VR_WARN = 3, VR_RUF = 15;   // Hinterhalt-Chance je Schlacht · Sekunden bis dahin · Vorwarnung (Gnade) · Kriegsruf (Urteil)
const VR_WETTER = { klar: { n: () => _t('Klar') }, regen: { n: () => _t('Regen') }, nebel: { n: () => _t('Nebel') }, asche: { n: () => _t('Ascheregen') } };
const VR_ZEIT = { tag: { n: () => _t('Tag') }, abend: { n: () => _t('Abend') }, nacht: { n: () => _t('Nacht') } };
document.head.insertAdjacentHTML('beforeend', `<style>
#krhud .w{font-size:6px;line-height:1.5;color:var(--parch-dim);margin-top:3px}#krhud .w.hh{color:#c8a8ff}
.vrwahl{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin:8px 0}
.vrwahl .krside .btn{min-height:46px}
.krakt2{grid-template-columns:44px minmax(0,1fr)}
</style>`);
$('krhud').insertAdjacentHTML('beforeend', '<div class="w" id="vrW"></div>');

/* ---------- Chronik Akt 2: drei Kapitel für alle, nach Kriegssiegen gesamt ---------- */
const VR_WHO = {
  maske: () => ({ n: _t('Die gefangene Maske'), sp: 'lizardf', c: REICHE.konzil.c }), schleier: () => ({ n: _t('Der Schleier'), sp: 'wizf', c: REICHE.konzil.c })
};
const KR_AKT2 = [
  { ab: 8, t: () => _t('Die Hohle Krone'), L: () => [
    ['erz', _t('In derselben Nacht brennen vier Lager: bei Aurelien, in der Nordmark, unter den Dornen, an Karths Glutschmieden. Keine Spuren, keine Banner – nur Kreise aus violetter Tinte an den Zeltstangen.')],
    [KR_WHO.isaure(), _t('Der Brief ohne Siegel. Der Gast an Varns Feuer. Die Wölfe ohne Spur. Es ist dasselbe Spiel, Söldner – und wir waren alle die Figuren.')],
    [KR_WHO.varn(), _t('Mir hat die Maske Aurelien angeboten. Isaure hat sie Karth versprochen, darauf wette ich. Wer allen alles verspricht, will am Ende nur eins: dass keiner übrig bleibt.')],
    ['borin', _t('Die fünfte Krone, {name}. Die Hohle. Sie sitzt auf keinem Kopf, weil sie in allen Köpfen sitzt. Behalte die Ränder des Schlachtfelds im Auge – von dort kommen sie.')]] },
  { ab: 12, t: () => _t('Die Maske'), wahl: 1, L: () => [
    ['erz', _t('Nach einem Hinterhalt bleibt eine Gestalt im Schlamm liegen. Violette Maske, gebrochenes Bein, ein Beutel voller Briefe – an jede der vier Kronen einer.')],
    [KR_WHO.hroald(), _t('Gib sie mir. In der Nordmark redet jeder, wenn der Winter lang genug ist.')],
    [KR_WHO.ilvaine(), _t('Diese Maske hat meinen Hain verstummen lassen. Der Wald hat lange gewartet, Söldner. Sie gehört ihm.')],
    [VR_WHO.maske(), _t('Ihr streitet schon wieder. Seht ihr? Wir müssen gar nichts tun. Das Zerbrechen erledigt ihr ganz allein.')],
    [VR_WHO.maske(), _t('Du trägst keine Krone, Söldner. Also entscheidest du. Lass mich gehen – und ich vergesse dein Gesicht nicht. Im Guten.')],
    ['borin', _t('Deine Klinge, {name}, dein Gefangener. Gnade oder Urteil. Beides hat seinen Preis.')]] },
  { ab: 16, t: () => vrWahl() === 2 ? _t('Das Urteil der Kronen') : _t('Ein Flüstern im Nebel'), L: () => vrWahl() === 2 ? [
    ['erz', _t('Vier Kronen, eine gefangene Maske. Zum ersten Mal, seit der Thron zersprang, sitzen sie an einem Tisch – um über das Konzil zu richten.')],
    [KR_WHO.hroald(), _t('Sieh dir das an. Aurelien und Karth am selben Tisch, und keiner zieht das Messer. Das warst du, Söldner.')],
    [VR_WHO.schleier(), _t('Ihr habt eine Maske. Wir haben tausend. Jeder Hinterhalt, den du zurückschlägst, kostet uns nichts – und euch Geduld.')],
    [KR_WHO.varn(), _t('Dann schlagen wir eben jeden zurück. Wer für eine Krone die Schatten vertreibt, bekommt Ruf statt Asche – bei mir und bei den anderen.')],
    ['borin', _t('Gerechtigkeit macht Freunde, {name}. Und Feinde, die sich deinen Namen merken.')]] : [
    ['erz', _t('Die Maske hinkt in den Nebel und dreht sich nicht um. Seitdem hörst du manchmal ein Flüstern – kurz bevor die Schatten angreifen.')],
    [KR_WHO.isaure(), _t('Du hast sie laufen lassen. Aurelien nennt das Verrat. Ich nenne es abwarten. Bis wir wissen, wem das Flüstern gehört.')],
    [VR_WHO.schleier(), _t('Eine Schuld ist eine Schuld, Söldner. Meine Maske warnt dich, solange sie atmet. Mehr verspreche ich nicht – und das Konzil hält, was es verspricht. Meistens.')],
    ['borin', _t('Ein Feind, der dir etwas schuldet, {name}, ist immer noch ein Feind. Aber ein leiserer.')]] }
];
const vrWahl = () => (SAVE && SAVE.meta.krieg && SAVE.meta.krieg.ch && SAVE.meta.krieg.ch.a2_wahl) || 0;   // 0 = noch offen, 1 = Gnade, 2 = Urteil
const vrAkt2 = () => !!(SAVE && SAVE.meta.krieg) && krM().sg >= KR_AKT2[0].ab;
const vrOffen = i => !!KR_AKT2[i] && krM().sg >= KR_AKT2[i].ab && (i < 2 || vrWahl() > 0);   // Kapitel 3 erst nach der Entscheidung
ON.vr_akt = id => {
  const [s, von] = String(id).split(':'), i = +s, C = KR_AKT2[i], M = krM(); if (!C || !vrOffen(i)) { sfx('deny'); return; }
  M.ch['a2_' + i] = 1; persist(); sfx('click'); setState('menu');
  const zurueck = () => { if (von === 'res' && KR.lohn) krResult(); else kriegChronik(); };
  dialog(C.L(), () => { if (C.wahl && !vrWahl()) vrWahlZeigen(von); else zurueck(); }, _t('Chronik der Kronen · Akt 2 · Verrat'));
};
// Die Entscheidung am Ende von Kapitel 2
function vrWahlZeigen(von) {
  setState('menu'); const K = REICHE.konzil;
  const karte = (w, nm, q, t) => `<div class="krside" style="--c:${w === 1 ? '#8ee6ea' : '#ffd24a'}"><div class="nm">${nm}</div><p class="q">${q}</p><p>${t}</p><button class="btn" data-act="vr_wahl" data-id="${w}:${von || ''}">${nm}</button></div>`;
  showOverlay(`<div class="head"><h2>${_t('EINE ENTSCHEIDUNG')}</h2></div>
  <div class="krziel" style="box-shadow:inset 3px 0 0 ${K.c}"><b>${_t('DIE GEFANGENE MASKE')}</b>${_t('Vier Kronen wollen die Maske. Sie liegt vor dir im Schlamm. Was geschieht mit ihr?')}</div>
  <div class="vrwahl">${karte(1, _t('Gnade: Lass die Maske frei'), _t('„Ich vergesse dein Gesicht nicht.“'), _t('Die Maske verschwindet im Nebel. Das Konzil schuldet dir etwas.'))}${karte(2, _t('Urteil: Liefere die Maske aus'), _t('„Dann richtet eben, ihr Kronen.“'), _t('Die vier Kronen richten gemeinsam. Sie werden sich daran erinnern, wer ihnen die Maske gebracht hat.'))}</div>
  <p class="sub">${_t('Die Wahl gilt für immer – die Chronik und das Schlachtfeld merken sie sich.')}</p>`, true);
}
ON.vr_wahl = id => {
  const [w, von] = String(id).split(':'), M = krM(); if (vrWahl() || !(w === '1' || w === '2') || M.sg < KR_AKT2[1].ab) { sfx('deny'); return; }
  M.ch.a2_wahl = +w; persist(); sfx('spec'); stat(w === '1' ? 'vrGnade' : 'vrUrteil');
  const zurueck = () => { if (von === 'res' && KR.lohn) krResult(); else kriegChronik(); };
  dialog(w === '1' ? [[VR_WHO.maske(), _t('Klug. Oder dumm. Das zeigt sich, wenn die Schatten das nächste Mal kommen. Du wirst mich hören, Söldner.')]]
    : [['erz', _t('Die Maske wird gefesselt den Kronen übergeben. Sie lacht, als man sie fortführt – leise, als wüsste sie etwas, das du nicht weißt.')]], zurueck, _t('Chronik der Kronen · Akt 2 · Verrat'));
};
function vrWahlTxt() { const w = vrWahl(); return w === 1 ? _t('Deine Wahl: Gnade. Ein Flüstern warnt dich vor jedem Hinterhalt, und es kommt ein Schatten weniger.') : w === 2 ? _t('Deine Wahl: Urteil. Jeder abgewehrte Hinterhalt bringt dir {n} Kriegsruf bei deiner Seite.', { n: VR_RUF }) : ''; }
// Abschnitt in der Chronik der Kronen (kriegChronik)
function vrChronikHTML() {
  const M = krM(), K = REICHE.konzil, n = KR_AKT2.filter(c => M.sg >= c.ab).length, nx = KR_AKT2.find(c => M.sg < c.ab);
  const bt = KR_AKT2.map((c, i) => vrOffen(i) ? `<button class="btn ${M.ch['a2_' + i] ? 'alt ' : ''}sm" data-act="vr_akt" data-id="${i}">${i + 1}. ${esc(c.t())}</button>` : '').join('');
  const st = nx ? _t('Nächstes Kapitel nach {n} Kriegssiegen (du hast {s}).', { n: nx.ab, s: M.sg }) : _t('Akt 2 ist vollständig.');
  const wahl = vrWahl() ? vrWahlTxt() : M.sg >= KR_AKT2[1].ab ? _t('Am Ende von Kapitel 2 wartet eine Entscheidung. Kapitel 3 öffnet sich erst danach.') : '';
  return `<h3>${_t('AKT 2 · VERRAT')}</h3><div class="row krakt2" style="cursor:default;align-items:start"><div class="ic"><img src="${iconURL(['pa', 'kr_w_konzil'])}" alt=""></div><div><div class="nm" style="color:${K.c}">${_t('Akt 2 · Verrat')} <small>${n}/${KR_AKT2.length}</small></div><div class="st">${n ? '' : _t('Das Schattenkonzil zeigt sich nach {n} Kriegssiegen – egal, für wen.', { n: KR_AKT2[0].ab }) + ' '}${st}</div>${wahl ? `<div class="st" style="margin-top:4px;color:${K.c}">${esc(wahl)}</div>` : ''}${bt ? `<div class="krks">${bt}</div>` : ''}</div></div>`;
}

/* ---------- Laufende Schlacht: Wetter, Tageszeit, Hinterhalt ---------- */
const VR = { w: 'klar', z: 'tag', dk0: .3, hh: 0, n: 0, st: '', pos: null, list: [], ab: 0, ruf: 0, tr: null };
function vrWetter(w, z) {
  VR.w = VR_WETTER[w] ? w : 'klar'; VR.z = VR_ZEIT[z] ? z : 'tag';
  // Dunkel über die Licht-Ebene (Feuer, Meteore und der Held leuchten); der Leistungs-Modus lässt sie ganz weg
  if (bg && bg.b) bg.b = Object.assign({}, bg.b, { dark: VR.z === 'nacht' ? Math.max(VR.dk0, .5) : VR.z === 'abend' ? Math.max(VR.dk0, .38) : VR.dk0 });
  vrHudW();
}
function vrHudW() {
  const el = $('vrW'); if (!el) return; const hh = VR.st === 'kampf';
  el.textContent = (VR_WETTER[VR.w].n() + ' · ' + VR_ZEIT[VR.z].n() + (typeof thKurz === 'function' ? thKurz() : '') + (hh ? ' · ' + _t('Hinterhalt!') : '')).toLocaleUpperCase(LOCALE); el.classList.toggle('hh', hh);
}
const vrGew = (R, L) => { let r = R * L.reduce((a, x) => a + x[1], 0); for (const x of L) if ((r -= x[1]) < 0) return x[0]; return L[0][0]; };
HOOK.room.push(type => {
  VR.hh = 0; VR.st = ''; VR.pos = null; VR.list = []; VR.ab = 0; VR.ruf = 0; VR.n = 0; VR.tr = null;
  if (type !== 'krieg' || !KR.on) return;
  try {
    VR.dk0 = bg && bg.b ? bg.b.dark : .3;
    vrWetter(vrGew(Math.random(), [['klar', 4], ['regen', 2], ['nebel', 2], ['asche', 2]]), vrGew(Math.random(), [['tag', 2], ['abend', 1], ['nacht', 1]]));
    // Hinterhalt: nur in normalen Schlachten, nur mit Akt 2 – beim Start entschieden
    if (KR.ziel !== 'belagerung' && KR.ziel !== 'thron' && vrAkt2() && !(G.extra && G.extra.krProbe) && Math.random() < VR_CHANCE) { VR.hh = rnd(VR_AB[0], VR_AB[1]); VR.n = 3 + Math.floor(Math.random() * 3); }
  } catch (e) { console.error('Verrat (Aufbau):', e); VR.hh = 0; }
});
// Orte am Feldrand: eine Längsseite, über die Mitte verteilt
function vrOrte(n) {
  const v = Math.random() < .5 ? .04 : .96, L = [];
  for (let i = 0; i < n; i++) { const p = krPos(.3 + .4 * (i + .5) / n + rnd(-.03, .03), v + (v < .5 ? 1 : -1) * rnd(0, .05)); L.push(p); }
  return L;
}
// Platz für n Schatten unter KR_CAP: zuerst feindliche, dann eigene Soldaten fern vom Helden ziehen sich zurück (nie Hauptmann, Wache, Bannerträger)
function vrPlatz(n) {
  let frei = KR_CAP - krCount(); if (frei >= n) return frei;
  const fern = (a, b) => Math.hypot(b.x - P.x, b.y - P.y) - Math.hypot(a.x - P.x, a.y - P.y);
  const F = enemies.filter(e => e.kr && !e.dead && e.kr.team === KR.foe && !e.kr.wache && e !== KR.hpt).sort(fern), A = KR.al.filter(u => !u.dead && u !== KR.traeger && !u.bnS).sort(fern);   // nie dein Söldnertrupp (js/banner.js)
  for (const u of F.concat(A)) { if (frei >= n) break; u.dead = true; frei++; }
  return frei;
}
function vrHinterhalt() {
  if (!KR.on || KR.aus || VR.st === 'kampf') return 0;
  const K = REICHE.konzil, gn = vrWahl() === 1, n = Math.max(2, (VR.n || 3) - (gn ? 1 : 0)), pos = VR.pos && VR.pos.length >= n ? VR.pos : vrOrte(n), frei = Math.min(n, vrPlatz(n));
  const schleier = KR_AKT2[2] && krM().sg >= KR_AKT2[2].ab;   // ab Kapitel 3 führt der Schleier selbst
  VR.list = []; VR.st = 'kampf'; VR.hh = 0; VR.pos = null;
  for (let i = 0; i < frei; i++) {
    const t = i === 0 && schleier ? K.hpt : K.einh[i % K.einh.length], e = spawnEnemy(t, { x: pos[i].x, y: pos[i].y });
    e.vr = 1; if (t === K.hpt) { e.name = K.hptN; e.hp = e.maxHp = Math.round(e.maxHp * 3); e.kr.mt = 3; }
    VR.list.push(e);
  }
  if (!VR.list.length) { VR.st = ''; return 0; }
  stat('vrHinterhalt'); banner(_t('HINTERHALT!'), _t('Das Schattenkonzil greift beide Heere an')); sfx('spec'); shake(4); vrHudW();
  return VR.list.length;
}
function vrAbgewehrt() {
  VR.st = 'ab'; VR.ab = 1; stat('vrAbgewehrt'); vrHudW();
  if (vrWahl() === 2) { VR.ruf = VR_RUF; krGain(KR.side, VR_RUF, 0); toast(_t('Hinterhalt abgewehrt: +{n} Kriegsruf bei {reich}', { n: VR_RUF, reich: REICHE[KR.side].n }), REICHE[KR.side].c); }
  else toast(_t('Hinterhalt abgewehrt – die Schatten weichen.'), REICHE.konzil.c);
}
function vrUpd(dt) {
  if (!KR.on || !G || G.type !== 'krieg') return;
  if (VR.w === 'regen' && state === 'play') for (const f of KR.fires) f.life -= dt * .6;   // Regen löscht brennenden Boden schneller
  if (KR.aus || state !== 'play') return;
  if (VR.hh && !VR.st && vrWahl() === 1 && KR.t >= VR.hh - VR_WARN) {   // Gnade: das Flüstern der Maske
    VR.st = 'warn'; VR.pos = vrOrte(Math.max(2, VR.n - 1)); toast(_t('Ein Flüstern warnt dich: Gleich kommen die Schatten – dort, wo es violett schimmert!'), REICHE.konzil.c); sfx('cast');
  }
  if (VR.hh && (!VR.st || VR.st === 'warn') && KR.t >= VR.hh) vrHinterhalt();
  if (VR.st === 'kampf' && VR.list.every(e => e.dead || e.hp <= 0)) vrAbgewehrt();
}
HOOK.update.push(dt => { try { vrUpd(dt); } catch (e) { console.error('Verrat:', e); VR.hh = 0; } });
// Ende der Schlacht (aus krEnd): Hinterhalt und neues Kapitel von Akt 2 → Angaben fürs Ergebnis
function vrEnd(win) {
  const M = krM(), a2 = win ? KR_AKT2.findIndex(c => c.ab === M.sg) : -1;
  const hh = VR.st === 'kampf' || VR.st === 'ab' ? 1 : 0;
  return hh || a2 >= 0 ? { hh, ab: VR.ab, ruf: VR.ruf, a2 } : null;
}
function vrResHTML(V) {
  const K = REICHE.konzil, C = V.a2 >= 0 ? KR_AKT2[V.a2] : null;
  return (V.hh ? `<div class="krziel krlohn" style="box-shadow:inset 3px 0 0 ${K.c}"><b>${_t('HINTERHALT')}</b>${V.ab ? (V.ruf ? _t('Du hast den Hinterhalt des Schattenkonzils abgewehrt: +{n} Kriegsruf.', { n: V.ruf }) : _t('Du hast den Hinterhalt des Schattenkonzils abgewehrt.')) : _t('Das Schattenkonzil hat beide Heere angegriffen.')}</div>` : '')
    + (C ? `<div class="krziel krlohn" style="box-shadow:inset 3px 0 0 ${K.c}"><b>${_t('NEUES KAPITEL IN DER CHRONIK')}</b>${_t('Akt 2 · Verrat')}: ${esc(C.t())}<div class="krks"><button class="btn" data-act="vr_akt" data-id="${V.a2}:res">${_t('Jetzt lesen')}</button></div></div>` : '');
}

/* ---------- Zeichnen: Wetter, Tageszeit, Kennzeichen der Schatten ---------- */
const VR_FALL = []; for (let i = 0; i < 80; i++) VR_FALL.push([Math.random(), Math.random(), .6 + Math.random() * .6, Math.random() * 6.28]);
function vrDraw() {
  if (!KR.on || !G || G.type !== 'krieg' || (VR.w === 'klar' && VR.z === 'tag')) return;
  const q = SAVE.meta.settings.perf ? 0 : krQ();   // Leistungs-Modus: keine Teilchen, nur die Färbung
  if (VR.z === 'abend') { ctx.fillStyle = 'rgba(255,110,50,.09)'; ctx.fillRect(0, 0, VW, VH); }
  else if (VR.z === 'nacht') { ctx.fillStyle = 'rgba(30,40,110,.14)'; ctx.fillRect(0, 0, VW, VH); }
  if (VR.w === 'nebel') {
    ctx.fillStyle = 'rgba(190,196,212,.1)'; ctx.fillRect(0, 0, VW, VH);
    if (q) for (let i = 0; i < 4; i++) { const r = VW * .32, x = ((i * .29 + T * .012 * (1 + i * .3)) % 1.4 - .2) * VW, y = VH * (.2 + i * .2) + Math.sin(T * .3 + i) * 10; glow(x, y, r, '200,204,220', .14); }
  } else if (VR.w === 'regen' && q) {
    const n = Math.round(70 * q); ctx.strokeStyle = '#bcd4ee'; ctx.globalAlpha = .32; ctx.beginPath();
    for (let i = 0; i < n; i++) { const d = VR_FALL[i], x = ((d[0] * (VW + 40) - T * 60 * d[2]) % (VW + 40) + VW + 40) % (VW + 40) - 20, y = ((d[1] * (VH + 40) + T * 240 * d[2]) % (VH + 40)) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 8); }
    ctx.stroke(); ctx.globalAlpha = 1;
  } else if (VR.w === 'asche' && q) {
    const n = Math.round(50 * q);
    for (let i = 0; i < n; i++) { const d = VR_FALL[i], x = ((d[0] * (VW + 20) + Math.sin(T * .8 + d[3]) * 8 + T * 10 * d[2]) % (VW + 20)) - 10, y = ((d[1] * (VH + 20) + T * 22 * d[2]) % (VH + 20)) - 10; ctx.globalAlpha = .55; ctx.fillStyle = i % 7 === 0 ? '#ff8a3a' : i % 2 ? '#8a8490' : '#5a5460'; ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, 1); }
    ctx.globalAlpha = 1;
  }
}
const VR_DW = { y: 1e9 + 5, draw: () => { try { vrDraw(); } catch (e) { ctx.globalAlpha = 1; } } };
HOOK.draw.push(list => { if (KR.on && G && G.type === 'krieg' && !(VR.w === 'klar' && VR.z === 'tag')) list.push(VR_DW); });
// Über Wetter und Dunkel: Ankündigungen des Beschusses noch einmal (bleiben immer sichtbar), Orte des Hinterhalts (Gnade)
HOOK.postRender.push(() => {
  try {
    if (!KR.on || !G || G.type !== 'krieg') return;
    if (!(VR.w === 'klar' && VR.z === 'tag')) for (const s of KR.shots) if (!s.own) krDrawShot(s);
    if (VR.st === 'warn' && VR.pos) {
      const a = .45 + .3 * Math.sin(T * 9); ctx.strokeStyle = REICHE.konzil.c; ctx.lineWidth = 2;
      for (const p of VR.pos) { const x = p.x - CX, y = p.y - CY; ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, y, 12, 7, 0, 0, 6.283); ctx.stroke(); ctx.globalAlpha = a * .35; ctx.fillStyle = REICHE.konzil.c; ctx.fill(); }
      ctx.globalAlpha = 1; ctx.lineWidth = 1;
    }
  } catch (e) { ctx.globalAlpha = 1; ctx.lineWidth = 1; }
});
// Schatten tragen ein violettes Zeichen über dem Kopf (Feind beider Heere); der Schleier seinen Namen
HOOK.drawEnemy.push(e => {
  if (!e.kr || e.kr.team !== 'konzil' || e.st === 'spawn' || e.dead) return;
  const x = Math.round(e.x - CX), y = Math.round(e.y - CY) - Math.round(30 * e.sc);
  ctx.fillStyle = '#120e18'; ctx.fillRect(x - 2, y - 2, 5, 5); ctx.fillStyle = REICHE.konzil.c; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillRect(x, y - 2, 1, 5); ctx.fillRect(x - 2, y, 5, 1);
  if (e.name && e.def === EN[REICHE.konzil.hpt]) { ctx.font = '8px "VT323", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = '#000'; ctx.fillText(e.name, x + 1, y - 3); ctx.fillStyle = REICHE.konzil.c; ctx.fillText(e.name, x, y - 4); }
});

/* ---------- Handbuch ---------- */
function hbVerrat() {
  HB.chap = 'krieg';
  E('krieg:verrat', _t('Verrat: Schattenkonzil, Hinterhalte, Wetter'), { ic: ['pa', 'kr_w_konzil'], kw: 'verrat schattenkonzil konzil hohle krone hinterhalt schatten assassine beschwörer schleier maske gnade urteil entscheidung akt 2 chronik wetter regen nebel asche tageszeit abend nacht', see: ['krieg:reiche', 'krieg:raenge', 'krieg:beschuss'], go: ['krchronik'],
    s: _t('Das Schattenkonzil dient keiner Krone – es greift beide Heere aus dem Hinterhalt an.'),
    b: () => hUl([_t('Das Schattenkonzil ist kein Reich, für das du kämpfen kannst. Auf der Kriegskarte sitzt es in den zwei Provinzen in der Mitte und führt keinen Krieg um Land.'), _t('Ab Akt 2 der Chronik ({n} Kriegssiege) kann jede normale Schlacht einen Hinterhalt bringen (etwa jede vierte, nie bei Belagerungen).', { n: KR_AKT2[0].ab }), _t('HINTERHALT: Mitten in der Schlacht erscheinen Assassinen und Beschwörer am Feldrand. Sie greifen beide Heere an – und dich. Beide Heere kämpfen auch gegen sie. Ein violettes Zeichen über dem Kopf zeigt, wer zu den Schatten gehört.'), _t('Ab Kapitel 3 führt der Schleier den Hinterhalt selbst an und legt einen Schattenring um sich – angekündigt wie jeder Beschuss.')])
      + hH(_t('AKT 2 · VERRAT')) + hUl([_t('Drei Kapitel für alle Reiche, nach {a}, {b} und {c} Kriegssiegen gesamt – egal, für wen du gekämpft hast.', { a: KR_AKT2[0].ab, b: KR_AKT2[1].ab, c: KR_AKT2[2].ab }), _t('Am Ende von Kapitel 2 entscheidest du über die gefangene Maske. Die Wahl gilt für immer.'), _t('Gnade: Ein Flüstern warnt dich {n} Sekunden vor jedem Hinterhalt und zeigt, wo die Schatten auftauchen. Es kommt ein Schatten weniger.', { n: VR_WARN }), _t('Urteil: Jeder abgewehrte Hinterhalt bringt {n} Kriegsruf bei dem Reich, für das du kämpfst.', { n: VR_RUF })])
      + hH(_t('WETTER UND TAGESZEIT')) + hUl([_t('Jede Kriegsschlacht hat ihr Wetter (klar, Regen, Nebel, Ascheregen) und ihre Tageszeit (Tag, Abend, Nacht). Beides steht oben unter der Moral.'), _t('Regen löscht brennenden Boden schneller. Sonst ändert das Wetter nichts an den Regeln: Jeder Beschuss bleibt auch bei Nacht und Nebel deutlich angekündigt.'), _t('Im Leistungs-Modus fällt kein Regen und keine Asche, nur die Färbung bleibt.')]) });
}
if (typeof HB_BUILD !== 'undefined') HB_BUILD.push(['krieg4', hbVerrat]);
