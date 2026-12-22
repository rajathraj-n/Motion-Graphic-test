import re,sys
import os
S=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(S+'d2-base.html').read()
ni=re.findall(r'<div class="ni" style="top:(\d+)px[^>]*>(<svg.*?</svg>)([^<]*)</div>',s)
pick={n.strip():v for _,v,n in ni}
names=['Dashboard','Accounts','Subscriptions','Marketing','Billing','Support','Reports','Settings']
tops=[13,60,107,154,201,248,295,342]
nav='\n        '.join(f'<div class="ni" style="top:{t}px{";font-weight:600" if n=="Settings" else ""}">{pick[n]}{n}</div>' for n,t in zip(names,tops))
ART=''.join(f'<div class="abs" style="left:{i%3*112}px;top:{i//3*112}px;width:98px;height:98px;border-radius:18px;background:var(--tl);border:1px solid var(--tb)"><svg class="abs" style="left:29px;top:29px" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="{p}"/></svg></div>' for i,(p,c) in enumerate([('M3 5h18v14H3zM3 6l9 7 9-7','#F06023'),('M4 5h16v15H4zM4 10h16M9 3v4M15 3v4','#d0480f'),('M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.500 4.500 0 0 1 0 9z','#F06023'),('M4 5h16v11H10l-5 4z','#d0480f'),('M6 3h8l4 4v14H6zM14 3v4h4','#F06023'),('M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z','#d0480f')]))
def hero(cls,live=False):
    h='Microsoft 365, provisioned in minutes' if live else ''; b='See plans &amp; pricing' if live else ''
    return f'<div class="hero {cls}"><div class="abs" style="left:56px;top:44px;height:32px;padding:0 14px;border-radius:16px;border:1px solid var(--tb);background:var(--tl);font:600 14px/30px var(--bd)">Microsoft 365</div><div class="hh abs">{h}</div><div class="abs" style="left:56px;top:200px;width:620px;font:400 18px/1.5 var(--bd);opacity:.78">Buy, provision and manage Microsoft 365 licenses from one storefront.</div><div class="abs" style="left:56px;top:266px;display:flex;gap:12px"><div class="sbtn hb">{b}</div><div class="sbtn alt">Compare plans</div></div><div class="abs" style="left:704px;top:56px">{ART}</div></div>'
IC=['M13 2L4 14h7l-1 8 9-12h-7z','M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6','M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3z']
FE=[('Instant provisioning','Seats are live minutes after checkout.'),('One monthly invoice','All vendors on a single bill.'),('Local support','Real people, same time zone.')]
feat='<div class="ttl" style="top:36px">Why buy from Contoso Cloud</div><div class="stl" style="top:80px">A local partner handles licensing, billing and support.</div>'+''.join(f'<div class="sc" style="left:{56+i*336}px;top:126px;height:140px"><svg class="abs" style="left:22px;top:22px" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#F06023" stroke-width="2" stroke-linejoin="round"><path d="{IC[i]}"/></svg><b style="left:22px;top:62px;font:700 18px var(--hd)">{a}</b><span style="left:22px;top:92px;font:400 15px var(--bd);color:#6f6a68">{b}</span></div>' for i,(a,b) in enumerate(FE))
PL=[('Business Basic','6.00',['Web &amp; mobile Office apps','1 TB OneDrive']),('Business Standard','12.50',['Desktop Office apps','Everything in Basic']),('Business Premium','22.00',['Advanced security','Everything in Standard'])]
plans='<div class="ttl" style="top:38px">Choose your plan</div><div class="stl" style="top:82px">Monthly or annual commitment. Prices per user, excluding tax.</div>'+''.join(f'<div class="sc" style="left:{56+i*336}px;top:136px;height:258px{";border:2px solid var(--or)" if i==1 else ""}"><b style="left:24px;top:26px;font:700 18px var(--hd)">{n}</b><b style="left:24px;top:58px;font:700 34px var(--hd);letter-spacing:-.02em">${p}<small style="font:400 15px var(--bd);color:#6f6a68;letter-spacing:0"> user/month</small></b><span style="left:24px;top:116px;font:400 15px/1.65 var(--bd);color:#4a4240">✓ {f[0]}<br>✓ {f[1]}</span><div class="sbtn {"" if i==1 else "alt2"}" style="position:absolute;left:24px;right:24px;bottom:22px;padding:0;text-align:center">Buy now</div>{"<em>Most popular</em>" if i==1 else ""}</div>' for i,(n,p,f) in enumerate(PL))
cta='<div class="ttl" style="top:46px;color:#fff">Not sure which plan fits?</div><div class="stl" style="top:92px;color:#c9c0bc">Our licensing team replies within one business day.</div><div class="sbtn" style="position:absolute;left:470px;top:140px;width:160px;padding:0;text-align:center">Talk to sales</div>'
def snav(i,links):
    return f'<div class="snav"><div class="slogo"></div><b>Contoso Cloud</b>'+''.join(f'<span {"id="+chr(34)+i+chr(34) if l=="Microsoft 365" and i else ""} style="right:{r}px;{"color:#c2491a;font-weight:600" if l=="Microsoft 365" else ""}">{l}</span>' for l,r in links)+'</div>'
L=[('Home',462),('Products',366),('Support',282),('Contact us',172),('Microsoft 365',44)]
sel=lambda i,n:f'<div class="sel" id="{i}"><u>{n}</u></div>'
page=snav('n365',[('Home',462),('Products',366),('Support',282)]+[('Microsoft 365',44)]).replace('</div>'+'' if 0 else '\0','')
page=page[:-6]+'<span id="nCon" style="right:172px">Contact us</span></div>'
page+=f'<div id="kHero" class="kb" style="height:330px;top:0">{hero("lt")}<div id="hDark" class="abs" style="inset:0">{hero("dk")}</div>{sel("sHero","Hero banner")}</div><div id="kPlans" class="kb" style="height:430px;top:0;background:#fff">{plans}{sel("sPlans","Plans &amp; pricing")}</div><div id="kFeat" class="kb" style="height:300px;top:0;background:#f7f5f4">{feat}{sel("sFeat","Feature grid")}</div><div id="kCta" class="kb" style="height:220px;top:0;background:#211E1E">{cta}{sel("sCta","Call to action")}</div><div id="kFoot" class="kb" style="height:60px;top:0;color:#8a8381;font:400 14px/60px var(--bd);padding:0 56px;background:#fff">© 2026 Contoso Cloud<span style="position:absolute;right:56px">Powered by RackNap Easy</span></div>'
live=snav('',L)+f'<div class="kb" style="top:76px;height:330px">{hero("dk",True)}</div><div id="vF" class="kb" style="top:406px;height:300px;background:#f7f5f4">{feat}</div><div id="vP" class="kb" style="top:706px;height:430px;background:#fff">{plans}</div><div class="kb" style="top:1136px;height:220px;background:#211E1E">{cta}</div>'
SW=''.join(f'<div class="abs" style="left:{20+i*44}px;top:412px;width:34px;height:34px;border-radius:50%;background:{c};border:1px solid #ddd5d1"></div>' for i,c in enumerate(['#ffe3d6','#211E1E','#f1eeec','#fff']))
body=open(S+'body.html').read().replace('@NAV@',nav).replace('@PAGE@',page).replace('@LIVE@',live).replace('${SW}',SW)
css='''
/* D6 storefront */
.wd{position:absolute;top:13px;width:9px;height:9px;border-radius:50%;background:#d8d1ce}
.area{white-space:normal!important;line-height:1.4!important;padding:10px 12px!important}
.input{font-size:14px}
.li{position:absolute;left:14px;width:200px;height:60px;border:1px solid var(--line);border-radius:10px;background:#fff}
.li svg{position:absolute;left:12px;top:14px;padding:6px;width:32px;height:32px;border-radius:8px;background:var(--tint);fill:none;stroke:#c2491a;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
.li b{position:absolute;left:54px;top:12px;font:600 14px var(--bd);white-space:nowrap}.li span{position:absolute;left:54px;top:33px;font:400 11.5px var(--bd);color:var(--muted);white-space:nowrap}
.li i{position:absolute;inset:-1px;border:2px solid var(--or);border-radius:10px;opacity:0}
.ghost{position:absolute;left:14px;top:12px;height:46px;padding:0 20px 0 18px;border-radius:10px;background:#fff;border:2px solid var(--or);font:700 15px/42px var(--bd);box-shadow:0 18px 40px rgba(33,30,30,.28);z-index:48;opacity:0;white-space:nowrap}
.kb{position:absolute;left:0;width:1100px}
.sel{position:absolute;inset:0;border:4px solid var(--or);opacity:0;z-index:4}.sel u{position:absolute;left:0;top:0;height:32px;padding:0 14px;background:var(--or);color:#fff;font:600 17px/30px var(--bd);text-decoration:none}
.snav{position:absolute;left:0;top:0;width:1100px;height:76px;background:#fff;border-bottom:1px solid var(--line);z-index:6}.snav b{position:absolute;left:96px;top:0;font:700 20px/76px var(--hd)}.snav span{position:absolute;top:0;font:500 16px/76px var(--bd);white-space:nowrap}.slogo{position:absolute;left:56px;top:24px;width:28px;height:28px;border-radius:9px 14px 9px 14px;background:var(--or)}
.hero{position:absolute;inset:0;overflow:hidden}.hero.lt{background:linear-gradient(115deg,#fff1ea,#ffd9c7);--tl:#fff;--tb:#f3d9cd}.hero.dk{background:radial-gradient(circle at 85% 40%,#5a2a16,#211E1E 62%);color:#fff;--tl:#2f2928;--tb:#4a3d39}
.hh{left:56px;top:88px;width:600px;font:700 42px/1.16 var(--hd);letter-spacing:-.025em}
.sbtn{height:46px;padding:0 22px;border-radius:9px;background:var(--or);color:#fff;font:600 16px/46px var(--bd);white-space:nowrap;min-width:60px}.sbtn.alt{background:none;border:1.5px solid currentColor;color:inherit;line-height:43px}.sbtn.alt2{background:#fff;color:#211E1E;border:1.5px solid #211E1E;line-height:43px}
.ttl{position:absolute;left:0;right:0;text-align:center;font:700 30px var(--hd);letter-spacing:-.02em}.stl{position:absolute;left:0;right:0;text-align:center;font:400 17px var(--bd);color:#6f6a68}
.sc{position:absolute;width:316px;background:#fff;border:1px solid var(--line);border-radius:14px}.sc b,.sc span{position:absolute;white-space:nowrap}.sc em{position:absolute;right:18px;top:-14px;height:28px;padding:0 12px;border-radius:14px;background:var(--or);color:#fff;font:600 13px/28px var(--bd)}
.nr{position:absolute;left:32px;width:476px;height:62px;border:1px solid var(--line);border-radius:10px;background:#fff;font:600 15px/60px var(--bd);padding-left:56px}.nr .hi{position:absolute;inset:-1px;border:2px solid var(--or);background:rgba(240,96,35,.06);border-radius:10px;opacity:0}
.nr .cb,.opt .cb{left:20px;top:21px;width:19px;height:19px}.nr .cb i svg,.opt .cb i svg{left:1px;top:1px;width:17px;height:17px}.nr em{position:absolute;right:20px;font:400 13px/60px var(--bd);color:var(--muted)}
.opt{position:absolute;left:25px;right:25px;height:70px;border:1px solid var(--line);border-radius:10px}
#shade{background:linear-gradient(90deg,rgba(31,28,27,.98) 0%,rgba(31,28,27,.97) 31%,rgba(31,28,27,.88) 36%,rgba(31,28,27,.45) 42%,rgba(31,28,27,0) 48%)}
'''
head=s[:s.index('</style>')]+css+'</style>'+s[s.index('</style>')+8:]
a=head.index('<div class="hdr">'); b=head.index('<div id="ripples">'); head=head[:a]+body.lstrip()+'      '+head[b:]
a=head.index('  <div id="c0"'); b=head.index('  <div id="wipeO">')
C=[('YOUR STOREFRONT','Every page,<br><em>in one place</em>','Manage storefront pages, navigation and footer from RackNap Easy.'),('STEP 01','Create a <em>page</em>','Name it and the URL fills itself in. Start from a blank canvas.'),('STEP 02','Drag. Drop.<br><em>Done.</em>','Hero, plans, features and more. Every section is a ready-made block.'),('STEP 03','Make it <em>yours</em>','Edit the text and colours. The page updates as you type.'),('STEP 04','Set your <em>navigation</em>','Tick the pages you want in the storefront header, then save.'),('STEP 05','Publish and<br><em>go live</em>','Your page and its menu link go live together.'),('THE RESULT','Ready for<br><em>customers</em>','A branded storefront page with plans your customers can buy.')]
caps='\n'.join(f'  <div id="c{i}" class="cap"><div class="num">{n}</div><h2>{h}</h2><p>{p}</p></div>' for i,(n,h,p) in enumerate(C))
W=['Create','Build','Customize','Navigate','Publish']
caps+='\n  <div id="stepper">'+''.join(f'<div class="st"><div class="bar"><i id="sb{i+1}"></i></div><div class="lab">{w}<b id="sl{i+1}">{w}</b></div></div>' for i,w in enumerate(W))+'</div>\n  <div id="o1" class="big" style="top:480px;font-size:74px">'+' '.join(f'<span id="ow{i+1}">{w}.</span>' for i,w in enumerate(W[:4]))+' <span class="dual" id="ow5">Publish.<span class="o" id="ow5o">Publish.</span></span></div>\n  <div id="o2" class="big" style="top:470px;font-size:92px">Your marketplace. <span class="or">Your brand.</span></div>\n'
head=head[:a]+caps+head[b:]
a=head.index('  <div id="h1"'); b=head.index('  <!-- device -->')
head=head[:a]+'''  <div id="h1" class="big" style="top:474px;font-size:84px">Your branded storefront, <span class="dual">in minutes.<span class="o">in minutes.</span></span></div>
  <div id="h2" class="big" style="top:470px;font-size:92px">No code. <span class="dual">Just drag and drop.<span class="o">Just drag and drop.</span></span></div>
  <div id="h3" class="big" style="top:482px;font-size:76px"><span class="muted">From blank page</span> to live, in five steps.</div>

'''+head[b:]
head=re.sub(r'<span id="url2".*?</span>','<span id="url2" class="abs" style="left:0;right:0;opacity:0">contoso.racknap.com/microsoft-365-for-business</span>',head)
a=head.index('/* ---------------- data'); b=head.index('/* ---------------- timeline engine'); c=head.index('/* ---------------- TIMELINE'); d=head.index('// LOGO END'); e=head.index('const rowY=')
js=open(S+'tl.js').read(); data,tl=js.split('//=====TIMELINE\n')
head=head[:a]+data+head[b:e]+tl+head[d:]
head=head.replace('<title>Racknap Easy | Product demo</title>','<title>D6 Your branded storefront in minutes</title>')
out=S+'../'
open(out+'racknap-storefront.html','w').write(head)
hide='#logoA,#logoB,#wipeO,#wipeW,#tag2,#cta{display:none!important}'
nt='.cap,#stepper,#h1,#h2,#h3,#o1,#o2,#shade{display:none!important}'
open(out+'racknap-storefront-text-nologo.html','w').write(head.replace('</style>',hide+'</style>',1))
open(out+'racknap-storefront-notext-nologo.html','w').write(head.replace('</style>',hide+nt+'</style>',1))
