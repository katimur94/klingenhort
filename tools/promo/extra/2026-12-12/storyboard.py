# Schnitt Tages-Clip 12.12. – Meme „Zwei streiten sich … / Das Schattenkonzil:“ (1080×1920, 30 fps, ~11 s)
# zwei (Nordmark gegen Sylvara) → freeze (Standbild, „Das Schattenkonzil:“) → konzil (echter Hinterhalt, Schatten gegen beide Heere) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1212 python3 storyboard.py
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1212')
RAW = os.path.join(OUT, 'raw')
NORD, SYL, LILA = '#8ec0f0', '#79d25e', '#c8a8ff'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def feld(sc, i, k, ox=0):
    return zoom(load(os.path.join(RAW, sc, '%04d.jpg' % i)), 1.35 + .05 * k / 60, ox, -40)
NZ = 64
def zwei(k):
    b = feld('zwei', min(4 + k, 69), k)
    title(b, k, 'NORDMARK', 76, NORD, 300); title(b, k + 4, 'VS.', 50, WHITE, 390, 4); title(b, k + 8, 'SYLVARA', 76, SYL, 470, 8)
    if k >= 22: react(b, k - 22, 'EIN EHRLICHER KAMPF …', 540, 1560, size=48, fill=WHITE)
    if k >= 34: emoji_face(b, k - 34, 'cool', 900, 1720, r=56)
    return b
NF = 36
def frz(k):
    b = freeze(RAW, 'konzil', 6, k)
    b = zoom(b, 1.35, 0, -40)
    title(b, k, 'DAS', 64, LILA, 300); title(b, k, 'SCHATTENKONZIL:', 72, LILA, 400)
    if k >= 10: react(b, k - 10, '"DARF ICH AUCH?"', 540, 1560, size=56, fill=LILA)
    return b
NK = 122
def konzil(k):
    b = zoom(load(os.path.join(RAW, 'konzil', '%04d.jpg' % min(7 + k, 129))), 1.18 + .04 * k / 60, 80, -40)
    if k < 6: flash(b, k, .6, 6, (160, 112, 240))
    title(b, k, 'HINTERHALT!', 96, LILA, 330)
    if k >= 24: react(b, k - 24, 'GEGEN BEIDE HEERE!', 540, 1560, size=54, fill=WHITE)
    if k >= 36: emoji_face(b, k - 36, 'skull', 900, 1720, r=58)
    if k >= 70: react(b, k - 70, 'NEU IN 7.1: VERRAT', 540, 1700, size=40, fill=LILA, tilt=-4)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'konzil', '%04d.jpg' % f) for f in range(20, 129, 18)], tag='NORDMARK, SYLVARA ODER … DAS KONZIL?', extra=badge('UPDATE 7.1 · VERRAT', 28))
SCENES = [('zwei', zwei, NZ), ('frz', frz, NF), ('konzil', konzil, NK), ('end', lambda k: END(k + 30, 90), 80)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [0, 'pauke'], [22, 'frei:plopp_01'], [34, 'frei:ding_01'], [o[1], 'scratch'], [o[1] + 10, 'huh'], [o[2], 'dundun'], [o[2] + 2, 'impact'],
        [o[2] + 24, 'frei:plopp_01'], [o[2] + 36, 'failhorn'], [o[2] + 70, 'frei:komisch_03'], [o[3], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
