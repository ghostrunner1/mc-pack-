exec(open('/tmp/chk.py').read().split("ings=[")[0])
import collections
pl=tag('minecraft:planks')
sh=lambda a:{a}
print('== deploying/item_application: чужие рецепты на наши основы')
base={'E1 brass_ingot':'create:brass_ingot','E2 iron_ingot':'minecraft:iron_ingot','E3 steel_ingot':'tfmg:steel_ingot','E4 heavy_plate':'tfmg:heavy_plate','plastic':'tfmg:plastic_sheet','planks':'minecraft:oak_planks'}
for s,n,r in R:
    t=str(r.get('type',''))
    if t in('create:deploying','create:item_application'):
        L=r.get('ingredients',[])
        for k,b in base.items():
            if len(L)>1 and b in ing(L[0]): print(k,t,n,'held:',str(L[1])[:70],'->',str(r.get('results'))[:70])
    if t=='create:sequenced_assembly':
        for k,b in base.items():
            if b in ing(r['ingredient']): print('SEQ',k,n,'first:',r['sequence'][0]['type'],str(r['sequence'][0].get('ingredients'))[-60:])
print('drill recipes held:',[n for s,n,r in R if r.get('type')=='create:deploying' and 'create:mechanical_drill' in ing(r['ingredients'][1])])
MAT={1:('create:copper_sheet','create:brass_sheet'),2:('create:iron_sheet','create:brass_sheet'),3:('tfmg:heavy_plate','create:brass_sheet'),4:('tfmg:heavy_plate','tfmg:plastic_sheet')}
SHP={'pistol':["MM"," S"],'smg':["MMS"," S "],'shotgun':["MMMS"],'rifle':["MMMS"," S  "],'sniper':["MMMMS"],'mg':["MMMMS"," S S "],'launcher':["MMMM","S  S"]}
COMBO={1:['pistol','shotgun','sniper'],2:['pistol','smg','shotgun','rifle','sniper'],3:['pistol','smg','rifle','sniper','mg','launcher'],4:['pistol','shotgun','rifle','sniper','mg','launcher']}
def norm(p):
    w=max(map(len,p));p=[x.ljust(w) for x in p]
    while p and not p[0].strip(): p=p[1:]
    while p and not p[-1].strip(): p=p[:-1]
    while p and all(x[0]==' ' for x in p): p=[x[1:] for x in p]
    while p and all(x[-1]==' ' for x in p): p=[x[:-1] for x in p]
    return p
S=[];L=[]
for s,n,r in R:
    if 'pattern' in r and 'key' in r:
        try: S.append((n,r['type'],norm(r['pattern']),{k:ing(v) for k,v in r['key'].items()}))
        except Exception as e: print('skip',n,e)
    elif str(r.get('type','')).endswith('shapeless'): L.append((n,[ing(i) for i in r.get('ingredients',[])]))
print(len(S),'shaped',len(L),'shapeless')
hit=0
for e,cs in COMBO.items():
    M,B=MAT[e]
    for c in cs:
        g=[[{'M':M,'S':B,' ':None}[x] for x in row] for row in norm(SHP[c])]
        for n,t,p,k in S:
            if len(p)!=len(g) or len(p[0])!=len(g[0]): continue
            for q in(p,[x[::-1] for x in p]):
                if all((q[y][x]==' ' and g[y][x] is None) or (q[y][x]!=' ' and g[y][x] and g[y][x] in k.get(q[y][x],())) for y in range(len(g)) for x in range(len(g[0]))): print('CLASH',e,c,n,t);hit+=1;break
        it=sorted(x for row in g for x in row if x)
        for n,I in L:
            if len(I)==len(it) and all(any(x in i for x in it) for i in I) and all(any(x in i for i in I) for x in set(it)): print('SHAPELESS',e,c,n);hit+=1
print('clashes',hit)
for a in COMBO:
  for b in COMBO[a]:
    for c in COMBO[a]:
      if b<c and (norm(SHP[b])==norm(SHP[c]) or [x[::-1] for x in norm(SHP[b])]==norm(SHP[c])): print('self',a,b,c)
for s,n,r in R:
    if any(x in str(r.get('results',r.get('result',''))) for x in ("'tfmg:heavy_plate'","'tfmg:steel_mechanism'","'tfmg:plastic_sheet'","'tfmg:rubber_sheet'","'tfmg:steel_nugget'","'tfmg:screw'")): print('SRC',n,r.get('type'))
