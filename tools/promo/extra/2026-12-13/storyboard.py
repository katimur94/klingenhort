# Schnitt Tages-Clip 13.12. – Frage „Welcher Vogel bringt deine Beute heim?“ (1080×1920, 30 fps, ~10 s)
# hook → je Vogel: echter Abflug vom Helden in den Endlosen Landen (Nummer, Name, Plätze aus BIRDS) → Endkarte „Schreib deine Zahl 1–5“
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1213 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1213')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json')))['info']
ORDER = ['spatz', 'taube', 'rabe', 'eule', 'phoenix']
FARBE = {'spatz': '#d8a868', 'taube': '#a8c0e0', 'rabe': '#9a8ad8', 'eule': '#e8c070', 'phoenix': '#ff8a3a'}
def hexrgb(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def up(s): return s.upper().replace('Ä', 'AE').replace('Ö', 'OE').replace('Ü', 'UE').replace('ß', 'SS')
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def wiese(v, i, k):
    return zoom(load(os.path.join(RAW, v, '%04d.jpg' % i)), 1.45 + .05 * k / 44, 40, -170)
def hook(k):
    b = wiese('spatz', 0, 0)
    title(b, k, 'BEUTEL VOLL?', 84, WHITE, 420); title(b, k + 6, 'SCHICK EINEN VOGEL!', 60, GOLD, 530, 6)
    return b
NS = 44
def seg(n):
    v = ORDER[n]; I = INFO[v]
    def f(k):
        b = wiese(v, min(2 + k, 45), k)
        place(b, badge('%d' % (n + 1), 70, bg=hexrgb(FARBE[v])), W / 2, 330, pop(k))
        title(b, k + 3, up(I['n']), 84, FARBE[v], 450)
        title(b, k + 8, 'TRAEGT %d DINGE HEIM' % I['slots'], 48, WHITE, 1520, 8)
        if v == 'phoenix' and k >= 14: emoji_face(b, k, 'cool', 900, 1690, t0=14, r=58)
        if v == 'spatz' and k >= 20: emoji_face(b, k, 'meh', 900, 1690, t0=20, r=52)
        return b
    return f
END = EndCard(RAW, [os.path.join(RAW, v, '%04d.jpg' % 12) for v in ORDER], tag='WELCHEN VOGEL WILLST DU? 1–5', extra=badge('MAGISCHE VOEGEL · ENDLOSE LANDE', 28))
SCENES = [('hook', hook, 24)] + [('v%d' % (n + 1), seg(n), NS) for n in range(5)] + [('end', lambda k: END(k + 30, 90), 70)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'frei:plopp_01'], [6, 'frei:ding_01']] + [[o[1 + n], 'whoosh'] for n in range(5)] + [[o[1 + n] + 4, 'sparkle'] for n in range(5)] + [[o[5] + 14, 'frei:komisch_03'], [o[6], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
