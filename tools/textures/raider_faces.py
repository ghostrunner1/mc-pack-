"""Скин разбойника -> версия для Fresh Animations: глаза и брови переезжают в пиксели x 13-20, y 19-22.
python3 raider_faces.py <скин.png> <номер исходного> <номер с мимикой> [mask]   (mask — лицо закрыто балаклавой)"""
import os, sys
from PIL import Image
OUT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/_files/kubejs/assets/minecraft/optifine/random/entity/illager/pillager%s.png'
im = Image.open(sys.argv[1]).convert('RGBA'); im.save(OUT % sys.argv[2]); mask = 'mask' in sys.argv
g = im.getpixel; p = im.copy(); s = p.putpixel
dark = lambda c: tuple(int(x * .8) for x in c[:3]) + (255,)
skin, under = (g((8, 12)),) * 2 if mask else (g((11, 14)), g((9, 11)))
for wh, pu, whs, pus, low, up in ((9, 10, (14, 15), 15, (13, 14, 15), (13, 14)), (14, 13, (18, 19), 18, (18, 19, 20), (19, 20))):
    for x in whs: s((x, 22), g((wh, 14)))
    s((pus, 21), g((pu, 14)))
    for x in low: s((x, 20), g((wh, 12)))
    for x in up: s((x, 19), g((wh, 12)))
    for x in (wh, pu): s((x, 14), dark(skin)); s((x, 13), under)
p.save(OUT % sys.argv[3])
