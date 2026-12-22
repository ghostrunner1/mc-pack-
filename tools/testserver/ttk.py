import zipfile,json,re,math,statistics as st
z=zipfile.ZipFile('/tmp/srv/mods/tacz.jar');P='assets/tacz/custom/tacz_default_gun/data/tacz/data/guns/'
def load(n):
    s=z.read(n).decode('utf-8-sig');o='';i=0;q=False
    while i<len(s):
        c=s[i]
        if q:
            o+=c
            if c=='\\': o+=s[i+1];i+=1
            elif c=='"': q=False
        elif c=='"': q=True;o+=c
        elif s[i:i+2]=='//':
            while i<len(s) and s[i]!='\n': i+=1
            continue
        elif s[i:i+2]=='/*': i=s.index('*/',i)+2;continue
        else: o+=c
        i+=1
    return json.loads(re.sub(r',(\s*[}\]])',r'\1',o))
W=open('/home/claude/mc-pack-/kubejs/startup_scripts/weapons_items.js').read()
guns=re.findall(r"\[(\d), '(\w+)', '(\w+)', '([^']+)', '(\w+)'\]",W);assert len(guns)==70
NL=set(z.namelist());D={}
for e,c,g,n,m in guns:
    f=P+g+'_data.json'
    if f not in NL: print('no data',g,[x for x in NL if g in x and x.endswith('data.json')]);continue
    j=load(f);b=j['bullet'];x=b.get('extra_damage') or {}
    adj=x.get('damage_adjust') or [];d=adj[0]['damage'] if adj else b['damage']
    ex=b.get('explosion') or {}
    D[g]=dict(e=int(e),c=c,n=n,d=d,far=[a['damage'] for a in adj],ai=x.get('armor_ignore',0),hs=x.get('head_shot_multiplier',1),k=b.get('bullet_amount',1),rpm=j['rpm'],mag=j.get('ammo_amount',0),ex=ex.get('damage',0) if ex.get('explode') else 0)
def hit(g,A,T,head):
    G=D[g];d=G['d']/G['k']*(G['hs'] if head else 1);a=d*(1-G['ai']);r=max(A*.2,min(20,A-a/(2+T/4)));return (a*(1-r/25)+d*G['ai'])*G['k']+0
def shots(g,A,T,head=False,hp=24): return math.ceil(hp/hit(g,A,T,head)-1e-6)
