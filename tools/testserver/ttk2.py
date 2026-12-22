exec(open('/tmp/ttk.py').read())
import itertools
# наборы: A,T. капитан без шлема
def part(P,p):  # среднее число выстрелов по случайным частям
    out=[]
    for m in itertools.product([0,1],repeat=4):
        w=1
        for x in m: w*=p if x else 1-p
        out.append((w,sum(a for a,x in zip(P[0],m) if x),sum(P[1] for x in m if x)))
    return out
CH=([2,5,4,1],0);IR=([2,6,5,2],0);HV=([4,6,5,3],4);ZR=([3,8,6,2],0)
def full(P,cap=False): return [(1,sum(P[0][1 if cap else 0:]),P[1]*(3 if cap else 4))]
half=lambda a,b:[(w/2,x,y) for w,x,y in a]+[(w/2,x,y) for w,x,y in b]
mixH=[(w,sum(a for a,x in zip([4,6,5,3],m) if x),4*(m[0]+m[3])) for m in itertools.product([0,1],repeat=4) for w in [math.prod(.9 if x else .1 for x in m)]]
S={'Э1 рядовой':part(CH,.35),'Э1 капитан':[(1,8,0)],'Э2 рядовой':half(part(CH,.7),part(IR,.7)),'Э2 капитан':[(1,11,0)],'Э3 рядовой':half(part(IR,.9),mixH),'Э3 капитан':full(HV,True),'Э4 рядовой':full(ZR),'Э4 капитан':full(ZR,True)}
def avg(g,s,h): return sum(w*shots(g,a,t,h) for w,a,t in s)
for e in(1,2,3,4):
    print('=== Э',e)
    for who in('рядовой','капитан'):
        s=S[f'Э{e} {who}'];print(' ',who,'ср.броня %.1f/%.1f'%(sum(w*a for w,a,t in s),sum(w*t for w,a,t in s)))
        for gs,lab in((e,'своя'),(e-1,'пред')):
            cs=[]
            for c in('pistol','smg','shotgun','rifle','sniper','mg','launcher'):
                G=[g for g in D if D[g]['e']==gs and D[g]['c']==c]
                if G:
                    b=[avg(g,s,0) for g in G];h=[avg(g,s,1) for g in G];n=[shots(g,0,0) for g in G];tt=[(avg(g,s,0)-1)*60/D[g]['rpm'] for g in G]
                    cs.append(f"{c}: голый {st.mean(n):.1f} тело {st.mean(b):.1f}({min(b):.0f}-{max(b):.0f}) голова {st.mean(h):.1f} сек {st.median(tt):.2f}")
            print('   ',lab);[print('      ',x) for x in cs]
print('--- эталон: АК по всем')
for g in('m1911','glock_17','ak47','m4a1','scar_h','ai_awp','m107','pkm','aa12','deagle','m870','kar98'):
    if g in D: print(g,D[g]['n'],[f'{k}:{avg(g,s,0):.1f}/{avg(g,s,1):.1f}' for k,s in S.items()])
print('--- варианты статов Э4 рядовой/капитан')
V={'сейчас 19/0':(19,0),'лёгк 18/6':(18,6),'сред 20/10':(20,10),'полн 22/16':(22,16),'полн без шлема ~19/12':(19,12),'Heavy 18/16':(18,16),'незерит 20/12':(20,12)}
for g in D:
    if D[g]['e'] in(3,4) and g in('m4a1','hk416d','scar_h','ai_awp','m107','pkm','aa12','taurus500','hcar','minigun','fn_evolys','svd','p90'): print(g,[f'{k}:{shots(g,*v)}/{shots(g,*v,True)}' for k,v in V.items()])
