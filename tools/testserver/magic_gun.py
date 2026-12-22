import time,re,sys
L='/tmp/srv/logs/latest.log'
def c(s):
    with open('/tmp/in','w') as f: f.write(s+'\n')
def tail(pos):
    with open(L,errors='replace') as f: f.seek(pos); return f.read()
def size():
    import os; return os.path.getsize(L)
P='irons_spellbooks:'
AIM='execute as Tester at @s anchored eyes run tp @s ~ ~ ~ facing entity @e[tag=T,limit=1,sort=nearest] feet'
AIM='execute as Tester at @s anchored eyes positioned as @e[tag=T,limit=1,sort=nearest] run tp Tester 0.5 -60 0.5 facing ~ ~1.1 ~'
def fight(ep,robe,book,opener,filler,cap=False,n=4):
    c('kill @e[type=!player]');c(f'epoch set {ep}');time.sleep(.3)
    for p,q in(('head','helmet'),('chest','chestplate'),('legs','leggings'),('feet','boots')): c(f'item replace entity Tester armor.{p} with {P}{robe}_{q}')
    c(f'curios replace spellbook 0 Tester with {P}{book}_spell_book');time.sleep(.5)
    for i in range(n):
        ld=',PatrolLeader:1b' if cap else ''
        c(f'summon pillager {(-2.5+2*i) if n>1 else 0.5} -60 12.5 {{NoAI:1b,Silent:1b,Tags:[T],Rotation:[180f,0f]{ld}}}')
    time.sleep(1.5); pos=size(); t0=time.time(); cast=[]; k=0
    ready={s:0 for s,*_ in opener+filler}
    while time.time()-t0<30:
        dead=len(re.findall(r'\[D\].*\[T\] hp=0\.0',tail(pos)))
        if dead>=n: break
        now=time.time()
        for s,l,cd,ct in opener+filler:
            if ready[s]<=now:
                c(AIM); time.sleep(.06); c(f'cast Tester {P}{s} {l}'); cast.append(f'{s}{l}'); ready[s]=time.time()+cd+ct; time.sleep(ct+.45); break
        else: time.sleep(.05)
    time.sleep(.2); d=re.findall(r'\[D\] (\S+) orig=([\d.]+) dealt=([\d.]+).*hp=([\d.]+) armor=(\d+)',tail(pos))
    print(f'Э{ep} n={n} cap={cap} время={time.time()-t0-.2:.1f}с убито={len([1 for x in d if float(x[3])==0])} кастов={len(cast)}: {" ".join(cast)}'); 
    for x in d[:6]: print('     ',x[0][:32],x[1][:5],'->',x[2][:5],'hp',x[3][:4],'A',x[4])

def gun(ep,g,rpm,cap=False,n=4):
    c('kill @e[type=!player]');c(f'epoch set {ep}');time.sleep(.5)
    c('summon husk 0.5 -60 0.5 {NoAI:1b,Silent:1b,Tags:[S],Invulnerable:1b}')
    for i in range(n):
        ld=',PatrolLeader:1b' if cap else ''
        c(f'summon pillager {(-2.5+2*i) if n>1 else 0.5} -60 12.5 {{NoAI:1b,Silent:1b,Tags:[T,T{i}],Rotation:[180f,0f]{ld}}}')
    time.sleep(.6); c(f'arm {g}'); time.sleep(.4); c('tdraw @e[tag=S,limit=1]'); time.sleep(1.8); t0=time.time(); sh=0
    for i in range(n):
        time.sleep(.45); pos=size()
        for k in range(40):
            c(f'tfire @e[tag=S,limit=1] @e[tag=T{i},limit=1]'); sh+=1; time.sleep(max(60/rpm,.055))
            if re.search(r'\[D\] tacz.*hp=0\.0',tail(pos)): break
    print(f'Э{ep} {g} n={n} cap={cap} время={time.time()-t0:.1f}с нажатий={sh}')
c('gamemode spectator Tester'); c('tp Tester 0 -50 -10'); c('reload'); time.sleep(12)
import statistics
for ep,g,r in((1,'glock_17',400),(2,'ak47',600),(3,'m249',750),(3,'p90',850),(4,'pkm',650)):
    gun(ep,g,r); gun(ep,g,r); gun(ep,g,r,cap=True,n=1)
