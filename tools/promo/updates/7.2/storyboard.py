# Schnitt Update-Clip 7.2 „Krieg der Kronen 6 – Dein Banner“ (1080×1920, 30 fps, ~14 s), mit Faxen
# hook (Schlacht mit Trupp, UPDATE 7.2) → editor (echtes Banner gestalten, Knöpfe werden angetippt) → trupp (zwei Söldner kämpfen mit)
# → tp (Hauptfrau Sareth besiegen → Trophäe, ihr Banner steht beim Helden) → erg (echtes Ergebnis mit TROPHÄE) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-clip-7.2 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-clip-7.2')
RAW = os.path.join(OUT, 'raw')
ROT = '#ff6a4a'
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def feld(sc, i, k, s=1.3, oy=-60):
    return zoom(load(os.path.join(RAW, sc, '%04d.jpg' % i)), s + .04 * k / 60, 0, oy)
def hook(k):
    b = feld('trupp', 30 + k, k)
    place(b, badge('UPDATE 7.2', 40), W / 2, 300, 1 if k < 1 else pop(k))
    title(b, k + 12, 'DEIN BANNER!', 104, GOLD, 440)
    if k >= 14: title(b, k, 'KRIEG DER KRONEN 6', 46, WHITE, 1480, 14)
    return b
def editor(k):
    b = load(os.path.join(RAW, 'editor', '%04d.jpg' % min(k, 61)))
    title(b, k + 12, 'BAU DIR DEIN BANNER', 62, GOLD, 150)
    if 16 <= k < 30: react(b, k - 16, 'TOTENKOPF? ZU DUESTER …', 540, 1720, size=46, fill=WHITE, tilt=-4)
    if k >= 48: flash(b, k - 48, .4, 4, (255, 210, 74)); react(b, k - 48, 'KRONE. PERFEKT.', 540, 1720, size=60, fill=GOLD)
    if k >= 52: emoji_face(b, k - 52, 'cool', 920, 1560, r=56)
    return b
NT = 75
def trupp(k):
    b = feld('trupp', 25 + k, k)
    title(b, k, 'SOELDNER ANGEWORBEN', 64, GOLD, 330)
    if k >= 12: react(b, k - 12, 'ZWEI KAEMPFER AN DEINER SEITE', 540, 1460, size=44, fill=WHITE)
    if k >= 40: react(b, k - 40, 'UNTER DEINEM BANNER', 540, 1580, size=50, fill=GOLD, tilt=-4)
    return b
TA, TB = 150, 290   # Kampf gegen Sareth, dann Sieg (KR.aus bei Bild 318, siehe raw/tp/info.json)
def tp1(k):
    b = feld('tp', TA + k, k)
    title(b, k, 'BESIEGE DIE HAUPTFRAU', 60, ROT, 330)
    if k >= 30: react(b, k - 30, 'IHR BANNER WILL ICH HABEN', 540, 1480, size=44, fill=WHITE, tilt=3)
    return b
def tp2(k):
    i = TB + k; b = feld('tp', i, k)
    if i >= 318:
        flash(b, i - 318, .55, 5, (255, 210, 74))
        title(b, i - 318, 'TROPHAEE!', 110, GOLD, 360)
        react(b, i - 318, 'DAS BANNER VON KARTH', 540, 1460, size=54, fill=ROT)
    else: title(b, k, 'GLEICH …', 60, WHITE, 360)
    if i >= 330: emoji_face(b, i - 330, 'skull', 900, 1640, r=56)
    return b
def erg(k):
    b = load(os.path.join(RAW, 'tp', '%04d.jpg' % (420 + k)))
    title(b, k + 12, 'JEDE TROPHAEE: +3 % KRIEGSRUF', 50, GOLD, 170)
    if k >= 8: react(b, k - 8, 'SAMMEL SIE ALLE', 540, 1760, size=56, fill=WHITE, tilt=-3)
    return b
END = EndCard(RAW, [os.path.join(RAW, 'trupp', '%04d.jpg' % f) for f in range(20, 99, 16)], tag='WIE SIEHT DEIN BANNER AUS?', extra=badge('UPDATE 7.2 · DEIN BANNER', 28))
SCENES = [('hook', hook, 40), ('editor', editor, 62), ('trupp', trupp, NT), ('tp1', tp1, 80), ('tp2', tp2, 56), ('erg', erg, 40), ('end', lambda k: END(k + 30, 90), 66)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
HITS = [[0, 'impact'], [6, 'dundun'], [o[1], 'whoosh']] + [[o[1] + f, 'tick'] for f in (8, 24, 32, 40)] + [[o[1] + 16, 'huh'], [o[1] + 48, 'frei:ding_01'],
        [o[2], 'whoosh'], [o[2] + 12, 'frei:plopp_01'], [o[2] + 40, 'horn'], [o[3], 'whoosh'], [o[3] + 30, 'frei:komisch_03'],
        [o[4], 'kick'], [o[4] + 28, 'pauke'], [o[4] + 40, 'frei:plopp_01'], [o[5], 'sparkle'], [o[6], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=20))
