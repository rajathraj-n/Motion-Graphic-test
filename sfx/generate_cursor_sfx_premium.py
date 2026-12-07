"""Premium / polished cursor-move SFX for product demo videos.
Silky filtered glide + soft tuned glass tone under each move, tuned glass 'tap'
at every stop (rising E-major notes), stereo room reverb, gentle mastering.
Synced to cursor_track.txt (cursor positions from the reference video)."""
import numpy as np, wave, sys
SR=48000; DUR=3.5667; N=int(SR*DUR)
track=sys.argv[1] if len(sys.argv)>1 else 'cursor_track.txt'
out=sys.argv[2] if len(sys.argv)>2 else 'cursor_move_sfx_premium.wav'
rows=[l.split() for l in open(track)]
t=np.array([int(r[0])/30 for r in rows]); vis=np.array([r[2]!='0' for r in rows])
x=np.array([int(r[3])*4 if v else np.nan for r,v in zip(rows,vis)],float)
y=np.array([int(r[4])*4 if v else np.nan for r,v in zip(rows,vis)],float)
sp=np.zeros_like(t)
for i in range(1,len(t)):
    if vis[i] and vis[i-1]: sp[i]=np.hypot(x[i]-x[i-1],y[i]-y[i-1])*30
sp[1]=sp[2]; sp=np.where(sp<60,0,sp)
ts=np.arange(N)/SR; nrm=np.interp(ts,t,sp)/sp.max()
rng=np.random.default_rng(11)

def follow(sig,att,rel):
    o=np.empty_like(sig);e=0;au=1-np.exp(-1/(att*SR));ad=1-np.exp(-1/(rel*SR))
    for i in range(len(sig)):
        e+=(sig[i]-e)*(au if sig[i]>e else ad);o[i]=e
    return o
def svf(sig,fc,q,mode='bp'):
    lp=bp=0.0;o=np.empty_like(sig);fc=np.broadcast_to(fc,sig.shape)
    f=2*np.sin(np.pi*np.minimum(fc,SR/6)/SR);d=1/q
    for i in range(len(sig)):
        hp=sig[i]-lp-d*bp;bp+=f[i]*hp;lp+=f[i]*bp
        o[i]=bp if mode=='bp' else (lp if mode=='lp' else hp)
    return o
env=follow(nrm,0.05,0.08)          # smooth, unhurried envelope = premium feel
env=env/env.max()
pan=np.clip(np.interp(ts,t,np.nan_to_num(x,nan=1200))/1920,0.15,0.85)

# segments (start/end of each move) for per-move tuning
moving=nrm>0; edges=np.flatnonzero(np.diff(moving.astype(int)))
starts=[e+1 for e in edges if not moving[e]]; ends=[e for e in edges if moving[e]]
if moving[0]: starts=[0]+starts
if moving[-1]: ends=ends+[N-1]

# 1) silky glide: soft noise, gentle band, slight upward sweep through each move
sweep=np.zeros(N)
for s,e in zip(starts,ends):
    n=e-s; sweep[s:e]=np.linspace(0,1,n)
    tail=min(int(0.15*SR),N-e); sweep[e:e+tail]=1
fc=1400+900*sweep+600*env
silk=svf(rng.standard_normal(N),fc,0.9)
silk=svf(silk,7000,0.7,'lp')*env**2.5

# 2) soft glass tone under each move (sine + octave, slight rise in pitch)
notes=[329.63*2,415.30*2,493.88*2,659.25*2]   # E5 G#5 B5 E6
tone=np.zeros(N)
for m,(s,e) in enumerate(zip(starts,ends)):
    e2=min(N,e+int(0.2*SR)); n=e2-s; tt=np.arange(n)/SR
    f0=notes[m%len(notes)]*2**((-1+np.minimum(tt/((e-s)/SR),1))/12)  # rises 1 semitone into note
    ph=2*np.pi*np.cumsum(f0)/SR
    tone[s:e2]+=(np.sin(ph)+0.25*np.sin(2*ph)+0.08*np.sin(3*ph))
tone*=env**2

# 3) tuned glass tap at each stop
def tap(f,dur=0.9):
    k=np.arange(int(dur*SR))/SR
    parts=[(1,1.0,0.45),(2.0,0.35,0.25),(2.76,0.22,0.12),(5.40,0.10,0.05),(8.93,0.05,0.03)]
    s=sum(a*np.sin(2*np.pi*f*r*k)*np.exp(-k/d) for r,a,d in parts)
    click=rng.standard_normal(len(k))*np.exp(-k/0.0015)
    click=svf(click,3500,1.2)*0.5
    s=s+click; s[:48]*=np.linspace(0,1,48)
    return s
taps=np.zeros(N)
stops=[i for i in range(2,len(t)) if sp[i]==0 and sp[i-1]>0 and vis[i]]
for j,i in enumerate(stops):
    s=int(t[i]*SR)-int(0.02*SR); b=tap(notes[j%len(notes)])
    n=min(len(b),N-s); taps[s:s+n]+=b[:n]
print('stops at',[round(float(t[i]),2) for i in stops])

dry=silk/np.abs(silk).max()*0.22+tone/np.abs(tone).max()*0.07+taps/np.abs(taps).max()*0.6
L=dry*np.sqrt(1-pan); R=dry*np.sqrt(pan)
# stereo hall-ish reverb: decorrelated noise IRs, darkened, 1.4s
def ir(seed):
    r=np.random.default_rng(seed); k=np.arange(int(1.4*SR))/SR
    h=r.standard_normal(len(k))*np.exp(-k/0.32); h[:int(0.012*SR)]=0
    return svf(h,5000,0.7,'lp')
def conv(a,h):
    n=1<<int(np.ceil(np.log2(len(a)+len(h))))
    return np.fft.irfft(np.fft.rfft(a,n)*np.fft.rfft(h,n),n)[:len(a)]
hL,hR=ir(1),ir(2); hL/=np.sqrt((hL**2).sum()); hR/=np.sqrt((hR**2).sum())
wL=conv(L+R*0.3,hL); wR=conv(R+L*0.3,hR)
g=0.18*np.abs(dry).max()/np.abs(np.concatenate([wL,wR])).max()
L=L+wL*g; R=R+wR*g
# master: clean low end (HP 180Hz), soft saturation, -1 dB peak, 8ms fades
st=np.stack([svf(L,180,0.7,'hp'),svf(R,180,0.7,'hp')],1)
st=st/np.abs(st).max()*10**(-3/20)   # -3 dBFS peak headroom for mixing
f=int(0.008*SR); st[:f]*=np.linspace(0,1,f)[:,None]; st[-f:]*=np.linspace(1,0,f)[:,None]
with wave.open(out,'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((st*32767).astype('<i2').tobytes())
