import time,subprocess,os
def s(c):
    with open('/tmp/in','w') as f: f.write(c+'\n')
def shot(n): subprocess.run(['import','-window','root',f'/tmp/cl/{n}.png'],env=dict(os.environ,DISPLAY=':7'))
I='immersive_armors:';Z='zrikons_military_armor:';M='minecraft:'
im=lambda k:[I+k+'_'+p for p in('boots','leggings','chestplate','helmet')]
va=lambda k:[M+k+'_'+p for p in('boots','leggings','chestplate','helmet')]
F=[Z+'spec_ops_full_boots',Z+'spec_ops_full_leggings']
B=[Z+'military_armor_spec_ops_black_boots',Z+'military_armor_spec_ops_black_leggings']
W=[Z+'spec_ops_full_winter_boots',Z+'spec_ops_full_winter_leggings']
sp=im('steampunk');hv=im('heavy')
G={'a1':[('Э1 рядовой: кольчуга частично',[None,None,'minecraft:chainmail_chestplate',None]),('Э1 капитан: часть Steampunk',[None,None,sp[2],sp[3]]),('Э2 рядовой: железо',va('iron')),('Э2 капитан: Steampunk',sp),('Э3: Heavy',hv)],
'a2':[('Спецназ лёгкий',F+[Z+'spec_ops_light_chestplate',Z+'spec_ops_light_helmet']),('Спецназ средний',F+[Z+'spec_ops_middle_helmet_chestplate',Z+'spec_ops_middle_helmet_helmet']),('Спецназ полный',F+[Z+'spec_ops_full_chestplate',Z+'spec_ops_full_helmet']),('Чёрный лёгкий',B+[Z+'spec_ops_light_black_chestplate',Z+'spec_ops_light_black_helmet']),('Чёрный средний',B+[Z+'spec_ops_middle_helmet_black_chestplate',Z+'spec_ops_middle_helmet_black_helmet'])],
'a3':[('Чёрный полный',B+[Z+'military_armor_spec_ops_black_chestplate',Z+'military_armor_spec_ops_black_helmet']),('Зимний лёгкий',W+[Z+'spec_ops_light_winter_chestplate',Z+'spec_ops_light_winter_helmet']),('Зимний полный',W+[Z+'spec_ops_full_winter_chestplate',Z+'spec_ops_full_winter_helmet']),('Костюм пилота',[Z+'pilot_suite_'+p for p in('boots','leggings','chestplate','helmet')]),('Незерит (для сравнения)',va('netherite'))]}
nbt=lambda a:'ArmorItems:['+','.join('{id:"%s",count:1}'%x if x else '{}' for x in a)+']'
s('gamemode spectator Tester');s('time set 5000');s('gamerule doDaylightCycle false');s('gamerule doMobSpawning false');s('weather clear');s('gamerule sendCommandFeedback false');s('forceload add -16 -16 32 16');time.sleep(2)
s('fill -4 248 -6 18 248 6 minecraft:smooth_stone');s('fill -4 249 4 18 254 4 minecraft:gray_concrete');s('epoch set 3');s('tp Tester 6.5 249.9 -4.6 0 6');time.sleep(8)
def put(L,mob=None):
    s('kill @e[type=!player]');time.sleep(1)
    for i,(n,a) in enumerate(L):
        x=1.5+2.5*i
        if mob: s(f'summon {mob} {x} 249 1.5 {{NoAI:1b,Silent:1b,PersistenceRequired:1b,Rotation:[180f,0f],{nbt(a)}}}')
        else: s(f'summon armor_stand {x} 249 1.5 {{ShowArms:1b,NoBasePlate:1b,NoGravity:1b,Rotation:[180f,0f],Pose:{{LeftArm:[-12f,0f,-8f],RightArm:[-12f,0f,8f]}},{nbt(a)}}}')
        s(f'summon text_display {x} 251.35 1.5 {{billboard:"center",text:\'{{"text":"{n}"}}\',line_width:90,transformation:{{left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],translation:[0f,0f,0f],scale:[0.62f,0.62f,0.62f]}}}}')
    time.sleep(5)
s('tp Tester 6.5 249.6 -2.6 0 4');time.sleep(2)
full=G['a2'][2][1];blk=G['a3'][0][1]
def put2(L,rot):
    s('kill @e[type=!player]');time.sleep(1)
    for i,(mob,a) in enumerate(L): s(f'summon {mob} {1.5+2.5*i} 249 1.5 {{NoAI:1b,Silent:1b,PersistenceRequired:1b,Rotation:[{rot}f,0f],{nbt(a)}}}')
    time.sleep(5)
put2([('pillager',va('iron')),('pillager',hv),('pillager',sp),('pillager',full),('pillager',blk)],180);shot('b1')
put2([('vindicator',va('iron')),('vindicator',hv),('evoker',sp),('evoker',full),('vindicator',blk)],180);shot('b2')
for ep in(2,3,4):
    s('kill @e[type=!player]');s(f'epoch set {ep}');time.sleep(1)
    for k in range(5):
        lead=',PatrolLeader:1b' if k==2 else ''
        s(f'summon pillager {1.5+2.5*k} 249 1.5 {{NoAI:1b,Silent:1b,Rotation:[180f,0f]{lead}}}')
    time.sleep(4);shot(f'b{ep+1}')
s('kill @e[type=!player]');s('fill -4 249 -6 18 249 -6 glass');time.sleep(1)
for k in range(5): s(f'summon pillager {1.5+2.5*k} 249 3 {{Silent:1b}}')
s('summon villager 6.5 249 -5 {NoAI:1b,Invulnerable:1b,Silent:1b}')
time.sleep(1.3);shot('b6')
for q in range(4): time.sleep(.7);shot(f'w{q}')
