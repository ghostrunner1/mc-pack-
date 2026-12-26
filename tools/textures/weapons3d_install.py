"""Модели из weapons3d_bake.py -> ресурсы игры. python3 weapons3d_install.py <папка с out> <папка assets/mcpack>"""
import glob,json,math,os,re,sys
from PIL import Image,ImageFilter,ImageEnhance
src,R=sys.argv[1],sys.argv[2].rstrip('/')+'/'
for d in('models/item/weapons3d','textures/item/weapons3d'): os.makedirs(R+d,exist_ok=True)
# класс: размер, точка хвата (вдоль ствола от центра, по высоте), размер от первого лица
K={'pistol':(.62,.27,-.12,.55),'smg':(1.0,.1,-.12,.8),'shotgun':(1.3,.17,-.05,.95),'rifle':(1.3,.17,-.1,.95),'sniper':(1.5,.17,-.05,1.05),'mg':(1.45,.17,-.08,1.0),'launcher':(1.25,.13,-.1,.9),
   'barrel':(.85,.1,0,.6),'stock':(.7,0,0,.55),'part':(.6,0,0,.5)}
MTL='newmtl gun\nKd 1 1 1\nmap_Kd #gun\n'
open(R+'models/item/weapons3d/gun.mtl','w').write(MTL)
def num(v,n): 
    s=f'{v:.{n}f}'.rstrip('0').rstrip('.'); return '0' if s in('-0','') else s
def obj(p,o):
    V={'v':[],'vt':[],'vn':[]}; F=[]; ix={'v':{}, 'vt':{}, 'vn':{}}; mp={'v':[],'vt':[],'vn':[]}
    for l in open(p):
        t=l.split()
        if not t: continue
        if t[0] in V:
            q=' '.join(num(float(x)+(.5 if t[0]=='v' else 0),{'v':4,'vt':4,'vn':2}[t[0]]) for x in t[1:])
            if q not in ix[t[0]]: ix[t[0]][q]=len(V[t[0]])+1; V[t[0]].append(q)
            mp[t[0]].append(ix[t[0]][q])
        elif t[0]=='f': F.append('f '+' '.join('/'.join(str(mp[k][int(i)-1]) for k,i in zip(('v','vt','vn'),c.split('/'))) for c in t[1:]))
    open(o,'w').write('\n'.join(['mtllib mcpack:models/item/weapons3d/gun.mtl']+[f'{k} {q}' for k in('v','vt','vn') for q in V[k]]+['usemtl gun']+F)+'\n'); return len(F)
n=0
for p in sorted(glob.glob(src+'/*.obj')):
    name=os.path.basename(p)[:-4]; kind,cls,_=re.match(r'(\w+?)_(\w+)_(\d)',name).groups(); gun=kind in('assembled','unfinished')
    s,gx,gy,fp=K[cls if gun else cls.split('_')[0] if kind=='gun' else 'part']; RES=512 if gun else 256
    obj(p,R+f'models/item/weapons3d/{name}.obj')
    im=Image.open(p[:-4]+'.png').convert('RGB').point(lambda v:min(255,int(255*(v/255)**0.78*1.08))).resize((RES,RES),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,90,2))
    ImageEnhance.Contrast(im).enhance(1.05).quantize(256).save(R+f'textures/item/weapons3d/{name}.png',optimize=True)
    a=math.radians(80); u=16*s; third={"rotation":[80,-90,0],"translation":[0,round(-(gy*math.cos(a)-gx*math.sin(a))*u,2),round(-(gy*math.sin(a)+gx*math.cos(a))*u,2)],"scale":[s]*3}
    first={"rotation":[0,-95,0],"translation":[.5,round(2.6-gy*16*fp,2),round(-.4-gx*16*fp,2)],"scale":[fp]*3}
    fx=min(1.25,.9*s+.15) if gun else .85; gr=round(.35+.35*s,2)
    disp={"thirdperson_righthand":third,"thirdperson_lefthand":third,"firstperson_righthand":first,"firstperson_lefthand":first,"ground":{"translation":[0,2,0],"scale":[gr]*3},"fixed":{"rotation":[0,180,0],"scale":[round(fx,2)]*3},"head":{"translation":[0,14,0]}}
    tx=f"mcpack:item/weapons3d/{name}"
    json.dump({"gui_light":"front","loader":"neoforge:separate_transforms","textures":{"particle":tx},"base":{"loader":"neoforge:obj","model":f"mcpack:models/item/weapons3d/{name}.obj","flip_v":True,"automatic_culling":False,"shade_quads":True,"emissive_ambient":False,"textures":{"gun":tx,"particle":tx},"display":disp},
      "perspectives":{"gui":{"parent":"minecraft:item/generated","textures":{"layer0":f"mcpack:item/weapons/{name}"}}}},open(R+f'models/item/{name}.json','w'),separators=(',',':')); n+=1
print(n)
