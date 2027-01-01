# Текстуры предметов штаба 64×64: python3 general.py <папка>
import sys,os,random
from PIL import Image,ImageDraw
D=sys.argv[1]; os.makedirs(D,exist_ok=True); N=64
H=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
def new(): im=Image.new('RGBA',(N,N)); return im,ImageDraw.Draw(im)
def noise(im,box,a,seed):
    r=random.Random(seed)
    for y in range(box[1],box[3]+1):
        for x in range(box[0],box[2]+1):
            p=im.getpixel((x,y))
            if p[3] and r.random()<a: k=r.choice((-9,-5,6)); im.putpixel((x,y),tuple(max(0,min(255,c+k)) for c in p[:3])+(255,))
def outline(im,c):
    r=im.copy()
    for y in range(N):
        for x in range(N):
            if im.getpixel((x,y))[3]==0 and any(0<=x+a<N and 0<=y+b<N and im.getpixel((x+a,y+b))[3] for a,b in((1,0),(-1,0),(0,1),(0,-1))): r.putpixel((x,y),H(c))
    return r
# Донесение: лист с сургучной печатью
im,d=new()
d.polygon([(13,6),(47,4),(51,56),(17,59)],fill=H('d9c08c')); d.polygon([(13,6),(47,4),(47,9),(14,11)],fill=H('ead7a8')); d.polygon([(16,50),(51,47),(51,56),(17,59)],fill=H('bfa36c'))
for i,(a,b) in enumerate([(19,42),(19,44),(19,38),(20,45),(20,41),(20,30)]): y=16+i*5; d.line((a,y+1,b,y),fill=H('6b5433'),width=2)
d.line((40,14,46,14),fill=H('8e2b26'),width=2)
d.ellipse((34,40,50,56),fill=H('7a1d1a')); d.ellipse((35,40,48,53),fill=H('a92c27')); d.ellipse((38,43,46,51),fill=H('8a211d')); d.line((40,45,44,49),fill=H('d25a50'),width=2); d.line((44,45,40,49),fill=H('d25a50'),width=2)
noise(im,(12,4,52,60),.25,1); outline(im,'3d2c17').save(D+'/raider_report.png')
# Сводка: развёрнутая карта с маршрутом и крестом
im,d=new()
cols=['e3cf9d','d2bb85','e3cf9d','d2bb85']
for i in range(4):
    x=5+i*14; o=0 if i%2==0 else 5; p=5-o
    d.polygon([(x,8+o),(x+14,8+p),(x+14,52+p),(x,52+o)],fill=H(cols[i]))
d.polygon([(8,38),(18,33),(26,37),(24,47),(12,48)],fill=H('9fae72')); d.polygon([(33,14),(46,12),(50,20),(40,25)],fill=H('9fae72')); d.line([(6,24),(16,20),(27,27),(36,30),(47,40),(59,42)],fill=H('6f97a8'),width=3)
for x,y in((12,42),(17,38),(22,34),(28,32),(33,27),(38,23)): d.rectangle((x,y,x+2,y+1),fill=H('5a4122'))
d.line((42,13,51,22),fill=H('b32620'),width=4); d.line((51,13,42,22),fill=H('b32620'),width=4)
noise(im,(4,6,62,60),.22,2); outline(im,'3d2c17').save(D+'/hq_plan.png')
# Сейф Генерала: бронированный кейс
im,d=new()
d.rectangle((24,9,40,12),fill=H('30353a')); d.rectangle((24,9,27,17),fill=H('30353a')); d.rectangle((37,9,40,17),fill=H('30353a')); d.line((25,9,39,9),fill=H('59626a'))
d.rounded_rectangle((5,16,58,54),3,fill=H('3a4147')); d.rectangle((7,17,56,20),fill=H('59626a')); d.rectangle((6,34,57,36),fill=H('23282c')); d.rectangle((6,50,57,53),fill=H('2a2f34'))
for x in range(12,54,8): d.line((x,22,x,33),fill=H('343a40')); d.line((x+1,22,x+1,33),fill=H('48515a')); d.line((x,38,x,49),fill=H('343a40')); d.line((x+1,38,x+1,49),fill=H('48515a'))
for x,y in((5,16),(50,16),(5,46),(50,46)): d.rectangle((x,y,x+8,y+8),fill=H('b8873a')); d.rectangle((x,y,x+8,y+1),fill=H('e3b861')); d.rectangle((x,y+7,x+8,y+8),fill=H('7d5722')); d.rectangle((x+3,y+3,x+5,y+5),fill=H('5e4018'))
d.rectangle((24,28,40,44),fill=H('b8873a')); d.rectangle((24,28,40,29),fill=H('e3b861')); d.rectangle((24,43,40,44),fill=H('7d5722')); d.rectangle((27,31,37,41),fill=H('1c1f22')); d.rectangle((30,33,34,35),fill=H('d8443a')); d.rectangle((30,37,34,39),fill=H('4b5259'))
noise(im,(5,9,59,55),.2,3); outline(im,'101316').save(D+'/general_case.png')
# Фуражка Генерала
im,d=new()
d.ellipse((5,8,59,38),fill=H('23262b')); d.ellipse((7,8,57,30),fill=H('34383f')); d.ellipse((12,10,44,20),fill=H('444a53'))
d.polygon([(12,30),(52,30),(50,43),(14,43)],fill=H('8f1f1c')); d.line((12,30,52,30),fill=H('d2a04e'),width=2); d.line((14,42,50,42),fill=H('d2a04e'),width=2); d.rectangle((15,33,49,34),fill=H('b8322d'))
d.polygon([(11,43),(53,43),(47,52),(32,56),(17,52)],fill=H('121417')); d.line([(14,45),(20,49),(32,52),(44,49),(50,45)],fill=H('3b4048'),width=2)
d.polygon([(32,13),(39,20),(37,30),(32,34),(27,30),(25,20)],fill=H('d2a04e')); d.polygon([(32,16),(36,21),(35,28),(32,31),(29,28),(28,21)],fill=H('f3d58a')); d.line((29,21,35,28),fill=H('8a5a1e'),width=2); d.line((35,21,29,28),fill=H('8a5a1e'),width=2)
noise(im,(4,7,60,57),.18,4); outline(im,'08090b').save(D+'/general_cap.png')
# Развёртка надетой фуражки (модель kubejs/assets/mcpack/models/item/general_cap_worn.json)
im,d=new()
d.rectangle((0,0,15,15),fill=H('30343b')); d.rectangle((16,0,31,15),fill=H('272a30')); d.line((16,0,31,0),fill=H('444a53'))
d.rectangle((48,0,63,15),fill=H('17191c')); d.rectangle((0,16,15,31),fill=H('8f1f1c')); d.line((0,16,15,16),fill=H('d2a04e')); d.line((0,18,15,18),fill=H('d2a04e'))
d.rectangle((16,16,31,31),fill=H('121417')); d.line((16,17,31,17),fill=H('3b4048'))
d.rectangle((32,0,47,15),fill=H('d2a04e')); d.rectangle((33,1,33,1),fill=H('8f1f1c')); d.line((32,0,34,0),fill=H('f3d58a'))
noise(im,(0,0,63,31),.18,5); im.save(D+'/general_cap_3d.png')
# Чип Генерала: плата с разбитым углом и красным глазом приёмника
im,d=new()
for i in range(5): y=17+i*7; d.rectangle((4,y,59,y+2),fill=H('b8873a')); d.line((4,y,59,y),fill=H('e3b861'))
for i in range(5): x=17+i*7; d.rectangle((x,4,x+2,59),fill=H('b8873a')); d.line((x,4,x,59),fill=H('e3b861'))
d.rounded_rectangle((11,11,52,52),3,fill=H('2b3036')); d.rectangle((13,12,50,14),fill=H('4b545d')); d.rectangle((12,49,51,51),fill=H('1a1d21'))
d.rectangle((18,18,45,45),fill=H('3c444c')); d.rectangle((18,18,45,19),fill=H('5d6872')); d.rectangle((18,44,45,45),fill=H('23272c'))
d.ellipse((24,24,39,39),fill=H('15171a')); d.ellipse((26,26,37,37),fill=H('8e1f1b')); d.ellipse((28,28,34,34),fill=H('e0463a')); d.rectangle((29,29,30,30),fill=H('ffb3a6'))
d.line([(52,14),(44,21),(46,26),(40,28)],fill=H('0e1012'),width=2); d.polygon([(47,11),(52,11),(52,17)],fill=(0,0,0,0))
noise(im,(4,4,59,59),.18,6); outline(im,'08090b').save(D+'/general_chip.png')
