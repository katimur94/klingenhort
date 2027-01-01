// Begleiter-Expeditionen (7.4, js/expedition.js) und Seltenheits-Zeichen: Regeln, Spielstand, Bedienung mit echten Klicks (hoch und quer)
// Aufruf: node expedition.js [ausgabeordner]   (BASE = Adresse des Spiels)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/klingenhort-test/expedition';
const BASE = (process.env.BASE || 'http://localhost:8777/').replace(/\/?$/, '/');
const fails = [], ok = (c, msg) => { if (!c) fails.push(msg); console.log((c ? '  ok   ' : '  FAIL ') + msg); };
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const [name, w, h] of [['hoch', 390, 844], ['quer', 844, 390]]) {
    console.log('Expeditionen – ' + name);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'de-DE' }), page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(BASE + 'index.html'); await page.waitForFunction(() => typeof openExpo === 'function' && typeof loadAll === 'function'); await page.waitForTimeout(800);
    const ev = (f, a) => page.evaluate(f, a), shot = n => page.screenshot({ path: `${OUT}/${name}-${n}.png` });
    await ev(() => {
      localStorage.clear(); loadAll(); const c = newChar('knight', 'Reiseleiterin', 'normal', false); c.lv = 40; c.act = 5; c.maxAct = 5; c.story = {}; for (let i = 1; i <= 12; i++) c.story['a' + i] = 1;
      SAVE.chars.push(c); activateChar(0); SAVE.meta.hide.intro = true; SAVE.meta.seenVer = VERSION; for (const a of ACH) SAVE.meta.ach[a.id] = 1;
      P.gold = 1000; P.map = genMap(5); const M = petM(); M.first = M.intro = true;
      for (const [s, l, n] of [['drache', 90, 'Funki'], ['pinguin', 40, 'Frosti'], ['maus', 3, 'Krümel'], ['eule', 20, 'Uhu']]) petGive(s, { lv: l, nm: n }); for (const p of M.list) p.nw = 0; M.act = M.list[0].id; saveChar(); persist(); openMap();
      window.__id = n => petM().list.find(p => p.nm === n).id; window.__p = n => petM().list.find(p => p.nm === n);
      window.__vor = (n, ms) => { const e = exOf(__id(n)); const d = ms == null ? e.t1 - Date.now() + 1000 : ms; e.t0 -= d; e.t1 -= d; };
    });
    if (name === 'hoch') {
      /* ---------- Regeln ---------- */
      const Z = await ev(() => { const A = EX_R.map((_, r) => exZiel(r, 20000)), B = EX_R.map((_, r) => exZiel(r, 20000)), C = EX_R.map((_, r) => exZiel(r, 20001)); return { gleich: JSON.stringify(A) === JSON.stringify(B), neu: A.filter((a, i) => a.cx !== C[i].cx || a.cy !== C[i].cy).length, ok: A.every(z => LANDE_BIOMES[z.biome] && z.name), tief: A.every((z, i) => !i || z.depth > A[i - 1].depth), welt: A.every(z => lRegAtC(z.cx, z.cy).biome === z.biome) }; });
      ok(Z.gleich && Z.neu === 5 && Z.ok && Z.tief && Z.welt, 'Ziele: fest für den Tag, jeden Tag andere, echte Gegenden der Welt, jede Route tiefer');
      const C = await ev(() => { const z = exZiel(2), p = __p('Frosti'), a = exChance(p, 2, z), q = Object.assign({}, p, { lv: 80 }), b = exChance(q, 2, z), s = exChance(Object.assign({}, p, { lv: 15 }), 4, exZiel(4)); const eis = { biome: 'schnee', depth: .1 }, glut = { biome: 'lava', depth: .1 }; return { a, b, s, heim: exHeim(p, eis), fremd: exHeim(p, glut), h: exChance(Object.assign({}, p, { lv: 25 }), 2, eis) - exChance(Object.assign({}, p, { lv: 25 }), 2, glut) }; });
      ok(C.b > C.a && C.b <= .98 && C.s >= .1 && C.s < .4, `höheres Level → bessere Chance (${C.a.toFixed(2)} → ${C.b.toFixed(2)}), schwere Route ${C.s.toFixed(2)}`);
      ok(C.heim && !C.fremd && Math.abs(C.h - .1) < .001, 'Heimvorteil: Pinguin im Schnee +10 %, in der Lava nicht');
      const E = await ev(() => ({ jung: exSend(__id('Krümel'), 2).err, falsch: exSend('gibtsnicht', 0).err }));
      ok(E.jung === 'lv' && E.falsch === 'pet', 'zu junger und unbekannter Begleiter können nicht los');
      const S = await ev(() => { computeStats(); const d0 = petActive() && petActive().nm, r = exSend(__id('Funki'), 2), zweit = exSend(__id('Uhu'), 0).err, nochmal = (exM().n = 20, exSend(__id('Funki'), 0).err); return { ok: r.ok, h: (r.e.t1 - r.e.t0) / 3600e3, d0, akt: petActive(), act: petM().act, zweit, nochmal }; });
      ok(S.ok && S.h === 4 && S.d0 === 'Funki' && !S.akt && !S.act, 'Losschicken: 4 Stunden, der aktive Begleiter kämpft nicht mehr mit');
      ok(S.zweit === 'voll' && S.nochmal === 'weg', 'nur ein Platz am Anfang, niemand reist doppelt');
      const W = await ev(() => { const M = petM(), p = __p('Funki'), n = M.list.length, i = M.list.indexOf(p); ON.petact(p.id); const act = M.act; petView = p.id; P.mats.erz = 10; openChar('pet', 'map'); ON.petfeed('erz'); return { act, ex: petExport(i), n: M.list.length === n, zucht: petBreedWhy(p), erz: P.mats.erz, txt: panel.textContent.includes('AUF EXPEDITION'), frei: panel.querySelector('[data-act="petrel"]').disabled, mit: !!panel.querySelector('[data-act="petact"]'), claim: exClaim(p.id).err }; });
      ok(!W.act && W.ex === null && W.n && W.zucht && W.erz === 10 && W.txt && W.frei && !W.mit && W.claim === 'weg', 'unterwegs: nicht mitnehmen, tauschen, züchten, füttern, freilassen; Beute erst nach der Rückkehr');
      const T = await ev(() => { ON.tr_open('send|map'); TRD.mode = 'pet'; trShow(); const b = [...panel.querySelectorAll('[data-act="tr_ask"][data-id^="p:"]')]; return { weg: b[0].disabled, da: b[1].disabled }; });
      ok(T.weg && !T.da, 'Tauschen: wer unterwegs ist, kann nicht verschenkt werden');
      const Tb = await ev(() => { const e = exOf(__id('Funki')), p = exPet(e), r = []; for (let i = 0; i < 4; i++) { r.push(exTagebuch(e, p).length); e.t0 -= 3600e3; e.t1 -= 3600e3; } return { r, leer: exTagebuch(e, p).some(x => /\{|undefined/.test(x.s)) }; });
      ok(Tb.r.join() === '1,2,3,4' && !Tb.leer, 'Reisetagebuch wächst mit dem Weg (1–4 Einträge)');
      const R = await ev(() => { const e = exOf(__id('Funki')); __vor('Funki'); let i = 0; while (mulberry(e.sd)() > .05) e.sd = ++i; const f = exResolve(e), g = JSON.stringify(f), f2 = JSON.stringify(exResolve(e)); return { ok: f.ok, gleich: g === f2, n: f.l.length, gold: f.l[0].t === 'gold' && f.l[0].n > 0, gut: f.l.every(lEntryOk), xp: f.xp }; });
      ok(R.ok === 1 && R.gleich && R.n >= 2 && R.gold && R.gut && R.xp > 0, `Ergebnis steht beim ersten Ansehen fest (${R.n} Einträge, +${R.xp} EP)`);
      const L = await ev(() => { persist(); const v = JSON.stringify(exM()); loadAll(); activateChar(0); return { gleich: JSON.stringify(exM()) === v, act: petM().act }; });
      ok(L.gleich && !L.act, 'Speichern und Laden ändert nichts an der Expedition');
      const K = await ev(() => { const e = exOf(__id('Funki')), f = e.f; f.an = 'ente'; f.dup = 0; f.a = exArte(exGegend(e.cx, e.cy)); const a = f.a, g0 = P.gold, p = __p('Funki'), x0 = p.lv * 1e9 + p.xp, n0 = exM().n, a0 = arteFound(), gold = f.l[0].n; const r = exClaim(e.id); return { ok: r.ok, gold: P.gold >= g0 + gold, xp: p.lv * 1e9 + p.xp > x0, n: exM().n === n0 + 1, weg: petAway(p), act: petM().act === p.id, a: a >= 0 && aHas(a) && arteFound() === a0 + 1, an: exM().an.join(), st: SAVE.meta.stats.expo, doppelt: exClaim(e.id).err }; });
      ok(K.ok && K.gold && K.xp && K.n && !K.weg && K.act, 'Abholen: Gold, Erfahrung, Zähler – und der Begleiter läuft wieder mit');
      ok(K.a && K.an === 'ente' && K.st === 1 && !!K.doppelt, 'Artefakt und Andenken landen in der Sammlung, doppelt abholen geht nicht');
      const B = await ev(() => { const r = exSend(__id('Frosti'), 1), e = r.e; __vor('Frosti'); e.sd = 0; while (mulberry(e.sd)() < .985) e.sd++; const f = exResolve(e), ei = f.l.some(x => x.t === 'egg'); const c = exClaim(e.id); return { ok: f.ok, a: f.a, ei, hurt: petIsHurt(__p('Frosti')), min: (__p('Frosti').hurt - Date.now()) / 60000, weg: exSend(__id('Frosti'), 0).err }; });
      ok(B.ok === 0 && B.a === -1 && !B.ei && B.hurt && B.min < 60 && B.weg === 'hurt', `Rückschlag: weder Ei noch Artefakt, kurze Pause (${Math.round(B.min)} min)`);
      const AN = await ev(() => { const X = exM(), f0 = P.fate || 0; X.an = ['ente', 'socke', 'topf']; X.ab = 0; const a = exAnPay(); X.an.push('krone'); const b = exAnPay(), c = exAnPay(); return { a, b, c, f: (P.fate || 0) - f0 }; });
      ok(AN.a === 0 && AN.b === 5 && AN.c === 0 && AN.f === 5, 'vier verschiedene Andenken geben einmal 5 Glücksmünzen');
      const RC = await ev(() => { const id = __id('Uhu'); exSend(id, 0); const n = exM().n, r = exRecall(id); return { r, weg: petAway(__p('Uhu')), n: exM().n === n }; });
      ok(RC.r && !RC.weg && RC.n, 'Zurückrufen: sofort zu Hause, zählt nicht als Expedition');
      const V = await ev(() => {
        const pets = { list: petM().list }, id = __id('Uhu'), now = Date.now();
        const a = exFix(null, pets), b = exFix({ n: 'x', l: [{ id: 'weg', r: 0 }, { id, r: 9 }, { id, r: 1, t0: now, t1: now + 999 * 3600e3, f: { l: [{ t: 'quatsch' }, null], a: 1e9, an: 'nix' } }, { id, r: 0 }], an: ['ente', 'ente', 'nix'], ab: 99 }, pets);
        return { a: a.l.length === 0 && a.n === 0, n: b.l.length, h: (b.l[0].t1 - now) / 3600e3, f: b.l[0].f.l.length === 0 && b.l[0].f.a === -1 && b.l[0].f.an === '', an: b.an.length, ab: b.ab };
      });
      ok(V.a && V.n === 1 && V.h <= 2.001 && V.f && V.an === 1 && V.ab === 3, 'alte und kaputte Spielstände: aufgeräumt, verstellte Uhr höchstens eine Routenlänge');
      const SL = await ev(() => [0, 4, 5, 19, 20].map(n => { exM().n = n; return exSlots(); }).join());
      ok(SL === '1,1,2,2,3', 'Plätze: 1, nach 5 zwei, nach 20 drei');
      // viele Reisen: Erfolgsquote passt zur Anzeige, Beute immer gültig, Eier und Artefakte kommen vor
      const Q = await ev(() => { exM().n = 20; const p = __p('Uhu'), c = exChance(p, 2, exZiel(2)); let w = 0, ei = 0, ar = 0, bad = 0; const N = 400; for (let i = 0; i < N; i++) { const r = exSend(p.id, 2); if (r.err) { bad++; break; } r.e.sd = Math.imul(i + 1, 2654435761) >>> 0; __vor('Uhu'); const f = exResolve(r.e); w += f.ok; if (f.l.some(x => x.t === 'egg')) ei++; if (f.a >= 0) ar++; if (!f.l.every(lEntryOk)) bad++; exM().l = exM().l.filter(e => e.id !== p.id); } return { c, w: w / N, ei: ei / N, ar: ar / N, bad }; });
      ok(!Q.bad && Math.abs(Q.w - Q.c) < .08 && Q.ei > .03 && Q.ar > .03, `400 Reisen: Erfolg ${(Q.w * 100).toFixed(0)} % (angezeigt ${(Q.c * 100).toFixed(0)} %), Ei ${(Q.ei * 100).toFixed(0)} %, Artefakt ${(Q.ar * 100).toFixed(0)} %`);
      /* ---------- Seltenheits-Zeichen ---------- */
      const F = await ev(() => { const its = [0, 1, 2, 3, 4, 5, 6].map(rar => ({ slot: 'weapon', base: 'sword', form: 'lang', tier: 2, rar, aff: {}, gems: [], up: 0, sockets: 0 })); SAVE.meta.settings.rarz = false; const a = its.map(itemIconURL); SAVE.meta.settings.rarz = true; const b = its.map(itemIconURL); SAVE.meta.settings.rarz = false; const c = its.map(itemIconURL); return { gleich0: a[0] === b[0], anders: a.slice(1).every((u, i) => u !== b[i + 1]), zurueck: a.join() === c.join(), formen: new Set(RARZ.slice(1).map(z => z.join())).size }; });
      ok(F.gleich0 && F.anders && F.zurueck && F.formen === 6, 'Seltenheits-Zeichen: sechs verschiedene Formen, aus = alte Bilder');
      await ev(() => { exM().l = []; exM().n = 0; exM().an = []; for (const p of petM().list) p.hurt = 0; petM().act = __id('Funki'); persist(); });
    }
    /* ---------- Bedienung ---------- */
    await ev(() => { openMap(); showMapMore(); }); await page.locator('[data-act="ex_open"]').tap(); await page.waitForTimeout(150);
    ok(await ev(() => !!panel.querySelector('.exscr') && panel.querySelectorAll('[data-act="ex_r"]').length === 5), 'Karte → Mehr → Expeditionen öffnet die Auswahl mit fünf Routen'); await shot('1-auswahl');
    await page.locator('[data-act="ex_r"][data-i="1"]').tap(); await page.waitForTimeout(150);
    const gr = await ev(() => [...panel.querySelectorAll('.exscr button')].filter(b => !b.disabled && b.offsetParent && (b.getBoundingClientRect().height < 43.5 || b.getBoundingClientRect().width < 43.5)).map(b => b.dataset.act + ' ' + Math.round(b.getBoundingClientRect().width) + '×' + Math.round(b.getBoundingClientRect().height)));
    ok(!gr.length, 'alle Knöpfe mindestens 44 px' + (gr.length ? ': ' + gr.slice(0, 4).join(', ') : ''));
    ok(await ev(() => panel.querySelector(`[data-act="ex_p"][data-id="${__id('Krümel')}"]`).disabled), 'zu junge Begleiter sind gesperrt'); await shot('2-wer');
    await page.locator(`[data-act="ex_p"][data-id="${await ev(() => __id('Frosti'))}"]`).tap(); await page.locator('[data-act="ex_go"]').tap(); await page.waitForTimeout(200);
    ok(await ev(() => petAway(__p('Frosti')) && panel.querySelectorAll('.excard').length === 1 && panel.querySelector('.exrest').textContent.includes('2 h')), 'Losschicken-Knopf: Frosti ist unterwegs, Restzeit steht da'); await shot('3-unterwegs');
    ok(await ev(() => panel.scrollWidth <= panel.clientWidth + 1), 'nichts ragt seitlich heraus');
    await page.locator('[data-act="ex_recallask"]').tap(); ok(await page.locator('[data-act="ex_recall"]').count() === 1, 'Zurückrufen fragt erst nach'); await page.locator('[data-act="ex_recallno"]').tap();
    await ev(() => __vor('Frosti')); await page.waitForTimeout(1400);
    ok(await page.locator('.excard.da [data-act="ex_claim"]').count() === 1, 'kommt er zurück, erscheint der Reisebericht von selbst'); await shot('4-bericht');
    await page.locator('[data-act="ex_claim"]').tap(); await page.waitForTimeout(200);
    ok(await ev(() => exM().n === 1 && !exM().l.length && !petAway(__p('Frosti'))), '„Alles nehmen“: Beute verstaut'); await shot('5-danach');
    await page.locator('[data-act="ex_an"]').first().tap(); await page.locator('[data-act="ex_back"]').tap(); await page.waitForTimeout(150); ok(await ev(() => state === 'map'), 'Zurück führt auf die Karte');
    // Meldung und Abzeichen, wenn jemand heimkommt, während man woanders ist
    await ev(() => { exSend(__id('Uhu'), 0); __vor('Uhu'); exMelden(); });
    ok(await ev(() => $('toast').textContent.includes('Uhu') && exOf(__id('Uhu')).nt === 1), 'Hinweis: „Uhu ist zurück“, genau einmal'); await ev(() => showMapMore());
    ok(await page.locator('[data-act="ex_open"] .badge').count() === 1, 'Abzeichen ZURÜCK am Knopf');
    await ev(() => openNest('map')); ok(await page.locator('.nestscr [data-act="ex_open"]').count() === 1, 'Knopf auch im Brutnest'); await page.locator('.nestscr [data-act="ex_open"]').tap(); await page.locator('[data-act="ex_back"]').tap(); await page.waitForTimeout(100); ok(await ev(() => !!panel.querySelector('.nestscr')), 'von dort zurück ins Brutnest');
    await ev(() => { exClaim(__id('Uhu')); SAVE.meta.settings.rarz = false; showSettings('title'); }); await page.locator('[data-act="rarz"]').tap(); ok(await ev(() => SAVE.meta.settings.rarz === true), 'Einstellungen: Seltenheits-Zeichen schaltbar');
    await ev(() => { P.bag.length = 0; for (let r = 0; r < 5; r++) P.bag.push(makeItem({ slot: 'weapon', base: 'sword', tier: 3, rar: r })); P.bag.push(makeMythic()); setState('map'); selItem = null; openChar('gear', 'map'); panel.scrollTop = 9999; }); await page.waitForTimeout(200); await shot('6-zeichen');
    await ev(() => { P.map.pos = { r: 0, i: 0 }; startRoom('kampf', 1); G.waves = [{ list: [] }]; G.pending = []; enemies = []; for (let r = 1; r < 5; r++) pickups.push({ k: 'loot', it: makeItem({ slot: 'weapon', base: 'sword', tier: 3, rar: r }), x: P.x - 60 + r * 26, y: P.y + 26, z: 0, vz: 0, vx: 0, vy: 0, t: 0 }); }); await page.waitForTimeout(500); await shot('7-boden');
    ok(!errs.length, 'keine Fehler in der Konsole' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await browser.close();
  console.log(fails.length ? `${fails.length} Fehler` : 'Expeditionen: alles ok'); process.exit(fails.length ? 1 : 0);
})();
