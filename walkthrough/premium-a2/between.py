"""Fills in the frames between the rendered key views. Every pixel's exact position is known, so it is looked up in the two nearest views.
python3 between.py [workers] [frame ...]"""
import json,os,sys,cv2,numpy as np,OpenEXR,bisect
from multiprocessing import Pool
D=os.path.dirname(os.path.abspath(__file__));C=json.load(open(D+'/work/path.json'));KEY=json.load(open(D+'/work/keys.json'));W,H=1920,1080;F=35/36
cv2.setNumThreads(1)
def exr(p):
    with OpenEXR.File(p) as f:
        ch=f.channels();a=next(iter(ch.values())).pixels;return (a[...,0] if a.ndim==3 else a).astype(np.float32)
def look(K,X,Y,Z):   # colour of world points seen from view K, and whether they are visible there
    x,y,z,a=C[K];a=np.radians(a);dx,dy,dz=X-x,Y-y,Z-z;c,s=np.cos(a),np.sin(a);u=dx*c-dz*s;w=dx*s+dz*c;d=-w
    im=cv2.imread(f'{D}/work/key/g{K:04d}.png').astype(np.float32);h,wd=im.shape[:2];f=wd*F;ok=d>.2;q=np.where(ok,d,1);px=(u/q*f+wd/2-.5).astype(np.float32);py=(-dy/q*f+h/2-.5).astype(np.float32)
    zk=exr(f'{D}/work/z/g{K:04d}.exr');rm=lambda q:np.abs(cv2.remap(q,px,py,cv2.INTER_NEAREST,borderMode=cv2.BORDER_CONSTANT,borderValue=0)-d)<.02*d+.01;k3=np.ones((3,3),np.uint8)
    # edge pixels mix two surfaces, so they count for little
    m=ok&rm(zk);clean=m&rm(cv2.dilate(zk,k3))&rm(cv2.erode(zk,k3));vis=.04*m.astype(np.float32)+.96*clean.astype(np.float32);inside=ok&(px>-1)&(py>-1)&(px<wd)&(py<h);return cv2.remap(im,px,py,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),vis,inside.astype(np.float32)
def go(i):
    o=f'{D}/work/bg/g{i:04d}.jpg'
    if os.path.exists(o):return
    j=bisect.bisect_left(KEY,i)
    if KEY[j]==i:out=cv2.resize(cv2.imread(f'{D}/work/key/g{i:04d}.png'),(W,H),interpolation=cv2.INTER_CUBIC)
    else:
        A,B=KEY[j-1],KEY[j];x,y,z,a=C[i];a=np.radians(a);d=exr(f'{D}/work/zz/g{i:04d}.exr');f=W*F;gx,gy=np.meshgrid((np.arange(W,dtype=np.float32)+.5-W/2)/f,(H/2-.5-np.arange(H,dtype=np.float32))/f);u=gx*d;v=gy*d;w=-d;c,s=np.cos(a),np.sin(a)
        X,Y,Z=x+u*c+w*s,y+v,z-u*s+w*c;ca,va,ia=look(A,X,Y,Z);cb,vb,ib=look(B,X,Y,Z);t=(i-A)/(B-A);t=t*t*(3-2*t)
        wa=(1-t)*(va+.002*ia+1e-6);wb=t*(vb+.002*ib+1e-6);wa,wb=[cv2.GaussianBlur(q,(0,0),.8)[...,None] for q in(wa,wb)];out=np.clip((ca*wa+cb*wb)/(wa+wb)+.5,0,255).astype(np.uint8)
    cv2.imwrite(o,out,[1,95])
if __name__=='__main__':
    os.makedirs(D+'/work/bg',exist_ok=True);L=list(map(int,sys.argv[2:])) or range(102,1098)
    with Pool(int(sys.argv[1]) if len(sys.argv)>1 else 4) as p:p.map(go,L,chunksize=4)
    print(len(os.listdir(D+'/work/bg')),'frames')
