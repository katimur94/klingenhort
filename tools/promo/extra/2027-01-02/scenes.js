// Aufnahmen für den Tages-Clip 02.01.2027 – Wette „Wer bringt die beste Beute? 1, 2 oder 3“ (Begleiter-Expeditionen aus 7.4), alles echte Bildschirme (js/expedition.js):
// drei Begleiter mit gleichem Level gehen gleichzeitig auf dieselbe 12-Stunden-Reise (dritter Platz ab 20 Expeditionen).
// lauf: die drei Karten unterwegs, 12 Stunden im Zeitraffer · zurueck1–3: echte Reiseberichte, Beute echt gewürfelt (exResolve, Zufall fest über SEED)
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-0102 BASE=http://localhost:8766/ SEED=5 node scenes.js [assets,wuerfeln,lauf,zurueck]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-0102', BASE = process.env.BASE || 'http://localhost:8766/', SEED = +process.env.SEED || 1;
const WER = [['fuchs', 'Flitz'], ['drache', 'Funki'], ['eule', 'Uhu']];
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 102, base: BASE }), { ev, page } = R;
  if (R.want('assets')) await R.assets();
  await ev(WER => {
    activateChar(0); P.lv = 60; P.map = genMap(5); computeStats(); const M = petM(); M.first = M.intro = true; M.list.length = 0; M.act = null;
    Math.random = mulberry(7); for (const [s, n] of WER) petGive(s, { lv: 80, nm: n }); for (const p of M.list) p.nw = 0; exM().n = 20; clearInterval(EX.tm);
    window.__los = seed => { const X = exM(); X.l = []; X.an = []; X.n = 20; return petM().list.map((p, i) => { const e = exSend(p.id, 4).e; e.sd = mulberry(seed * 1000 + i)() * 4294967296 >>> 0; return e; }); };
    window.__neu = () => { openExpo('map'); clearInterval(EX.tm); panel.scrollTop = 0; panel.querySelector('.exscr').style.paddingTop = '90px'; };
    window.__fertig = () => { for (const e of exM().l) { const D = e.t1 - e.t0; e.t1 = Date.now() - 1; e.t0 = e.t1 - D; } };
    window.__k = (c, sel) => { const el = sel ? c.querySelector(sel) : c, r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  }, WER);
  if (R.want('wuerfeln')) for (let s = 1; s <= 8; s++) console.log(s, JSON.stringify(await ev(s => { Math.random = mulberry(s); const L = __los(s); __fertig(); return L.map(e => { const f = exResolve(e); return [petName(exPet(e)), Math.round(exChance(exPet(e), 4, exGegend(e.cx, e.cy)) * 100) + '%', f.ok, ...f.l.map(x => (x.n > 1 ? x.n + 'x' : '') + lName(x)), f.a >= 0 ? 'ART ' + arteDef(f.a).name : '', f.an]; }); }, s)));
  const snap = (d, n, clip) => page.screenshot({ path: `${d}/${n}.jpg`, type: 'jpeg', quality: 92, clip });
  const karte = i => ev(i => { const e = exM().l[i], c = panel.querySelector(`[data-ex="${e.id}"]`); c.scrollIntoView({ block: 'start' }); panel.scrollTop -= 90; return { k: __k(c), s: __k(c, '.exsc') }; }, i);
  const cl = r => ({ x: r[0], y: r[1], width: r[2], height: r[3] });
  if (R.want('lauf')) {
    const info = await ev(s => { const L = __los(s); window.__D = L[0].t1 - L[0].t0; const z = exGegend(L[0].cx, L[0].cy); return { ort: z.name, biom: LANDE_BIOMES[z.biome].n, namen: L.map(e => petName(exPet(e))), ch: L.map(e => exChance(exPet(e), 4, z)), lv: L.map(e => exPet(e).lv) }; }, SEED);
    for (let j = 0; j < 3; j++) { const d = R.dir('lauf' + (j + 1));
      for (let i = 0; i < 48; i++) {   // Landschaft und Laufbild je Bild von Hand gestellt (ruckelfrei), 48 Bilder = eine nahtlose halbe Runde
        await ev(([i]) => { const t = Date.now(); for (const e of exM().l) { e.t0 = t - __D * .4; e.t1 = e.t0 + __D; } __neu(); for (const s of panel.querySelectorAll('.exsc')) { s.querySelector('.exort').style.visibility = 'hidden'; const p = s.querySelector('.spr'); s.style.animation = 'none'; s.style.backgroundPosition = `-${(i * 5) % 480}px 0`; p.style.animation = 'none'; p.style.backgroundPositionX = `-${parseFloat(p.style.width) * (Math.floor(i / 4) % 4)}px`; } }, [i]);
        const r = await karte(j); await snap(d, String(i).padStart(4, '0'), cl(r.s)); } }
    fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info)); console.log(JSON.stringify(info));
  }
  if (R.want('zurueck')) {
    const inf = await ev(s => { Math.random = mulberry(s);   /* jede Aufnahme gleich */ const L = __los(s); __fertig(); __neu(); return L.map(e => { const f = exResolve(e); return { n: petName(exPet(e)), ok: f.ok, l: f.l.map(x => [x.t, x.n || 1, lName(x)]), a: f.a >= 0 ? arteDef(f.a).name : '', an: f.an }; }); }, SEED);
    for (let j = 0; j < 3; j++) { const d = R.dir('zurueck' + (j + 1));
      for (let i = 0; i < 24; i++) {
        await ev(i => { for (const s of panel.querySelectorAll('.exsc .expt')) { s.style.animation = 'none'; s.style.transform = `translate(-50%,-${Math.round(Math.abs(Math.sin(i / 24 * 6.283)) * 7)}px)`; const p = s.querySelector('.spr'); p.style.animation = 'none'; p.style.backgroundPositionX = `-${parseFloat(p.style.width) * (Math.floor(i / 6) % 4)}px`; } }, i);
        const r = await karte(j); if (!i) { inf[j].k = r.k; inf[j].b = await ev(j => { const c = panel.querySelector(`[data-ex="${exM().l[j].id}"]`), o = c.getBoundingClientRect(); return [...c.querySelectorAll('.exbeute > span')].map(el => { const q = el.getBoundingClientRect(); return { t: el.textContent, r: [q.left - o.left, q.top - o.top, q.width, q.height] }; }); }, j); }
        await snap(d, String(i).padStart(4, '0'), cl(r.k)); } }
    fs.writeFileSync(OUT + '/raw/zurueck.json', JSON.stringify(inf)); console.log(JSON.stringify(inf.map(x => [x.n, x.ok, x.k, x.b.map(b => b.t)])));
  }
  const errs = await R.close(); if (errs.length) console.log(errs); process.exit(errs.length ? 1 : 0);
})();
