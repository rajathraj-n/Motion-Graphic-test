"""Turns the rendered loop into 288 smooth frames (optical flow in-betweens), sharp and out of focus. python3 bg.py"""
import cv2,numpy as np,glob,os,sys
from multiprocessing import Pool
H=os.path.dirname(os.path.abspath(__file__));F=sorted(glob.glob(H+'/work/loop/s*.png'));ids=[int(f[-7:-4]) for f in F];ids=[i for i in ids if i%2==0];os.makedirs(H+'/work/bg',exist_ok=True);T=288;K=T//72
rd=lambda i:cv2.imread(H+'/work/loop/s%03d.png'%i)
def warp(im,fl,s):
    h,w=im.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);return cv2.remap(im,x+fl[...,0]*s,y+fl[...,1]*s,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def go(k):
    cv2.setNumThreads(1);a,b=ids[k],ids[(k+1)%len(ids)];A,B=rd(a),rd(b);n=((b-a)%72 or 72)*K;d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);ga,gb=[cv2.cvtColor(cv2.convertScaleAbs(x,alpha=1.6),cv2.COLOR_BGR2GRAY) for x in(A,B)];f,g=d.calc(ga,gb,None),d.calc(gb,ga,None)
    for j in range(n):
        u=j/n;m=A if j==0 else cv2.addWeighted(warp(A,f,-u),1-u,warp(B,g,-(1-u)),u,0);m=cv2.resize(m,(1920,1080),interpolation=cv2.INTER_CUBIC);i=(a*K+j)%T;cv2.imwrite(f'{H}/work/bg/s{i:03d}.jpg',m,[1,93])
        q=cv2.GaussianBlur(cv2.resize(m,(640,360),interpolation=cv2.INTER_AREA),(0,0),8);cv2.imwrite(f'{H}/work/bg/b{i:03d}.jpg',q,[1,96])
if __name__=='__main__':
    with Pool(int(sys.argv[1]) if len(sys.argv)>1 else 4) as p:p.map(go,range(len(ids)))
    print(len(ids),'key frames ->',len(glob.glob(H+'/work/bg/s*.jpg')))
