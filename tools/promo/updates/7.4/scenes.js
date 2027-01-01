// Aufnahmen für den TikTok-Clip zu 7.4 „Begleiter-Expeditionen“ – Meme „Ich: Bring Schätze mit! / Mein Begleiter:“, alles echte Bildschirme (js/expedition.js):
// reise:    Karte der Expedition (Pinguin im Ziel des Tages); die Zeit läuft im Zeitraffer, das Tagebuch füllt sich von selbst
// wahl:     Route wählen, Begleiter wählen, „Losschicken!“ (echte Knöpfe)
// bericht:  echter Reisebericht (Zufall so gewählt, dass die Reise gelingt und das Andenken „Ein linker Stiefel“ dabei ist), dann „Alles nehmen“
// rueck:    ein echter Rückschlag · Lage der Kästen in raw/<szene>/info.json
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.4 BASE=http://localhost:8766/ node scenes.js [assets,wahl,reise,bericht,rueck]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-7.4';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 74, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => {
    activateChar(0); P.lv = 40; P.map = genMap(5); computeStats(); const M = petM(); M.first = M.intro = true; M.list.length = 0;
    for (const [s, l, n] of [['pinguin', 52, 'Frosti'], ['drache', 62, 'Funki'], ['eule', 30, 'Uhu'], ['mimik', 44, 'Kisti'], ['wal', 71, 'Wali']]) petGive(s, { lv: l, nm: n }); for (const p of M.list) p.nw = 0; M.act = M.list[1].id; exM().n = 7;
    window.__id = n => M.list.find(p => p.nm === n).id; clearInterval(EX.tm);
    window.__neu = y => { openExpo('map'); clearInterval(EX.tm); panel.scrollTop = y || 0; };
    // Zufall suchen: Reise gelingt (oder nicht) mit dem gewünschten Andenken
    window.__such = (e, ok, an) => { for (let s = 1; s < 60000; s++) { e.sd = s; const p = exPet(e), R = mulberry(s); if ((R() < exChance(p, e.r, exGegend(e.cx, e.cy))) !== ok) continue; e.f = null; const a0 = e.t0, a1 = e.t1; e.t1 = Date.now() - 1; exResolve(e); e.t0 = a0; e.t1 = a1; if (e.f && e.f.an === an && e.f.l.length >= 3) { const f = e.f; e.f = null; e.__f = f; return s; } } return 0; };
    window.__kasten = sel => { const el = panel.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  });
  const snap = async (d, i) => page.screenshot({ path: `${d}/${typeof i === 'number' ? String(i).padStart(4, '0') : i}.jpg`, type: 'jpeg', quality: 92 });
  if (R.want('wahl')) {
    const d = R.dir('wahl'), info = {}; await ev(() => __neu()); await snap(d, 'a'); info.route = await ev(() => __kasten('[data-act="ex_r"][data-i="1"]'));
    await ev(() => { ON.ex_r(null, null, 1); clearInterval(EX.tm); ON.ex_p(__id('Frosti')); clearInterval(EX.tm); panel.querySelector('#exwer').scrollIntoView({ block: 'start' }); panel.scrollTop -= 70; }); await snap(d, 'b'); info.pet = await ev(() => __kasten(`[data-act="ex_p"][data-id="${__id('Frosti')}"]`)); info.go = await ev(() => __kasten('[data-act="ex_go"]'));
    fs.writeFileSync(d + '/info.json', JSON.stringify(info));
  }
  if (R.want('reise')) {
    const d = R.dir('reise'), N = 150; await ev(() => { exM().l = []; const r = exSend(__id('Frosti'), 1); window.__e = r.e; __e.sd = 11; window.__T0 = __e.t0; window.__D = __e.t1 - __e.t0; __neu(); }); const log = [];
    for (let i = 0; i < N; i++) {
      // Zeitraffer: 2 Stunden in N Bildern; Landschaft und Laufbild je Bild von Hand gestellt, damit die Aufnahme ruckelfrei ist
      log.push(await ev(([i, N]) => { const q = Math.min(.985, i / N * 1.0), t = Date.now(); __e.t0 = t - q * __D; __e.t1 = __e.t0 + __D; __neu(); const s = panel.querySelector('.exsc'), p = s.querySelector('.spr'); s.style.animation = 'none'; s.style.backgroundPosition = `-${(i * 3) % 480}px 0`; p.style.animation = 'none'; const w = parseFloat(p.style.width); p.style.backgroundPositionX = `-${w * (Math.floor(i / 4) % 4)}px`; return { k: __kasten('.excard'), s: __kasten('.exsc'), n: panel.querySelectorAll('.exlog li').length, rest: panel.querySelector('.exrest').textContent, txt: [...panel.querySelectorAll('.exlog li')].pop().textContent }; }, [i, N]));
      await snap(d, i);
    }
    fs.writeFileSync(d + '/info.json', JSON.stringify(log)); console.log(log[0].k, [...new Set(log.map(x => x.txt))].join(' | '));
  }
  for (const [n, ok, an] of [['bericht', true, 'stiefel'], ['rueck', false, 'stein']]) if (R.want(n)) {
    const d = R.dir(n); const s = await ev(([ok, an]) => { exM().l = []; exM().an = []; for (const p of petM().list) p.hurt = 0; const e = exSend(__id(ok ? 'Frosti' : 'Kisti'), ok ? 1 : 3).e || null; if (!e) return null; const s = __such(e, ok, an); e.f = e.__f; const D = e.t1 - e.t0; e.t1 = Date.now() - 1; e.t0 = e.t1 - D; __neu(); return { sd: s, f: e.f }; }, [ok, an]);
    const txt = [];
    for (let i = 0; i < 24; i++) { await ev(i => { const s = panel.querySelector('.exsc .expt'); s.style.animation = 'none'; s.style.transform = `translate(-50%,-${Math.round(Math.abs(Math.sin(i / 24 * 6.283)) * 7)}px)`; const p = s.querySelector('.spr'); p.style.animation = 'none'; p.style.backgroundPositionX = `-${parseFloat(p.style.width) * (Math.floor(i / 6) % 4)}px`; }, i); await snap(d, i); }
    const info = await ev(() => ({ k: __kasten('.excard'), s: __kasten('.exsc'), b: [...panel.querySelectorAll('.exbeute > span')].map(el => { const r = el.getBoundingClientRect(); return { t: el.textContent, r: [r.left, r.top, r.width, r.height] }; }), claim: __kasten('[data-act="ex_claim"]'), h: panel.querySelector('.extop .nm').textContent, icon: (() => { const i = EX_ANK.indexOf(exM().l[0].f.an); return exAnURL(i); })(), sub: panel.querySelector('.excard .sub').textContent, an: EX_AN[EX_ANK.indexOf(exM().l[0].f.an)] }));
    R.saveData(n + '/icon.png', info.icon); delete info.icon; delete info.an.a; fs.writeFileSync(d + '/info.json', JSON.stringify(Object.assign(info, s))); console.log(n, JSON.stringify({ sd: s.sd, h: info.h, sub: info.sub, b: info.b.map(x => x.t) }));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
