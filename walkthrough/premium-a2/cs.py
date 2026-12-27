import cv2,glob,numpy as np,sys
f=sorted(glob.glob('work/st/*.jpg'),key=lambda s:float(s.split('/')[-1][:-4]));I=[cv2.resize(cv2.imread(x),(960,540),interpolation=cv2.INTER_AREA) for x in f];I+=[I[0]*0]*(-len(I)%3);cv2.imwrite('work/c.jpg',np.vstack([np.hstack(I[i:i+3]) for i in range(0,len(I),3)]))
