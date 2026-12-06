// Tages-Clip 06.12. – Mini-Tutorial „Auto-Zerlegen“ (Beute-Filter, neu in 7.0), alles echte Bildschirme und Szenen:
// filter: Beute-Filter öffnen, bei Gewöhnlich, Magisch und Selten „ZERLEGEN“ antippen (echte Knöpfe, ON lootopt)
// kampf:  Kampf in Akt 5 (Held läuft zur nächsten Beute), schwache Beute (Stufe 0, schlechter als die Ausrüstung) fällt neben dem Helden – drüberlaufen = „+n Bauteile“
//         (Beute per dropItem neben den Helden gelegt, damit genug im Bild liegt; Zerlegen selbst macht das Spiel: lootRule → salvage)
// Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1206 BASE=http://localhost:8766/ node scenes.js [szene,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-clip-1206';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1206, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  const ui = async (name, n, fn) => {
    const d = R.dir(name), box = []; for (let i = 0; i < n; i++) { if (fn) await ev(fn, i); await page.waitForTimeout(40); await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
      box.push(await ev(() => { const r = e => { const q = e && e.getBoundingClientRect(); return q ? [q.left, q.top, q.width, q.height].map(Math.round) : null; };
        const b = [...panel.querySelectorAll('[data-act="lootopt"]')]; return { panel: r(panel), c: r(b.find(e => e.dataset.id === 'c:zer')), m: r(b.find(e => e.dataset.id === 'm:zer')) }; })); }
    fs.writeFileSync(`${d}/box.json`, JSON.stringify(box));
  };
  await ev(() => { window.__txtNo = /^\d+$/; window.__txtOK = /Bauteile/; activateChar(0); P.lv = 40; computeStats(); P.hp = P.st.hp; SAVE.meta.settings.loot = {}; P.parts = {}; });
  if (R.want('filter')) {
    await ev(() => { showLootSet(); panel.scrollTop = 0; });
    await ev(() => { const e = panel.querySelector('[data-id="c:zer"]'); panel.scrollTop = Math.max(0, e.offsetTop - 260); });
    await ui('filter', 48, i => { const t = id => { const e = panel.querySelector(`[data-id="${id}"]`); if (e) e.click(); }; if (i === 12) t('c:zer'); if (i === 24) t('m:zer'); if (i === 36) t('s:zer'); const e = panel.querySelector('[data-id="c:zer"]'); if (e) panel.scrollTop = Math.max(0, e.offsetTop - 260); });
    fs.writeFileSync(OUT + '/raw/filter/info.json', JSON.stringify(await ev(() => SAVE.meta.settings.loot)));
  }
  if (R.want('kampf')) {
    await ev(() => { ov.hidden = true; SAVE.meta.settings.loot = Object.assign(SAVE.meta.settings.loot || {}, { c: 'zer', m: 'zer', s: 'zer' }); P.parts = {};
      __vp(3.2); __fight(0, 5, ['skeleton', 'zombie', 'goblin'], { keepN: 5, dist: 50 }); P.lv = 40; computeStats(); __step(10);
      window.__drop = () => { const a = Math.random() * 6.283, d = 16 + Math.random() * 14; const it = makeItem({ slot: pick(['armor', 'helm']), rar: pick([0, 1, 1, 2, 2]), tier: 0 }); dropItem(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d * .7, it); };
      window.__log = []; });
    await R.cap('kampf', 190, `i => { __keep(0); if (i % 10 === 2 && i < 170) __drop(); let b = null, d = 1e9; for (const c of pickups) if (c.k === 'loot' && c.t > .4) { const q = Math.hypot(c.x - P.x, c.y - P.y); if (q < d) { d = q; b = c; } } if (b && d > 3) { const dx = b.x - P.x, dy = b.y - P.y; keys.KeyD = dx > 3; keys.KeyA = dx < -3; keys.KeyS = dy > 3; keys.KeyW = dy < -3; } __log.push(pcount()); }`);
    fs.writeFileSync(OUT + '/raw/kampf/info.json', JSON.stringify(await ev(() => ({ parts: __log, salv: SAVE.meta.stats && SAVE.meta.stats.autoSalv, bag: P.bag.length }))));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
