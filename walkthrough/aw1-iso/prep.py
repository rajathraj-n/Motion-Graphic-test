"""Finishes the rendered parts: soft glow on the platforms, a blurred copy for when a screen is in front."""
import cv2,numpy as np,os,sys
K,A,Z=('k4','a4',2) if sys.argv[1:]==['4K'] else ('k','a',1)
os.makedirs(f'work/{A}',exist_ok=True)
for n in('stage0','stage1'):
    o=(cv2.imread(f'work/{K}/{n}.png').astype(np.float32)/255)**2.2;h,w=o.shape[:2]
    g=np.clip((o[...,2]-o[...,0]*1.6-.1)*4,0,1);o[...,1]=o[...,1]*(1-g)+np.minimum(o[...,1],o[...,2]*.17+.02)*g;o[...,0]*=1-.75*g   # brand orange, not pink
    hot=np.clip(o[...,2:]-o[...,:1]*2-.12,0,1)*o   # only the orange light glows
    s=cv2.resize(hot,(w//4,h//4),interpolation=cv2.INTER_AREA);o=o+cv2.resize(cv2.GaussianBlur(s,(0,0),4*Z)*.45+cv2.GaussianBlur(s,(0,0),16*Z)*.75+cv2.GaussianBlur(s,(0,0),50*Z)*.7,(w,h),interpolation=cv2.INTER_CUBIC)
    o=np.where(o>.8,.8+.2*np.tanh((o-.8)/.2),o);f=lambda x:np.clip(np.clip(x,0,1)**(1/2.2)*255+np.random.default_rng(1).uniform(-1,1,(x.shape[0],x.shape[1],1)),0,255).astype(np.uint8)
    cv2.imwrite(f'work/{A}/{n}.jpg',f(o),[1,95]);b=cv2.GaussianBlur(cv2.resize(o,(w//2,h//2),interpolation=cv2.INTER_AREA),(0,0),5*Z);cv2.imwrite(f'work/{A}/{n}b.jpg',f(b),[1,95])
cv2.imwrite(f'work/{A}/floor.png',cv2.imread(f'work/{K}/floor.png'));print('ready')
