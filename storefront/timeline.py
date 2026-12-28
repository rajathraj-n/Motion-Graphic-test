"""Turns work/timeline.json (screens) + work/voice.json (speech) into work/plan.json: every event with an absolute time."""
import json,os,math,re
D=os.path.dirname(os.path.abspath(__file__))
T=json.load(open(D+'/work/timeline.json'));V=json.load(open(D+'/work/voice.json'));W,H=T['W'],T['H']
LOGO=3.4;XF=.6            # logo dissolves into the first card at 3.4 s
HL,ZM=2.9,3.45             # readable time: a highlight stays 2.5 s at full strength, a zoom 2.5 s after it arrives
words=lambda *s:len(' '.join(s).split())
def cardlen(ci,c):         # readable time: 0.3 s per word at full strength, never under 2.5 s, plus the fades
    if ci==0:return round(max(2.5,.3*(7+sum(words(x['name']) for x in T['chapters'])))+1.95,2)
    return round(max(2.5,.3*(4+words(c['name'],c['line'])))+1.75,2)
ENDC=5.6                   # closing card: 3.9 s readable
hold=dict(h=-9,z=-9)
P=dict(picks=[],drops=[],plates=[],moves=[],clicks=[],hls=[],zooms=[],caps=[],cards=[],cuts=[],urls=[],vo=[],hide=[],chapters=[],flags=[])
def view(z):
    if z is None:return 0,0,W,H
    cx,cy,s=z;return cx-W/2/s,cy-H/2/s,W/s,H/s
def ztarget(r):
    if r is None:return None
    s=max(1,min(1.7,.88*W/r[2],.86*H/r[3]))
    if s<1.06:return None
    vw,vh=W/s,H/s;cx=min(max(r[0]+r[2]/2,vw/2),W-vw/2);cy=min(max(r[1]+r[3]/2,vh/2),H-vh/2);return [round(cx,2),round(cy,2),round(s,4)]
cur=dict(x=W*.55,y=H*.6,z=None)
def inside(x,y,z,m=14):
    a,b,w,h=view(z);return a+m<=x<=a+w-m and b+m<=y<=b+h-m
def setz(t,z):
    if z!=cur['z']:hold['z']=t if z else -9;P['zooms'].append([round(t,3),z]);cur['z']=z
def lead(ev):  # time between a step starting and its first visible result
    t=0
    for e in ev:
        if e['k']=='move':t+=mdur(e)+.1
        elif e['k'] in('click','plate','cut','scroll','hl','type','drag'):return t
    return max(0,t-.3)
def mdur(e):return min(.95,.42+math.hypot(e['x']-cur['x'],e['y']-cur['y'])/1500)
def play(ev,t):
    for e in ev:
        k=e['k']
        if k in('click','plate','cut','scroll','type','hl','drag'):t=max(t,hold['h']+HL);hold['h']=-9
        if k=='cut' and cur['z']:t=max(t,hold['z']+ZM+.45)
        if k=='zoom' and ztarget(e['r'])!=cur['z']:t=max(t,hold['z']+ZM)
        if k=='move':
            if not inside(e['x'],e['y'],cur['z']):t=max(t,hold['z']+ZM);setz(t,None)
            d=mdur(e)
            if e.get('hover'):t=max(t,hold['h']+HL-d+.06)   # hovering redraws the screen and ends a highlight
            P['moves'].append([round(t,3),round(d,3),cur['x'],cur['y'],e['x'],e['y']]);cur.update(x=e['x'],y=e['y']);t+=d
            if e.get('hover'):P['plates'].append([round(t-.06,3),e['hover'],.12])
            t+=.1
        elif k=='drag':   # frames and cursor share one 30 fps clock, so the block stays under the cursor
            if cur['z']:t=max(t,hold['z']+ZM);setz(t,None);t+=.95
            t=math.ceil(t*30-1e-6)/30;n=len(e['ids']);d=n/30
            P['clicks'].append([round(t,3),cur['x'],cur['y']]);P['picks'].append(round(t,3))
            P['moves'].append([round(t,5),round(d,5),cur['x'],cur['y'],e['x'],e['y']]);cur.update(x=e['x'],y=e['y'])
            for i,p in enumerate(e['ids']):P['plates'].append([round(t+(i+1)/30-.004,4),p,0])
            t+=d+.16;P['clicks'].append([round(t,3),cur['x'],cur['y']]);P['drops'].append(round(t,3));P['plates'].append([round(t+.05,3),e['id'],.2]);t+=.65
        elif k=='click':P['clicks'].append([round(t,3),cur['x'],cur['y']]);P['plates'].append([round(t+.08,3),e['id'],.18]);t+=.42
        elif k=='plate':
            P['plates'].append([round(t,3),e['id'],e['fade']]);t+=.3
            if e.get('url'):P['urls'].append([t,e['url']])
        elif k=='cut':
            P['cuts'].append(round(t,3));setz(t-.45,None);P['plates'].append([round(t+.45,3),e['id'],0])
            if e.get('url'):P['urls'].append([round(t+.45,3),e['url']])
            t+=1.0
        elif k=='scroll':
            n=len(e['ids']);d=max(.7,n/24)
            for i,p in enumerate(e['ids']):P['plates'].append([round(t+d*i/n,3),p,0])
            t+=d+.1
        elif k=='type':
            n=len(e['ids']);dt=min(.085,1.9/n) if n>12 else .085;P['hide'].append([round(t,3),1])
            for i,p in enumerate(e['ids']):P['plates'].append([round(t+dt*i,3),p,0])
            t+=dt*n+.12
        elif k=='hl':
            a,b,w,h=view(cur['z']);r=e['r']
            if not(a-2<=r[0] and r[0]+min(r[2],W*.9)<=a+w+2 and b-2<=r[1] and r[1]+min(r[3],H*.7)<=b+h+2):t=max(t,hold['z']+ZM);setz(t,None)
            P['hls'].append([round(t,3),0,r]);hold['h']=t;t+=.35
        elif k=='zoom':setz(t,ztarget(e['r']));t+=.25
    return t
t=LOGO;P['plates'].append([0,T['start'],0]);P['urls'].append([0,'app.racknapeasy.com']);lags=[]
for ci,c in enumerate(T['chapters']):
    d=cardlen(ci,c);P['cards'].append([round(t,3),d,ci]);P['chapters'].append([round(t if ci else 0,3),c['name'],c['line']])
    if ci:setz(t+.3,None)
    aud=t+(.9 if ci else 1.3);vis=t+d-.3      # the first sentence is spoken over the card
    for bi,b in enumerate(c['beats']):
        sents=V[ci][bi];steps=b['steps'];n=sum(len(s['marks']) for s in sents);done=0;P['caps'].append([round(max(aud,t+d-.35 if bi==0 else 0),3),0,ci,b['cap']])
        for s in sents:
            st=aud
            ms=sorted(s['marks'].items(),key=lambda m:int(m[0]))
            if ms:   # wait for the picture if it is still busy
                k,m=ms[0];need=vis+lead(steps[int(k)-1])-.35
                st=max(st,min(need-m,vis+.2) if m<.2 else need-m)
            P['vo'].append([round(st,3),s['file'],s['dur'],s['text']])
            for k,m in ms:
                ev=steps[int(k)-1];go=max(vis,st+m-lead(ev)+.05);lags.append((round(go+lead(ev)-(st+m),2),c['name'],b['cap'][1],k));
                vis=play(ev,go);done=max(done,int(k))
            aud=st+s['dur']+.4
        for ev in steps[done:]:vis=play(ev,max(vis+1.2,aud-.2))
        aud=max(aud+.32,vis-.1);vis=max(vis,aud-.6)
    t=max(aud-.1,vis,hold['h']+HL,hold['z']+ZM-.3)+.25;hold.update(h=-9)
P['end']=round(t,3);P['endc']=ENDC;P['total']=round(t+ENDC+6.0,3)   # end card, then the logo held to the end
for i,h in enumerate(P['hls']):
    nx=[x[0] for x in P['hls'][i+1:i+2]]+[x[0] for x in P['clicks'] if x[0]>h[0]+.2][:1]+[x for x in P['cuts'] if x>h[0]][:1]+[x[0] for x in P['cards'] if x[0]>h[0]][:1]
    pl=[a for a,_,f in P['plates'] if a>h[0]+.05][:1] if True else []
    h[1]=round(min([h[0]+3.6,t]+nx+pl),3)
for i,x in enumerate(P['caps']):x[1]=round(min([y[0] for y in P['caps'][i+1:i+2]]+[y[0] for y in P['cards'] if y[0]>x[0]+.1][:1]+[t]),3)
P['plates'].sort(key=lambda x:x[0]);json.dump(P,open(D+'/work/plan.json','w'))
if __name__=='__main__':
    f=lambda s:'%d:%02d'%(s//60,s%60)
    print('total',f(P['total']));[print(f(a),n) for a,n,_ in P['chapters']]
    print('late >0.8s:',sorted([l for l in lags if l[0]>.8],reverse=True)[:14])
    gaps=[(round(b[0]-a[0]-a[2],2),f(a[0]),b[3][:40]) for a,b in zip(P['vo'],P['vo'][1:])];print('long pauses:',sorted(gaps,reverse=True)[:12])
