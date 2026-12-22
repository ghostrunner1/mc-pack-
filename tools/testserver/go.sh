pkill -f 'neoforge/21.1.266/unix_args' ; pkill Xvfb; rm -f /tmp/in; mkfifo /tmp/in
cd /tmp/srv; rm -rf w3 logs/latest.log; echo -Xmx2200M > user_jvm_args.txt; printf 'online-mode=false\nlevel-name=w3\nlevel-type=minecraft\\:flat\nview-distance=5\nmax-tick-time=-1\nspawn-protection=0\ngamemode=spectator\n' > server.properties
(exec 3<>/tmp/in; ./run.sh nogui <&3 > out.txt 2>&1) &
for i in $(seq 1 120); do sleep 1; grep -q 'Done (' logs/latest.log 2>/dev/null && break; done; echo server up
(Xvfb :7 -screen 0 1600x900x24 +extension GLX >/dev/null 2>&1) &
sleep 1; cd /tmp/cl; export DISPLAY=:7 LIBGL_ALWAYS_SOFTWARE=1 GALLIUM_DRIVER=llvmpipe
(portablemc --main-dir /tmp/cl/main start --mc-dir /tmp/cl/work --resolution 1600x900 --join-server 127.0.0.1 --jvm $(which java) --jvm-arg=-Xmx3G -u Tester neoforge::21.1.266 > /tmp/cl/out.txt 2>&1) &
