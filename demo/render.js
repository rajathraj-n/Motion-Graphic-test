// Render a demo page to MP4.  Usage: node render.js [page.html] [height=720] [workers=4]
// Needs Playwright (Chromium) and ffmpeg. Frames are rendered in parallel chunks, then joined.
const {chromium}=require('playwright');const {spawn,execFileSync}=require('child_process');const path=require('path');const fs=require('fs');
const page=process.argv[2]||'racknap-storefront-text-nologo.html',H=+(process.argv[3]||720),W=Math.round(H*16/9),N=+(process.argv[4]||4),FPS=30,Q=process.argv[5]||'',SUF=process.argv[6]||'';
const html=path.join(__dirname,page),out=path.join(__dirname,page.replace(/\.html$/,'')+`${SUF}-${H}p.mp4`),tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'rnd-'));
async function chunk(k,from,to){const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});
 await p.goto('file://'+html+'?render=1&t=0'+(Q?'&'+Q:''));await p.waitForTimeout(800);
 const f=path.join(tmp,`part${k}.mp4`);const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',''+FPS,'-i','-','-vf','format=gbrp,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','medium','-crf',H>=2160?'20':'18','-pix_fmt','yuv420p',f],{stdio:['pipe','inherit','inherit']});
 for(let i=from;i<to;i++){await p.evaluate(t=>render(t),i/FPS);const buf=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if((i-from)%300===0)console.log(`worker ${k}: ${i-from}/${to-from}`)}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();return f}
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+html+'?render=1');const dur=await p.evaluate(()=>DURATION);await b.close();
 const n=Math.round(dur*FPS),per=Math.ceil(n/N);const parts=await Promise.all([...Array(N)].map((_,k)=>chunk(k,k*per,Math.min(n,(k+1)*per))));
 fs.writeFileSync(path.join(tmp,'list.txt'),parts.map(f=>`file '${f}'`).join('\n'));
 execFileSync('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',path.join(tmp,'list.txt'),'-c','copy','-movflags','+faststart',out]);
 fs.rmSync(tmp,{recursive:true});console.log('wrote',out,`${n} frames, ${dur}s`)})();
