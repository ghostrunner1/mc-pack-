"""Детали оружия эпохи 5: перекраска готовых иконок и 3D-моделей (Э4, для ПП — Э3) в светлый алюминий и чёрный пластик.
Запуск: python3 tools/textures/weapons_e5.py"""
import colorsys, json, os, re
import numpy as np
from PIL import Image

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ICON = R + '/kubejs/assets/mcpack/textures/item/weapons/'
MODEL = R + '/_files/kubejs/assets/mcpack/models/item/'
TEX3D = R + '/_files/kubejs/assets/mcpack/textures/item/weapons3d/'

def hsv(a):
    m, n = a.max(-1), a.min(-1); d = np.maximum(m - n, 1e-6)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(m == r, (g - b) / d % 6, np.where(m == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, np.where(m > 0, (m - n) / np.maximum(m, 1e-6), 0), m

def recolor(im):
    im = im.convert('RGBA'); p = np.asarray(im).astype(float) / 255; a = p[..., :3]
    h, s, v = hsv(a)
    warm = (h > 15) & (h < 130)
    mark = warm & (s > .7) & (v > .62)
    body = warm & (s > .22) & ~mark
    metal = np.clip(.30 + v * 1.0, 0, .93)[..., None] * np.array([.95, .98, 1.0])
    k = np.clip((v - .06) / .14, 0, 1)[..., None]; k = k * k * (3 - 2 * k)
    metal = a * (1 - k) + metal * k
    out = np.where(body[..., None], (.05 + v * .30)[..., None] * np.array([1, 1, 1.06]), metal)
    out = np.where(mark[..., None], v[..., None] * np.array([.86, .20, .15]), out)
    p = np.dstack([np.clip(out, 0, 1), p[..., 3]])
    return Image.fromarray((p * 255 + .5).astype('uint8'), 'RGBA')

def paper(im, legend):
    p = np.asarray(im.convert('RGBA')).astype(float) / 255; a = p[..., :3]; h, s, v = hsv(a)
    red = ((h < 20) | (h > 340)) & (s > .45); dark = (v < .30) & ~red
    out = a.copy()
    seal = np.array([1.15, .84, .30]) if legend else np.array([.80, .88, .95])
    out = np.where(red[..., None], (.15 + v * .95)[..., None] * seal, out)
    tint = np.array([.62, .20, .26]) if legend else np.array([.42, .52, .60])
    out = np.where(dark[..., None], (.10 + v * 2.2)[..., None] * tint, out)
    return Image.fromarray((np.dstack([np.clip(out, 0, 1), p[..., 3]]) * 255 + .5).astype('uint8'), 'RGBA')

def part(name, src):
    new, old = name + '_5', name + '_%d' % src
    recolor(Image.open(ICON + old + '.png')).save(ICON + new + '.png')
    recolor(Image.open(TEX3D + old + '.png')).save(TEX3D + new + '.png', optimize=False)
    t = open(MODEL + old + '.json').read()
    t = t.replace('item/weapons3d/' + old + '"', 'item/weapons3d/' + new + '"').replace('item/weapons/' + old + '"', 'item/weapons/' + new + '"')
    open(MODEL + new + '.json', 'w').write(t)

for c, src in (('pistol', 4), ('smg', 3), ('shotgun', 4), ('rifle', 4), ('sniper', 4)):
    for k in ('receiver', 'unfinished', 'assembled'): part(k + '_' + c, src)
    b = Image.open(ICON + 'blueprint_%s_%d.png' % (c, 4 if src == 4 else 3))
    if src == 3:  # у Э3 бумага синяя: берём фон Э4 и переносим рисунок
        base = np.asarray(Image.open(ICON + 'blueprint_pistol_4.png').convert('RGBA')).copy(); q = np.asarray(b.convert('RGBA'))
        clean = np.asarray(Image.open(ICON + 'blueprint_rifle_4.png').convert('RGBA')).copy()
        lum = lambda z: z[..., :3].max(-1)
        ys, xs = np.mgrid[0:64, 0:64]; area = (ys > 14) & (ys < 48) & (xs > 9) & (xs < 60) & ~((ys > 42) & (xs > 44))
        src0 = clean.copy(); clean[area] = src0[6 + ys % 7, 10 + xs % 38][area]
        sat = (q[..., :3].max(-1).astype(int) - q[..., :3].min(-1)) < 60
        ink = area & (lum(q) > 105) & sat
        clean[ink] = q[ink]; b = Image.fromarray(clean, 'RGBA')
    paper(b, False).save(ICON + 'blueprint_%s_5.png' % c)
    paper(b, True).save(ICON + 'blueprint_%s_legend.png' % c)
for k in ('gun_barrel', 'gun_stock'): part(k, 4)
