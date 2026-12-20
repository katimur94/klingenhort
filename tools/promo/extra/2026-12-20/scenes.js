// Tages-Clip 20.12. – Feature/Mini-Tutorial „Nur eine Hand frei? Einhand-Modus“ (neu in 7.2, js/controls.js einhandAuto):
// steuerung: echte Steuerung, der Knopf „EINHAND AUS“ wird angetippt → „EINHAND AN“
// kampf:     Ritterin im Frostgipfel (Akt 5), Einhand-Modus an. Pro Bild wird NUR gelaufen (WASD zum nächsten Gegner), KeyJ bleibt immer aus,
//            keine Fähigkeit wird benutzt – angegriffen wird allein durch den Einhand-Modus. Zähler besiegter Gegner je Bild in raw/kampf/log.json.
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1220 BASE=http://localhost:8766/ node scenes.js [assets,steuerung,kampf]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1220';
const BASE = process.env.BASE || 'http://localhost:8766/';
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1220, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  await ev(() => { window.__txtNo = /^\d+$/; ctlSet().one = false; });
  if (R.want('steuerung')) {
    await ev(() => { activateChar(0); showControls(); const b = document.querySelector('[data-act="ctl_one"]'); if (b) b.scrollIntoView({ block: 'center' }); });
    const d = R.dir('steuerung');
    for (let i = 0; i < 30; i++) {
      if (i === 12) await ev(() => { const b = document.querySelector('[data-act="ctl_one"]'); if (b) b.click(); const c = document.querySelector('[data-act="ctl_one"]'); if (c) c.scrollIntoView({ block: 'center' }); });
      await page.waitForTimeout(30); await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
    }
    fs.writeFileSync(d + '/info.json', JSON.stringify(await ev(() => ({ one: ctlSet().one, txt: (document.querySelector('[data-act="ctl_one"]') || {}).textContent }))));
  }
  if (R.want('kampf')) {
    const info = await ev(() => {
      ctlSet().one = true; __seed(20); const st = 4 * 7 + 3;
      const kinds = (BIOME_EN[biomeOf(5).key] || []).filter(k => EN[k] && EN[k].from <= st + 4).slice(0, 4);
      __vp(3.4); __fight(0, 5, kinds, { keepN: 5, dist: 50 }); P.lv = 60; computeStats(); P.hp = P.st.hp; __step(4); __snap();
      window.__lebend = new Set(enemies.filter(e => !e.dead)); window.__kills = 0; window.__log = []; window.__auto = 0; window.__jDruck = 0;
      return { biome: biomeOf(5).name, kinds: kinds.map(k => EN[k].name), cls: P.cls, waffe: P.gear.weapon && P.gear.weapon.base };
    });
    await R.cap('kampf', 170, `i => { P.inv = 1; P.hp = P.st.hp; keys.KeyJ = false; if (keys.KeyJ) __jDruck++;
      let b = null, d = 1e9; for (const e of enemies) if (!e.dead && e.hp > 0) { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < d) { d = q; b = e; } }
      const far = b && d > 16, dx = b ? b.x - P.x : 0, dy = b ? b.y - P.y : 0;
      keys.KeyD = far && dx > 4; keys.KeyA = far && dx < -4; keys.KeyS = far && dy > 4; keys.KeyW = far && dy < -4;
      if (einhandAuto()) __auto++;
      for (const e of __lebend) if (e.dead || e.hp <= 0) { __kills++; __lebend.delete(e); }
      for (const e of enemies) if (!e.dead && e.hp > 0) __lebend.add(e);
      if (enemies.filter(e => !e.dead).length < 4 && i < 150) { const a = Math.random() * 6.283; spawnEnemy(pick(__kinds), { x: P.x + Math.cos(a) * 55, y: P.y + Math.sin(a) * 38, instant: true }); }
      __log.push(__kills); }`);
    fs.writeFileSync(OUT + '/raw/kampf/log.json', JSON.stringify(await ev(() => __log)));
    info.auto = await ev(() => __auto); info.jDruck = await ev(() => __jDruck); info.kills = await ev(() => __kills);
    fs.writeFileSync(OUT + '/raw/info.json', JSON.stringify(info));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
