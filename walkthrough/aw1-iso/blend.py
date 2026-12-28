import cv2,glob,sys,numpy as np
for tx in sys.argv[1:]:
    for f in sorted(glob.glob(f'work/f{tx}/sub/*_0.jpg')):
        q=[(cv2.imread(f.replace('_0.jpg',f'_{j}.jpg')).astype(np.float32)/255)**2.2 for j in range(8)];cv2.imwrite(f"work/f{tx}/{f.split('/')[-1][:4]}.jpg",((sum(q)/8)**(1/2.2)*255+.5).astype(np.uint8),[1,96])
