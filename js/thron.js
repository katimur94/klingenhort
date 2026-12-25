'use strict';
/* =========================================================
   KLINGENHORT – Krieg der Kronen, Kapitel 7 „Der Splitterthron“ (7.3): Finale der geschriebenen Chronik und Kriegsjahre+. Bauplan: docs/KRIEG-DER-KRONEN.md
   Hängt sich über HOOK/ON (js/core.js) an js/krieg.js. Kleine Haken dort: krFix → thFix, krStart → thStart, krUpd → thUpd, krHud → thHud, krEnd → thEnd
   und thFrei, krResult → thResKopf/thResHTML/thResText, krShot → thSchaden, krWahl → thWahlTxt, kriegChronik → thChronikHTML, krHeim (zurück in die Chronik);
   in js/kriegskarte.js: Nebel-Provinzen → thKarteHTML, Kopfzeile → thKurz; in js/verrat.js: kein Hinterhalt am Thron, Zeile unter der Moral → thKurz.
   - Chronik Akt 4 „Der Splitterthron“ (KR_AKT4): zwei Kapitel ab 32 / 36 Kriegssiegen gesamt, erst wenn Akt 2 entschieden und Akt 3 ganz offen ist
     (thOffen). Kapitel 2 führt in die Schlacht; danach entscheidet der Spieler, was mit dem Thron geschieht. Gnade/Urteil (a2_wahl) erzählen anders.
   - Schlacht um den Splitterthron = Schlacht-Ziel 'thron' (KR_ZIEL, nicht im Wechsel), Knopf in der Chronik (ON.th_los), beliebig wiederholbar. Gegner ist
     das Schattenkonzil (KR.foe = 'konzil', nur hier), an deiner Seite kämpfen Soldaten aller vier Reiche; Kriegsruf bekommt das Reich mit deinem höchsten.
     Phase 1 Schattenheer: aus drei Schattenrissen strömen Schatten, bis TH_HEER gefallen sind (egal, wer sie besiegt).
     Phase 2 Der Schleier: bei 2/3 und 1/3 Leben teilt er sich in drei Gestalten (zwei Trugbilder, TH_BILD). Gnade: die Maske zeigt den echten.
       Urteil: jedes der vier Reiche schickt seinen besten Kämpfer.
     Phase 3 Der Hohle König (EN.kr_z_koenig, KR.hpt): trägt reihum die vier Kronen und schießt mit ihren Waffen (TH_KRONE: Katapult, Balliste, Pfeile,
       Meteore), dazu den Ring der Hohlen Krone, wenn du nah stehst – alles über krShot, also immer angekündigt. Bei halbem Leben schützt ihn der Thron, bis
       zwei Thronsplitter zerschlagen sind (TH.schutz); danach wankt er und ruft zwei Kronen kurz nacheinander.
     Der Thron steht als Kulisse am Ende des Feldes (thThronDraw), Nebel und Nacht über vrWetter.
   - Enden (TH_ENDE): selbst, frei (zerschlagen), aurelien/nordmark/sylvara/karth (Rang ab TH_RANG, das beste Reich immer), maske (nur Gnade), bund (nur
     Urteil). Jedes hat einen Epilog und eine kleine dauerhafte Wirkung auf Kriegssiege (thWirk). Es wirkt immer nur das zuletzt gewählte Ende.
   - Kriegsjahre+: nach dem ersten Ende. Stufe 0 … TH_MAX in der Chronik wählbar; ein Thron-Sieg auf der höchsten offenen Stufe öffnet die nächste.
     Je Stufe in jeder Kriegsschlacht: Feinde (auch Maschinen und Tore) +TH_LP Leben, +TH_AT Schaden (auch Beschuss); Sieg +TH_LOHN Gold und Kriegsruf,
     +1 Marke je zwei Stufen (aufgerundet, thMk). Stufe 0 = alles wie bisher.
   Spielstand (krFix → thFix): SAVE.meta.krieg.th = { e: zuletzt gewähltes Ende ('' = keins), g: { Ende: wie oft gewählt }, w: 1 = Thron erobert, noch nicht
     entschieden, sg / nl: Siege / Niederlagen am Thron, st: gewählte Stufe, mx: höchste offene Stufe }, .ch.a4_<i> = 1 (Kapitel gelesen).
   Schnittstelle: KR_AKT4, TH_ENDE, TH_KRONE, TH (laufende Schlacht: ph, schl, bilder, koenig, split, schutz), thFix(o, d), thM(), thOffen(i), thWirk(ende),
     thWaehlbar(), thZahl(), thStufe(), thWahlZeigen(), thPhase(n) (springt in eine Phase – Tests, Clips), thChronikHTML()
   ========================================================= */

const TH_HEER = 34, TH_SCHL = 19, TH_KOEN = 38, TH_ZAEH = .35;          // Schatten in Phase 1 · Leben des Schleiers · Leben des Hohlen Königs (× Grundleben) · Schaden von Soldaten an beiden (×)
const TH_RANG = 2;                                      // ab diesem Rang (Marschall) lässt sich der Thron einem Reich geben
const TH_GOLD = .1, TH_RUF = .1, TH_MAT = 1, TH_MARK = 1;   // Wirkung der Enden je Kriegssieg: Gold · Kriegsruf · Kriegseisen und Bannerstoff · Marken
const TH_MAX = 10, TH_LP = .12, TH_AT = .06, TH_LOHN = .1;   // Kriegsjahre+: höchste Stufe · je Stufe: Leben, Schaden, Lohn
const TH_SIEG = { ruf: 40, mk: 4 };                     // Lohn für den Thron-Sieg obendrauf (dazu Gold wie ein Feldzug, kkLohn)
const TH_REICHE = ['aurelien', 'nordmark', 'sylvara', 'karth'];

KR_ZIEL.thron = { n: _t('Der Splitterthron'), d: _t('Halte das Schattenheer auf, besiege den Schleier und stürze den Hohlen König.') };   // nur aus der Chronik, nicht in KR_ZIELE
if (typeof EN_EL !== 'undefined') EN_EL.kr_z_koenig = 'schatten';

document.head.insertAdjacentHTML('beforeend', `<style>
.krakt4{grid-template-columns:44px minmax(0,1fr)}
.thend{display:grid;gap:6px;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));margin:6px 0}
.thend .t{display:flex;gap:8px;align-items:center;background:var(--stone-lo);padding:6px 8px;box-shadow:inset 3px 0 0 var(--c);font-size:16px;line-height:1.1;min-width:0;min-height:46px}
.thend .t>div{flex:1;min-width:0}.thend .t img{width:32px;height:32px;image-rendering:pixelated;flex:none}.thend .t.aus img{filter:grayscale(1);opacity:.35}.thend .t.aus{color:var(--parch-dim)}
.thend .t b{display:block;font-family:var(--f-display);font-weight:400;font-size:7px;color:var(--c);line-height:1.5}
.thend .t .btn,body.touch .panel .thend .t .btn{flex:none;min-height:46px;padding:6px 8px}
.thst{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.thst .btn{width:46px;min-width:46px;height:46px;min-height:46px;padding:0}.thst .btn.sel{box-shadow:0 0 0 3px var(--gold),inset 0 0 0 2px #000}.thst .btn:disabled{opacity:.6}
.thbild{display:flex;justify-content:center;margin:4px 0 8px}.thbild img{width:120px;height:120px;image-rendering:pixelated}
@media (max-height:480px){.thbild img{width:72px;height:72px}}
</style>`);

/* ---------- Spielstand ---------- */
// Aus krFix (js/krieg.js): o = neuer, geprüfter Stand, d = gelesener Stand (darf fehlen oder kaputt sein)
function thFix(o, d) {
  const s = d && typeof d === 'object' && d.th && typeof d.th === 'object' ? d.th : {}, num = (v, max) => clamp(Math.floor(+v) || 0, 0, max);
  const G0 = s.g && typeof s.g === 'object' ? s.g : {}, g = {}; let n = 0;
  for (const k of Object.keys(TH_ENDE)) { const v = num(G0[k], 1e6); if (v) { g[k] = v; n++; } }
  let e = typeof s.e === 'string' && Object.prototype.hasOwnProperty.call(TH_ENDE, s.e) ? s.e : ''; const w = o.ch ? o.ch.a2_wahl : 0;
  if (e && TH_ENDE[e].wahl && TH_ENDE[e].wahl !== w) e = '';   // Maske nur nach Gnade, Bund nur nach Urteil
  if (e && !g[e]) { g[e] = 1; n++; }
  const mx = n ? Math.max(1, num(s.mx, TH_MAX)) : 0;
  o.th = { e, g, w: s.w ? 1 : 0, sg: num(s.sg, 1e6), nl: num(s.nl, 1e6), st: Math.min(mx, num(s.st, TH_MAX)), mx };
  return o;
}
function thM() { const M = krM(); if (!M.th || !M.th.g) thFix(M, M); return M.th; }
const thSicher = () => (SAVE && SAVE.meta && SAVE.meta.krieg ? thM() : null);

/* ---------- Kriegsjahre+ ---------- */
const thStufe = () => { const t = thSicher(); return t ? t.st : 0; };
const thMk = n => Math.ceil(n / 2), thMkTxt = n => (n === 1 ? _t('+1 Marke') : _t('+{n} Marken', { n }));
const thSchaden = () => (KR.on && G && G.type === 'krieg' ? 1 + TH_AT * thStufe() : 1);
const thKurz = () => (thStufe() ? ' · ' + _t('Kriegsjahre+ {n}', { n: thStufe() }) : '');
function thStufeTxt(n) { return n ? _t('Feinde +{l} % Leben und +{s} % Schaden · jeder Sieg +{g} % Gold und Kriegsruf, {m}', { l: Math.round(TH_LP * n * 100), s: Math.round(TH_AT * n * 100), g: Math.round(TH_LOHN * n * 100), m: thMkTxt(thMk(n)) }) : _t('Alles wie bisher: keine stärkeren Feinde, kein höherer Lohn.'); }
function thWahlTxt() { const n = thStufe(); return n ? `<p class="sub" style="margin:4px 0 0;color:${REICHE.konzil.c}">${_t('Kriegsjahre+ Stufe {n}: {t}.', { n, t: thStufeTxt(n) })}</p>` : ''; }
HOOK.spawn.push(e => {
  if (!KR.on || !G || G.type !== 'krieg' || !e.def || !(e.def.kr || e.ai === 'krmach')) return;
  const n = thStufe(); if (!n) return; e.hp = e.maxHp = Math.round(e.maxHp * (1 + TH_LP * n)); e.atk *= 1 + TH_AT * n;
});
ON.th_st = id => { const t = thM(), n = Math.floor(+id); if (!(n >= 0 && n <= t.mx)) { sfx('deny'); return; } t.st = n; sfx('click'); persist(); kriegChronik(); };

/* ---------- Die Enden ---------- */
const TH_WHO = { koenig: () => ({ n: _t('Der Hohle König'), sp: 'knight', c: REICHE.konzil.c }) };
const TH_ENDE = {
  selbst: { c: '#ffd24a', ic: 'th_e_selbst', n: () => _t('Den Thron besteigen'), k: () => _t('Der Söldnerkönig'), q: () => _t('„Dann setze ich mich eben selbst.“'),
    L: () => [
      ['erz', _t('Du setzt dich. Der Thron ist kalt, kantig und zu groß – wie alle Throne. Draußen verstummen die Hörner, eins nach dem anderen.')],
      [KR_WHO.isaure(), _t('Kein Erbe, kein Anspruch. Nur ein Banner: {bn}. Nun gut. Aurelien hat schon vor schlechteren Königen gekniet.', { bn: bnText() })],
      [KR_WHO.varn(), _t('Wenigstens einer da oben, der weiß, was ein Krieg kostet. Karth zahlt seinen Zehnten, Majestät. Pünktlich. Und Karth zählt nach.')],
      [BN_WHO.grauhand(), _t('Majestät klingt falsch. Ich bleibe bei „Chef“. Die Klingen wollen übrigens mehr Sold, jetzt, wo du reich bist.')],
      ['borin', _t('Der Orden hat nie einer Krone gedient, {name}. Trag sie, wenn du musst. Aber zum Schmieden nimmst du sie ab.')],
      ['erz', _t('So wird aus dem Söldner ohne Krone ein König ohne Reich. An den Grenzen kämpfen sie weiter, denn Könige beenden selten Kriege. Aber nach jeder Schlacht liegt jetzt ein Beutel mehr vor deinem Zelt.')]] },
  frei: { c: '#8ee6ea', ic: 'th_e_frei', n: () => _t('Den Thron zerschlagen'), k: () => _t('Kein Thron mehr'), q: () => _t('„Was zerbrochen ist, bleibt zerbrochen.“'),
    L: () => [
      ['erz', _t('Der erste Schlag macht einen Riss. Der zweite macht Stille. Beim dritten zerspringt der Thron – und diesmal ist kein Splitter groß genug, um ein Reich daraus zu bauen.')],
      [KR_WHO.hroald(), _t('Mein Großvater kannte ein Lied über diesen Thron. Neunzig Strophen. Du hast es gerade auf eine gekürzt, Söldner. Die beste.')],
      [KR_WHO.ilvaine(), _t('Der Wald wird darüber wachsen. In hundert Jahren steht hier ein Baum. Er wird ein besserer König sein als alle vor ihm.')],
      [KR_WHO.nessa(), _t('Und wofür kämpfen wir jetzt? … Ach so. Für dasselbe wie immer. Nur ehrlicher.')],
      ['borin', _t('Einen Splitter nehm ich mit, {name}. Nur einen. Gibt einen guten Türstopper.')],
      ['erz', _t('Wo kein Thron steht, kann ihn keiner verraten. Die Kronen führen ihre Kriege weiter – aber niemand trägt es einem Söldner noch nach, auf welcher Seite er gestern stand.')]] },
  aurelien: { reich: 1, q: () => _t('„Dann soll die Sonne darauf scheinen.“'),
    L: () => [
      ['erz', _t('Isaure kniet, bevor sie sich setzt. Niemand hat es ihr befohlen. Der Thron leuchtet auf, als hätte er all die Jahre auf einen Morgen gewartet.')],
      [KR_WHO.isaure(), _t('In langen Nächten habe ich gezweifelt, ob Aurelien ein Recht darauf hat. Heute weiß ich es: nein. Aber jetzt haben wir die Pflicht. Das wiegt mehr.')],
      [KR_WHO.varn(), _t('Eine Königin, die zweifelt. Das könnte sogar gut werden. Sag ihr das nicht, Söldner.')],
      ['borin', _t('Sie zählt Tage, {name}, und die, die sie bringen. Dein Name steht ganz oben auf der Liste.')],
      ['erz', _t('Im Süden läuten die Glocken, bis die Seile reißen. Die anderen Kronen nennen sie Königin von Aurelien, nicht mehr und nicht weniger. An der Front ändert das wenig. An Isaures Feuer ist immer ein Platz für dich frei.')]] },
  nordmark: { reich: 1, q: () => _t('„Dann soll er im Schnee stehen.“'),
    L: () => [
      ['erz', _t('Zwölf Mann schleppen den Thron nach Norden. Hroald stellt ihn nicht in die Halle, sondern davor. Jeder soll sehen, dass auch ein Thron friert.')],
      [KR_WHO.hroald(), _t('Ich setz mich da nicht drauf. Da sitzt, wer gerade recht hat. Das wechselt bei uns öfter, als du denkst.')],
      [KR_WHO.ragna(), _t('Letzte Woche saß ich. Drei Stunden. Dann hat mir die Köchin widersprochen. Sie hatte recht.')],
      [KR_WHO.isaure(), _t('Ein Thron, auf dem jeder sitzen darf? Das ist kein Reich, das ist eine Schänke. … Sie wirken glücklich. Das ärgert mich am meisten.')],
      ['erz', _t('Die Eisenkrone, einst aus Ketten geschmiedet, hängt nun an der Lehne. Der Krieg geht weiter, denn der Winter ist lang. Aber in der Nordmark bist du Gast, bis der Schnee taut. Er taut nie.')]] },
  sylvara: { reich: 1, q: () => _t('„Dann soll er Wurzeln schlagen.“'),
    L: () => [
      ['erz', _t('Ilvaine setzt den Thron in die Erde, wie man einen Setzling pflanzt: mit bloßen Händen. Nach drei Nächten treibt es grün zwischen den Splittern.')],
      [KR_WHO.ilvaine(), _t('Er war ein Baum, bevor ein König ihn fällen ließ. Er erinnert sich. Leg die Hand an ihn, Söldner. Er rauscht.')],
      [KR_WHO.eryn(), _t('Die Dornenkrone sticht sie nicht mehr. Zum ersten Mal, seit ich denken kann, schläft die Königin eine ganze Nacht.')],
      [KR_WHO.hroald(), _t('Ein Thron, den man gießen muss. Mit Wasser! Ich hab schon alles gesehen. Nein, jetzt hab ich alles gesehen.')],
      ['erz', _t('Im stummen Hain singt wieder ein Vogel. An den Rändern des Waldes wird weiter gekämpft, wie an allen Rändern. Doch die Wurzeln kennen deinen Schritt – und machen dir Platz.')]] },
  karth: { reich: 1, q: () => _t('„Dann soll er wenigstens wärmen.“'),
    L: () => [
      ['erz', _t('Varn geht einmal um den Thron herum. Dann lässt er ihn in die Glutschmiede tragen, und drei Tage lang hält Karth den Atem an.')],
      [KR_WHO.varn(), _t('Als er ganz war, hat er uns hungern lassen. Jetzt arbeitet er es ab. Aus der Lehne werden Pflüge. Aus dem Rest ein Stuhl. Ein einfacher.')],
      [KR_WHO.nessa(), _t('Vierhundertzwölf Pflüge, ein Stuhl, kein Rest. Die sauberste Rechnung meines Lebens.')],
      [KR_WHO.ilvaine(), _t('Feuer, aus dem Brot wird. Ich hätte nicht gedacht, dass ich das noch sehe.')],
      ['erz', _t('In diesem Winter friert in Karth niemand. Die Nachbarn trauen dem Frieden nicht, und Karth traut den Nachbarn nicht. Aber in jeder Schmiede hängt jetzt ein Banner, das keiner Krone gehört: {bn}.', { bn: bnText() })]] },
  maske: { c: '#a070f0', ic: 'th_e_maske', wahl: 1, n: () => _t('Ihn der Maske überlassen'), k: () => _t('Die Schuld der Maske'), q: () => _t('„Du hast mein Gesicht nicht vergessen. Ich deins auch nicht.“'),
    L: () => [
      ['erz', _t('Die Maske tritt aus dem Nebel. Sie hinkt noch immer. Vor dem Thron nimmt sie ab, was sie ihr Leben lang getragen hat. Darunter ist ein Gesicht, müde und ganz gewöhnlich.')],
      [VR_WHO.maske(), _t('Wir haben ihm gedient, weil er leer war. In etwas Leeres kann man alles hineinflüstern. Gib mir den Thron, Söldner, und ich sorge dafür, dass nie wieder jemand darauf sitzt.')],
      [KR_WHO.isaure(), _t('Das Konzil bewacht den Thron? Der Fuchs die Hühner?')],
      [VR_WHO.maske(), _t('Der Fuchs weiß wenigstens, wo das Loch im Zaun ist, Marschallin.')],
      ['borin', _t('Damals im Schlamm hätte ich auf das Urteil gewettet, {name}. Gut, dass ich nicht wette.')],
      ['erz', _t('Die Hohle Krone liegt nun auf dem leeren Sitz, und niemand setzt sie auf. Nicht alle Schatten hören auf die Maske. Aber nach jeder Schlacht liegt ein Bündel vor deinem Zelt: Eisen, Stoff, kein Brief.')]] },
  bund: { c: '#ffb86a', ic: 'th_e_bund', wahl: 2, n: () => _t('Den Bund der vier Kronen stiften'), k: () => _t('Der Bund der vier Kronen'), q: () => _t('„Ihr habt schon einmal an einem Tisch gesessen.“'),
    L: () => [
      ['erz', _t('Einmal haben sie gemeinsam gerichtet. Jetzt steht der Thron in der Mitte desselben Tisches, und keiner rührt ihn an.')],
      [KR_WHO.hroald(), _t('Vier Stühle, alle gleich hoch. Ich hab nachgemessen. Varns wackelt, aber das liegt an Varn.')],
      [KR_WHO.varn(), _t('Der Thron gehört allen, also keinem. Ein Jahr Sonne, ein Jahr Eisen, ein Jahr Dornen, ein Jahr Asche. Wer überzieht, zahlt.')],
      [KR_WHO.ilvaine(), _t('Wir werden uns weiter streiten, Söldner. Um Wälder, um Furten, um alte Gräber. Aber nicht mehr darum, wer der Einzige ist.')],
      [KR_WHO.isaure(), _t('Unter der Urkunde steht ein fünftes Siegel: {bn}. Ohne Land, ohne Stimme. Aber ohne dieses Siegel gilt sie nicht.', { bn: bnText() })],
      ['borin', _t('Frieden ist das nicht, {name}. Aber es ist ein Tisch. Die meisten Kriege hinterlassen weniger.')]] }
};
for (const r of TH_REICHE) Object.assign(TH_ENDE[r], { c: REICHE[r].c, ic: 'kr_w_' + r, n: () => _t('Ihn {reich} geben', { reich: REICHE[r].n }), k: () => _t('Der Thron von {reich}', { reich: REICHE[r].n }) });
// Was das Ende dauerhaft bewirkt (steht vor der Wahl, in der Chronik und im Handbuch)
function thWirk(id) {
  if (id === 'selbst') return _t('+{p} % Gold für jeden Kriegssieg', { p: Math.round(TH_GOLD * 100) });
  if (id === 'frei') return _t('Ein Sieg gegen ein Reich kostet dich dort keinen Kriegsruf mehr (sonst {n})', { n: KR_VERRAT });
  if (id === 'maske') return _t('+{n} Kriegseisen und +{n} Bannerstoff für jeden Kriegssieg', { n: TH_MAT });
  if (id === 'bund') return _t('+{n} Marke für jeden Kriegssieg', { n: TH_MARK });
  return REICHE[id] ? _t('+{p} % Kriegsruf für jeden Kriegssieg für {reich}', { p: Math.round(TH_RUF * 100), reich: REICHE[id].n }) : '';
}
const thErreichbar = () => Object.keys(TH_ENDE).filter(k => !TH_ENDE[k].wahl || TH_ENDE[k].wahl === vrWahl());   // Maske oder Bund – je nach Entscheidung in Akt 2
const thZahl = () => { const t = thM(); return thErreichbar().filter(k => t.g[k] > 0).length; };
const thBest = () => TH_REICHE.reduce((a, r) => (krRuf(r) > krRuf(a) ? r : a), KR_AKTIV.includes(krM().seite) ? krM().seite : TH_REICHE[0]);
const thWaehlbar = () => { const b = thBest(); return thErreichbar().filter(k => !TH_ENDE[k].reich || k === b || krRang(k) >= TH_RANG); };
const thFrei = () => { const t = thSicher(); return !!t && t.e === 'frei'; };

/* ---------- Chronik Akt 4 ---------- */
const KR_AKT4 = [
  { ab: 32, t: () => _t('Der Ruf aus dem Nebel'), L: () => {
    const tp = bnTpListe().length;
    return [['erz', _t('In der Mitte der Kriegskarte liegt ein Nebel, den kein Späher je vermessen hat. Seit drei Nächten leuchtet er. Violett – und darunter, ganz schwach, golden.')]].concat(vrWahl() === 2 ? [
      [KR_WHO.hroald(), _t('Die gefangene Maske hat endlich geredet. Der Thron steht im Nebel, sagt sie. Splitter um Splitter setzt er sich zusammen. Und er ist nicht leer.')],
      [KR_WHO.varn(), _t('Vier Kronen haben Gesandte hineingeschickt. Zurück kamen nur ihre Stimmen, nachts, aus dem Nebel. Alle mit demselben Satz: „Kniet nieder.“')]] : [
      [VR_WHO.maske(), _t('Ich habe dein Gesicht nicht vergessen, Söldner. Also hörst du es zuerst: Der Thron setzt sich zusammen, Splitter um Splitter. Und es sitzt jemand darauf.')],
      [KR_WHO.isaure(), _t('Wir haben so lange nach dem Erben des alten Königs gesucht. Keiner hat gefragt, ob der alte König je gegangen ist.')]]).concat([
      ['borin', _t('Als das Weltentor bebte, zersprang der Thron, {name} – und der König mit ihm. Was übrig blieb, trägt eine Krone und ist innen leer. Die Hohle Krone. Sie hatte die ganze Zeit einen Kopf.')],
      ['erz', tp ? _t('Vor deinem Zelt hängen eroberte Banner. In dieser Nacht wehen sie alle in dieselbe Richtung, obwohl kein Wind geht: zum Nebel.') : _t('Vor deinem Zelt stehen leere Bannerstangen. In dieser Nacht neigen sie sich alle in dieselbe Richtung, obwohl kein Wind geht: zum Nebel.')],
      [BN_WHO.grauhand(), _t('Meine Leute haben abgestimmt. Zwei wollten nach Hause. Die anderen haben ihnen die Stiefel versteckt. Wir gehen mit dir, Söldner.')]]);
  } },
  { ab: 36, t: () => _t('Vor dem Splitterthron'), L: () => [
    ['erz', _t('Am Morgen stehen sie nebeneinander: Sonnenritter, Axtkämpfer, Waldläuferinnen, Aschesöldner. Vor ihnen weht dein Banner, {bn}. Auf ein anderes konnten sie sich nicht einigen.', { bn: bnText() })],
    [KR_WHO.isaure(), _t('Ich sage es nur einmal: Heute reitet Aurelien hinter einem Söldner. Sorg dafür, dass wir es nicht bereuen.')],
    [KR_WHO.ragna(), _t('Reden könnt ihr hinterher. Der Nebel wird vom Anstarren nicht dünner.')]].concat(vrWahl() === 2 ? [
    [KR_WHO.varn(), _t('Der Schleier wird sich teilen, um dich zu verwirren. Dann schicken wir dir von jedem Reich den Besten. Vier Reiche, ein Handschlag. Gewöhn dich nicht daran.')]] : [
    [VR_WHO.maske(), _t('Der Schleier wird sich teilen. Drei Gestalten, ein Herz. Achte auf mein Flüstern – ich zeige dir, welche die echte ist. Dann sind wir quitt.')]]).concat([
    [VR_WHO.schleier(), _t('Kommt nur. Ihr habt so lange um einen Stuhl gestritten und nie gefragt, wer noch darauf sitzt.')],
    ['borin', _t('Fünf Kronen wollten sie sein, {name}, und am Ende führt jede Spur zu einem einzigen alten Stuhl. Geh und sieh nach. Ich halte die Esse warm.')]]) }
];
const thOffen = i => !!KR_AKT4[i] && !!SAVE && bnAkt3Offen(KR_AKT3.length - 1) && krM().sg >= KR_AKT4[i].ab;
const thTitel = () => _t('Chronik der Kronen · Akt 4 · Der Splitterthron');
ON.th_akt = id => {
  const [s, von] = String(id).split(':'), i = +s, C = KR_AKT4[i]; if (!C || !thOffen(i)) { sfx('deny'); return; }
  krM().ch['a4_' + i] = 1; persist(); sfx('click'); setState('menu');
  dialog(C.L(), () => { if (von === 'res' && KR.lohn) krResult(); else kriegChronik(); }, thTitel());
};
// In die Schlacht (beim ersten Mal vorher Kapitel 2)
ON.th_los = () => {
  if (!P || !thOffen(1)) { sfx('deny'); return; }
  const M = krM(), go = () => { sfx('spec'); KR.row = 3; startRoom('krieg', 3, { krSeite: thBest(), krFeind: 'konzil', krZiel: 'thron', fz: 1 }); };
  if (!M.ch.a4_1) { M.ch.a4_1 = 1; persist(); setState('menu'); dialog(KR_AKT4[1].L(), go, thTitel()); return; }
  go();
};

/* ---------- Bilder: Thron, Splitter, Krone, Symbole ---------- */
// Kristall: Spitze oben, zur Seite geneigt (neig in Pixeln), Farbe des Reichs an der Kante
function thKristall(r, w, h, neig) {
  const R = REICHE[r], A = R.c, D = mixC(R.dk, '#120c1c', .35), M = mixC(R.c, R.dk, .55);
  return krSpr('thk' + r + w + '_' + h + '_' + neig, w + Math.abs(neig) + 2, h + 2, b => {
    for (let y = 0; y < h; y++) {
      const p = y / h, br = Math.max(1, Math.round(w * (p < .3 ? p / .3 : p > .85 ? 1 - (p - .85) * 1.6 : 1))), x = 1 + Math.round((w - br) / 2 + (neig < 0 ? -neig * p : neig * (1 - p)));
      for (let i = 0; i < br; i++) b.set(x + i, 1 + y, i < br * .25 ? A : i < br * .62 ? M : D);
      if (br > 2 && y % 9 === 4) b.set(x + 1, 1 + y, '#ffffff');
    }
  });
}
const TH_TEILE = [['nordmark', 8, 30, -5, -17], ['aurelien', 9, 42, -3, -9], ['sylvara', 9, 42, 3, 9], ['karth', 8, 30, 5, 17], ['konzil', 11, 54, 0, 0]];
function thSockel() {
  return krSpr('thsockel', 58, 30, b => {
    b.rect(1, 22, 56, 7, '#2e2a3a'); b.rect(1, 22, 56, 1, '#5a5470'); b.rect(6, 15, 46, 7, '#38334a'); b.rect(6, 15, 46, 1, '#6a6484');
    b.rect(16, 7, 26, 8, '#443e5a'); b.rect(16, 7, 26, 2, '#7a74a0'); b.rect(12, 1, 5, 14, '#38334a'); b.rect(41, 1, 5, 14, '#38334a'); b.rect(11, 0, 7, 2, '#7a74a0'); b.rect(40, 0, 7, 2, '#7a74a0');
    b.line(24, 9, 20, 14, '#1a1426'); b.line(34, 16, 38, 21, '#1a1426'); b.line(10, 23, 16, 28, '#1a1426'); b.line(44, 23, 41, 27, '#1a1426'); b.set(28, 11, '#a070f0'); b.set(29, 12, '#a070f0');
  });
}
// Der Thron auf dem Feld: Sockel und fünf schwebende Splitter; weit = wie weit die Splitter auseinanderstehen (0 … 1)
function thThronBild(x, y, weit, a) {
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 32, 8, 0, 0, 6.283); ctx.fill();
  const S = thSockel(); TH_TEILE.forEach(([r, w, h, ne, dx], i) => { const s = thKristall(r, w, h, ne), o = Math.round(Math.sin(T * 1.3 + i * 1.7) * (1 + weit * 2)); ctx.drawImage(s, Math.round(x + dx * (1 + weit * .5) - s.width / 2), Math.round(y - 16 - s.height + (i === 4 ? 0 : 3) + o - weit * 4)); });
  ctx.drawImage(S, x - 29, y - 27);
  if (a) addLight(x, y - 34, 66 + Math.sin(T * 3) * 5, a);
}
// Hohle Krone: nur der Reif, innen leer (k = Pixelgröße)
function thKroneBild(x, y, c, k) {
  const F = ['#...#...#', '##.###.##', '#.#...#.#', '#########'];
  x = Math.round(x - 4.5 * k); y = Math.round(y - 4 * k); ctx.fillStyle = '#120e18'; ctx.fillRect(x - 1, y - 1, 9 * k + 2, 4 * k + 2);
  F.forEach((z, j) => { for (let i = 0; i < 9; i++) { const v = z[i] === '#'; ctx.fillStyle = v ? (j === 3 ? c : mixC(c, '#ffffff', .25)) : '#2a1840'; if (v || j > 0) ctx.fillRect(x + i * k, y + j * k, k, k); } });
}
HOOK.artIcon.push((name, b) => {
  if (!name.startsWith('th_')) return;
  const thron = () => { b.rect(3, 12, 10, 3, '#38334a'); b.rect(3, 12, 10, 1, '#7a74a0'); b.rect(5, 9, 6, 3, '#443e5a'); b.rect(5, 9, 6, 1, '#7a74a0'); b.rect(4, 7, 1, 5, '#5a5470'); b.rect(11, 7, 1, 5, '#5a5470');
    b.rect(3, 4, 1, 4, REICHE.nordmark.c); b.rect(5, 2, 2, 6, REICHE.aurelien.c); b.rect(7, 0, 2, 8, REICHE.konzil.c); b.rect(9, 2, 2, 6, REICHE.sylvara.c); b.rect(12, 4, 1, 4, REICHE.karth.c); b.set(7, 0, '#ffffff'); };
  if (name === 'th_thron') thron();
  else if (name === 'th_e_selbst') { thron(); b.rect(5, 5, 6, 2, '#ffd24a'); b.set(5, 4, '#ffd24a'); b.set(10, 4, '#ffd24a'); b.rect(7, 4, 2, 1, '#fff3c0'); }
  else if (name === 'th_e_frei') { thron(); b.line(2, 14, 13, 1, '#120e18'); b.line(3, 14, 14, 1, '#8ee6ea'); b.set(1, 9, '#8ee6ea'); b.set(14, 10, '#8ee6ea'); b.set(13, 6, '#ffffff'); }
  else if (name === 'th_e_maske') { b.rect(4, 2, 8, 9, '#a070f0'); b.rect(5, 11, 6, 2, '#a070f0'); b.rect(6, 13, 4, 1, '#7a4ad0'); b.rect(4, 2, 8, 1, '#c8a8ff'); b.rect(5, 6, 2, 2, '#120e18'); b.rect(9, 6, 2, 2, '#120e18'); b.line(9, 3, 11, 12, '#3e2470'); }
  else if (name === 'th_e_bund') { b.disc(8, 8, 6, '#8a6038'); b.disc(8, 8, 4.6, '#a87a4a'); b.rect(7, 1, 2, 3, REICHE.aurelien.c); b.rect(1, 7, 3, 2, REICHE.nordmark.c); b.rect(12, 7, 3, 2, REICHE.karth.c); b.rect(7, 12, 2, 3, REICHE.sylvara.c); b.rect(7, 7, 2, 2, '#fff3c0'); }
});

/* ---------- Schlacht: Aufbau ---------- */
const TH = { on: 0, ph: 0, ban: 0, x: 0, y: 0, risse: [], g0: 0, vt: 0, at: 0, st: 0, pause: 0, schl: null, bilder: [], teil: 0, split: 0, koenig: null, krone: 'konzil', kt: 0, mt: 0, rt: 0, folge: [], schutz: 0, splitter: [], wut: 0, q: [], hpS: 0 };
function thReset() { Object.assign(TH, { on: 0, ph: 0, ban: 0, risse: [], g0: 0, vt: 0, at: 0, st: 0, pause: 0, schl: null, bilder: [], teil: 0, split: 0, koenig: null, krone: 'konzil', kt: 0, mt: 0, rt: 0, folge: [], schutz: 0, splitter: [], wut: 0, q: [], hpS: 0 }); }
const thAn = () => TH.on && KR.on && KR.ziel === 'thron' && !!G && G.type === 'krieg';
// Trugbild des Schleiers: sieht aus wie er, hält wenig aus, bringt nichts – eigener Eintrag, damit es nicht als Sieg über den Schleier zählt (Trophäe)
const TH_BILD = Object.assign({}, EN.kr_z_schleier, { drop: {}, xp: 0, gold: 0 }), TH_SPLITTER = Object.assign({}, EN.kr_maschine, { name: _t('Thronsplitter'), drop: { kriegseisen: 1 }, blood: '#a070f0' });
// aus krStart (statt Kriegsmaschinen und normaler Aufstellung des Feindes)
function thStart() {
  thReset(); TH.on = 1; TH.ph = 1; TH.vt = 2; TH.at = 5; TH.st = 6; KR.ban = 1; KR.vres = 0; KR.vt = KR.at = 1e9; KR.zm = null;
  const geo = KR.geo, p = krPos(thU(.98), .5); TH.x = p.x + (geo.hz ? 14 : 0); TH.y = p.y + (geo.hz ? 14 : 10);
  krMasch(REICHE[KR.side].masch[0], KR.side, .04, .32);
  // Banner: am eigenen Ende alle vier Reiche; am Thron keine – dort steht nur er
  KR.fahnen = TH_REICHE.map((r, i) => { const f = krPos(.03, .14 + i * .24); return { x: f.x, y: f.y, r, ph: i * 1.7 }; });
  for (const o of obs) if (!o.dead && Math.hypot(o.x - TH.x, o.y - TH.y) < 34) o.dead = true;
  obs = obs.filter(o => !o.dead);
  for (const dx of [-16, 0, 16]) obs.push({ k: 'col', x: TH.x + dx, y: TH.y - 4, r: 12, solid: true, draw: dx ? krLeer : (o, x, y) => thThronDraw(x, y + 4) });
  if (bg && bg.c && !bg.draw) thBoden(bg.c.getContext('2d'));
  TH.risse = [[.74, .16], [.8, .32], [.8, .68], [.74, .84]].map(([u, v]) => krPos(u, v));
  // dein Heer: Kämpfer aus allen vier Reichen (Wimpel in den Farben ihres Reichs)
  for (let i = 0; i < 8; i++) { const r = TH_REICHE[i % 4], q = krPos(.24 + (i % 2) * .08, .08 + i * .12); thVerb(REICHE[r].einh[i < 4 ? 0 : 1], q.x, q.y); }
  for (let i = 0; i < 5; i++) { const q = krPos(.68 + (i % 2) * .06, .14 + i * .18), e = krFoe(thSchatten(i), q.x, q.y); if (e) e.kr.hold = .4; }
}
function thVerb(t, x, y) { const u = krAlly(t, x, y); if (u) { u.kr.w = EN[t].kr[0]; u.kr.hold = .55; } return u; }
const thU = u => (KR.geo.hz ? u : u - .1);   // Hochformat: Thron und König etwas tiefer, sonst verdeckt sie die Anzeige oben
const thSchatten = i => { const E = REICHE.konzil.einh; return E[i % E.length]; };
// violette Risse im Boden, die vom Thron ausgehen
function thBoden(g) {
  const R = mulberry(73), y0 = TH.y - 6;
  g.fillStyle = 'rgba(40,20,70,.4)'; g.beginPath(); g.ellipse(TH.x, y0, 78, 44, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(70,36,120,.28)'; g.beginPath(); g.ellipse(TH.x, y0, 50, 28, 0, 0, 7); g.fill();
  for (let i = 0; i < 11; i++) {
    let a = i / 11 * 6.283 + R() * .4, x = TH.x + Math.cos(a) * 22, y = y0 + Math.sin(a) * 12; const n = 16 + Math.floor(R() * 26);
    for (let k = 0; k < n; k++) { a += (R() - .5) * .7; x += Math.cos(a) * 3; y += Math.sin(a) * 2; if (x < BD.x0 || x > BD.x1 || y < BD.y0 || y > BD.y1) break; g.fillStyle = '#160c22'; g.fillRect(x | 0, y | 0, 4, 2); if (k < n * .7) { g.fillStyle = k < n * .35 ? '#a070f0' : '#5a3a90'; g.fillRect(x | 0, y | 0, 2, 1); } }
  }
}
HOOK.room.push(type => {
  if (type !== 'krieg' || !KR.on || KR.ziel !== 'thron') { thReset(); return; }
  try { vrWetter('nebel', 'abend'); } catch (e) { }
});

/* ---------- Schlacht: Ablauf ---------- */
const thGefallen = () => clamp(KR.gef - TH.g0, 0, TH_HEER);
const thSpaeter = (t, f) => TH.q.push({ t, f });
const thSchuss = (art, x, y, o) => krShot(art, x, y, Object.assign({ team: 'konzil' }, o || {}));
function thHerz(n) { for (let i = 0; i < n; i++) pickups.push({ k: 'heart', x: P.x + rnd(-16, 16), y: P.y + rnd(-10, 10), z: 6, vz: 70, vx: rnd(-20, 20), vy: rnd(-10, 10), t: 0 }); }
function thRauchweg(x, y) { burst(x, y, 12, '#a070f0', 22, 70, 1); fx.push({ k: 'portal', x, y, life: .7, max: .7 }); }
function thUpd(dt) {
  if (!TH.on) return;
  if (!TH.ban) { TH.ban = 1; banner(_t('DER SPLITTERTHRON'), _t('Halte das Schattenheer auf!')); }   // nach dem Raum-Banner von startRoom
  krMoral(-(TH.ph === 1 ? .25 : .08) * dt);
  for (const o of TH.q) if ((o.t -= dt) <= 0) { o.x = 1; try { o.f(); } catch (e) { } } TH.q = TH.q.filter(o => !o.x);
  // Verstärkung: Kämpfer aus allen vier Reichen
  if ((TH.at -= dt) <= 0) { TH.at = rnd(3.6, 4.8); if (KR.nA < KR_SIDE - 2) { const r = pick(TH_REICHE), p = krPos(.02, rnd(.1, .9)); thVerb(pick(REICHE[r].einh), p.x, p.y); } }
  if (TH.pause > 0) { if ((TH.pause -= dt) <= 0) { if (TH.ph === 2) thSchleier(); else if (TH.ph === 3) thKoenig(); } return; }
  if (TH.ph === 1) thHeer(dt); else if (TH.ph === 2) thSchleierUpd(dt); else if (TH.ph === 3) thKoenigUpd(dt);
}
function thNachschub(dt, max, a, b) { if ((TH.vt -= dt) > 0) return; TH.vt = rnd(a, b); if (KR.nF >= max || krCount() >= KR_CAP) return; const p = pick(TH.risse), e = spawnEnemy(thSchatten(Math.floor(Math.random() * 3)), { x: p.x + rnd(-6, 6), y: p.y + rnd(-4, 4) }); e.kr.hold = TH.ph === 1 ? .3 : .5; }
// Phase 1: das Schattenheer
function thHeer(dt) {
  thNachschub(dt, KR_SIDE - 1, 1.1, 1.6);
  if ((TH.st -= dt) <= 0) { TH.st = rnd(5, 6.5); const auf = Math.random() < .6 || !KR.al.length, z = auf ? P : pick(KR.al); thSchuss(Math.random() < .5 ? 'pfeil' : 'magie', z.x + (auf ? P.vx * .3 : 0), z.y + (auf ? P.vy * .3 : 0), { n: 2 }); }
  if (thGefallen() >= TH_HEER) {
    TH.ph = 2; TH.pause = 2.6; TH.vt = 6; for (const e of enemies) if (e.kr && !e.dead) e.kr.flucht = 1;
    krMoral(15); thHerz(2); banner(_t('DAS SCHATTENHEER WEICHT'), _t('Der Nebel vor dem Thron teilt sich …')); sfx('clear'); KR.shots = KR.shots.filter(s => s.own);
  }
}
// Phase 2: der Schleier
function thSchleier() {
  const K = REICHE.konzil, urteil = vrWahl() === 2; vrPlatz(urteil ? 6 : 2);
  const p = krPos(.8, .5), e = spawnEnemy(K.hpt, { x: p.x, y: p.y }); e.name = K.hptN; e.hp = e.maxHp = Math.round(e.maxHp * TH_SCHL); e.atk *= .8; e.kr.mt = 3; e.kr.hold = .55; e.kr.zaeh = TH_ZAEH; TH.schl = e; TH.teil = 0; TH.split = 0;
  if (urteil) TH_REICHE.forEach((r, i) => { const q = krPos(.1, .2 + i * .2), u = thVerb(bnTyp(r, 'klinge'), q.x, q.y); if (u) { u.hp = u.maxHp = Math.round(u.maxHp * 2.5); u.atk *= 1.6; u.sc *= 1.12; u.kr.hold = .7; u.thb = 1; } });
  banner(K.hptN.toLocaleUpperCase(LOCALE), urteil ? _t('Jedes Reich schickt dir seinen Besten.') : _t('„Eine Schuld ist eine Schuld“, flüstert es neben dir.')); shake(4); sfx('spec');
}
function thTeilen() {
  const S = TH.schl; TH.teil++; TH.split = 1; thBilderWeg(); vrPlatz(2);
  const a0 = rnd(0, 6.283), pos = [0, 1, 2].map(i => ({ x: clamp(P.x + Math.cos(a0 + i * 2.094) * 74, BD.x0 + 14, BD.x1 - 14), y: clamp(P.y + Math.sin(a0 + i * 2.094) * 58, BD.y0 + 10, BD.y1 - 10) }));
  thRauchweg(S.x, S.y); const setz = (e, p) => { e.x = p.x; e.y = p.y; e.kbx = e.kby = 0; e.st = 'spawn'; e.stT = .7; e.alpha = 0; e.stun = 0; e.kr.sp = null; e.kr.tg = null; thRauchweg(p.x, p.y); };
  setz(S, pos[0]); S.kr.mt = 3.5;
  for (let i = 1; i < 3; i++) {
    const e = spawnEnemy(REICHE.konzil.hpt, { x: pos[i].x, y: pos[i].y }); e.def = TH_BILD; e.name = S.name; e.xp = 0; e.gold = 0; e.atk *= .5; e.bild = 1; e.kr.mt = 1e9; e.kr.hold = .55;
    const v = S.hp / S.maxHp; e.hp = Math.max(1, Math.round(S.maxHp * .07)); e.maxHp = Math.round(e.hp / v);   // gleicher Lebensbalken wie der echte
    setz(e, pos[i]); TH.bilder.push(e);
  }
  sfx('cast'); shake(3);
  if (vrWahl() === 1) toast(_t('Ein Flüstern: „Der im hellen Kreis ist der echte.“'), '#8ee6ea'); else toast(_t('Der Schleier teilt sich – nur einer ist echt!'), REICHE.konzil.c);
}
function thBilderWeg() { for (const e of TH.bilder) if (!e.dead) { e.dead = true; thRauchweg(e.x, e.y); } TH.bilder = []; }
function thSchleierUpd(dt) {
  const S = TH.schl; if (!S) { thSchleier(); return; }
  thNachschub(dt, 4, 5, 7);
  if (S.dead || S.hp <= 0) {
    thBilderWeg(); TH.split = 0; TH.ph = 3; TH.pause = 3; TH.vt = 6; for (const e of enemies) if (e.kr && !e.dead) e.kr.flucht = 1;
    krMoral(20); thHerz(3); KR.shots = KR.shots.filter(s => s.own); banner(_t('DER SCHLEIER IST GEFALLEN'), _t('Auf dem Thron rührt sich etwas.')); sfx('clear'); return;
  }
  const v = S.hp / S.maxHp; if ((TH.teil === 0 && v < .667) || (TH.teil === 1 && v < .334)) thTeilen();
  if (TH.split && TH.bilder.every(e => e.dead)) TH.split = 0;
}
// Phase 3: der Hohle König. Jede Krone schießt mit der Waffe ihres Reichs, einzeln angekündigt.
const TH_KRONE = {
  aurelien: { ruf: () => _t('Sonnenkrone!'), f: () => { for (let i = 0; i < 3; i++) thSpaeter(i * .6, () => thSchuss('katapult', P.x + P.vx * .25, P.y + P.vy * .25, { from: { x: TH.x, y: TH.y - 30 } })); } },   // drei Steine nacheinander: in Bewegung bleiben
  nordmark: { ruf: () => _t('Eisenkrone!'), f: k => { const a = Math.atan2(P.y - k.y, P.x - k.x); for (const d of [-.5, 0, .5]) thSchuss('ballista', k.x + Math.cos(a + d) * 190, k.y + Math.sin(a + d) * 190, { sx: k.x, sy: k.y, src: k }); } },   // Fächer: in die Lücke
  sylvara: { ruf: () => _t('Dornenkrone!'), f: k => { const a = Math.atan2(P.y - k.y, P.x - k.x), d0 = Math.hypot(P.x - k.x, P.y - k.y); for (let i = 0; i < 4; i++) { const d = Math.max(30, d0 - 40) + i * 40, x = k.x + Math.cos(a) * d, y = k.y + Math.sin(a) * d; thSpaeter(i * .22, () => { if (x > BD.x0 - 10 && x < BD.x1 + 10 && y > BD.y0 - 10 && y < BD.y1 + 10) thSchuss('pfeil', x, y); }); } } },   // eine Reihe: zur Seite
  karth: { ruf: () => _t('Aschekrone!'), f: () => thSchuss('magie', P.x, P.y, { n: 4 }) }   // Meteore um dich herum: weg von dort
};
function thKoenig() {
  vrPlatz(3); const p = krPos(thU(.84), .5), e = krFoe('kr_z_koenig', p.x, p.y); if (!e) { TH.pause = .5; return; }
  e.name = _t('Der Hohle König'); e.hp = e.maxHp = Math.round(e.maxHp * TH_KOEN); e.kr.mt = 1e9; e.kr.hold = .5; e.kr.zaeh = TH_ZAEH; TH.koenig = KR.hpt = e; TH.mt = 3; TH.rt = 5; TH.folge = []; TH.schutz = 0; TH.wut = 0; TH.krone = 'konzil';
  thRauchweg(e.x, e.y); banner(_t('DER HOHLE KÖNIG'), _t('„Kniet nieder. Ihr habt es doch immer gewollt.“')); shake(7); sfx('boom');
}
function thKroneRuf(k) {
  if (!TH.folge.length) { TH.folge = Object.keys(TH_KRONE).sort(() => Math.random() - .5); if (TH.folge[0] === TH.krone) TH.folge.push(TH.folge.shift()); }
  const r = TH.folge.shift(); TH.krone = r; TH.kt = 2.6; k.kr.sp = { art: 'ruf', t: .7 }; k.st = 'move'; krRuf2(k, TH_KRONE[r].ruf()); rings.push({ x: k.x, y: k.y, r: 4, max: 46, life: .5, max2: .5, col: REICHE[r].c }); sfx('spec'); TH_KRONE[r].f(k); return r;
}
function thKoenigUpd(dt) {
  const k = TH.koenig; if (!k) { thKoenig(); return; } if (k.dead) return;
  k.kr.mt = 1e9; if ((TH.kt -= dt) <= 0) TH.krone = 'konzil';
  thNachschub(dt, 4, 6, 8);
  if (k.st === 'move' && !TH.schutz && state === 'play' && !(P.stealth > 0) && Math.hypot(P.x - k.x, P.y - k.y) < 120) { k.kr.tg = P; k.kr.tt = .5; }   // in deiner Nähe gilt sein Schwert dir
  if (TH.schutz) {
    // der Thron schützt ihn: kein Schaden, bis beide Splitter zerschlagen sind
    k.hp = TH.hpS; k.x = TH.kx; k.y = TH.ky; k.kbx = k.kby = 0; k.burn = k.poison = 0;
    for (const s of TH.splitter) if (!s.dead) { s.x = s.hx; s.y = s.hy; s.kbx = s.kby = 0; }
    if (TH.splitter.every(s => s.dead)) thSchutzEnde();
  } else if (!TH.wut && k.hp < k.maxHp * .5) thSchutz();
  if (state !== 'play' || P.hp <= 0 || P.stealth > 0 || k.stun > 0 || k.freeze > 0) return;
  if ((TH.mt -= dt) <= 0) { TH.mt = TH.schutz ? 5 : TH.wut ? 4.4 : 4; thKroneRuf(k); if (TH.wut && !TH.schutz) thSpaeter(1.5, () => { if (!k.dead && !TH.schutz && !KR.aus && !(k.stun > 0)) thKroneRuf(k); }); }
  if ((TH.rt -= dt) <= 0 && !TH.schutz && !k.kr.sp && Math.hypot(P.x - k.x, P.y - k.y) < 56) { TH.rt = rnd(6, 7.5); thSchuss('ring', k.x, k.y, { src: k, r: 54, t: 1.2 }); k.kr.sp = { art: 'ring', t: 1.3 }; krRuf2(k, _t('Hohle Krone!')); sfx('spec'); }
}
function thSchutz() {
  const k = TH.koenig; TH.schutz = 1; TH.wut = 1; TH.hpS = k.hp = Math.max(k.hp, Math.round(k.maxHp * .45)); thRauchweg(k.x, k.y); const p = krPos(thU(.86), .5); k.x = TH.kx = p.x; k.y = TH.ky = p.y; thRauchweg(k.x, k.y); k.kr.sp = null;
  TH.splitter = [['aurelien', .1], ['karth', .9]].map(([r, v]) => { const q = krPos(.62, v), e = spawnEnemy('kr_maschine', { x: q.x, y: q.y, instant: true }); e.def = TH_SPLITTER; e.name = TH_SPLITTER.name; e.hx = q.x; e.hy = q.y; e.spd = 0; e.thr = r; e.hp = e.maxHp = Math.round(e.maxHp * 1.5); e.draw = thSplitterDraw; thRauchweg(q.x, q.y); return e; });
  TH.mt = 2.5; banner(_t('DER THRON SCHÜTZT IHN'), _t('Zerschlag die beiden Thronsplitter am Rand!')); shake(5); sfx('boom');
}
function thSchutzEnde() {
  const k = TH.koenig; TH.schutz = 0; k.stun = 3.5; k.kr.sp = null; TH.mt = 5; TH.rt = 6; krMoral(15); thHerz(1);
  toast(_t('Der Schutz ist gebrochen – der Hohle König wankt!'), '#ffd24a'); sfx('clear'); shake(5); rings.push({ x: k.x, y: k.y, r: 6, max: 70, life: .6, max2: .6, col: '#ffffff' });
}
HOOK.kill.push(e => { if (e && e.thr && thAn()) { krMoral(6); sfx('boom'); krRauch(e.x, e.y, 5); for (let i = 0; i < 16; i++) part(e.x, e.y, rnd(4, 26), rnd(-70, 70), rnd(-40, 40), rnd(30, 110), pick([REICHE[e.thr].c, '#a070f0', '#ffffff']), rnd(.4, .9), 2); } });
HOOK.loot.push(e => { if (e && (e.thr || e.bild)) { const c = corpses[corpses.length - 1]; if (c && c.x === e.x && c.y === e.y) corpses.pop(); if (e.bild) thRauchweg(e.x, e.y); } });
// Direkt in eine Phase springen (Tests und Werbe-Clips): 1 Heer, 2 Schleier, 2.5 geteilt, 3 König, 3.5 Thron schützt ihn, 4 danach
function thPhase(n) {
  if (!thAn() || KR.aus) return 0;
  const leer = () => { for (const e of enemies) if (e.kr || e.thr) e.dead = true; enemies = enemies.filter(e => !e.dead); TH.bilder = []; TH.splitter = []; TH.q = []; TH.pause = 0; KR.shots.length = 0; KR.moral = Math.max(KR.moral, 80); };
  if (n >= 2 && n < 3) { leer(); TH.ph = 2; thSchleier(); if (n > 2) { TH.schl.st = 'move'; TH.schl.alpha = null; TH.schl.hp = Math.round(TH.schl.maxHp * .66); thTeilen(); } }
  if (n >= 3) { leer(); TH.ph = 3; thKoenig(); if (n > 3) { TH.koenig.hp = Math.round(TH.koenig.maxHp * .49); thSchutz(); } if (n >= 4) { for (const s of TH.splitter) s.dead = true; thSchutzEnde(); } }
  return TH.ph;
}
// Wohin der Pfeil am Bildrand zeigt (geteilter Schleier: nur, wenn die Maske ihn verrät)
function thZiel() {
  if (TH.ph === 2 && TH.schl && !TH.schl.dead) return TH.split && vrWahl() !== 1 ? null : TH.schl;
  if (TH.ph === 3) { const s = TH.schutz ? TH.splitter.filter(e => !e.dead).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0] : null; return s || TH.koenig; }
  return null;
}
function thHud() {
  const c = REICHE.konzil.c;
  if (TH.ph === 1) { const n = thGefallen(); return { t: _t('SCHLAG DAS HEER ZURÜCK · {n}/{m}', { n, m: TH_HEER }), zl: _t('HEER'), zp: 1 - n / TH_HEER, zc: c }; }
  if (TH.ph === 2) { const e = TH.schl; return { t: TH.split ? _t('FINDE DEN ECHTEN SCHLEIER') : _t('BESIEGE: {name}', { name: REICHE.konzil.hptN.toLocaleUpperCase(LOCALE) }), zl: REICHE.konzil.hptK.toLocaleUpperCase(LOCALE), zp: e ? Math.max(0, e.hp) / e.maxHp : 1, zc: c }; }
  const k = TH.koenig; return { t: TH.schutz ? _t('ZERSCHLAG DIE SPLITTER · {n}/{m}', { n: TH.splitter.filter(s => s.dead).length, m: TH.splitter.length }) : _t('BESIEGE: {name}', { name: _t('Der Hohle König').toLocaleUpperCase(LOCALE) }), zl: _t('KÖNIG'), zp: k ? Math.max(0, k.hp) / k.maxHp : 1, zc: REICHE[TH.krone].c };
}

/* ---------- Ende der Schlacht ---------- */
// Aus krEnd (jede Kriegsschlacht): Wirkung des Endes, Kriegsjahre+, Lohn des Throns, neues Kapitel → Angaben fürs Ergebnis
function thEnd(win) {
  const t = thM(), L = KR.lohn || {}, am = KR.ziel === 'thron', o = { am, a4: -1, gold: 0, ruf: 0, mk: 0, mat: 0, st: t.st, neu: 0, ende: '' };
  if (am) { if (win) { t.sg++; t.w = 1; stat('thSieg'); } else { t.nl++; stat('thNieder'); } for (const e of TH.splitter) e.dead = true; for (const e of TH.bilder) e.dead = true; TH.q = []; }
  if (!win) { if (am) banner(_t('NIEDERLAGE'), _t('Der Nebel schließt sich wieder')); return am ? o : null; }
  if (am) {
    const g = typeof kkLohn === 'function' ? kkLohn().gold : 0; o.tg = g; P.gold += g; stat('goldTotal', g); L.got[0].n += g; krGain(KR.side, TH_SIEG.ruf, TH_SIEG.mk); L.ruf += TH_SIEG.ruf; L.mk += TH_SIEG.mk;
    if (t.mx && t.st === t.mx && t.mx < TH_MAX) { t.mx++; o.neu = t.mx; }
    banner(_t('DER HOHLE KÖNIG IST GEFALLEN'), _t('Der Splitterthron ist leer')); flash = { a: .5, c: '200,170,255' }; shake(9);
  }
  const gp = TH_LOHN * o.st + (t.e === 'selbst' ? TH_GOLD : 0), rp = TH_LOHN * o.st + (t.e === KR.side ? TH_RUF : 0);
  o.gold = Math.round(L.got[0].n * gp); o.ruf = Math.round(L.ruf * rp); o.mk = thMk(o.st) + (t.e === 'bund' ? TH_MARK : 0); o.mat = t.e === 'maske' ? TH_MAT : 0;
  if (o.gold) { P.gold += o.gold; stat('goldTotal', o.gold); L.got[0].n += o.gold; }
  if (o.ruf || o.mk) { krGain(KR.side, o.ruf, o.mk); L.ruf += o.ruf; L.mk += o.mk; }
  if (o.mat) for (const [i, k] of [[1, 'kriegseisen'], [2, 'bannerstoff']]) { gainMat(k, o.mat); L.got[i].n += o.mat; }
  o.ende = t.e && (t.e === 'selbst' || t.e === KR.side || t.e === 'bund' || t.e === 'maske' || (t.e === 'frei' && !am)) ? t.e : '';
  o.a4 = KR_AKT4.findIndex((c, i) => c.ab === krM().sg && thOffen(i));
  return o.am || o.a4 >= 0 || o.st || o.ende ? o : null;
}
const thAmThron = L => !!(L && L.th && L.th.am);
const thResKopf = win => (win ? _t('DER HOHLE KÖNIG IST GEFALLEN') : _t('DER NEBEL SCHLIESST SICH'));
const thResText = () => _t('Dein Heer weicht vom Splitterthron zurück. Der Hohle König wartet – du kannst jederzeit wiederkommen.');
function thResHTML(V) {
  const c = REICHE.konzil.c; let h = '';
  if (V.am && V.tg) h += `<div class="krziel krlohn" style="box-shadow:inset 3px 0 0 ${c};display:flex;gap:10px;align-items:center"><img src="${iconURL(['pa', 'th_thron'])}" alt="" style="width:40px;height:40px;image-rendering:pixelated;flex:none"><div><b>${_t('DER SPLITTERTHRON')}</b>${_t('Der Thron ist leer, und alle sehen dich an. Lohn obendrauf: {g} Gold, +{r} Kriegsruf, +{m} Marken.', { g: fmt(V.tg), r: TH_SIEG.ruf, m: TH_SIEG.mk })}</div></div>`;
  const teil = []; if (V.st) teil.push(_t('Kriegsjahre+ Stufe {n}', { n: V.st })); if (V.ende) teil.push('„' + TH_ENDE[V.ende].k() + '“');
  const plus = [V.gold ? _t('+{n} Gold', { n: fmt(V.gold) }) : '', V.ruf ? _t('+{n} Kriegsruf', { n: V.ruf }) : '', V.mk ? thMkTxt(V.mk) : '', V.mat ? _t('+{n} Kriegseisen und Bannerstoff', { n: V.mat }) : '', V.ende === 'frei' ? _t('kein Kriegsruf verloren') : ''].filter(Boolean);
  if (teil.length && plus.length) h += `<p class="sub krlohn" style="margin:4px auto;color:${c}">${esc(teil.join(' · '))}: ${esc(plus.join(', '))} <small>${_t('(schon eingerechnet)')}</small></p>`;
  if (V.neu) h += `<p class="sub krlohn" style="margin:4px auto;color:var(--gold)">${_t('Kriegsjahre+: Stufe {n} ist jetzt offen. Wähle sie in der Chronik.', { n: V.neu })}</p>`;
  const C = V.a4 >= 0 ? KR_AKT4[V.a4] : null;
  if (C) h += `<div class="krziel krlohn" style="box-shadow:inset 3px 0 0 ${c}"><b>${_t('NEUES KAPITEL IN DER CHRONIK')}</b>${_t('Akt 4 · Der Splitterthron')}: ${esc(C.t())}<div class="krks"><button class="btn" data-act="th_akt" data-id="${V.a4}:res">${_t('Jetzt lesen')}</button></div></div>`;
  return h;
}

/* ---------- Die Entscheidung ---------- */
function thWahlZeigen() {
  setState('menu'); const t = thM(), W = thWaehlbar(), zu = TH_REICHE.filter(r => !W.includes(r));
  const karte = k => { const E = TH_ENDE[k]; return `<div class="krside" style="--c:${E.c}"><div class="hd"><img src="${iconURL(['pa', E.ic])}" alt=""><div><div class="nm">${esc(E.n())}</div>${t.g[k] ? `<div class="kr">${t.e === k ? _t('gilt gerade') : _t('schon gesehen')}</div>` : ''}</div></div><p class="q">${esc(E.q())}</p><p class="lo">${_t('Wirkung: {w}.', { w: esc(thWirk(k)) })}</p><button class="btn" data-act="th_wahl" data-id="${k}">${_t('So soll es sein')}</button></div>`; };
  showOverlay(`<div class="head"><h2>${_t('DER THRON IST LEER')}</h2></div>
  <div class="krziel" style="box-shadow:inset 3px 0 0 ${REICHE.konzil.c}"><b>${_t('DEINE ENTSCHEIDUNG')}</b>${_t('Der Hohle König zerfällt zu Asche und Licht. Vor dir steht der Splitterthron, fünf Splitter, fast wieder ganz. Hinter dir stehen vier Kronen und halten den Atem an.')}</div>
  <div class="vrwahl">${W.map(karte).join('')}</div>
  ${zu.length ? `<p class="sub" style="margin:4px 0">${_t('Noch nicht möglich: {list}. Dafür brauchst du dort den Rang {rang} ({n} Kriegsruf).', { list: zu.map(r => esc(REICHE[r].n)).join(', '), rang: esc(KR_RAENGE[TH_RANG][1]), n: KR_RAENGE[TH_RANG][0] })}</p>` : ''}
  <p class="sub">${_t('Du kannst später noch einmal um den Thron kämpfen und anders entscheiden. Es wirkt immer nur das zuletzt gewählte Ende.')}</p>`, true);
}
ON.th_ent = () => { if (!thM().w) { sfx('deny'); return; } sfx('click'); thWahlZeigen(); };
ON.th_wahl = k => {
  const t = thM(); if (!t.w || !thWaehlbar().includes(k)) { sfx('deny'); return; }
  const erst = !t.mx; t.w = 0; t.e = k; t.g[k] = Math.min(1e6, (t.g[k] || 0) + 1); if (erst) t.mx = 1;
  stat('thEnde'); saveChar(); persist(); sfx('spec'); setState('menu');
  dialog(TH_ENDE[k].L(), () => thEndeZeigen(k, erst), thTitel(), _t('Weiter'));
};
function thEndeZeigen(k, erst) {
  setState('menu'); const E = TH_ENDE[k]; sfx('ach');
  showOverlay(`<div class="center"><h2 style="color:${E.c}">${esc(E.k()).toLocaleUpperCase(LOCALE)}</h2><div class="thbild"><img src="${iconURL(['pa', E.ic])}" alt=""></div>
  <div class="krziel krlohn" style="box-shadow:inset 3px 0 0 ${E.c}"><b>${_t('WIRKT AB JETZT')}</b>${esc(thWirk(k))}.</div>
  <p class="sub">${_t('Enden gesehen: {n}/{m}', { n: thZahl(), m: thErreichbar().length })}</p>
  ${erst ? `<div class="krziel krlohn" style="box-shadow:inset 3px 0 0 ${REICHE.konzil.c}"><b>${_t('KRIEGSJAHRE+ FREIGESCHALTET')}</b>${_t('Der Krieg geht weiter, wenn du willst, härter als zuvor. Die Stufe wählst du in der Chronik der Kronen.')}</div>` : ''}
  <div class="menu foot"><button class="btn" data-act="th_fertig">${_t('Zur Chronik')}</button></div></div>`);
}
ON.th_fertig = () => { sfx('click'); kriegChronik('map'); };
ON.th_epi = k => { if (!TH_ENDE[k] || !thM().g[k]) { sfx('deny'); return; } sfx('click'); setState('menu'); dialog(TH_ENDE[k].L(), () => kriegChronik(), thTitel(), _t('Weiter')); };

/* ---------- Zeichnen ---------- */
function thThronDraw(x, y) { const weit = !TH.on || KR.aus > 0 ? 0 : TH.ph === 3 ? (TH.schutz ? 1 : .6) : .3; thThronBild(x, y, weit, KR.aus > 0 ? 1 : .75); }
function thSplitterDraw(e) {
  const x = Math.round(e.x - CX), y = Math.round(e.y - CY), s = thKristall(e.thr, 13, 36, 0), o = Math.round(Math.sin(T * 2 + e.x) * 2), p = e.hp / e.maxHp;
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 11, 4, 0, 0, 6.283); ctx.fill(); ctx.drawImage(s, x - (s.width >> 1), y - s.height - 2 + o);
  if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(x - 6, y - s.height + 6 + o, 12, s.height - 10); }
  addLight(x, y - 18, 40, .8); ctx.fillStyle = '#000'; ctx.fillRect(x - 14, y - s.height - 11, 28, 4); ctx.fillStyle = REICHE[e.thr].c; ctx.fillRect(x - 13, y - s.height - 10, Math.max(0, Math.round(26 * p)), 2);
  if (!KR.aus) ptext(_t('SPLITTER'), x, y - s.height - 17 + Math.round(Math.sin(T * 4) * 1.5), '#ffd24a', 6);
}
// am Boden: Schattenrisse, Schein unter dem echten Schleier (Gnade), Schutz des Königs
function thGrund() {
  if (KR.aus > 0) return;
  if (TH.ph) for (const p of TH.risse) { const x = p.x - CX, y = p.y - CY, w = TH.ph === 1 ? 1 : .6, a = .5 + .2 * Math.sin(T * 3 + p.x); ctx.globalAlpha = .75; ctx.fillStyle = '#120a1e'; ctx.beginPath(); ctx.ellipse(x, y, 13 * w, 6 * w, 0, 0, 6.283); ctx.fill(); ctx.globalAlpha = a; ctx.strokeStyle = REICHE.konzil.c; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 13 * w, 6 * w, 0, 0, 6.283); ctx.stroke(); }
  const S = TH.schl; if (TH.ph === 2 && TH.split && S && !S.dead && vrWahl() === 1) { const x = S.x - CX, y = S.y - CY; ctx.globalAlpha = .4 + .2 * Math.sin(T * 6); ctx.fillStyle = '#8ee6ea'; ctx.beginPath(); ctx.ellipse(x, y, 17, 9, 0, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#dffcff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 17, 9, 0, 0, 6.283); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.lineWidth = 1;
}
function thOben() {
  const k = TH.koenig; if (!TH.schutz || !k || k.dead || KR.aus) return;
  for (const s of TH.splitter) if (!s.dead) { ctx.globalAlpha = .35 + .2 * Math.sin(T * 8); ctx.strokeStyle = REICHE[s.thr].c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x - CX, s.y - CY - 18); ctx.lineTo(k.x - CX, k.y - CY - 24); ctx.stroke(); }
  const x = k.x - CX, y = k.y - CY - 24; ctx.globalAlpha = .18; ctx.fillStyle = '#c8a8ff'; ctx.beginPath(); ctx.ellipse(x, y, 25, 33, 0, 0, 6.283); ctx.fill(); ctx.globalAlpha = .7; ctx.strokeStyle = '#e8d8ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 25, 33, 0, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1;
}
const TH_DG = { y: -1e9 + 2, draw: () => { try { thGrund(); } catch (e) { ctx.globalAlpha = 1; } } }, TH_DO = { y: 1e9 + 1, draw: () => { try { thOben(); } catch (e) { ctx.globalAlpha = 1; } } };
// Der Hohle König: Umriss in der Farbe der Krone, die er gerade trägt – so geht er im Getümmel nicht unter
function thUmriss() {
  const e = TH.koenig, s = e.strip, c = REICHE[TH.krone].c, sil = silCache(s, c), f = (e.moving || e.st === 'act' ? 4 : 0) + Math.floor(T * (e.moving || e.st === 'act' ? 10 : 6) + e.seed) % 4, sc = e.sc * depthScale(e.y), sq = e.squash || 0;
  const x = rpx(e.x - CX), y = rpx(e.y - CY); ctx.globalAlpha = .28 + .08 * Math.sin(T * 5); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 22, 11, 0, 0, 6.283); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, e.lean || 0, 1, 0, 0); ctx.scale(e.turn * sc * (1 + sq), sc * (1 - sq)); ctx.globalAlpha = .85;
  for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(sil, f * s.w, 0, s.w, s.h, -s.w / 2 + ox, -s.h + oy, s.w, s.h);
  ctx.restore(); ctx.globalAlpha = 1;
}
const TH_DU = { y: 0, draw: () => { try { thUmriss(); } catch (e) { ctx.globalAlpha = 1; } } };
HOOK.draw.push(list => { if (thAn()) { list.push(TH_DG); list.push(TH_DO); const k = TH.koenig; if (k && !k.dead && k.strip) { TH_DU.y = k.y - .01; list.push(TH_DU); } } });
HOOK.drawEnemy.push(e => {
  if (e.st === 'spawn' || e.dead || !TH.on) return;
  if (e.bild) { const x = Math.round(e.x - CX), y = Math.round(e.y - CY) - Math.round(30 * e.sc); ctx.font = '8px "VT323", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = '#000'; ctx.fillText(e.name, x + 1, y - 3); ctx.fillStyle = REICHE.konzil.c; ctx.fillText(e.name, x, y - 4); }   // gleiches Schild wie der echte (js/verrat.js)
  else if (e === TH.koenig) {
    const m = e.strip && e.strip.meta && e.strip.meta[0], hk = (m ? m.feet - m.top : 22) * e.sc * depthScale(e.y), x = rpx(e.x - CX), y = rpx(e.y - CY), c = REICHE[TH.krone].c;
    thKroneBild(x, y - hk + 3, c, 2); addLight(x, y - hk * .6, 44, .8);
    ctx.fillStyle = c; ctx.globalAlpha = .7 + .3 * Math.sin(T * 7); ctx.fillRect(Math.round(x + e.turn * 1 - 3), Math.round(y - hk * .66), 2, 2); ctx.fillRect(Math.round(x + e.turn * 1 + 2), Math.round(y - hk * .66), 2, 2); ctx.globalAlpha = 1;
  }
});

/* ---------- Chronik der Kronen: Akt 4, Enden, Kriegsjahre+ ---------- */
function thChronikHTML() {
  const M = krM(), t = thM(), K = REICHE.konzil, n = KR_AKT4.filter((x, i) => thOffen(i)).length, a3 = bnAkt3Offen(KR_AKT3.length - 1), nx = KR_AKT4.find(x => M.sg < x.ab);
  const bt = KR_AKT4.map((x, i) => thOffen(i) ? `<button class="btn ${M.ch['a4_' + i] ? 'alt ' : ''}sm" data-act="th_akt" data-id="${i}">${i + 1}. ${esc(x.t())}</button>` : '').join('');
  const st = !a3 ? (vrWahl() ? _t('Akt 4 beginnt nach Akt 3. Kapitel nach {a} und {b} Kriegssiegen.', { a: KR_AKT4[0].ab, b: KR_AKT4[1].ab }) : _t('Akt 4 beginnt erst, wenn du in Akt 2 entschieden hast und Akt 3 vollständig ist. Kapitel nach {a} und {b} Kriegssiegen.', { a: KR_AKT4[0].ab, b: KR_AKT4[1].ab }))
    : nx ? _t('Nächstes Kapitel nach {n} Kriegssiegen (du hast {s}).', { n: nx.ab, s: M.sg }) : t.w ? _t('Der Hohle König ist gefallen. Der Thron wartet auf deine Entscheidung.') : t.sg ? _t('Splitter wachsen nach: Jedes Kriegsjahr steht der Thron von Neuem im Nebel. Kämpf noch einmal und entscheide anders – oder genauso.') : _t('Die letzte Schlacht der Chronik: Schattenheer, Schleier, Hohler König. Rechne mit drei Phasen am Stück. Verlierst du, kannst du sie sofort wiederholen.');
  const los = thOffen(1) ? `<div class="krks">${t.w ? `<button class="btn" data-act="th_ent">${_t('Über den Thron entscheiden')}</button>` : ''}<button class="btn${t.w ? ' alt' : ''}" data-act="th_los">${t.sg ? _t('Noch einmal um den Thron kämpfen') : _t('Zur Schlacht um den Splitterthron')}</button></div>${t.sg + t.nl ? `<div class="st" style="margin-top:4px">${_t('Am Thron: {s} Siege, {l} Niederlagen', { s: t.sg, l: t.nl })}</div>` : ''}` : '';
  let h = `<h3>${_t('AKT 4 · DER SPLITTERTHRON')}</h3><div class="row krakt4" style="cursor:default;align-items:start"><div class="ic"><img src="${iconURL(['pa', 'th_thron'])}" alt=""></div><div><div class="nm" style="color:${K.c}">${_t('Akt 4 · Der Splitterthron')} <small>${n}/${KR_AKT4.length}</small></div><div class="st">${st}</div>${bt ? `<div class="krks">${bt}</div>` : ''}${los}</div></div>`;
  if (!thOffen(1) && !t.mx) return h;
  const E = thErreichbar();
  h += `<h3>${_t('ENDEN GESEHEN')} <small>${thZahl()}/${E.length}</small></h3><p class="sub" style="margin:2px 0">${t.e ? _t('Jetzt gilt „{ende}“: {w}.', { ende: esc(TH_ENDE[t.e].k()), w: esc(thWirk(t.e)) }) : _t('Noch kein Ende gewählt.')} ${_t('Ein Ende hängt davon ab, wie du in Akt 2 über die Maske entschieden hast.')}</p>
  <div class="thend">${E.map(k => { const X = TH_ENDE[k], ja = t.g[k] > 0; return `<div class="t${ja ? '' : ' aus'}" style="--c:${X.c}"><img src="${iconURL(['pa', X.ic])}" alt=""><div><b>${ja ? esc(X.k()).toLocaleUpperCase(LOCALE) : '? ? ?'}</b>${ja ? (t.e === k ? _t('gilt gerade') : _t('schon gesehen')) : _t('noch nicht gesehen')}</div>${ja ? `<button class="btn alt sm" data-act="th_epi" data-id="${k}">${_t('Lesen')}</button>` : ''}</div>`; }).join('')}</div>`;
  if (!t.mx) return h + `<h3>${_t('KRIEGSJAHRE+')}</h3><p class="sub" style="margin:2px 0">${_t('Öffnet sich nach dem ersten Ende: stärkere Feinde, mehr Lohn – wenn du willst.')}</p>`;
  let k = ''; for (let i = 0; i <= TH_MAX; i++) k += `<button class="btn alt${i === t.st ? ' sel' : ''}" data-act="th_st" data-id="${i}"${i > t.mx ? ' disabled' : ''} aria-label="${_t('Kriegsjahre+ Stufe {n}', { n: i })}" aria-pressed="${i === t.st}">${i}</button>`;
  return h + `<h3>${_t('KRIEGSJAHRE+')} <small>${_t('Stufe {n}', { n: t.st })}</small></h3><div class="krziel" style="box-shadow:inset 3px 0 0 ${K.c}"><b>${_t('GILT IN JEDER KRIEGSSCHLACHT')}</b>${_t('Stufe {n}: {t}.', { n: t.st, t: thStufeTxt(t.st).replace(/\.$/, '') })}<div class="thst">${k}</div>${t.mx < TH_MAX ? _t('Ein Sieg am Splitterthron auf Stufe {n} öffnet Stufe {m}.', { n: t.mx, m: t.mx + 1 }) : _t('Alle Stufen sind offen.')}</div>`;
}
// Kriegskarte: die Nebel-Provinzen in der Mitte (js/kriegskarte.js)
function thKarteHTML() { return thOffen(0) ? `<div class="st" style="margin-top:4px">${thM().sg ? _t('Hier steht der Splitterthron. Der Hohle König ist gefallen, doch der Nebel ist geblieben.') : _t('Hier steht der Splitterthron – und er ist nicht leer.')}</div>${thOffen(1) ? `<div class="krks"><button class="btn" data-act="kr_chronik" data-id="map">${_t('Zur Chronik der Kronen')}</button></div>` : ''}` : ''; }

/* ---------- Handbuch ---------- */
function hbThron() {
  HB.chap = 'krieg';
  E('krieg:thron', _t('Der Splitterthron: Finale, Enden, Kriegsjahre+'), { ic: ['pa', 'th_thron'], kw: 'splitterthron thron finale ende enden epilog hohler könig hohle krone schleier trugbild schattenheer thronsplitter kriegsjahre plus stufe schwierigkeit akt 4 chronik bund maske', see: ['krieg:verrat', 'krieg:banner', 'krieg:raenge', 'krieg:beschuss'], go: ['krchronik'],
    s: _t('Die letzte Schlacht der Chronik, mehrere Enden – und danach Kriegsjahre+.'),
    b: () => hUl([_t('Akt 4 öffnet sich nach {a} Kriegssiegen, wenn Akt 2 entschieden und Akt 3 vollständig ist. Nach {b} Kriegssiegen startest du die Schlacht um den Splitterthron in der Chronik der Kronen.', { a: KR_AKT4[0].ab, b: KR_AKT4[1].ab }), _t('Du kämpfst unter deinem eigenen Banner, mit Soldaten aller vier Reiche. Den Kriegsruf bekommt das Reich, bei dem du am meisten davon hast.')])
      + hH(_t('DREI PHASEN')) + hUl([_t('SCHATTENHEER: {n} Schatten müssen fallen. Es zählt jeder, auch wenn deine Soldaten ihn besiegen.', { n: TH_HEER }), _t('DER SCHLEIER teilt sich zweimal in drei Gestalten. Trugbilder fallen nach wenigen Treffern. Hast du die Maske begnadigt, zeigt sie dir den echten. Hast du sie ausgeliefert, schickt jedes Reich seinen besten Kämpfer.'), _t('DER HOHLE KÖNIG trägt reihum die vier Kronen. Sonne: drei Steine nacheinander – bleib in Bewegung. Eisen: ein Fächer aus Bolzen – stell dich in die Lücke. Dornen: eine Reihe Pfeilhagel – weich zur Seite aus. Asche: Meteore um dich herum – lauf weg. Stehst du nah bei ihm, legt er einen Ring um sich.'), _t('Bei halbem Leben schützt ihn der Thron. Zerschlag die beiden Thronsplitter am Rand, dann wankt er ein paar Sekunden.')])
      + hH(_t('DIE ENDEN')) + hP(_t('Nach dem Sieg entscheidest du über den Thron. Du kannst die Schlacht so oft schlagen, wie du willst, und anders entscheiden – es wirkt immer nur das zuletzt gewählte Ende. Einem Reich geben kannst du ihn ab dem Rang {rang}, deinem besten Reich immer.', { rang: esc(KR_RAENGE[TH_RANG][1]) }))
      + hRows(thErreichbar().map(k => ({ ic: ['pa', TH_ENDE[k].ic], t: esc(TH_ENDE[k].n()), d: esc(thWirk(k)) })))
      + hH(_t('KRIEGSJAHRE+')) + hUl([_t('Nach dem ersten Ende wählst du in der Chronik eine Stufe von 0 bis {n}. Sie gilt in jeder Kriegsschlacht, auch im Feldzug und in der Belagerung. Auf Stufe 0 bleibt alles wie bisher.', { n: TH_MAX }), _t('Je Stufe: Feinde +{l} % Leben und +{s} % Schaden, jeder Sieg +{g} % Gold und Kriegsruf und eine Marke mehr je zwei Stufen.', { l: Math.round(TH_LP * 100), s: Math.round(TH_AT * 100), g: Math.round(TH_LOHN * 100) }), _t('Ein Sieg am Splitterthron auf der höchsten offenen Stufe öffnet die nächste.')]) });
}
if (typeof HB_BUILD !== 'undefined') HB_BUILD.push(['krieg6', hbThron]);
