cd /tmp/srv; rm -f logs/latest.log logs/kubejs/*.log; rm -rf w2; printf 'online-mode=false\nlevel-name=w2\nlevel-seed=4242\nview-distance=4\nmax-tick-time=-1\n' > server.properties
S='create_pillagers_arise:createpillageroutpost minecraft:pillager_outpost'
(for i in $(seq 1 300); do sleep 1; grep -q 'Done (' logs/latest.log 2>/dev/null && break; done; sleep 2; echo ecotest; sleep 62
for s in $S; do echo "locate structure $s"; for i in $(seq 1 90); do sleep 1; grep -qE "nearest $s |Could not find.*$s" logs/latest.log && break; done
 xz=$(grep -E "nearest $s " logs/latest.log | tail -1 | grep -oE '\[-?[0-9]+, ~, -?[0-9]+\]' | tr -d '[],~'); set -- $xz; [ -z "$1" ] && continue
 echo "forceload add $(($1-80)) $(($2-80)) $(($1+80)) $(($2+80))"; sleep 25; echo "execute positioned $1 100 $2 run basetest"; sleep 4; done; echo stop; sleep 25) | timeout 580 ./run.sh nogui > out.txt 2>&1
grep -E '\[T\]|nearest|Could not find' logs/latest.log | cut -c30-1100; echo ---; grep -E 'ERROR|FATAL' logs/latest.log | cut -c1-260 | head; grep Loaded logs/kubejs/server.log | tail -1
