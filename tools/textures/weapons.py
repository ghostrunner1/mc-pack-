# Все текстуры оружия 64×64: python3 weapons.py <папка>. Классы, палитры и заготовки — в weapons64.py
import sys,os,math,random
from weapons64 import *
D0=sys.argv[1] if len(sys.argv)>1 else 'out';os.makedirs(D0,exist_ok=True)
BODY={'pistol':[2,3,4,6,7,8,9],'smg':[5,7,8,9,10,11,12,13],'shotgun':[6,7,8,9],'rifle':[6,9,10,12,13],'sniper':[5,6,7,8,9,10,11,12,13],'mg':[11,12,13,14,15,16],'launcher':[]}
def receiver(c,e):
    s=[G[c]['s'][i] for i in BODY[c] if i<len(G[c]['s'])]
    if c=='sniper': s.insert(0,('p',[(28,28),(46,28),(43,33),(30,33)],'b'))
    if c=='rifle': s.insert(0,('p',[(27,30),(35,30),(34,33),(28,33)],'b'))
    if c=='launcher': s=[('r',(28,12,30,21),'b'),('r',(28,12,38,13),'b'),G[c]['s'][6],('c',(8,20,48,31),'m'),('c',(6,18,11,33),'b'),('c',(44,18,49,33),'b'),G[c]['s'][11]]
    pts=lambda p:[p[1][:2],p[1][2:]] if p[0] not in'pl' else p[1]
    xs=[x for p in s for x,_ in pts(p)];ys=[y for p in s for _,y in pts(p)]
    k=min(54/(max(xs)-min(xs)+1),40/(max(ys)-min(ys)+1),2.1);cx=(min(xs)+max(xs))/2;m=min(ys)
    f=lambda x,y:(round((x-cx)*k+32),round((y-m)*k+6))
    S=[(p[0],[f(*q) for q in p[1]] if p[0] in'pl' else f(*p[1][:2])+f(*p[1][2:]),p[2]) for p in s]
    return blank(c,e,'empty',dict(s=S,gr=[],sc=[f(x,y) for x,y in G[c]['sc']],ck=None))
def outline(im,e):
    o=h(OUT[e])+(255,);r=im.copy()
    for y in range(N):
        for x in range(N):
            if im.getpixel((x,y))[3]==0 and any(0<=x+a<N and 0<=y+b<N and im.getpixel((x+a,y+b))[3] for a,b in((1,0),(-1,0),(0,1),(0,-1))): r.putpixel((x,y),o)
    return r
def barrel(e):
    P=[h(z) for z in (('ffe08a','d2a04e','7d5426') if e==1 else PAL[e]['m'])];B=[h(z) for z in PAL[e]['b' if e>1 else 'w']]
    im=Image.new('RGBA',(N,N));rnd=random.Random(e)
    for y in range(N):
        for x in range(N):
            t=(x+63-y)/math.sqrt(2);v=(x-(63-y))/math.sqrt(2)
            if not 9<=t<=80: 
                continue
            R=7.2 if t<20 else 5.6 if t<24 else 4.4 if t<70 else 5.9
            if abs(v)>R: continue
            C=B if 20<=t<24 or t>=70 else P
            n=v/R;col=mix(C[1],C[0],max(0,1-abs(n+.35)*2.2)) if n<.1 else mix(C[1],C[2],min(1,(n-.1)/.9))
            if t<20 and int(t)%3==0: col=mix(col,(0,0,0),.28)
            if 28<t<66 and abs(v)<1 and int(t)%9<5: col=mix(col,P[2],.75)
            if rnd.random()<.1: col=mix(col,C[2],.18)
            im.putpixel((x,y),col+(255,))
    for y in range(N):                                              # дульный срез
        for x in range(N):
            t=(x+63-y)/math.sqrt(2);v=(x-(63-y))/math.sqrt(2);z=(v/5.9)**2+((t-80)/3)**2
            if z<=1: im.putpixel((x,y),(mix(P[0],(255,255,255),.15) if z>.45 else h('0c0a08'))+(255,))
    return outline(im,e)
def stock(e):
    s=[('p',[(4,20),(12,18),(24,22),(60,14),(61,16),(61,48),(56,49),(34,38),(24,34),(20,48),(10,48),(13,33),(4,30)],'w'),('p',[(57,13),(62,13),(62,49),(57,49)],'b'),('p',[(3,19),(9,18),(9,31),(3,31)],'b')]
    q=dict(s=s,gr=[],sc=[(6,22),(6,27),(59,20),(59,41)],ck=(11,36,22,46))
    if e>=4: q['s']=s[:1]+[('p',[(38,26),(53,21),(53,40),(40,33)],'b')]+s[1:];q['gr']=[(57,15,62,47,'h')]
    im=blank('stock',e,'open',q)
    if e>=4:
        for y in range(N):
            for x in range(N):
                pass
    return im
SEAL={1:('e0a94a','8a5a1e'),2:('d9764a','7f3518'),3:('c3ccd4','68727c'),4:('c24b4b','6b1f24')}
def blueprint(c,e):
    im=Image.new('RGBA',(N,N));d=ImageDraw.Draw(im);A=lambda s:h(s)+(255,)
    B=[A('3f6fb0'),A('2f5a98'),A('234677'),A('16305a')]
    d.rectangle((4,6,59,57),fill=B[1])
    for x in range(10,59,6): d.line((x,8,x,55),fill=A('376aa8'))
    for y in range(12,57,6): d.line((6,y,57,y),fill=A('376aa8'))
    d.rectangle((4,6,59,57),outline=B[3]);d.line((5,7,58,7),fill=A('6a9ad6'));d.line((5,8,5,56),fill=A('5585c4'));d.line((6,56,58,56),fill=B[2]);d.line((58,8,58,56),fill=B[2])
    S=.8;f=lambda v:int(v*S+.5);parts=[];al=Image.new('1',(N,N))
    for k,co,r in G[c]['s']:
        t=Image.new('1',(N,N));dd=ImageDraw.Draw(t)
        if k in'rcH': dd.rectangle(tuple(f(v) for v in co),fill=1)
        elif k=='o': dd.rounded_rectangle(tuple(f(v) for v in co),2,outline=1)
        elif k=='p': dd.polygon([(f(x),f(y)) for x,y in co],fill=1)
        else: dd.line([(f(x),f(y)) for x,y in co],fill=1)
        parts.append((t,'h' if k=='H' else r));al.paste(1,(0,0),t)
    b=al.getbbox();ox=32-(b[0]+b[2])//2;oy=27-(b[1]+b[3])//2;own={}
    for i,(t,r) in enumerate(parts):
        for y in range(b[1],b[3]):
            for x in range(b[0],b[2]):
                if t.getpixel((x,y)): own[x+ox,y+oy]=(i,r)
    T={'m':A('dcebff'),'b':A('8db8ec'),'w':A('b5d2f7'),'h':A('2f5a98')};W=A('ffffff')
    for (x,y),(i,r) in own.items():
        nb=[own.get((x+a,y+q)) for a,q in((1,0),(-1,0),(0,1),(0,-1))]
        im.putpixel((x,y),W if any(z is None for z in nb) or any(z[0]<i for z in nb if z) else T[r])
        for (a,q),z in zip(((1,0),(-1,0),(0,1),(0,-1)),nb):
            if z is None and 6<x+a<57 and 8<y+q<55: im.putpixel((x+a,y+q),B[2])
    x0,x1=b[0]+ox,b[2]+ox-1;yy=min(47,b[3]+oy+2)                      # размерная линия и подпись
    d.line((x0,yy,x1,yy),fill=A('9cc3f2'))
    for x in(x0,x1): d.line((x,yy-2,x,yy+2),fill=A('9cc3f2'))
    d.line((9,51,28,51),fill=A('b9d2f2'));d.line((9,53,22,53),fill=A('8fb3e0'))
    a,k=[h(z) for z in SEAL[e]];CX,CY=47,48
    for y in range(CY-8,CY+9):
        for x in range(CX-8,CX+9):
            z=math.hypot(x-CX,y-CY)
            if z<=8.3: im.putpixel((x,y),(k if z>6.9 or 5<z<5.7 else mix(a,(255,255,255),.28) if (x-CX)+(y-CY)<-5 else mix(a,k,.25) if (x-CX)+(y-CY)>6 else a)+(255,))
    X=CX-(3*e-2)//2
    for i in range(e): d.line((X+3*i,CY-2,X+3*i,CY+2),fill=k+(255,))
    d.polygon([(50,6),(60,6),(60,15)],fill=(0,0,0,0));d.polygon([(50,6),(50,15),(59,15)],fill=A('8fb3e0'),outline=B[3])  # уголок
    for p in((4,6),(4,57),(59,57)): im.putpixel(p,(0,0,0,0))
    if e==4: d.rectangle((5,10,7,53),fill=A('d24a4a'));d.line((8,10,8,53),fill=A('8e2a2e'))   # одноразовый
    return im
if __name__=='__main__':
    kinds=[('receiver',receiver),('unfinished',blank),('assembled',lambda c,e:blank(c,e,'closed')),('blueprint',blueprint)]
    for e in COMBO:
        barrel(e).save(f'{D0}/gun_barrel_{e}.png');stock(e).save(f'{D0}/gun_stock_{e}.png')
        for c in COMBO[e]:
            for n,fn in kinds: fn(c,e).save(f'{D0}/{n}_{c}_{e}.png')
