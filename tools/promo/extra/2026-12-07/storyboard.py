# Schnitt Tages-Clip 07.12. – Frage „Wen forderst du zuerst heraus?“ (1080×1920, 30 fps, ~10 s)
# hook (alle vier Feldherren im Raster) → je Reich: Feldherr/Feldherrin erscheint in der Belagerung (Nummer, Name, Reich) → Endkarte „Schreib deine Zahl“
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1207 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1207')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
ORDER = ['aurelien', 'nordmark', 'sylvara', 'karth']
NAME = {'aurelien': 'SERAPHINE', 'nordmark': 'BJARN EISENFAUST', 'sylvara': 'THALOR DORNHAND', 'karth': 'VEX ASCHENZUNGE'}
TITEL = {'aurelien': 'FELDHERRIN', 'nordmark': 'FELDHERR', 'sylvara': 'FELDHERR', 'karth': 'FELDHERRIN'}
def hexrgb(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def feld(r, i, k):
    s = 1.4 + .05 * k / 48; h = H / s
    return zoom(load(os.path.join(RAW, 'fh_' + r, '%04d.jpg' % i)), s, 0, -(H - h) / 2)
def hook(k):
    b = Image.new('RGBA', (W, H), (12, 10, 18, 255))
    for n, r in enumerate(ORDER):
        im = load(os.path.join(RAW, 'fh_' + r, '%04d.jpg' % 30)).crop((240, 67, 840, 1134)).resize((540, 960), Image.BILINEAR)
        x, y = (n % 2) * 540, (n // 2) * 960; b.paste(im, (x, y))
        place(b, badge(str(n + 1), 64, bg=hexrgb(INFO[r]['farbe'])), x + 270, y + (130 if n < 2 else 830), pop(k - n * 4) if k >= n * 4 else 0)
    d = ImageDraw.Draw(b); d.line((540, 0, 540, H), fill=(12, 10, 18, 255), width=8); d.line((0, 960, W, 960), fill=(12, 10, 18, 255), width=8)
    title(b, k, 'WEN FORDERST DU', 70, WHITE, 900); title(b, k, 'ZUERST HERAUS?', 76, GOLD, 1010)
    return b
NS = 50
def seg(n):
    r = ORDER[n]; c = INFO[r]['farbe']
    def f(k):
        b = feld(r, min(8 + k, 57), k)
        if k < 10: flash(b, k, .5, 4, hexrgb(c))
        place(b, badge('%d · %s' % (n + 1, INFO[r]['reich'].upper()), 44, bg=hexrgb(c)), W / 2, 1330, pop(k))
        title(b, k + 4, TITEL[r], 50, WHITE, 1440)
        title(b, k + 2, NAME[r], 76, c, 1540)
        if n == 3 and k >= 26: emoji_face(b, k, 'skull', 920, 1720, t0=26, r=56)
        if n == 1 and k >= 26: emoji_face(b, k, 'cool', 920, 1720, t0=26, r=56)
        return b
    return f
END = EndCard(RAW, [os.path.join(RAW, 'fh_' + r, '%04d.jpg' % f) for r in ORDER for f in (24, 40)], tag='SCHREIB DEINE ZAHL: 1, 2, 3 ODER 4?', extra=badge('NEU IN 7.0 · FELDHERREN', 28))
SCENES = [('hook', hook, 40)] + [('fh%d' % (n + 1), seg(n), NS) for n in range(4)] + [('end', lambda k: END(k + 30, 90), 72)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [0, 'frei:plopp_01'], [4, 'frei:plopp_01'], [8, 'frei:plopp_01'], [12, 'frei:plopp_01'], [22, 'dundun']] + \
       [[o[1 + n], 'whoosh'] for n in range(4)] + [[o[1 + n] + 2, 'pauke'] for n in range(4)] + [[o[4] + 26, 'huh'], [o[5], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
