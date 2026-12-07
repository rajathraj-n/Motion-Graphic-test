"""Digital, crisp cursor-move SFX synced to cursor_track.txt.
Layers: speed-driven micro-tick trail, stepped (sample&hold) square-ish glide tone,
crisp two-tone blip at each stop. Stereo pan follows cursor x."""
import numpy as np, wave, sys
SR=48000; DUR=3.5667; N=int(SR*DUR)
track=sys.argv[1] if len(sys.argv)>1 else 'cursor_track.txt'
out=sys.argv[2] if len(sys.argv)>2 else 'cursor_move_sfx_digital.wav'
rows=[l.split() for l in open(track)]
t=np.array([int(r[0])/30 for r in rows])
vis=np.array([r[2]!='0' for r in rows])
x=np.array([int(r[3])*4 if v else np.nan for r,v in zip(rows,vis)],float)
y=np.array([int(r[4])*4 if v else np.nan for r,v in zip(rows,vis)],float)
sp=np.zeros_like(t)
for i in range(1,len(t)):
    if vis[i] and vis[i-1]: sp[i]=np.hypot(x[i]-x[i-1],y[i]-y[i-1])*30
sp[1]=sp[2]; sp=np.where(sp<60,0,sp)
ts=np.arange(N)/SR
spd=np.interp(ts,t,sp); nrm=spd/sp.max()
# tight gate envelope (fast, so it feels crisp not airy)
env=np.zeros(N);e=0;au=1-np.exp(-1/(0.004*SR));ad=1-np.exp(-1/(0.025*SR))
for i in range(N):
    e+=(nrm[i]-e)*(au if nrm[i]>e else ad); env[i]=e
pan=np.clip(np.interp(ts,t,np.nan_to_num(x,nan=1200))/1920,0.08,0.92)
rng=np.random.default_rng(3)

# 1) micro-tick trail: rate ~ speed (like the cursor crossing a pixel grid)
trail=np.zeros(N); phase=0.0; k=np.arange(int(0.004*SR))
for i in range(0,N,16):
    if env[i]<0.02: continue
    phase+=(25+70*env[i])*16/SR          # ticks per second 25..95
    if phase>=1:
        phase-=1
        f=3200+2400*env[i]+rng.uniform(-150,150)
        blip=np.sin(2*np.pi*f*k/SR)*np.exp(-k/(0.0007*SR))
        s=i; n=min(len(k),N-s); trail[s:s+n]+=blip[:n]*env[i]*(0.7+0.3*rng.random())

# 2) stepped digital glide: pitch quantised in 12ms steps, pulse wave, bit-crushed
step=int(0.012*SR)
fq=np.repeat(np.array([700+1300*env[j] for j in range(0,N,step)]),step)[:N]
ph=np.cumsum(fq/SR)%1
pulse=np.where(ph<0.3,1.0,-1.0)
pulse=np.diff(np.concatenate([[0],pulse]))*0.15+pulse*0.0  # keep only edges -> bright, thin
# smooth edges a touch & crush to 6-bit for digital grit
pulse=np.convolve(pulse,np.ones(6)/6,'same')
pulse=np.round(pulse*32)/32
glide=pulse*env**1.2

# 3) crisp stop blip
stopblip=np.zeros(N)
stops=[i for i in range(2,len(t)) if sp[i]==0 and sp[i-1]>0 and vis[i]]
for i in stops:
    s=int(t[i]*SR)-int(0.015*SR)
    for off,f,a in ((0,2600,1.0),(0.028,3900,0.75)):
        kk=np.arange(int(0.03*SR))
        b=np.sin(2*np.pi*f*kk/SR)*np.exp(-kk/(0.004*SR))*a
        b[:24]*=np.linspace(0,1,24)
        ss=s+int(off*SR); stopblip[ss:ss+len(kk)]+=b[:max(0,N-ss)]
print('stops at',[round(float(t[i]),2) for i in stops])

mono=trail*0.55+glide*1.0+stopblip*0.45
# high-pass ~250Hz (one-pole) to keep it clean / no mud
hp=np.empty(N);a=np.exp(-2*np.pi*250/SR);px=py=0.0
for i in range(N): py=a*(py+mono[i]-px); px=mono[i]; hp[i]=py
L=hp*np.sqrt(1-pan); R=hp*np.sqrt(pan)
st=np.stack([L,R],1); st=st/np.abs(st).max()*10**(-1/20)
with wave.open(out,'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((st*32767).astype('<i2').tobytes())
