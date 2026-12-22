from PIL import Image
import random,math
N=32
def h(s): return tuple(int(s[i:i+2],16) for i in(0,2,4))
FO,FO2,FC=h('9c6847'),h('70452f'),h('56262a')
ED=[h('ffe98c'),h('f9d678'),h('f2c468')]; ES=[h('dfb060'),h('cc9c57'),h('c08e52')]
PL=[h('b98852'),h('c79855'),h('d2a55b'),h('dcb263'),h('e8bf69'),h('f1ca70')]
DK=[h('2b1c0e'),h('3a2411'),h('4a2f17')]
def frame(seed):
    r=random.Random(seed); im=Image.new('RGB',(N,N))
    for y in range(N):
        for x in range(N):
            e=min(x,y,N-1-x,N-1-y); lit=(x+y)<N-1
            if e<2:
                c=FO if lit else FO2
                if e==1: c=tuple(int(v*(1.08 if lit else .9)) for v in c)
                if (x<2 or x>=N-2) and (y<2 or y>=N-2): c=FC
            elif e<4: 
                k=0 if e==2 else 1
                c=ED[min(2,k+(r.random()<.3))] if lit else ES[min(2,k+(r.random()<.3))]
            elif e==4: c=PL[0] if lit else PL[1]
            else:
                w=math.sin((x+y)*.42+1.2)*1.2+math.sin((x+y)*.17+seed)*.9
                v=2.6+w+r.choice([-.5,0,0,.5])
                c=PL[max(0,min(5,round(v)))]
            im.putpixel((x,y),c)
    for x,y in((6,6),(24,6),(6,24),(24,24)):   # заклёпки
        im.putpixel((x,y),ED[0]);im.putpixel((x+1,y),PL[3]);im.putpixel((x,y+1),PL[3]);im.putpixel((x+1,y+1),FO2)
    return im
def rect(im,x0,y0,x1,y1,c):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1): im.putpixel((x,y),c)
side=frame(1)
cx,cy=15.5,13.5
for y in range(N):
    for x in range(N):
        d=math.hypot(x-cx,y-cy); lit=(x-cx)+(y-cy)<0
        if d<=8.6: side.putpixel((x,y),FO2 if lit else ED[1])
        if d<=7.6: side.putpixel((x,y),DK[0] if lit else DK[1])
        if d<=6.1: side.putpixel((x,y),h('a86a1c'))
        if d<=5.2: side.putpixel((x,y),h('fff0a0') if lit and d>4.1 else h('d99a2b') if d>4.1 else h('f2bf45'))
for y,row in enumerate(["..##..",".####.","##..##","##..##",".####.","..##.."]):   # шестерня-монета
    for x,ch in enumerate(row):
        if ch=='#': side.putpixel((13+x,11+y),h('b3741f'))
for x,y in((13,11),(18,11),(13,16),(18,16)): side.putpixel((x,y),h('ffdc74'))
rect(side,9,24,22,27,FO2);rect(side,10,25,21,26,DK[0]);rect(side,10,27,21,27,ED[1]);rect(side,9,23,22,23,ED[0])  # лоток
top=frame(2)
rect(top,8,8,23,23,FO2);rect(top,9,9,23,23,ED[1]);rect(top,9,9,22,22,DK[0])
for y in range(10,22):
    for x in range(9,23):
        if (y-10)%4<2: top.putpixel((x,y),PL[4] if (y-10)%4==0 else PL[0])
bottom=frame(3)
for n,i in(('side',side),('top',top),('bottom',bottom)): i.save('buyer_'+n+'.png')
W=Image.new('RGB',(1180,620),(58,62,70))
def para(im,f,M,pos):
    q=im.point(lambda v:int(v*f)).resize((256,256),0);a,b,c,d=M;det=a*d-b*c
    A=(d/det,-c/det,(-d*pos[0]+c*pos[1])/det,-b/det,a/det,(b*pos[0]-a*pos[1])/det)
    W.paste(q.transform(W.size,Image.AFFINE,A,0),(0,0),Image.new('L',(256,256),255).transform(W.size,Image.AFFINE,A,0))
u=.866;X,Y=310,310
para(top,1,(u,.5,-u,.5),(X,Y-256));para(side,.8,(u,.5,0,1),(X-256*u,Y-128));para(side,.62,(u,-.5,0,1),(X,Y))
W.paste(side.resize((256,256),0),(600,180));W.paste(top.resize((256,256),0),(890,180));W.save('preview2.png')
