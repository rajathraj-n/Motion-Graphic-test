// Renders racknap-vendor-to-marketplace.html to an MP4 (1920x1080, 30 fps).
// Usage: node render.js   (needs Playwright + ffmpeg)
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
const FPS=30,html=path.join(__dirname,'racknap-vendor-to-marketplace.html'),out=path.join(__dirname,'racknap-vendor-to-marketplace.mp4');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+html+'?render=1&t=0');await p.waitForTimeout(800);
const dur=await p.evaluate(()=>DURATION),n=Math.round(dur*FPS);
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',''+FPS,'-i','-','-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<n;i++){await p.evaluate(t=>render(t),i/FPS);const buf=await p.screenshot({type:'jpeg',quality:94});
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%150===0)console.log(`frame ${i}/${n}`)}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('wrote',out)})();
