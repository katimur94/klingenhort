# Schnitt Tages-Clip 27.12. – Boss-Tipp „Der Hohle König nimmt keinen Schaden? Zerschlag die Splitter!“ (7.3), 1080×1920, 30 fps, ~11 s
# hook (Schläge auf den geschützten König, Leben bleibt stehen) → tipp (Splitter 1 fällt) → zwei (Splitter 2 fällt, Schutz bricht) → drauf (Leben sinkt wieder) → Endkarte
# Die Prozentzahl ist das echte Leben des Königs aus log.json. Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1227 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1227')
RAW = os.path.join(OUT, 'raw')
L = json.load(open(os.path.join(RAW, 'kampf', 'log.json')))
LILA = '#c8a8ff'
erst = lambda g: next(i for i, x in enumerate(L) if g(x))
A, S1, S2 = erst(lambda x: x[1]), erst(lambda x: x[2] == 1), erst(lambda x: x[2] == 2)
NAH = [i for i in range(A, S1) if abs(L[i][3] - L[i][5]) < .2 and abs(L[i][4] - L[i][6]) < .1]
H0 = NAH[0] + 4; NH = 58
assert NAH[-1] >= H0 + NH - 4 and len({L[i][0] for i in range(A, S2)}) == 1, 'König nicht durchgehend geschützt'
F0 = erst(lambda x: x[2] == 2 and x[0] < L[S2][0] - .002) - 6; NF = 76
assert F0 + NF <= len(L) and L[F0 + NF - 1][0] < L[S2][0] - .04, 'Leben sinkt nicht sichtbar'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(880 / max(1, len(s)))), fill, cy, t0)
def feld(i, k, s=1.2, ox=0, oy=-60): return zoom(load(os.path.join(RAW, 'kampf', '%04d.jpg' % i)), s + .04 * k / 60, ox, oy)
def leben(b, i, col=(200, 168, 255)): place(b, badge('LEBEN KOENIG: %d %%' % round(L[i][0] * 100), 44, bg=col), W / 2, 540)
def hook(k):
    i = H0 + k; b = feld(i, k)
    title(b, k + 12, 'KEIN SCHADEN?!', 100, GOLD, 400); leben(b, i)
    if k >= 16: react(b, k - 16, 'ICH HAU DOCH DRAUF!', 540, 1440, size=52, fill=WHITE, tilt=-4)
    if k >= 24: emoji_face(b, k - 24, 'cry', 540, 1610, r=62)
    return b
N1 = 60; T1 = N1 - 26
def tipp(k):
    i = S1 - T1 + k; b = feld(i, k)
    title(b, k + 4, 'DER TRICK:', 74, WHITE, 370); title(b, k + 1, 'ERST DIE SPLITTER!', 88, GOLD, 480, 1)
    if k >= T1: flash(b, k - T1, .5, 5, (255, 210, 74)); react(b, k - T1, 'NR. 1: ZERBROESELT', 540, 1440, size=54, fill=GOLD, tilt=4)
    return b
N2 = 66; T2 = N2 - 30
def zwei(k):
    i = S2 - T2 + k; b = feld(i, k)
    if k < T2: title(b, k + 6, 'UND DER ZWEITE …', 74, WHITE, 400)
    else:
        flash(b, k - T2, .7, 6); title(b, k - T2, 'SCHUTZ WEG!', 110, GOLD, 400); react(b, k - T2, 'NR. 2: AUCH WEG', 540, 1440, size=56, fill='#ff8a6a', tilt=-4)
    return b
def drauf(k):
    i = F0 + k; b = feld(i, k, 1.3)
    title(b, k + 6, 'JETZT DRAUF!', 104, GOLD, 400); leben(b, i, (255, 138, 106))
    if k >= 26: react(b, k - 26, 'GEHT DOCH.', 540, 1440, size=64, fill=WHITE, tilt=4)
    if k >= 34: emoji_face(b, k - 34, 'cool', 540, 1610, r=62)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'kampf', '%04d.jpg' % f) for f in (H0 + 10, H0 + 40, S1 - 10, S2 - 10, F0 + 30, F0 + 60)], tag='HAST DU IHN SCHON BESIEGT?', extra=badge('BOSS-TIPP · SPLITTERTHRON', 28))
SCENES = [('hook', hook, NH), ('tipp', tipp, N1), ('zwei', zwei, N2), ('drauf', drauf, NF), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'clank'], [8, 'clank'], [16, 'huh'], [24, 'sad'], [o[1], 'whoosh'], [o[1] + 4, 'frei:ding_01'], [o[1] + T1, 'bumm'], [o[2], 'whoosh'], [o[2] + 6, 'wirbel'], [o[2] + T2, 'bumm'], [o[2] + T2 + 6, 'sparkle'],
        [o[3], 'impact'], [o[3] + 26, 'frei:plopp_01'], [o[4], 'frei:gong_01']]
HITS.sort(key=lambda h: h[0])
if __name__ == '__main__':
    print('Schutz', A, 'Splitter', S1, S2, 'Hook', H0, 'Drauf', F0, 'Ende', L[F0 + NF - 1][0], 'Bilder', o[-1]); render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
