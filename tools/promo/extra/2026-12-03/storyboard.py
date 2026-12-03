# Schnitt Tages-Clip „Tour durch mein Versteck“ (1080×1920, 30 fps, ~10,4 s) – schneller Schnitt, acht Stationen auf Höchststufe
# je Station: Ritterin läuft davor entlang, Nummer + Name + Stufe aus raw/info.json · Schluss: „Versteck Stufe 115“ + Frage · Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-tour python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-tour')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def up(s): return s.upper().replace('Ü', 'UE').replace('Ö', 'OE').replace('Ä', 'AE').replace('ß', 'SS')
NS = 27
OY = {'mine': 260, 'garten': 260, 'training': 120}   # Stationen unten im Versteck: Ausschnitt tiefer
def st(j):
    I = INFO[j]
    def f(k):
        b = zoom(load(os.path.join(RAW, I['id'], '%04d.jpg' % min(k, 23))), 1.4 + .004 * k, 30, OY.get(I['id'], -110))
        title(b, 99, 'TOUR DURCH', 56, WHITE, 230); title(b, 99, 'MEIN VERSTECK', 72, GOLD, 320)
        place(b, badge('%d / %d' % (j + 1, len(INFO)), 32), W / 2, 1660, pop(k))
        title(b, k, up(I['n']), 70, WHITE, 1750); title(b, k, 'STUFE %d' % I['lv'] + (' (MAX)' if I['lv'] >= I['max'] else ''), 44, MOSS, 1830, 2)
        flash(b, k, .35, 3)
        return b
    return f
NE = 36
def fin(k):
    b = freeze(RAW, INFO[-1]['id'], 23, k, sat=.6)
    title(b, k, 'VERSTECK', 80, WHITE, 760); title(b, k, 'STUFE %d' % INFO[0]['tot'], 110, GOLD, 900, 3)
    if k >= 10: react(b, k, 'WIE WEIT IST DEINS?', 540, 1300, t0=10, size=60, fill=GOLD); meme_bild(b, k, 'stars', 880, 1100, t0=14, size=150)
    return b
END = EndCard(RAW, [os.path.join(RAW, I['id'], '%04d.jpg' % 12) for I in INFO], tag='BAUEN · SAMMELN · KAEMPFEN', extra=badge('14 STATIONEN IM VERSTECK', 26))
SCENES = [(I['id'], st(j), NS) for j, I in enumerate(INFO)] + [('fin', fin, NE), ('end', lambda k: END(k + 30, 90), 60)]
n = len(INFO)
HITS = [[0, 'whoosh']] + [[j * NS, 'frei:plopp_0%d' % (1 + j % 2)] for j in range(1, n)] + [[n * NS, 'frei:gong_01'], [n * NS + 10, 'sparkle'], [n * NS + NE, 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=18))
