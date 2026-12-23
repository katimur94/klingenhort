# Schnitt Tages-Clip 23.12. – Meme „Andere sammeln Sticker … / Ich:“ (Trophäen aus 7.2), 1080×1920, 30 fps, ~10 s
# karth (Aufbau „Andere sammeln Sticker“, Sieg → „Ich:“) → nordmark → sylvara → aurelien (je ein echter Sieg, Banner n/5) → liste (Chronik: 4/5) → Endkarte
# Aufruf: PROMO_OUT=/tmp/klingenhort-extra-1223 python3 storyboard.py
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from promolib import *
OUT = os.environ.get('PROMO_OUT', '/tmp/klingenhort-extra-1223')
RAW = os.path.join(OUT, 'raw')
ALLES = json.load(open(os.path.join(RAW, 'info.json'))); INFO = {x['feind']: x for x in ALLES['info']}; BOX = ALLES['box']
assert all(0 <= x['sieg'] <= 50 for x in INFO.values()) and BOX['zahl'] == 4, 'nicht alle vier Siege im Bild'
FARBE = {'karth': '#ff6a4a', 'nordmark': '#7ab8ff', 'sylvara': '#8ae06a', 'aurelien': '#ffd24a'}
_title = title
def title(b, k, s, size, fill, cy, t0=0):
    return _title(b, k, s, min(size, int(860 / max(1, len(s)))), fill, cy, t0)
def nah(sc, i, k, s=1.6):
    """Ausschnitt um den Helden (Lage beim Sieg), damit er auch am Arenarand gut im Bild ist"""
    x, y = INFO[sc]['pos'][min(83, INFO[sc]['sieg'] + 8)]; s += .06 * k / 36
    mx, my = (W - W / s) / 2, (H - H / s) / 2
    return zoom(load(os.path.join(RAW, sc, '%04d.jpg' % min(83, max(0, i)))), s, max(-mx, min(mx, x * W - W / 2)), max(-my, min(my, y * H - H * .52)))
def sieg(b, k, sc, n, spruch):
    flash(b, k, .5, 4, (255, 210, 74))
    title(b, k + 6, sc.upper(), 92, FARBE[sc], 510)
    place(b, badge('BANNER: %d/5' % n, 48), W / 2, 620, pop(k))
    if k >= 5: react(b, k - 5, spruch, 540, 1430, size=62, fill=WHITE, tilt=5 if n % 2 else -5)
VOR = 20
def karth(k):
    s = INFO['karth']['sieg']; i = max(0, k - VOR); b = nah('karth', i, k)
    if i < s: title(b, k + 12, 'ANDERE SAMMELN', 74, WHITE, 400); title(b, k + 12, 'STICKER …', 84, WHITE, 510)
    else: title(b, i - s + 6, 'ICH:', 84, WHITE, 390); sieg(b, i - s, 'karth', 1, 'MEINS!')
    return b
def weiter(sc, n, spruch):
    def f(k):
        s = INFO[sc]['sieg']; i = s - 8 + k; b = nah(sc, i, k)
        title(b, k + 12, 'ICH:', 84, WHITE, 390)
        if i >= s: sieg(b, i - s, sc, n, spruch)
        return b
    return f
def liste(k):
    im = load(os.path.join(RAW, 'liste', '0000.jpg')); b = darken(im, .28, blur=3)
    x0, y0, x1, y1 = [int(v * d) for v, d in zip(BOX['rect'], (W, H, W, H))]
    place(b, im.crop((max(0, x0 - 10), y0 - 10, min(W, x1 + 10), y1 + 10)), W / 2, 960, 1.0 + .06 * ease(min(1, k / 40)))
    title(b, k + 6, '4 VON 5', 130, GOLD, 520); title(b, k + 6, 'TROPHAEEN', 64, WHITE, 650)
    if k >= 14: react(b, k - 14, 'EINER FEHLT NOCH …', 540, 1300, size=54, fill='#c8a8ff', tilt=-4)
    if k >= 24: emoji_face(b, k - 24, 'meh', 540, 1450, r=64)
    return b
END = EndCard(RAW, [os.path.join(RAW, s, '%04d.jpg' % f) for s in FARBE for f in (25, 45)], tag='WELCHES BANNER HOLST DU ZUERST?', extra=badge('NEU IN 7.2 · TROPHAEEN', 28))
SCENES = [('karth', karth, VOR + INFO['karth']['sieg'] + 34), ('nordmark', weiter('nordmark', 2, 'AUCH MEINS!'), 42), ('sylvara', weiter('sylvara', 3, 'EINGEPACKT!'), 42),
          ('aurelien', weiter('aurelien', 4, 'DANKE!'), 42), ('liste', liste, 62), ('end', lambda k: END(k + 30, 90), 60)]
o = [0]
for _, _, n in SCENES: o.append(o[-1] + n)
S0 = VOR + INFO['karth']['sieg']
HITS = [[0, 'frei:plopp_01'], [S0, 'impact'], [S0 + 5, 'frei:ding_01']]
for j, g in ((1, 'horn'), (2, 'boing'), (3, 'pauke')): HITS += [[o[j], 'whoosh'], [o[j] + 8, 'impact'], [o[j] + 13, g]]
HITS += [[o[4], 'sparkle'], [o[4] + 14, 'sad'], [o[5], 'frei:gong_01']]
if __name__ == '__main__':
    render(SCENES, OUT, HITS, only=sys.argv[1:] or None)
    print('Übersicht:', contact_sheet(OUT, every=16))
