# Schnitt Tages-Clip 20.12. – Mini-Tutorial „Nur eine Hand frei? Einhand-Modus“ (neu in 7.2), 1080×1920, 30 fps, ~10,5 s
# hook (echter Kampf, Frage) → steuerung (echter Knopf „EINHAND AUS“ → „AN“) → kampf (nur laufen, Angriffstaste nie gedrückt, echter Zähler)
# → fazit (Standbild „Neu in 7.2“) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1220 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1220')
RAW = os.path.join(OUT, 'raw')
LOG = json.load(open(os.path.join(RAW, 'kampf', 'log.json')))
INFO = json.load(open(os.path.join(RAW, 'info.json')))
assert INFO['jDruck'] == 0
EIS = '#9ad8ff'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def hook(k):
    b = gameplay(RAW, 'kampf', 2 + k, k, punch=k < 5)
    title(b, k, 'NUR EINE HAND FREI?', 72, GOLD, 360)
    if k >= 12: react(b, k - 12, 'DIE ANDERE HAELT DEN KAKAO', 540, 1500, size=44, fill=WHITE, tilt=-4)
    if k >= 20: emoji_face(b, k - 20, 'meh', 900, 1660, r=58)
    return b
def steuerung(k):
    b = zoom(load(os.path.join(RAW, 'steuerung', '%04d.jpg' % min(k, 29))), 1.15, 0, 125)
    title(b, k, 'STEUERUNG → EINHAND-MODUS', 52, GOLD, 130)
    if k >= 12: flash(b, k - 12, .5, 4, (255, 210, 74)); react(b, k - 12, 'EINHAND: AN', 540, 1760, size=64, fill=GOLD)
    return b
NK, K0 = 150, 20
def kampf(k):
    i = K0 + k; b = gameplay(RAW, 'kampf', min(i, 169), k, punch=k < 5, drift=.05)
    title(b, k, 'ICH LAUFE NUR …', 66, WHITE, 330)
    place(b, badge('ANGRIFFSTASTE: 0x GEDRUECKT', 36, bg=(154, 216, 255)), W / 2, 450, pop(k))
    n = LOG[min(i, len(LOG) - 1)] - LOG[K0]
    neu = [j for j in range(K0 + 1, i + 1) if LOG[j] != LOG[j - 1]]
    place(b, badge('BESIEGT: %d' % n, 50), W / 2, 1470, 1 + .14 * max(0, 1 - (i - neu[-1]) / 5) if neu else 1)
    if k >= 50: react(b, k - 50, 'ER HAUT VON SELBST ZU', 540, 1610, size=48, fill=EIS, tilt=4)
    if k >= 90: emoji_face(b, k - 90, 'cool', 920, 1760, r=56)
    return b
def fazit(k):
    b = freeze(RAW, 'kampf', 169, k, sat=.5)
    title(b, k, 'EINHAND-MODUS', 84, GOLD, 820); title(b, k + 3, 'NEU IN 7.2', 60, WHITE, 940, 3)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'kampf', '%04d.jpg' % f) for f in range(20, 169, 25)], tag='SPIELST DU MIT EINER HAND?', extra=badge('HANDY & PC', 28))
SCENES = [('hook', hook, 45), ('steuerung', steuerung, 30), ('kampf', kampf, NK), ('fazit', fazit, 24), ('end', lambda k: END(k + 30, 90), 66)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
KILLS = [o[2] + j - K0 for j in range(K0 + 1, K0 + NK) if LOG[j] != LOG[j - 1]]
HITS = [[0, 'impact'], [12, 'frei:plopp_01'], [20, 'huh'], [o[1], 'whoosh'], [o[1] + 12, 'frei:ding_01'], [o[2], 'scratch']] + [[f, 'kick'] for f in KILLS] + \
       [[o[2] + 50, 'frei:plopp_01'], [o[2] + 90, 'sparkle'], [o[3], 'pauke'], [o[4], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
