# Schnitt Tages-Clip 22.12. – „Weiße Weihnacht? Hier schon!“ (Schneegebiete der Endlosen Lande + Pinguinküken), 1080×1920, 30 fps, ~11 s
# hook (Spaziergang im Schneefeld) → schlacht (Schneeball-Schlacht, echter Zähler der Würfe, Bauchrutscher) → eis (Ewiges Eis) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1222 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1222')
RAW = os.path.join(OUT, 'raw')
LOG = json.load(open(os.path.join(RAW, 'schlacht', 'info.json')))['log']
EIS = '#bfefff'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def hook(k):
    b = gameplay(RAW, 'spazier', 6 + k, k, punch=k < 5)
    title(b, k + 12, 'WEISSE WEIHNACHT?', 72, WHITE, 400)
    if k >= 16: title(b, k, 'HIER SCHON!', 84, GOLD, 520, 16)
    return b
K0, NK = 6, 172
def schlacht(k):
    i = min(K0 + k, 179); b = gameplay(RAW, 'schlacht', i, k, punch=k < 5, drift=.03)
    title(b, k, 'SCHNEEBALLSCHLACHT!', 70, WHITE, 400)
    w = LOG[i][0]; neu = [j for j in range(1, i + 1) if LOG[j][0] != LOG[j - 1][0]]
    place(b, badge('SCHNEEBAELLE: %d' % w, 46, bg=(191, 239, 255)), W / 2, 510, 1 + (.16 * max(0, 1 - (i - neu[-1]) / 6) if neu else 0))
    if 18 <= k < min(64, (SIEG or 99) - K0): react(b, k - 18, 'ICH STEH NUR RUM', 540, 1440, size=48, fill=WHITE, tilt=-4)
    sp = SPEZ - K0
    if sp + 14 <= k < sp + 62: react(b, k - sp - 14, 'AUF DEM BAUCH?!', 540, 1440, size=54, fill=GOLD, tilt=4)
    if SIEG and SIEG - K0 + 4 <= k < (sp + 12 if sp > SIEG - K0 else NK): react(b, k - (SIEG - K0 + 4), 'TREFFER!', 540, 1440, size=66, fill=GOLD, tilt=-5); emoji_face(b, k - (SIEG - K0 + 8), 'cool', 850, 1330, r=56)
    return b
SPEZ = next((i for i in range(len(LOG)) if LOG[i][1]), 999)
SIEG = next((i for i in range(len(LOG)) if LOG[i][2]), None)
def eis(k):
    b = gameplay(RAW, 'eis', 4 + k, k, punch=k < 5)
    title(b, k, 'UND WEITER DRAUSSEN:', 52, WHITE, 400); title(b, k + 3, 'EWIGES EIS', 96, EIS, 510, 3)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'spazier', '%04d.jpg' % f) for f in range(5, 59, 10)], tag='WIE HEISST DEIN PINGUIN?', extra=badge('BEGLEITER: PINGUINKUEKEN', 28))
SCENES = [('hook', hook, 46), ('schlacht', schlacht, NK), ('eis', eis, 40), ('end', lambda k: END(k + 30, 90), 66)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
WURF = [o[1] + i - K0 for i in range(K0 + 1, K0 + NK) if LOG[min(i, 179)][0] != LOG[min(i, 179) - 1][0]]
HITS = [[0, 'sparkle'], [16, 'frei:ding_01'], [o[1], 'whoosh'], [o[1] + 18, 'frei:plopp_01']] + [[f, 'boing'] for f in WURF] + [[o[2], 'whoosh'], [o[2] + 3, 'ting'], [o[3], 'frei:gong_01']]
if SPEZ < 180: HITS += [[o[1] + SPEZ - K0, 'impact'], [o[1] + SPEZ - K0 + 14, 'huh']]
if SIEG: HITS.append([o[1] + SIEG - K0, 'pauke'])
HITS.sort()
if __name__ == '__main__':
    print('Spezial', SPEZ, 'Sieg', SIEG, 'Wuerfe', LOG[-1][0]); render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=18))
