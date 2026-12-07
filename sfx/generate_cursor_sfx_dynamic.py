"""Dynamic premium cursor SFX for demo videos.
Per move: fly-by whoosh (filter + pitch arc, pan sweep), rising shimmer riser
scaled by speed. Per stop: sub 'thump' + bright glass tap + ping-pong echo,
rising E-major notes. Final move: swoosh-out. Stereo hall reverb. Synced to cursor_track.txt."""
import numpy as np, wave, sys
SR=48000; DUR=3.5667; N=int(SR*DUR)
track=sys.argv[1] if len(sys.argv)>1 else 'cursor_track.txt'
out=sys.argv[2] if len(sys.argv)>2 else 'cursor_move_sfx_dynamic.wav'
rows=[l.split() for l in open(track)]
t=np.array([int(r[0])/30 for r in rows]); vis=np.array([r[2]!='0' for r in rows])
x=np.array([int(r[3])*4 if v else np.nan for r,v in zip(rows,vis)],float)
y=np.array([int(r[4])*4 if v else np.nan for r,v in zip(rows,vis)],float)
sp=np.zeros_like(t)
for i in range(1,len(t)):
    if vis[i] and vis[i-1]: sp[i]=np.hypot(x[i]-x[i-1],y[i]-y[i-1])*30
sp[1]=sp[2]; sp=np.where(sp<60,0,sp)
ts=np.arange(N)/SR; spd=np.interp(ts,t,sp)
rng=np.random.default_rng(21)

def svf(sig,fc,q,mode='bp'):
    lp=bp=0.0;o=np.empty_like(sig);fc=np.broadcast_to(fc,sig.shape)
    f=2*np.sin(np.pi*np.minimum(fc,SR/6)/SR);d=1/q
    for i in range(len(sig)):
        hp=sig[i]-lp-d*bp;bp+=f[i]*hp;lp+=f[i]*bp
        o[i]=bp if mode=='bp' else (lp if mode=='lp' else hp)
    return o
def add(buf,s,sig):
    s=max(0,s); n=min(len(sig),len(buf)-s)
    if n>0: buf[s:s+n]+=sig[:n]

# moves = contiguous frames with speed
fr=[i for i in range(len(t)) if sp[i]>0]; moves=[]
for i in fr:
    if moves and i==moves[-1][1]+1: moves[-1][1]=i
    else: moves.append([i,i])
moves=[(t[a]-1/30,t[b],sp[a:b+1].mean()) for a,b in moves]
stops=[i for i in range(2,len(t)) if sp[i]==0 and sp[i-1]>0 and vis[i]]
vmax=max(m[2] for m in moves)
print('moves',[(round(a,2),round(b,2),int(v)) for a,b,v in moves]); print('stops',[round(float(t[i]),2) for i in stops])

L=np.zeros(N); R=np.zeros(N)
notes=[659.25,830.61,987.77,1318.5]   # E5 G#5 B5 E6

for m,(a,b,v) in enumerate(moves):
    inten=(v/vmax)**1.5                       # faster move = bigger
    s=int(a*SR); n=int((b-a+0.18)*SR); u=np.arange(n)/SR; dur=b-a
    p=np.clip(u/dur,0,1)
    arc=np.sin(np.pi*np.clip(u/(dur+0.18),0,1))**1.6     # swell then pass-by
    # whoosh: noise through sweeping band (up then down = fly-by)
    fc=700+3800*inten*arc+800*p
    w=svf(rng.standard_normal(n),fc,1.6)+0.5*svf(rng.standard_normal(n),fc*2.2,3)
    w*=arc*(0.55+0.45*inten)
    # tonal shimmer riser: sine glide up an octave + detuned pair
    f0=notes[m%4]/2*2**(p*1.0)
    ph=2*np.pi*np.cumsum(f0)/SR
    sh=(np.sin(ph)+np.sin(ph*1.006)+0.4*np.sin(2*ph))*arc**2*0.12*(0.5+inten)
    sig=w*0.35+sh
    if m==len(moves)-1:                       # exit swoosh: fade out, darker
        sig*=np.linspace(1,0,n)**0.7
    # pan sweeps with cursor x through the move
    xs=np.interp(a+u,t,np.nan_to_num(x,nan=np.nanmean(x)))
    pan=np.clip(xs/1920,0.05,0.95)
    add(L,s,sig*np.sqrt(1-pan)); add(R,s,sig*np.sqrt(pan))

def tap(f,dur=1.0):
    k=np.arange(int(dur*SR))/SR
    parts=[(1,1.0,0.5),(2.0,0.4,0.28),(2.76,0.28,0.12),(5.40,0.14,0.05),(8.93,0.08,0.025)]
    s=sum(a*np.sin(2*np.pi*f*r*k)*np.exp(-k/d) for r,a,d in parts)
    s+=svf(rng.standard_normal(len(k))*np.exp(-k/0.002),5000,1.0)*0.9   # crisp transient
    s[:24]*=np.linspace(0,1,24); return s
def thump(dur=0.35):
    k=np.arange(int(dur*SR))/SR
    f=48+90*np.exp(-k/0.03)                  # pitch-drop sub
    s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-k/0.09)
    s[:48]*=np.linspace(0,1,48); return s
for j,i in enumerate(stops):
    s=int(t[i]*SR)-int(0.018*SR)
    pan=np.clip(x[i]/1920,0.1,0.9)
    tp=tap(notes[j%4])*0.6; th=np.zeros(len(tp)); tb=thump()*0.9; th[:len(tb)]=tb
    add(L,s,tp*np.sqrt(1-pan)+th*0.7); add(R,s,tp*np.sqrt(pan)+th*0.7)
    # ping-pong echo, 1/8-ish at 110ms, darker each repeat
    e=tp.copy()
    for r in range(3):
        e=svf(e,3500-800*r,0.7,'lp')*0.42
        d=s+int((r+1)*0.11*SR)
        if r%2==0: add(L,d,e)
        else: add(R,d,e)

# hall reverb
def ir(seed):
    r=np.random.default_rng(seed); k=np.arange(int(1.6*SR))/SR
    h=r.standard_normal(len(k))*np.exp(-k/0.38); h[:int(0.015*SR)]=0
    h=svf(h,4500,0.7,'lp'); return h/np.sqrt((h**2).sum())
def conv(a,h):
    n=1<<int(np.ceil(np.log2(len(a)+len(h))))
    return np.fft.irfft(np.fft.rfft(a,n)*np.fft.rfft(h,n),n)[:len(a)]
pk=max(np.abs(L).max(),np.abs(R).max())
wL=conv(svf(L,300,0.7,'hp'),ir(1)); wR=conv(svf(R,300,0.7,'hp'),ir(2))
g=0.16*pk/max(np.abs(wL).max(),np.abs(wR).max())
L=L+wL*g; R=R+wR*g
# master: HP 30Hz, gentle glue compression (RMS, 3:1 above -14 dB), -1 dB peak
st=np.stack([svf(L,30,0.7,'hp'),svf(R,30,0.7,'hp')],1); st/=np.abs(st).max()
lvl=np.sqrt(np.convolve((st**2).mean(1),np.ones(480)/480,'same'))+1e-9
db=20*np.log10(lvl); over=np.maximum(db+14,0); gr=10**(-(over*(1-1/3))/20)
gr=np.convolve(gr,np.ones(960)/960,'same'); st*=gr[:,None]
st=st/np.abs(st).max()*10**(-1/20)
f=int(0.006*SR); st[:f]*=np.linspace(0,1,f)[:,None]; st[-f:]*=np.linspace(1,0,f)[:,None]
with wave.open(out,'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((st*32767).astype('<i2').tobytes())
