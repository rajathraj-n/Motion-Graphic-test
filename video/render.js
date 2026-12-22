// node render.js stills 1,2,3 out.png  |  node render.js frames <dir> [workers]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const FPS=30,DUR=102,url='file://'+path.join(__dirname,'index.html')+'?render=1';
async function open(b,s){const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:s});p.on('pageerror',e=>{console.error('PAGE ERROR',e.message);process.exitCode=1;});await p.goto(url);await p.evaluate(()=>window.ready);return p;}
(async()=>{const [,,mode,a,c]=process.argv,b=await chromium.launch();
 if(mode=='stills'){const p=await open(b,1),d=fs.mkdtempSync('/tmp/st'),ts=a.split(',');let i=0;for(const t of ts){await p.evaluate(t=>seek(t),+t);await p.screenshot({path:`${d}/${String(i++).padStart(3,'0')}.png`});}
  const cols=ts.length>4?3:2;execFileSync('ffmpeg',['-v','error','-y','-i',d+'/%03d.png','-vf',`scale=${cols==3?660:960}:-1,tile=${cols}x${Math.ceil(ts.length/cols)}:padding=4`,'-frames:v','1',c]);}
 else{fs.mkdirSync(a,{recursive:true});const W=+(c||4),N=FPS*DUR;await Promise.all([...Array(W)].map(async(_,w)=>{const bb=await chromium.launch(),p=await open(bb,2);for(let f=w;f<N;f+=W){await p.evaluate(t=>seek(t),f/FPS);await p.screenshot({path:`${a}/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:94});}await bb.close();}));}
 await b.close();})();
