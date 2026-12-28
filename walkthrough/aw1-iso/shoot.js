// node shoot.js still <text 1|0> out t1 t2 ...   |   node shoot.js run <text 1|0> <first> <last+1>  (writes work/f<text>/NNNN.jpg)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const [,,m,tx,...a]=process.argv,ROOT=path.join(__dirname,'..');
(async()=>{const s=http.createServer((q,r)=>{fs.readFile(path.join(ROOT,decodeURIComponent(q.url.split('?')[0])),(e,d)=>{r.writeHead(e?404:200,{'Content-Type':q.url.includes('.html')?'text/html':q.url.endsWith('.jpg')?'image/jpeg':'application/octet-stream','Cache-Control':'max-age=9999'});r.end(d)})}).listen(0);
const b=await chromium.launch({args:['--force-color-profile=srgb']}),p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${s.address().port}/aw1-iso/scene.html?text=${tx}`);await p.evaluate(()=>init());
const go=async(t,f)=>{await p.evaluate(async t=>{await render(t);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},t);await p.screenshot({path:f,type:'jpeg',quality:96})};
if(m==='still')for(const t of a.slice(1))await go(+t,`${a[0]}${t}.jpg`);else{const o=`${__dirname}/work/f${tx}`;fs.mkdirSync(o+'/sub',{recursive:true});for(let i=+a[0];i<+a[1];i++){const t=i/30,n=String(i).padStart(4,'0');
 // while the camera travels: 8 moments per frame, blended by blend.py into real motion blur
 if([7.6,17.65,28.95].some(x=>t>x+.12&&t<x+.86))for(let j=0;j<8;j++)await go(t+(j/8-.4375)*.55/30,`${o}/sub/${n}_${j}.jpg`);else await go(t,`${o}/${n}.jpg`)}}
await b.close();s.close()})();
