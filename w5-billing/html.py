"""Packs player.html, the screens, the sound and the fonts into one file: final/W5 Order to invoice to payment.html"""
import json,base64,subprocess,io,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from fontTools import subset
from fontTools.ttLib import TTFont
os.chdir(os.path.dirname(os.path.abspath(__file__)));b=lambda x:base64.b64encode(x).decode();P=json.load(open('work/plan.json'))
def im(i):
    o=io.BytesIO();Image.open(f'work/plates/{i}.jpg').resize((1800,1012),Image.LANCZOS).save(o,'WEBP',quality=80,method=4);return i,b(o.getvalue())
with ThreadPoolExecutor(2) as e:I=dict(e.map(im,sorted({p[1] for p in P['plates']})))
def font(n):
    f=TTFont(f'assets/fonts/{n}.ttf');s=subset.Subsetter(subset.Options(layout_features=['kern','liga']));s.populate(unicodes=list(range(32,127))+[0xb7,0x2019]);s.subset(f);f.flavor=None;o=io.BytesIO();f.save(o)
    return "@font-face{font-family:%s;font-weight:100 900;src:url(data:font/ttf;base64,%s)}"%(n,b(o.getvalue()))
subprocess.run('ffmpeg -y -v error -i work/mix.wav -b:a 128k work/mix.mp3',shell=True,check=True)
h=open('player.html').read()
for k,v in {'/*FONTS*/':font('Montserrat')+font('Archivo'),'/*PLAN*/0':json.dumps(P),'/*IMAGES*/0':json.dumps(I),'/*AUDIO*/0':json.dumps(b(open('work/mix.mp3','rb').read())),'/*LOGO*/0':json.dumps(b(open('assets/racknap-logo-animation.mp4','rb').read()))}.items():assert h.count(k)==1,k;h=h.replace(k,v)
f='final/W5 Order to invoice to payment.html';open(f,'w').write(h);print(len(I),'screens',round(len(h)/1e6,1),'MB')
