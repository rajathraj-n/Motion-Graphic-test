"""Contact sheet of the last screen of every step: python3 sheet.py out.jpg [from] [to]"""
import json,sys,cv2,numpy as np
T=json.load(open('work/timeline.json'));L=[]
for c in T['chapters']:
    for b in c['beats']:
        for i,s in enumerate(b['steps']):
            for e in s[::-1]:
                if e.get('id') or e.get('ids'):
                    p=e.get('id') or e['ids'][-1];L.append((p,b['cap'][1]+' '+str(i+1)));break
a,b=(int(x) for x in (sys.argv[2:4] or (0,999)));L=L[a:b];ims=[]
for p,t in L:
    m=cv2.resize(cv2.imread(f'work/plates/{p}.jpg'),(960,540),interpolation=cv2.INTER_AREA);cv2.putText(m,t,(10,530),0,.7,(0,0,255),2);ims.append(m)
while len(ims)%3:ims.append(ims[0]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(ims[i:i+3]) for i in range(0,len(ims),3)]));print(len(L))
