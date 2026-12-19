// Tages-Clip 19.12.: Meme „Ich: nur kurz mein Banner ändern … / 2 Stunden später“ – echter Banner-Editor aus 7.2 (js/banner.js),
// alle Wechsel sind echte Klicks auf die Knöpfe; am Ende wieder das erste Banner (Rot und Gold, Schwert).
// Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1219 BASE=http://localhost:8766/ node scenes.js [szene,…]
const path = require('path'), fs = require('fs');
const H = require(path.join(__dirname, '..', '..', 'harness'));
const OUT = process.env.PROMO_OUT || '/tmp/klingenhort-extra-1219';
const BASE = process.env.BASE || 'http://localhost:8766/';
// Folge der Klicks im Schnell-Teil: [Knopf, …] – a = Grundfarbe, b = Zeichen und Saum, z = Wappenzeichen
const FOLGE = ['a:6', 'z:5', 'b:2', 'a:4', 'z:3', 'b:1', 'a:5', 'z:7', 'a:7', 'z:4', 'b:3', 'a:1', 'z:6', 'b:0', 'a:9', 'z:2', 'b:2', 'a:8', 'z:1', 'a:3',
  'b:1', 'z:5', 'a:2', 'b:0', 'z:3', 'a:6', 'b:2', 'z:7', 'a:4', 'b:1'];
const EINS = ['a:0', 'b:1', 'z:0'];   // zurück zum ersten Banner
(async () => {
  const R = await H.open({ out: OUT + '/raw', seed: 1219, base: BASE });
  const { ev, page } = R;
  if (R.want('assets')) await R.assets();
  const shot = async (d, i) => { await page.waitForTimeout(30); await page.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }); };
  const klick = id => ev(id => { const b = document.querySelector('[data-act="bn_set"][data-id="' + id + '"]'); if (b) b.click(); return !!b; }, id);
  await ev(() => { activateChar(0); P.lv = 40; P.act = 8; P.maxAct = 9; computeStats(); const M = krM(); M.bn = { a: 0, b: 1, z: 0 }; bnEditor('chr'); });
  if (R.want('start')) { const d = R.dir('start'); for (let i = 0; i < 4; i++) await shot(d, i); }
  if (R.want('schnell')) {
    const d = R.dir('schnell'), log = [];
    for (let i = 0; i < FOLGE.length; i++) { log.push(await klick(FOLGE[i])); await shot(d, i); }
    fs.writeFileSync(d + '/info.json', JSON.stringify({ ok: log.every(Boolean), bn: await ev(() => bnText()) }));
  }
  if (R.want('ende')) {
    const d = R.dir('ende'); for (const id of EINS) await klick(id); for (let i = 0; i < 4; i++) await shot(d, i);
    fs.writeFileSync(d + '/info.json', JSON.stringify({ bn: await ev(() => [krM().bn, bnText()]) }));
  }
  const errs = await R.close();
  if (errs.length) console.log(errs);
  process.exit(errs.length ? 1 : 0);
})();
