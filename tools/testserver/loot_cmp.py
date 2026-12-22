import json,re,collections
src=open('/home/claude/repo/kubejs/server_scripts/loot.js').read()
junk=set('minecraft:'+x for x in re.findall(r"'([a-z_]+)'",src.split('const LOOT_JUNK = [')[1].split(']')[0]))
gate={int(k):re.findall(r"'([^']+)'",v) for k,v in re.findall(r"^  (\d): \[([^\]]*)\]",src.split('LOOT_GATE = {')[1].split('\n}')[0],re.M)}
def load(f): return [json.loads(l) for l in open(f)]
A={r['id']:r for r in load('/tmp/L0.jsonl')}; B=load('/tmp/L1.jsonl')
def st(r): 
    n=r['n']; j=sum(v[0] for k,v in r['items'].items() if k in junk)/n; return r['stacks']/n,j
a=[st(r) for i,r in A.items() if r['stacks']]; print('до: стопок %.2f мусора %.2f'%(sum(x for x,_ in a)/len(a),sum(y for _,y in a)/len(a)))
for e in range(5):
    b=[r for r in B if r['ep']==e and A[r['id']]['stacks']]; s=[st(r) for r in b]
    bad=[(r['id'],k) for r in b for k in r['items'] for g in range(e+1,5) if k in gate[g]]
    print(e,'стопок %.2f мусора %.2f'%(sum(x for x,_ in s)/len(s),sum(y for _,y in s)/len(s)),'вехи раньше времени:',bad[:3],'пустые:',[r['id'] for r in b if r['stacks']==0][:4])
am=collections.Counter(k for r in B for k in r['items'] if k.startswith('ammo')); print(am)
for i in ['minecraft:chests/simple_dungeon','create_ltab:normal/legend_loot','graveyard:chests/bone_loot']:
    for r in [A[i]]+[x for x in B if x['id']==i and x['ep'] in(0,2,4)]:
        print(i,r.get('ep','ДО'),', '.join(f"{k.split(':')[-1]} {v[0]/r['n']*100:.0f}%" for k,v in sorted(r['items'].items(),key=lambda x:-x[1][0])[:14]))
