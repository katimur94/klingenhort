# Schnitt Tages-Clip 21.12. – Frage „Wen wirbst du an? 1 Schwertkämpfer · 2 Fernkämpfer“ (Söldnertrupp aus 7.2), 1080×1920, 30 fps, ~10 s
# hook (echte Seitenwahl mit Söldnertrupp, 305 Gold) → eins (zwei Schwertkämpfer in der Schlacht) → zwei (zwei Fernkämpfer) → frage → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1221 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1221')
RAW = os.path.join(OUT, 'raw')
PREIS = json.load(open(os.path.join(RAW, 'wahl', 'info.json')))['preis']
BLAU = '#7ab0ff'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def hook(k):
    b = zoom(load(os.path.join(RAW, 'wahl', '0002.jpg')), 1.0 + .02 * k / 45, 0, 0)
    title(b, k, 'WEN WIRBST DU AN?', 74, GOLD, 80)
    if k >= 14: react(b, k - 14, '%d GOLD PRO KOPF' % PREIS, 540, 1790, size=50, fill=WHITE, tilt=-4)
    return b
def opt(sc, nr, name, satz, col):
    def f(k):
        b = gameplay(RAW, sc, min(15 + k, 99), k, punch=k < 5)
        title(b, k, '%d · %s' % (nr, name), 70, WHITE, 360)
        if k >= 20: react(b, k - 20, satz, 540, 1500, size=44, fill=GOLD, tilt=4 if nr == 1 else -4)
        if k >= 44: emoji_face(b, k - 44, 'cool' if nr == 1 else 'skull', 910, 1660, r=56)
        return b
    return f
def frage(k):
    b = freeze(RAW, 'fern', 99, k, sat=.5)
    title(b, k, '1 ODER 2?', 120, GOLD, 820); title(b, k + 3, 'SCHREIB DEINE ZAHL', 54, WHITE, 960, 3)
    return b
END = EndCard(RAW, [os.path.join(RAW, s, '%04d.jpg' % f) for s in ('klinge', 'fern') for f in (20, 50, 80)], tag='SCHWERT ODER FERNKAMPF?', extra=badge('NEU IN 7.2 · SOELDNERTRUPP', 28))
SCENES = [('hook', hook, 45), ('eins', opt('klinge', 1, 'SCHWERTKAEMPFER', 'HAELT DIR DIE FEINDE VOM LEIB', (232, 176, 74)), 80),
          ('zwei', opt('fern', 2, 'FERNKAEMPFER', 'SCHIESST UEBER DIE LINIE', (122, 176, 255)), 80), ('frage', frage, 30), ('end', lambda k: END(k + 30, 90), 66)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'frei:plopp_01'], [14, 'frei:ding_01'], [o[1], 'whoosh'], [o[1] + 2, 'clank'], [o[1] + 20, 'frei:plopp_01'], [o[1] + 44, 'sparkle'],
        [o[2], 'whoosh'], [o[2] + 2, 'pfeile'], [o[2] + 20, 'frei:plopp_01'], [o[2] + 44, 'huh'], [o[3], 'dundun'], [o[4], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
