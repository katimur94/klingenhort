# Schnitt Update-Clip 7.0 „Krieg der Kronen 4 – Belagerung“ (1080×1920, 30 fps, ~14 s), mit Faxen
# hook (Held hämmert aufs Burgtor, UPDATE 7.0) → karte (Festung antippen, „Festung belagern“) → tor (das Tor bricht)
# → hof (Burghof halten → die Feldherrin erscheint) → fh (Kampf, sie fällt) → sieg (echtes Ergebnis: Festung geplündert, Feldherrin Stufe 2) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.0 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-7.0')
RAW = os.path.join(OUT, 'raw')
AUR, KARTH = '#f0c850', '#e8563a'
BOX = {s: json.load(open(os.path.join(RAW, s, 'box.json'))) for s in ('karte', 'sieg')}
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(820 / max(1, len(s)))), fill, cy, t0)
def feld(sc, i, k, s=1.22, oy=-150):
    """Schlachtfeld: leicht heran an Mauer und Tor (die obere Bildhälfte)"""
    im = load(os.path.join(RAW, sc, '%04d.jpg' % i)); s2 = s + .04 * k / 60
    return zoom(im, s2, 0, oy)
def tafel(sc, i, top=380, maxh=1250, glow=None):
    im = load(os.path.join(RAW, sc, '%04d.jpg' % i)); bx = BOX[sc][min(i, len(BOX[sc]) - 1)]
    x, y, w, h = [v * 2 for v in bx['panel']]; s = min(1060 / w, maxh / h)
    b = darken(im, .25, 12)
    cut = im.crop((x, y, x + w, y + h)).resize((int(w * s), int(h * s)), Image.BILINEAR); x0 = (W - cut.width) // 2
    b.paste(cut, (x0, top), cut)
    if glow and bx.get(glow):
        gx, gy, gw, gh = [v * 2 for v in bx[glow]]; X0, Y0 = x0 + (gx - x) * s, top + (gy - y) * s
        d = ImageDraw.Draw(b); a = 6 + int(3 * math.sin(i * .5))
        d.rectangle((X0 - a, Y0 - a, X0 + gw * s + a, Y0 + gh * s + a), outline=(255, 210, 74, 255), width=6)
    return b
def hook(k):
    b = feld('tor', 14 + k, k)
    place(b, badge('UPDATE 7.0', 40), W / 2, 300, 1 if k < 1 else pop(k))
    title(b, k + 12, 'BELAGERUNG!', 92, GOLD, 430)
    if k >= 14: title(b, k, 'STUERM DIE FESTUNG', 52, WHITE, 1500, 14)
    return b
def karte(k):
    i = min(4 + k, 45); b = tafel('karte', i, glow='bel' if 12 <= i < 28 else 'fz' if i >= 30 else None)
    title(b, k + 12, 'FESTUNG ANTIPPEN', 64, GOLD, 210)
    if k >= 26: react(b, k, 'DREI PHASEN. EINE SCHLACHT.', 540, 1780, t0=26, size=44, fill=WHITE)
    return b
NT = 50
def tor(k):
    i = 44 + k; b = feld('tor', min(i, 95), k)
    title(b, k, '1 · BRICH DAS TOR', 64, GOLD, 330)
    if i >= 54: flash(b, i - 54, .8, 5); title(b, i - 54, 'KRAWUMM!', 100, WHITE, 1450)
    if i >= 60: emoji_face(b, i - 60, 'cool', 900, 1640, r=60)
    return b
NH = 104
def hof(k):
    i = 6 + k; b = feld('hof', min(i, 109), k)
    if i < 62:
        title(b, k, '2 · HALTE DEN BURGHOF', 60, '#79c24e', 330)
        if k >= 20: react(b, k, 'NICHT RAUSGEHEN!', 540, 1560, t0=20, size=50, fill=WHITE)
    else:
        title(b, i - 62, '3 · DIE FELDHERRIN', 64, KARTH, 330)
        flash(b, i - 62, .6, 4, (232, 86, 58))
        title(b, i - 62 + 6, 'VEX ASCHENZUNGE', 56, WHITE, 1450, 6)
        if i >= 74: react(b, i - 74, '"ZEIG MIR, WARUM."', 540, 1600, size=46, fill=KARTH)
        if i >= 80: emoji_face(b, i - 80, 'skull', 900, 1760, r=56)
    return b
NF = 58
def fh(k):
    i = 42 + k; b = feld('fh', min(i, 99), k)
    title(b, k, 'SIE MERKT SICH DICH', 58, KARTH, 330)
    if k >= 30: react(b, k, 'UND WIRD STAERKER', 540, 1560, t0=30, size=50, fill=WHITE)
    return b
def sieg(k):
    b = tafel('sieg', min(k, 43), top=330, glow='fh')
    title(b, k + 12, 'GEPLUENDERT!', 96, AUR, 200)
    flash(b, k, .8, 5)
    if k >= 10: meme_bild(b, k, 'stars', 930, 1760, t0=10, size=140)
    if k >= 20: emoji_face(b, k, 'meh', 150, 1760, t0=20, r=56)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'tor', '%04d.jpg' % f) for f in range(10, 96, 14)], tag='WELCHE FESTUNG FAELLT ZUERST?', extra=badge('UPDATE 7.0 · BELAGERUNG', 28))
SCENES = [('hook', hook, 30), ('karte', karte, 42), ('tor', tor, NT), ('hof', hof, NH), ('fh', fh, NF), ('sieg', sieg, 44), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'roar'], [4, 'impact'], [o[1], 'whoosh'], [o[1] + 8, 'frei:ding_01'], [o[1] + 26, 'frei:plopp_01'], [o[2] + 2, 'pfeile'],
        [o[2], 'whoosh'], [o[2] + 10, 'bumm'], [o[2] + 16, 'frei:komisch_03'], [o[3], 'whoosh'], [o[3] + 20, 'frei:plopp_01'],
        [o[3] + 56, 'dundun'], [o[3] + 68, 'frei:gong_01'], [o[4], 'impact'], [o[4] + 30, 'frei:komisch_03'], [o[5], 'frei:gong_01'], [o[5] + 10, 'sparkle'], [o[6], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
