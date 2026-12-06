"""Prépare les images des robots « au carré » (160 × 160, robot détouré, posé en bas au centre),
comme le faisait le jeu au démarrage : le téléphone n'a plus ce travail à faire à chaque lancement."""
import os, sys
from PIL import Image
RAC = '/home/claude/mascotto/explorateur/img'
SRC, DST, C = RAC + '/r', RAC + '/c', 160
os.makedirs(DST, exist_ok=True)
def carre(im):
    im = im.convert('RGBA')
    l, h = im.size; k0 = min(1, 400 / max(l, h))
    if k0 < 1: im = im.resize((max(1, round(l * k0)), max(1, round(h * k0))), Image.LANCZOS)
    a = im.getchannel('A').point(lambda v: 255 if v > 16 else 0)
    bb = a.getbbox() or (0, 0, im.width, im.height)
    x0, y0, x1, y1 = bb; w, hh = x1 - x0, y1 - y0
    k = (C - 6) / max(w, hh)
    nw, nh = max(1, round(w * k)), max(1, round(hh * k))
    out = Image.new('RGBA', (C, C), (0, 0, 0, 0))
    out.paste(im.crop(bb).resize((nw, nh), Image.LANCZOS), (round((C - w * k) / 2), round(C - 3 - hh * k)))
    return out
n = 0
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.webp'): continue
    s = os.path.join(SRC, f); d = os.path.join(DST, f)
    if os.path.exists(d) and os.path.getmtime(d) >= os.path.getmtime(s): continue
    c = carre(Image.open(s)); c.save(d, 'WEBP', quality=92, method=6); n += 1
    if f.endswith('_mp.webp'): c.transpose(Image.FLIP_LEFT_RIGHT).save(d.replace('_mp.webp', '_mpm.webp'), 'WEBP', quality=92, method=6)
# les images qui n'ont plus de source partent
for f in os.listdir(DST):
    base = f.replace('_mpm.webp', '_mp.webp')
    if not os.path.exists(os.path.join(SRC, base)): os.remove(os.path.join(DST, f))
print('carrés :', n, 'refaits,', len(os.listdir(DST)), 'en tout')
