"""Reading-time check (client's rule): text still and fully visible >= 0.3 s per word and >= 2.5 s; every zoomed detail and every screen state >= 2.5 s."""
import json,os,re
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/work/plan.json'));f=lambda s:'%d:%04.1f'%(s//60,s%60);bad=0
def need(n):return max(2.5,.3*n)
wc=lambda s:len([w for w in s.split() if re.search(r'\w',w)])
def rep(kind,t,have,want,what):
    global bad
    if have<want-.02:bad+=1;print(f'SHORT {kind:9}{f(t)} {have:.1f}s of {want:.1f}s  {what}')
for a,b,ci,c in P['caps']:rep('caption',a,b-a-.45,need(wc(' '.join(c))),c[1])
for a,d,c in P['cards']:
    n=11 if c==0 else 2+wc(P['chapters'][c][1]+' '+P['chapters'][c][2]);rep('card',a,d-.95-(1.0 if c==0 else .8),need(n),P['chapters'][c][1])
rep('end card',P['end'],P['eg']-1.15,need(12),'')
z=P['zooms']+[[P['end'],None]]
for (a,q),(b,_) in zip(z,z[1:]):
    if q:rep('zoom',a,b-a-.95,2.5,q)
