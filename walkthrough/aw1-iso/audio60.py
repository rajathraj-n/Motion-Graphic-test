import json,os,subprocess,numpy as np,soundfile as sf
from scipy.signal import resample_poly
H=os.path.dirname(os.path.abspath(__file__));A=H+'/../assets/';SR=48000;TOTAL=60.0;N=int(TOTAL*SR);E=56.0
WZ=json.load(open(H+'/warp.json'))['zones'];cu=lambda u:u*u*(3-2*u);W=lambda t:t+sum(x*cu(min(1,max(0,(t-a)/(b-a)))) for a,b,x in WZ)
assert abs(W(41)-E)<1e-6
V=json.load(open(H+'/../aw1-premium/work/voice.json'));AT=[3.95,W(8.45),W(11.7),W(18.45),W(25.6)+.25-4.43,W(29.75),W(34.3),W(35.7)-.05]
V.append(dict(V[6],cut=(1.8,99)));V[6]=dict(V[6],cut=(0,1.6))   # the quote line waits for the picture
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def add(b,x,t,g):i=int(t*SR);n=min(len(x),N-i);b[i:i+n]+=x[:n]*g
v=np.zeros(N,np.float32);env=np.zeros(N)
for t,q in zip(AT,V):
    a,sr=sf.read(H+'/../work/voice/'+q['file'],dtype='float32');c0,c1=q.get('cut',(0,99));a=a[int(c0*sr):int(c1*sr)];a=resample_poly(a,SR//sr,1);i=int(t*SR);v[i:i+len(a)]+=a;env[i-int(.12*SR):i+len(a)+int(.25*SR)]=1
sf.write(H+'/work/vo.wav',v,SR);subprocess.run(['ffmpeg','-y','-v','error','-i',H+'/work/vo.wav','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5,loudnorm=I=-16.5:TP=-2:LRA=7,aresample=48000',H+'/work/vo2.wav'],check=True);v=load(H+'/work/vo2.wav')[:N];v=np.pad(v,((0,N-len(v)),(0,0)))
m=load(A+'music.wav');BAR=240/112;G0=13.0;G1=G0+32*BAR;x=.03;mus=np.zeros((N,2),np.float32);o=E-(88.1-G1)
def part(a,b,at):
    p=m[int((a-x)*SR):int((b+x)*SR)].copy();n=int(2*x*SR);w=np.linspace(0,1,n)[:,None];p[:n]*=w
    if b<98:p[-n:]*=w[::-1]
    i=int(round((at-x)*SR));k=max(0,-i);p=p[k:];i=max(0,i);p=p[:N-i];mus[i:i+len(p)]+=p
part(G1,98.19,o);t=o-17*BAR;part(G1-17*BAR,G1,t);part(max(.031,G0-t+.031),G0,max(.031,t-G0+.031))
k=int(.18*SR);c=np.cumsum(np.pad(env,(k,k)));e=((c[2*k:]-c[:-2*k])/(2*k))[:N];e=np.pad(e,(0,N-len(e)))
mus*=10**(-19/20)/np.sqrt((m[20*SR:60*SR]**2).mean());mus*=(10**(-10*e/20))[:,None]
fx=np.zeros((N,2),np.float32);cl,wh=load(A+'ui-click.wav'),load(A+'whoosh.wav');cl/=np.abs(cl).max();wh/=np.abs(wh).max()
for t,g in((7.6,.16),(10.95,.10),(14.2,.08),(17.6,.16),(21.05,.10),(25.6,.09),(28.95,.16),(33.35,.10)):add(fx,wh,W(t),g)
for t in(9.05,9.2,9.35,9.5,14.8,14.85,14.9,14.95,19.15,19.25,19.35,19.45,19.55,19.65,19.75,26.3,30.45,30.65,30.85,34.7,34.95,35.85,36.2,36.4,36.6,36.8):add(fx,cl,W(t),.08)
lg=load(A+'racknap-logo-animation.mp4');add(fx,lg,0,1.3);add(fx,lg,E,1.3)
y=v+mus+fx;y[-int(.7*SR):]*=np.linspace(1,0,int(.7*SR))[:,None];sf.write(H+'/work/pre.wav',y,SR,subtype='FLOAT');subprocess.run(['ffmpeg','-y','-v','error','-i',H+'/work/pre.wav','-af','alimiter=limit=0.84:level=false',H+'/work/mix.wav'],check=True);print('groove starts',round(o-17*BAR,2))
