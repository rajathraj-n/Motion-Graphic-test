// The Taxes and Tax groups pages, and the sample data for W8. These two pages are NOT in the client's app: they were designed for this video
// (client approved) from the app's own components. The order, invoice and report pages are the app's own and do their own tax arithmetic.
module.exports=()=>{
 db.taxes=[['Florida state tax','State','Florida',6],['New Jersey state tax','State','New Jersey',6.625],['Pennsylvania state tax','State','Pennsylvania',6]].map(([name,level,region,rate],i)=>({id:'TAX-0'+(i+1),name,level,region,rate}));
 db.taxGroups=[{name:'No sales tax',taxes:[],region:'All other regions',def:1},{name:'Florida sales tax',taxes:['TAX-01'],region:'Florida'},{name:'New Jersey sales tax',taxes:['TAX-02'],region:'New Jersey'},{name:'Pennsylvania sales tax',taxes:['TAX-03'],region:'Pennsylvania'}];
 const REG=['Florida','New Jersey','Pennsylvania','Washington'],CODE={Florida:'FL','New Jersey':'NJ',Pennsylvania:'PA',Washington:'WA'};
 const inRegion=r=>db.customers.filter(c=>new RegExp(', '+CODE[r]+' \\d{5}').test(mailingAddress(c)));
 const rate=ids=>ids.reduce((a,i)=>a+db.taxes.find(t=>t.id===i).rate,0),pc=n=>+n.toFixed(3)+'%';
 // the order in the story: Pacific Crest IT, Seattle
 const o=db.orders.find(o=>o.id==='ORD-2026-034'),apply=()=>{const g=db.taxGroups.find(g=>g.region==='Washington');o.taxRate=g?rate(g.taxes):0;o.amount=cents(o.qty*o.unitNet*(1+o.taxRate/100))};
 Object.assign(o,{name:'Microsoft 365 Business Premium',qty:24,unitNet:22,issued:'11/17/2026',due:'11/17/2026'});apply();
 Object.assign(db.invoices.find(i=>i.id==='INV-2026-423'),{taxRate:0,amount:30,qty:5});
 const style=document.createElement('style');style.textContent=`.tx-checks{display:grid;gap:8px}.tx-checks label{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:8px;padding:9px 12px;font-size:13px}.tx-checks label strong{margin-left:auto}.tx-checks label:has(:checked){border-color:var(--orange);background:var(--brand-tint)}.tx-sum{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding:12px 2px 2px;font-size:13px;color:var(--muted)}.tx-sum strong{font-size:22px;color:#211e1e;letter-spacing:-.03em}.tx-match{border-radius:8px;background:#f6f8fa;padding:11px 12px;font-size:13px;display:flex;justify-content:space-between;gap:12px;min-height:42px}.tx-match strong{font-weight:600}.tx-cap{font-size:12px;font-weight:600;margin-bottom:7px}`;document.head.append(style);
 const add=(k,l)=>`<button type="button" class="primary" data-tx="${k}">${icon('plus')}${l}</button>`;
 const list=(title,k,label,cols,rows)=>heading(title,'',add(k,label))+`<section class="panel"><div class="toolbar"><div class="list-search-filter"><input class="input-search" type="search" placeholder="Search ${title.toLowerCase()}..."></div></div><div id="tableArea"><div class="table-wrap"><table><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead>${rows}</table></div></div></section>`;
 const tr=c=>'<tr>'+c.map((v,i)=>`<td>${i?v:`<strong>${v}</strong>`}</td>`).join('')+'</tr>';
 window.TAXPAGE={
  taxes(){const r=t=>tr([esc(t.name),t.level,t.region,pc(t.rate),badge('Active')]),n=db.taxes.filter(t=>t.fresh),old=db.taxes.filter(t=>!t.fresh);return list('Taxes','tax','Add tax',['Tax','Level','Region','Rate','Status'],(n.length?`<tbody id="txNew">${n.map(r).join('')}</tbody>`:'')+`<tbody>${old.map(r).join('')}</tbody>`)},
  taxGroups(){return list('Tax groups','group','Add tax group',['Tax group','Taxes included','Combined rate','Applies to','Status'],'<tbody>'+db.taxGroups.map(g=>tr([esc(g.name),g.taxes.map(i=>esc(db.taxes.find(t=>t.id===i).name)).join('<br>')||'None',pc(rate(g.taxes)),g.def?'All other regions':g.region+' customers',badge('Active')+(g.def?' <span class="badge">Default</span>':'')])).join('')+'</tbody>')}};
 titles.taxes='Taxes';titles.taxGroups='Tax groups';
 const foot='<div class="sheet-actions">'+btn('Cancel','close')+'<button class="primary" type="submit">Save</button></div>',sel=(l,n,o)=>control(l,n,'',{options:[['','Select'],...o],required:true});
 document.addEventListener('click',e=>{const k=e.target.closest('[data-tx]')?.dataset.tx;if(!k)return;
  if(k==='tax')modal('Add tax','<form id="txTax" class="sheet-form"><div class="sheet-fields">'+control('Tax name','name','',{required:true})+sel('Level','level',['State','County','Local'])+sel('Region','region',REG)+control('Rate (%)','rate','',{type:'number',required:true})+'</div>'+foot+'</form>','','Taxes');
  else modal('Add tax group','<form id="txGroup" class="sheet-form">'+control('Group name','name','',{required:true})+'<div><div class="tx-cap">Taxes in this group</div><div class="tx-checks">'+db.taxes.map(t=>`<label><input type="checkbox" name="tax" value="${t.id}">${esc(t.name)}<strong>${pc(t.rate)}</strong></label>`).join('')+'</div></div><div class="tx-sum" id="txRate"><span>Combined rate</span><strong>0%</strong></div>'+sel('Applies to customers in','region',REG)+'<div class="tx-match" id="txMatch"><span>Matching customers</span><strong>—</strong></div>'+foot+'</form>','','Tax groups')});
 document.addEventListener('change',e=>{const f=e.target.closest('#txGroup');if(!f)return;const d=new FormData(f),r=d.get('region');$('#txRate strong').textContent=pc(rate(d.getAll('tax')));
  $('#txMatch strong').textContent=r?inRegion(r).map(c=>c.name+', '+mailingAddress(c).split(', ').at(-3)).join(' · ')||'None yet':'—'});
 document.addEventListener('submit',e=>{const f=e.target;if(!['txTax','txGroup'].includes(f.id))return;e.preventDefault();const d=new FormData(f);
  if(f.id==='txTax')db.taxes.splice(db.taxes.filter(t=>t.fresh).length,0,{id:'TAX-0'+(db.taxes.length+1),name:d.get('name'),level:d.get('level'),region:d.get('region'),rate:+d.get('rate'),fresh:1});
  else{db.taxGroups.unshift({name:d.get('name'),taxes:d.getAll('tax'),region:d.get('region')});apply()}
  close();render();notify(f.id==='txTax'?'Tax saved.':'Tax group saved.')});
};
