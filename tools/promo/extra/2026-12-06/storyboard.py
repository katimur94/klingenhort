# Schnitt Tages-Clip 06.12. – Mini-Tutorial „Auto-Zerlegen“ (1080×1920, 30 fps, ~11 s)
# hook (Kampf, Beute fällt: „BEUTEL VOLL SCHROTT?“) → filter (Beute-Filter: ZERLEGEN antippen) → kampf (drüberlaufen = Bauteile, echter Zähler pcount()) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1206 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1206')
RAW = os.path.join(OUT, 'raw')
LILA = '#c8a8ff'
BOX = json.load(open(os.path.join(RAW, 'filter', 'box.json')))
INFO = json.load(open(os.path.join(RAW, 'kampf', 'info.json'))); PARTS = INFO['parts']
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def tafel(i, top=360, maxh=1300):
    im = load(os.path.join(RAW, 'filter', '%04d.jpg' % i)); bx = BOX[min(i, len(BOX) - 1)]
    x, y, w, h = [v * 2 for v in bx['panel']]; h = min(h, int(w * 1.3)); s = 1060 / w
    b = darken(im, .25, 12)
    cut = im.crop((x, y, x + w, y + h)).resize((int(w * s), int(h * s)), Image.BILINEAR); x0 = (W - cut.width) // 2
    b.paste(cut, (x0, top), cut)
    g = 'c' if i < 24 else 'm' if i < 36 else None
    if g and bx.get(g):
        gx, gy, gw, gh = [v * 2 for v in bx[g]]; X0, Y0 = x0 + (gx - x) * s, top + (gy - y) * s
        d = ImageDraw.Draw(b); a = 6 + int(3 * math.sin(i * .5))
        d.rectangle((X0 - a, Y0 - a, X0 + gw * s + a, Y0 + gh * s + a), outline=(255, 210, 74, 255), width=6)
    return b
def hook(k):
    b = gameplay(RAW, 'kampf', 4 + k, k, punch=False, drift=.06)
    title(b, k + 10, 'BEUTEL VOLL', 84, WHITE, 360); title(b, k + 6, 'SCHROTT?', 96, GOLD, 470)
    if k >= 16: emoji_face(b, k, 'meh', 880, 1560, t0=16, r=64)
    return b
NF = 54
def filt(k):
    i = min(k, 47); b = tafel(i)
    title(b, k + 12, 'BEUTE-FILTER', 72, GOLD, 200); title(b, k + 12, 'ZERLEGEN WAEHLEN', 56, LILA, 290, 4)
    if k >= 38: react(b, k, 'EINMAL EINSTELLEN. FERTIG.', 540, 1800, t0=38, size=42, fill=WHITE)
    return b
NK = 150
def kampf(k):
    i = 40 + k; b = gameplay(RAW, 'kampf', min(i, 189), k, punch=k < 5, drift=.05)
    title(b, k, 'DRUEBERLAUFEN =', 64, WHITE, 340); title(b, k, 'BAUTEILE', 84, LILA, 440)
    n = PARTS[min(i, len(PARTS) - 1)]
    place(b, badge('BAUTEILE: %d' % n, 46, bg=(200, 168, 255)), W / 2, 1500, 1 + .12 * max(0, 1 - (i - max(j for j in range(min(i, len(PARTS) - 1) + 1) if PARTS[j] != PARTS[j - 1] or j == 0)) / 6))
    if k >= 96: react(b, k, 'BEUTEL BLEIBT LEER!', 540, 1660, t0=96, size=54, fill=GOLD); emoji_face(b, k, 'cool', 920, 1790, t0=104, r=56)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'kampf', '%04d.jpg' % f) for f in range(30, 189, 25)], tag='AUFHEBEN, VERKAUFEN ODER ZERLEGEN?', extra=badge('NEU IN 7.0 · AUTO-ZERLEGEN', 28))
SCENES = [('hook', hook, 36), ('filter', filt, NF), ('kampf', kampf, NK), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [16, 'huh'], [o[1], 'whoosh'], [o[1] + 12, 'frei:ding_01'], [o[1] + 24, 'frei:ding_01'], [o[1] + 36, 'frei:ding_01'],
        [o[2], 'whoosh']] + [[o[2] + j - 40, 'ting'] for j in range(41, 190) if PARTS[j] != PARTS[j - 1] and 0 <= j - 40 < NK] + [[o[2] + 96, 'frei:plopp_01'], [o[3], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
