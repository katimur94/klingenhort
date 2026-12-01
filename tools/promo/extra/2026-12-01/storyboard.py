# Schnitt Meme-Clip „Der Boss dachte, ich wäre neu“ (Instant-Replay-Format, 1080×1920, 30 fps, ~10 s)
# live (echter Todessprung, Ausweichen per Rolle) → Standbild „INSTANT REPLAY“ → Zeitlupe 0,3× mit Ansagen (Schatten, Rolle, daneben) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-replay python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-replay')
RAW = os.path.join(OUT, 'raw')
I = json.load(open(os.path.join(RAW, 'info.json'))); ROLL = I['roll']
LAND = next(i for i, x in enumerate(I['log']) if i > 20 and x['z'] == 0)
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def shot(i, z, oy=-110): return zoom(load(os.path.join(RAW, 'sprung', '%04d.jpg' % min(i, 74))), z, 0, oy)
def kopf(b, k):
    title(b, k + 12, 'DER BOSS DACHTE,', 64, WHITE, 330); title(b, k + 12, 'ICH WAERE NEU', 76, GOLD, 430, 4)
NL = 75
def live(k):
    b = shot(k, 1.25); kopf(b, k)
    if k >= LAND: emoji_face(b, k, 'cool', 880, 1350, t0=LAND, r=60)
    return b
NF = 12
def frz(k):
    b = freeze(RAW, 'sprung', 74, k); kopf(b, 99)
    place(b, badge('● INSTANT REPLAY', 44, bg=(220, 40, 40), fg=(255, 255, 255)), W / 2, 960, pop(k)); flash(b, k, .9, 4)
    return b
R0, R1, SL = 12, 62, 3
NR = (R1 - R0) * SL
def rep(k):
    i = R0 + k // SL; b = shot(i, 1.7 + .002 * k, -90)
    place(b, badge('● REPLAY  0,3×', 30, bg=(220, 40, 40), fg=(255, 255, 255)), 860, 250)
    if i >= 24 and i < ROLL: react(b, k, 'SCHATTEN = LANDUNG', 540, 1450, t0=(24 - R0) * SL, size=50, fill=WHITE)
    if ROLL <= i < LAND: react(b, k, 'ROLLE!', 540, 1450, t0=(ROLL - R0) * SL, size=90, fill=GOLD)
    if i >= LAND: react(b, k, 'DANEBEN.', 540, 1450, t0=(LAND - R0) * SL, size=90, fill=ICE); emoji_face(b, k, 'cool', 880, 1620, t0=(LAND - R0) * SL + 4, r=64)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'sprung', '%04d.jpg' % f) for f in (30, 45, 60)], tag='WIE KNAPP WAR DEIN BESTER DODGE?', extra=badge('BOSS-KODEX · TAUSEND BOSSE · GRATIS', 26))
SCENES = [('live', live, NL), ('frz', frz, NF), ('rep', rep, NR), ('end', lambda k: END(k + 30, 96), 66)]
o = [0, NL, NL + NF, NL + NF + NR]
HITS = [[0, 'whoosh'], [LAND, 'impact'], [o[1], 'frei:schraeg_02'], [o[2], 'whoosh'], [o[2] + (24 - R0) * SL, 'huh'], [o[2] + (ROLL - R0) * SL, 'frei:boing_03'], [o[2] + (LAND - R0) * SL, 'impact'], [o[2] + (LAND - R0) * SL + 4, 'frei:komisch_05'], [o[3], 'whoosh']]
if __name__ == '__main__':
    print('Rolle', ROLL, 'Landung', LAND)
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=18))
