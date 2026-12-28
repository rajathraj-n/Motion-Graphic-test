"""Voice-over for the 45 s review, AW1's voice and wording. python3 voice45.py <kokoro dir>"""
import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/..');import voice
L=["This is Racknap Easy. Six chapters, one connected story.","The dashboard. Your business at a glance.","{1} Across the top: recurring revenue, active customers, renewals due, and gross margin.","The marketplace. Let customers buy.","{1} This is what your customer sees. Your brand, your products, your prices. {2} And Copilot, on the shelf at thirty dollars.","Quote to cash. One deal, from first quote to invoice.","{1} Set twenty licenses. {2} Then try a five percent discount, {3} and watch the margin, before you've sent anything."]
voice.init();r=[voice.make(x) for x in L];json.dump(r,open(H+'/work/voice.json','w'),indent=1)
for x in r:print(x['dur'],x['marks'],x['text'][:50])
