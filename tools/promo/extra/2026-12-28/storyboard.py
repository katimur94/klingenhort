# Schnitt Tages-Clip 28.12. – Vorher/Nachher „Saison 2: Stufe 0 → 15 → 30“ (Wintermantel und Aura der Zweiten Saison), 1080×1920, 30 fps, ~10 s
# hook (ohne Umhang, „mir ist kalt“) → pass (echter Saison-Pass, Stufe 15 wird abgeholt) → s15 (Wintermantel) → s30 (dazu die Aura) → klassen (alle vier) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1228 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1228')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'pass', 'info.json')))
assert INFO['no'] == 2 and not INFO['vor'] and INFO['hat'], 'Mantel nicht echt abgeholt'
EIS, ROT = '#bfe4ff', '#ff8a7a'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(880 / max(1, len(s)))), fill, cy, t0)
def feld(sc, i, k, s=1.12): return zoom(load(os.path.join(RAW, sc, '%04d.jpg' % i)), s + .05 * k / 48, 0, -20)
def hook(k):
    b = feld('lauf', 2 + k, k); place(b, badge('SAISON 2 IST DA', 42), W / 2, 330, 1 if k < 1 else pop(k))
    title(b, k + 12, 'STUFE 0', 130, WHITE, 470)
    if k >= 10: react(b, k - 10, 'MIR IST KALT …', 540, 1440, size=62, fill=EIS, tilt=-4)
    if k >= 16: emoji_face(b, k - 16, 'cry', 540, 1610, r=62)
    return b
KL = 20
def pas(k):
    x, y, w, h = INFO['box']['x'], INFO['box']['y'], INFO['box']['width'], INFO['box']['height']
    s = 1 + 1.0 * ease(min(1, k / 14)); cx, cy = (x + w / 2) * 2, (y + h / 2) * 2
    ox = max(-(W - W / s) / 2, min((W - W / s) / 2, cx - W / 2)); oy = max(-(H - H / s) / 2, min((H - H / s) / 2, cy - H / 2))
    b = zoom(load(os.path.join(RAW, 'pass', 'vor.jpg' if k < KL else 'nach.jpg')), s, ox, oy)
    title(b, k + 4, 'SAISON-PASS', 84, GOLD, 330); title(b, k, 'STUFE 15 GESCHAFFT', 54, WHITE, 430, 3)
    if k >= KL: flash(b, k - KL, .5, 6); react(b, k - KL, 'ABGEHOLT!', 540, 1440, size=72, fill=GOLD, tilt=4)
    return b
def s15(k):
    b = feld('lauf', 51 + k, k); flash(b, k, .7, 6, (220, 240, 255)); title(b, k, 'STUFE 15', 130, EIS, 430)
    if k >= 8: react(b, k - 8, 'WINTERMANTEL!', 540, 1440, size=64, fill=WHITE, tilt=4)
    if k >= 16: emoji_face(b, k - 16, 'cool', 540, 1610, r=62)
    return b
def s30(k):
    b = feld('lauf', 101 + k, k, 1.25); flash(b, k, .7, 6, (255, 106, 90)); title(b, k, 'STUFE 30', 130, ROT, 430)
    if k >= 8: react(b, k - 8, 'PLUS SAISON-AURA', 540, 1440, size=56, fill=GOLD, tilt=-4)
    return b
def klassen(k):
    b = Image.new('RGBA', (W, H), (16, 12, 24, 255))
    for n in range(4):
        im = load(os.path.join(RAW, 'klasse%d' % n, '%04d.jpg' % min(51, k))); c = im.crop((W // 2 - 270, H // 2 - 590, W // 2 + 270, H // 2 + 370)); b.paste(c, (n % 2 * 540, n // 2 * 960))
    d = ImageDraw.Draw(b); d.rectangle((536, 0, 543, H), fill=(16, 12, 24)); d.rectangle((0, 956, W, 963), fill=(16, 12, 24))
    title(b, k + 6, 'FUER ALLE KLASSEN', 70, WHITE, 250)
    if k >= 8: react(b, k - 8, 'NOCH %d TAGE' % INFO['tage'], 540, 960, size=66, fill=GOLD, tilt=-3)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'lauf', '%04d.jpg' % f) for f in (10, 60, 80, 110, 125, 140)], tag='WELCHE STUFE BIST DU?', extra=badge('SAISON 2 · KOSTENLOS', 28))
SCENES = [('hook', hook, 46), ('pass', pas, 46), ('s15', s15, 48), ('s30', s30, 48), ('klassen', klassen, 52), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'whoosh'], [10, 'sad'], [o[1], 'frei:plopp_01'], [o[1] + KL, 'frei:ding_01'], [o[2], 'impact'], [o[2] + 4, 'sparkle'], [o[3], 'bumm'], [o[3] + 5, 'sparkle'], [o[4], 'horn'], [o[4] + 8, 'frei:plopp_01'], [o[5], 'frei:gong_01']]
HITS.sort(key=lambda h: h[0])
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
