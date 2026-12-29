"""Writes final/SCRIPT.md from script.js and work/plan.json."""
import json,re,subprocess
P=json.load(open('work/plan.json'));s=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./script.js").map(c=>({ch:c.ch,line:c.line,b:c.beats.map(b=>[b.say,b.cap])}))))']))
f=lambda t:'%d:%02d'%(t//60,int(t)%60);c=lambda t:re.sub(r'\s+',' ',re.sub(r'\{\d\}','',t)).strip().replace('P I M','PIM').replace('N C E','NCE').replace('T D Synnex','TD SYNNEX')
o=['# W11 Integrations & vendor connections: voice-over script','',f'Length {f(P["total"])}. Six chapters.','']
for h,(t,_,_l) in zip(s,P['chapters']):
    o+=[f'## {f(t)} {h["ch"]}',f'*{h["line"]}*','']
    for say,cap in h['b']:o+=[f'**{cap[1]}** ({cap[2]})','',c(say),'']
open('final/SCRIPT.md','w').write('\n'.join(o))
