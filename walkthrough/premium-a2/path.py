"""Camera path through the gallery, shared by the 3D render and the screen layer: [x,y,z,yaw] for each of the 1200 frames."""
import json,numpy as np
from scipy.ndimage import gaussian_filter1d
io=lambda u:np.where(u<.5,4*u**3,1-(-2*u+2)**3/2);lin=lambda u:u
K=[(3.2,(0,.25,9.4,0),lin),(7.3,(0,.25,8.3,0),lin),(9.1,(8.5,0,7.3,-6),io),(13.1,(9.0,0,6.85,0),lin),(15.35,(9.3,0,6.8,3),lin),(16.9,(17.5,0,6.7,-5),io),(18.15,(17.9,0,6.45,-2),lin),(19.35,(27,.2,7.7,0),io),(20.2,(27,.2,7.45,0),lin),(21.8,(35.6,0,6.8,-5),io),(25.4,(35.95,0,6.25,0),lin),(28.3,(36.2,0,6.15,3),lin),(29.7,(44.8,0,6.2,-5),io),(30.2,(45,0,6.2,-3),lin),(31.2,(48.9,0,6.2,-3),io),(31.45,(49,0,6.2,-2),lin),(32.35,(52.9,0,6.2,0),io),(32.6,(53,0,6.2,0),lin),(33.4,(57.2,0,6.2,3),io),(33.65,(57.3,0,6.2,3),lin),(35.2,(51.3,1.1,17.6,0),io),(40,(51.3,1.1,16.6,0),lin)]
T=np.arange(1200)/30;P=np.zeros((1200,4))
for i,t in enumerate(T):
    j=next((k for k in range(1,len(K)) if t<K[k][0]),len(K)-1);a,b=K[j-1],K[j];u=float(np.clip((t-a[0])/(b[0]-a[0]),0,1));P[i]=np.array(a[1])+(np.array(b[1])-np.array(a[1]))*b[2](np.float64(u))
P=gaussian_filter1d(P,4,axis=0,mode='nearest')
json.dump(P.round(5).tolist(),open('work/path.json','w'))
# frames to render: whenever something at slab distance has moved about 42 px (1280 wide); the rest are in-betweens
R=[102];f=1280*35/36
for i in range(103,1098):
    a,b=P[R[-1]],P[i];d=max(3.5,b[2]);m=np.hypot(b[0]-a[0],b[1]-a[1])*f/d+abs(b[2]-a[2])/d*640+abs(b[3]-a[3])*np.pi/180*f
    if m>42 or i==1097:R.append(i)
json.dump(R,open('work/keys.json','w'));print(len(R),'frames to render')
