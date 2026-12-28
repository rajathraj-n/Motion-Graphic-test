// The shop front at 3x and its Copilot card at 6x, for 4K. Same app, data and wording as ../capture.js. Checked against plate p0162.
const fs=require('fs'),path=require('path');const U=path.join(__dirname,'..'),O=path.join(__dirname,'work/ui4');let s=fs.readFileSync(path.join(U,'capture.js'),'utf8');
s=s.replace("process.argv[2]||1.5","process.env.SC").replace("path.resolve(process.argv[3]||path.join(__dirname,'work/plates'))","path.join(__dirname,'aw1-iso/work/ui4/'+process.env.SC)");
const i=s.indexOf(' const out={W,H,start');const flow=`
 await x("Object.assign(db.listings.find(l=>l.name==='Microsoft 365 Copilot'),{price:30,market:'Yes'});(()=>{const m=db.cms.find(p=>p.name==='Microsoft 365');if(!db.cmsLayout.header.includes(m.id))db.cmsLayout.header.push(m.id)})()");
 await p.evaluate(()=>SF.open());await p.waitForTimeout(200);const c=await box('.sf-card:has-text("Copilot")');console.log(process.env.SC,c);
 await p.screenshot({path:path.join(OUT,process.env.SC==='6'?'copilot.jpg':'shop.jpg'),type:'jpeg',quality:95,...(process.env.SC==='6'?{clip:{x:729,y:542,width:326.5,height:228}}:{})});await b.close()})();`;
const f=path.join(U,'work/cap4.js');fs.writeFileSync(f,(s.slice(0,i)+flow).replace(/__dirname/g,"path.join(__dirname,'..')").replace("require('./script.js')","require('../script.js')"));require(f);
