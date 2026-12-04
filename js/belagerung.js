'use strict';
/* =========================================================
   KLINGENHORT – Krieg der Kronen, Kapitel 4 „Belagerung“ (7.0). Bauplan: docs/KRIEG-DER-KRONEN.md
   Hängt sich über HOOK/ON (js/core.js) an js/krieg.js und js/kriegskarte.js.
   - Belagerung = Schlacht-Ziel 'belagerung' (KR_ZIEL) in drei Phasen:
       1. Tor brechen – quer über das Feld steht die Burgmauer (feste Hindernisse), in der Mitte das Burgtor (Gegner 'kr_tor', nur du
          kannst es einschlagen). Von der Mauer regnet es Pfeile (angekündigt wie jeder Beschuss), Verteidiger stehen vor der Mauer.
       2. Burghof halten – hinter dem Tor liegt der Hof (Kreis am Boden). Bleib darin, bis die Zeit abgelaufen ist; Feinde strömen nach.
       3. Feldherr – der Feldherr des Reichs tritt selbst an (stärker als ein Hauptmann). Besiegst du ihn, ist die Belagerung gewonnen.
   - Feldherren (FELDHERR): je Reich ein benannter Rivale. Er merkt sich, wie eure Begegnungen ausgingen, und steigt nach jeder
     Belagerung eine Stufe auf (mehr Leben, mehr Schaden) – ob er gewinnt oder verliert. Bis Stufe BEL_MAX.
   - Belagerungen beginnen auf der Kriegskarte: eine feindliche Festung, an die eine Provinz deiner Seite grenzt → „Festung belagern“.
     Festungen fallen nie; ein Sieg plündert sie (großer Lohn) und kostet das Reich eine Provinz neben der Festung.
   Spielstand: SAVE.meta.krieg.fh = { Reich: { lv, sg (deine Siege gegen ihn), nl (deine Niederlagen) } }; Feldzug auf der Kriegskarte mit auf: 2.
   Schnittstelle: FELDHERR, belFh(reich), belStart(), belUpd(dt, L), belHud(), belEnd(sieg), belFeldherr(reich)
   ========================================================= */

const BEL_MAX = 50, BEL_HOF = 25, BEL_TOR = 14;   // höchste Stufe der Feldherren · Sekunden im Burghof · Leben des Tors (× Grundleben)
const FELDHERR = {
  aurelien: { n: () => _t('Feldherrin Seraphine'), k: () => _t('Seraphine') },
  nordmark: { n: () => _t('Feldherr Bjarn Eisenfaust'), k: () => _t('Bjarn') },
  sylvara: { n: () => _t('Feldherr Thalor Dornhand'), k: () => _t('Thalor') },
  karth: { n: () => _t('Feldherrin Vex Aschenzunge'), k: () => _t('Vex') }
};
const BEL_RUF = [
  () => _t('„Du bist also der Söldner, von dem alle reden. Zeig mir, warum.“'),
  () => _t('„Letztes Mal hattest du Glück. Diesmal habe ich geübt.“'),
  () => _t('„Schon wieder du? Dann endet es wie beim letzten Mal.“')
];

/* ---------- Spielstand: Feldherren ---------- */
function belFix(d) {
  const o = {}, num = (v, max) => clamp(Math.floor(+v) || 0, 0, max);
  for (const r of Object.keys(FELDHERR)) { const s = d && typeof d === 'object' && d[r] && typeof d[r] === 'object' ? d[r] : {}; o[r] = { lv: num(s.lv, BEL_MAX), sg: num(s.sg, 1e6), nl: num(s.nl, 1e6) }; }
  return o;
}
HOOK.meta.push(m => { try { if (m.krieg) m.krieg.fh = belFix(m.krieg.fh); } catch (e) { if (m.krieg) m.krieg.fh = belFix(null); } });
function belFh(r) { const M = krM(); if (!M.fh) M.fh = belFix(null); return M.fh[r] || { lv: 0, sg: 0, nl: 0 }; }

/* ---------- Aufbau: Mauer, Tor, Hof ---------- */
const BEL = { ph: 0, tor: null, hof: null, ht: 0, vt: 0, pt: 0, fh: null, wall: [], ruf: '' };
function belStart() {
  const geo = KR.geo, F = REICHE[KR.foe], u = .8;
  BEL.ph = 1; BEL.ht = BEL_HOF; BEL.vt = 2; BEL.pt = 3; BEL.fh = null; BEL.wall = []; BEL.ruf = '';
  KR.vres = 0;   // Verstärkung der Verteidiger kommt hier aus belUpd (vor der Mauer, solange das Tor steht)
  // Mauer quer über das Feld, Lücke in der Mitte für das Tor
  const n = 15; for (let i = 0; i <= n; i++) {
    const v = i / n; if (Math.abs(v - .5) < .07) continue; const p = krPos(u, v);
    const o = { k: 'col', x: p.x, y: p.y, r: 8, solid: true, belw: 1, draw: (o, x, y) => belStein(x, y, F, geo.hz) }; obs.push(o); BEL.wall.push(o);
  }
  // das Tor: ein Gegner (nimmt Schaden), dazu ein festes Hindernis, solange es steht
  const p = krPos(u, .5), e = spawnEnemy('kr_tor', { x: p.x, y: p.y, instant: true });
  e.name = _t('Burgtor'); e.hp = e.maxHp = Math.round(e.maxHp * BEL_TOR); e.spd = 0; e.tor = 1; e.draw = belTorDraw; BEL.tor = e;
  BEL.torO = { k: 'col', x: p.x, y: p.y, r: 12, solid: true, draw: krLeer }; obs.push(BEL.torO);
  BEL.hof = krPos(.9, .5);
  // die Maschinen des Feindes stehen hinter der Mauer (Krieg: .93/.95) – Wachen gibt es hier keine
}
// Mauerstein im Farbton des Reichs (Zinne oben)
function belStein(x, y, F, hz) {
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 9, y + 3, 18, 3);
  ctx.fillStyle = '#4a4250'; ctx.fillRect(x - 8, y - 18, 16, 21); ctx.fillStyle = '#6a6274'; ctx.fillRect(x - 8, y - 18, 16, 3);
  ctx.fillStyle = '#5a5262'; ctx.fillRect(x - 8, y - 10, 16, 1); ctx.fillRect(x - 1, y - 18, 1, 8); ctx.fillRect(x + 3, y - 10, 1, 8);
  ctx.fillStyle = '#4a4250'; ctx.fillRect(x - 8, y - 22, 4, 4); ctx.fillRect(x - 2, y - 22, 4, 4); ctx.fillRect(x + 4, y - 22, 4, 4);
  ctx.fillStyle = F.c; ctx.fillRect(x - 8, y - 15, 16, 1);
}
function belTorDraw(e) {
  const x = Math.round(e.x - CX), y = Math.round(e.y - CY), F = REICHE[KR.foe], p = e.hp / e.maxHp;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 14, y + 2, 28, 3);
  ctx.fillStyle = '#3a3242'; ctx.fillRect(x - 15, y - 30, 30, 32);   // Torbogen
  ctx.fillStyle = WOOD[1]; ctx.fillRect(x - 11, y - 24, 22, 26); ctx.fillStyle = WOOD[2]; for (let i = 0; i < 4; i++) ctx.fillRect(x - 11 + i * 6, y - 24, 1, 26);
  ctx.fillStyle = '#2a2430'; ctx.fillRect(x - 11, y - 17, 22, 2); ctx.fillRect(x - 11, y - 7, 22, 2);   // Eisenbänder
  if (p < .66) { ctx.fillStyle = '#120c10'; ctx.fillRect(x - 3, y - 14, 5, 7); }   // Risse
  if (p < .33) { ctx.fillRect(x + 4, y - 22, 3, 9); ctx.fillRect(x - 8, y - 4, 6, 3); }
  ctx.fillStyle = F.c; ctx.fillRect(x - 15, y - 30, 30, 2);
  if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(x - 11, y - 24, 22, 26); }
  const w = 30; ctx.fillStyle = '#000'; ctx.fillRect(x - w / 2 - 1, y - 38, w + 2, 4); ctx.fillStyle = '#c8463c'; ctx.fillRect(x - w / 2, y - 37, Math.max(0, Math.round(w * p)), 2);
  if (BEL.ph === 1 && !KR.aus) ptext(_t('TOR'), x, y - 46 + Math.round(Math.sin(T * 4) * 1.5), '#ffd24a', 6);
}
// Burghof am Boden (Phase 2)
function belHofDraw() {
  if (!KR.on || KR.ziel !== 'belagerung' || BEL.ph !== 2 || !BEL.hof) return;
  const x = BEL.hof.x - CX, y = BEL.hof.y - CY, r = 46, drin = Math.hypot(P.x - BEL.hof.x, (P.y - BEL.hof.y) * 1.6) < r;
  ctx.save(); ctx.globalAlpha = .35 + .12 * Math.sin(T * 4); ctx.strokeStyle = drin ? '#79c24e' : '#ffd24a'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.ellipse(x, y, r, r * .62, 0, 0, 7); ctx.stroke(); ctx.restore();
  ptext(_t('BURGHOF'), Math.round(x), Math.round(y - r * .62 - 6), drin ? '#79c24e' : '#ffd24a', 6);
}
const BEL_DG = { y: -1e9 + 1, draw: belHofDraw };
HOOK.draw.push(list => { if (KR.on && KR.ziel === 'belagerung' && BEL.ph === 2) list.push(BEL_DG); });

/* ---------- Ablauf ---------- */
function belUpd(dt, L) {
  const F = REICHE[KR.foe];
  if (BEL.tor && !BEL.tor.dead) { BEL.tor.x = BEL.torO.x; BEL.tor.y = BEL.torO.y; BEL.tor.kbx = BEL.tor.kby = 0; }
  krMoral(-.25 * dt);
  if (BEL.ph === 1) {
    // Pfeile von der Mauer (angekündigt), Verteidiger vor der Mauer
    if ((BEL.pt -= dt) <= 0) { BEL.pt = rnd(3, 4.2); krShot('pfeil', P.x + P.vx * .3 + rnd(-10, 10), P.y + P.vy * .3 + rnd(-8, 8), { team: KR.foe }); }
    if ((BEL.vt -= dt) <= 0) { BEL.vt = rnd(2.6, 3.4); if (KR.nF < KR_SIDE) { const p = krPos(.74, rnd(.15, .85)), e = krFoe(pick(F.einh), p.x, p.y); if (e) e.kr.hold = .6; } }
    if (!BEL.tor || BEL.tor.dead || BEL.tor.hp <= 0) belTorFall();
  } else if (BEL.ph === 2) {
    if ((BEL.vt -= dt) <= 0) { BEL.vt = rnd(2, 2.8); if (KR.nF < KR_SIDE) { const p = krPos(.98, rnd(.2, .8)), e = krFoe(pick(F.einh), p.x, p.y); if (e) e.kr.hold = .85; } }
    if (Math.hypot(P.x - BEL.hof.x, (P.y - BEL.hof.y) * 1.6) < 46) BEL.ht -= dt;
    if (BEL.ht <= 0) belFeldherr();
  } else if (BEL.ph === 3) {
    if ((BEL.vt -= dt) <= 0) { BEL.vt = rnd(3.5, 4.5); if (KR.nF < KR_SIDE - 2) { const p = krPos(.98, rnd(.2, .8)), e = krFoe(pick(F.einh), p.x, p.y); if (e) e.kr.hold = .85; } }
  }
}
function belTorFall() {
  if (BEL.ph !== 1) return;
  BEL.ph = 2; if (BEL.torO) BEL.torO.dead = true; BEL.torO.solid = false;
  krMoral(15); shake(7); sfx('boom'); krRauch(BEL.torO.x, BEL.torO.y, 8); krDecal('krater', BEL.torO.x, BEL.torO.y, 16);
  for (let i = 0; i < 18; i++) part(BEL.torO.x, BEL.torO.y, rnd(2, 14), rnd(-90, 90), rnd(-50, 50), rnd(40, 120), pick(WOOD), rnd(.4, 1), 2);
  banner(_t('DAS TOR IST GEBROCHEN'), _t('Halte den Burghof {n} Sekunden!', { n: BEL_HOF }));
  for (const u of KR.al) u.kr.hold = Math.max(u.kr.hold, .82);   // dein Heer stürmt durchs Tor
}
// Phase 3: der Feldherr des Reichs tritt an – stärker mit jeder Stufe
function belFeldherr() {
  if (BEL.ph === 3) return; BEL.ph = 3;
  const F = REICHE[KR.foe], FH = FELDHERR[KR.foe], R = belFh(KR.foe), L = KR.list;
  if (krCount() >= KR_CAP) { const o = L.find(q => !q.ally && !q.kr.wache && q !== BEL.tor); if (o) o.dead = true; }
  const p = krPos(.97, .5), e = krFoe(F.hpt, p.x, p.y); if (!e) { BEL.ph = 2; BEL.ht = .5; return; }
  const lv = R.lv; e.name = FH.n(); e.sc = (e.sc || 1) * 1.25; e.hp = e.maxHp = Math.round(e.maxHp * (9 + 1.2 * lv)); e.atk = Math.round(e.atk * (1 + .08 * lv)); e.kr.hold = .6; e.kr.mt = 2; e.fhLv = lv;
  KR.hpt = e; BEL.fh = e;
  BEL.ruf = BEL_RUF[R.sg + R.nl === 0 ? 0 : R.sg >= R.nl ? 1 : 2]();
  banner(FH.n().toLocaleUpperCase(LOCALE) + (lv ? ' · ' + _t('STUFE {n}', { n: lv + 1 }) : ''), BEL.ruf); shake(5); sfx('spec');
}
// Anzeige oben (aus krHud): Text, Name des Balkens, Füllung, Farbe
function belHud() {
  const F = REICHE[KR.foe];
  if (BEL.ph === 1) return { t: _t('BRICH DAS TOR'), zl: _t('TOR'), zp: BEL.tor ? Math.max(0, BEL.tor.hp) / BEL.tor.maxHp : 0, zc: F.c };
  if (BEL.ph === 2) { const s = Math.max(0, Math.ceil(BEL.ht)); return { t: _t('HALTE DEN BURGHOF · {n} S', { n: s }), zl: _t('HOF'), zp: 1 - BEL.ht / BEL_HOF, zc: '#79c24e' }; }
  const e = BEL.fh; return { t: _t('BESIEGE: {name}', { name: FELDHERR[KR.foe].n().toLocaleUpperCase(LOCALE) }), zl: FELDHERR[KR.foe].k().toLocaleUpperCase(LOCALE), zp: e ? Math.max(0, e.hp) / e.maxHp : 0, zc: F.c };
}
// Ende einer Belagerung (aus krEnd): der Feldherr merkt es sich und steigt auf → Text fürs Ergebnis
function belEnd(win) {
  if (KR.ziel !== 'belagerung') return null;
  const R = belFh(KR.foe), FH = FELDHERR[KR.foe], lv0 = R.lv;
  if (win) R.sg++; else R.nl++;
  R.lv = Math.min(BEL_MAX, R.lv + 1); stat(win ? 'belWin' : 'belLoss');
  return win ? _t('{name} ist geschlagen – und kommt stärker zurück (Stufe {n}).', { name: FH.n(), n: R.lv + 1 })
    : BEL.ph === 3 ? _t('{name} hält die Burg und steigt auf (Stufe {n}).', { name: FH.n(), n: R.lv + 1 }) : _t('Die Burg hält. {name} steigt auf (Stufe {n}).', { name: FH.n(), n: R.lv + 1 });
}
HOOK.kill.push(e => { if (e && e.tor && KR.on && KR.ziel === 'belagerung') belTorFall(); });
HOOK.loot.push(e => { if (e && e.tor) { const c = corpses[corpses.length - 1]; if (c && c.x === e.x && c.y === e.y) corpses.pop(); } });

/* ---------- Chronik: die Rivalen ---------- */
function belRivalenHTML() {
  return Object.keys(FELDHERR).filter(r => REICHE[r].aktiv).map(r => {
    const R = belFh(r), FH = FELDHERR[r], C = REICHE[r];
    const st = R.sg + R.nl ? _t('Stufe {n} · deine Siege {s} · deine Niederlagen {l}', { n: R.lv + 1, s: R.sg, l: R.nl }) : _t('Noch keine Begegnung – hinter den Mauern der Festung von {reich}.', { reich: esc(C.n) });
    return `<div class="row krrow" style="cursor:default"><div class="ic"><img src="${iconURL(['pa', 'kr_w_' + r])}" alt=""></div><div><div class="nm" style="color:${C.c}">${esc(FH.n())} · ${esc(C.n)}</div><div class="st">${st}</div></div></div>`;
  }).join('');
}

/* ---------- Handbuch ---------- */
function hbBelagerung() {
  HB.chap = 'krieg';
  E('krieg:belagerung', _t('Belagerung und Feldherren'), { ic: ['pa', 'kr_schild'], kw: 'belagerung burg festung tor mauer burghof feldherr feldherrin rivale rivalen stufe plündern seraphine bjarn thalor vex', see: ['krieg:karte', 'krieg:ziele'], go: ['kkarte'],
    s: _t('Eine Festung fällt nie – aber du kannst sie belagern und plündern.'),
    b: () => hUl([_t('Auf der Kriegskarte: Tippe eine feindliche Festung an, an die eine Provinz deiner Seite grenzt, und wähle „Festung belagern“.'), _t('Phase 1 – Tor brechen: Vor der Mauer stehen Verteidiger, von oben regnet es Pfeile. Nur du kannst das Tor einschlagen.'), _t('Phase 2 – Burghof halten: Bleib {n} Sekunden im markierten Hof hinter dem Tor. Die Zeit läuft nur, solange du drinstehst.', { n: BEL_HOF }), _t('Phase 3 – Feldherrin oder Feldherr des Reichs: Besiegst du sie, ist die Festung geplündert. Das Reich verliert eine Provinz neben der Festung.')])
      + hH(_t('FELDHERREN')) + hUl([_t('Jedes Reich hat eine Feldherrin oder einen Feldherrn. Sie erinnern sich an jede Begegnung und steigen nach jeder Belagerung eine Stufe auf – mehr Leben, mehr Schaden. Auch wenn sie gewinnen.'), _t('Wie es zwischen dir und den Feldherren steht, zeigt die Chronik der Kronen.')]) });
}
if (typeof HB_BUILD !== 'undefined') HB_BUILD.push(['krieg3', hbBelagerung]);
