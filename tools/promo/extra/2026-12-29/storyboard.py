# Schnitt Tages-Clip 29.12. – Meme „Alle: … / Der Zwerg:“ (Ende „Den Thron zerschlagen“ aus 7.3), 1080×1920, 30 fps, ~11 s
# hook (der Hohle König fällt) → wahl („Den Thron zerschlagen“ wird angetippt) → ilvaine, nessa (echte, ernste Epilog-Zeilen) → zwerg (Borins echte Zeile, Kasten und Kopf groß vor dem Schlachtfeld) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1229 python3 storyboard.py
import os, sys, json, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1229')
RAW = os.path.join(OUT, 'raw')
SG = json.load(open(os.path.join(RAW, 'sieg', 'info.json'))); EN = json.load(open(os.path.join(RAW, 'ende', 'info.json')))
assert SG['aus'] == 1 and 28 <= SG['sieg'] <= 80, 'Sieg nicht im Bild'
assert 'Nur ehrlicher' in EN['txt'][3] and 'In hundert Jahren' in EN['txt'][2] and 'Borin' in EN['txt'][4] and 'Türstopper' in EN['txt'][4], 'Epilog-Zeilen anders'
EIS, LILA = '#8ee6ea', '#c8a8ff'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(880 / max(1, len(s)))), fill, cy, t0)
def bild(n): return load(os.path.join(RAW, 'ende', n + '.jpg'))
V = 22
def hook(k):
    i = min(109, SG['sieg'] - V + k); b = zoom(load(os.path.join(RAW, 'sieg', '%04d.jpg' % i)), 1.15 + .05 * k / 50, 0, 60)
    title(b, k + 12, 'DAS EPISCHE FINALE', 60, GOLD, 390)
    if k >= V: flash(b, k - V, .7, 7); react(b, k - V, 'KOENIG BESIEGT!', 540, 1440, size=60, fill=GOLD, tilt=-4)
    return b
T = 16
def wahl(k):
    x, y, w, h = (EN['box'][q] * 2 for q in ('x', 'y', 'width', 'height')); s = 1 + .55 * ease(min(1, k / 12))
    ox = max(-(W - W / s) / 2, min((W - W / s) / 2, x + w / 2 - W / 2)); oy = max(-(H - H / s) / 2, min((H - H / s) / 2, y + h / 2 - 150 - H / 2))
    b = zoom(bild('wahl'), s, ox, oy); b.alpha_composite(Image.new('RGBA', (W, 330), (12, 10, 20, 225))); title(b, k + 6, 'ICH: KAPUTT DAMIT!', 60, EIS, 230)
    if k >= T: flash(b, k - T, .8, 6, (142, 230, 234)); react(b, k - T, 'KRACK!', 540, 1440, size=96, fill=WHITE, tilt=6)
    return b
def kasten(n):
    """nur Name und Text aus dem echten Dialogkasten ausgeschnitten, auf Bildbreite vergrößert"""
    x0, y0, x1, y1 = (int(v * 2) for v in EN['kasten'][n]['g']); c = bild('z%d' % n).crop((x0 + 98, y0 + 4, x1 - 4, y1 - 4)); s = 1010 / c.width
    c = c.resize((1010, int(c.height * s)), Image.BILINEAR); r = Image.new('RGBA', (1022, c.height + 12), (232, 176, 74, 255)); r.paste(c, (6, 6)); return r
def kopf(n, h=330):
    im = Image.open(os.path.join(RAW, 'ende', 'kopf%d.png' % n)).convert('RGBA'); im = im.crop(im.getbbox()); s = max(1, h // im.height); return im.resize((im.width * s, im.height * s), Image.NEAREST)
KA = {n: kasten(n) for n in (2, 3, 4)}; KO = {n: kopf(n) for n in (2, 3, 4)}
def buehne(k, n, i, f=.45):
    b = darken(zoom(load(os.path.join(RAW, 'sieg', '%04d.jpg' % i)), 1.3 + .05 * k / 50, 0, 60), f, 3).convert('RGBA')
    place(b, glow_disc(330, (232, 176, 74, 255), 110), W / 2, 740); place(b, KO[n], W / 2, 740 - abs(math.sin(k / 5)) * 22, pop(k) if k < 8 else 1)
    place(b, KA[n], W / 2, 1120); return b
def zeile(n, kopf_, spruch, col, face, tilt, i0):
    def f(k):
        b = buehne(k, n, min(109, i0 + k // 2)); title(b, k + 6, kopf_, 100, col, 400)
        if k >= 14: react(b, k - 14, spruch, 540, 1440, size=58, fill=WHITE, tilt=tilt)
        if k >= 20 and face: emoji_face(b, k - 20, face, 540, 1610, r=62)
        return b
    return f
Z = 42
def zwerg(k):
    b = buehne(k, 4, 109, .4); title(b, k + 6, 'DER ZWERG:', 108, '#e8b04a', 400)
    if k >= Z: flash(b, k - Z, .3, 4); react(b, k - Z, 'TUERSTOPPER?!', 540, 1440, size=74, fill=WHITE, tilt=6)
    if k >= Z + 8: emoji_face(b, k - Z - 8, 'meh', 540, 1620, r=70)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'sieg', '%04d.jpg' % f) for f in (5, 25, 45, 60, 75, 90)], tag='WAS MACHST DU MIT DEM THRON?', extra=badge('NEU IN 7.3 · 8 ENDEN', 28))
SCENES = [('hook', hook, 50), ('wahl', wahl, 38), ('ilvaine', zeile(2, 'ALLE:', 'WIE POETISCH …', '#79e04a', 'cry', -4, 70), 56), ('nessa', zeile(3, 'ALLE:', 'SO BEWEGEND …', '#8ab8ff', None, 4, 80), 52), ('zwerg', zwerg, 86), ('end', lambda k: END(k + 30, 90), 56)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'wirbel'], [V, 'bumm'], [o[1], 'whoosh'], [o[1] + T, 'clank'], [o[1] + T + 1, 'impact'], [o[2], 'sparkle'], [o[2] + 18, 'sad'], [o[3], 'sparkle'], [o[4], 'scratch'], [o[4] + Z, 'dundun'], [o[4] + Z + 8, 'boing'], [o[5], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
