import zipfile,glob,io,json,collections,pickle
R=[];T=collections.defaultdict(set);items=set();skip=0
def scan(z,src):
    global skip
    for n in z.namelist():
        if n.endswith('.jar'):
            try: scan(zipfile.ZipFile(io.BytesIO(z.read(n))),src)
            except Exception: pass
        p=n.split('/')
        if n.endswith('.json') and len(p)>3 and p[0]=='data':
            if p[2]=='recipe':
                try: R.append((src,p[1]+':'+'/'.join(p[3:])[:-5],json.loads(z.read(n))))
                except Exception: skip+=1
            elif p[2:4]==['tags','item']:
                try:
                    for v in json.loads(z.read(n)).get('values',[]): T[p[1]+':'+'/'.join(p[4:])[:-5]].add(v if isinstance(v,str) else v['id'])
                except Exception: skip+=1
        if len(p)>4 and p[0]=='assets' and p[2]=='models' and p[3]=='item': items.add(p[1]+':'+'/'.join(p[4:])[:-5])
import subprocess
for j in glob.glob('/tmp/all/*.jar'):
    try: scan(zipfile.ZipFile(j),j.split('/')[-1])
    except Exception as e: print('ERR',j,e)
for j in glob.glob('/tmp/srv/libraries/net/minecraft/server/*/server-*-srg.jar')+glob.glob('/tmp/srv/libraries/net/minecraft/server/*/server-*-extra.jar')+glob.glob('/tmp/srv/libraries/net/neoforged/neoforge/*/*universal.jar'): scan(zipfile.ZipFile(j),'vanilla')
print(len(R),'recipes',len(T),'tags','skipped',skip,collections.Counter(s for s,_,_ in R)['vanilla'])
pickle.dump((R,dict(T),items),open('/tmp/rec.pkl','wb'))
