# Schnitt Tages-Clip 02.01.2027 – Wette „Wer bringt die beste Beute? 1, 2 oder 3“ (Begleiter-Expeditionen), 1080×1920, 30 fps, ~11 s
# start (drei Bahnen, Countdown der 12 Stunden im Zeitraffer) → b1 · b2 · b3 (echte Reiseberichte, Beute ploppt Stück für Stück auf) → Endkarte mit Frage
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-0102 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-0102')
RAW = os.path.join(OUT, 'raw')
Z = json.load(open(os.path.join(RAW, 'zurueck.json')))
T = lambda j: ' | '.join(b['t'] for b in Z[j]['b'])
assert [z['ok'] for z in Z] == [1, 1, 0] and 'Milchzahn' in T(0) and 'Episches Ei' in T(1) and 'panzer' in T(2), 'andere Beute als im Schnitt behauptet'
FARBE = [(255, 150, 80), (255, 210, 74), (150, 205, 255)]; HEX = ['#ff9650', '#ffd24a', '#96cdff']; NAME = ['FLITZ', 'FUNKI', 'UHU']
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(880 / max(1, len(s)))), fill, cy, t0)
def bild(sc, n): return load(os.path.join(RAW, sc, '%04d.jpg' % n))
LH = 356
def bahn(j, k):
    """eine Bahn: die echte Szene, Ausschnitt um den Begleiter"""
    im = bild('lauf%d' % (j + 1), k % 48); w = int((im.height - 8) * W / LH); x = im.width - w - 4
    return im.crop((x, 4, x + w, im.height - 4)).resize((W, LH), Image.NEAREST)
Y = [700, 1080, 1460]
def start(k):
    b = Image.new('RGBA', (W, H), (17, 14, 23, 255))
    for j in range(3):
        place(b, bahn(j, k), W / 2, Y[j]); place(b, badge('%d %s' % (j + 1, NAME[j]), 50, bg=FARBE[j]), 225, Y[j] - LH / 2 + 52, pop(k + 12 - j * 3))
    if k < 54:
        title(b, k + 14, 'WER BRINGT DIE', 70, WHITE, 270); title(b, k + 14, 'BESTE BEUTE?', 84, GOLD, 385)
        if k >= 26: react(b, k - 26, 'TIPP JETZT!', 690, 1270, size=60, fill=GOLD, tilt=-4)
    else:
        q = min(1, (k - 54) / 30); title(b, k - 54 + 4, '12 STUNDEN WEG', 66, WHITE, 270); title(b, 20, '%02d:%02d' % divmod(int(q * 720), 60), 110, GOLD, 395)
        d = ImageDraw.Draw(b); d.rectangle((120, 472, 960, 492), fill=(50, 42, 66, 255)); d.rectangle((120, 472, 120 + int(840 * q), 492), fill=(121, 194, 78, 255))
    return b
NS = 92
_gr = {}
def grund(j):
    if j not in _gr: _gr[j] = darken(bahn(j, 0).crop((340, 0, 540, LH)).resize((W, H), Image.BILINEAR), .4, 16).convert('RGBA')
    return _gr[j].copy()
def bericht(j, k, rufe):
    b = grund(j); z = Z[j]; c = bild('zurueck%d' % (j + 1), k % 24).convert('RGBA'); d = ImageDraw.Draw(c); n = len(z['b'])
    for i, x in enumerate(z['b']):   # noch nicht gezeigte Fundstücke abdecken
        if k < 6 + i * 3: r = x['r']; d.rectangle((r[0] * 2 - 2, r[1] * 2 - 2, (r[0] + r[2]) * 2 + 2, (r[1] + r[3]) * 2 + 2), fill=(23, 18, 32, 255))
    f = 1030 / c.width; c = c.resize((1030, int(c.height * f)), Image.BILINEAR); place(b, c, W / 2, 500 + c.height / 2, 1 if k > 5 else .9 + .1 * ease(k / 5), smooth=True)
    title(b, k + 6, '%d %s' % (j + 1, NAME[j]), 110, HEX[j], 340)
    for von, bis, s, size, fill, tilt in rufe:
        if von <= k < bis: react(b, k - von, s, 540, 1490 if z['ok'] else 1400, size=size, fill=fill, tilt=tilt)
    return b
def b1(k): return bericht(0, k, [(6, 36, 'VOLLER BEUTEL!', 62, WHITE, -4), (38, 99, 'EIN MILCHZAHN?!', 62, '#ff9af0', 4)])
def b2(k): return bericht(1, k, [(6, 30, '8 DRACHENSCHUPPEN!', 52, WHITE, 4), (32, 99, 'EPISCHES EI!', 74, '#d8a8ff', -4)])
def b3(k):
    b = bericht(2, k, [(6, 30, 'GEGEN FELS GEFLOGEN', 46, '#ff8a7a', -4), (34, 99, 'ABER: EIN PANZER!', 54, GOLD, 4)])
    if 12 <= k < 30: emoji_face(b, k - 12, 'cry', 540, 1535, r=58)
    if k >= 42: emoji_face(b, k - 42, 'cool', 540, 1535, r=58)
    return b
# Hintergrund der Endkarte: fertige Bilder dieses Clips (die Aufnahmen selbst sind Ausschnitte)
os.makedirs(os.path.join(RAW, 'end'), exist_ok=True); EB = []
for n, im in enumerate((start(20), b1(60), start(40), b2(55), start(50), b3(60))): EB.append(os.path.join(RAW, 'end', '%d.jpg' % n)); im.convert('RGB').save(EB[-1], quality=90)
END = EndCard(RAW, EB, tag='WER GEWINNT? 1, 2 ODER 3', extra=badge('EXPEDITIONEN · NEU IN 7.4', 28))
SCENES = [('start', start, NS), ('b1', b1, 66), ('b2', b2, 62), ('b3', b3, 66), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'whoosh'], [26, 'frei:plopp_01'], [54, 'wirbel'], [84, 'frei:ding_01'], [o[1], 'horn'], [o[1] + 38, 'huh'], [o[2], 'whoosh'], [o[2] + 32, 'sparkle'], [o[3], 'thud'], [o[3] + 12, 'sad'], [o[3] + 34, 'frei:ding_01'], [o[4], 'frei:gong_01']]
HITS += [[o[j + 1] + 6 + i * 3, 'tick'] for j in range(3) for i in range(0, len(Z[j]['b']), 2)]
HITS.sort(key=lambda h: h[0])
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=14))
