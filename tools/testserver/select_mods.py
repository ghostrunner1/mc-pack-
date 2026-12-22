import zipfile,glob,tomllib,io,sys,shutil,os
def info(z,out,deps,top=True):
    try: t=tomllib.loads(z.read('META-INF/neoforge.mods.toml').decode('utf8','ignore'))
    except Exception: t={}
    for m in t.get('mods',[]): out.add(m['modId'])
    if top and isinstance(t.get('dependencies',{}),dict):
        for l in t.get('dependencies',{}).values():
            for x in l:
                if x.get('type','required')=='required': deps.add(x['modId'])
    for n in z.namelist():
        if n.startswith('META-INF/jarjar/') and n.endswith('.jar'):
            try: info(zipfile.ZipFile(io.BytesIO(z.read(n))),out,set(),False)
            except Exception: pass
mods={}
for j in glob.glob('/tmp/all/*.jar')+glob.glob('/tmp/magic/cloth*.jar'):
    o,d=set(),set(); info(zipfile.ZipFile(j),o,d); mods[j]=(o,d)
prov={m:j for j,(o,_) in mods.items() for m in o}
dst=sys.argv[1]; keys=[k.lower() for k in sys.argv[2:]]
want=[j for j in mods if any(k in os.path.basename(j).lower() for k in keys)]; sel=set()
while want:
    j=want.pop()
    if j in sel: continue
    sel.add(j)
    for m in mods[j][1]:
        if m in('neoforge','minecraft','forge','java'): continue
        if m in prov: want.append(prov[m])
        else: print('нет',m,'для',os.path.basename(j))
for j in sel: shutil.copy(j,dst)
print(len(sel),sorted(os.path.basename(x)[:28] for x in sel))
