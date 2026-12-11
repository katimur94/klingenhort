# Schnitt Update-Clip 7.1 „Krieg der Kronen 5 – Verrat“ (1080×1920, 30 fps, ~12 s), mit Faxen
# hook (Schlacht bei Regen in der Nacht, UPDATE 7.1) → hh (Hinterhalt: Schatten des Konzils mit dem Schleier gegen beide Heere)
# → wahl (echte Entscheidung Gnade oder Urteil, Gnade wird angetippt) → wetter (Nebel/Tag, Ascheregen/Abend, Regen/Nacht) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.1 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-7.1')
RAW = os.path.join(OUT, 'raw')
LILA = '#c8a8ff'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def feld(sc, i, k, s=1.3, oy=-60):
    return zoom(load(os.path.join(RAW, sc, '%04d.jpg' % i)), s + .04 * k / 60, 0, oy)
def hook(k):
    b = feld('nacht', 10 + k, k)
    place(b, badge('UPDATE 7.1', 40), W / 2, 300, 1 if k < 1 else pop(k))
    title(b, k + 12, 'VERRAT!', 110, LILA, 440)
    if k >= 14: title(b, k, 'KRIEG DER KRONEN 5', 46, WHITE, 1480, 14)
    return b
NH = 126
def hh(k):
    i = 4 + k; b = feld('hh', min(i, 129), k)
    if i >= 10:
        flash(b, i - 10, .55, 5, (160, 112, 240))
        title(b, i - 10, 'HINTERHALT!', 96, LILA, 330)
    else: title(b, k, 'MITTEN IN DER SCHLACHT …', 50, WHITE, 330)
    if i >= 30: react(b, i - 30, 'DAS SCHATTENKONZIL', 540, 1460, size=54, fill=LILA)
    if i >= 56: react(b, i - 56, 'GEGEN BEIDE HEERE!', 540, 1590, size=50, fill=WHITE, tilt=-5)
    if i >= 70: emoji_face(b, i - 70, 'skull', 920, 1740, r=58)
    if i >= 96: react(b, i - 96, 'UND DER SCHLEIER FUEHRT SIE AN', 540, 1720, size=34, fill=LILA, tilt=3)
    return b
def wahl(k):
    i = min(k, 43); b = load(os.path.join(RAW, 'wahl', '%04d.jpg' % i))
    title(b, k + 12, 'GNADE ODER URTEIL?', 64, GOLD, 230); title(b, k + 12, 'DEINE ENTSCHEIDUNG ZAEHLT', 40, WHITE, 330, 4)
    if k >= 28: flash(b, k - 28, .5, 4, (142, 230, 234)); react(b, k - 28, 'GNADE.', 540, 1560, size=72, fill='#8ee6ea')
    if k >= 34: emoji_face(b, k - 34, 'meh', 900, 1720, r=56)
    return b
WS = [('w_nebel', 'NEBEL · TAG'), ('w_asche', 'ASCHEREGEN · ABEND'), ('w_regen', 'REGEN · NACHT')]
NW = 28
def wetter(n):
    sc, txt = WS[n]
    def f(k):
        b = feld(sc, min(1 + k, 29), k)
        title(b, k if n == 0 else 99, 'WETTER & TAGESZEIT', 60, GOLD, 330)
        place(b, badge(txt, 44, bg=(200, 168, 255)), W / 2, 1480, pop(k))
        return b
    return f
END = EndCard(RAW, [os.path.join(RAW, 'hh', '%04d.jpg' % f) for f in range(30, 129, 16)], tag='GNADE ODER URTEIL – WAS WAEHLST DU?', extra=badge('UPDATE 7.1 · VERRAT', 28))
SCENES = [('hook', hook, 45), ('hh', hh, NH), ('wahl', wahl, 44)] + [('wetter%d' % n, wetter(n), NW) for n in range(3)] + [('end', lambda k: END(k + 30, 90), 66)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [6, 'dundun'], [o[1], 'whoosh'], [o[1] + 6, 'pauke'], [o[1] + 26, 'frei:plopp_01'], [o[1] + 52, 'frei:plopp_01'], [o[1] + 66, 'huh'], [o[1] + 92, 'frei:komisch_03'],
        [o[2], 'whoosh'], [o[2] + 28, 'frei:ding_01'], [o[3], 'whoosh'], [o[4], 'kick'], [o[5], 'kick'], [o[6], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
