cd /tmp/srv; rm -f logs/latest.log logs/kubejs/*.log
H='NoAI:1b,Silent:1b,PersistenceRequired:1b'
tgt(){ echo "summon husk 0.5 -60 $1 {$H,Tags:[$2],Rotation:[180f,0f],Health:500f,ArmorItems:$3,attributes:[{id:\"minecraft:generic.max_health\",base:500},{id:\"minecraft:generic.armor\",base:0},{id:\"minecraft:generic.knockback_resistance\",base:1}]}"; }
N='[{},{},{},{}]'; Z=zrikons_military_armor:
I='[{id:"iron_boots",count:1},{id:"iron_leggings",count:1},{id:"iron_chestplate",count:1},{id:"iron_helmet",count:1}]'
S="[{id:\"${Z}spec_ops_full_boots\",count:1},{id:\"${Z}spec_ops_full_leggings\",count:1},{id:\"${Z}spec_ops_full_chestplate\",count:1},{id:\"${Z}spec_ops_full_helmet\",count:1}]"
gun(){ echo "summon husk 0.5 -60 0.5 {$H,Tags:[S],Rotation:[0f,0f],ArmorItems:$N}"; }
(for i in $(seq 1 200); do sleep 1; grep -aq 'Done (' logs/latest.log 2>/dev/null && break; done; sleep 2
echo 'forceload add -16 -16 16 48'; echo 'gamerule doMobSpawning false'; echo 'gamerule mobGriefing false'; echo reload; sleep 9
for g in ak47 m870 ai_awp glock_17; do for sh in 0 1 5 10; do
echo 'kill @e[type=!player]'; sleep 0.5; gun; tgt 10.5 T "$N"; sleep 0.5
echo "arm $g"; sleep 0.3; echo 'tdraw @e[tag=S,limit=1]'; sleep 1.8; [ $sh != 0 ] && echo "cast @e[tag=T,limit=1] irons_spellbooks:shield $sh"; sleep 0.5; echo "rep ${g}_sh${sh}_0"
for n in 1 2 3 4; do echo 'tfire @e[tag=S,limit=1] @e[tag=T,limit=1]'; sleep 0.5; echo "rep ${g}_sh${sh}_$n"; echo 'tbolt @e[tag=S,limit=1]'; [ $g = ai_awp -o $g = m870 ] && sleep 1.6; done; done; done
for ar in none iron spec; do case $ar in none) A="$N";; iron) A="$I";; spec) A="$S";; esac
for sp in firebolt:1 firebolt:5 firebolt:10 magic_missile:5 icicle:5 ball_lightning:5 lightning_lance:5 ray_of_frost:3 chain_lightning:5 fireball:3 fire_arrow:5 sunbeam:5 ice_block:3 scorch:5; do
echo 'kill @e[type=!player]'; sleep 0.3; echo "summon husk 0.5 -60 0.5 {$H,Tags:[M],Rotation:[0f,0f]}"; tgt 8.5 T "$A"; sleep 0.4; echo "say SP $ar $sp"; echo "cast @e[tag=M,limit=1] irons_spellbooks:${sp%:*} ${sp#*:}"; sleep 2.6; done; done
echo stop; sleep 12) | timeout 560 ./run.sh nogui > out.txt 2>&1
