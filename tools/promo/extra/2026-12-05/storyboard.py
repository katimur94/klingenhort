# Schnitt Tages-Clip 05.12. – Meme „Ich nach dem Sieg … sie beim nächsten Mal“ (1080×1920, 30 fps, ~10,5 s)
# ich (Feldherrin Stufe 1 fällt) → erg (echtes Ergebnis: „kommt stärker zurück (Stufe 2)“) → sie (Wiedersehen: Stufe 2, echter Spruch) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1205 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1205')
RAW = os.path.join(OUT, 'raw')
KARTH = '#e8563a'
BOX = json.load(open(os.path.join(RAW, 'erg', 'box.json')))
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def feld(sc, i, k):
    """Schlachtfeld oben am Burghof: heran, Bildrand oben bleibt (Arena endet dort)"""
    s = 1.35 + .03 * k / 60; h = H / s
    return zoom(load(os.path.join(RAW, sc, '%04d.jpg' % i)), s, 0, -(H - h) / 2)
def tafel(i, top=330, maxh=1250):
    im = load(os.path.join(RAW, 'erg', '%04d.jpg' % i)); bx = BOX[min(i, len(BOX) - 1)]
    x, y, w, h = [v * 2 for v in bx['panel']]; s = min(1060 / w, maxh / h)
    b = darken(im, .25, 12)
    cut = im.crop((x, y, x + w, y + h)).resize((int(w * s), int(h * s)), Image.BILINEAR); x0 = (W - cut.width) // 2
    b.paste(cut, (x0, top), cut)
    if bx.get('fh'):
        gx, gy, gw, gh = [v * 2 for v in bx['fh']]; X0, Y0 = x0 + (gx - x) * s, top + (gy - y) * s
        d = ImageDraw.Draw(b); a = 6 + int(3 * math.sin(i * .5))
        d.rectangle((X0 - a, Y0 - a, X0 + gw * s + a, Y0 + gh * s + a), outline=(255, 210, 74, 255), width=6)
    return b
NI = 56
def ich(k):
    i = 14 + k; b = feld('fall', min(i, 69), k)
    title(b, k, 'ICH, NACHDEM ICH', 60, WHITE, 1380); title(b, k, 'SIE BESIEGT HABE:', 60, WHITE, 1470)
    if i >= 48: flash(b, i - 48, .7, 4); react(b, i - 48, 'ZU EINFACH!', 540, 1650, size=60, fill=GOLD); emoji_face(b, i - 48, 'cool', 920, 1780, r=60)
    return b
def erg(k):
    b = tafel(min(k, 39))
    title(b, k + 8, 'MOMENT …', 84, GOLD, 200)
    if k >= 14: react(b, k, 'STAERKER ZURUECK?!', 540, 1780, t0=14, size=54, fill=WHITE); emoji_face(b, k, 'meh', 930, 1640, t0=20, r=56)
    return b
NS = 126
def sie(k):
    i = 4 + k; b = feld('rueck', min(i, 129), k)
    title(b, k, 'SIE, BEIM', 60, KARTH, 1290); title(b, k, 'NAECHSTEN MAL:', 60, KARTH, 1380)
    if i >= 14:
        flash(b, i - 14, .6, 4, (232, 86, 58))
        place(b, badge('STUFE 2', 44, bg=(232, 86, 58)), W / 2, 1480, pop(i - 14))
    if i >= 30: react(b, i - 30, '"LETZTES MAL HATTEST DU GLUECK."', 540, 1610, size=40, fill=WHITE, tilt=4)
    if i >= 66: react(b, i - 66, '"DIESMAL HABE ICH GEUEBT."', 540, 1730, size=46, fill=KARTH, tilt=-5)
    if i >= 84: emoji_face(b, i - 84, 'skull', 930, 1850, r=52)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'rueck', '%04d.jpg' % f) for f in range(20, 129, 18)], tag='WER IST DEIN RIVALE?', extra=badge('NEU IN 7.0 · FELDHERREN', 28))
SCENES = [('ich', ich, NI), ('erg', erg, 50), ('sie', sie, NS), ('end', lambda k: END(k + 30, 90), 76)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [34, 'frei:gong_01'], [36, 'frei:plopp_01'], [o[1], 'scratch'], [o[1] + 14, 'huh'],
        [o[2], 'whoosh'], [o[2] + 10, 'dundun'], [o[2] + 26, 'frei:plopp_01'], [o[2] + 62, 'frei:plopp_01'], [o[2] + 80, 'failhorn'], [o[3], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
