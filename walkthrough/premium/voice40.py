"""Voice-over for the 40 s preview. Usage: python3 voice40.py <kokoro dir>"""
import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/..');os.makedirs(H+'/../work/voice',exist_ok=True)
import voice
L=["This is Racknap Easy. One workspace for everything you sell.","Start on the dashboard. {1} Revenue, customers, renewals, and margin, in one view.","{1} Three renewals are due this month. {2} And anything that's stuck is already on your list.","Now, from quote to cash.","Lakeshore Realty wants twenty Copilot licenses. {1} Add a five percent discount, {2} and see your margin before you send it.","When they accept, the quote {1} becomes an order, {2} a subscription, {3} and an invoice. {4} Nothing is typed twice."]
voice.init();r=[voice.make(x) for x in L];json.dump(r,open(H+'/work/voice.json','w'),indent=1)
for x in r:print(x['dur'],x['marks'],x['text'][:40])
