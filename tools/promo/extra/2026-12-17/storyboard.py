# Schnitt Tages-Clip 17.12. – Challenge „Wie viele Gegner in 10 Sekunden?“ (1080×1920, 30 fps, ~13 s)
# hook → kampf (300 Bilder = 10 s Echtzeit, Stoppuhr + echter Zähler aus raw/kampf/log.json) → Ergebnis → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1217 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1217')
RAW = os.path.join(OUT, 'raw')
LOG = json.load(open(os.path.join(RAW, 'kampf', 'log.json')))
BLAU = '#7ab8ff'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def hook(k):
    b = freeze(RAW, 'kampf', 2, k, sat=.6)
    title(b, k, 'WIE VIELE GEGNER', 70, WHITE, 400); title(b, k + 4, 'IN 10 SEKUNDEN?', 80, GOLD, 500, 4)
    place(b, badge('MAGIER · LV 50 · AKT 3', 26, bg=(122, 184, 255)), W / 2, 1500, pop(k))
    return b
def kampf(k):
    b = gameplay(RAW, 'kampf', min(k, 299), k, punch=k < 5, drift=.04)
    place(b, badge(('%.1f S' % (min(k, 300) / 30)).replace('.', ','), 60, bg=(30, 24, 36), fg=(255, 255, 255)), W / 2, 330)
    n = LOG[min(k, len(LOG) - 1)]
    place(b, badge('GEGNER: %d' % n, 64, bg=(122, 184, 255)), W / 2, 1500, 1 + .1 * (1 if k and LOG[min(k, len(LOG) - 1)] != LOG[min(k - 1, len(LOG) - 1)] else 0))
    if k >= 120: emoji_face(b, k, 'cool', 920, 1680, t0=120, r=56)
    return b
NE = 36
def ende(k):
    b = freeze(RAW, 'kampf', 299, k, sat=.6)
    flash(b, k, .7, 4)
    title(b, k, '10 SEKUNDEN:', 70, WHITE, 400); title(b, k + 2, '%d GEGNER!' % LOG[-1], 96, GOLD, 520, 2)
    title(b, k + 10, 'SCHAFFST DU MEHR?', 56, BLAU, 1520, 10)
    emoji_face(b, k, 'skull', 880, 1700, t0=8, r=60)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'kampf', '%04d.jpg' % f) for f in range(30, 299, 40)], tag='WIE VIELE SCHAFFST DU?', extra=badge('4 KLASSEN · 9 AKTE · GRATIS', 28))
SCENES = [('hook', hook, 24), ('kampf', kampf, 300), ('ende', ende, NE), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'frei:plopp_01'], [o[1], 'impact']] + [[o[1] + s * 30, 'tick'] for s in range(1, 10)] + [[o[2], 'frei:gong_01'], [o[2] + 8, 'frei:komisch_03'], [o[3], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=30))
