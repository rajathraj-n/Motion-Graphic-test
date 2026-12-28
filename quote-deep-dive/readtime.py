"""Readable time in work/plan.json: python3 readtime.py [folder]. Client's rule: 0.3 s per word at full strength, never under 2.5 s."""
import json,sys
P=json.load(open((sys.argv[1] if len(sys.argv)>1 else '.')+'/work/plan.json'));f=lambda s:'%d:%04.1f'%(s//60,s%60);bad=0
def rep(n,L):
    global bad;q=[x for x in L if x[0]<x[1]-.05];bad+=len(q);print(f'{n}: {len(L)}, shortest {min(x[0] for x in L):.1f} s, too short {len(q)}',q[:12])
W=lambda *s:len(' '.join(s).split());ch=P['chapters']
rep('cards',[(round(d-.95-(1.0 if c==0 else .8),2),max(2.5,.3*(7+sum(W(x[1]) for x in ch) if c==0 else 4+W(*ch[c][1:]))),f(a),ch[c][1]) for a,d,c in P['cards']]+[(P['endc']-.35-.8-.5,3.6,f(P['end']),'closing card')])
rep('captions',[(round(b-a-.45,1),max(2.5,.3*W(*cap)),f(a),cap[1]) for a,b,_,cap in P['caps']])
rep('highlights',[(round(b-a-.4,2),2.5,f(a)) for a,b,_ in P['hls']])
Z=P['zooms']+[[P['end'],None]];rep('zooms',[(round(b[0]-a[0]-.95,2),2.5,f(a[0])) for a,b in zip(Z,Z[1:]) if a[1]])
print('total',f(P['total']),'OK' if not bad else f'{bad} TOO SHORT')
