# Schnitt Tages-Clip 19.12. – Meme „Ich: nur kurz mein Banner ändern … / 2 Stunden später“ (1080×1920, 30 fps, ~12 s)
# start (echter Editor, erstes Banner) → skip („2 STUNDEN SPAETER …“) → schnell (30 echte Klicks, Versuch 1–30) → ende (zurück zum ersten Banner) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1219 python3 storyboard.py
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1219')
RAW = os.path.join(OUT, 'raw')
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def ed(sc, i, k=0):
    return zoom(load(os.path.join(RAW, sc, '%04d.jpg' % i)), 1.0 + .02 * k / 60, 0, -20)
def start(k):
    b = ed('start', 0, k)
    title(b, k, 'ICH:', 72, WHITE, 150); title(b, k + 4, 'NUR KURZ MEIN BANNER AENDERN', 50, GOLD, 240, 4)
    if k >= 16: react(b, k - 16, '5 MINUTEN, MAX.', 540, 1760, size=56, fill=WHITE, tilt=-4)
    if k >= 22: emoji_face(b, k - 22, 'cool', 920, 1600, r=56)
    return b
def skip(k):
    b = darken(ed('start', 0), .25, blur=6)
    title(b, k, '2 STUNDEN', 110, GOLD, 860); title(b, k + 3, 'SPAETER …', 110, GOLD, 1000, 3)
    return b
# Dauer je Klick: erst langsam, dann immer schneller
DAUER = [8] * 6 + [5] * 8 + [3] * 16
STARTS = [sum(DAUER[:j]) for j in range(len(DAUER))]
NS = sum(DAUER)
SPRUCH = {0: 'LILA!', 4: 'NEE … STERN', 12: 'SCHNELLER!', 21: 'DOCH TOTENKOPF?', 26: 'AAAAH'}
def schnell(k):
    j = max(x for x in range(len(STARTS)) if STARTS[x] <= k)
    b = ed('schnell', j, k)
    place(b, badge('VERSUCH %d' % (j + 1), 44), W / 2, 150, 1 + .15 * max(0, 1 - (k - STARTS[j]) / 3))
    ks = sorted(SPRUCH)
    for n, s in enumerate(ks):
        txt = SPRUCH[s]; bis = STARTS[ks[n + 1]] if n + 1 < len(ks) else NS
        if STARTS[s] <= k < min(STARTS[s] + 26, bis): react(b, k - STARTS[s], txt, 540, 1760, size=58, fill=GOLD if s % 2 else WHITE, tilt=-5 if s % 2 else 5)
    if j >= 26: emoji_face(b, k - STARTS[26], 'skull', 920, 1600, r=56)
    return b
def ende(k):
    b = ed('ende', 0, k)
    if k < 4: flash(b, k, .5, 4)
    title(b, k, '… ICH NEHM DOCH DAS ERSTE.', 50, GOLD, 170)
    if k >= 12: emoji_face(b, k - 12, 'meh', 920, 1600, r=60)
    if k >= 18: react(b, k - 18, 'ROT, GOLD, SCHWERT. WIE VORHER.', 540, 1760, size=40, fill=WHITE, tilt=3)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'schnell', '%04d.jpg' % f) for f in range(0, 30, 5)], tag='WIE SIEHT DEIN BANNER AUS?', extra=badge('NEU IN 7.2 · DEIN BANNER', 28))
SCENES = [('start', start, 40), ('skip', skip, 28), ('schnell', schnell, NS), ('ende', ende, 60), ('end', lambda k: END(k + 30, 90), 66)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'frei:plopp_01'], [16, 'boing'], [o[1], 'scratch'], [o[1] + 2, 'dundun'], [o[2], 'whoosh']] + [[o[2] + s, 'tick'] for s in STARTS] + \
       [[o[2] + STARTS[s], 'huh'] for s in (4, 21)] + [[o[2] + STARTS[26], 'wirbel'], [o[3], 'scratch'], [o[3] + 12, 'sad'], [o[4], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
