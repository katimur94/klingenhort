# Schnitt Tages-Clip „Welchen Begleiter nimmst du? 1–4“ (1080×1920, 30 fps, ~11 s) – Frage-Format, vier echte Begleiter im Kampf
# b0–b3: Nummer, Name und Seltenheit des Begleiters, sein Spezialangriff im Bild · Endkarte „Schreib deine Zahl!“
# Aufruf: PROMO_OUT=/tmp/klingenhort-begleiter python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-begleiter')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
SELT = {3: ('SELTEN', (106, 160, 255)), 4: ('EPISCH', (184, 146, 244)), 5: ('LEGENDAER', (255, 154, 58))}
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(840 / max(1, len(s)))), fill, cy, t0)
def up(s): return s.upper().replace('Ö', 'OE').replace('Ä', 'AE').replace('Ü', 'UE').replace('ß', 'SS')
N = 66
PV = [[load(os.path.join(RAW, 'b%dp' % i, '%d.png' % j)) for j in range(6)] for i in range(4)]
def beg(i):
    I = INFO[i]
    def f(k):
        b = zoom(load(os.path.join(RAW, 'b%d' % i, '%04d.jpg' % k)), 1.6 + .003 * k, -20, 60)
        title(b, k + 12, 'WELCHEN BEGLEITER', 58, WHITE, 230); title(b, k + 12, 'NIMMST DU?', 58, WHITE, 310)
        pv = PV[i][(k // 4) % len(PV[i])]; place(b, pv, W / 2 + 60, 1330, min(1.0, .3 + k * .14) * 520 / pv.width)   # echtes Bild aus dem Begleiter-Menü
        place(b, text_img(str(i + 1), 200, GOLD, stroke=12), 150, 1300, pop(k))
        title(b, k, up(I['n']), 72, WHITE, 1610); s, c = SELT[I['t']]; place(b, badge(s, 32, bg=c), W / 2, 1700, pop(k - 4))
        flash(b, k, .5, 3)
        return b
    return f
END = EndCard(RAW, [os.path.join(RAW, 'b%d' % i, '%04d.jpg' % 30) for i in range(4)], tag='SCHREIB DEINE ZAHL: 1, 2, 3 ODER 4!', extra=badge('UEBER 40 BEGLEITER · ZUCHT · EIER', 26))
SCENES = [('b%d' % i, beg(i), N) for i in range(4)] + [('end', lambda k: END(k + 30, 90), 60)]
HITS = [[0, 'whoosh']] + [[i * N, 'frei:plopp_01'] for i in range(1, 4)] + [[i * N + 4, 'sparkle'] for i in range(4)] + [[4 * N, 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
