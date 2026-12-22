// Renders the timeline between the two logo animations to a silent MP4.
// Usage: node render.js <height> <text 1|0> <out.mp4> [workers=4]
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),path=require('path'),fs=require('fs'),os=require('os');
const H=+process.argv[2],W=Math.round(H*16/9),V=process.argv[3],out=process.argv[4],N=+(process.argv[5]||4),FPS=30,A=Math.round(3.4*FPS),Z=Math.round(88.8*FPS),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rnd-'));
async function chunk(k,from,to){const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>{console.error(e);process.exit(1)});
 await p.goto('file://'+path.join(__dirname,'quote-to-order.html')+'?render=1&t=0&text='+V);await p.evaluate(()=>READY);
 const f=path.join(tmp,`part${k}.mp4`),ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',''+FPS,'-i','-','-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p',f],{stdio:['pipe','inherit','inherit']});
 for(let i=from;i<to;i++){await p.evaluate(t=>render(t),i/FPS);const s=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r));if((i-from)%100===0)console.log(`worker ${k}: ${i-from}/${to-from}`)}
 ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code)throw Error('ffmpeg '+code);await b.close();return f}
(async()=>{const per=Math.ceil((Z-A)/N),parts=await Promise.all([...Array(N)].map((_,k)=>chunk(k,A+k*per,Math.min(Z,A+(k+1)*per))));
 fs.writeFileSync(path.join(tmp,'list.txt'),parts.map(f=>`file '${f}'`).join('\n'));
 execFileSync('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',path.join(tmp,'list.txt'),'-c','copy',out]);fs.rmSync(tmp,{recursive:true});console.log('wrote',out)})().catch(e=>{console.error(e);process.exit(1)});
