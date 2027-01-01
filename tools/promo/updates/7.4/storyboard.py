# Schnitt Update-Clip 7.4 „Begleiter-Expeditionen“ – Meme „Ich: Bring Schätze mit! / Mein Begleiter:“ (1080×1920, 30 fps, ~13,5 s)
# hook (Frosti läuft los, groß) → wahl (echte Auswahl, „Losschicken!“) → reise (Tagebuch im Zeitraffer) → bericht (echte Beute, dann das Andenken: ein linker Stiefel) → rueck (Rückschlag bei Kisti) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.4 python3 storyboard.py
import os, sys, json, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-7.4')
RAW = os.path.join(OUT, 'raw')
J = lambda n: json.load(open(os.path.join(RAW, n, 'info.json')))
WA, RE, BE, RU = J('wahl'), J('reise'), J('bericht'), J('rueck')
assert BE['f']['ok'] == 1 and BE['f']['an'] == 'stiefel' and RU['f']['ok'] == 0 and RE[-1]['n'] == 4, 'Aufnahme passt nicht zum Text'
EIS, ROT = '#bfe4ff', '#ff8a7a'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(880 / max(1, len(s)))), fill, cy, t0)
def bild(sc, n): return load(os.path.join(RAW, sc, (n if isinstance(n, str) else '%04d' % n) + '.jpg'))
def aus(im, r, rand=0): return im.crop((int((r[0] - rand) * 2), int((r[1] - rand) * 2), int((r[0] + r[2] + rand) * 2), int((r[1] + r[3] + rand) * 2)))
_gr = {}
def grund(sc, n):
    """Hintergrund: die Gegend der Expedition, groß, dunkel und unscharf"""
    key = (sc, n // 3)
    if key not in _gr:
        r = (RE[n]['s'] if sc == 'reise' else J(sc)['s']); im = bild(sc, n); w = r[3] * W / H
        c = im.crop((int((r[0] + r[2] * .5) * 2), int((r[1] + 2) * 2), int((r[0] + r[2] * .5 + w) * 2), int((r[1] + r[3] - 2) * 2))).resize((W, H), Image.BILINEAR); _gr[key] = darken(c, .42, 14).convert('RGBA')
    return _gr[key].copy()
def laeufer(i, w=1080, h=620):
    """Ausschnitt der echten Szene, stark vergrößert: der Begleiter mit seiner Gegend"""
    s = RE[i]['s']; bw = s[3] * w / h; x = s[0] + s[2] * .62 - bw / 2; c = bild('reise', i).crop((int(x * 2), int((s[1] + 2) * 2), int((x + bw) * 2), int((s[1] + s[3] - 2) * 2)))
    return c.resize((w, h), Image.NEAREST)
def karte(b, im, r, cy, w=1040, s=1):
    c = aus(im, r); f = w / c.width; c = c.resize((w, int(c.height * f)), Image.BILINEAR); place(b, c, W / 2, cy, s, smooth=True); return c.height
def hook(k):
    b = grund('reise', k % 30); place(b, laeufer(k), W / 2, 950); title(b, k + 12, 'ICH:', 90, WHITE, 330); title(b, k + 12, 'BRING SCHAETZE MIT!', 60, GOLD, 455)
    if k >= 18: title(b, k, 'MEIN BEGLEITER:', 70, EIS, 1345, 18)
    if k >= 28: react(b, k - 28, '*RENNT LOS*', 540, 1480, size=62, fill=WHITE, tilt=-4)
    return b
def tipp(b, k, x, y):
    if 0 <= k < 12:
        r = 30 + k * 7; d = Image.new('RGBA', (r * 2 + 8, r * 2 + 8), (0, 0, 0, 0)); ImageDraw.Draw(d).ellipse((4, 4, r * 2 + 4, r * 2 + 4), outline=(255, 210, 74, int(255 * (1 - k / 12))), width=9); place(b, d, x, y)
def ausschnitt(im, r, s):
    cx, cy = (r[0] + r[2] / 2) * 2, (r[1] + r[3] / 2) * 2
    ox = max(-(W - W / s) / 2, min((W - W / s) / 2, cx - W / 2)); oy = max(-(H - H / s) / 2, min((H - H / s) / 2, cy - H / 2)); return zoom(im, s, ox, oy), (cx - W / 2 - ox) * s + W / 2, (cy - H / 2 - oy) * s + H / 2
def wahl(k):
    if k < 22: b, x, y = ausschnitt(bild('wahl', 'a'), WA['route'], 1.08 + .003 * k); tipp(b, k - 10, x, y); t = '1. ZIEL WAEHLEN'
    else: b, x, y = ausschnitt(bild('wahl', 'b'), WA['go'], 1.08 + .003 * (k - 22)); tipp(b, k - 36, x, y); t = '2. LOSSCHICKEN'
    b.alpha_composite(Image.new('RGBA', (W, 330), (12, 10, 20, 215))); title(b, (k if k < 22 else k - 22) + 4, t, 72, GOLD, 240); return b
NR = 116
def reise(k):
    i = min(148, 20 + int(k * 128 / NR)); b = grund('reise', i); n = RE[i]['n']
    place(b, laeufer(i, 1040, 400), W / 2, 700); r = RE[i]['k']; s = RE[i]['s']; text = [r[0], s[1] + s[3] + 4, r[2], r[1] + r[3] - s[1] - s[3] - 42]; c = aus(bild('reise', i), text); f = 1040 / c.width; c = c.resize((1040, int(c.height * f)), Image.BILINEAR); place(b, c, W / 2, 920 + c.height // 2)
    title(b, k + 6, 'OFFLINE UNTERWEGS', 62, WHITE, 300); place(b, badge('ZEITRAFFER · ECHTES TAGEBUCH', 30), W / 2, 400)
    a2 = next(j for j in range(NR) if RE[min(148, 20 + int(j * 128 / NR))]['n'] >= 2); a3 = next(j for j in range(NR) if RE[min(148, 20 + int(j * 128 / NR))]['n'] >= 3); a4 = next(j for j in range(NR) if RE[min(148, 20 + int(j * 128 / NR))]['n'] >= 4)
    if a2 + 6 <= k < a3: react(b, k - a2 - 6, 'BRO HAT HUNGER', 540, 1480, size=58, fill=WHITE, tilt=4)
    if a3 + 6 <= k < a4: react(b, k - a3 - 6, 'ER HAT SPASS', 540, 1480, size=62, fill=EIS, tilt=-4)
    if k >= a4 + 5: react(b, k - a4 - 5, 'RESPEKT.', 540, 1480, size=66, fill=GOLD, tilt=4)
    return b
STIEFEL = Image.open(os.path.join(RAW, 'bericht', 'icon.png')).convert('RGBA'); STIEFEL = STIEFEL.crop(STIEFEL.getbbox()).resize((STIEFEL.getbbox()[2] * 34 - STIEFEL.getbbox()[0] * 34, STIEFEL.getbbox()[3] * 34 - STIEFEL.getbbox()[1] * 34), Image.NEAREST)
Z = 42
def bericht(k):
    b = grund('bericht', k % 24)
    if k < Z:
        karte(b, bild('bericht', k % 24), BE['k'], 880, 1040, 1 if k > 6 else .9 + .1 * ease(k / 6)); title(b, k + 4, 'ER IST ZURUECK!', 92, GOLD, 390)
        if k >= 16: react(b, k - 16, 'SCHAETZE! … UND?', 540, 1400, size=56, fill=WHITE, tilt=-4)
        return b
    k -= Z; b = darken(b, .7).convert('RGBA'); flash(b, k, .6, 6); place(b, glow_disc(430, (255, 154, 240, 255), 130), W / 2, 860); place(b, STIEFEL, W / 2, 860 - abs(math.sin(k / 6)) * 16, pop(k))
    title(b, k + 4, 'EIN LINKER', 92, '#ff9af0', 340); title(b, k + 2, 'STIEFEL?!', 110, '#ff9af0', 460, 2)
    if k >= 16: react(b, k - 16, 'WO IST DER RECHTE?', 540, 1330, size=52, fill=WHITE, tilt=4)
    if k >= 24: emoji_face(b, k - 24, 'meh', 540, 1500, r=76)
    return b
def rueck(k):
    b = grund('rueck', k % 24); karte(b, bild('rueck', k % 24), RU['k'], 900); title(b, k + 5, 'UND DIE MIMIK?', 74, ROT, 390)
    if k >= 12: react(b, k - 12, 'FELS 1 : 0 KISTI', 540, 1470, size=58, fill=WHITE, tilt=-4)
    if k >= 20: emoji_face(b, k - 20, 'cry', 540, 1610, r=60)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'reise', '%04d.jpg' % f) for f in (20, 60, 100, 140)] + [os.path.join(RAW, 'bericht', '0003.jpg'), os.path.join(RAW, 'rueck', '0003.jpg')], tag='WEN SCHICKST DU LOS?', extra=badge('UPDATE 7.4 · EXPEDITIONEN', 28))
SCENES = [('hook', hook, 54), ('wahl', wahl, 50), ('reise', reise, NR), ('bericht', bericht, Z + 52), ('rueck', rueck, 48), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'whoosh'], [18, 'frei:plopp_01'], [28, 'boing'], [o[1], 'whoosh'], [o[1] + 10, 'tick'], [o[1] + 36, 'frei:ding_01'], [o[2], 'sparkle'], [o[2] + 30, 'huh'], [o[2] + 60, 'boing'], [o[2] + 92, 'frei:plopp_01'], [o[3], 'horn'], [o[3] + 16, 'sparkle'], [o[3] + Z - 14, 'wirbel'],
        [o[3] + Z, 'bumm'], [o[3] + Z + 16, 'scratch'], [o[3] + Z + 24, 'huh'], [o[4], 'thud'], [o[4] + 20, 'sad'], [o[5], 'frei:gong_01']]
HITS.sort(key=lambda h: h[0])
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
