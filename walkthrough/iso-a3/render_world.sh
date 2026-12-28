#!/usr/bin/env bash
# Renders the whole map: wide.png (48 px per unit) and hi.png (120 px per unit, the band along the route)
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p work/tiles; H=$PWD/work
python3 world.py $H/wide.png 48 16 -8 -24 72 21 4 >/dev/null 2>&1; echo wide
job(){ for i in $1; do python3 world.py $H/tiles/h$i.png 120 20 $((-8+i*10)).0 -11 $((-8+i*10+10)).5 10 2 >/dev/null 2>&1; echo tile $i; done; }
job "0 2 4 6" & a=$!; job "1 3 5 7" & b=$!; wait $a; wait $b
python3 - <<'P'
import cv2,numpy as np
T=[cv2.imread(f'work/tiles/h{i}.png').astype(np.float32) for i in range(8)];h=T[0].shape[0];o=np.zeros((h,9600+60,3),np.float32)
for i,t in enumerate(T):
    x=i*1200;w=t.shape[1]
    if i:u=np.linspace(0,1,60)[None,:,None];t[:,:60]=o[:,x:x+60]*(1-u)+t[:,:60]*u
    o[:,x:x+w]=t[:,:min(w,o.shape[1]-x)]
o=o[:,:9600].astype(np.uint8)
for i in range(8):cv2.imwrite(f'work/hi{i}.jpg',o[:,i*1200:(i+1)*1200+(1 if i<7 else 0)],[1,95])
cv2.imwrite('work/wide.jpg',cv2.imread('work/wide.png'),[1,95])
P
echo MAPDONE
