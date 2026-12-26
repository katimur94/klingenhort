# Schnitt Tages-Clip 26.12. – Rätsel „Welcher Schleier ist echt? 1, 2 oder 3?“ (Splitterthron aus 7.3), 1080×1920, 30 fps, ~10 s
# hook (der Schleier teilt sich) → frage (Standbild mit Nummern, Countdown 3-2-1) → kampf (Trugbilder zerfallen, Nummern laufen mit) → loesung → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1226 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1226')
RAW = os.path.join(OUT, 'raw')
LOG = json.load(open(os.path.join(RAW, 'schleier', 'log.json')))
LILA = '#c8a8ff'
STOP = 45                                              # Standbild: alle drei sind ganz erschienen
REIHE = sorted(range(3), key=lambda j: LOG[STOP][j][0])   # Nummern von links nach rechts
NR = {j: REIHE.index(j) + 1 for j in range(3)}; ECHT = NR[2]
TOT = {j: next((i for i in range(len(LOG)) if LOG[i] and not LOG[i][j][2]), None) for j in range(3)}
assert TOT[2] is None and TOT[0] and TOT[1] and TOT[1] <= 214, 'Trugbilder nicht beide besiegt: %s' % TOT
FARBE = [(255, 210, 74), (142, 230, 234), (255, 138, 200)]
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def lage(j, i, s, ox, oy):
    x, y = LOG[i][j][0] * W, LOG[i][j][1] * H
    return (x - W / 2 - ox) * s + W / 2, (y - H / 2 - oy) * s + H / 2
def feld(i, s, ox=0, oy=0): return zoom(load(os.path.join(RAW, 'schleier', '%04d.jpg' % i)), s, ox, oy)
def nummer(b, j, i, s, ox, oy, sc=1, gr=64):
    x, y = lage(j, i, s, ox, oy); place(b, badge(str(NR[j]), gr, bg=FARBE[NR[j] - 1]), max(70, min(W - 70, x)), y - 150 * s, sc)
S1 = 1.08
def hook(k):
    i = 12 + k; b = feld(i, S1); title(b, k + 12, 'WER IST ECHT?', 100, GOLD, 390)
    if i >= 18: flash(b, i - 18, .5, 5, (160, 112, 240))
    return b
NF = 78
def frage(k):
    b = feld(STOP, S1 + .03 * k / NF); title(b, 30, 'WER IST ECHT?', 100, GOLD, 390)
    for j in range(3): nummer(b, j, STOP, S1, 0, 0, pop(k - 4 * NR[j]) if k < 30 else 1, 78)
    n = 3 - k // 26
    if k >= 0: title(b, k % 26, str(max(1, n)), 190, WHITE, 1660)
    return b
IDX = list(range(TOT[0] - 34, TOT[0] + 22)) + list(range(max(TOT[0] + 22, TOT[1] - 24), TOT[1] + 16)); NP = len(IDX)   # zwei Schnitte: je ein Trugbild
B0, B1 = IDX.index(TOT[0]), IDX.index(TOT[1])
def kampf(k):
    i = IDX[k]
    s = 1.3; b = feld(i, s, 0, -20)
    for j in range(3):
        if LOG[i][j][2]: nummer(b, j, i, s, 0, -20, 1, 54)
    title(b, 30, 'MAL SEHEN …', 80, WHITE, 390)
    for j, tilt in ((0, 5), (1, -5)):
        ende = TOT[1] if j == 0 else 999
        if TOT[j] <= i < ende: flash(b, i - TOT[j], .45, 4, (200, 168, 255)); react(b, i - TOT[j], 'NR. %d: NUR RAUCH!' % NR[j], 540, 1450, size=56, fill=LILA, tilt=tilt)
    return b
def loesung(k):
    i = min(229, TOT[1] + 15); s = 1.3 + .25 * ease(min(1, k / 12)); x, y = LOG[i][2][0] * W, LOG[i][2][1] * H
    ox = max(-(W - W / s) / 2, min((W - W / s) / 2, x - W / 2)); oy = max(-(H - H / s) / 2, min((H - H / s) / 2, y - H * .5))
    b = feld(i, s, ox, oy); flash(b, k, .6, 5, (255, 210, 74)); nummer(b, 2, i, s, ox, oy, 1, 80)
    title(b, k + 6, 'NUMMER %d!' % ECHT, 120, GOLD, 390)
    if k >= 8: react(b, k - 8, 'HATTEST DU RECHT?', 540, 1450, size=56, fill=WHITE, tilt=-4)
    if k >= 14: emoji_face(b, k - 14, 'cool', 540, 1620, r=64)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'schleier', '%04d.jpg' % f) for f in (30, 45, 60, 130, 160, 200)], tag='WELCHE NUMMER HATTEST DU?', extra=badge('NEU IN 7.3 · SPLITTERTHRON', 28))
SCENES = [('hook', hook, STOP - 12), ('frage', frage, NF), ('kampf', kampf, NP), ('loesung', loesung, 44), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'huh'], [6, 'dundun']] + [[o[1] + 4 * n, 'frei:plopp_01'] for n in (1, 2, 3)] + [[o[1] + 26 * n, 'tick'] for n in (1, 2)] + [[o[2] - 20, 'wirbel'], [o[2], 'whoosh'],
        [o[2] + B0, 'boing'], [o[2] + B1, 'boing'], [o[3], 'impact'], [o[3] + 4, 'frei:ding_01'], [o[4], 'frei:gong_01']]
HITS.sort(key=lambda h: h[0])
if __name__ == '__main__':
    print('Nummern', NR, 'echt', ECHT, 'Rauch', TOT, 'Kampf', NP); render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
