import numpy as np, wave, sys
SR=48000; DUR=3.5667; N=int(SR*DUR)
rows=[l.split() for l in open(sys.argv[1])]
t=[];x=[];y=[];vis=[]
for r in rows:
    t.append(int(r[0])/30)
    if r[2]=='0': x.append(np.nan);y.append(np.nan);vis.append(0)
    else: x.append(int(r[3])*4);y.append(int(r[4])*4);vis.append(1)
t=np.array(t);x=np.array(x,float);y=np.array(y,float)
# speed px/s (full-res), zero when hidden
sp=np.zeros_like(t)
for i in range(1,len(t)):
    if vis[i] and vis[i-1]: sp[i]=np.hypot(x[i]-x[i-1],y[i]-y[i-1])*30
sp[1]=sp[2]  # entry frame
sp=np.where(sp<60,0,sp)   # sub-pixel jitter = still
ts=np.arange(N)/SR
spd=np.interp(ts,t,sp)
# smooth (attack ~25ms / release ~70ms one-pole)
env=np.zeros(N);a_up=1-np.exp(-1/(0.025*SR));a_dn=1-np.exp(-1/(0.07*SR));e=0
for i in range(N):
    e+=(spd[i]-e)*(a_up if spd[i]>e else a_dn); env[i]=e
xs=np.interp(ts,t,np.nan_to_num(x,nan=1200))
pan=np.clip(xs/1920,0.05,0.95)
rng=np.random.default_rng(7)
def svf_bp(sig,fc,q):
    # Chamberlin state-variable bandpass with per-sample cutoff
    lp=bp=0.0;out=np.empty_like(sig);f=2*np.sin(np.pi*np.minimum(fc,SR/6)/SR);d=1/q
    for i in range(len(sig)):
        hp=sig[i]-lp-d*bp; bp+=f[i]*hp; lp+=f[i]*bp; out[i]=bp
    return out
nrm=env/env.max()
# main airy swish: noise bandpassed, centre rises with speed
fc=900+2600*nrm
air=svf_bp(rng.standard_normal(N),fc,1.4)
# soft low "body" layer
body=svf_bp(rng.standard_normal(N),250+350*nrm,2.5)
# faint high texture (fabric/mouse-pad feel)
tex=svf_bp(rng.standard_normal(N),6000+1500*nrm,3)*(rng.random(N)<0.02)*4
swish=(air*1.0+body*0.6+tex*0.25)*nrm**1.3
# settle ticks where cursor comes to rest
tick=np.zeros(N)
stops=[i for i in range(2,len(t)) if sp[i]==0 and sp[i-1]>0 and vis[i]]
for i in stops:
    s=int(t[i]*SR)-int(0.012*SR); k=np.arange(int(0.05*SR))
    click=np.sin(2*np.pi*1900*k/SR)*np.exp(-k/(0.006*SR))+0.5*np.sin(2*np.pi*620*k/SR)*np.exp(-k/(0.015*SR))
    click[:96]+=rng.standard_normal(96)*np.linspace(1,0,96)*0.6
    tick[s:s+len(k)]+=click[:N-s]*0.35
print('stops at',[round(t[i],2) for i in stops])
mono=swish/np.abs(swish).max()*0.8+tick
L=mono*np.sqrt(1-pan); R=mono*np.sqrt(pan)
st=np.stack([L,R],1); st=st/np.abs(st).max()*10**(-1/20)
st[:int(.005*SR)]*=np.linspace(0,1,int(.005*SR))[:,None]
with wave.open(sys.argv[2],'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((st*32767).astype('<i2').tobytes())
