# Schnitt Tages-Clip 24.12. – Fund-Clip „Bescherung! Welche Truhe ist deine?“ (Truhen der Endlosen Lande), 1080×1920, 30 fps, ~11 s
# reihe (durchgehende Aufnahme: Holz → Standbild beim mythischen Fund → Eisen → Gold → verschlossen → verflucht mit Falle) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1224 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1224')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json'))); AUF = INFO['auf']
assert len(AUF) == 5 and ['item', 'Phönixpanzer', 6] in INFO['funde'][0][1], 'andere Beute als im Schnitt behauptet'
PINK = '#ff6ae0'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
NAMEN = [('1 HOLZTRUHE', (201, 140, 82)), ('2 EISENTRUHE', (170, 190, 220)), ('3 GOLDTRUHE', (255, 210, 74)), ('4 VERSCHLOSSEN', (150, 160, 185)), ('5 VERFLUCHT', (200, 130, 255))]
STOP, NSTOP, KNALL = 45, 26, AUF[4] + 27   # Standbild beim Phönixpanzer · Falle knallt 0,9 s nach dem Öffnen
AB = [0, STOP + 3] + [a - 18 for a in AUF[2:]]
def bild(i, k, f=0):
    b = zoom(load(os.path.join(RAW, 'reihe', '%04d.jpg' % min(249, i))), 1.02 + f)
    title(b, k + 12, 'BESCHERUNG!', 92, GOLD, 400)
    n = max(j for j in range(5) if AB[j] <= i)
    place(b, badge(NAMEN[n][0], 48, bg=NAMEN[n][1]), W / 2, 515, pop(i - AB[n]) if n else 1)
    return b
def r(b, i, von, bis, s, size=52, fill=WHITE, tilt=4):
    if von <= i < bis: react(b, i - von, s, 540, 1440, size=size, fill=fill, tilt=tilt)
def holz(k):
    b = bild(2 + k, k); r(b, 2 + k, 4, 22, 'NUR HOLZ …', 54, tilt=-4); r(b, 2 + k, 26, 99, 'MOMENT …', 60, PINK); return b
def stop(k):
    b = bild(STOP, 40, .12 * ease(min(1, k / 8))); flash(b, k, .6, 5, (255, 120, 230))
    react(b, k, 'MYTHISCH?!', 540, 1440, size=82, fill=PINK, tilt=-5)
    if k >= 6: emoji_face(b, k - 6, 'cry', 540, 1620, r=66)
    return b
def rest(k):
    i = STOP + k; b = bild(i, 40)
    r(b, i, AUF[2] + 6, AUF[2] + 34, 'KLIMPER, KLIMPER', 48, GOLD, -4)
    r(b, i, AUF[3] + 4, AUF[3] + 26, 'SCHLUESSEL DABEI!', 48)
    r(b, i, AUF[4] - 16, AUF[4] + 8, 'DIE LILANE? HMMM …', 48, '#d8a8ff', -4)
    if KNALL <= i: flash(b, i - KNALL, .7, 5, (255, 140, 60))
    r(b, i, KNALL + 3, 999, 'EINE FALLE!', 72, '#ff6a4a', 5)
    if i >= KNALL + 8: emoji_face(b, i - KNALL - 8, 'skull', 540, 1610, r=66)
    return b
NR = 249 - STOP
END = EndCard(RAW, [os.path.join(RAW, 'reihe', '%04d.jpg' % f) for f in range(20, 240, 30)], tag='WELCHE TRUHE IST DEINE? 1–5', extra=badge('FROHE WEIHNACHTEN!', 32))
SCENES = [('holz', holz, STOP - 2), ('stop', stop, NSTOP), ('rest', rest, NR), ('end', lambda k: END(k + 30, 90), 62)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
R0 = o[2] - STOP
HITS = [[0, 'sparkle'], [AUF[0], 'frei:plopp_01'], [24, 'wirbel'], [o[1], 'impact'], [o[1] + 6, 'frei:ding_01'], [R0 + AUF[1], 'clank'], [R0 + AUF[2], 'frei:ding_01'], [R0 + AUF[2] + 6, 'sparkle'],
        [R0 + AUF[3], 'ting'], [R0 + AUF[4] - 16, 'huh'], [R0 + AUF[4], 'dundun'], [R0 + KNALL, 'bumm'], [R0 + KNALL + 10, 'sad'], [o[3], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
