# Schnitt Tages-Clip 08.12. – „9 Akte in 11 Sekunden“ (1080×1920, 30 fps): Tempo-Schnitt durch die Akte der Kampagne + Frage
# hook (Akt 1, Titel) → 9 × Akt (Nummer, Biom, echte Gegner des Bioms) → Endkarte „Welcher Akt ist deiner?“
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1208 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1208')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
FARBE = ['#c8b8a8', '#8ed46a', '#b8b8f0', '#ff8a4a', '#9ad8ff', '#b8d860', '#b090ff', '#ffc04a', '#a8c0ff']
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def hook(k):
    b = gameplay(RAW, 'akt1', min(k, 29), k, punch=False, drift=.05)
    title(b, k, '9 AKTE', 110, GOLD, 420); title(b, k + 4, 'IN 11 SEKUNDEN', 64, WHITE, 540, 4)
    return b
NA = 28
def akt(a):
    def f(k):
        b = gameplay(RAW, 'akt%d' % a, min(1 + k, 29), k, punch=True, drift=.08)
        if k < 3: flash(b, k, .35, 3)
        place(b, badge('AKT %d' % a, 52, bg=tuple(int(FARBE[a - 1][i:i + 2], 16) for i in (1, 3, 5))), W / 2, 380, pop(k))
        title(b, k + 6, INFO[str(a)]['biome'].upper(), 84, FARBE[a - 1], 500)
        if a == 9 and k >= 8: emoji_face(b, k, 'skull', 900, 1560, t0=8, r=60)
        return b
    return f
END = EndCard(RAW, [os.path.join(RAW, 'akt%d' % a, '0015.jpg') for a in range(1, 10)], tag='WELCHER AKT IST DEINER? 1–9 👇'.replace(' 👇', ''), extra=badge('9 AKTE · 9 BOSSE · GRATIS', 28))
SCENES = [('hook', hook, 24)] + [('akt%d' % a, akt(a), NA) for a in range(1, 10)] + [('end', lambda k: END(k + 30, 90), 66)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'roar'], [4, 'impact']] + [[o[a], 'kick'] for a in range(1, 10)] + [[o[a] + 2, 'whoosh'] for a in range(1, 10)] + [[o[9] + 8, 'frei:komisch_03'], [o[10], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
