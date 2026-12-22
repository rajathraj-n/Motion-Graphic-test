// Contact sheet of chosen times.  Usage: node check.js out.png [query] t1 t2 ...
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const [out,q,...ts]=process.argv.slice(2),d=fs.mkdtempSync(path.join(os.tmpdir(),'chk-')),b=await chromium.launch(),p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.join(__dirname,'customer-panel.html')+'?render=1&t=0&'+q);await p.evaluate(()=>ready);let i=0;for(const t of ts){await p.evaluate(t=>render(t),+t);await p.screenshot({path:path.join(d,String(i++).padStart(3,'0')+'.png')})}
await b.close();execFileSync('ffmpeg',['-v','error','-y','-i',path.join(d,'%03d.png'),'-vf',`tile=3x${Math.ceil(ts.length/3)}`,'-frames:v','1',out])})();
