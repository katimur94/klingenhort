# Schnitt Tages-Clip 30.12. – Jahresrückblick „Glow-up: 25. Oktober gegen heute“, 1080×1920, 30 fps, ~11,5 s
# hook (oben erste Version, unten 7.3) → alt (erste Version vom 25.10.) → sprung („66 Tage später“) → drache, akt, heer, lande (heute) → Endkarte „Was soll 2027 kommen?“
# Zahlen kommen aus raw/alt/info.json und raw/zahlen.json. Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1230 python3 storyboard.py
import os, sys, json, datetime
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1230')
RAW = os.path.join(OUT, 'raw')
AL = json.load(open(os.path.join(RAW, 'alt', 'info.json'))); NEU = json.load(open(os.path.join(RAW, 'zahlen.json')))
TAGE = (datetime.date(2026, 12, 30) - datetime.date(2026, 10, 25)).days
GRAU, EIS = '#c9c2b4', '#8ee6ea'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(880 / max(1, len(s)))), fill, cy, t0)
def feld(sc, i, k, s=1.1, oy=0): return zoom(load(os.path.join(RAW, sc, '%04d.jpg' % i)), s + .05 * k / 45, 0, oy)
def hook(k):
    b = Image.new('RGBA', (W, H), (12, 10, 20, 255)); b.paste(feld('alt', 78 + k, k, 1.25).crop((0, 400, W, 1360)), (0, 0)); b.paste(feld('drache', 8 + k, k, 1.1).crop((0, 200, W, 1160)), (0, 960))
    ImageDraw.Draw(b).rectangle((0, 954, W, 966), fill=(232, 176, 74))
    title(b, k + 12, 'OKTOBER', 88, WHITE, 815); title(b, k + 12, 'HEUTE', 110, GOLD, 1115)
    place(b, badge('GLOW-UP!', 72), W / 2, 960, 1 if k < 1 else pop(k)); return b
def alt(k):
    b = feld('alt', 280 + k, k, 1.3, -20); title(b, k + 6, '25. OKTOBER', 90, GRAU, 330); title(b, k + 3, 'SO FING ES AN', 52, WHITE, 430, 3)
    if k >= 10: place(b, badge('1 HELD · %d BOSSE · %d GEBIETE' % (AL['bosse'], AL['biome']), 34, bg=(201, 194, 180)), W / 2, 530, pop(k - 10))
    if k >= 24: react(b, k - 24, 'IRGENDWIE SUESS', 540, 1440, size=60, fill=WHITE, tilt=-4)
    return b
def sprung(k):
    b = darken(feld('alt', 337, k, 1.38, -20), .3, 4).convert('RGBA'); title(b, k + 2, '%d TAGE' % TAGE, 150, GOLD, 880); title(b, k, 'SPAETER …', 90, WHITE, 1050, 4); return b
def heute(sc, i0, t, col, unter, s=1.1, oy=0):
    def f(k):
        b = feld(sc, i0 + k, k, s, oy); flash(b, k, .55, 5); title(b, k + 3, t, 104, col, 340)
        if k >= 6: place(b, badge(unter, 40), W / 2, 460, pop(k - 6))
        return b
    return f
END = EndCard(RAW, [os.path.join(RAW, s, '%04d.jpg' % f) for s in ('drache', 'heer', 'lande') for f in (20, 40)], tag='WAS SOLL 2027 KOMMEN?', extra=badge('SCHREIB DEINEN WUNSCH', 28))
SCENES = [('hook', hook, 50), ('alt', alt, 58), ('sprung', sprung, 26), ('drache', heute('drache', 12, '%d BOSSE' % NEU['bosse'], '#ff8a6a', 'STATT %d' % AL['bosse'], 1.1, -120), 38), ('akt', heute('akt', 8, '%d KLASSEN' % NEU['klassen'], EIS, 'STATT EINEM HELDEN', 1.25, 0), 36),
          ('heer', heute('heer', 8, 'GANZE HEERE', GOLD, 'KRIEG DER KRONEN'), 40), ('lande', heute('lande', 4, 'OFFENE WELT', '#9be07a', '%d BEGLEITER' % NEU['begleiter']), 42), ('end', lambda k: END(k + 30, 90), 62)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [6, 'dundun'], [o[1], 'whoosh'], [o[1] + 24, 'frei:plopp_01'], [o[2], 'wirbel'], [o[3], 'bumm'], [o[3] + 2, 'roar'], [o[4], 'impact'], [o[4] + 2, 'pfeile'], [o[5], 'impact'], [o[5] + 2, 'horn'], [o[6], 'sparkle'], [o[7], 'frei:gong_01']]
if __name__ == '__main__':
    print('Tage', TAGE, 'alt', {k: AL[k] for k in ('gegner', 'bosse', 'biome')}, 'neu', NEU); render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
