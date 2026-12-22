"""Original synth score plus interface sounds, timed to scenes.js. Usage: python3 score.py out.wav"""
import sys, wave, numpy as np
SR=44100; D=102; N=SR*D; rng=np.random.default_rng(7)
L=np.zeros(N); R=np.zeros(N)
def add(x,t,g=1,pan=0):
    i=int(t*SR); 
    if i>=N: return
    x=x[:N-i]; L[i:i+len(x)]+=x*g*min(1,1-pan); R[i:i+len(x)]+=x*g*min(1,1+pan)
def tt(d): return np.arange(int(d*SR))/SR
def lp(x,fc):  # smooth low-pass in the frequency domain
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/fc)**4),len(x))
hz=lambda m:440*2**((m-69)/12)
BPM=120; B=60/BPM; BAR=4*B
CH=[[57,60,64,71],[53,57,60,67],[48,55,64,67],[55,59,62,69]]; ROOT=[33,29,36,31]
def level(t): # arrangement: 0 pads only, 1 pulse, 2 full
    return 0 if t<5 else 1 if t<16 else 2 if t<70 else 1 if t<72 else 2 if t<89 else 0 if t<91.2 else 1 if t<95 else 0
for b in range(int(D/BAR)):
    t0=b*BAR; c=CH[(b//2)%4]; t=tt(BAR+.9); env=np.minimum(1,t/.5)*np.minimum(1,np.maximum(0,(BAR+.9-t)/.9))
    if t0<99:
        for j,m in enumerate(c):
            f=hz(m); x=sum(np.sin(2*np.pi*f*d*t*h+j+h)/h**1.7 for d in(.997,1.003) for h in(1,2,3,4)); add(x*env,t0,.02,(-.4,.4,-.2,.2)[j])
    lv=level(t0)
    if lv and t0<95:
        for e in range(8): # bass
            s=tt(.24); f=hz(ROOT[(b//2)%4]+12); add((np.sin(2*np.pi*f*s)+.35*np.sin(4*np.pi*f*s))*np.exp(-s*9)*np.minimum(1,s/.004),t0+e*B/2,.13)
        for e in range(8): # soft pluck
            s=tt(.5); f=hz(c[(e*3)%4]+12*(1+(e%3==2))); add(np.sin(2*np.pi*f*s+1.2*np.exp(-s*20)*np.sin(4*np.pi*f*s))*np.exp(-s*9),t0+e*B/2,.035*lv,.5 if e%2 else -.5)
    if lv==2:
        for q in range(4):
            s=tt(.28); add(np.sin(2*np.pi*(46*s+7*(1-np.exp(-s*28))))*np.exp(-s*13),t0+q*B,.3)
            s=tt(.05); add(np.diff(rng.standard_normal(len(s)+1))*np.exp(-s*90),t0+(q+.5)*B,.022,.25)
def click(t,g=.3):
    s=tt(.05); add((np.sin(2*np.pi*1900*s)+.6*np.sin(2*np.pi*950*s))*np.exp(-s*130),t,g*.6)
def whoosh(t,d=.7,g=.16):
    n=int(d*SR); x=rng.standard_normal(n); k=np.linspace(0,1,n); lo,hi=lp(x,500),lp(x,3500)
    w=np.sin(np.pi*k)**2; add((lo*(1-w)*1.6+hi*w*.6)*w,t-d/2,g*2)
def drop(t):
    s=tt(.3); add(np.sin(2*np.pi*(95*s+5*(1-np.exp(-s*35))))*np.exp(-s*17),t,.36); click(t,.14)
def chime(t,ms,g=.09):
    for i,m in enumerate(ms):
        s=tt(1.8); add((np.sin(2*np.pi*hz(m)*s)+.25*np.sin(2*np.pi*hz(m)*3*s)*np.exp(-s*7))*np.exp(-s*3.2)*np.minimum(1,s/.003),t+i*.085,g,(-.3,.3)[i%2])
for t in(14.95,34.1,40.1,45.5,47.1,48.6,50.1,56.6,62.9,65.6,79.75): click(t)
for t in(21.9,25.5,28.9,52.1): click(t,.18)
for t in(23.3,26.9,30.5,53.6): drop(t)
for t in(5.2,7.1,9,12.8,17,20.3,25,33,38.6,43.3,61.8,70.1,71.6,72.4,85): whoosh(t)
for t in(4.8,15.7,45.75): whoosh(t,.4,.12)
whoosh(9.9,.9,.2); whoosh(90,1.5,.34); whoosh(92.3,.9,.18)
for a,b,n in((12.5,14.1,25),(35.2,37.3,29)):
    for t in np.linspace(a,b,n): click(t+rng.uniform(-.015,.015),.075)
chime(1.55,(69,76,81)); chime(67.25,(72,76,79,84),.12); chime(97.0,(69,76,81,88),.11)
for t in(1.4,96.85): drop(t)
s=tt(1.2); add(np.sin(2*np.pi*(40*s+9*(1-np.exp(-s*9))))*np.exp(-s*4),90.35,.5)
M=np.stack([L,R]); fade=np.minimum(1,np.minimum(np.arange(N)/SR/.1,(D-np.arange(N)/SR)/2.2)); M=np.tanh(M*fade*1.25)
M*=.8/np.abs(M).max()
with wave.open(sys.argv[1],'wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((M.T*32767).astype('<i2').tobytes())
