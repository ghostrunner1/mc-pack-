s(){ echo "$1" > /tmp/in; }; export DISPLAY=:7; cd /tmp/cl
s 'kill @e[type=item]'; s 'kill @e[type=item_frame]'; s 'tp Tester 6.5 252.0 -3.6 0 14'; sleep 3; s ecotest; sleep 3
for i in $(seq 10 27); do sleep 0.45; import -window root n$i.png; done
sleep 4; s 'tp Tester 16.5 250.3 -2.6 0 35'; sleep 3; import -window root gun.png
s 'kill @e[type=item_frame]'; s 'tp Tester 2 250.6 -23.6 0 4'; sleep 2; s ecotest; sleep 2.6
for i in $(seq 1 9); do sleep 0.8; import -window root c$i.png; done
s 'tp Tester 19.4 250.1 0.4 -90 0'; sleep 4; import -window root wall.png
s 'tp Tester 20.2 248.6 6 -90 12'; sleep 3; import -window root buyer.png
