"""Иконки деталей Э5 из набора Foundry T5: python3 weapons_t5_icons.py <папка с рендерами> <папка Transparent из набора>"""
import os, sys
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/kubejs/assets/mcpack/textures/item/weapons/'
src, ready = sys.argv[1], sys.argv[2]
CLS = (('01_Needle', 'pistol'), ('02_Switchback', 'shotgun'), ('03_Horizon', 'sniper'), ('04_Vesper', 'smg'), ('05_Strata', 'rifle'))

def icon(p, size=60):
    im = Image.open(p).convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    k = size / max(im.size); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6, 60, 2))
    im.putalpha(im.getchannel('A').point(lambda v: 255 if v > 110 else 0)); return im

def center(im, bg=None, dy=0):
    o = bg or Image.new('RGBA', (64, 64)); o.paste(im, ((64 - im.width) // 2, (64 - im.height) // 2 + dy), im); return o

def drawing(im):
    """Рисунок для чертежа: светлый контур, внутри оттенки серого"""
    o = Image.new('RGBA', (im.width + 2, im.height + 2)); a = Image.new('L', o.size); a.paste(im.getchannel('A'), (1, 1)); q = a.load()
    g = im.convert('L').load(); d = o.load()
    for y in range(o.height):
        for x in range(o.width):
            near = any(0 <= x + i < o.width and 0 <= y + j < o.height and q[x + i, y + j] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if q[x, y]:
                v = int(95 + g[x - 1, y - 1] * .5); d[x, y] = (v, v, int(v * .97), 255)
            elif near: d[x, y] = (222, 219, 210, 255)
    return o

for f in sorted(os.listdir(src)): center(icon(src + '/' + f)).save(R + f)
for n, c in CLS:
    p = '%s/%s.png' % (ready, n)
    for kind in ('5', 'legend'):
        paper = Image.open(R + 'blueprint_rifle_%s.png' % kind).convert('RGBA') if n == '01_Needle' else blank[kind].copy()
        if n == '01_Needle':
            q = paper.load(); s = paper.copy().load()
            for y in range(14, 49):
                for x in range(9, 62):
                    if not (y > 41 and x > 43) and s[x, y][3] and x < 59: q[x, y] = s[10 + x % 38, 6 + y % 7]
            blank = dict(globals().get('blank', {}), **{kind: paper.copy()})
        center(drawing(icon(p, 46 if c != 'pistol' else 32)), paper, -1).save(R + 'blueprint_%s_%s.png' % (c, kind))
