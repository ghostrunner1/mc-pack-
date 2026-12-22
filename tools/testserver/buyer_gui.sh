(setsid bash /tmp/go.sh > /tmp/go.out 2>&1 < /dev/null &) ; L=/tmp/srv/logs/latest.log; sleep 12; for i in $(seq 1 130); do sleep 3; grep -aqE 'Tester joined|Failed to start' $L 2>/dev/null && break; done; sleep 15
grep -aE "Tester joined|Failed to start" $L | cut -c1-120; grep -aE "ERROR" /tmp/srv/logs/kubejs/startup.log /tmp/cl/work/logs/kubejs/startup.log /tmp/srv/logs/kubejs/server.log | cut -c1-300 | head -8
c(){ echo "$1" > /tmp/in; sleep 0.3; }
c 'gamemode survival Tester'; c 'time set day'; c 'gamerule doMobSpawning false'; c 'clear Tester'; c 'tp Tester 0.5 -60 0.5 0 20'; c 'setblock 0 -59 2 mcpack:buyer'
c 'give Tester minecraft:iron_ingot 100'; c 'give Tester minecraft:coal 200'; c 'give Tester create:brass_ingot 20'; c 'give Tester minecraft:bread 10'; c 'give Tester minecraft:gold_ingot 64'
c 'item replace entity Tester hotbar.8 with air'; sleep 1; python3 /tmp/key.py 9; sleep .5; python3 /tmp/key.py RMB; sleep 2; import -display :7 -window root /tmp/g1.png
grep -aiE "exception|error" $L /tmp/cl/work/logs/latest.log | grep -aviE "promos|OpenAL|VersionCheck|ScheduledForRemoval|tfmg|sound" | tail -8 | cut -c1-300
