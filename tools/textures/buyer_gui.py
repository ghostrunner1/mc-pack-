# Окно «Приёмного пункта»: python3 buyer_gui.py <папка textures/gui>. Палитра — от блока (buyer.py).
from PIL import Image
import random,math,sys
def h(s): return tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
FO,FO2,FC=h('9c6847'),h('70452f'),h('56262a')
ED=[h('ffe98c'),h('f9d678'),h('f2c468')]; ES=[h('dfb060'),h('cc9c57'),h('c08e52')]
PL=[h('b98852'),h('c79855'),h('d2a55b'),h('dcb263'),h('e8bf69'),h('f1ca70')]
DK=[h('2b1c0e'),h('3a2411'),h('4a2f17'),h('5d3d20')]
OUT=sys.argv[1]
def save(im,n): im.save(f'{OUT}/buyer_{n}.png')
def plate(im,x0,y0,w,hh,seed=1,lo=2.6):
    r=random.Random(seed)
    for y in range(hh):
        for x in range(w):
            v=lo+math.sin((x+y)*.16+1.2)*.8+math.sin((x+y)*.07+seed)*.7+r.choice([-.4,0,0,0,.4])
            im.putpixel((x0+x,y0+y),PL[max(0,min(5,round(v)))])
def rect(im,x0,y0,x1,y1,c):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1): im.putpixel((x,y),c)
def box(im,x0,y0,x1,y1,tl,br):
    for x in range(x0,x1+1): im.putpixel((x,y0),tl); im.putpixel((x,y1),br)
    for y in range(y0,y1+1): im.putpixel((x0,y),tl); im.putpixel((x1,y),br)
def inset(im,x0,y0,x1,y1,fill=DK[1]):
    rect(im,x0,y0,x1,y1,fill); box(im,x0,y0,x1,y1,FO2,ED[1]); box(im,x0+1,y0+1,x1-1,y1-1,DK[0],DK[2])
def rivet(im,x,y):
    im.putpixel((x,y),ED[0]);im.putpixel((x+1,y),PL[3]);im.putpixel((x,y+1),PL[3]);im.putpixel((x+1,y+1),FO2)
W,H=232,212
w=Image.new('RGBA',(256,256),(0,0,0,0))
plate(w,0,0,W,H,1,2.2)
box(w,0,0,W-1,H-1,FO2,FC); box(w,1,1,W-2,H-2,FO,FO2); box(w,2,2,W-3,H-3,FO,FO2)
box(w,3,3,W-4,H-4,ED[0],ES[2]); box(w,4,4,W-5,H-5,ED[2],ES[1])
for x,y in((0,0),(W-3,0),(0,H-3),(W-3,H-3)): rect(w,x,y,x+2,y+2,FC)
inset(w,48,6,183,20)
for x,y in((12,11),(38,11),(192,11),(218,11),(12,140),(218,140),(12,196),(218,196)): rivet(w,x,y)
# шестерни по бокам инвентаря
def gear(cx,cy,R):
    for y in range(cy-R-3,cy+R+4):
        for x in range(cx-R-3,cx+R+4):
            d=math.hypot(x-cx,y-cy); a=math.atan2(y-cy,x-cx); t=R+(2 if math.cos(a*8)>.1 else 0)
            if d<=t+.3:
                lit=(x-cx)+(y-cy)<0
                c=ED[1] if lit and d>t-1.2 else FO2 if d>t-1.2 else PL[1] if d>R*.55 else ES[2]
                if d<=R*.32: c=DK[0]
                w.putpixel((x,y),c)
gear(18,168,8); gear(213,168,8)
inset(w,8,109,156,123)
inset(w,33,126,198,205,DK[2])
save(w,'window')
def card(tl,br,seed,lo,name,dim=0):
    c=Image.new('RGBA',(30,40)); plate(c,0,0,30,40,seed,lo)
    box(c,0,0,29,39,FO2,FO2); box(c,1,1,28,38,tl,br)
    inset(c,5,4,24,23,DK[1]); inset(c,3,33,26,37,DK[0])
    if dim: c=Image.fromarray(__import__('numpy').array(c)//2+__import__('numpy').array([22,18,16,128],dtype='uint8')); c.putalpha(255)
    save(c,name)
card(ED[1],ES[2],3,2.8,'card'); card(h('fff6c8'),ED[1],3,4.4,'card_hover'); card(ES[1],ES[2],3,1.2,'card_off',1)
def btn(name,tl,br,lo):
    b=Image.new('RGBA',(66,15)); plate(b,0,0,66,15,5,lo); box(b,0,0,65,14,FO2,FC); box(b,1,1,64,13,tl,br); save(b,name)
btn('button',ED[0],ES[2],2.8); btn('button_hover',h('fff6c8'),ED[1],4.6); btn('button_pressed',FO2,ED[2],1.2)
s=Image.new('RGBA',(18,18)); rect(s,0,0,17,17,h('6b4a28')); box(s,0,0,17,17,DK[0],PL[1]); s.putpixel((17,0),DK[2]); s.putpixel((0,17),DK[2]); save(s,'slot')
b=Image.new('RGBA',(4,3)); [rect(b,0,y,3,y,c) for y,c in enumerate((h('b6e36a'),h('86bd3f'),h('5f922b')))]; save(b,'bar')
b=Image.new('RGBA',(4,3)); [rect(b,0,y,3,y,c) for y,c in enumerate((h('e8875a'),h('c0532f'),h('8f3620')))]; save(b,'bar_full')
