"""Mixes voice, music, clicks, transitions and the logo sound into work/mix.wav, and writes the subtitles and chapter list."""
import json,os,subprocess,numpy as np,soundfile as sf
from scipy.signal import resample_poly
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/work/plan.json'));SR=48000;N=int(P['total']*SR)
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout;return np.frombuffer(r,np.float32).reshape(-1,2).copy()
def add(b,x,t,g=1):
    i=int(t*SR);n=min(len(x),N-i)
    if i>=0 and n>0:b[i:i+n]+=x[:n]*g
voice=np.zeros(N,np.float32);env=np.zeros(N,np.float32)
for t,f,d,_ in P['vo']:
    a,sr=sf.read(D+'/work/voice/'+f,dtype='float32');a=resample_poly(a,SR//sr,1).astype(np.float32);i=int(t*SR);voice[i:i+len(a)]+=a;env[max(0,i-int(.12*SR)):i+len(a)+int(.25*SR)]=1
sf.write(D+'/work/vo.wav',voice,SR)
subprocess.run(['ffmpeg','-y','-v','error','-i',D+'/work/vo.wav','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5,loudnorm=I=-16.5:TP=-2:LRA=7,aresample=48000',D+'/work/vo2.wav'],check=True);v=load(D+'/work/vo2.wav')[:N];v=np.pad(v,((0,N-len(v)),(0,0)))
# music: intro -> whole 32-bar grooves -> the original ending, which hits as the end logo appears
m=load(D+'/assets/music.wav');BAR=240/112;G0,G1=13.0,13.0+32*BAR;ENDHIT=88.1;E=P['end']+P['endc'];x=.03
o=E-(ENDHIT-G1);mus=np.zeros((N,2),np.float32)
def part(a,b,at):
    p=m[int((a-x)*SR):int((b+x)*SR)].copy() if a>x else m[:int((b+x)*SR)].copy();n=int(2*x*SR);r=np.linspace(0,1,n)[:,None]
    if a>x:p[:n]*=r;at-=x
    if b<98:p[-n:]*=r[::-1]
    i=int(round(at*SR));k=max(0,-i);p=p[k:];i=max(0,i);p=p[:N-i];mus[i:i+len(p)]+=p
part(G1,98.19,o);t=o
while t>G0+1e-6:
    n=min(32,int((t-G0)/BAR))
    if n<1:break
    part(G1-n*BAR,G1,t-n*BAR);t-=n*BAR
part(max(0,0),G0,t-G0)
k=int(.18*SR);c=np.cumsum(np.pad(env,(k,k)));e=((c[2*k:]-c[:-2*k])/(2*k))[:N];e=np.pad(e,(0,N-len(e)))
rms=np.sqrt((m[int(20*SR):int(60*SR)]**2).mean());mus*=10**(-21/20)/rms   # -21 dB on its own, 11 dB lower under the voice
mus*=(10**(-11*e/20))[:,None]
fx=np.zeros((N,2),np.float32);cl,wh=load(D+'/assets/ui-click.wav'),load(D+'/assets/whoosh.wav');cl/=np.abs(cl).max();wh/=np.abs(wh).max()
quiet=set(P['picks']+P['drops']);pk,dr=load(D+'/assets/pick.wav'),load(D+'/assets/drop.wav');pk/=np.abs(pk).max();dr/=np.abs(dr).max()
for t,_,_ in P['clicks']:
    if t not in quiet:add(fx,cl,t,.10)
for t in P['picks']:add(fx,pk,t,.10)
for t in P['drops']:add(fx,dr,t,.16)
for a,d,c in P['cards'][1:]:add(fx,wh,a+.05,.10)
for a in P['cuts']:add(fx,wh,a,.08)
lg=load(D+'/assets/racknap-logo-animation.mp4');add(fx,lg,0,1.3);add(fx,lg,E,1.3)
mix=v+mus+fx;mix[-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR))[:,None];sf.write(D+'/work/pre.wav',mix,SR,subtype='FLOAT')
subprocess.run(['ffmpeg','-y','-v','error','-i',D+'/work/pre.wav','-af','alimiter=limit=0.84:level=false',D+'/work/mix.wav'],check=True)
ts=lambda s,c=',':'%02d:%02d:%02d%s%03d'%(s//3600,s//60%60,int(s)%60,c,round(s%1*1000)%1000)
cues=[]
for t,f,d,x in P['vo']:   # split long sentences into readable cues
    w=x.split();n=max(1,-(-len(x)//84));q=[' '.join(w[len(w)*i//n:len(w)*(i+1)//n]) for i in range(n)];L=sum(map(len,q));a=t
    for s in q:b=a+d*len(s)/L;cues.append((a,b,s.replace('P I M','PIM').replace('F A Q','FAQ').replace('C M S','CMS')));a=b
os.makedirs(D+'/final',exist_ok=True)
wrap=lambda s:s if len(s)<=44 else (lambda w:min((' '.join(w[:i])+'\n'+' '.join(w[i:]) for i in range(1,len(w))),key=lambda z:max(map(len,z.split('\n')))))(s.split())
open(D+'/final/subtitles.srt','w').write('\n'.join(f'{i+1}\n{ts(a)} --> {ts(b)}\n{wrap(s)}\n' for i,(a,b,s) in enumerate(cues)))
ch=P['chapters'];open(D+'/final/chapters.txt','w').write('\n'.join('%d:%02d %s'%(a//60,int(a)%60,n) for a,n,_ in ch)+'\n')
meta=lambda title:';FFMETADATA1\ntitle='+title+'\n'+''.join(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={int(a*1000)}\nEND={int((ch[i+1][0] if i+1<len(ch) else P["total"])*1000)}\ntitle={n}\n' for i,(a,n,_) in enumerate(ch))
for t,n in (('text','with text'),('notext','no text')):open(D+f'/work/meta_{t}.txt','w').write(meta('W3 Building your marketplace storefront'))
print('music joins',round(t if isinstance(t,float) else 0,2),'total',P['total'],'peak',float(np.abs(mix).max()))
