# Schnitt Tages-Clip 15.12. – Meme „Ich: kurz AFK … / Mein Begleiter:“ (1080×1920, 30 fps, ~10 s)
# afk1 (Standbild: „Ich: kurz AFK“) → afk (Jungdrache kämpft allein, echter Zähler besiegter Gegner) → zurück (Standbild: „Ich, zurück: …?“) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1215 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1215')
RAW = os.path.join(OUT, 'raw')
LOG = json.load(open(os.path.join(RAW, 'afk', 'log.json')))
FEUER = '#ff8a3a'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def ich(k):
    b = freeze(RAW, 'afk', 4, k, sat=.55)
    title(b, k, 'ICH:', 80, WHITE, 380); title(b, k + 4, 'KURZ AFK …', 84, GOLD, 480, 4)
    if k >= 10: emoji_face(b, k, 'meh', 880, 1560, t0=10, r=64)
    return b
NA = 150
def afk(k):
    i = 8 + k; b = gameplay(RAW, 'afk', min(i, 159), k, punch=k < 5, drift=.06)
    title(b, k, 'MEIN BEGLEITER:', 72, FEUER, 360)
    n = LOG[min(i, len(LOG) - 1)]
    place(b, badge('GEGNER BESIEGT: %d' % n, 46, bg=(255, 138, 58)), W / 2, 1500, 1 + .12 * max(0, 1 - min([i - j for j in range(1, i + 1) if LOG[j] != LOG[j - 1]] or [99]) / 6))
    if k >= 50: react(b, k - 50, 'ICH HAB NICHTS GEDRUECKT', 540, 1640, size=42, fill=WHITE)
    if k >= 70: emoji_face(b, k - 70, 'cool', 920, 1780, r=56)
    return b
def zurueck(k):
    b = freeze(RAW, 'afk', 159, k, sat=.55)
    title(b, k, 'ICH, ZURUECK:', 72, WHITE, 380); title(b, k + 4, '… WAS IST PASSIERT?', 56, GOLD, 480, 4)
    if k >= 6: emoji_face(b, k, 'skull', 880, 1560, t0=6, r=64)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'afk', '%04d.jpg' % f) for f in range(20, 159, 20)], tag='WELCHER BEGLEITER KAEMPFT FUER DICH?', extra=badge('UEBER 40 BEGLEITER ZUM SAMMELN', 28))
SCENES = [('ich', ich, 36), ('afk', afk, NA), ('zurueck', zurueck, 36), ('end', lambda k: END(k + 30, 90), 78)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'frei:plopp_01'], [10, 'huh'], [o[1], 'scratch'], [o[1] + 2, 'roar'], [o[1] + 50, 'frei:plopp_01'], [o[1] + 70, 'sparkle'], [o[2], 'scratch'], [o[2] + 6, 'failhorn'], [o[3], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
