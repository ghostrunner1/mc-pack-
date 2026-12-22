import pickle
R,T,items=pickle.load(open('/tmp/rec.pkl','rb'))
def tag(t,seen=()):
    o=set()
    for v in T.get(t,()):
        if v.startswith('#'):
            if v not in seen: o|=tag(v[1:],seen+(v,))
        else: o.add(v)
    return o
def ing(i):
    if isinstance(i,list): return set().union(*[ing(x) for x in i]) if i else set()
    if isinstance(i,str): return tag(i[1:]) if i[0]=='#' else {i}
    if not isinstance(i,dict): return set()
    if 'tag' in i: return tag(i['tag'])
    if 'item' in i: return {i['item']}
    o=set()
    for k in('ingredient','base','children','ingredients','id'):
        if k in i: o|=ing(i[k])
    return o
ings=['create:brass_ingot','minecraft:iron_ingot','tfmg:steel_ingot','minecraft:copper_ingot','tfmg:aluminum_ingot','tfmg:cast_iron_ingot','create:zinc_ingot','tfmg:lead_ingot','tfmg:nickel_ingot','tfmg:constantan_ingot','tfmg:lithium_ingot','tfmg:heavy_plate','tfmg:rebar','tfmg:steel_mechanism','tfmg:plastic_sheet','tfmg:steel_sheet']
print('exist',[(i,i in items) for i in ings])
print('tfmg items',sorted(x for x in items if x.startswith('tfmg:') and any(w in x for w in('ingot','sheet','plate','mechanism','screw','nugget','barrel','rod','plastic','circuit'))))
print('== saw-type recipes on ingots')
for s,n,r in R:
    t=str(r.get('type',''))
    if t in('create:cutting','minecraft:stonecutting') or 'cutting' in t or 'saw' in t:
        I=ing(r.get('ingredients') or r.get('ingredient') or [])
        for i in ings:
            if i in I: print(i,t,n,str(r.get('results') or r.get('result'))[:110])
pl=tag('minecraft:planks');print('planks',len(pl))
print('== deploying on planks / on our held')
for s,n,r in R:
    t=str(r.get('type',''))
    if t in('create:deploying','create:item_application'):
        L=r.get('ingredients',[])
        if len(L)>1 and ing(L[0])&pl: print(t,n,str(L[1])[:80],str(r.get('results'))[:80])
print('== sequenced based on planks/ingots/sheets')
for s,n,r in R:
    if r.get('type')=='create:sequenced_assembly':
        I=ing(r['ingredient'])
        if I&(pl|set(ings)|{'create:brass_sheet','create:iron_sheet','create:copper_sheet'}): print(n,str(r['ingredient'])[:70],'first:',r['sequence'][0]['type'],str(r['sequence'][0].get('ingredients'))[-70:])
