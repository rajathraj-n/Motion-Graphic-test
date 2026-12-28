"""The hall as the film sees it: exact in-between views, motion blur, lens blur, glow and light level for every frame.
python3 between.py [workers] [frame ...]      writes work/bg/NNNN.jpg and work/ph.json"""
import cv2,numpy as np,json,os,sys,math,OpenEXR
from functools import lru_cache
from multiprocessing import Pool
D=os.path.dirname(os.path.abspath(__file__));KN,ZN,GAP,W,H=36,144,3.4,1280,720;f=W*25/36;sa,ca=math.sin(math.radians(.9)),math.cos(math.radians(.9));cv2.setNumThreads(1)
io=lambda u:8*u**4 if u<.5 else 1-(-2*u+2)**4/2
lin=lambda u:u
soft=lambda u:u*u*(3-2*u)
out3=lambda u:1-(1-u)**3
def K(t,k):
    if t<=k[0][0]:return k[0][1]
    for a,b in zip(k,k[1:]):
        if t<b[0]:return a[1]+(b[1]-a[1])*(b[2] if len(b)>2 else io)((t-a[0])/(b[0]-a[0]))
    return k[-1][1]
PH=lambda t:K(t,[[3.2,0],[7.4,1.3,out3],[9.3,2.05],[18.2,2.8,lin],[20.9,4.8],[28.4,5.4,lin],[30.0,5.9],[33.6,6.25,lin],[35.2,6.0,soft],[36.8,5.94,lin]])
def ph(t):   # joins between moves are smoothed
    s=n=0
    for i in range(-6,7):w=math.exp(-i*i/12);s+=w*PH(t+i/30);n+=w
    return s/n
LENS=lambda t:K(t,[[7.8,0],[9.0,1,soft],[18.1,1],[18.8,0,soft],[20.5,0],[21.4,1,soft],[33.8,1],[35.3,.35,soft]])
LUM=lambda t:K(t,[[4.0,1.06],[4.7,.70,soft],[7.4,.70],[8.0,1.1,soft],[9.2,.52,soft],[18.0,.50],[18.6,1.12,soft],[19.2,.78,soft],[20.2,.78],[20.7,1.12,soft],[21.7,.50,soft],[28.4,.50],[29.2,.72,soft],[30.2,.50,soft],[33.8,.50],[35.2,.60,soft]])
@lru_cache(12)
def key(i):return (cv2.imread(f'{D}/work/key/s{i:03d}.png').astype(np.float32)/255)**2.2
def rz(p):
    with OpenEXR.File(p) as q:a=next(iter(q.channels().values())).pixels;return (a[...,0] if a.ndim==3 else a).astype(np.float32).copy()
@lru_cache(12)
def dep(i):return rz(f'{D}/work/z/s{i:03d}.exr')
@lru_cache(12)
def kd(i):z=dep(i*4);k=np.ones((3,3),np.uint8);return z,cv2.dilate(z,k),cv2.erode(z,k)
GX,GY=np.meshgrid((np.arange(W,dtype=np.float32)+.5-W/2)/f,(H/2-.5-np.arange(H,dtype=np.float32))/f)
FAR=32.6
def proj(Z,d):   # where a point seen now sits after the camera moves d forward
    far=Z>FAR;z2=np.maximum(Z-d*ca,.05);x=GX*Z/z2;y=(GY*Z+d*sa)/z2;return np.where(far,GX,x)*f+W/2-.5,H/2-.5-np.where(far,GY,y)*f,np.where(far,Z,z2)
def view(p):
    p=p%1;q=p*ZN;i=round(q);d=(q-i)*GAP/ZN;Zn=dep(i%ZN);Z=Zn.copy()
    for _ in range(2):   # depth at this exact position, from the nearest depth view
        px,py,_z=proj(Z,-d);Z=cv2.remap(Zn,px.astype(np.float32),py.astype(np.float32),cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE);Z=np.where(Z>FAR,Z,np.maximum(Z-d*ca,.05)).astype(np.float32)
    q=p*KN;a=int(q);u=q-a;A=[]
    for k,wt in((a,1-u),(a+1,u)):
        px,py,z2=proj(Z,(k-q)*GAP/KN);px,py=px.astype(np.float32),py.astype(np.float32);zz=kd(k%KN);ok=[np.abs(cv2.remap(z,px,py,cv2.INTER_NEAREST,borderMode=cv2.BORDER_CONSTANT,borderValue=0)-z2)<.025*z2+.02 for z in zz];v=.04*ok[0]+.96*(ok[0]&ok[1]&ok[2]);ins=(px>-1)&(py>-1)&(px<W)&(py<H)
        A.append((cv2.remap(key(k%KN),px,py,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),cv2.GaussianBlur((soft(wt)*(v+.002*ins+1e-6)).astype(np.float32),(0,0),.8)[...,None]))
    return np.maximum((A[0][0]*A[0][1]+A[1][0]*A[1][1])/(A[0][1]+A[1][1]),0)
def disc(r):n=int(r)+1;y,x=np.mgrid[-n:n+1,-n:n+1];k=np.clip(r+.5-np.hypot(x,y),0,1);return (k/k.sum()).astype(np.float32)
def go(i):
    t=i/30;a,b=ph(t),ph(t+.5/30);n=int(np.clip(math.ceil(abs(b-a)*GAP*W*.035),1,9));im=sum(view(a+(b-a)*(j+.5)/n) for j in range(n))/n
    L=LENS(t)
    if L>0:e=im*(1+2.5*L*np.clip(im.max(2,keepdims=True)-.35,0,1));im=cv2.filter2D(e.astype(np.float32),-1,disc(.5+9.5*L) if L>.03 else np.ones((1,1),np.float32))   # bright spots open into soft discs
    s=cv2.resize(np.clip(im-.16,0,2).astype(np.float32),(320,180),interpolation=cv2.INTER_AREA);g=cv2.GaussianBlur(s,(0,0),4)*.35+cv2.GaussianBlur(s,(0,0),16)*.35;im=(im+cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC))*LUM(t)
    im=np.where(im>.7,.7+.3*np.tanh((im-.7)/.3),im);o=np.clip(im,0,1)**(1/2.2)*255+np.random.default_rng(i).uniform(-.9,.9,(H,W,1));cv2.imwrite(f'{D}/work/bg/{i:04d}.jpg',np.clip(o+.5,0,255).astype(np.uint8),[1,95])
if __name__=='__main__':
    os.makedirs(D+'/work/bg',exist_ok=True);json.dump([round(ph(i/30),5) for i in range(1200)],open(D+'/work/ph.json','w'));F=list(map(int,sys.argv[2:])) or range(102,1098)
    with Pool(int(sys.argv[1]) if len(sys.argv)>1 else 4) as p:p.map(go,F,chunksize=6)
    print(len(os.listdir(D+'/work/bg')),'frames')
