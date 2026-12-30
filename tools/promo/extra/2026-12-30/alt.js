// Nimmt die älteste Version aus dem Repo (Commit 182c256, 25.10.2026) bildgenau auf – Teil des Clips vom 30.12.
// Vorher: git worktree add <ordner> 182c256 (voller Klon nötig). Nur zum Aufnehmen kommt eine Zeile dazu, die den Spielzustand für den Bot lesbar macht;
// am Spiel selbst ist nichts geändert: neuer Spielstand, der Bot läuft zum nächsten Gegner und hält Angriff, keine Unverwundbarkeit.
// Aufruf: ALT=<ordner> PROMO_OUT=/tmp/klingenhort-extra-1230 node alt.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ALT = process.env.ALT, OUT = (process.env.PROMO_OUT || '/tmp/klingenhort-extra-1230') + '/raw/alt', N = +(process.env.N || 420);
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const html = fs.readFileSync(path.join(ALT, 'index.html'), 'utf8').replace('function loop(now){', 'window.__z=()=>({P,enemies,G,state,EN,BOSSES,BIOMES,WEAP});function loop(now){');
  if (!html.includes('window.__z=')) throw new Error('loop nicht gefunden');
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route('http://alt.local/**', r => { const u = new URL(r.request().url()).pathname; if (u === '/') return r.fulfill({ contentType: 'text/html', body: html }); const f = path.join(ALT, u); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  await page.addInitScript(() => { let a = 1230; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; let cb = null, z = 0; window.requestAnimationFrame = f => { cb = f; return 1; }; window.__bild = n => { for (let i = 0; i < n; i++) { z += 1000 / 30; const f = cb; cb = null; if (f) f(z); } }; });
  await page.goto('http://alt.local/'); await page.waitForTimeout(1500); await page.evaluate(() => __bild(20)); await page.screenshot({ path: OUT + '/titel.jpg', type: 'jpeg', quality: 92 });
  await page.evaluate(() => { const k = document.querySelector('[data-act=new],[data-act=newok]'); k && k.click(); const o = document.querySelector('[data-act=newok]'); o && o.click(); __bild(75); });
  const info = await page.evaluate(() => { const z = __z(); return { state: z.state, gegner: Object.keys(z.EN).length, bosse: z.BOSSES.length, biome: z.BIOMES.length }; });
  const log = [];
  for (let i = 0; i < N; i++) {
    log.push(await page.evaluate(() => { const { P, enemies, state, G } = __z(); let q = null, d = 1e9; for (const e of enemies) if (e.st !== 'spawn') { const r = Math.hypot(e.x - P.x, e.y - P.y); if (r < d) { d = r; q = e; } }
      const t = (c, an) => dispatchEvent(new KeyboardEvent(an ? 'keydown' : 'keyup', { code: c, key: c, bubbles: true })), f = q && d > 18, dx = q ? q.x - P.x : 0, dy = q ? q.y - P.y : 0;
      t('KeyD', f && dx > 4); t('KeyA', f && dx < -4); t('KeyS', f && dy > 4); t('KeyW', f && dy < -4); t('KeyJ', !!q && d < 40); __bild(1); return [state, enemies.length, G && G.stage, G && G.wi, Math.round(P.hp)]; }));
    await page.screenshot({ path: `${OUT}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
  }
  fs.writeFileSync(OUT + '/info.json', JSON.stringify({ ...info, log })); console.log(JSON.stringify({ ...info, errs, log: log.filter((_, i) => i % 30 === 0) }));
  await b.close();
})();
