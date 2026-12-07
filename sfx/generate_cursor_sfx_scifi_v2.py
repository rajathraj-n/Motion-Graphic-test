"""Sci-fi cursor SFX v2 - 'more effective': built for contrast and impact.
Moves: launch zap -> rising ion drive (tighter, cut just before the stop).
Stops: reverse-swell suck-in -> HIT (crack + laser + sub boom + metallic ping + holo blips),
movement ducked under hits. Exit: teleport dive. Synced to cursor_track.txt."""
import numpy as np, wave, sys
SR=48000; DUR=3.5667; N=int(SR*DUR)
track=sys.argv[1] if len(sys.argv)>1 else 'cursor_track.txt'
out=sys.argv[2] if len(sys.argv)>2 else 'cursor_move_sfx_scifi_v2.wav'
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
    if s<0: sig=sig[-s:]; s=0
    n=min(len(sig),len(buf)-s)
    if n>0: buf[s:s+n]+=sig[:n]
def saw(ph): return 2*(ph%1)-1
def conv(a,h):
    n=1<<int(np.ceil(np.log2(len(a)+len(h))))
    return np.fft.irfft(np.fft.rfft(a,n)*np.fft.rfft(h,n),n)[:len(a)]
fr=[i for i in range(len(t)) if sp[i]>0]; mv=[]
for i in fr:
    if mv and i==mv[-1][1]+1: mv[-1][1]=i
    else: mv.append([i,i])
moves=[(t[a]-1/30,t[b],sp[a:b+1].mean()) for a,b in mv]
stops=[i for i in range(2,len(t)) if sp[i]==0 and sp[i-1]>0 and vis[i]]
hit_t=[t[i]-0.02 for i in stops]
vmax=max(m[2] for m in moves)
ML=np.zeros(N); MR=np.zeros(N); HL=np.zeros(N); HR=np.zeros(N)
base=[110.0,130.81,146.83,98.0]
panx=lambda tt: np.clip(np.interp(tt,t,np.nan_to_num(x,nan=np.nanmean(x)))/1920,0.05,0.95)

for m,(a,b,v) in enumerate(moves):
    last=m==len(moves)-1; inten=v/vmax; s=int(a*SR)
    end=b+0.12 if last else (hit_t[m]-0.045)          # cut 45ms before the hit = gap
    n=int((end-a)*SR); u=np.arange(n)/SR; dur=end-a; p=u/dur
    env=np.minimum(u/0.03,1)*np.clip((dur-u)/0.025,0,1)
    f=base[m%4]*2**(p*(0.7+0.9*inten))
    ph=np.cumsum(f)/SR
    osc=saw(ph)+saw(ph*1.012)+0.6*saw(ph*2.005)
    fc=500+4500*inten*p**0.7                          # opens up toward the stop = tension
    drive=svf(osc,fc,5,'lp')*0.22
    fm=np.sin(2*np.pi*np.cumsum(f*4)/SR+np.sin(2*np.pi*np.cumsum(f*3.5)/SR)*(2+4*p))*0.12
    dl=(0.002+0.0015*np.sin(2*np.pi*0.8*u))*SR
    idx=np.clip(np.arange(n)-dl,0,n-1).astype(int)
    sig=((drive+fm)+0.6*(drive+fm)[idx])*env*(0.8+0.7*p)   # crescendo through move
    # launch zap at move start
    zl=int(0.07*SR); kz=np.arange(zl)/SR
    zap=np.sin(2*np.pi*np.cumsum(300*2**(kz/0.07*3.3))/SR)*np.exp(-kz/0.03)*0.35
    sig[:zl]+=zap[:n]
    # sparse data blips
    k=0.06
    while k<dur-0.06:
        bl=int(0.014*SR); kk=np.arange(bl)/SR; bf=rng.choice([2400,3200,4000,4800])
        add(sig,int(k*SR),np.sin(2*np.pi*bf*kk)*np.exp(-kk/0.004)*0.06)
        k+=rng.uniform(0.07,0.12)/(0.6+inten)
    if last:
        pd=np.linspace(1,0,n)
        dive=np.sin(2*np.pi*np.cumsum(1200*2**(-4*p))/SR)*0.3
        sig=sig*pd**0.6+dive*pd*np.minimum(u/0.05,1)
        sig=0.5*sig+0.5*np.round(sig*12)/12
    pan=panx(a+u); add(ML,s,sig*np.sqrt(1-pan)); add(MR,s,sig*np.sqrt(pan))

def hit(j):
    n=int(1.4*SR); k=np.arange(n)/SR; o=np.zeros(n)
    crack=svf(rng.standard_normal(n)*np.exp(-k/0.004),3000,0.8)*1.2       # transient
    laser=np.sin(2*np.pi*np.cumsum(5000*np.exp(-k/0.02)+250)/SR)*np.exp(-k/0.07)*0.6
    f=[880,1046.5,1318.5][j%3]
    ping=np.sin(2*np.pi*f*k)*np.sin(2*np.pi*f*1.414*k)*np.exp(-k/0.45)*0.5 \
        +np.sin(2*np.pi*f*2*k)*np.exp(-k/0.25)*0.2
    sub=np.sin(2*np.pi*np.cumsum(38+140*np.exp(-k/0.035))/SR)*np.exp(-k/0.22)*1.3
    o=crack+laser+ping+np.tanh(sub*1.5)
    for d,bf in ((0.09,f*2),(0.15,f*3)):
        bl=int(0.035*SR); kk=np.arange(bl)/SR
        o[int(d*SR):int(d*SR)+bl]+=np.sin(2*np.pi*bf*kk+1.5*np.sin(4*np.pi*bf*kk))*np.exp(-kk/0.012)*0.22
    o[:12]*=np.linspace(0,1,12); return o
def swell(dur=0.28):                                    # reverse-reverb suck-in
    k=np.arange(int(dur*SR))/SR
    s=svf(rng.standard_normal(len(k)),1500+4000*(k/dur)**2,1.2)*(k/dur)**3
    return s*0.5
duck=np.zeros(N)
for j,ht in enumerate(hit_t):
    s=int(ht*SR); pan=float(panx(ht)); h=hit(j)*1.0; sw=swell()
    add(HL,s-len(sw),sw*np.sqrt(1-pan)*0.8); add(HR,s-len(sw),sw*np.sqrt(pan)*0.8)
    add(HL,s,h*np.sqrt(1-pan)+0); add(HR,s,h*np.sqrt(pan))
    dk=np.exp(-np.arange(int(0.5*SR))/SR/0.15); add(duck,s,dk)
# duck movement under hits (sidechain), -9 dB max
g=1-0.65*np.clip(duck,0,1); ML*=g; MR*=g
# echoes on hits only (ping-pong), reverb on everything
d=int(0.15*SR); src=svf((HL+HR)/2,2500,0.7,'lp')
for r in range(4):
    sh=d*(r+1); (HL if r%2==0 else HR)[sh:]+=src[:N-sh]*0.3*0.55**r
L=ML+HL; R=MR+HR
def ir(seed):
    r=np.random.default_rng(seed); k=np.arange(int(2.2*SR))/SR
    h=r.standard_normal(len(k))*np.exp(-k/0.5); h[:int(0.02*SR)]=0
    h=svf(h,6000,0.7,'lp'); return h/np.sqrt((h**2).sum())
pk=max(np.abs(L).max(),np.abs(R).max())
wL=conv(svf(L,250,0.7,'hp'),ir(5)); wR=conv(svf(R,250,0.7,'hp'),ir(6))
gw=0.2*pk/max(np.abs(wL).max(),np.abs(wR).max()); L+=wL*gw; R+=wR*gw
# master: HP 28Hz, light compression (keeps dynamics), -1 dB peak
st=np.stack([svf(L,28,0.7,'hp'),svf(R,28,0.7,'hp')],1); st/=np.abs(st).max()
lvl=np.sqrt(np.convolve((st**2).mean(1),np.ones(240)/240,'same'))+1e-9
over=np.maximum(20*np.log10(lvl)+10,0); gr=np.convolve(10**(-over*0.5/20),np.ones(480)/480,'same')
st*=gr[:,None]; st=st/np.abs(st).max()*10**(-1/20)
f=int(0.004*SR); st[:f]*=np.linspace(0,1,f)[:,None]; st[-f:]*=np.linspace(1,0,f)[:,None]
with wave.open(out,'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((st*32767).astype('<i2').tobytes())
print('hits at',[round(float(h),2) for h in hit_t])
