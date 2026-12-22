import sys,time
from Xlib import X,display
from Xlib.ext import xtest
d=display.Display(':7'); S=2; X0=800-232*S//2; Y0=450-212*S//2
def mv(x,y): xtest.fake_input(d,X.MotionNotify,x=int(X0+x*S),y=int(Y0+y*S)); d.sync(); time.sleep(.3)
def cl(b): xtest.fake_input(d,X.ButtonPress,b); d.sync(); time.sleep(.12); xtest.fake_input(d,X.ButtonRelease,b); d.sync(); time.sleep(.5)
a=sys.argv[1:]; i=0
while i<len(a):
    mv(float(a[i]),float(a[i+1])+.1)
    if a[i+2]!='0': cl(int(a[i+2]))
    i+=3
