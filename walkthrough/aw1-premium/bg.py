"""The stage as the film sees it: smooth in-betweens, chapter changes, lens blur, glow and light level for every frame. python3 bg.py [workers] [frame ...]"""
import cv2,numpy as np,os,sys,math
from functools import lru_cache
from multiprocessing import Pool
D=os.path.dirname(os.path.abspath(__file__));W,H=1280,720;cv2.setNumThreads(1);SR=3
soft=lambda u:u*u*(3-2*u)
io=lambda u:4*u**3 if u<.5 else 1-(-2*u+2)**3/2
seg=lambda t,a,d,e=soft:e(min(1,max(0,(t-a)/d)))
def K(t,k):
    if t<=k[0][0]:return k[0][1]
    for a,b in zip(k,k[1:]):
        if t<b[0]:return a[1]+(b[1]-a[1])*soft((t-a[0])/(b[0]-a[0]))
    return k[-1][1]
SETS=[(0,3.3,.64),(1,7.75,.88),(4,17.7,.88),(5,29.1,.88)]   # emblem, start, speed
CUT=.85
UP=[(11.0,17.7),(21.0,29.1),(33.35,99)]   # while a screen is in front
def front(t):return max(seg(t,a,.9)*(1-seg(t,b,.55)) for a,b in UP)
@lru_cache(10)
def im(k,f):return (cv2.imread(f'{D}/work/st3/{k}_{f:03d}.png').astype(np.float32)/255)**2.2
@lru_cache(6)
def fl(k,f):
    a,b=[cv2.cvtColor(np.clip(im(k,x)**(1/2.2)*330,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY) for x in(f,f+SR)];d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);return d.calc(a,b,None),d.calc(b,a,None)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def look(j,t):
    k,s,v=SETS[j];x=(t-s)*30*v;hold=max(0,x-90);x=min(90,max(0,x));f=min(87,int(x//SR)*SR);u=(x-f)/SR
    if u<.01:o=im(k,f)
    elif u>.99:o=im(k,f+SR)
    else:
        a,b=fl(k,f);wp=lambda i,q,g:cv2.remap(i,X+q[...,0]*g,Y+q[...,1]*g,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);o=wp(im(k,f),a,-u)*(1-u)+wp(im(k,f+SR),b,-(1-u))*u
    z=1+.055*(1-math.exp(-hold/160));M=np.float32([[z,0,(1-z)*W*.62],[0,z,(1-z)*H*.55]]);return cv2.warpAffine(o,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
sh=lambda i,x:cv2.warpAffine(i,np.float32([[1,0,x],[0,1,0]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def frame(t):
    j=max(i for i,q in enumerate(SETS) if t>=q[1] or i==0);p=1 if j==0 else seg(t,SETS[j][1],CUT,io)
    if p>=1:return look(j,t)
    A,B=look(j-1,t),look(j,t);out=0;n=28
    for i in range(n):   # the camera travels to the next stage, with real motion blur
        q=seg(t+(i/n-.5)*.6/30,SETS[j][1],CUT,io);e=W*(1-q);m=np.clip((X[:1]-e)/200+.5,0,1)[...,None];m=m*m*(3-2*m);out=out+sh(A,-W*q)*(1-m)+sh(B,W*(1-q))*m
    return out/n
def disc(r):n=int(r)+1;y,x=np.mgrid[-n:n+1,-n:n+1];k=np.clip(r+.5-np.hypot(x,y),0,1);return (k/k.sum()).astype(np.float32)
def go(i):
    t=i/30;o=frame(t);L=front(t)
    if L>.03:o=cv2.filter2D((o*(1+2*L*np.clip(o.max(2,keepdims=True)-.3,0,1))).astype(np.float32),-1,disc(.5+11*L))
    s=cv2.resize(np.clip(o-.2,0,2).astype(np.float32),(320,180),interpolation=cv2.INTER_AREA);o=o+cv2.resize(cv2.GaussianBlur(s,(0,0),4)*.25+cv2.GaussianBlur(s,(0,0),18)*.4,(W,H),interpolation=cv2.INTER_CUBIC);o=o*(1-.42*L)
    o=np.where(o>.75,.75+.25*np.tanh((o-.75)/.25),o);cv2.imwrite(f'{D}/work/bg/{i:04d}.jpg',np.clip(np.clip(o,0,1)**(1/2.2)*255+np.random.default_rng(i).uniform(-1,1,(H,W,1))+.5,0,255).astype(np.uint8),[1,95])
if __name__=='__main__':
    os.makedirs(D+'/work/bg',exist_ok=True);F=list(map(int,sys.argv[2:])) or range(102,1248)
    with Pool(int(sys.argv[1]) if len(sys.argv)>1 else 4) as p:p.map(go,F,chunksize=9)
    print(len(os.listdir(D+'/work/bg')),'frames')
