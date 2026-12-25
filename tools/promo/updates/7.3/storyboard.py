# Schnitt Update-Clip 7.3 „Krieg der Kronen 7 – Der Splitterthron“ (1080×1920, 30 fps, ~14 s), mit Faxen
# hook (Hohler König, Bolzenfächer) → heer (Schattenheer vor dem Thron) → karth/aurelien (er wechselt die Krone, neue Waffe) → sieg (echter Sieg)
# → wahl (echte Entscheidung) → epilog („Den Thron zerschlagen“) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.3 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-7.3')
RAW = os.path.join(OUT, 'raw')
LILA = '#c8a8ff'
SG = json.load(open(os.path.join(RAW, 'sieg', 'info.json'))); assert SG['aus'] == 1 and 25 <= SG['sieg'] <= 60, 'Sieg nicht im Bild'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def feld(sc, i, k, s=1.25, oy=-40):
    return zoom(load(os.path.join(RAW, sc, '%04d.jpg' % i)), s + .05 * k / 45, 0, oy)
def hook(k):
    b = feld('koenig_nordmark', 20 + k, k, 1.12)
    place(b, badge('UPDATE 7.3', 42), W / 2, 330, 1 if k < 1 else pop(k))
    title(b, k + 12, 'DAS FINALE!', 112, GOLD, 460)
    if k >= 14: title(b, k, 'DER SPLITTERTHRON', 54, LILA, 1440, 14)
    return b
def heer(k):
    b = feld('heer', 4 + k, k, 1.1, 0)
    title(b, k + 6, 'ERST SEIN HEER …', 72, WHITE, 400)
    if k >= 12: react(b, k - 12, '34 SCHATTEN? OKAY.', 540, 1440, size=50, fill=WHITE, tilt=-4)
    return b
def krone(sc, i0, kopf, col, spruch, face, n):
    def f(k):
        b = feld(sc, min(69, i0 + k), k, 1.15)
        title(b, k + 6, kopf, 78, col, 400)
        if k == 0 or k < 4: flash(b, k, .35, 4, (200, 160, 255))
        if k >= 12: react(b, k - 12, spruch, 540, 1440, size=62, fill=WHITE, tilt=n)
        if k >= 20: emoji_face(b, k - 20, face, 540, 1610, r=62)
        return b
    return f
V = 28
def sieg(k):
    i = min(109, SG['sieg'] - V + k); b = feld('sieg', i, k, 1.35, 235)
    if k < V: title(b, k + 6, 'GLEICH …', 80, WHITE, 400)
    else:
        flash(b, k - V, .75, 7); title(b, k - V, 'KOENIG: WEG.', 104, GOLD, 420)
        if k >= V + 14: react(b, k - V - 14, 'UND DER THRON?', 540, 1440, size=60, fill=LILA, tilt=-4)
    return b
def wahl(k):
    b = zoom(load(os.path.join(RAW, 'wahl', '0000.jpg')), 1.0 + .04 * k / 70)
    title(b, k + 6, 'DU ENTSCHEIDEST', 82, GOLD, 120)
    if 14 <= k < 42: react(b, k - 14, 'ICH? KOENIG?', 540, 1790, size=58, fill=WHITE, tilt=-4)
    if k >= 42: react(b, k - 42, 'ACH … KAPUTT MACHEN!', 540, 1790, size=52, fill='#8ee6ea', tilt=4)
    return b
def epilog(k):
    im = load(os.path.join(RAW, 'wahl', 'epilog.jpg')); b = zoom(im, 1.0 + .05 * k / 50)
    if k < 6: flash(b, k, .8, 6, (142, 230, 234))
    title(b, k + 6, '8 ENDEN', 130, GOLD, 330); title(b, k + 3, 'WELCHES WIRD DEINS?', 58, WHITE, 460, 3)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'koenig_' + s, '%04d.jpg' % f) for s in ('nordmark', 'karth', 'aurelien') for f in (30, 55)], tag='THRON BESTEIGEN ODER ZERSCHLAGEN?', extra=badge('UPDATE 7.3 · DAS FINALE', 28))
SCENES = [('hook', hook, 48), ('heer', heer, 42), ('karth', krone('koenig_karth', 24, 'NEUE KRONE:', '#ff6a4a', 'METEORE?!', 'cry', 4), 44),
          ('aurelien', krone('koenig_aurelien', 24, 'NOCH EINE KRONE:', GOLD, 'KATAPULTE?!', 'skull', -4), 44), ('sieg', sieg, V + 46), ('wahl', wahl, 72), ('epilog', epilog, 48), ('end', lambda k: END(k + 30, 90), 62)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [6, 'dundun'], [14, 'horn'], [o[1], 'whoosh'], [o[1] + 12, 'frei:plopp_01'], [o[2], 'roar'], [o[2] + 12, 'meteor'], [o[3], 'whoosh'], [o[3] + 12, 'huh'], [o[4], 'wirbel'],
        [o[4] + V, 'bumm'], [o[4] + V + 14, 'frei:plopp_01'], [o[5], 'sparkle'], [o[5] + 14, 'huh'], [o[5] + 42, 'boing'], [o[6], 'impact'], [o[6] + 4, 'clank'], [o[7], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=18))
