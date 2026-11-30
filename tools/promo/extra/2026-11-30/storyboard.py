# Schnitt Feature-Clip „Schmiede der Meister: dein eigenes Schwert“ (1080×1920, 30 fps, ~10 s)
# hook (Kampf mit dem fertigen Schwert) → teile (3 Klingen → 1, Schritt Bauteile) → vor (Vorschau) → fertig (geschmiedet: legendär) → kampf (Frost gegen Feuer) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-schmiede python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-schmiede')
RAW = os.path.join(OUT, 'raw')
BOX = {s: json.load(open(os.path.join(RAW, s, 'box.json'))) for s in ('teile', 'vor', 'fertig')}
LEG = '#ff9a3a'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def tafel(sc, i, top=400, bottom=1780, oy=0):
    im = load(os.path.join(RAW, sc, '%04d.jpg' % i)); x, y, w, h = [v * 2 for v in BOX[sc][i]]; s = 1060 / w
    y += oy; h = min(h - oy, (bottom - top) / s)
    b = darken(im, .25, 12); cut = im.crop((x, y, x + w, y + h)).resize((int(w * s), int(h * s)), Image.BILINEAR); b.paste(cut, ((W - cut.width) // 2, top), cut)
    return b
def hook(k):
    b = gameplay(RAW, 'kampf', k, k, punch=False, drift=.04)
    place(b, badge('SCHMIEDE DER MEISTER', 36), W / 2, 290, 1 if k < 1 else pop(k))
    title(b, k + 12, 'DEIN EIGENES', 84, WHITE, 410); title(b, k + 12, 'SCHWERT!', 96, GOLD, 520, 4)
    return b
def teile(k):
    i = min(39, k * 40 // 60); b = tafel('teile', i, oy=260)
    title(b, k + 12, '1. AUS 3 MACH 1', 70, GOLD, 220); title(b, k + 12, 'BAUTEILE KOMBINIEREN', 40, WHITE, 310, 4)
    if k >= 30: emoji_face(b, k, 'cool', 930, 1700, t0=30, r=56)
    return b
def vor(k):
    b = tafel('vor', min(29, k * 30 // 45), oy=260)
    title(b, k + 12, '2. VORSCHAU', 70, GOLD, 220); title(b, k + 12, 'KLINGE · GRIFF · FROSTKERN', 40, WHITE, 310, 4)
    return b
def fertig(k):
    b = tafel('fertig', min(39, k * 40 // 55), oy=260)
    title(b, k + 12, '3. GESCHMIEDET!', 76, LEG, 220)
    flash(b, k, .8, 5)
    if k >= 10: react(b, k, 'LEGENDAER?!', 540, 1660, t0=10, size=80, fill=LEG); meme_bild(b, k, 'stars', 920, 1500, t0=16, size=150)
    return b
def kampf(k):
    b = gameplay(RAW, 'kampf', 30 + k, k, drift=.05)
    title(b, k, 'FROST GEGEN FEUER', 64, ICE, 330)
    if k >= 12: react(b, k, 'SCHWAECHE GETROFFEN!', 540, 1500, t0=12, size=52, fill=ICE)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'kampf', '%04d.jpg' % f) for f in range(5, 75, 14)], tag='WAS SCHMIEDEST DU ZUERST?', extra=badge('10 STUFEN · 6 ELEMENTE · GRATIS', 26))
SCENES = [('hook', hook, 36), ('teile', teile, 60), ('vor', vor, 45), ('fertig', fertig, 55), ('kampf', kampf, 45), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [6, 'clank'], [o[1], 'whoosh'], [o[1] + 27, 'frei:ding_01'], [o[2], 'whoosh'], [o[3], 'frei:gong_01'], [o[3] + 10, 'sparkle'], [o[4], 'impact'], [o[4] + 12, 'frei:glas_01'], [o[5], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=18))
