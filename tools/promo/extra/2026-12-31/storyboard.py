# Schnitt Tages-Clip 31.12. – Silvester „Welches Feuerwerk ist deins? 1–4“, 1080×1920, 30 fps, ~11 s
# start (Countdown 3-2-1) → f1 Meteorhagel → f2 Erdbeben → f3 Pfeilsturm → f4 Schattenklone → raster (alle vier, Zahl kommentieren) → Endkarte „Guten Rutsch!“
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1231 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1231')
RAW = os.path.join(OUT, 'raw')
INF = [json.load(open(os.path.join(RAW, 'info%d.json' % k))) for k in range(4)]
assert all(i['lv'] == 50 for i in INF), 'Meisterschaft nicht auf Stufe 50'
FOLGE = [1, 0, 3, 2]; FARBE = ['#ffd24a', '#fff08a', '#8ee6ea', '#c8a8ff']; BG = [(255, 210, 74), (255, 240, 138), (142, 230, 234), (200, 168, 255)]
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(880 / max(1, len(s)))), fill, cy, t0)
def feld(u, i, k, s=1.12, oy=0): return zoom(load(os.path.join(RAW, 'ult%d' % u, '%04d.jpg' % min(119, i))), s + .05 * k / 45, 0, oy)
C = 16
def start(k):
    b = feld(1, max(0, 40 - 3 * C + k), k, 1.1); n = 3 - k // C
    title(b, k + 12, 'SILVESTER', 104, GOLD, 330); title(b, k + 12, 'IN KLINGENHORT', 56, WHITE, 440)
    title(b, k % C + (3 if k < 1 else 0), str(n), 420, WHITE, 1250); return b
def kracher(n, i0, spruch=None, s=1.12, oy=0, t=14):
    u = FOLGE[n]
    def f(k):
        b = feld(u, i0 + k, k, s, oy)
        if n == 0: flash(b, k, .5, 5, (255, 210, 74))
        place(b, badge(str(n + 1), 84, bg=BG[n]), W / 2, 270, pop(k + 2)); title(b, k + 3, INF[u]['n'].upper(), 92, FARBE[n], 420)
        if spruch and k >= t: react(b, k - t, spruch, 540, 1450, size=62, fill=WHITE, tilt=-4 if n % 2 else 4)
        return b
    return f
RS = [44, 50, 42, 40]
def raster(k):
    b = Image.new('RGBA', (W, H), (12, 10, 20, 255))
    for n, u in enumerate(FOLGE):
        im = load(os.path.join(RAW, 'ult%d' % u, '%04d.jpg' % min(119, RS[n] + k))); oy = 120 if u == 3 else 0
        b.paste(im.crop((150, 330 + oy, 930, 330 + oy + 1387)).resize((540, 960), Image.BILINEAR), (n % 2 * 540, n // 2 * 960))
    d = ImageDraw.Draw(b); d.rectangle((536, 0, 543, H), fill=(232, 176, 74)); d.rectangle((0, 956, W, 963), fill=(232, 176, 74))
    for n in range(4): place(b, badge(str(n + 1), 76, bg=BG[n]), n % 2 * 540 + 270, n // 2 * 960 + (230 if n < 2 else 165), pop(k + 2 - 2 * n) if k < 16 else 1)
    react(b, k, 'WELCHES IST DEINS?', 540, 960, size=56, fill=GOLD, tilt=-2); return b
END = EndCard(RAW, [os.path.join(RAW, 'ult%d' % u, '%04d.jpg' % f) for u, f in ((1, 64), (0, 64), (0, 75), (3, 60), (1, 80), (2, 48))], tag='GUTEN RUTSCH INS JAHR 2027!', extra=badge('SCHREIB DEINE ZAHL: 1–4'.replace('–', '-'), 28))
SCENES = [('start', start, 3 * C), ('f1', kracher(0, 40, 'BOOOM!', t=20), 56), ('f2', kracher(1, 47, 'DER BODEN BEBT!', oy=-40), 42), ('f3', kracher(2, 41, None, oy=140), 34), ('f4', kracher(3, 40, 'KLEIN, ABER FIES', s=1.45, oy=-60), 38), ('raster', raster, 52), ('end', lambda k: END(k + 30, 90), 62)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'tick'], [C, 'tick'], [2 * C, 'tick'], [2 * C + 2, 'whoosh'], [o[1], 'bumm'], [o[1] + 14, 'meteor'], [o[1] + 32, 'impact'], [o[2], 'whoosh'], [o[2] + 8, 'bumm'], [o[3], 'pfeile'], [o[3] + 14, 'pfeile'], [o[4], 'sparkle'], [o[4] + 14, 'boing'],
        [o[5], 'impact'], [o[5] + 4, 'frei:plopp_01'], [o[6], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=14))
