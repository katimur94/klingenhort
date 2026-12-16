# Schnitt Tages-Clip 16.12. – Boss-Challenge „Pyraxis, der Uralte – wie schnell schaffst du ihn?“ (1080×1920, 30 fps, ~12 s)
# hook (Standbild Pyraxis) → kampf in Echtzeit ab seinem Erscheinen (Stoppuhr = Bild / 30, Boss-Leben aus raw/info.json) → Sieg → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1216 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1216')
RAW = os.path.join(OUT, 'raw')
LOG = json.load(open(os.path.join(RAW, 'info.json')))['boss']['log']
TOT = next(i for i, x in enumerate(LOG) if x['bh'] <= 0)
ROT = '#ff6a3a'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def hook(k):
    b = freeze(RAW, 'boss', 40, k, sat=.7)
    place(b, badge('AKT 8 · DRACHENHORT', 38, bg=(255, 106, 58)), W / 2, 300, pop(k))
    title(b, k + 2, 'PYRAXIS,', 92, ROT, 420); title(b, k + 6, 'DER URALTE', 72, GOLD, 520, 4)
    return b
NK = TOT + 18
def kampf(k):
    b = gameplay(RAW, 'boss', min(k, 449), k, punch=k < 5, drift=.05)
    t = min(k, TOT) / 30
    place(b, badge(('%.1f S' % t).replace('.', ','), 70, bg=(30, 24, 36) if k < TOT else (255, 210, 74), fg=(255, 255, 255) if k < TOT else (17, 14, 23)), W / 2, 1460, 1 if k < TOT else 1 + .2 * max(0, 1 - (k - TOT) / 6))
    hp = LOG[min(k, len(LOG) - 1)]['bh']
    if k < TOT: title(b, 99, 'BOSS: %d %%' % round(hp * 100), 46, ROT, 1580)
    else:
        flash(b, k - TOT, .8, 5); title(b, k - TOT, 'BESIEGT!', 96, GOLD, 360); emoji_face(b, k - TOT, 'cool', 900, 1700, t0=4, r=60)
    if 60 <= k < TOT: title(b, 99, 'RITTERIN LV 45', 40, WHITE, 360)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'boss', '%04d.jpg' % f) for f in range(30, TOT, 30)], tag='SCHAFFST DU IHN SCHNELLER?', extra=badge('9 AKTE · 9 BOSSE · GRATIS', 28))
SCENES = [('hook', hook, 26), ('kampf', kampf, NK), ('end', lambda k: END(k + 30, 90), 66)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'roar'], [2, 'dundun'], [o[1], 'impact']] + [[o[1] + s * 30, 'tick'] for s in range(1, TOT // 30 + 1)] + [[o[1] + TOT, 'frei:gong_01'], [o[1] + TOT + 2, 'sparkle'], [o[2], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=24))
