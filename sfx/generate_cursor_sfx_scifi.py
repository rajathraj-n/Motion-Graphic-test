"""Sci-fi cursor SFX for demo videos (synced to cursor_track.txt).
Moves: resonant FM 'ion drive' sweep + flanged energy hum + data-chatter bleeps.
Stops: 'lock-on' = laser chirp + ring-mod metallic ping + sub drop + holo confirm blips.
Exit: teleport power-down. Ping-pong delay + space reverb."""
import numpy as np, wave, sys
SR=48000; DUR=3.5667; N=int(SR*DUR)
track=sys.argv[1] if len(sys.argv)>1 else 'cursor_track.txt'
out=sys.argv[2] if len(sys.argv)>2 else 'cursor_move_sfx_scifi.wav'
rows=[l.split() for l in open(track)]
t=np.array([int(r[0])/30 for r in rows]); vis=np.array([r[2]!='0' for r in rows])
x=np.array([int(r[3])*4 if v else np.nan for r,v in zip(rows,vis)],float)
y=np.array([int(r[4])*4 if v else np.nan for r,v in zip(rows,vis)],float)
sp=np.zeros_like(t)
for i in range(1,len(t)):
    if vis[i] and vis[i-1]: sp[i]=np.hypot(x[i]-x[i-1],y[i]-y[i-1])*30
sp[1]=sp[2]; sp=np.where(sp<60,0,sp)
rng=np.random.default_rng(42)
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
def saw(ph): return 2*(ph%1)-1
fr=[i for i in range(len(t)) if sp[i]>0]; mv=[]
for i in fr:
    if mv and i==mv[-1][1]+1: mv[-1][1]=i
    else: mv.append([i,i])
moves=[(t[a]-1/30,t[b],sp[a:b+1].mean()) for a,b in mv]
stops=[i for i in range(2,len(t)) if sp[i]==0 and sp[i-1]>0 and vis[i]]
vmax=max(m[2] for m in moves)
L=np.zeros(N); R=np.zeros(N)
base=[110.0,130.81,146.83,98.0]   # A2 C3 D3 G2 - minor, cinematic

for m,(a,b,v) in enumerate(moves):
    last=m==len(moves)-1
    inten=v/vmax; s=int(a*SR); dur=b-a; tail=0.12
    n=int((dur+tail)*SR); u=np.arange(n)/SR; p=np.clip(u/dur,0,1)
    env=np.minimum(u/0.05,1)*np.clip((dur+tail-u)/tail,0,1)**1.5
    # ion drive: detuned saws, pitch rises with travel, resonant filter sweep
    f=base[m%4]*2**(p*(0.6+0.8*inten))
    ph=np.cumsum(f)/SR
    osc=saw(ph)+saw(ph*1.012)+0.6*saw(ph*2.005)
    fc=400+5200*inten*np.sin(np.pi*np.clip(u/(dur+tail),0,1))**0.8
    drive=svf(osc,fc,6,'lp')*0.25
    # FM shimmer on top
    mod=np.sin(2*np.pi*np.cumsum(f*3.5)/SR)*(2+4*p)
    fm=np.sin(2*np.pi*np.cumsum(f*4)/SR+mod)*0.18
    # energy hum flanged (short modulated delay)
    hum=np.sin(2*np.pi*np.cumsum(f/2)/SR)*(0.6+0.4*np.sin(2*np.pi*14*u))
    dl=(0.002+0.0015*np.sin(2*np.pi*0.8*u))*SR
    idx=np.clip(np.arange(n)-dl,0,n-1).astype(int)
    fl=(drive+fm)+0.7*(drive+fm)[idx]
    sig=(fl+hum*0.15)*env
    # data chatter bleeps
    k=0.0
    while k<dur:
        bl=int(0.018*SR); kk=np.arange(bl)/SR
        bf=rng.choice([1800,2400,3000,3600,4800])
        bp=np.sign(np.sin(2*np.pi*bf*kk))*np.exp(-kk/0.006)*0.08
        add(sig,int(k*SR),svf(bp,bf,2)*3)
        k+=rng.uniform(0.04,0.09)/(0.6+inten)
    if last:   # teleport power-down: pitch dive + bitcrush + fade
        pd=np.linspace(1,0,n)
        dive=np.sin(2*np.pi*np.cumsum(880*2**(-3*u/(dur+tail)))/SR)*0.25
        sig=sig*pd**0.6+dive*pd*env
        q=np.round(sig*16)/16; sig=0.5*sig+0.5*q
    xs=np.interp(a+u,t,np.nan_to_num(x,nan=np.nanmean(x))); pan=np.clip(xs/1920,0.05,0.95)
    add(L,s,sig*np.sqrt(1-pan)); add(R,s,sig*np.sqrt(pan))

def lockon(j):
    n=int(1.2*SR); k=np.arange(n)/SR; o=np.zeros(n)
    # laser chirp (fast downward sweep)
    lf=4200*np.exp(-k/0.025)+300
    o+=np.sin(2*np.pi*np.cumsum(lf)/SR)*np.exp(-k/0.06)*0.5
    # ring-mod metallic ping
    f=[880,1046.5,1174.66][j%3]
    o+=np.sin(2*np.pi*f*k)*np.sin(2*np.pi*f*1.414*k)*np.exp(-k/0.35)*0.55
    o+=np.sin(2*np.pi*f*2*k)*np.exp(-k/0.2)*0.2
    # sub drop
    sf=40+120*np.exp(-k/0.04)
    o+=np.sin(2*np.pi*np.cumsum(sf)/SR)*np.exp(-k/0.12)*0.9
    # holo confirm blips (two quick FM beeps)
    for d,bf in ((0.07,f*2),(0.12,f*3)):
        bl=int(0.035*SR); kk=np.arange(bl)/SR
        b=np.sin(2*np.pi*bf*kk+1.5*np.sin(2*np.pi*bf*2*kk))*np.exp(-kk/0.012)*0.25
        o[int(d*SR):int(d*SR)+bl]+=b
    o[:24]*=np.linspace(0,1,24); return o
for j,i in enumerate(stops):
    s=int(t[i]*SR)-int(0.02*SR); pan=np.clip(x[i]/1920,0.1,0.9); lo=lockon(j)*1.6
    add(L,s,lo*np.sqrt(1-pan)); add(R,s,lo*np.sqrt(pan))

# ping-pong delay (dark) + space reverb
def conv(a,h):
    n=1<<int(np.ceil(np.log2(len(a)+len(h))))
    return np.fft.irfft(np.fft.rfft(a,n)*np.fft.rfft(h,n),n)[:len(a)]
d=int(0.14*SR); dL=np.zeros(N); dR=np.zeros(N); src=svf((L+R)/2,2500,0.7,'lp')
for r in range(4):
    g=0.35*0.55**r; sh=d*(r+1)
    (dL if r%2==0 else dR)[sh:]+=src[:N-sh]*g
L+=dL; R+=dR
def ir(seed):
    r=np.random.default_rng(seed); k=np.arange(int(2.2*SR))/SR
    h=r.standard_normal(len(k))*np.exp(-k/0.55); h[:int(0.02*SR)]=0
    h=svf(h,6000,0.7,'lp'); return h/np.sqrt((h**2).sum())
pk=max(np.abs(L).max(),np.abs(R).max())
wL=conv(svf(L,250,0.7,'hp'),ir(5)); wR=conv(svf(R,250,0.7,'hp'),ir(6))
g=0.22*pk/max(np.abs(wL).max(),np.abs(wR).max()); L+=wL*g; R+=wR*g
st=np.stack([svf(L,28,0.7,'hp'),svf(R,28,0.7,'hp')],1); st/=np.abs(st).max()
lvl=np.sqrt(np.convolve((st**2).mean(1),np.ones(480)/480,'same'))+1e-9
over=np.maximum(20*np.log10(lvl)+14,0); gr=np.convolve(10**(-over*(2/3)/20),np.ones(960)/960,'same')
st*=gr[:,None]; st=st/np.abs(st).max()*10**(-1/20)
f=int(0.006*SR); st[:f]*=np.linspace(0,1,f)[:,None]; st[-f:]*=np.linspace(1,0,f)[:,None]
with wave.open(out,'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((st*32767).astype('<i2').tobytes())
print('ok')
