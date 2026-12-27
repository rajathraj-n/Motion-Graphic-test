import json,cv2,numpy as np
R=json.load(open('work/ui/rects.json'));out=[]
for n in ['d40','att','qd5','mq','mqa','order','sub','inv']:
    im=cv2.imread(f'work/ui/{n}.jpg');im=cv2.resize(im,(1440,810),interpolation=cv2.INTER_AREA)
    for k,r in R[n].items():
        x,y,w,h=map(int,r);cv2.rectangle(im,(x,y),(x+w,y+h),(255,0,255),2);cv2.putText(im,k,(x+4,y+16),0,.6,(255,0,0),2)
    out.append(im)
cv2.imwrite('work/c.jpg',np.vstack([np.hstack(out[i:i+2]) for i in range(0,8,2)]))
