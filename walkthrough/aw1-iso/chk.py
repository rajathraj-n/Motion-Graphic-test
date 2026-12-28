import cv2,numpy as np,sys
tx=sys.argv[1];p=None;d=[]
for i in range(102,1698):
    g=cv2.resize(cv2.imread(f'work/f{tx}/{i:04d}.jpg',cv2.IMREAD_REDUCED_COLOR_8),(320,180),interpolation=cv2.INTER_AREA).astype(float)
    if p is not None:d.append(np.abs(g-p).mean())
    p=g
d=np.array(d);print('jumps',tx,[(i+103,round(float(d[i]),1),round(float(np.median(d[max(0,i-3):i+4])),1)) for i in range(2,len(d)-2) if d[i]>1.2 and d[i]>1.7*np.median(d[max(0,i-3):i+4])])
