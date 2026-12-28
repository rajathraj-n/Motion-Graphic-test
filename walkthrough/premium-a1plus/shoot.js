// node shoot.js still <text 1|0> out t1 t2 ...   |   node shoot.js run <text 1|0> <first> <last+1>  (writes work/f<text>/NNNN.jpg)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const [,,m,tx,...a]=process.argv,ROOT=path.join(__dirname,'..');
(async()=>{const s=http.createServer((q,r)=>{fs.readFile(path.join(ROOT,decodeURIComponent(q.url.split('?')[0])),(e,d)=>{r.writeHead(e?404:200,{'Content-Type':q.url.includes('.html')?'text/html':q.url.endsWith('.jpg')?'image/jpeg':'application/octet-stream','Cache-Control':'max-age=9999'});r.end(d)})}).listen(0);
const b=await chromium.launch({args:['--force-color-profile=srgb']}),p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${s.address().port}/premium-a1plus/scene.html?text=${tx}`);await p.evaluate(()=>init());
const go=async(t,f)=>{await p.evaluate(async t=>{await render(t);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},t);await p.screenshot({path:f,type:'jpeg',quality:96})};
if(m==='still')for(const t of a.slice(1))await go(+t,`${a[0]}${t}.jpg`);else{fs.mkdirSync(`${__dirname}/work/f${tx}`,{recursive:true});for(let i=+a[0];i<+a[1];i++)await go(i/30,`${__dirname}/work/f${tx}/${String(i).padStart(4,'0')}.jpg`)}
await b.close();s.close()})();
