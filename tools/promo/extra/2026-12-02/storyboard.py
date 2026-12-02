# Schnitt Tages-Clip „Wie viel Stein in 10 Sekunden?“ (1080×1920, 30 fps, ~12,7 s) – Challenge, Gegenstück zum Holz-Clip vom 09.11.
# chop: Ritterin baut in den Endlosen Landen Fels um Fels ab, Stein-Zähler aus dem Spiel (raw/log.json), Klang bei jedem Fels, „+ERZ“ wenn Erz dabei ist
# result: Standbild mit Ergebnis + Frage · end: 2 s Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-stein python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-stein')
RAW = os.path.join(OUT, 'raw')
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(800 / max(1, len(s)))), fill, cy, t0)

LOG = json.load(open(os.path.join(RAW, 'log.json')))['log']
N = len(LOG); LAST = LOG[-1]
FALL = [x['i'] for a, x in zip([{'n': 0}] + LOG, LOG) if x['n'] > a['n']]
STONE = '#c8c0b8'; ORE = '#ff9a5a'

def chop(k):
    b = zoom(load(os.path.join(RAW, 'chop', '%04d.jpg' % k)), 1.55 + .1 * k / N, 0, 20)
    title(b, k + 12, 'WIE VIEL STEIN', 60, WHITE, 330)
    title(b, k + 12, 'IN 10 SEKUNDEN?', 60, GOLD, 420)
    sec = max(0, 10 - k // 30)
    place(b, text_img('NOCH %d S' % sec, 40, ICE, stroke=4), W / 2, 1420)
    h = LOG[k]['stein']; erz = LOG[k]['extra'].get('erz', 0); erz0 = LOG[max(0, k - 12)]['extra'].get('erz', 0); last = max([f for f in FALL if f <= k], default=-99)
    pk = 1.25 if k - last < 4 else 1
    place(b, text_img('STEIN: %d' % h, 64, STONE), W / 2, 1320, pk)
    if erz: place(b, text_img('ERZ: %d' % erz, 44, ORE), W / 2, 1520)
    if erz > erz0: react(b, k, '+ERZ!', 300, 1180, t0=k - (k % 12), size=48, fill=ORE, bubble=False)
    if k - last < 10 and last >= 0: react(b, k, '+1 FELS', 760, 1180, t0=last, size=40, fill=MOSS, bubble=False)
    return b

RES = 66
def result(k):
    b = freeze(RAW, 'chop', N - 1, k, sat=.5)
    title(b, k, '%d STEIN!' % LAST['stein'], 110, STONE, 560)
    if LAST['extra'].get('erz'): title(b, k, '+ %d ERZ' % LAST['extra']['erz'], 64, ORE, 820, 6)
    title(b, k, 'IN 10 SEKUNDEN', 48, WHITE, 690, 3)
    if k >= 14: react(b, k, 'SCHAFFST DU MEHR?', 540, 1250, t0=14, size=56, fill=GOLD)
    if k >= 20: meme_bild(b, k, 'exclamations', 860, 980, t0=20, size=150)
    return b

raw_c = sorted(f for f in os.listdir(os.path.join(RAW, 'chop')))
END = EndCard(RAW, [os.path.join(RAW, 'chop', f) for f in raw_c[::10]], tag='SAMMELN · BAUEN · KAEMPFEN', extra=badge('ENDLOSE LANDE', 26))
def end(k): return END(k + 24, 84)
SCENES = [('chop', chop, N), ('result', result, RES), ('end', end, 60)]
HITS = [[0, 'whoosh']] + [[f, 'frei:rums_0%d' % (1 + j % 7)] for j, f in enumerate(FALL)] + [[N, 'frei:gong_01'], [N + 14, 'frei:ding_02'], [N + RES, 'sparkle']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=24))
