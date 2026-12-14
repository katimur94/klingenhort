# Schnitt Tages-Clip 14.12. – Mini-Tutorial „Gnade oder Urteil – was bringt was?“ (1080×1920, 30 fps, ~10 s)
# hook → GNADE (Flüstern warnt, violette Orte · Schnitt „3 Sekunden später“ · Schatten kommen) → URTEIL (Hinterhalt · abgewehrt → +15 Kriegsruf) → Endkarte
# Bild-Nummern aus raw/info.json (log = VR.st je Bild): gnade warn ab 37, kampf ab 126 · urteil kampf ab 30, abgewehrt bei 97
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-1214 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-1214')
RAW = os.path.join(OUT, 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
def wechsel(L, st): return next(i for i, s in enumerate(L) if s == st)
GW, GK = wechsel(INFO['gnade']['log'], 'warn'), wechsel(INFO['gnade']['log'], 'kampf')
UK, UA = wechsel(INFO['urteil']['log'], 'kampf'), wechsel(INFO['urteil']['log'], 'ab')
TEAL, LILA = '#8ee6ea', '#c8a8ff'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def feld(sc, i, k):
    im = load(os.path.join(RAW, sc, '%04d.jpg' % min(i, 159 if sc == 'gnade' else 149)))
    return zoom(im, 1.12 + .03 * k / 60, 90, -60) if sc == 'gnade' else zoom(im, 1.3 + .04 * k / 60, 0, -60)
def hook(k):
    b = feld('gnade', 10 + k, k)
    title(b, k, 'GNADE ODER URTEIL?', 72, GOLD, 360); title(b, k + 6, 'WAS BRINGT WAS?', 54, WHITE, 460, 6)
    if k >= 12: emoji_face(b, k, 'meh', 900, 1640, t0=12, r=56)
    return b
def g1(k):
    i = GW - 11 + k; b = feld('gnade', i, k)
    title(b, k, 'GNADE', 96, TEAL, 330)
    if i >= GW: react(b, i - GW, 'EIN FLUESTERN WARNT DICH', 540, 1540, size=44, fill=TEAL)
    if i >= GW + 20: react(b, i - GW - 20, 'VIOLETT = HIER KOMMEN SIE', 540, 1660, size=40, fill=LILA, tilt=-4)
    return b
def g2(k):
    i = GK - 11 + k; b = feld('gnade', i, k)
    title(b, k, 'GNADE', 96, TEAL, 330)
    if k < 14: title(b, k, '3 SEKUNDEN SPAETER …', 46, WHITE, 1540)
    if i >= GK: react(b, i - GK, 'UND EIN SCHATTEN WENIGER', 540, 1600, size=42, fill=WHITE); emoji_face(b, i - GK, 'cool', 900, 1740, t0=8, r=54)
    return b
def u1(k):
    i = UK - 10 + k; b = feld('urteil', i, k)
    title(b, k, 'URTEIL', 96, GOLD, 330)
    if i >= UK: react(b, i - UK, 'HINTERHALT – OHNE WARNUNG!', 540, 1560, size=42, fill=LILA)
    return b
def u2(k):
    i = UA - 14 + k; b = feld('urteil', i, k)
    title(b, k, 'URTEIL', 96, GOLD, 330)
    if k < 14: title(b, k, 'SCHATTEN BESIEGT …', 46, WHITE, 1540)
    if i >= UA:
        flash(b, i - UA, .5, 4, (255, 210, 74))
        place(b, badge('+%d KRIEGSRUF' % INFO['urteil']['plus'], 56), W / 2, 1560, pop(i - UA))
        react(b, i - UA - 8, 'FUER JEDEN ABGEWEHRTEN HINTERHALT', 540, 1700, size=34, fill=WHITE) if i - UA >= 8 else None
    return b
END = EndCard(RAW, [os.path.join(RAW, s, '%04d.jpg' % f) for s, f in (('gnade', 140), ('gnade', 150), ('urteil', 40), ('urteil', 60))], tag='GNADE ODER URTEIL – WAS WAEHLST DU?', extra=badge('UPDATE 7.1 · CHRONIK AKT 2', 28))
SCENES = [('hook', hook, 30), ('g1', g1, 60), ('g2', g2, 45), ('u1', u1, 36), ('u2', u2, 55), ('end', lambda k: END(k + 30, 90), 76)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [12, 'huh'], [o[1], 'whoosh'], [o[1] + 11, 'frei:ding_01'], [o[1] + 31, 'frei:plopp_01'], [o[2], 'scratch'], [o[2] + 11, 'pauke'],
        [o[3], 'whoosh'], [o[3] + 10, 'dundun'], [o[4], 'whoosh'], [o[4] + 14, 'frei:gong_01'], [o[4] + 16, 'sparkle'], [o[5], 'whoosh']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
