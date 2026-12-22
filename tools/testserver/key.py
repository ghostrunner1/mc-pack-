import sys,time
from Xlib import X,XK,display
from Xlib.ext import xtest
d=display.Display(':7')
def key(k,hold=.12):
    if k in('LMB','RMB'):
        b=1 if k=='LMB' else 3; xtest.fake_input(d,X.ButtonPress,b); d.sync(); time.sleep(hold); xtest.fake_input(d,X.ButtonRelease,b); d.sync(); return
    c=d.keysym_to_keycode(XK.string_to_keysym(k)); xtest.fake_input(d,X.KeyPress,c); d.sync(); time.sleep(hold); xtest.fake_input(d,X.KeyRelease,c); d.sync()
for a in sys.argv[1:]:
    k,_,h=a.partition(':'); key(k,float(h) if h else .12); time.sleep(.15)
