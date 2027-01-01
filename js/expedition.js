'use strict';
/* =========================================================
   KLINGENHORT – Begleiter-Expeditionen (7.4): Begleiter ziehen allein in die Endlosen Lande und bringen Beute, Eier, Artefakte und Andenken mit
   Hängt sich über HOOK/ON (js/core.js) ein. Läuft über Zeitstempel, also auch, wenn das Spiel zu ist.
   - Fünf Routen (EX_R: 30 min bis 12 h). Jede führt zu einer echten Gegend der festen Welt (js/lande.js), jeden Tag eine andere, für alle Spieler gleich.
   - Erfolgschance: Level und Seltenheit des Begleiters gegen die Empfehlung der Route, dazu Zähigkeit und Heimvorteil (Lebensraum passt zur Gegend).
     Rückschlag: nur die halbe Beute, kein Ei, kein Artefakt, und der Begleiter muss sich kurz ausruhen (petHurt).
   - Fundstücke: je Route mehr, dazu eins je drei Beutelplätze (petBagSize – Talent „Große Taschen“ und Sattlerei helfen also mit).
   - Ergebnis wird beim ersten Ansehen nach der Rückkehr einmal ausgewürfelt und gespeichert (e.f) – Neuladen ändert nichts.
   - Wer unterwegs ist, kämpft nicht mit, kann nicht gezüchtet, getauscht, gefüttert oder freigelassen werden (petAway in js/pets.js).
   - Plätze: 1, nach 5 Expeditionen 2, nach 20 Expeditionen 3. Andenken: 12 zum Sammeln, je 4 verschiedene geben Glücksmünzen.
   Spielstand: SAVE.meta.exp = { v, n: abgeschlossen, an: [Andenken], ab: bezahlte Andenken-Stufen,
     l: [{ id: Begleiter, r: Route, cx, cy: Gegend (Chunks), t0, t1, sd: Zufall, ac: war dein Begleiter, nt: schon gemeldet, f: { ok, l: [Beute], a: Artefakt, xp, an, dup } }] }
   Schnittstelle: exM() · exSlots() · exZiel(r, tag) → { cx, cy, biome, name, depth } · exChance(p, r, z) · exSend(id, r) · exResolve(e) · exClaim(id) · exRecall(id)
     exReady() Zahl der Zurückgekehrten · openExpo(von: 'map' | 'nest' | 'char')
   ========================================================= */

/* ---------- Routen ---------- */
// h = Stunden, lv = ab diesem Begleiter-Level, rec = empfohlen, dep = Tiefe (Abstand vom Weltentor / Weltradius), n = Fundstücke, egg/art = Chancen
const EX_R = [
  { n: _t('Kurzer Streifzug'), h: .5, lv: 1, rec: 1, dep: .004, f: 1, egg: .04, art: .04 },
  { n: _t('Erkundung'), h: 2, lv: 5, rec: 15, dep: .03, f: 2, egg: .1, art: .1 },
  { n: _t('Weite Reise'), h: 4, lv: 15, rec: 35, dep: .09, f: 3, egg: .18, art: .18 },
  { n: _t('Große Fahrt'), h: 8, lv: 35, rec: 60, dep: .22, f: 4, egg: .3, art: .28 },
  { n: _t('Reise ins Unbekannte'), h: 12, lv: 60, rec: 90, dep: .42, f: 5, egg: .42, art: .4 }
];
const EX_SLOT = [0, 5, 20], EX_ANC = .35, EX_ANF = [[4, 5], [8, 10], [12, 25]];   // Plätze nach Expeditionen, Andenken-Chance, Glücksmünzen je Andenken-Stufe

/* ---------- Andenken: völlig nutzlos, aber mit Liebe ausgesucht ---------- */
const EX_PAL = { o: '#1a1420', b: '#6a4a2e', B: '#8e6a44', d: '#4a3220', g: '#8a8a92', G: '#c0c0c8', w: '#f4ecd8', r: '#c8383c', R: '#f0686a', y: '#f0c040', Y: '#ffe890', l: '#57a7d6', L: '#a8dcf4', m: '#4c8a3a', M: '#86c25a', p: '#8a5ac0', P: '#c8a0f0', k: '#3a3440' };
const EX_AN = [
  { k: 'stiefel', n: _t('Ein linker Stiefel'), d: _t('Der rechte ist noch irgendwo da draußen.'), a: ['', '...oooo', '...oBBo', '...obBo', '...obBo', '...obBo', '...obBooo', '..obbBBBBo', '..obbbbBBo', '..oddddddo', '..oooooooo'] },
  { k: 'stein', n: _t('Ein Stein mit Gesicht'), d: _t('Er schaut dich an. Seit Stunden.'), a: ['', '', '...ooooo', '..oGGGGgo', '.oGGGGGggo', '.oGoGGoggo', '.oGGGGGggo', '.oGoooogko', '.ogGGGgkko', '..oooooooo'] },
  { k: 'loeffel', n: _t('Ein verbogener Löffel'), d: _t('Jemand hat damit gegraben. Oder gekämpft. Oder beides.'), a: ['', '..ooo', '.oGGGo', '.oGwgo', '.oGggo', '..ogo', '...ogo', '....ogo', '.....ogo', '.....ogo', '....ogo', '....oo'] },
  { k: 'socke', n: _t('Eine Oger-Socke'), d: _t('Ungewaschen. Sehr ungewaschen.'), a: ['', '..ooooo', '..oRRRo', '..owwwo', '..oRRRo', '..owwwo', '..oRRRooo', '..owwwwwwo', '..oRRRRRRo', '...oooooo'] },
  { k: 'ente', n: _t('Eine Quietsche-Ente'), d: _t('Sie quietscht nur, wenn keiner zusieht.'), a: ['', '....ooo', '...oyyyo', '...oyoyoo', '...oyyyrro', 'oo..oyyoo', 'oyoooyyyo', 'oyyyyyyyyo', '.oyyYYyyyo', '.oyyyyyyo', '..oooooo'] },
  { k: 'knopf', n: _t('Ein einzelner Knopf'), d: _t('Irgendwo rutscht jetzt jemandem die Hose.'), a: ['', '', '...oooo', '..oLLLLo', '.oLllllLo', '.oLloolLo', '.oLllllLo', '.oLloolLo', '..oLLLLo', '...oooo'] },
  { k: 'gurke', n: _t('Eine Gurke mit Hut'), d: _t('Sie stellt sich als Baron vor.'), a: ['....oooo', '....okko', '...okkkko', '....oMMo', '...oMoMmo', '...oMMMmo', '...oMmMmo', '...oMMMmo', '...omMmmo', '....ommo', '.....oo'] },
  { k: 'brief', n: _t('Ein Liebesbrief'), d: _t('An „mein kleines Moormonster“. Besser nicht weiterlesen.'), a: ['', '', 'oooooooooo', 'owwwwwwwwo', 'owowwwwowo', 'owwowwowwo', 'owwwRRwwwo', 'owwwrrwwwo', 'owwwwwwwwo', 'oooooooooo'] },
  { k: 'topf', n: _t('Ein Kochtopf-Helm'), d: _t('Zwei Beulen. Hat also funktioniert.'), a: ['', '....oo', '...oggo', '..oooooo', '.oGGGGggo', '.oGGGGggo', 'ooGGoGggoo', 'ogGGGGggko', 'ooGGGGgkoo', '.ogggggko', '.oooooooo'] },
  { k: 'zahn', n: _t('Ein Milchzahn'), d: _t('Von einem Drachen. Er will ihn zurück.'), a: ['', '..oooooo', '.owwwwwwo', '.owwwwwGo', '.owwwwwGo', '..owwwGo', '..owwwGo', '...owGo', '...owGo', '....oo'] },
  { k: 'kaese', n: _t('Ein uralter Käse'), d: _t('Er bewegt sich. Ganz langsam.'), a: ['', '', '......oo', '....ooYo', '..ooYYYyo', 'ooYYYYYyo', 'oyyyyyyyyo', 'oyybyyyyyo', 'oyyyyybyyo', 'oybyyyyyyo', 'oooooooooo'] },
  { k: 'krone', n: _t('Eine Krone aus Pappe'), d: _t('Dein Begleiter besteht darauf, dass sie echt ist.'), a: ['', '.o..oo..o', 'oyooyyooyo', 'oyyoyyoyyo', 'oyyyyyyyyo', 'oyRyyyyLyo', 'oyyyyRyyyo', 'obbbbbbbbo', 'oooooooooo'] }
];
const EX_ANK = EX_AN.map(a => a.k);
function exAnURL(i, sil) { const key = 'exan' + i + (sil ? 's' : ''); return ICON[key] || (ICON[key] = mk(12, 12, g => EX_AN[i].a.forEach((z, y) => { for (let x = 0; x < z.length; x++) if (z[x] !== '.') px(g, x + 1, y, 1, 1, sil ? '#463c56' : EX_PAL[z[x]]); })).toDataURL()); }

/* ---------- Reisetagebuch: was unterwegs passiert (fest aus e.sd, erscheint nach und nach) ---------- */
const EX_TAG = [
  _t('{name} ist losgezogen. Nach zehn Schritten: erste Pause.'), _t('{name} jagt einem Blatt nach. Das Blatt gewinnt.'), _t('{name} hat einen Händler überholt und sehr streng angeschaut.'),
  _t('{name} hat sich verlaufen, tut aber so, als wäre das der Plan.'), _t('{name} schläft in einem Wagenrad. Es ist bequemer, als es aussieht.'), _t('{name} vergräbt etwas Wertvolles und vergisst sofort, wo.'),
  _t('Ein Goblin will Wegzoll. {name} zahlt mit einem Blick.'), _t('{name} hat Freundschaft mit einer Vogelscheuche geschlossen.'), _t('{name} findet Spuren im Boden. Es sind die eigenen.'),
  _t('{name} übt heimlich einen gefährlichen Blick in einer Pfütze.'), _t('{name} hat ein Lager mit Essen entdeckt. Jetzt ist es ein Lager ohne Essen.'), _t('Ein Troll schnarcht mitten auf dem Weg. {name} geht auf Zehenspitzen vorbei.')
];
const EX_TAGB = {
  gruen: [_t('{name} wälzt sich durch {ort} und niest drei Schmetterlinge in die Flucht.'), _t('In {ort} zählt {name} Bäume. Bei sieben fängt es wieder von vorn an.')],
  nass: [_t('{name} watet durch {ort}. Etwas watet hinterher.'), _t('{name} sieht in {ort} sein Spiegelbild und ist sehr beeindruckt.')],
  stein: [_t('{name} ruft in eine Höhle bei {ort}. Die Höhle ruft eine Beleidigung zurück.'), _t('{name} klopft in {ort} an eine alte Tür. Zum Glück ist keiner da.')],
  kalt: [_t('{name} rutscht auf dem Bauch durch {ort}. Dreimal. Nur zur Sicherheit.'), _t('In {ort} ist es so kalt, dass {name} seinem eigenen Atem hinterherschnappt.')],
  heiss: [_t('{name} hüpft durch {ort}, weil der Boden so heiß ist. Sieht aus wie Tanzen.'), _t('{name} hat in {ort} eine Oase gefunden. Es war ein Schild mit einer Oase darauf.')],
  dunkel: [_t('In {ort} ist es stockfinster. {name} behauptet, keine Angst zu haben.'), _t('{name} starrt in die Dunkelheit von {ort}. Die Dunkelheit blinzelt zuerst.')],
  hell: [_t('In {ort} glitzert alles. {name} probiert, ob man es essen kann.'), _t('{name} klettert in {ort} auf den höchsten Punkt und weiß nicht mehr, wie man herunterkommt.')]
};
const EX_TAGH = { wiese: 'gruen', wald: 'gruen', pilz: 'gruen', sumpf: 'nass', wasser: 'nass', kueste: 'nass', berg: 'stein', hoehle: 'stein', kerker: 'stein', ruine: 'stein', gruft: 'stein', eis: 'kalt', wueste: 'heiss', feuer: 'heiss', asche: 'heiss', schatten: 'dunkel', leere: 'dunkel', himmel: 'hell', kristall: 'hell' };
const EX_GUT = [_t('{name} ist zurück! Voller Dreck und voller Stolz.'), _t('{name} kommt heim und hat eine Menge zu erzählen. Leider versteht es keiner.'), _t('{name} steht vor dem Tor und wedelt mit allem, was sich wedeln lässt.')];
const EX_SCHLECHT = [_t('{name} humpelt heim. Der Felsen war stärker.'), _t('{name} wollte mit einem Bären spielen. Der Bär auch. Das war das Problem.'), _t('{name} ist in einen Fluss gefallen und hat die halbe Beute verloren. Die nasse Hälfte ist noch da.')];

/* ---------- Spielstand ---------- */
function exDef() { return { v: 1, n: 0, l: [], an: [], ab: 0 }; }
function exFix(d, pets) {
  const r = exDef(), now = Date.now(); if (!d || typeof d !== 'object' || Array.isArray(d)) return r;
  const num = v => (isFinite(+v) ? +v : 0), ids = new Set((pets && Array.isArray(pets.list) ? pets.list : []).map(p => p.id)), da = new Set();
  r.n = clamp(Math.floor(num(d.n)), 0, 1e7); r.an = [...new Set((Array.isArray(d.an) ? d.an : []).filter(k => EX_ANK.includes(k)))]; r.ab = clamp(Math.floor(num(d.ab)), 0, EX_ANF.length);
  for (const e of Array.isArray(d.l) ? d.l : []) {
    if (!e || typeof e !== 'object' || !ids.has(e.id) || da.has(e.id) || !EX_R[e.r] || r.l.length >= EX_SLOT.length) continue; da.add(e.id);
    const dur = EX_R[e.r].h * 3600e3, t1 = Math.min(num(e.t1) || now, now + dur);   // Uhr verstellt: nie länger als die Route dauert
    const o = { id: e.id, r: e.r | 0, cx: Math.round(num(e.cx)), cy: Math.round(num(e.cy)), t0: t1 - dur, t1, sd: num(e.sd) >>> 0, ac: e.ac ? 1 : 0, nt: e.nt ? 1 : 0 };
    if (e.f && typeof e.f === 'object') o.f = { ok: e.f.ok ? 1 : 0, l: (Array.isArray(e.f.l) ? e.f.l : []).filter(x => { try { return lEntryOk(x); } catch (_) { return false; } }).slice(0, 20), a: Number.isInteger(e.f.a) && e.f.a >= 0 && e.f.a < ARTE_N ? e.f.a : -1, xp: Math.max(0, Math.floor(num(e.f.xp))), an: EX_ANK.includes(e.f.an) ? e.f.an : '', dup: e.f.dup ? 1 : 0 };
    r.l.push(o);
  }
  return r;
}
HOOK.meta.push(m => { try { m.exp = exFix(m.exp, m.pets); if (m.pets && m.exp.l.some(e => e.id === m.pets.act)) m.pets.act = null; } catch (e) { console.error('Expedition (Spielstand):', e); m.exp = exDef(); } });
function exM() { const m = SAVE && SAVE.meta; if (!m) return exDef(); if (!m.exp || !Array.isArray(m.exp.l)) m.exp = exDef(); return m.exp; }
function exOf(id) { return exM().l.find(e => e.id === id) || null; }
function exPet(e) { const M = petM(); return (M && M.list.find(p => p.id === e.id)) || null; }
function exSlots() { const n = exM().n; return EX_SLOT.filter(x => n >= x).length; }
const exDone = e => Date.now() >= e.t1;
function exReady() { return exM().l.filter(exDone).length; }

/* ---------- Ziel des Tages: eine echte Gegend der Welt ---------- */
const EX_ZC = {};
function exGegend(cx, cy) { const k = cx + ',' + cy; if (EX_ZC[k]) return EX_ZC[k]; const R = lRegAtC(cx, cy), b = LANDE_BIOMES[R.biome] ? R.biome : 'wiese'; return EX_ZC[k] = { cx, cy, biome: b, name: lRegName(R), depth: lDepthC(cx, cy) }; }
function exTag() { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
function exZiel(r, tag) {
  const R = mulberry((tag == null ? exTag() : tag) * 97 + r * 7919 + 74), D = EX_R[r].dep * LWR * (.85 + R() * .3), a = R() * 6.283;
  return exGegend(Math.round(Math.cos(a) * D), Math.round(Math.sin(a) * D));
}
function exGruppe(z) { for (const t of petBiomeTags(z.biome, z.depth)) if (EX_TAGH[t]) return EX_TAGH[t]; return 'gruen'; }
// Heimvorteil: der Lebensraum der Art passt zur Gegend
function exHeim(p, z) { const t = petBiomeTags(z.biome, z.depth); return (PET_SP[p.sp].hab || []).some(h => t.includes(h)); }
function exChance(p, r, z) {
  const Z = EX_R[r], kraft = p.lv * (.75 + .25 * petTier(p.sp).mul);
  return clamp(.9 + (kraft - Z.rec) / (Z.rec + 8) + (petGene(p, 2) - 50) / 1000 + (exHeim(p, z) ? .1 : 0), .1, .98);
}
function exFunde(p, r) { return EX_R[r].f + Math.floor(petBagSize(p) / 3); }
// Glück: Glücks-Gen und Heimvorteil heben Ei- und Artefakt-Chance
function exGlueck(p, z) { return 1 + petGene(p, 4) / 250 + (exHeim(p, z) ? .25 : 0); }
function exXP(p, r) { return Math.round(petNeed(p.lv) * [.12, .35, .6, .95, 1.25][r] / (1 + Math.pow(p.lv / 40, 1.5))); }

/* ---------- Losschicken, Ergebnis, Abholen ---------- */
// → { ok, e } | { err: 'hero' | 'lande' | 'pet' | 'weg' | 'hurt' | 'lv' | 'voll' }
function exSend(id, r) {
  const M = petM(), X = exM(), p = M && M.list.find(x => x.id === id), Z = EX_R[r]; if (!petHero()) return { err: 'hero' }; if (petLandeOn()) return { err: 'lande' };
  if (!p || !Z) return { err: 'pet' }; if (petAway(p)) return { err: 'weg' }; if (petIsHurt(p)) return { err: 'hurt' }; if (p.lv < Z.lv) return { err: 'lv' }; if (X.l.length >= exSlots()) return { err: 'voll' };
  const z = exZiel(r), now = Date.now(), e = { id, r, cx: z.cx, cy: z.cy, t0: now, t1: now + Z.h * 3600e3, sd: Math.floor(Math.random() * 4294967296), ac: M.act === id ? 1 : 0, nt: 0 };
  X.l.push(e); if (M.act === id) M.act = null; stat('exSend'); persist(); if (P.st) computeStats(); petPlace(false);
  return { ok: 1, e };
}
// Ein Fundstück passend zu Held, Gegend und Route
function exFund(R, r, z) {
  const lv = P.lv, t = wpick({ mat: 46, gem: 12, part: 16, mod: lv >= 5 ? 6 + r * 2 : 0, item: 12 + r * 3 }, R), wert = (30 + lv * 9) * Math.pow(EX_R[r].h, .35);
  if (t === 'gem') return { t: 'gem', k: fkPick(R, Object.keys(GEMS)) + ':' + clamp(Math.floor(lv / 25) + (R() < .1 + r * .07 ? 1 : 0), 0, 4), n: 1 };
  if (t === 'part') return Object.assign(fkPartE(R, lv, r >= 3 ? 1 : 0), { n: 1 + (r >= 2 && R() < .4 ? 1 : 0) });
  if (t === 'mod') return fkModE(R, lv, r * .04);
  if (t === 'item') { const it = randomItem(Math.max(1, Math.min(worldStage(z.depth), Math.max(stageNum(), lv) + 6)), r >= 4 && R() < .3 ? 3 : r >= 2 ? 2 : 1); delete it.lw; return { t: 'item', it }; }
  return aufMat(R, lv, wert);
}
function exArte(z) {   // zuerst die verfolgte oder eine angefangene Spur in Reichweite, sonst der Anfang der nächsten unentdeckten Spur
  try {
    const B = aBits(), A = aLocal(); if (!B || !A) return -1;
    const nx = c => { const C = ALAY.ch[c]; for (let i = 0; i < C.L; i++) if (!B.f[C.off + i]) return C.off + i; return -1; };
    for (const c of [A.tr].concat(aStarted())) if (c >= 0 && c < ARTE_NC && ALAY.ch[c].dep <= z.depth * 1.5 + .01) { const id = nx(c); if (id >= 0) return id; }
    const ru = arteRumor(z.cx, z.cy); return ru ? nx(ru.chain) : -1;
  } catch (_) { return -1; }
}
function exResolve(e) {
  if (e.f || !exDone(e) || !petHero()) return e.f || null; const p = exPet(e); if (!p) return null;
  const R = mulberry(e.sd), z = exGegend(e.cx, e.cy), Z = EX_R[e.r], lv = P.lv, ok = R() < exChance(p, e.r, z), g = exGlueck(p, z), L = [], X = exM();
  L.push({ t: 'gold', n: Math.max(5, Math.round((30 + lv * 12) * Math.pow(Z.h, .75) * (.85 + R() * .3) * (ok ? 1 : .5) / 5) * 5) });
  let n = exFunde(p, e.r); if (!ok) n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) { const f = exFund(R, e.r, z), da = f.t !== 'item' && L.find(x => x.t === f.t && x.k === f.k && x.t !== 'gold'); if (da) da.n += f.n; else L.push(f); }
  if (ok && R() < Z.egg * g) L.push({ t: 'egg', d: eggForBiome(z.biome, z.depth, g, R) });
  const a = ok && R() < Z.art * g ? exArte(z) : -1, an = R() < EX_ANC ? EX_ANK[Math.floor(R() * EX_ANK.length)] : '';
  e.f = { ok: ok ? 1 : 0, l: L, a, xp: Math.round(exXP(p, e.r) * (ok ? 1 : .5)), an, dup: an && X.an.includes(an) ? 1 : 0 };
  persist(); return e.f;
}
function exAnPay() { const X = exM(); let n = 0; while (X.ab < EX_ANF.length && X.an.length >= EX_ANF[X.ab][0]) { n += EX_ANF[X.ab][1]; X.ab++; } if (n) gainFate(n); return n; }
// → { ok, d: Lieferung, p, f, e, fate } | { err }
function exClaim(id) {
  const X = exM(), e = exOf(id); if (!e || !petHero()) return { err: 'hero' }; if (petLandeOn()) return { err: 'lande' }; if (!exDone(e)) return { err: 'weg' };
  const f = exResolve(e), p = exPet(e), M = petM(); if (!f || !p) return { err: 'pet' };
  X.l.splice(X.l.indexOf(e), 1); X.n++; stat('expo'); statMax('expoMax', X.n);
  const d = lDeliver(f.l); let fate = 0;
  // dieselbe Spur kann ein zweiter Begleiter inzwischen gebracht haben: dann ein neues suchen
  if (f.a >= 0) { if (aHas(f.a)) f.a = exArte(exGegend(e.cx, e.cy)); if (f.a >= 0) artePickup(f.a, { quiet: true }); }
  if (f.an) { if (X.an.includes(f.an)) { f.dup = 1; P.gold += 25 + P.lv * 5; } else { f.dup = 0; X.an.push(f.an); fate = exAnPay(); statMax('exAn', X.an.length); } }
  if (!f.ok) petHurt(p, 45); if (e.ac && !M.act) M.act = p.id;
  petXP(p, f.xp, true); saveChar(); persist(); computeStats(); petPlace(false);
  return { ok: 1, d, p, f, e, fate };
}
// Zurückrufen: kommt sofort heim, mit leeren Pfoten
function exRecall(id) { const X = exM(), e = exOf(id), M = petM(); if (!e || exDone(e)) return false; X.l.splice(X.l.indexOf(e), 1); if (e.ac && !M.act) M.act = e.id; persist(); if (P && P.st) computeStats(); petPlace(false); return true; }

/* ---------- Rückkehr melden ---------- */
let exT = 0;
function exMelden() {
  if (!petHero()) return; const neu = exM().l.filter(e => !e.nt && exDone(e)); if (!neu.length) return;
  for (const e of neu) e.nt = 1; persist(); if (panel.querySelector('.exscr')) return; const p = exPet(neu[0]); if (!p) return;
  toast(neu.length === 1 ? _t('{name} ist von der Expedition zurück! Die Beute wartet bei den Expeditionen.', { name: petName(p) }) : _t('{n} Begleiter sind zurück! Die Beute wartet bei den Expeditionen.', { n: neu.length }), '#79c24e'); sfx('ach');
}
HOOK.update.push(dt => { if ((exT += dt) > 3) { exT = 0; try { exMelden(); } catch (e) { console.error('Expedition (Meldung):', e); } } });
HOOK.activate.push(() => { setTimeout(() => { try { exMelden(); } catch (_) { } }, 1200); });

/* ---------- Bilder: laufender Begleiter vor der Gegend ---------- */
function exRunURL(p) { const key = 'exrun' + p.sp + petForm(p.lv) + ':' + p.col + (p.shiny ? 's' : '') + (p.mu || ''); if (!PET_URLS[key]) { const S = petStripOf(p); PET_URLS[key] = { url: mk(S.W * 4, S.H, g => g.drawImage(S.c, S.W * 4, 0, S.W * 4, S.H, 0, 0, S.W * 4, S.H)).toDataURL(), W: S.W, H: S.H }; } return PET_URLS[key]; }
// Landstreifen der Gegend (nahtlos): Bodenfarben, Bäume und Steine aus der Welt, in der Mitte der Weg
const EX_BG = {};
function exBgURL(b) {
  if (EX_BG[b]) return EX_BG[b]; const B = LANDE_BIOMES[b], R = mulberry(hashStr('exbg' + b)), W = 320, H = 76;
  return EX_BG[b] = mk(W, H, g => {
    px(g, 0, 0, W, H, B.g[0]);
    for (let i = 0; i < 420; i++) px(g, Math.floor(R() * W), Math.floor(R() * H), 1 + Math.floor(R() * 3), 1, B.g[1 + Math.floor(R() * 3)]);
    for (let x = 0; x < W; x += 2) { const y = 52 + Math.round(Math.sin(x / W * 6.283 * 2) * 2); px(g, x, y, 2, 13, B.g[3]); px(g, x, y, 2, 1, B.g[2]); if (R() < .3) px(g, x, y + 3 + Math.floor(R() * 8), 2, 1, B.g[1]); }
    const P_ = []; for (let i = 0; i < 9; i++) P_.push([(i + .15 + R() * .7) * W / 9, 30 + R() * 16, B.tr[Math.floor(R() * B.tr.length)]]);
    P_.sort((a, c) => a[1] - c[1]);
    for (const [x, y, t] of P_) { let im = null; try { const [k, v] = t.split('.'); im = lPropImg(k, +v || 0); } catch (_) { } if (im) for (const o of [0, -W, W]) g.drawImage(im.c, Math.round(x - im.ox + o), Math.round(y - im.oy)); }
  }).toDataURL();
}
// Gegend mit Biom, außer der Name sagt es schon („Verbrannte Mark bei …“)
function exOrt(z) { const b = LANDE_BIOMES[z.biome].n; return z.name.toLocaleLowerCase(LOCALE).includes(b.toLocaleLowerCase(LOCALE)) ? z.name : z.name + ' · ' + b; }
function exSzeneHTML(e, p) {
  const z = exGegend(e.cx, e.cy), fertig = exDone(e), U = fertig ? petURL(p, true) : exRunURL(p), sc = U.H > 34 ? 1.5 : 2, fly = PET_SP[p.sp].fly;
  return `<div class="exsc${fertig ? ' da' : ''}" style="background-image:url(${exBgURL(z.biome)})"><div class="expt${fly ? ' fl' : ''}">${petSprHTML(U, sc, false)}</div><span class="exort">${esc(z.name)}${exOrt(z) === z.name ? '' : `<small>${esc(LANDE_BIOMES[z.biome].n)}</small>`}</span></div>`;
}
// Tagebuch: ein Eintrag je Viertel des Wegs
function exTagebuch(e, p) {
  const R = mulberry(e.sd ^ 0x5bd1), z = exGegend(e.cx, e.cy), q = clamp((Date.now() - e.t0) / (e.t1 - e.t0), 0, 1), n = 1 + Math.min(3, Math.floor(q * 4)), all = EX_TAG.slice(1), L = [EX_TAG[0]], gr = EX_TAGB[exGruppe(z)];
  for (let i = 1; i < 4; i++) L.push(i === 2 ? gr[Math.floor(R() * gr.length)] : all.splice(Math.floor(R() * all.length), 1)[0]);
  const f = s => s.replace(/\{name\}/g, petName(p)).replace(/\{ort\}/g, z.name);
  return L.slice(0, n).map((s, i) => ({ t: new Date(e.t0 + (e.t1 - e.t0) * i / 4).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' }), s: f(s) }));
}

/* ---------- Bildschirm ---------- */
const EX = { back: 'map', r: -1, p: null, weg: null, tm: null, buch: false };
document.head.insertAdjacentHTML('beforeend', `<style>
.excard{background:var(--stone-lo);padding:8px;margin-bottom:8px;box-shadow:inset 3px 0 0 var(--moss)}.excard.da{box-shadow:inset 3px 0 0 var(--gold),inset 0 0 0 2px var(--gold)}.excard.bad{box-shadow:inset 3px 0 0 #ff8a7a,inset 0 0 0 2px #ff8a7a}
.exsc{position:relative;height:114px;background-size:480px 114px;background-position:0 0;image-rendering:pixelated;overflow:hidden;animation:exgo 16s linear infinite;box-shadow:inset 0 0 0 2px var(--night)}.exsc.da{animation:none}
@keyframes exgo{to{background-position:-480px 0}}@keyframes exhop{50%{transform:translate(-50%,-7px)}}
.expt{position:absolute;left:62%;bottom:19px;transform:translateX(-50%)}.expt:after{content:"";position:absolute;left:12%;right:12%;bottom:-4px;height:7px;background:rgba(0,0,0,.35);border-radius:50%;z-index:-1}.expt.fl{bottom:34px}.expt.fl:after{bottom:-19px}
.expt .spr{animation:petan .5s steps(4) infinite}.exsc.da .spr{animation-duration:.9s}.exsc.da .expt{animation:exhop .6s ease-in-out infinite}
.exort{position:absolute;left:6px;top:6px;background:rgba(17,14,23,.78);padding:3px 7px;font-size:18px;line-height:1.05}.exort small{display:block;font-size:14px;color:var(--parch-dim)}
.extop{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin:7px 0 4px}.extop .nm{font-size:21px;line-height:1}.extop small{font-size:17px;color:var(--gold);white-space:nowrap}
.exlog{margin:6px 0 0;padding:0;list-style:none;font-size:17px;line-height:1.15}.exlog li{padding:3px 0 3px 54px;position:relative;color:var(--parch-dim)}.exlog li:last-child{color:inherit}.exlog li b{position:absolute;left:0;font-weight:400;color:var(--gold-dim,#a8894a)}
.exbeute{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0}.exbeute span{display:inline-flex;align-items:center;gap:5px;background:var(--night);padding:4px 8px 4px 5px;font-size:17px;line-height:1.05;box-shadow:inset 0 0 0 1px var(--c,var(--stone-hi));max-width:100%}.exbeute img{width:24px;height:24px;object-fit:contain;image-rendering:pixelated;flex:none}.exbeute small{display:block;font-size:14px;color:var(--parch-dim)}
.exwahl{display:grid;gap:6px}.exrt{display:grid;grid-template-columns:72px minmax(0,1fr) auto;gap:10px;align-items:center;text-align:left;width:100%;min-height:58px}.exrt{font-family:var(--f-body);font-size:20px;line-height:1.05}.exrt small{font-family:var(--f-body);font-size:16px;margin-top:2px}.exrt .bg{width:72px;height:46px;background-size:192px 46px;image-rendering:pixelated;box-shadow:inset 0 0 0 2px var(--night)}.exrt .r{text-align:right;font-size:19px;line-height:1.1;color:var(--gold)}.exrt .r small{display:block;color:var(--parch-dim);font-size:15px}
.expg button{min-height:64px}.expg button em{position:absolute;left:0;right:0;bottom:1px;text-align:center;font-style:normal;font-size:14px;line-height:1;text-shadow:1px 1px 0 #000,-1px 0 0 #000}.expg button b{top:2px;bottom:auto!important}
.exinfo{display:grid;gap:2px;font-size:18px;margin:8px 0}.exinfo div{display:flex;justify-content:space-between;gap:10px;background:var(--stone-lo);padding:5px 9px}.exinfo b{font-weight:400;color:var(--gold);text-align:right}
.exan{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:5px}.exan button{background:var(--stone-lo);border:0;padding:7px;min-height:54px;cursor:pointer}.exan button.sel{box-shadow:inset 0 0 0 2px var(--gold)}.exan img{width:100%;max-width:40px;image-rendering:pixelated;display:block;margin:auto}
@media (prefers-reduced-motion:reduce){.exsc,.exsc.da .expt{animation:none}}
</style>`);
const exPro = v => Math.round(v * 100) + ' %';
const exCol = c => c >= .8 ? 'var(--moss)' : c >= .5 ? 'var(--gold)' : '#ff8a7a';
function exWhy(k) { return { hero: _t('Wähle zuerst einen Helden.'), lande: _t('Nicht während eines Ausflugs in die Endlosen Lande.'), pet: _t('Wähle einen Begleiter.'), weg: _t('Dieser Begleiter ist schon unterwegs.'), hurt: _t('Verletzt – erst muss er sich ausruhen.'), lv: _t('Dafür ist dein Begleiter noch zu jung.'), voll: _t('Alle Expeditions-Plätze sind belegt.') }[k] || ''; }
// Karte einer Expedition: unterwegs (Tagebuch) oder zurück (Reisebericht mit Beute)
function exCardHTML(e) {
  const p = exPet(e); if (!p) return ''; const Z = EX_R[e.r];
  if (exDone(e)) {
    const f = exResolve(e); if (!f) return ''; const S = f.ok ? EX_GUT : EX_SCHLECHT, s = S[e.sd % S.length].replace(/\{name\}/g, petName(p));
    const ch = f.l.map(x => `<span style="--c:${lCol(x)}"><img src="${lIcon(x)}" alt="">${lCount(x) > 1 ? x.n + '× ' : ''}${esc(lName(x))}</span>`), A = f.a >= 0 ? arteDef(f.a) : null, i = EX_ANK.indexOf(f.an);
    if (A) ch.push(`<span style="--c:#e8dcc0"><img src="${A.icon}" alt=""><i style="font-style:normal">${esc(A.name)}<small>${_t('Artefakt')}</small></i></span>`);
    if (i >= 0) ch.push(`<span style="--c:#ff9af0"><img src="${exAnURL(i)}" alt=""><i style="font-style:normal">${EX_AN[i].n}<small>${f.dup ? _t('Andenken · schon da: wird zu Gold') : _t('Neues Andenken!')}</small></i></span>`);
    return `<div class="excard da${f.ok ? '' : ' bad'}" data-ex="${e.id}" data-sig="1">${exSzeneHTML(e, p)}<div class="extop"><span class="nm" style="color:${f.ok ? 'var(--gold)' : '#ff8a7a'}">${f.ok ? _t('ZURÜCK MIT BEUTE!') : _t('RÜCKSCHLAG')}</span><small>${Z.n}</small></div>
    <p class="sub" style="margin:0">${esc(s)}</p><div class="exbeute">${ch.join('')}<span style="--c:var(--moss)">${_t('+{n} EP für {name}', { n: fmt(f.xp), name: esc(petName(p)) })}</span></div>${f.ok ? '' : `<p class="sub" style="margin:0 0 6px">${_t('Nur die halbe Beute, und {name} braucht danach eine Pause.', { name: esc(petName(p)) })}</p>`}
    <button class="btn" style="width:100%" data-act="ex_claim" data-id="${e.id}">${_t('Alles nehmen')}</button></div>`;
  }
  const q = clamp((Date.now() - e.t0) / (e.t1 - e.t0), 0, 1), L = exTagebuch(e, p);
  return `<div class="excard" data-ex="${e.id}" data-sig="0${L.length}">${exSzeneHTML(e, p)}<div class="extop"><span class="nm">${esc(petName(p))} <span style="font-size:16px;color:var(--parch-dim)">${_t('LV {lv}', { lv: p.lv })} · ${Z.n}</span></span><small class="exrest">${_t('noch {t}', { t: petDur(e.t1 - Date.now()) })}</small></div>
  <div class="pbar" style="--c:var(--moss)"><i style="width:${(q * 100).toFixed(1)}%"></i></div><ul class="exlog">${L.map(x => `<li><b>${x.t}</b>${esc(x.s)}</li>`).join('')}</ul>
  <div class="acts" style="justify-content:flex-start;margin-top:6px">${EX.weg === e.id ? `<button class="btn red sm" data-act="ex_recall" data-id="${e.id}">${_t('Ohne Beute zurückrufen?')}</button><button class="btn alt sm" data-act="ex_recallno">${_t('Nein')}</button>` : `<button class="btn alt sm" data-act="ex_recallask" data-id="${e.id}">${_t('Zurückrufen')}</button>`}</div></div>`;
}
function exWahlHTML() {
  const X = exM(), M = petM(), frei = exSlots() - X.l.length, nx = EX_SLOT.find(n => X.n < n);
  const kopf = `<h3>${_t('NEUE EXPEDITION · {n}/{m} FREI', { n: Math.max(0, frei), m: exSlots() })}</h3>`, mehr = nx ? `<p class="sub" style="margin:6px 0 0">${_t('Nächster Platz nach {n} Expeditionen (du hast {h}).', { n: nx, h: X.n })}</p>` : '';
  if (frei <= 0) return kopf + `<p class="sub" style="margin-top:0">${_t('Alle Plätze sind belegt. Warte, bis jemand zurück ist.')}</p>` + mehr;
  const da = M.list.filter(p => !petAway(p)); if (!da.length) return kopf + `<p class="sub" style="margin-top:0">${_t('Es ist kein Begleiter zu Hause. Neue schlüpfen im Brutnest.')}</p>`;
  const top = Math.max(...da.map(p => p.lv));
  const rt = EX_R.map((Z, r) => { const z = exZiel(r), lock = top < Z.lv; return `<button class="opt exrt${EX.r === r ? ' sel' : ''}" data-act="ex_r" data-i="${r}" ${lock ? 'disabled' : ''} aria-pressed="${EX.r === r}"><i class="bg" style="background-image:url(${exBgURL(z.biome)})"></i><span>${Z.n}<small>${esc(exOrt(z))}</small></span><span class="r">${petDur(Z.h * 3600e3)}<small>${lock ? _t('ab LV {lv}', { lv: Z.lv }) : _t('für LV {lv}', { lv: Z.rec })}</small></span></button>`; }).join('');
  let h = kopf + `<p class="sub" style="margin-top:0">${_t('1. Wohin? Die Ziele wechseln jeden Tag.')}</p><div class="exwahl">${rt}</div>` + mehr;
  if (EX.r < 0 || top < EX_R[EX.r].lv) return h;
  const Z = EX_R[EX.r], z = exZiel(EX.r), ok = p => p.lv >= Z.lv && !petIsHurt(p), L = da.slice().sort((a, b) => ok(b) - ok(a) || exChance(b, EX.r, z) * 1000 + b.lv - exChance(a, EX.r, z) * 1000 - a.lv);
  let p = da.find(x => x.id === EX.p); if (!p || !ok(p)) { p = L.find(ok) || null; EX.p = p ? p.id : null; }
  h += `<h3 id="exwer">${_t('2. WER GEHT?')}</h3><div class="pgrid expg">${L.map(o => { const c = exChance(o, EX.r, z), g = ok(o); return `<button class="${o.id === EX.p ? 'sel' : ''}${g ? '' : ' off'}" style="--tc:${petTier(o.sp).c}" data-act="ex_p" data-id="${o.id}" ${g ? '' : 'disabled'} title="${esc(petName(o))}" aria-label="${esc(petName(o))}">${o.id === M.act ? '<i></i>' : ''}<img src="${petURL(o).url}" alt=""><b>${o.lv}</b><em style="color:${g ? exCol(c) : '#a8997e'}">${petIsHurt(o) ? _t('verletzt') : g ? exPro(c) : _t('LV {lv}', { lv: Z.lv })}</em></button>`; }).join('')}</div>`;
  if (!p) return h + `<p class="sub" style="color:#ff8a7a">${_t('Gerade ist niemand fit genug für diese Reise.')}</p>`;
  const c = exChance(p, EX.r, z), g = exGlueck(p, z), heim = exHeim(p, z);
  return h + `<div class="exinfo"><div><span>${esc(petName(p))} · ${_t('LV {lv}', { lv: p.lv })}</span><b>${heim ? _t('fühlt sich hier wohl') : _t('kennt die Gegend nicht')}</b></div><div><span>${_t('Erfolg')}</span><b style="color:${exCol(c)}">${exPro(c)}</b></div><div><span>${_t('Fundstücke')}</span><b>${exFunde(p, EX.r)}</b></div><div><span>${_t('Ei · Artefakt')}</span><b>${exPro(Math.min(1, Z.egg * g))} · ${exPro(Math.min(1, Z.art * g))}</b></div><div><span>${_t('Zurück um')}</span><b>${petClock(Z.h * 3600e3)}</b></div></div>
  ${p.id === M.act ? `<p class="sub" style="margin:0 0 6px;color:#ff8a7a">${_t('{name} begleitet dich gerade. Solange er weg ist, kämpfst du ohne ihn.', { name: esc(petName(p)) })}</p>` : ''}<button class="btn" style="width:100%" data-act="ex_go">${_t('Losschicken!')}</button>`;
}
function exAnHTML() {
  const X = exM(), s = EX.an != null && EX_AN[EX.an] ? EX.an : -1, hat = s >= 0 && X.an.includes(EX_AN[s].k), nx = EX_ANF[X.ab];
  return `<h3>${_t('ANDENKEN {n}/{m}', { n: X.an.length, m: EX_AN.length })}</h3><p class="sub" style="margin-top:0">${s >= 0 ? (hat ? `<b style="font-weight:400;color:var(--gold)">${EX_AN[s].n}</b> – ${EX_AN[s].d}` : _t('Noch nicht gefunden.')) : nx ? _t('Unnütz, aber mit Liebe ausgesucht. {n} verschiedene geben +{f} Glücksmünzen.', { n: nx[0], f: nx[1] }) : _t('Alle gefunden! Unnütz, aber mit Liebe ausgesucht.')}</p>
  <div class="exan">${EX_AN.map((a, i) => { const h = X.an.includes(a.k); return `<button class="${s === i ? 'sel' : ''}" data-act="ex_an" data-i="${i}" aria-label="${h ? a.n : '???'}"><img src="${exAnURL(i, !h)}" alt=""></button>`; }).join('')}</div>`;
}
function openExpo(back) {
  if (back) EX.back = back; if (!petHero()) return; if (petLandeOn()) { toast(exWhy('lande'), '#ff6a5a'); sfx('deny'); return; }
  setState('menu'); showHud(false); const X = exM(), L = X.l.slice().sort((a, b) => a.t1 - b.t1), M = petM();
  if (!M.list.length) EX.r = -1;
  const links = `${L.length ? `<h3 style="margin-top:0">${_t('UNTERWEGS')}</h3>${L.map(exCardHTML).join('')}` : `<div class="box"><p class="sub" style="margin:0">${_t('Schick deine Begleiter allein in die Endlosen Lande. Sie bringen Gold, Material, Ausrüstung, Eier und Artefakte mit – auch wenn du nicht spielst.')}</p></div>`}`;
  showOverlay(`<div class="head"><h2>${_t('EXPEDITIONEN')}</h2><div class="hbtns"><button class="btn alt sm" data-act="ex_back">${_t('Zurück')}</button></div></div><div class="exscr"><div class="split"><div>${links}${portrait() ? '' : exAnHTML()}</div><div>${exWahlHTML()}${portrait() ? exAnHTML() : ''}</div></div></div>`, true);
  clearInterval(EX.tm); EX.tm = setInterval(exTick, 1000);
}
// laufende Anzeige: Balken und Restzeit; ändert sich etwas (Tagebuch, Rückkehr), neu aufbauen
function exTick() {
  const sc = panel.querySelector('.exscr'); if (!sc || ov.hidden) { clearInterval(EX.tm); EX.tm = null; return; }
  for (const el of sc.querySelectorAll('.excard[data-ex]')) {
    const e = exOf(el.dataset.ex); if (!e || el.dataset.sig === '1') continue; const p = exPet(e);
    if (exDone(e) || el.dataset.sig !== '0' + exTagebuch(e, p).length) { if (exDone(e)) { e.nt = 1; sfx('ach'); } const y = panel.scrollTop; openExpo(); panel.scrollTop = y; return; }
    el.querySelector('.pbar i').style.width = (clamp((Date.now() - e.t0) / (e.t1 - e.t0), 0, 1) * 100).toFixed(1) + '%'; el.querySelector('.exrest').textContent = _t('noch {t}', { t: petDur(e.t1 - Date.now()) });
  }
}
function exRe() { const y = panel.scrollTop; openExpo(); panel.scrollTop = y; }
ON.ex_open = id => { sfx('click'); openExpo(id || 'map'); };
ON.ex_back = () => { sfx('click'); clearInterval(EX.tm); EX.tm = null; EX.weg = null; if (EX.back === 'nest') openNest(); else if (EX.back === 'char') openChar('pet'); else { setState('map'); openMap(); } };
ON.ex_r = (id, b, i) => { EX.r = EX.r === i ? -1 : i; sfx('click'); exRe(); const w = $('exwer'); if (w && portrait()) w.scrollIntoView({ block: 'start' }); };
ON.ex_p = id => { EX.p = id; sfx('click'); exRe(); };
ON.ex_an = (id, b, i) => { EX.an = EX.an === i ? null : i; sfx('click'); exRe(); };
ON.ex_go = () => {
  const r = exSend(EX.p, EX.r); if (r.err) { toast(exWhy(r.err), '#ff6a5a'); sfx('deny'); exRe(); return; }
  const p = exPet(r.e); EX.r = -1; EX.p = null; sfx('ach'); petSnd('chirp'); toast(_t('{name} zieht los! Zurück um {t}.', { name: petName(p), t: petClock(r.e.t1 - Date.now()) }), '#79c24e'); openExpo(); panel.scrollTop = 0;
};
ON.ex_recallask = id => { EX.weg = id; sfx('click'); exRe(); };
ON.ex_recallno = () => { EX.weg = null; sfx('click'); exRe(); };
ON.ex_recall = id => { EX.weg = null; const e = exOf(id), p = e && exPet(e); if (exRecall(id)) { sfx('page'); toast(_t('{name} ist wieder da – mit leeren Pfoten.', { name: petName(p) }), '#e8b04a'); } exRe(); };
ON.ex_claim = id => {
  const r = exClaim(id); if (r.err) { toast(exWhy(r.err), '#ff6a5a'); sfx('deny'); exRe(); return; }
  const t = [_t('Beute von {name} verstaut.', { name: petName(r.p) })], m = EX_SLOT.indexOf(exM().n); if (r.d.box) t.push(_t('{n} in die Fundkiste am Weltentor', { n: r.d.box }));
  if (r.fate) t.push(_t('Andenken-Sammlung: +{n} Glücksmünzen', { n: r.fate })); if (m > 0) t.push(_t('Neuer Platz: Du kannst jetzt {n} Begleiter gleichzeitig losschicken!', { n: m + 1 }));
  // gleiche Reise noch einmal vorschlagen
  if (!petIsHurt(r.p)) { EX.r = r.e.r; EX.p = r.p.id; } sfx(r.f.a >= 0 || r.fate || m > 0 ? 'ach' : 'loot'); toast(t.join(' · '), '#79c24e'); exRe();
};
// Knöpfe: Karte → Mehr, Brutnest und Begleiter-Reiter (alle drei ruft js/pets.js auf)
function exBtn(back, cls) { const M = petM(); if (!M || !petHero() || !M.list.length) return ''; const n = exReady(); return `<button class="btn${n ? '' : ' alt'}${cls || ''}" data-act="ex_open" data-id="${back}"${n && back === 'map' ? ' style="order:-1"' : ''}>${_t('Expeditionen')}${n ? `<span class="badge">${_t('ZURÜCK')}</span>` : exM().l.length ? ` (${exM().l.length})` : ''}</button>`; }
