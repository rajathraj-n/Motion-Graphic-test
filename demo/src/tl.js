/* ---------------- data (from the RackNap Easy page builder) ---------------- */
const PAGES=[['Home','/','Content page',1,'2 days ago'],['Products','/products','Content page',1,'1 week ago'],['Support','/support','Content page',1,'2 weeks ago'],['About us','/about-us','Content page',1,'3 weeks ago'],['Contact us','/contact','Content page',1,'1 month ago'],['Azure for startups','/azure-startups','Landing page',0,'Yesterday']];
document.getElementById('lRows').innerHTML=PAGES.map((p,i)=>`<div class="row" style="top:${i*66}px;height:66px"><div class="cm" style="left:28px;top:23px;font-size:15px">${p[0]}</div><div class="cell" style="left:380px;top:23px;color:#6f6a68">${p[1]}</div><div class="cell" style="left:680px;top:23px">${p[2]}</div><div class="badge ${p[3]?'b-ok':'b-err'}" style="left:850px;top:23px">${p[3]?'Published':'Draft'}</div><div class="cell" style="left:986px;top:23px">${p[4]}</div></div>`).join('');
const LIB=[['Hero banner','Headline, intro, buttons','M3 5h18v10H3zM7 9h7M6 19h12'],['Image + text','Screenshot beside copy','M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6'],['Feature grid','Three benefits with icons','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],['Plans &amp; pricing','Live plans from catalog','M3 12V4h8l10 10-8 8zM7.5 7.5h.01'],['Testimonial','Customer quote','M6 8h4v4c0 3-2 5-4 6M14 8h4v4c0 3-2 5-4 6'],['Call to action','Banner with one button','M4 10v4h3l7 4V6l-7 4zM18 9a4 4 0 0 1 0 6'],['FAQ','Common questions','M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17h.01M9.500 9a2.500 2.500 0 1 1 3.500 2.300c-.6.3-1 .9-1 1.700']];
document.getElementById('lib').innerHTML=LIB.map((l,i)=>`<div class="li" style="top:${48+i*70}px"><svg viewBox="0 0 24 24"><path d="${l[2]}"/></svg><b>${l[0]}</b><span>${l[1]}</span><i id="lh${i}"></i></div>`).join('');
const TICK='<svg viewBox="0 0 13 13"><path d="M2.5 6.5l3 3 5-6"/></svg>';
const NAVP=[['Microsoft 365 for Business','Draft',0],['Home','Published',1],['Products','Published',1],['Support','Published',1],['About us','Published',0],['Contact us','Published',0]];
document.getElementById('nRows').innerHTML=NAVP.map((n,i)=>`<div class="nr" style="top:${116+i*74}px"><div class="hi" id="nh${i}"></div><div class="cb"><i id="nk${i}" style="opacity:${n[2]}">${TICK}</i></div>${n[0]}<em>${n[1]}</em></div>`).join('');

//=====TIMELINE
/* ---------------- TIMELINE ---------------- */
set('#black',0,{opacity:0});
['#h1','#h2','#h3','#o1','#o2','#shade','#stepper','#cursor','#toast1','#toast2','#toast3','#tag2','#cta','#wipeO','#wipeW','#logoB','#lNew','#pBuild','#kHero','#kPlans','#kFeat','#kCta','#kFoot','#hDark','#n365','#nCon','#sheet','#bk1','#bk2','#mAdd','#mPub','#live','#iHero','#bdPub','#dl','#dzOn','#r1','#r2','#r3','#ckS','#spGo','#g0','#g1','#g2','#g3','#g4','#sHero','#sPlans','#sFeat','#sCta','#nk0','#nk5'].forEach(s=>set(s,0,{opacity:0}));
for(let i=0;i<=6;i++)set('#c'+i,0,{opacity:0});for(let i=1;i<=5;i++){set('#sl'+i,0,{opacity:0});set('#sb'+i,0,{w:0})}
['#ow1','#ow2','#ow3','#ow4','#ow5','#aRing','#aRk','#aEasy','#aTag','#bRing','#bRk','#bEasy','#bTag','#aGlow'].forEach(s=>set(s,0,{opacity:0}));
set('#device',0,{opacity:0});
tw('#glowA',0,100,{x:[0,260],y:[0,-140]},'lin');tw('#glowB',0,100,{x:[0,-280],y:[0,160]},'lin');tw('#grid',0,100,{s:[1,1.15]},'lin');

// LOGO INTRO (replaced by the client logo animation in the final cut)
tw('#logoA',0,4,{s:[.92,1]},'lin');logoBuild('a',.2);tw('#logoA',3.4,.5,{opacity:[1,0],blur:[0,24]},'in');

// HOOK 4.3 - 11.5
blurIn('#h1',4.3,.8,{b:40,s:1.4,ls:.05});tw('#h1 .o',5.3,.45,{opacity:[0,1]},'soft');smearOut('#h1',6.6);
blurIn('#h2',6.95,.75,{b:34,s:1.18});tw('#h2 .o',7.8,.45,{opacity:[0,1]},'soft');smearOut('#h2',9.0);
blurIn('#h3',9.35,.7,{b:30,s:1.1});tw('#h3',11.1,.4,{opacity:[1,0],blur:[0,20],s:[1,.92]},'in');

// STOREFRONT PAGES 11.4 - 19
CAM={S:1.9,ux:1100,uy:300,cx:1500,cy:420,rx:18,ry:-38};cam(0,0,{});
tw('#device',11.4,.5,{opacity:[0,1]},'soft');tw('#device',11.4,1.1,{blur:[18,0]});
cam(11.4,1.7,{S:.8,ux:720,uy:470,cx:960,cy:545,rx:0,ry:0},'out');
cam(13.2,.9,{S:.74,cx:1250,cy:560,rx:2,ry:-7});fadeIn('#shade',13.2,.7);capIn(0,13.5);
cam(14.6,1.5,{S:.98,ux:640,uy:300+SY});cam(16.6,1.7,{S:.96,ux:800,uy:320+SY});
set('#cursor',0,{x:C.x,y:C.y});fadeIn('#cursor',18.0,.25);capOut(0,18.9);fadeIn('#stepper',19.0,.5);

// STEP 1 create  B=19.2
let B=19.2;capIn(1,B);
mv(B-.2,1.0,1336,123);click(B+1.1,'#bAdd');
fadeIn('#bk1',B+1.2,.3);tw('#mAdd',B+1.2,.4,{opacity:[0,1],s:[.95,1],y:[16,0]});cam(B+1.2,1.0,{S:.96,ux:730,uy:450+SY});
mv(B+1.7,.6,640,323);click(B+2.4);fadeIn('#r3',B+2.4,.15);typeIn('#tName',B+2.6,1.7,'Microsoft 365 for Business');typeIn('#tSlug',B+2.75,1.7,'microsoft-365-for-business');fadeOut('#r3',B+4.7,.15);
mv(B+4.7,.6,850,496);click(B+5.4);tw('#ptPill',B+5.42,.35,{x:[0,263]},'inout');
mv(B+6.2,.7,890,696);click(B+7.2,'#bCreate');
tw('#mAdd',B+7.35,.3,{opacity:[1,0],s:[1,.96]},'in');fadeOut('#bk1',B+7.4,.3);fadeOut('#pList',B+7.5,.35);fadeIn('#pBuild',B+7.45,.4);fadeOut('#crL',B+7.45,.2);fadeIn('#crB',B+7.45,.2);
cam(B+7.4,1.2,{S:.78,ux:760,uy:470});

// STEP 2 build  B=28.2
B=28.2;capOut(1,B-.1);capIn(2,B+.2);
const OR=2;/* block drag: library item -> page */
cam(B+.2,1.2,{S:.95,ux:505,cx:1195,uy:440+SY,ry:-5});
function drag(g,t,d,x0,y0,x1,y1){mv(t-.75,.6,x0,y0);tw('#cursor',t,.1,{s:[1,.85]});tw(g,t+.05,.2,{opacity:[0,1]});tw(g,t+.25,d,{x:[x0,x1],y:[y0,y1],rz:[-3,-3]},'inout');set(g,0,{x:x0,y:y0,rz:-3});tw('#cursor',t+.25,d,{x:[x0,x1],y:[y0,y1]},'inout');C={x:x1,y:y1};const e=t+.25+d+.1;tw(g,e,.2,{opacity:[1,0],s:[1,.9]},'soft');tw('#cursor',e,.15,{s:[.85,1]});return e}
function land(k,s,t,y){tw(k,t,.55,{opacity:[0,1],y:[y+46,y]});tw(s,t,.2,{opacity:[0,1]});tw(s,t+1.0,.35,{opacity:[1,0]},'soft')}
const line=(t0,t1,y)=>{set('#dl',t0-.01,{y});fadeIn('#dl',t0,.2);fadeOut('#dl',t1,.12)};
const libY=i=>172+48+i*70+30-48;
const LY=i=>124+48+i*70+30;
let e=(fadeIn('#lh0',B+1.3,.15),drag('#g0',B+1.75,1.0,366,LY(0),800,330));fadeOut('#lh0',e,.2);fadeIn('#dzOn',B+2.3,.25);
land('#kHero','#sHero',e,76);fadeOut('#dz',e,.15);tw('#kFoot',e,.5,{opacity:[0,1]});set('#kFoot',0,{y:406});
fadeIn('#lh3',B+4.6,.15);e=drag('#g1',B+5.05,1.0,366,LY(3),800,440);fadeOut('#lh3',e,.2);line(B+5.6,e,410);
land('#kPlans','#sPlans',e,406);tw('#kFoot',e,.5,{y:[406,836]});
cam(B+6.6,1.1,{uy:520+SY},'soft');
fadeIn('#lh2',B+7.8,.15);e=drag('#g2',B+8.25,1.0,366,LY(2),800,690);fadeOut('#lh2',e,.2);line(B+8.8,e,840);
land('#kFeat','#sFeat',e,836);tw('#kFoot',e,.5,{y:[836,1136]});
/* move the feature grid above the plans */
mv(B+10.3,.55,560,690);tw('#sFeat',B+10.7,.2,{opacity:[0,1]});
e=drag('#g3',B+11.6,1.0,560,690,640,424);tw('#kFeat',B+11.7,.25,{opacity:[1,.35]});line(B+12.2,e,410);
tw('#kFeat',e,.6,{y:[836,406],opacity:[.35,1]},'inout');tw('#kPlans',e,.6,{y:[406,706]},'inout');fadeOut('#sFeat',e+.9,.3);
/* call to action at the end, page scrolls */
fadeIn('#lh5',B+13.9,.15);tw('#pgIn',B+14.4,1.0,{y:[0,-213]},'inout');e=drag('#g4',B+14.35,1.0,366,LY(5),800,730);fadeOut('#lh5',e,.2);line(B+15.0,e,1132);
land('#kCta','#sCta',e,1136);tw('#kFoot',e,.5,{y:[1136,1356]});

// STEP 3 customize  B=46.2
B=46.2;capOut(2,B-.1);capIn(3,B+.2);tw('#pgIn',B+.1,.9,{y:[-213,0]},'inout');
set('.hh:not(#lvIn .hh)',0,{type:'Cloud software for every business'});set('#tHead',0,{type:'Cloud software for every business'});
set('#tBtn',0,{type:'Browse plans'});set('#kHero .hb',0,{type:'Browse plans'});
mv(B+.3,.9,700,270);click(B+1.4);fadeIn('#sHero',B+1.4,.2);fadeIn('#iHero',B+1.45,.3);
cam(B+1.6,1.1,{S:1.06,ux:985,cx:1425,uy:380+SY,ry:-6});
mv(B+2.0,.8,1310,250);click(B+2.9);fadeIn('#r1',B+2.9,.15);
{const s='Microsoft 365, provisioned in minutes';for(const q of ['#kHero .hh','#tHead']){set(q,B+3.15,{type:' '});tw(q,B+3.25,1.9,{type:['',s]},'lin')}}
fadeOut('#r1',B+5.4,.15);
mv(B+5.4,.7,1261,553);click(B+6.2);tw('#swR',B+6.22,.35,{x:[0,44]},'inout');tw('#hDark',B+6.25,.6,{opacity:[0,1]},'soft');
mv(B+7.0,.6,1310,467);click(B+7.7);fadeIn('#r2',B+7.7,.15);
for(const q of ['#kHero .hb','#tBtn']){set(q,B+7.9,{type:' '});tw(q,B+8.0,1.0,{type:['','See plans & pricing']},'lin')}
fadeOut('#r2',B+9.2,.15);cam(B+9.0,1.0,{S:.98,ux:960,uy:450,ry:-5});
mv(B+9.3,.7,1240,95);click(B+10.1,'#bSave');tw('#toast1',B+10.2,.35,{opacity:[0,1],y:[20,0]});fadeOut('#toast1',B+11.4,.25);fadeOut('#sHero',B+10.3,.3);

// STEP 4 navigation  B=57.8
B=57.8;capOut(3,B-.1);capIn(4,B+.2);
cam(B,.9,{S:.86,ux:760,cx:1330,uy:440+SY});
mv(B+.1,1.0,284,95);click(B+1.2,'#bBack');
set('#lNew',B+1.1,{opacity:1});set('#lRows',B+1.1,{y:66});
fadeOut('#pBuild',B+1.3,.3);fadeIn('#pList',B+1.25,.3);fadeOut('#crB',B+1.3,.2);fadeIn('#crL',B+1.3,.2);
mv(B+1.8,.9,1080,123);click(B+2.8,'#bNav');
fadeIn('#bk2',B+2.9,.3);tw('#sheet',B+2.9,.5,{opacity:[0,1],x:[540,0]});cam(B+2.9,1.1,{S:1.06,ux:1170,cx:1420,uy:400+SY,ry:-5});
mv(B+3.4,.9,961,147);click(B+4.5);tw('#nk0',B+4.52,.25,{opacity:[0,1],s:[.5,1]},'back');fadeIn('#nh0',B+4.5,.2);
mv(B+5.1,.8,961,517);click(B+6.0);tw('#nk5',B+6.02,.25,{opacity:[0,1],s:[.5,1]},'back');fadeIn('#nh5',B+6.0,.2);
cam(B+6.2,1.0,{uy:560+SY});
mv(B+6.6,.8,1323,856);click(B+7.6,'#bNSave');
tw('#sheet',B+7.8,.4,{opacity:[1,0],x:[0,540]},'in');fadeOut('#bk2',B+7.9,.3);tw('#toast2',B+8.0,.35,{opacity:[0,1],y:[20,0]});fadeOut('#toast2',B+9.4,.25);
set('#nCon',B+8.5,{opacity:1});
cam(B+7.9,1.0,{S:.86,ux:800,cx:1330,uy:440+SY});
mv(B+8.3,.8,640,277);click(B+9.3);
fadeIn('#pBuild',B+9.4,.35);fadeOut('#pList',B+9.45,.35);fadeOut('#crL',B+9.4,.2);fadeIn('#crB',B+9.4,.2);

// STEP 5 publish  B=68.0
B=68.0;capOut(4,B-.1);capIn(5,B+.2);
cam(B,1.0,{S:.98,ux:950,cx:1400,uy:350+SY});mv(B+.2,.8,1360,95);click(B+1.1,'#bPub');
fadeIn('#bk1',B+1.2,.3);tw('#mPub',B+1.2,.4,{opacity:[0,1],s:[.95,1],y:[16,0]});cam(B+1.2,.9,{S:1.0,ux:720,cx:1300,uy:430+SY});
mv(B+1.8,.6,514,474);click(B+2.5);tw('#ckS',B+2.52,.25,{opacity:[0,1],s:[.5,1]},'back');
mv(B+2.8,.6,886,584);click(B+3.6,'#bGo');
fadeOut('#goTxt',B+3.65,.12);fadeIn('#spGo',B+3.65,.1);tw('#spGo',B+3.65,.8,{rz:[0,500]},'lin');
tw('#mPub',B+4.4,.3,{opacity:[1,0],s:[1,.96]},'in');fadeOut('#bk1',B+4.45,.3);
tw('#bdPub',B+4.7,.35,{opacity:[0,1],s:[.6,1]},'back');tw('#n365',B+4.8,.5,{opacity:[0,1],y:[-14,0]},'back');tw('#toast3',B+4.7,.35,{opacity:[0,1],y:[20,0]});
cam(B+4.4,1.0,{S:.96,ux:940,cx:1390,uy:460});fadeOut('#cursor',B+5.0,.3);fadeOut('#toast3',B+6.2,.25);

// RESULT  B=74.6
B=74.6;capOut(5,B-.1);capIn(6,B+.2);
cam(B-.3,1.1,{S:.8,ux:720,uy:470,cx:1330,cy:560,rx:2,ry:-7});
fadeIn('#live',B,.45);fadeOut('#url1',B,.3);fadeIn('#url2',B,.3);
cam(B+1.0,5.4,{S:.86,uy:490,rx:3,ry:-9},'soft');
tw('#lvIn',B+2.0,1.6,{y:[0,-330]},'inout');tw('#lvIn',B+4.2,1.3,{y:[-330,-500]},'inout');
tw('#vF',B+.35,.8,{opacity:[0,1],y:[50,0]});tw('#vP',B+1.9,.9,{opacity:[0,1],y:[60,0]});

// OUTRO  B=81.3
B=81.3;capOut(6,B);fadeOut('#stepper',B,.3);fadeOut('#shade',B+.1,.4);
tw('#device',B+.1,.6,{opacity:[1,0],blur:[0,24]},'in');cam(B+.1,.7,{S:.55,cx:1300,cy:600,ry:-25},'in');
set('#o1',B+.5,{opacity:1});['#ow1','#ow2','#ow3','#ow4','#ow5'].forEach((s,i)=>tw(s,B+.6+i*.32,.55,{opacity:[0,1],blur:[22,0],y:[30,0]}));
tw('#ow5o',B+2.4,.4,{opacity:[0,1]},'soft');tw('#o1',B+3.6,.35,{opacity:[1,0],blur:[0,20],s:[1,1.08]},'in');
blurIn('#o2',B+4.0,.8,{b:34,s:1.15});smearOut('#o2',B+6.3);

