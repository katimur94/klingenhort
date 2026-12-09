# Schnitt Tages-Clip 09.12. – Meme „Der erste Boss … / Der letzte Boss …“ (1080×1920, 30 fps, ~10 s)
# erst (Akt 1, Ogerhäuptling Grausch fällt) → letzt (Akt 9, Sturmkönig Aerok im Gewitter, ersten 5 s) → Endkarte
# Gleiche Ritterin, gleiche Stufe (LV 15); keine Aussage über Schwierigkeit, nur der Vergleich der beiden Bosse
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1209 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1209')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
TOT = next(i for i, x in enumerate(INFO['erst']['log']) if x['bh'] <= 0)
STURM = '#8ee6ff'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
NE = 100
def erst(k):
    b = gameplay(RAW, 'erst', min(k, 109), k, punch=k < 5, drift=.06)
    title(b, k, 'DER ERSTE BOSS:', 72, WHITE, 1380)
    if k >= TOT:
        flash(b, k - TOT, .6, 4)
        react(b, k - TOT, 'ZU EINFACH!', 540, 1520, size=64, fill=GOLD); emoji_face(b, k - TOT, 'cool', 900, 1680, t0=4, r=62)
    return b
NL = 154
def letzt(k):
    b = gameplay(RAW, 'letzt', min(4 + k, 159), k, punch=k < 5, drift=.07)
    title(b, k, 'DER LETZTE BOSS:', 72, STURM, 1380)
    if k < 6: flash(b, k, .5, 6, (140, 220, 255))
    if k >= 40: react(b, k - 40, 'BLITZE VON OBEN!', 540, 1520, size=60, fill=WHITE)
    if k >= 60: emoji_face(b, k - 60, 'skull', 900, 1680, r=62)
    if k >= 96: react(b, k - 96, 'STURMKOENIG AEROK', 540, 1660, size=46, fill=STURM, tilt=-4)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'letzt', '%04d.jpg' % f) for f in range(20, 160, 20)], tag='WELCHER BOSS HAT DICH FERTIG GEMACHT?', extra=badge('9 AKTE · 9 BOSSE · GRATIS', 28))
SCENES = [('erst', erst, NE), ('letzt', letzt, NL), ('end', lambda k: END(k + 30, 90), 70)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [TOT, 'frei:ding_01'], [TOT + 2, 'sparkle'], [o[1], 'scratch'], [o[1] + 2, 'dundun'], [o[1] + 40, 'huh'], [o[1] + 60, 'frei:plopp_01'], [o[1] + 96, 'frei:komisch_03'], [o[2], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
