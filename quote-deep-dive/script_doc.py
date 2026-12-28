"""Writes final/SCRIPT.md (time, on-screen caption, narration) from the finished timing. Usage: python3 script_doc.py"""
import json,re,subprocess
P=json.load(open('work/plan.json'));f=lambda s:'%d:%02d'%(s//60,s%60)
S=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./script.js").map(c=>[c.ch,c.line,c.beats.map(b=>[b.cap,b.say])])))']))
o=['# W4 Quote management deep dive: script','',f"Length {f(P['total'])}, five chapters, voice-over. Times are from the finished video.",''];i=0
for n,(ch,line,beats) in enumerate(S):
    o+=[f'## {n+1}. {ch} ({f(P["chapters"][n][0])})',f'*{line}*','','| Time | On screen | Narration |','|---|---|---|']
    for cap,say in beats:
        o.append(f"| {f(P['caps'][i][0])} | **{cap[1]}**<br>{cap[2]} | {re.sub(r'{[0-9]} ?','',say)} |");i+=1
    o.append('')
open('final/SCRIPT.md','w').write('\n'.join(o))
