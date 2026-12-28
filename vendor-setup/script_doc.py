"""Writes final/SCRIPT.md: the narration and captions with their times, from script.js and work/plan.json."""
import json,re,subprocess,os
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/work/plan.json'));S=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("%s/script.js")))'%D]))
f=lambda s:'%d:%02d'%(s//60,s%60);o=['# W2 - Vendor & catalog setup: script','',f"Length {f(P['total'])}. Edit the wording in `script.js`; this file is generated.",''];i=0
for n,c in enumerate(S):
    o+=[f"## {n+1}. {c['ch']}: {c['line']}",'','| Time | On-screen text | Voice-over |','|---|---|---|']
    for b in c['beats']:
        say=re.sub(r'\s+',' ',re.sub(r'\{\d\}','',b['say'])).strip()
        for x,y in (('P I M','PIM'),('C M S','CMS'),('T D Synnex','TD SYNNEX')):say=say.replace(x,y)
        o.append(f"| {f(P['caps'][i][0])} | **{b['cap'][1]}**<br>{b['cap'][2]} | {say} |");i+=1
    o.append('')
open(D+'/final/SCRIPT.md','w').write('\n'.join(o))
