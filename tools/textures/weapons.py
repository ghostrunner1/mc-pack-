# Чертежи 32×32 (заготовки оружия рисует weapons64.py)
from PIL import Image,ImageDraw
import random
N=32
def h(s): return tuple(int(s[i:i+2],16) for i in(0,2,4))
G={
'pistol':[('p',[(19,17),(25,17),(27,25),(21,25)],'w'),('r',(8,14,25,16),'b'),('r',(5,9,25,13),'m'),('r',(12,17,12,20),'b'),('r',(12,20,18,20),'b'),('r',(16,17,16,18),'m'),('r',(6,8,7,8),'b'),('r',(23,8,24,8),'b'),('h',(12,10,19,12))],
'smg':[('r',(24,12,30,12),'b'),('r',(30,12,30,18),'b'),('r',(3,12,8,13),'m'),('r',(11,16,14,19),'b'),('p',[(18,16),(21,16),(22,22),(19,22)],'w'),('r',(8,10,23,15),'m'),('r',(9,9,20,9),'b'),('r',(15,16,15,18),'b'),('r',(15,18,18,18),'b'),('h',(11,11,17,13))],
'shotgun':[('p',[(22,12),(31,14),(31,20),(24,16)],'w'),('r',(1,11,17,12),'m'),('r',(2,14,16,14),'b'),('r',(6,13,12,16),'w'),('r',(16,10,24,15),'m'),('r',(18,16,18,18),'b'),('r',(18,18,22,18),'b'),('r',(20,16,20,17),'m'),('h',(18,11,22,13))],
'rifle':[('r',(1,12,8,12),'m'),('r',(1,11,2,13),'b'),('p',[(23,11),(30,11),(30,18),(28,18),(23,14)],'w'),('p',[(14,15),(17,15),(15,21),(12,21)],'b'),('p',[(19,15),(21,15),(23,21),(20,21)],'w'),('r',(7,11,13,14),'w'),('r',(13,10,23,14),'m'),('r',(13,9,21,9),'b'),('h',(15,11,20,12))],
'sniper':[('r',(0,12,14,12),'m'),('r',(0,11,2,13),'b'),('p',[(9,14),(22,14),(31,13),(31,20),(27,20),(22,17),(9,16)],'w'),('r',(13,11,23,14),'m'),('r',(14,17,17,18),'b'),('r',(15,9,16,10),'b'),('r',(20,9,21,10),'b'),('r',(22,15,23,16),'m'),('h',(15,12,20,13))],
'mg':[('l',[(5,14),(2,21)],'b'),('l',[(6,14),(9,21)],'b'),('r',(0,12,9,13),'m'),('r',(5,11,12,14),'b'),('r',(24,11,31,16),'w'),('r',(11,16,17,21),'w'),('p',[(20,16),(22,16),(24,22),(21,22)],'w'),('r',(12,9,24,15),'m'),('r',(14,7,20,7),'b'),('r',(14,8,14,8),'b'),('r',(20,8,20,8),'b'),('h',(14,10,21,12))],
'launcher':[('p',[(26,12),(31,9),(31,17),(26,14)],'b'),('r',(1,11,27,15),'m'),('r',(1,10,3,16),'b'),('r',(13,10,21,16),'w'),('r',(10,16,12,21),'w'),('r',(18,17,20,21),'w'),('r',(14,7,15,9),'b'),('r',(14,7,18,7),'b'),('h',(5,12,10,14))]}
RU={'pistol':'пистолет','smg':'ПП','shotgun':'дробовик','rifle':'винтовка','sniper':'снайперка','mg':'пулемёт','launcher':'гранатомёт'}
# (блик, основа, тень)
PAL={1:dict(m=('a9adb0','7d8286','565a5f'),b=('f2cb6c','cc9c57','8f6233'),w=('a8703f','7f4f2a','56331a')),
2:dict(m=('7f8da0','556276','39424f'),b=('d8a95c','a97c42','6f4c28'),w=('a65a34','7d3d22','522515')),
3:dict(m=('c9d0d6','959da5','656c74'),b=('6d747c','4a5057','32363c'),w=('88905c','626a41','42482b')),
4:dict(m=('6a6f78','42464e','292c32'),b=('8a7f6c','5f574a','3e3930'),w=('d2b387','a98a60','745d3f'))}
SEAL={1:('e0a94a','8a5a1e'),2:('d9764a','7f3518'),3:('c3ccd4','68727c'),4:('c24b4b','6b1f24')}
COMBO={1:['pistol','shotgun','sniper'],2:['pistol','smg','shotgun','rifle','sniper'],3:['pistol','smg','rifle','sniper','mg','launcher'],4:['pistol','shotgun','rifle','sniper','mg','launcher']}
def roles(c):
    g=[[None]*N for _ in range(N)]
    for i,(k,co,r) in enumerate([x if len(x)==3 else (x[0],x[1],'h') for x in G[c]]):
        t=Image.new('1',(N,N));d=ImageDraw.Draw(t)
        if k in'rh': d.rectangle(co,fill=1)
        elif k=='p': d.polygon(co,fill=1)
        else: d.line(co,fill=1,width=2)
        for y in range(N):
            for x in range(N):
                if t.getpixel((x,y)): g[y][x]=(r,i)
    dy=16-(min(y for y in range(N) if any(g[y]))+max(y for y in range(N) if any(g[y])))//2
    return [g[(y-dy)] if 0<=y-dy<N else [None]*N for y in range(N)]
def at(g,x,y): return g[y][x] if 0<=x<N and 0<=y<N else None
def blank(c,e):
    g=roles(c);im=Image.new('RGBA',(N,N));rnd=random.Random(c+str(e))
    out=h({1:'2a1c12',2:'1c1a20',3:'1f2226',4:'121316'}[e])
    for y in range(N):
        for x in range(N):
            v=g[y][x]
            if v is None:
                if any(at(g,x+a,y+b) for a,b in((1,0),(-1,0),(0,1),(0,-1))): im.putpixel((x,y),out+(255,))
                continue
            r,i=v;up=at(g,x,y-1);dn=at(g,x,y+1)
            if r=='h':
                col=h('17120d')
                if up!=v: col=h('0c0a08')
                elif dn==v or True:                         # пружина и шестерёнки в открытой ствольной коробке
                    col=h('e8b954') if (x+y)%3==0 else h('9a6a2c') if (x+y)%3==1 else col
            else:
                P=[h(q) for q in PAL[e][r]]
                col=P[0] if up is None or up[1]!=i else P[2] if dn is None or dn[1]!=i else P[1]
                if col==P[1] and rnd.random()<.18: col=tuple((a+b)//2 for a,b in zip(P[1],rnd.choice([P[0],P[2]])))
                if r=='w' and e<3 and col==P[1] and y%3==0: col=tuple((a+b)//2 for a,b in zip(P[1],P[2]))
            im.putpixel((x,y),col+(255,))
    return im
def blueprint(c,e):
    im=Image.new('RGBA',(N,N));d=ImageDraw.Draw(im);one=(e==4)
    B=[h('3f6fb0'),h('2f5a98'),h('234677'),h('16305a')]
    d.rectangle((2,3,29,28),fill=B[1]+(255,))
    for x in range(5,29,4): d.line((x,4,x,27),fill=h('386aa9')+(255,))
    for y in range(6,28,4): d.line((3,y,28,y),fill=h('386aa9')+(255,))
    d.rectangle((2,3,29,28),outline=B[3]+(255,));d.line((3,4,28,4),fill=h('6a9ad6')+(255,));d.line((3,4,3,27),fill=B[0]+(255,));d.line((4,27,28,27),fill=B[2]+(255,))
    S=.78;parts=[]
    for q in G[c]:
        k,co=q[0],q[1];r=q[2] if len(q)==3 else 'h'
        t=Image.new('1',(N,N));dd=ImageDraw.Draw(t)
        f=lambda v:int(v*S+.5)
        if k in'rh': dd.rectangle(tuple(f(v) for v in co),fill=1)
        elif k=='p': dd.polygon([(f(x),f(y)) for x,y in co],fill=1)
        else: dd.line([(f(x),f(y)) for x,y in co],fill=1,width=1)
        parts.append((t,r))
    al=Image.new('1',(N,N))
    for t,_ in parts: al.paste(1,(0,0),t)
    b=al.getbbox();ox=16-(b[0]+b[2])//2;oy=13-(b[1]+b[3])//2
    T={'m':h('f2f8ff'),'b':h('a9cbf5'),'w':h('cfe2fb'),'h':h('2f5a98')}
    for x,y in [(x,y) for y in range(N) for x in range(N)]:                    # тёмная обводка
        if 0<=x-ox<N and 0<=y-oy<N and al.getpixel((x-ox,y-oy)): 
            for i,j in((1,0),(-1,0),(0,1),(0,-1)):
                if 3<x+i<28 and 4<y+j<27: im.putpixel((x+i,y+j),B[2]+(255,))
    for t,r in parts:
        for y in range(N):
            for x in range(N):
                if t.getpixel((x,y)) and 0<=x+ox<N and 0<=y+oy<N: im.putpixel((x+ox,y+oy),T[r]+(255,))
    d.line((5,23,14,23),fill=h('b9d2f2')+(255,));d.line((5,25,11,25),fill=h('8fb3e0')+(255,))     # подпись
    a,k=[h(q) for q in SEAL[e]]                                                               # печать эпохи
    for y in range(9):
        for x in range(9):
            q=(x-4)**2+(y-4)**2
            if q<=20: im.putpixel((19+x,19+y),(k if q>12 else tuple(min(255,int(v*1.18)) for v in a) if x+y<6 else a)+(255,))
    x0=23-(e-1)
    for i in range(e): d.line((x0+2*i,22,x0+2*i,24),fill=k+(255,))
    for p in((2,3),(29,28),(2,28),(29,3)): im.putpixel(p,(0,0,0,0))
    d.polygon([(25,3),(29,3),(29,7)],fill=(0,0,0,0));d.line((25,3,29,7),fill=B[3]+(255,));d.line((25,4,25,7),fill=h('6a9ad6')+(255,));d.line((25,7,28,7),fill=B[3]+(255,));d.point((26,5),fill=h('8fb3e0')+(255,));d.point((26,6),fill=h('8fb3e0')+(255,));d.point((27,6),fill=h('8fb3e0')+(255,))
    if one:                                                                                    # одноразовый: красная полоса
        d.line((3,6,3,26),fill=h('d24a4a')+(255,));d.line((4,6,4,26),fill=h('8e2a2e')+(255,))
    return im
from PIL import ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
cls=list(G);C=138
def sheet(fn,name):
    W=Image.new('RGB',(70+C*7,40+C*4),(48,50,56));d=ImageDraw.Draw(W)
    for i,c in enumerate(cls): d.text((70+C*i+C/2,20),RU[c],font=F,fill=(230,230,230),anchor='mm')
    for e in COMBO:
        d.text((35,40+C*(e-1)+C/2),f'Э{e}',font=F,fill=(230,230,230),anchor='mm')
        for i,c in enumerate(cls):
            x,y=70+C*i,40+C*(e-1)
            if c in COMBO[e]:
                d.rectangle((x+3,y+3,x+C-4,y+C-4),fill=(92,94,100))
                im=fn(c,e);im.save(f'{name}_{c}_{e}.png');q=im.resize((128,128),0);W.paste(q,(x+5,y+5),q)
    W.save(f'sheet_{name}.png')
sheet(blueprint,'blueprint')
