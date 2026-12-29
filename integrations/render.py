"""Draws the video. Usage: python3 render.py <height> text|notext|both [from] [to] [workers=4]     Still: python3 render.py still <height> <text|notext> out.png t1 t2 ...
Needs work/plan.json and work/plates. Everything is drawn from the plan, so both versions share timing, screens and camera."""
import sys,json,os,bisect,subprocess,functools
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/work/plan.json'));FPS=30;CW,CH=1440,810
cv2.setNumThreads(1)
F=lambda n,s,w:_font(n,int(round(s)),w)
@functools.lru_cache(64)
def _font(n,s,w):
    f=ImageFont.truetype(f'{D}/assets/fonts/{n}.ttf',s)
    try:
        ax=f.get_variation_axes();f.set_variation_by_axes([w if (a.get('name') in (b'Weight','Weight')) else a['default'] for a in ax])
    except Exception:pass
    return f
def ease(u):u=min(1,max(0,u));return 4*u**3 if u<.5 else 1-(-2*u+2)**3/2
def out(u):u=min(1,max(0,u));return 1-(1-u)**3
class R:
    def __init__(s,H):
        s.H=H;s.W=H*16//9;s.k=H/1080;k=s.k
        s.cw=int(round(s.W*.832/2))*2;s.ch=int(round(s.cw*CH/CW));s.bar=int(round(30*k));s.x0=(s.W-s.cw)//2;s.y0=int(round(20*k));s.wh=s.ch+s.bar
        s.tP=[p[0] for p in P['plates']];s.cache={};s.bg0=s.mkbg();s.mask=s.mkmask();s.shadow=s.mkshadow();s.caps={};s.barimg={}
        s.cursor=s.mkcursor();s.logo=None;s.gl=None
    def mkbg(s):
        W,H=s.W,s.H;y,x=np.mgrid[0:H,0:W].astype(np.float32);nx,ny=(x/W-.5)/.7,(y/H-.5)/.65;r=np.sqrt(nx*nx+ny*ny);m=np.clip((.8-r)/.5,0,1)*.13
        g=np.zeros((H,W),np.float32);st=160*s.k;lw=max(1,int(round(s.k)))
        for i in range(-1,14):
            a=int(W/2+(i-6)*st);b=int(H/2+(i-6)*st)
            if 0<=a<W:g[:,a:a+lw]=1
            if 0<=b<H:g[b:b+lw]=1
        img=np.empty((H,W,3),np.float32);img[:]=(30,30,33);v=1-np.clip((np.sqrt(((x/W-.5)/.8)**2+((y/H-.5)/.75)**2)-.4)/.6,0,1)*.45
        img*=v[...,None];img+=(g*m)[...,None]*np.float32((35,96,240));s.noise=np.random.default_rng(1).normal(0,.7,(H,W,1)).astype(np.float32);return np.clip(img+s.noise+.5,0,255).astype(np.uint8)
    def glow(s,t):
        w,h=480,270;y,x=np.mgrid[0:h,0:w].astype(np.float32);u=np.sin(t/26),np.cos(t/31)
        def b(cx,cy,r):return np.clip(1-np.hypot(x-cx,y-cy)/r,0,1)**2
        g=.62*b(15+34*u[0],255-28*u[1],175)+.55*b(465-38*u[1],60+34*u[0],185);g=np.clip(g[...,None]*np.float32((35,96,240))*.62,0,255)
        return cv2.resize(g,(s.W,s.H),interpolation=cv2.INTER_CUBIC)
    def bg(s,t):
        q=round(t*5)/5   # the glow drifts very slowly, so 5 updates a second are enough
        if s.gl is None or s.gl[0]!=q:s.gl=(q,cv2.add(s.bg0,np.clip(s.glow(q)+s.noise,0,255).astype(np.uint8)))
        return s.gl[1]
    def mkmask(s):
        a=4;m=Image.new('L',(s.cw*2,s.wh*2),0);ImageDraw.Draw(m).rounded_rectangle((0,0,s.cw*2-1,s.wh*2-1),int(28*s.k),fill=255)
        return np.asarray(m.resize((s.cw,s.wh),Image.LANCZOS)).astype(np.float32)[...,None]/255
    def mkshadow(s):
        q=4;m=np.zeros((s.H//q,s.W//q),np.float32);o=int(14*s.k);m[(s.y0+o)//q:(s.y0+s.wh+o)//q,s.x0//q:(s.x0+s.cw)//q]=.6
        m=cv2.GaussianBlur(m,(0,0),26*s.k/q);return 1-cv2.resize(m,(s.W,s.H),interpolation=cv2.INTER_LINEAR)[...,None]
    def mkcursor(s):
        q=4;z=44*s.k*1.0;n=int(z*1.5);im=Image.new('RGBA',(n*q,n*q),(0,0,0,0));d=ImageDraw.Draw(im);f=z*q/30;o=6*f*.6;pts=[(4,2),(24,13),(15,15),(11,24)]
        sh=Image.new('RGBA',im.size,(0,0,0,0));ImageDraw.Draw(sh).polygon([(o+x*f*.72,o+y*f*.72+3*f*.7) for x,y in pts],fill=(0,0,0,120));im=sh.filter(ImageFilter.GaussianBlur(2.2*f*.7));d=ImageDraw.Draw(im)
        pp=[(o+x*f*.72,o+y*f*.72) for x,y in pts];d.line(pp+[pp[0],pp[1]],fill=(255,255,255,255),width=int(3.4*f*.72),joint='curve');[d.ellipse((x-1.7*f*.72,y-1.7*f*.72,x+1.7*f*.72,y+1.7*f*.72),fill=(255,255,255,255)) for x,y in pp];d.polygon(pp,fill=(30,30,33,255))
        a=np.asarray(im.resize((n,n),Image.LANCZOS)).astype(np.float32);s.hot=((o+4*f*.72)/q,(o+2*f*.72)/q);return a
    def plate(s,pid,scale):   # image pyramid: the level nearest above the drawn size
        lv=1.0 if scale<=1.02 else 1.35 if scale<=1.37 else 1.72
        key=(pid,lv);im=s.cache.pop(key,None)
        if im is None:
            im=cv2.imread(f'{D}/work/plates/{pid}.jpg');w=min(im.shape[1],int(s.cw*lv))
            if w<im.shape[1]:im=cv2.resize(im,(w,int(round(w*CH/CW))),interpolation=cv2.INTER_AREA)
            while len(s.cache)>(14 if s.H>1200 else 60):s.cache.pop(next(iter(s.cache)))
        s.cache[key]=im;return im
    def cam(s,t):
        z=(CW/2,CH/2,1.0)
        for i,(a,q) in enumerate(P['zooms']):
            if a>t:break
            u=ease((t-a)/.95);q=q or (CW/2,CH/2,1.0);z=tuple(p+(b-p)*u for p,b in zip(z,q))
            if q[2]==1.0 and u>=1:z=q
        return z
    def crop(s,pid,z):
        im=s.plate(pid,z[2]);f=s.cw/im.shape[1]*z[2];cs=s.cw/CW*z[2]
        if abs(z[2]-1)<1e-4 and im.shape[1]==s.cw:return im.copy() if im.shape[0]==s.ch else cv2.resize(im,(s.cw,s.ch))
        M=np.float32([[f,0,s.cw/2-z[0]*cs],[0,f,s.ch/2-z[1]*cs]]);return cv2.warpAffine(im,M,(s.cw,s.ch),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    def blend(s,img,rgba,x,y,al=1.0):
        h,w=rgba.shape[:2];x,y=int(round(x)),int(round(y));a,b,c,d=max(0,x),max(0,y),min(img.shape[1],x+w),min(img.shape[0],y+h)
        if a>=c or b>=d or al<=0:return
        p=rgba[b-y:d-y,a-x:c-x];m=p[...,3:]*(al/255);r=img[b:d,a:c];r[:]=(r*(1-m)+p[...,2::-1]*m+.5).astype(np.uint8)
    def window(s,t):
        z=s.cam(t);i=bisect.bisect_right(s.tP,t)-1;a,pid,fd=P['plates'][i];img=s.crop(pid,z)
        if fd and t<a+fd and i:
            u=out((t-a)/fd);img=cv2.addWeighted(s.crop(P['plates'][i-1][1],z),1-u,img,u,0)
        cs=s.cw/CW*z[2];px=lambda x,y:((x-z[0])*cs+s.cw/2,(y-z[1])*cs+s.ch/2)
        for a,b,r in P['hls']:   # highlight frame
            if a<=t<b+.3:
                u=out((t-a)/.4)*(1-out((t-b)/.3) if t>b else 1);pad=(7+10*(1-out((t-a)/.4)))*s.k*1.3;x,y=px(r[0],r[1]);x2,y2=px(r[0]+r[2],r[1]+r[3]);m=4*s.k
                x,y,x2,y2=max(m,x-pad),max(m,y-pad),min(s.cw-m,x2+pad),min(s.ch-m,y2+pad);rr=min(14*s.k,(y2-y)/3)
                if x2-x<12 or y2-y<12:continue   # still outside the picture while the camera moves
                ov=img.copy();s.rrect(ov,x,y,x2,y2,rr,(35,96,240),max(2,int(round(3.2*s.k))));cv2.addWeighted(ov,u,img,1-u,0,img)
        x,y=P['moves'][0][2:4] if P['moves'] else (0,0);tm=0
        for m in P['moves']:
            if m[0]>t:break
            u=ease((t-m[0])/m[1]);bow=np.sin(np.pi*u)*min(26,abs(m[4]-m[2])*.05);x=m[2]+(m[4]-m[2])*u;y=m[3]+(m[5]-m[3])*u-bow;tm=m[0]
        sc=1;hid=0
        for h in P['hide']:
            if h[0]<=t and h[0]>tm:hid=out((t-h[0])/.2)
        for a,cx,cy in P['clicks']:
            if a-.09<=t<a+.55:
                if t<a+.2:sc=1-.16*np.sin(np.pi*(t-a+.09)/.29)
                if t>=a:
                    u=(t-a)/.55;qx,qy=px(cx,cy);ov=img.copy();cv2.circle(ov,(int(qx),int(qy)),int((8+34*out(u))*s.k),(35,96,240),max(2,int(3*s.k*(1-u)+1)),cv2.LINE_AA);al=(1-u)*.9;cv2.addWeighted(ov,al,img,1-al,0,img)
        vis=out((t-P['moves'][0][0]+.3)/.3) if P['moves'] else 0
        if vis>0 and hid<1:
            c=s.cursor;g=sc*(1+.22*(z[2]-1));c=c if abs(g-1)<.01 else cv2.resize(c,None,fx=g,fy=g,interpolation=cv2.INTER_AREA if g<1 else cv2.INTER_LINEAR);q=px(x,y);s.blend(img,c,q[0]-s.hot[0]*g,q[1]-s.hot[1]*g,vis*(1-hid))
        url=[u for a,u in P['urls'] if a<=t][-1]
        return np.vstack([s.topbar(url),img])
    def rrect(s,im,x,y,x2,y2,r,c,w):
        x,y,x2,y2,r=[int(round(v)) for v in (x,y,x2,y2,r)];L=cv2.LINE_AA
        for a,b in (((x+r,y),(x2-r,y)),((x+r,y2),(x2-r,y2)),((x,y+r),(x,y2-r)),((x2,y+r),(x2,y2-r))):cv2.line(im,a,b,c,w,L)
        for q,a in (((x+r,y+r),180),((x2-r,y+r),270),((x2-r,y2-r),0),((x+r,y2-r),90)):cv2.ellipse(im,q,(r,r),a,0,90,c,w,L)
    def topbar(s,url):
        if url not in s.barimg:
            k=s.k*3;CWq,BQ=s.cw*3,s.bar*3;im=Image.new('RGB',(CWq,BQ),(51,46,45));d=ImageDraw.Draw(im);cy=BQ/2
            for i in range(3):x=(20+i*17)*k;d.ellipse((x-4.5*k,cy-4.5*k,x+4.5*k,cy+4.5*k),fill=(105,97,94))
            f=F('Archivo',14*k,500);w=d.textlength(url,f);bw=max(w+60*k,420*k);d.rounded_rectangle(((CWq-bw)/2,4.5*k,(CWq+bw)/2,BQ-4.5*k),6*k,fill=(70,64,62));d.text((CWq/2,cy),url,(214,206,202),f,anchor='mm');s.barimg[url]=np.asarray(im.resize((s.cw,s.bar),Image.BOX))[...,::-1].copy()
        return s.barimg[url]
    def tilt(s,t):  # 0 = window at rest, 1 = window back behind a chapter card; and a quick turn on a change of side
        v=0;tw=0
        for a,d,c in P['cards']:
            if a<=t<a+d:
                v=1-ease((t-a-d+1.0)/1.0) if c==0 else min(ease((t-a)/.75),1-ease((t-a-d+1.0)/1.0))
        if t>=P['end']:v=ease((t-P['end'])/.9)
        for a in P['cuts']:
            if a<=t<a+1:tw=np.sin(np.pi*(t-a))
        return v,tw
    def text(s,key,fn):
        if key not in s.caps:k=s.k;s.k=k*3;im=fn();s.k=k;s.caps[key]=np.asarray(im.convert('RGBa').resize((im.width//3,im.height//3),Image.BOX).convert('RGBA')).astype(np.float32)
        return s.caps[key]
    def mkcap(s,cap):
        k=s.k;im=Image.new('RGBA',(int(1000*k),int(110*k)),(0,0,0,0));d=ImageDraw.Draw(im);x=0
        for ch in cap[0].upper():f=F('Montserrat',15*k,700);d.text((x,0),ch,(255,122,61,255),f);x+=d.textlength(ch,f)+2.2*k
        d.text((0,21*k),cap[1],(255,255,255,255),F('Montserrat',32*k,700));d.text((0,66*k),cap[2],(196,186,181,255),F('Archivo',20*k,400));return im
    def mksteps(s,ci):
        k=s.k;im=Image.new('RGBA',(int(790*k),int(60*k)),(0,0,0,0));d=ImageDraw.Draw(im);w=122*k;g=11*k
        for i,(_,n,_l) in enumerate(P['chapters']):
            x=i*(w+g);d.rounded_rectangle((x,0,x+w,4*k),2*k,fill=(255,255,255,46));
            if i<ci:d.rounded_rectangle((x,0,x+w,4*k),2*k,fill=(240,96,35,255))
            d.text((x,13*k),n,(255,255,255,255) if i==ci else (150,141,137,255),F('Archivo',16*k,600 if i==ci else 500))
        return im
    def mkcard(s,ci):
        k=s.k;im=Image.new('RGBA',(int(1500*k),int(330*k)),(0,0,0,0));d=ImageDraw.Draw(im);W=1500*k
        a,b,c=(('WALKTHROUGH','Integrations & vendor connections','Integration hub  ·  Connect  ·  Sync  ·  Orders  ·  Distributors  ·  Other systems') if ci==0 else ('THANK YOU FOR WATCHING','Every vendor, connected.','Orders and records in step') if ci<0 else (f'CHAPTER {ci+1} OF {len(P["chapters"])}',P['chapters'][ci][1],P['chapters'][ci][2]))
        f=F('Montserrat',21*k,700);tw=sum(d.textlength(ch,f)+4*k for ch in a);x=(W-tw)/2
        for ch in a:d.text((x,10*k),ch,(255,122,61,255),f);x+=d.textlength(ch,f)+4*k
        z=88*k
        while d.textlength(b,F('Montserrat',z,700))>1440*k:z-=k   # long titles shrink to fit
        d.text((W/2,112*k),b,(255,255,255,255),F('Montserrat',z,700),anchor='mm');d.text((W/2,214*k),c,(222,212,207,255),F('Archivo',31*k,400),anchor='mm');return im
    def logoframe(s,i):
        if s.logo is None:
            c=cv2.VideoCapture(D+'/assets/racknap-logo-animation.mp4');s.logo=[]
            while 1:
                ok,f=c.read()
                if not ok:break
                s.logo.append(f)
        f=s.logo[min(len(s.logo)-1,max(0,int(i)))];return cv2.resize(f,(s.W,s.H),interpolation=cv2.INTER_AREA if s.H<1080 else cv2.INTER_LANCZOS4)
    def frame(s,t,modes=('text',)):
        E=P['end']+P['endc'];res=[]
        if t<3.4:f=s.logoframe(t*FPS);return [f]*len(modes)
        if t>=E+.6:f=s.logoframe((t-E)*FPS);return [f]*len(modes)
        bg=s.bg(t);v,tw=s.tilt(t);win=s.window(t)
        if v<=0 and tw<=1e-3:
            base=bg.copy() if False else (bg*s.shadow).astype(np.uint8) if s.gl[0]!=getattr(s,'shq',None) else None
            if base is None:base=s.shb
            else:s.shq=s.gl[0];s.shb=base
            base=base.copy();r=base[s.y0:s.y0+s.wh,s.x0:s.x0+s.cw];q=int(16*s.k)
            for a,b in ((0,q),(s.wh-q,s.wh)):r[a:b]=(r[a:b]*(1-s.mask[a:b])+win[a:b]*s.mask[a:b]).astype(np.uint8)
            r[q:s.wh-q]=win[q:s.wh-q]
        else:   # 3D move
            ry=np.radians(-13*v+7*tw);rx=np.radians(7*v);sc=1-.30*v-.07*tw;fo=2.2*s.W;pts=[]
            for X,Y in((-1,-1),(1,-1),(1,1),(-1,1)):
                x,y=X*s.cw/2,Y*s.wh/2;x1,z1=x*np.cos(ry),x*np.sin(ry);y1,z2=y*np.cos(rx),z1+y*np.sin(rx);q=fo/(fo+z2)*sc;pts.append((x1*q+s.W/2,y1*q+s.y0+s.wh/2+v*(s.H/2-s.y0-s.wh/2)+(s.H*.0)))
            M=cv2.getPerspectiveTransform(np.float32([[0,0],[s.cw,0],[s.cw,s.wh],[0,s.wh]]),np.float32(pts));dim=1-.35*tw
            wa=cv2.warpPerspective(win,M,(s.W,s.H),flags=cv2.INTER_AREA);ma=cv2.warpPerspective(s.mask[...,0],M,(s.W,s.H))[...,None]
            sm=cv2.resize(ma,(s.W//4,s.H//4));sm=cv2.GaussianBlur(sm,(0,0),26*s.k/4);sm=cv2.resize(sm,(s.W,s.H))[...,None]*.6
            first=P['cards'][0];op=out((t-first[0]-first[1]+1.35)/.6) if t<first[0]+first[1] else 1
            base=None
        for mode in modes:
            if base is not None:f=base if len(modes)==1 or mode==modes[-1] else base.copy()
            else:
                d=dim*(1-(.80 if mode=='text' else .5)*v);m=ma*op;f=np.clip(bg*(1-sm*op)*(1-m)+wa*(m*d)+.5,0,255).astype(np.uint8)
            if mode=='text':s.over(f,t,v)
            if t<4.0:u=(t-3.4)/.6;f=cv2.addWeighted(s.logoframe(t*FPS),1-u,f,u,0)
            if t>=E:u=(t-E)/.6;f=cv2.addWeighted(f,1-u,s.logoframe((t-E)*FPS),u,0)
            res.append(f)
        return res
    def over(s,f,t,v):
        k=s.k;y=s.y0+s.wh+19*k
        for a,b,ci,cap in P['caps']:
            if a<=t<b+.25:
                u=out((t-a)/.45)*(1-out((t-b)/.25) if t>b else 1)
                s.blend(f,s.text(('c',tuple(cap)),lambda:s.mkcap(cap)),s.x0,y+(1-out((t-a)/.45))*12*k,u)
        ci=bisect.bisect_right([c[0] for c in P['chapters']],t)-1
        if v<1:
            st=P['chapters'][ci][0];en=P['chapters'][ci+1][0] if ci+1<len(P['chapters']) else P['end'];x=s.x0+s.cw-787*k;yy=y+24*k;al=(1-v)
            s.blend(f,s.text(('s',ci),lambda:s.mksteps(ci)),x,yy,al);w=122*k*min(1,max(0,(t-st)/(en-st)));x1=x+ci*133*k
            if w>=1:r=f[int(yy):int(yy+4*k)+1,int(x1):int(x1+w)];r[:]=(r*(1-al)+np.float32((35,96,240))*al).astype(np.uint8)
        for a,d,c in P['cards']+[[P['end']+.35,P['endc']+.3,-1]]:
            if a<=t<a+d:
                u=out((t-a-(.5 if c==0 else .3))/.5)*(1-out((t-a-d+.95)/.4) if c>=0 else 1)
                if u>0:s.blend(f,s.text(('k',c),lambda:s.mkcard(c)),s.W/2-750*k,s.H/2-150*k+(1-out((t-a-.3)/.6))*22*k,u)
def worker(a):
    H,modes,i0,i1,w=a;r=R(H);W=r.W;ff=[]
    for m in modes:
        ff.append(subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-an','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','veryfast' if H>1200 else 'medium','-crf','19','-threads','2','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','30000',f'{D}/work/seg_{m}_{H}_{w:02d}.mp4'],stdin=subprocess.PIPE))
    for i in range(i0,i1):
        for p,f in zip(ff,r.frame(i/FPS,modes)):p.stdin.write(f.tobytes())
        if (i-i0)%600==0:print(f'part {w}: {i-i0}/{i1-i0}',flush=True)
    for p in ff:p.stdin.close();p.wait()
if __name__=='__main__':
    if sys.argv[1]=='still':
        r=R(int(sys.argv[2]));ims=[r.frame(float(t),(sys.argv[3],))[0].copy() for t in sys.argv[5:]];n=min(3,len(ims));ims+=[ims[-1]*0]*(-len(ims)%n);cv2.imwrite(sys.argv[4],np.vstack([np.hstack(ims[i:i+n]) for i in range(0,len(ims),n)]));sys.exit()
    from multiprocessing import Pool
    H=int(sys.argv[1]);modes=('text','notext') if sys.argv[2]=='both' else (sys.argv[2],);N=int(round(P['total']*FPS));a=int(float(sys.argv[3])*FPS) if len(sys.argv)>3 else 0;b=min(N,int(float(sys.argv[4])*FPS)) if len(sys.argv)>4 else N;n=int(sys.argv[5]) if len(sys.argv)>5 else 4
    parts=max(n,(b-a)//900);e=[a+(b-a)*i//parts for i in range(parts+1)]
    with Pool(n) as p:p.map(worker,[(H,modes,e[i],e[i+1],i) for i in range(parts)],chunksize=1)
    for m in modes:
        l=f'{D}/work/{m}_{H}.txt';open(l,'w').write(''.join(f"file 'seg_{m}_{H}_{i:02d}.mp4'\n" for i in range(parts)));subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',l,'-c','copy',f'{D}/work/video_{m}_{H}.mp4'],check=True)
    print('done')
