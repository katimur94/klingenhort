# Schnitt Tages-Clip 10.12. – Frage „Welche mythische Aura willst du?“ (1080×1920, 30 fps, ~10 s)
# hook (2×2-Raster der vier Auren) → je Aura: Held mit einem mythischen Teil (Name des Gegenstands + Aura) → Endkarte „Schreib deine Zahl“
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1210 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1210')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
ORDER = ['phoenix', 'krone', 'ernter', 'klinge']
FARBE = {'phoenix': '#ff8a3a', 'krone': '#fff0b0', 'ernter': '#7affd8', 'klinge': '#a8c8ff'}
MYTH = '#ff4fd8'
def up(s): return s.upper().replace('Ä', 'AE').replace('Ö', 'OE').replace('Ü', 'UE').replace('ß', 'SS')
def hexrgb(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def held(k, i, kk):
    return zoom(load(os.path.join(RAW, k, '%04d.jpg' % i)), 1.75 + .1 * kk / 48, 0, 40)
def hook(k):
    b = Image.new('RGBA', (W, H), (12, 10, 18, 255))
    for n, a in enumerate(ORDER):
        im = held(a, 20, 0).crop((270, 480, 810, 1440))
        x, y = (n % 2) * 540, (n // 2) * 960; b.paste(im, (x, y))
        place(b, badge(str(n + 1), 64, bg=hexrgb(FARBE[a])), x + 270, y + (150 if n < 2 else 830), pop(k - n * 4) if k >= n * 4 else 0)
    d = ImageDraw.Draw(b); d.line((540, 0, 540, H), fill=(12, 10, 18, 255), width=8); d.line((0, 960, W, 960), fill=(12, 10, 18, 255), width=8)
    title(b, k, 'WELCHE MYTHISCHE', 64, WHITE, 900); title(b, k, 'AURA WILLST DU?', 76, MYTH, 1010)
    return b
NS = 48
def seg(n):
    a = ORDER[n]; I = INFO[a]
    def f(k):
        b = held(a, min(1 + k, 49), k)
        if k < 6: flash(b, k, .45, 6, hexrgb(FARBE[a]))
        place(b, badge('%d · MYTHISCH' % (n + 1), 44, bg=(255, 79, 216)), W / 2, 330, pop(k))
        title(b, k + 4, up(I['aura']), 80, FARBE[a], 450)
        title(b, k + 8, up(I['n']), 44, WHITE, 1560)
        if n == 1 and k >= 24: emoji_face(b, k, 'cool', 900, 1720, t0=24, r=56)
        return b
    return f
END = EndCard(RAW, [os.path.join(RAW, a, '%04d.jpg' % f) for a in ORDER for f in (15, 35)], tag='SCHREIB DEINE ZAHL: 1, 2, 3 ODER 4?', extra=badge('8 MYTHISCHE AUREN IM SPIEL', 28))
SCENES = [('hook', hook, 40)] + [('aura%d' % (n + 1), seg(n), NS) for n in range(4)] + [('end', lambda k: END(k + 30, 90), 72)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'sparkle'], [0, 'frei:plopp_01'], [4, 'frei:plopp_01'], [8, 'frei:plopp_01'], [12, 'frei:plopp_01']] + \
       [[o[1 + n], 'whoosh'] for n in range(4)] + [[o[1 + n] + 2, 'sparkle'] for n in range(4)] + [[o[5], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
