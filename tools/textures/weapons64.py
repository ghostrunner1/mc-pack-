# Заготовки оружия 64×64: python3 weapons64.py -> unfinished_<класс>_<эпоха>.png + sheet_unfinished64.png
from PIL import Image,ImageDraw,ImageFont
import random,math
N=64
def h(s): return tuple(int(s[i:i+2],16) for i in(0,2,4))
mix=lambda a,b,t:tuple(int(p+(q-p)*t) for p,q in zip(a,b))
# (фигура, координаты, роль). r прямоугольник, p многоугольник, l линия, c труба (объёмная), o кольцо; H окно с механизмом
G={
'pistol':dict(s=[('p',[(39,34),(51,34),(56,53),(43,53)],'w'),('p',[(42,53),(56,53),(57,55),(43,55)],'b'),('p',[(16,29),(52,29),(52,34),(38,36),(16,33)],'b'),('o',(25,34,38,43),'b'),('p',[(31,34),(33,34),(32,39),(30,39)],'m'),('c',(8,20,14,25),'b'),('p',[(11,17),(52,17),(53,28),(11,28),(10,26),(10,19)],'m'),('r',(13,15,15,16),'b'),('r',(47,14,50,16),'b'),('H',(24,19,38,25),'h'),('p',[(52,22),(55,20),(56,23),(53,27)],'b')],
 gr=[(42,19,50,26,'v')],sc=[(20,31),(41,32),(47,44)],ck=(43,38,51,50)),
'smg':dict(s=[('l',[(46,25),(60,25)],'b'),('l',[(46,29),(60,29)],'b'),('r',(59,23,61,37),'b'),('c',(3,24,12,27),'m'),('r',(3,23,5,28),'b'),('p',[(22,32),(29,32),(30,37),(22,37)],'b'),('p',[(35,32),(43,32),(47,46),(38,46)],'w'),('o',(28,32,37,39),'b'),('r',(32,33,33,37),'m'),('p',[(12,20),(46,20),(47,31),(14,31),(12,29)],'m'),('r',(16,18,42,19),'b'),('r',(17,16,18,17),'b'),('r',(40,15,42,17),'b'),('H',(20,22,34,28),'h')],
 gr=[(13,22,17,29,'v'),(38,22,44,24,'h')],sc=[(37,28),(44,28),(25,35)],ck=(38,36,43,43)),
'shotgun':dict(s=[('p',[(46,25),(53,27),(63,31),(63,42),(58,42),(48,33)],'w'),('r',(62,31,63,42),'b'),('c',(1,21,36,24),'m'),('r',(2,19,3,20),'b'),('c',(4,26,34,29),'b'),('p',[(12,25),(26,25),(26,32),(24,33),(14,33),(12,31)],'w'),('o',(35,32,46,39),'b'),('r',(40,32,41,36),'m'),('p',[(32,19),(46,19),(49,24),(49,32),(34,32),(32,30)],'m'),('H',(35,21,45,26),'h')],
 gr=[(14,27,25,31,'v')],sc=[(36,30),(46,30),(60,37)],ck=None),
'rifle':dict(s=[('c',(2,23,16,25),'m'),('c',(1,22,6,26),'b'),('p',[(46,22),(60,20),(62,21),(62,36),(58,36),(46,29)],'w'),('r',(61,21,62,36),'b'),('p',[(27,30),(35,30),(34,37),(30,44),(23,42),(26,36)],'b'),('p',[(38,30),(44,30),(48,43),(41,43)],'w'),('o',(34,30,40,36),'b'),('p',[(14,20),(28,20),(28,28),(14,28),(13,26)],'w'),('c',(12,18,28,19),'m'),('p',[(27,19),(46,19),(47,30),(27,30)],'m'),('r',(27,17,44,18),'b'),('r',(17,14,18,17),'b'),('r',(40,14,42,17),'b'),('H',(30,21,41,27),'h')],
 gr=[(15,22,26,26,'v'),(28,35,32,40,'h')],sc=[(29,29),(44,28),(52,27)],ck=(41,34,45,41)),
'sniper':dict(s=[('c',(0,24,29,26),'m'),('c',(0,23,5,27),'b'),('p',[(18,28),(44,28),(50,26),(63,25),(63,41),(56,41),(46,35),(42,35),(40,32),(18,32)],'w'),('r',(62,25,63,41),'b'),('p',[(28,33),(37,33),(37,38),(29,38)],'b'),('o',(36,33,44,39),'b'),('p',[(27,22),(47,22),(48,28),(27,29)],'m'),('o',(29,15,34,20),'b'),('o',(40,15,45,20),'b'),('r',(30,20,33,22),'b'),('r',(41,20,44,22),'b'),('l',[(45,28),(47,33)],'m'),('r',(46,33,48,35),'m'),('H',(30,24,41,27),'h')],
 gr=[(20,29,27,31,'v')],sc=[(29,31),(43,31),(56,33)],ck=None),
'mg':dict(s=[('l',[(11,28),(5,44)],'b'),('l',[(13,28),(19,44)],'b'),('r',(3,43,7,45),'b'),('r',(17,43,21,45),'b'),('c',(0,23,18,26),'m'),('c',(0,22,4,27),'b'),('c',(9,21,25,28),'b'),('p',[(48,22),(62,21),(63,22),(63,36),(48,31)],'w'),('r',(62,22,63,36),'b'),('p',[(23,31),(36,31),(36,43),(23,43)],'w'),('p',[(40,31),(46,31),(50,44),(43,44)],'w'),('o',(36,31,42,37),'b'),('p',[(24,18),(47,18),(49,21),(49,31),(24,31)],'m'),('r',(28,13,41,14),'b'),('r',(28,13,29,17),'b'),('r',(40,13,41,17),'b'),('H',(28,21,43,27),'h')],
 gr=[(11,23,23,26,'v'),(25,34,34,41,'h')],sc=[(26,29),(46,29),(26,20),(54,28)],ck=(43,35,47,42)),
'launcher':dict(s=[('p',[(52,23),(62,17),(63,18),(63,35),(62,36),(52,30)],'b'),('c',(3,20,54,31),'m'),('c',(1,18,7,33),'b'),('p',[(27,18),(43,18),(43,33),(27,33)],'w'),('p',[(21,32),(26,32),(27,43),(21,43)],'w'),('p',[(37,33),(43,33),(46,45),(39,45)],'w'),('o',(30,33,38,39),'b'),('r',(33,34,34,37),'m'),('r',(28,12,30,18),'b'),('r',(28,12,38,13),'b'),('o',(35,11,40,16),'b'),('H',(10,23,22,28),'h')],
 gr=[(29,21,41,30,'v')],sc=[(24,22),(24,29),(47,22),(47,29)],ck=(39,37,43,43))}
RU={'pistol':'пистолет','smg':'ПП','shotgun':'дробовик','rifle':'винтовка','sniper':'снайперка','mg':'пулемёт','launcher':'гранатомёт'}
PAL={1:dict(m=('b4bbbf','7d8286','4f5357'),b=('f6d277','cc9c57','80552b'),w=('b07843','7f4f2a','4c2d16')),
2:dict(m=('8c9bb0','556276','323a46'),b=('e2b365','a97c42','644422'),w=('b3643c','7d3d22','482011')),
3:dict(m=('d6dde2','959da5','5b626a'),b=('7a828b','4a5057','2b2f34'),w=('98a56a','626a41','3b4126')),
4:dict(m=('7a808a','42464e','24272c'),b=('998d78','5f574a','363128'),w=('dcc095','a98a60','6b5637'))}
OUT={1:'2a1c12',2:'1c1a20',3:'1f2226',4:'0f1012'}
COMBO={1:['pistol','shotgun','sniper'],2:['pistol','smg','shotgun','rifle','sniper'],3:['pistol','smg','rifle','sniper','mg','launcher'],4:['pistol','shotgun','rifle','sniper','mg','launcher']}
def blank(c,e,mode='open',q=None):
    rnd=random.Random(c);im=Image.new('RGBA',(N,N));owner=[[None]*N for _ in range(N)]
    q=q or G[c]
    dy=32-(min(y for k,co,r in q['s'] for y in(([co[1]] if k!='p' and k!='l' else [p[1] for p in co])))+max(y for k,co,r in q['s'] for y in(([co[3]] if k!='p' and k!='l' else [p[1] for p in co]))))//2
    for i,(k,co,r) in enumerate(q['s']):
        t=Image.new('1',(N,N));d=ImageDraw.Draw(t)
        if k in'rcH': d.rectangle(co,fill=1)
        elif k=='p': d.polygon(co,fill=1)
        elif k=='o': d.rounded_rectangle(co,2,outline=1,width=2 if co[2]-co[0]>6 else 1)
        else: d.line(co,fill=1,width=2)
        on=lambda x,y:0<=x<N and 0<=y<N and t.getpixel((x,y))
        P=[h(z) for z in PAL[e]['m' if r=='h' else r]]
        for y in range(N):
            for x in range(N):
                if not on(x,y): continue
                owner[y][x]=i
                if k=='H': col=h('130f0b')
                elif k=='c':
                    v=(y-co[1])/max(1,co[3]-co[1]);col=mix(P[1],P[0],1-abs(v-.25)*3) if v<.55 else mix(P[1],P[2],(v-.55)/.45)
                else:
                    if not on(x,y-1): col=P[0]
                    elif not on(x,y-2): col=mix(P[0],P[1],.55)
                    elif not on(x,y+1): col=P[2]
                    elif not on(x,y+2) or not on(x+1,y): col=mix(P[1],P[2],.5)
                    elif not on(x-1,y): col=mix(P[0],P[1],.5)
                    else: col=P[1]
                    if col==P[1]:
                        if r=='w' and e<3:                       # волокна дерева
                            g=math.sin(y*1.7+math.sin(x*.22+y*.3)*1.6);col=mix(P[1],P[2] if g<0 else P[0],abs(g)*.32)
                        elif rnd.random()<.14: col=mix(P[1],rnd.choice([P[0],P[2]]),.25)
                im.putpixel((x,y),col+(255,))
        if k=='H' and mode=='closed':                            # крышка затвора
            x0,y0,x1,y1=co;D=ImageDraw.Draw(im)
            D.rectangle(co,fill=mix(P[1],P[2],.45)+(255,),outline=P[2]+(255,));D.line((x0,y0+1,x1,y0+1),fill=mix(P[0],P[1],.3)+(255,))
            if y1-y0>4: D.rectangle((x0+3,y0+2,x1-2,y1-2),fill=mix(P[1],P[0],.35)+(255,));D.line((x0+3,y1-1,x1-2,y1-1),fill=P[2]+(255,))
            D.rectangle((x1-4,y0+min(2,y1-y0-1),x1-3,y1-1),fill=P[2]+(255,));D.point((x1-4,y0+2),fill=P[0]+(255,))
        elif k=='H' and mode=='empty':                           # пустая коробка: рёбра внутри
            x0,y0,x1,y1=co;D=ImageDraw.Draw(im);D.rectangle(co,outline=P[2]+(255,));D.line((x0,y1,x1,y1),fill=P[0]+(255,))
            for x in range(x0+4,x1-1,6): D.line((x,y0+2,x,y1-2),fill=mix(h('130f0b'),P[2],.5)+(255,))
            D.line((x0+1,y0+1,x1-1,y0+1),fill=(6,5,4,255))
        elif k=='H':                                             # окно: рамка, пружина, шестерня
            x0,y0,x1,y1=co;d=ImageDraw.Draw(im);br=[h('ffe08a'),h('d9a040'),h('8a5a22')]
            d.rectangle(co,outline=P[2]+(255,));d.line((x0,y1,x1,y1),fill=P[0]+(255,))
            cy=(y0+y1)//2;gx=x1-4
            for x in range(x0+2,gx-3):
                j=(x-x0)%3;a,b=(-1,1) if y1-y0<5 else(-1,2)
                for yy in range(a,b): im.putpixel((x,cy+yy),(br[0] if j==0 and yy==a else br[1] if j==0 else br[2] if j==1 else h('2b1d0f'))+(255,))
            R=2 if y1-y0<6 else 2.6
            for y in range(y0+1,y1):
                for x in range(gx-3,x1):
                    z=math.hypot(x-gx,y-cy)
                    if z<=R: im.putpixel((x,y),(h('1a120a') if z<.8 else br[0] if (x-gx)+(y-cy)<0 else br[1])+(255,))
                    elif z<=R+1 and (x+y)%2==0: im.putpixel((x,y),br[2]+(255,))
    dark=lambda x,y,t:im.putpixel((x,y),mix(im.getpixel((x,y))[:3],(0,0,0),t)+(255,))
    lite=lambda x,y,t:im.putpixel((x,y),mix(im.getpixel((x,y))[:3],(255,255,255),t)+(255,))
    ok=lambda x,y:0<=x<N and 0<=y<N and owner[y][x] is not None and q['s'][owner[y][x]][0]!='H'
    for x0,y0,x1,y1,o in q['gr']:                                # насечки
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                if ok(x,y):
                    j=(x-x0 if o=='v' else y-y0)%3
                    if j==0: dark(x,y,.42)
                    elif j==1: lite(x,y,.14)
    if q['ck']:                                                  # сетка на рукояти
        x0,y0,x1,y1=q['ck']
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                if ok(x,y) and q['s'][owner[y][x]][2]=='w' and ((x+y)%3==0 or (x-y)%3==0): dark(x,y,.24)
    for x,y in q['sc']:                                          # винты
        if ok(x,y) and ok(x+1,y+1): lite(x,y,.6);dark(x+1,y+1,.55);dark(x+1,y,.15);dark(x,y+1,.25)
    o=h(OUT[e]);res=Image.new('RGBA',(N,N))
    for y in range(N):
        for x in range(N):
            if owner[y][x] is not None: px=im.getpixel((x,y))
            elif any(0<=x+a<N and 0<=y+b<N and owner[y+b][x+a] is not None for a,b in((1,0),(-1,0),(0,1),(0,-1))): px=o+(255,)
            else: continue
            if 0<=y+dy<N: res.putpixel((x,y+dy),px)
    return res
