// contact sheet for review: node shots.js page.html "query" t1,t2,...  out.png
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const [,,pg,q,ts,out,w='960']=process.argv;const W=+w,H=W*9/16,d=fs.mkdtempSync(os.tmpdir()+'/sh-');const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));
await p.goto('file://'+path.resolve(pg)+'?render=1&t=0&'+q);await p.waitForTimeout(800);const L=ts.split(',');let i=0;for(const t of L){await p.evaluate(t=>render(t),+t);await p.screenshot({path:`${d}/${String(i++).padStart(3,'0')}.png`})}
await b.close();const c=Math.min(3,L.length);execFileSync('ffmpeg',['-v','error','-y','-i',d+'/%03d.png','-vf',`tile=${c}x${Math.ceil(L.length/c)}`,'-frames:v','1',out])})()
