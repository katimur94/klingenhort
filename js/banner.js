'use strict';
/* =========================================================
   KLINGENHORT – Krieg der Kronen, Kapitel 6 „Dein Banner“ (7.2). Bauplan: docs/KRIEG-DER-KRONEN.md
   Hängt sich über HOOK/ON (js/core.js) an js/krieg.js (kleine Haken dort: krFix → bnFix, krWahl → bnWahlHTML, krEnd → bnEnd,
   krResult → bnResHTML, kriegChronik → bnChronikHTML).
   - Eigenes Banner: zwei Farben aus BN_FARBEN (a = Grund, b = Zeichen und Saum, nie gleich) und ein Wappenzeichen aus BN_ZEICHEN (7×7 Pixel).
     Gestalten in der Chronik der Kronen („Banner gestalten“) und in der Seitenwahl vor der Schlacht; Vorschau dort.
     In jeder Kriegsschlacht trägt der Held sein Banner an einer Stange auf dem Rücken (bnHeldFahne); die Söldner tragen ein kleines
     Fähnchen in den Bannerfarben über dem Wimpel ihres Reichs. Symbol: iconURL(['pa', bnKey(bn)]) mit bnKey = 'bn_<a>_<b>_<z>'.
   - Söldnertrupp: bis BN_MAX (2) Kämpfer gegen Gold anwerben (Chronik oder Seitenwahl). Art: klinge (Nahkampf) oder schuetze (Fernkampf);
     welche Einheit es wird, bestimmt die Seite, für die du kämpfst (bnTyp: stärkster Nahkämpfer bzw. erster Schütze/Magier des Reichs).
     Preis je Kämpfer bnPreis() = BN_PREIS × Grund-Siegeslohn der Stufe ((12 + Stufe × 9) × 2,2, wie in krEnd) – also knapp ein Drittel
     des Goldes, das ein Sieg ohne Boni bringt. Der Trupp kämpft in der NÄCHSTEN Kriegsschlacht (auch Feldzug und Belagerung) als
     Verbündete deiner Seite (krAlly, KR_CAP gilt), mit BN_HP × Leben und BN_ATK × Schaden, und hält sich in deiner Nähe, wenn er kein Ziel hat.
     Bezahlt ist er, wenn die Schlacht endet (Sieg oder Niederlage, bnEnd); stirbst du und wiederholst den Raum, kommt er wieder mit.
     Entlassen vor der Schlacht gibt das Gold ganz zurück. Der Begleiter (Haustier) bleibt wie gehabt.
   - Trophäen (Kriegsbeute): Sieg in „Hauptmann besiegen“, „Bannerträger schützen“ (dein Träger nimmt das Feldzeichen des Feindes) oder
     einer Belagerung (Feldherr) → das Banner des feindlichen Reichs. Den Schleier (Hauptmann des Schattenkonzils, Hinterhalt ab Akt 2
     Kapitel 3) selbst besiegen → Banner der Hohlen Krone. Je Reich eine Trophäe, wie oft erobert wird gezählt (krM().tp[reich]).
     Bonus: +BN_TP (3 %) Kriegsruf je Reich mit Trophäe auf jeden Sieg, höchstens BN_TP_MAX (15 % = alle fünf). Liste in der Chronik.
     Eine Trophäenhalle im Versteck gibt es noch nicht (kommt mit 8.0).
   - Chronik Akt 3 „Dein Banner“ (KR_AKT3): drei Kapitel nach Kriegssiegen gesamt (krM().sg ≥ 20 / 24 / 28), erst nach der Entscheidung
     in Akt 2 (krM().ch.a2_wahl): Gnade und Urteil erzählen anders. Erwähnt Banner (Farben, Zeichen), Trupp und Trophäen. Kein Finale.
   Spielstand (krFix → bnFix): SAVE.meta.krieg.bn = { a, b, z } (Indizes), .tr = { h: ['klinge' | 'schuetze', …] (angeworben, höchstens 2),
     g: bezahltes Gold (für die Rückgabe) }, .tp = { Reich: Anzahl eroberter Banner }, .ch.a3_<i> = 1 (Kapitel gelesen). Alte Stände: Standard.
   Schnittstelle: BN_FARBEN, BN_ZEICHEN, BN_TRUPP, KR_AKT3, BN (laufende Schlacht: list, tz), bnFix(o, d), bnM(), bnKey(bn), bnText(bn),
     bnPreis(), bnTyp(seite, art), bnWerben(art), bnEntlassen(), bnTrophae(reich), bnTpZahl(), bnBonus(), bnEnd(sieg), bnResHTML(lohn),
     bnChronikHTML(), bnWahlHTML(), bnEditor(von), bnAkt3Offen(i)
   ========================================================= */

const BN_MAX = 2, BN_PREIS = .3, BN_HP = 2.5, BN_ATK = 1.3;   // Söldner je Schlacht · Preis (Anteil am Grund-Siegeslohn) · Leben × · Schaden ×
const BN_TP = .03, BN_TP_MAX = .15;                          // Kriegsruf-Bonus je Trophäe · höchstens
const BN_FARBEN = [
  { c: '#c8302a', dk: '#7a1a18', n: () => _t('Rot') }, { c: '#ffd24a', dk: '#a0701a', n: () => _t('Gold') }, { c: '#f4efe0', dk: '#a89a7a', n: () => _t('Weiß') },
  { c: '#2a2430', dk: '#141018', n: () => _t('Schwarz') }, { c: '#3a6ad8', dk: '#1e3a7a', n: () => _t('Blau') }, { c: '#4aa04a', dk: '#24582a', n: () => _t('Grün') },
  { c: '#8a4ad8', dk: '#4a2478', n: () => _t('Violett') }, { c: '#e8823a', dk: '#8a4218', n: () => _t('Orange') }, { c: '#3ac8c0', dk: '#1a6a66', n: () => _t('Türkis') },
  { c: '#8a6038', dk: '#4a321c', n: () => _t('Braun') }
];
// Wappenzeichen: 7×7 Pixel ('#' = Zeichenfarbe)
const BN_ZEICHEN = [
  { n: () => _t('Schwert'), p: ['...#...', '...#...', '...#...', '...#...', '.#####.', '...#...', '..###..'] },
  { n: () => _t('Krone'), p: ['.......', '#..#..#', '#.###.#', '#######', '#######', '.#####.', '.......'] },
  { n: () => _t('Turm'), p: ['#.#.#.#', '#######', '.#####.', '.##.##.', '.#####.', '.#####.', '#######'] },
  { n: () => _t('Stern'), p: ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'] },
  { n: () => _t('Mond'), p: ['..####.', '.###...', '###....', '###....', '###....', '.###...', '..####.'] },
  { n: () => _t('Schädel'), p: ['.#####.', '#######', '#..#..#', '#######', '.#####.', '.#.#.#.', '.......'] },
  { n: () => _t('Flamme'), p: ['...#...', '..##...', '..###..', '.####.#', '.######', '###.###', '.#####.'] },
  { n: () => _t('Baum'), p: ['.#####.', '#######', '#######', '.#####.', '...#...', '...#...', '.#####.'] }
];
const BN_TRUPP = {
  klinge: { n: () => _t('Schwertkämpfer'), d: () => _t('Nahkampf – hält dir die Feinde vom Leib'), rollen: ['nah'] },
  schuetze: { n: () => _t('Fernkämpfer'), d: () => _t('Fernkampf – schießt über die Linie'), rollen: ['fern', 'magier'] }
};
const BN_TP_ZIELE = ['hauptmann', 'banner', 'belagerung'];   // Siege, die das Banner des Feindes bringen
document.head.insertAdjacentHTML('beforeend', `<style>
.bnrow{grid-template-columns:72px minmax(0,1fr)}.bnrow .ic{width:72px;height:auto}.bnrow .ic img,.bnvor img{image-rendering:pixelated}
.bnvor{display:flex;gap:12px;align-items:center;justify-content:center;margin:6px 0}.bnvor img{width:78px;height:96px}
.bnsw{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}
.bnsw .btn{width:46px;min-width:46px;height:46px;min-height:46px;padding:0;display:inline-grid;place-items:center}
.bnsw .btn.sel{box-shadow:0 0 0 3px var(--gold),inset 0 0 0 2px #000}
.bnsw .btn i{display:block;width:30px;height:30px;box-shadow:inset 0 0 0 2px rgba(0,0,0,.45)}
.bnsw .btn img{width:32px;height:32px;image-rendering:pixelated}
.bntp{display:grid;gap:6px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));margin:6px 0}
.bntp .t{display:flex;gap:8px;align-items:center;background:var(--stone-lo);padding:6px 8px;box-shadow:inset 3px 0 0 var(--c);font-size:16px;line-height:1.1;min-width:0}
.bntp .t img{width:32px;height:32px;image-rendering:pixelated;flex:none}.bntp .t.aus img{filter:grayscale(1);opacity:.35}.bntp .t.aus{color:var(--parch-dim)}
.bntp .t b{display:block;font-family:var(--f-display);font-weight:400;font-size:7px;color:var(--c);line-height:1.5}
.krakt3{grid-template-columns:44px minmax(0,1fr)}
</style>`);

/* ---------- Spielstand ---------- */
const bnIdx = (v, n, d) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < n ? v : d);
// Aus krFix (js/krieg.js): o = neuer, geprüfter Stand, d = gelesener Stand (darf fehlen oder kaputt sein)
function bnFix(o, d) {
  const src = d && typeof d === 'object' ? d : {}, b = src.bn && typeof src.bn === 'object' ? src.bn : {}, NF = BN_FARBEN.length;
  const a = bnIdx(b.a, NF, 0); let bb = bnIdx(b.b, NF, 1); if (bb === a) bb = (a + 1) % NF;
  const tr = src.tr && typeof src.tr === 'object' ? src.tr : {}, tp = src.tp && typeof src.tp === 'object' ? src.tp : {};
  o.bn = { a, b: bb, z: bnIdx(b.z, BN_ZEICHEN.length, 0) };
  const h = Array.isArray(tr.h) ? tr.h.filter(k => typeof k === 'string' && BN_TRUPP[k]).slice(0, BN_MAX) : [];
  o.tr = { h, g: h.length ? clamp(Math.floor(+tr.g) || 0, 0, 1e9) : 0 };
  const T = {}; for (const r of REICH_ORDER) T[r] = clamp(Math.floor(+tp[r]) || 0, 0, 1e6); o.tp = T;
  return o;
}
function bnM() { const M = krM(); if (!M.bn || !M.tr || !M.tp) bnFix(M, M); return M; }
const bnKey = bn => 'bn_' + bn.a + '_' + bn.b + '_' + bn.z;
// Schriftfarbe auf dunklem Grund: die hellere der beiden Bannerfarben
function bnHell(bn) { bn = bn || bnM().bn; const L = h => { const [r, g, b] = hexRgb(h); return r * .3 + g * .59 + b * .11; }, A = BN_FARBEN[bn.a].c, B = BN_FARBEN[bn.b].c; return L(A) >= L(B) ? A : B; }
function bnText(bn) { bn = bn || bnM().bn; return _t('{a} und {b}, darauf {z}', { a: BN_FARBEN[bn.a].n(), b: BN_FARBEN[bn.b].n(), z: BN_ZEICHEN[bn.z].n() }); }

/* ---------- Bilder: Tuch 11 × 14 (Saum oben und unten, Zeichen in der Mitte, Schwalbenschwanz) ---------- */
function bnTuch(bn, set) {
  const A = BN_FARBEN[bn.a], B = BN_FARBEN[bn.b], Z = BN_ZEICHEN[bn.z].p;
  for (let y = 0; y < 14; y++) for (let x = 0; x < 11; x++) {
    if (y === 12 && x > 3 && x < 7) continue; if (y === 13 && x > 2 && x < 8) continue;
    const saum = y < 2 || y === 11, zx = x - 2, zy = y - 3, zei = zx >= 0 && zx < 7 && zy >= 0 && zy < 7 && Z[zy][zx] === '#';
    const F = saum || zei ? B : A; set(x, y, x === 10 || (y >= 12 && (x === 3 || x === 7)) ? F.dk : F.c);
  }
}
// Vorschau fürs Menü: Stange und Tuch, s-fach vergrößert
const BN_BILD = {};
function bnBildURL(bn, s) {
  s = s || 6; const k = bnKey(bn) + ':' + s; if (BN_BILD[k]) return BN_BILD[k];
  const c = mk(13 * s, 16 * s, g => {
    g.fillStyle = '#2a2028'; g.fillRect(0, 0, 2 * s, 16 * s); g.fillStyle = WOOD[1]; g.fillRect(0, s, s, 15 * s); g.fillStyle = '#ffe08a'; g.fillRect(0, 0, 2 * s, s);
    bnTuch(bn, (x, y, col) => { g.fillStyle = col; g.fillRect((2 + x) * s, (1 + y) * s, s, s); });
  });
  return BN_BILD[k] = c.toDataURL();
}
HOOK.artIcon.push((name, b) => {
  let m = /^bn_(\d+)_(\d+)_(\d+)$/.exec(name);
  if (m) {   // dein Banner: Stange links, Tuch rechts
    const bn = { a: bnIdx(+m[1], BN_FARBEN.length, 0), b: bnIdx(+m[2], BN_FARBEN.length, 1), z: bnIdx(+m[3], BN_ZEICHEN.length, 0) };
    b.rect(2, 0, 1, 16, WOOD[1]); b.rect(1, 0, 3, 1, '#ffe08a'); bnTuch(bn, (x, y, c) => b.set(4 + x, 1 + y, c)); return;
  }
  m = /^bn_tp_([a-z]+)$/.exec(name);
  if (m && REICHE[m[1]]) {   // erobertes Banner eines Reichs: schräge Stange, Tuch in den Reichsfarben
    const R = REICHE[m[1]]; b.line(2, 15, 6, 1, WOOD[1]); b.set(6, 0, '#ffe08a');
    for (let x = 0; x < 8; x++) for (let y = 0; y < 10; y++) { if (y === 9 && x > 2 && x < 6) continue; b.set(6 + x, 2 + y + (x > 4 ? 1 : 0), y < 2 ? R.c : y === 8 ? R.dk : x === 7 ? R.dk : R.c2); }
    b.rect(8, 6, 4, 2, R.c); b.set(9, 5, R.c); b.set(10, 5, R.c);
  }
});

/* ---------- Söldnertrupp: anwerben, entlassen ---------- */
function bnPreis() { const st = P ? Math.max(1, stageNum()) : 1; return Math.max(10, Math.round((12 + st * 9) * 2.2 * BN_PREIS)); }
// Einheit des Reichs für die Söldner-Art: Klinge = stärkster Nahkämpfer, Schütze = erster Schütze oder Magier
function bnTyp(side, k) {
  const S = REICHE[side], T = BN_TRUPP[k]; if (!S || !T) return null;
  const L = S.einh.filter((t, i, a) => a.indexOf(t) === i && EN[t] && EN[t].kr && T.rollen.includes(EN[t].kr[1]));
  if (k === 'klinge') L.sort((x, y) => EN[y].atk - EN[x].atk);
  return L[0] || null;
}
function bnWerben(k) {
  const M = bnM(), pr = bnPreis(); if (!P || !BN_TRUPP[k] || M.tr.h.length >= BN_MAX || P.gold < pr) return false;
  P.gold -= pr; M.tr.h.push(k); M.tr.g += pr; stat('bnSoeldner'); return true;
}
function bnEntlassen() { const M = bnM(); if (!M.tr.h.length) return 0; const g = M.tr.g; if (P) P.gold += g; M.tr.h = []; M.tr.g = 0; return g; }
const bnZurueck = von => { if (von === 'wahl') krWahl(KR.row); else kriegChronik(); };
ON.bn_werben = id => {
  const [k, von] = String(id).split(':'); if (!bnWerben(k)) { sfx('deny'); return; }
  sfx('buy'); toast(_t('Angeworben: {art} – kämpft in deiner nächsten Kriegsschlacht.', { art: BN_TRUPP[k].n() }), bnHell()); saveChar(); persist(); bnZurueck(von);
};
ON.bn_entl = id => { const g = bnEntlassen(); if (!g) { sfx('deny'); return; } sfx('coin'); toast(_t('Trupp entlassen: +{n} Gold zurück', { n: fmt(g) }), '#ffd24a'); saveChar(); persist(); bnZurueck(id); };
function bnTruppHTML(von) {
  const M = bnM(), pr = bnPreis(), h = M.tr.h, voll = h.length >= BN_MAX;
  const st = h.length ? _t('Dein Trupp: {list} – kämpft in deiner nächsten Kriegsschlacht.', { list: h.map(k => esc(BN_TRUPP[k].n())).join(', ') }) : _t('Noch niemand angeworben. Höchstens {n} Söldner je Schlacht.', { n: BN_MAX });
  const bt = Object.keys(BN_TRUPP).map(k => `<button class="btn alt sm" data-act="bn_werben" data-id="${k}:${von}"${voll || !P || P.gold < pr ? ' disabled' : ''}>${_t('{art} anwerben · {n} Gold', { art: esc(BN_TRUPP[k].n()), n: fmt(pr) })}</button>`).join('')
    + (h.length ? `<button class="btn alt sm" data-act="bn_entl" data-id="${von}">${_t('Entlassen (+{n} Gold)', { n: fmt(M.tr.g) })}</button>` : '');
  return `<div class="st">${st}</div><div class="st" style="color:var(--parch-dim)">${Object.keys(BN_TRUPP).map(k => esc(BN_TRUPP[k].n()) + ': ' + esc(BN_TRUPP[k].d())).join(' · ')}</div><div class="krks">${bt}</div>`;
}

/* ---------- Banner gestalten ---------- */
const BNE = { von: 'chr' };
function bnEditor(von) {
  if (von) BNE.von = von; setState('menu'); const bn = bnM().bn;
  const farbe = (k, sel) => BN_FARBEN.map((F, i) => `<button class="btn alt${i === sel ? ' sel' : ''}" data-act="bn_set" data-id="${k}:${i}" title="${esc(F.n())}" aria-label="${esc(F.n())}"><i style="background:${F.c}"></i></button>`).join('');
  const zei = BN_ZEICHEN.map((Z, i) => `<button class="btn alt${i === bn.z ? ' sel' : ''}" data-act="bn_set" data-id="z:${i}" title="${esc(Z.n())}" aria-label="${esc(Z.n())}"><img src="${iconURL(['pa', bnKey({ a: bn.a, b: bn.b, z: i })])}" alt=""></button>`).join('');
  showOverlay(`<div class="head"><h2>${_t('DEIN BANNER')}</h2><div class="hbtns"><button class="btn alt sm" data-act="bn_zu">${_t('Fertig')}</button></div></div>
  <div class="bnvor"><img src="${bnBildURL(bn, 6)}" alt=""><div class="krziel" style="box-shadow:inset 3px 0 0 ${bnHell(bn)}"><b>${_t('SÖLDNER OHNE KRONE')}</b>${esc(bnText(bn))}.<br>${_t('Du trägst es in jeder Kriegsschlacht, dein Trupp kämpft darunter.')}</div></div>
  <h3>${_t('GRUNDFARBE')}</h3><div class="bnsw">${farbe('a', bn.a)}</div>
  <h3>${_t('ZEICHEN UND SAUM')}</h3><div class="bnsw">${farbe('b', bn.b)}</div>
  <h3>${_t('WAPPENZEICHEN')}</h3><div class="bnsw">${zei}</div>`, true);
}
ON.bn_edit = id => { sfx('click'); bnEditor(id || 'chr'); };
ON.bn_zu = () => { sfx('click'); bnZurueck(BNE.von); };
ON.bn_set = id => {
  const [k, s] = String(id).split(':'), i = +s, bn = bnM().bn;
  if (k === 'z') { if (!BN_ZEICHEN[i]) return; bn.z = i; }
  else if (k === 'a' || k === 'b') { if (!BN_FARBEN[i]) return; const o = k === 'a' ? 'b' : 'a'; if (bn[o] === i) bn[o] = bn[k]; bn[k] = i; }   // gleiche Farbe: die beiden tauschen
  else return;
  persist(); sfx('click'); bnEditor();
};

/* ---------- Trophäen ---------- */
function bnTrophae(r) { const M = bnM(); if (!REICHE[r]) return false; const neu = !M.tp[r]; M.tp[r] = Math.min(1e6, (M.tp[r] || 0) + 1); stat('bnTrophae'); return neu; }
function bnTpZahl() { const T = bnM().tp; return REICH_ORDER.filter(r => T[r] > 0).length; }
function bnBonus() { return Math.min(BN_TP_MAX, BN_TP * bnTpZahl()); }
function bnTpFahne(r) { if (!KR.on) return; const p = { x: clamp(P.x + (P.turn >= 0 ? -12 : 12), BD.x0 + 8, BD.x1 - 8), y: P.y + 2 }; KR.fahnen.push({ x: p.x, y: p.y, r, ph: 1.5 }); }

/* ---------- Laufende Schlacht ---------- */
const BN = { list: [], tz: 0, on: 0 };
HOOK.room.push(type => {
  BN.list = []; BN.tz = 0; BN.on = 0;
  if (type !== 'krieg' || !KR.on || (G.extra && G.extra.krProbe)) return;
  try {
    BN.on = 1; const M = bnM(), h = M.tr.h; if (!h.length) return;
    const fest = [];
    for (let i = 0; i < h.length; i++) {
      const t = bnTyp(KR.side, h[i]), p = krPos(.12, .5 + (i ? .09 : -.09)), u = t ? krAlly(t, p.x, p.y) : null; if (!u) continue;
      u.bnS = h[i]; u.hp = u.maxHp = Math.round(u.maxHp * BN_HP); u.atk *= BN_ATK; u.kr.hold = .2;
      u.di = { y: 0, draw: () => { krDrawUnit(u); bnSoeldnerZeichen(u); } }; BN.list.push(u); fest.push(h[i]);
    }
    if (fest.length < h.length) { const back = Math.round(M.tr.g * (h.length - fest.length) / h.length); P.gold += back; M.tr.g -= back; M.tr.h = fest; }   // kein Platz (Obergrenze): Gold zurück
  } catch (e) { console.error('Banner (Aufbau):', e); BN.list = []; }
});
// quer über das Feld (0 … 1), passend zu krPos
function bnV(x, y) { const g = KR.geo; return ((g.hz ? y : x) - g.b0) / (g.b1 - g.b0); }
HOOK.update.push(() => {
  try {
    if (!KR.on || !BN.list.length || !G || G.type !== 'krieg' || KR.aus) return;
    // ohne Ziel bleibt der Trupp beim Helden (je einer links und rechts)
    BN.list.forEach((u, i) => { if (u.dead || u.kr.flucht || u.kr.tg) return; u.kr.hold = clamp(krU(P.x, P.y) - .05, .02, .95); u.kr.slot = clamp(bnV(P.x, P.y) + (i ? .08 : -.08), .05, .95); });
  } catch (e) { BN.list = []; }
});
// Den Schleier selbst besiegen → Banner der Hohlen Krone
HOOK.kill.push(e => {
  try {
    if (!KR.on || KR.aus || !e || e.def !== EN[REICHE.konzil.hpt] || BN.tz) return;
    BN.tz = 1; const neu = bnTrophae('konzil'); bnTpFahne('konzil'); sfx('ach');
    toast(neu ? _t('Trophäe erobert: das Banner der Hohlen Krone!') : _t('Das Banner der Hohlen Krone – schon wieder deins.'), REICHE.konzil.c);
  } catch (err) { }
});
// Aus krEnd: Trupp ist bezahlt, Trophäe, Bonus, neues Kapitel von Akt 3 → Angaben fürs Ergebnis
function bnEnd(win) {
  const M = bnM(), L = KR.lohn || {}, o = { tr: BN.list.length, tf: BN.list.filter(u => u.dead || u.hp <= 0).length, tp: '', neu: 0, n: 0, tz: BN.tz, ruf: 0, bonus: 0, a3: -1 };
  if (BN.on && M.tr.h.length) { M.tr.h = []; M.tr.g = 0; }
  if (!win) return o.tr || o.tz ? o : null;
  if (BN_TP_ZIELE.includes(KR.ziel) && REICHE[KR.foe]) {
    o.tp = KR.foe; o.neu = bnTrophae(KR.foe) ? 1 : 0; o.n = M.tp[KR.foe]; bnTpFahne(KR.foe);
    toast(o.neu ? _t('Trophäe erobert: das Banner von {reich}!', { reich: REICHE[KR.foe].n }) : _t('Banner von {reich} erobert ({n}×)', { reich: REICHE[KR.foe].n, n: o.n }), REICHE[KR.foe].c);
  }
  o.bonus = bnBonus();
  if (o.bonus > 0 && L.ruf > 0) { o.ruf = Math.round(L.ruf * o.bonus); if (o.ruf) { krGain(KR.side, o.ruf, 0); L.ruf += o.ruf; } }
  if (vrWahl()) o.a3 = KR_AKT3.findIndex(c => c.ab === M.sg);
  return o;
}
function bnResHTML(V) {
  const c = bnHell(); let h = '';
  if (V.tp) { const R = REICHE[V.tp]; h += `<div class="krziel krlohn" style="box-shadow:inset 3px 0 0 ${R.c};display:flex;gap:10px;align-items:center"><img src="${iconURL(['pa', 'bn_tp_' + V.tp])}" alt="" style="width:40px;height:40px;image-rendering:pixelated;flex:none"><div><b>${_t('TROPHÄE')}</b>${V.neu ? _t('Das Banner von {reich} gehört jetzt dir – deine erste Trophäe dieses Reichs.', { reich: esc(R.n) }) : _t('Wieder das Banner von {reich} – schon {n}× erobert.', { reich: esc(R.n), n: V.n })}</div></div>`; }
  if (V.tz) h += `<div class="krziel krlohn" style="box-shadow:inset 3px 0 0 ${REICHE.konzil.c}"><b>${_t('TROPHÄE')}</b>${_t('Du hast den Schleier besiegt und das Banner der Hohlen Krone genommen.')}</div>`;
  if (V.ruf) h += `<p class="sub krlohn" style="margin:4px auto">${_t('Trophäen-Bonus: +{n} Kriegsruf (+{p} %)', { n: V.ruf, p: Math.round(V.bonus * 100) })}</p>`;
  if (V.tr) h += `<p class="sub krlohn" style="margin:4px auto;color:${c}">${V.tf ? _t('Dein Söldnertrupp: {n} haben gekämpft, {f} sind gefallen.', { n: V.tr, f: V.tf }) : _t('Dein Söldnertrupp: alle {n} haben überlebt.', { n: V.tr })} ${_t('Wirb vor der nächsten Schlacht neu an.')}</p>`;
  const C = V.a3 >= 0 ? KR_AKT3[V.a3] : null;
  if (C) h += `<div class="krziel krlohn" style="box-shadow:inset 3px 0 0 ${c}"><b>${_t('NEUES KAPITEL IN DER CHRONIK')}</b>${_t('Akt 3 · Dein Banner')}: ${esc(C.t())}<div class="krks"><button class="btn" data-act="bn_akt" data-id="${V.a3}:res">${_t('Jetzt lesen')}</button></div></div>`;
  return h;
}

/* ---------- Zeichnen: Banner auf dem Rücken des Helden, Fähnchen der Söldner ---------- */
function bnHeldFahne() {
  if (P.roll > 0 || P.leap || state === 'dead') return;
  const bn = bnM().bn, dir = P.turn >= 0 ? 1 : -1, px0 = Math.round(P.x - CX - dir * 5), py0 = Math.round(P.y - CY), h = 40, top = py0 - h;
  ctx.fillStyle = '#2a2028'; ctx.fillRect(px0 - 1, top - 1, 3, h - 6); ctx.fillStyle = WOOD[2]; ctx.fillRect(px0, top, 1, h - 8); ctx.fillStyle = '#ffe08a'; ctx.fillRect(px0 - 1, top - 2, 3, 2);
  const ph = T * 5, cols = [];
  bnTuch(bn, (x, y, c) => { (cols[x] = cols[x] || []).push([y, c]); });
  for (let x = 0; x < cols.length; x++) {
    const o = Math.round(Math.sin(ph + x * .7) * (x / 11) * 2.2), sx = px0 - dir * (1 + x);
    for (const [y, c] of cols[x]) { ctx.fillStyle = c; ctx.fillRect(sx, top + 1 + y + o, 1, 1); }
  }
}
const BN_DW = { y: 0, draw: () => { try { bnHeldFahne(); } catch (e) { } } };
HOOK.draw.push(list => { if (KR.on && G && G.type === 'krieg' && P) { BN_DW.y = P.y - .01; list.push(BN_DW); } });
function bnSoeldnerZeichen(u) {
  // neben dem Wimpel des Reichs (krDrawUnit): kleines Fähnchen in den Farben deines Banners
  const bn = bnM().bn, m = u.strip && u.strip.meta && u.strip.meta[0], hk = m ? m.feet - m.top : 24, x = rpx(u.x - CX) + 4, y = rpx(u.y - CY) - Math.round(hk * (u.sc || 1)) - 9;
  ctx.fillStyle = '#1a1420'; ctx.fillRect(x - 1, y - 1, 7, 6); ctx.fillStyle = BN_FARBEN[bn.a].c; ctx.fillRect(x, y, 5, 4); ctx.fillStyle = BN_FARBEN[bn.b].c; ctx.fillRect(x + 2, y, 1, 4); ctx.fillRect(x, y + 1, 5, 1);
}

/* ---------- Chronik Akt 3: drei Kapitel für alle, nach Kriegssiegen gesamt, je nach Wahl in Akt 2 ---------- */
const BN_WHO = { grauhand: () => ({ n: _t('Grauhand, Söldnerführer'), sp: 'lizard', c: '#c8b88a' }) };
const bnTpListe = () => REICH_ORDER.filter(r => bnM().tp[r] > 0).map(r => REICHE[r].n);
const KR_AKT3 = [
  { ab: 20, t: () => vrWahl() === 2 ? _t('Das Bannerrecht') : _t('Ein Banner im Nebel'), L: () => [
    ['erz', _t('Nach zwanzig Siegen kennt das Schlachtfeld dein Banner: {bn}. Soldaten aller Kronen drehen sich danach um – manche, um zu fliehen.', { bn: bnText() })]].concat(vrWahl() === 2 ? [
    ['erz', _t('Zum Dank für die ausgelieferte Maske gewähren dir die vier Kronen gemeinsam das Bannerrecht. Zum ersten Mal seit dem Zerbrechen sind sie sich in etwas einig.')],
    [KR_WHO.hroald(), _t('Vier Siegel auf einer Urkunde. Hüte sie gut, Söldner. Keiner von uns unterschreibt so etwas ein zweites Mal.')],
    [KR_WHO.varn(), _t('Ein Banner ist ein Versprechen. Wer es trägt, steht dafür ein – auch wenn er morgen für einen anderen kämpft.')]] : [
    [KR_WHO.isaure(), _t('Ein Söldner mit eigenem Banner ist ein Fürst ohne Land. Keine Krone hat dir dieses Recht gegeben – und doch trägst du es.')],
    [VR_WHO.maske(), _t('Hübsches Tuch, Söldner. Wir sehen es auch. Im Nebel leuchtet es besonders.')],
    ['borin', _t('Die Maske schuldet dir etwas, {name}. Aber jetzt weiß sie, unter welchem Banner sie dich findet.')]]).concat([
    ['borin', _t('Ein Banner allein gewinnt keine Schlacht, {name}. Dafür brauchst du Leute, die ihm folgen.')]]) },
  { ab: 24, t: () => _t('Grauhands Klingen'), L: () => [
    ['erz', _t('Vor deinem Zelt wartet ein Mann mit grauer Hand und grauem Bart. Hinter ihm stehen Kämpfer aus allen vier Reichen.')],
    [BN_WHO.grauhand(), _t('Grauhand. Ich vermittle Klingen. Die da wollen nicht für eine Krone sterben – aber für dich kämpfen. Gegen Gold, unter deinem Banner.')]].concat(vrWahl() === 2 ? [
    [BN_WHO.grauhand(), _t('Seit dem Gericht über die Maske reden die Lager von dir. Wer die Schatten jagt, findet Leute, die mitjagen wollen.')],
    [KR_WHO.ragna(), _t('Zwei meiner Axtschwestern sind dabei. Bring sie mir heil zurück, Söldner – oder wenigstens ihre Äxte.')]] : [
    [BN_WHO.grauhand(), _t('Einer von ihnen trägt einen violetten Faden am Ärmel. Er sagt, ein Flüstern habe ihn geschickt. Ich frage nicht nach.')],
    ['borin', _t('Behalt den im Auge, {name}. Eine Schuld des Konzils kommt selten allein.')]]).concat([
    [BN_WHO.grauhand(), _t('Zwei Klingen je Schlacht, mehr gibt das Feld nicht her. Bezahl sie vorher, und sie stehen neben dir, bis die Hörner schweigen.')]]) },
  { ab: 28, t: () => _t('Die Beute der Kronen'), L: () => {
    const tp = bnTpListe();
    return [['erz', tp.length ? _t('In deinem Zelt hängen Banner, die nicht dir gehören: {list}. Jedes davon hat eine Krone etwas gekostet.', { list: tp.join(', ') }) : _t('In deinem Zelt stehen leere Stangen. Noch hast du kein Banner einer Krone erobert – aber alle wissen, dass du es versuchst.')]].concat(vrWahl() === 2 ? [
      [KR_WHO.isaure(), _t('Die Kronen haben dir das Bannerrecht gegeben. Jetzt fragen sie sich, ob sie dir damit einen Thron gegeben haben.')],
      [VR_WHO.schleier(), _t('Vier Kronen an einem Tisch – und ein fünftes Banner, das keiner Krone gehört. Wie gefährlich. Wie schön.')]] : [
      [VR_WHO.schleier(), _t('Du sammelst die Banner der Kronen, Söldner. Wir sammeln die Kronen selbst. Am Ende treffen wir uns am selben Ort.')],
      [KR_WHO.ilvaine(), _t('Der Splitterthron ruft wieder. Die alten Haine hören es nachts – und sie hören, dass die Schatten antworten.')]]).concat([
      ['borin', _t('Der Splitterthron, {name}. Alle reden davon, keiner hat ihn gesehen. Ich fürchte, das ändert sich bald.')],
      ['erz', _t('So endet Akt 3 der Chronik. Was am Splitterthron geschieht, erzählt das nächste Kapitel.')]]);
  } }
];
const bnAkt3Offen = i => !!KR_AKT3[i] && !!SAVE && krM().sg >= KR_AKT3[i].ab && vrWahl() > 0;   // erst nach der Entscheidung in Akt 2
ON.bn_akt = id => {
  const [s, von] = String(id).split(':'), i = +s, C = KR_AKT3[i], M = krM(); if (!C || !bnAkt3Offen(i)) { sfx('deny'); return; }
  M.ch['a3_' + i] = 1; persist(); sfx('click'); setState('menu');
  dialog(C.L(), () => { if (von === 'res' && KR.lohn) krResult(); else kriegChronik(); }, _t('Chronik der Kronen · Akt 3 · Dein Banner'));
};

/* ---------- Kriegs-Menü: Chronik der Kronen und Seitenwahl ---------- */
function bnChronikHTML() {
  const M = bnM(), bn = M.bn, c = bnHell(bn), n = KR_AKT3.filter((x, i) => bnAkt3Offen(i)).length, nx = KR_AKT3.find(x => M.sg < x.ab);
  const bt = KR_AKT3.map((x, i) => bnAkt3Offen(i) ? `<button class="btn ${M.ch['a3_' + i] ? 'alt ' : ''}sm" data-act="bn_akt" data-id="${i}">${i + 1}. ${esc(x.t())}</button>` : '').join('');
  const st = !vrWahl() ? _t('Akt 3 beginnt erst, wenn du in Akt 2 über die gefangene Maske entschieden hast.') + (nx ? ' ' + _t('Kapitel nach {a}, {b} und {c} Kriegssiegen.', { a: KR_AKT3[0].ab, b: KR_AKT3[1].ab, c: KR_AKT3[2].ab }) : '')
    : nx ? _t('Nächstes Kapitel nach {n} Kriegssiegen (du hast {s}).', { n: nx.ab, s: M.sg }) : _t('Akt 3 ist vollständig – am Splitterthron geht es weiter.');
  const akt = `<h3>${_t('AKT 3 · DEIN BANNER')}</h3><div class="row krakt3" style="cursor:default;align-items:start"><div class="ic"><img src="${iconURL(['pa', bnKey(bn)])}" alt=""></div><div><div class="nm" style="color:${c}">${_t('Akt 3 · Dein Banner')} <small>${n}/${KR_AKT3.length}</small></div><div class="st">${st}</div>${bt ? `<div class="krks">${bt}</div>` : ''}</div></div>`;
  const T = M.tp, tz = bnTpZahl(), bo = bnBonus();
  const tp = REICH_ORDER.map(r => { const R = REICHE[r], k = T[r]; return `<div class="t${k ? '' : ' aus'}" style="--c:${R.c}"><img src="${iconURL(['pa', 'bn_tp_' + r])}" alt=""><div><b>${esc(R.n).toLocaleUpperCase(LOCALE)}</b>${k ? _t('{n}× erobert', { n: k }) : r === 'konzil' ? _t('Besiege den Schleier selbst') : _t('noch nicht erobert')}</div></div>`; }).join('');
  return akt + `<h3>${_t('DEIN BANNER')}</h3><div class="row bnrow" style="cursor:default;align-items:start"><div class="ic"><img src="${bnBildURL(bn, 5)}" alt="" style="width:65px;height:80px"></div><div><div class="nm" style="color:${c}">${_t('Söldner ohne Krone')}</div><div class="st">${esc(bnText(bn))}</div><div class="krks"><button class="btn alt sm" data-act="bn_edit" data-id="chr">${_t('Banner gestalten')}</button></div></div></div>
  <h3>${_t('SÖLDNERTRUPP')}</h3><div class="row" style="cursor:default;display:block">${bnTruppHTML('chr')}</div>
  <h3>${_t('TROPHÄEN')} <small>${tz}/${REICH_ORDER.length}</small></h3><p class="sub" style="margin:2px 0">${_t('Siege gegen den Hauptmann, mit dem Bannerträger oder in einer Belagerung bringen das Banner des feindlichen Reichs. Jede Trophäe gibt +{p} % Kriegsruf auf jeden Sieg (höchstens +{m} %).', { p: Math.round(BN_TP * 100), m: Math.round(BN_TP_MAX * 100) })} ${bo ? _t('Jetzt: +{p} %.', { p: Math.round(bo * 100) }) : ''}</p><div class="bntp">${tp}</div>`;
}
function bnWahlHTML() {
  const bn = bnM().bn;
  return `<div class="krziel" style="margin-top:8px;box-shadow:inset 3px 0 0 ${bnHell(bn)};display:flex;gap:10px;align-items:flex-start"><img src="${iconURL(['pa', bnKey(bn)])}" alt="" style="width:40px;height:40px;image-rendering:pixelated;flex:none"><div style="min-width:0;flex:1"><b>${_t('DEIN BANNER · SÖLDNERTRUPP')}</b>${bnTruppHTML('wahl')}<div class="krks"><button class="btn alt sm" data-act="bn_edit" data-id="wahl">${_t('Banner gestalten')}</button></div></div></div>`;
}

/* ---------- Handbuch ---------- */
function hbBanner() {
  HB.chap = 'krieg';
  E('krieg:banner', _t('Dein Banner: Söldnertrupp und Trophäen'), { ic: ['pa', 'bn_0_1_0'], kw: 'banner eigenes banner wappen wappenzeichen farbe söldner söldnertrupp trupp anwerben klinge schütze trophäe trophäen kriegsbeute erobern akt 3 chronik grauhand', see: ['krieg:raenge', 'krieg:ziele', 'krieg:verrat'], go: ['krchronik'],
    s: _t('Gestalte dein eigenes Banner, wirb Söldner an und erobere die Banner der Kronen.'),
    b: () => hUl([_t('In der Chronik der Kronen und vor jeder Schlacht wählst du zwei Farben und ein Wappenzeichen. Dein Held trägt das Banner in jeder Kriegsschlacht auf dem Rücken.'), _t('SÖLDNERTRUPP: Wirb bis zu {n} Kämpfer an (Schwertkämpfer oder Fernkämpfer) – sie kämpfen in deiner nächsten Kriegsschlacht für deine Seite, sind stärker als einfache Soldaten und bleiben in deiner Nähe. Bezahlt wird beim Anwerben; Entlassen vor der Schlacht gibt das Gold zurück.', { n: BN_MAX }), _t('Wie viel ein Söldner kostet, richtet sich nach der Stufe – knapp ein Drittel dessen, was ein Sieg an Gold bringt.')])
      + hH(_t('TROPHÄEN')) + hUl([_t('Gewinnst du „Hauptmann besiegen“, „Bannerträger schützen“ oder eine Belagerung, nimmst du das Banner des feindlichen Reichs. Den Schleier musst du selbst besiegen, um das Banner der Hohlen Krone zu bekommen.'), _t('Jedes Reich zählt einmal: +{p} % Kriegsruf auf jeden Sieg je Trophäe, höchstens +{m} %.', { p: Math.round(BN_TP * 100), m: Math.round(BN_TP_MAX * 100) })])
      + hH(_t('AKT 3 · DEIN BANNER')) + hP(_t('Drei Kapitel nach {a}, {b} und {c} Kriegssiegen gesamt. Sie beginnen erst, wenn du in Akt 2 entschieden hast – Gnade und Urteil erzählen anders.', { a: KR_AKT3[0].ab, b: KR_AKT3[1].ab, c: KR_AKT3[2].ab })) });
}
if (typeof HB_BUILD !== 'undefined') HB_BUILD.push(['krieg5', hbBanner]);
