"""Checks the look: one still per caption, 8 s in, plus the title, a chapter card and the closing card. Usage: python3 stills.py <text|notext> out.png"""
import json,subprocess,sys
P=json.load(open('work/plan.json'))
t=[5.8]+[min(c[0]+8,c[1]-.5) for c in P['caps'][1:]]+[P['cards'][3][0]+2.5,P['end']+3]
subprocess.run(['python3','render.py','still','720',sys.argv[1],sys.argv[2]]+[str(x) for x in t],check=True)
