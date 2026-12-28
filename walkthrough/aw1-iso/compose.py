"""Blends the 8 moments of each camera-move frame, then lays the text layer over the no-text frames: work/f0 + work/ov = work/f1."""
import cv2,glob,os,sys,numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1)
def blend(f):
    q=sum((cv2.imread(f.replace('_0.jpg',f'_{j}.jpg')).astype(np.float32)/255)**2.2 for j in range(8))/8;cv2.imwrite(f"work/f0/{os.path.basename(f)[:4]}.jpg",(q**(1/2.2)*255+.5).astype(np.uint8),[1,96])
def lay(f):
    n=os.path.basename(f);o=f'work/f1/{n}';p=f'work/ov/{n[:4]}.png';s=p[:-4]+'s.png';q=p if os.path.exists(p) else s if os.path.exists(s) else None
    if os.path.lexists(o):os.remove(o)
    if not q:os.symlink('../f0/'+n,o);return
    b=cv2.imread(f).astype(np.float32);t=cv2.imread(q,-1).astype(np.float32);y=b.shape[0]-t.shape[0];a=t[...,3:]/255;b[y:]=b[y:]*(1-a)+t[...,:3]*a;cv2.imwrite(o,(b+.5).clip(0,255).astype(np.uint8),[1,96])
if __name__=='__main__':
    os.makedirs('work/f1',exist_ok=True)
    with Pool(3) as p:p.map(blend,sorted(glob.glob('work/f0/sub/*_0.jpg')),chunksize=2);p.map(lay,sorted(glob.glob('work/f0/[0-9]*.jpg')),chunksize=8)
    print(len(os.listdir('work/f1')),'frames')
