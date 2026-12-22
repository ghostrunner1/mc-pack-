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
    c('mstat');time.sleep(.3);m=re.findall(r'mana=(\S+)',tail(pos))[-1:];print(f'Э{ep} мана={m} n={n} cap={cap} время={time.time()-t0-.2:.1f}с убито={len([1 for x in d if float(x[3])==0])} кастов={len(cast)}: {" ".join(cast)}'); 
    for x in d[:0]: print('     ',x[0][:32],x[1][:5],'->',x[2][:5],'hp',x[3][:4],'A',x[4])
c('gamemode creative Tester');time.sleep(1)
fb,mm=lambda l:('firebolt',l,1,0),lambda l:('magic_missile',l,1,0)
c('reload');time.sleep(12)
R={1:('wandering_magician','iron',[],[fb(2),mm(4)]),2:('pumpkin','gold',[('fire_arrow',5,8,1)],[fb(4),mm(8)]),3:('pyromancer','diamond',[('fire_arrow',5,8,1),('lightning_lance',3,8,2)],[fb(4),mm(8)]),4:('pyromancer','netherite',[('chain_lightning',7,10,0),('fire_arrow',6,8,1),('fireball',4,20,2)],[fb(5),mm(9)])}
for e in(1,2,3,4):
    for q in range(3): fight(e,*R[e])
    for q in range(2): fight(e,*R[e],cap=True,n=1)
fight(3,'electromancer','diamond',[('lightning_lance',3,8,2)],[fb(4),mm(8)])
fight(2,'pumpkin','gold',[],[mm(8)])
