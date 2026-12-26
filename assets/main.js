window.initGSITE=function(){
'use strict';
const el = s => document.querySelector(s);
const all = s => document.querySelectorAll(s);
const query = new URLSearchParams(location.search);
const menu=el('#menu');
function toggle(open){
  el('nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>toggle(!el('nav').classList.contains('open'));
document.onkeydown=e=>{if(e.key==='Escape')toggle(false)};
document.onclick=e=>{if(!e.target.closest('header'))toggle(false)};
let currency='';
async function resolvePrices(){
 if(!el('[data-inr]')&&!query.has('plan'))return;
 try{
  const r=await fetch('/api/prices',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(4200)});
  if(!r.ok)return;
  const data=await r.json();
  if(!['INR','USD'].includes(data.currency))return;
  currency=data.currency;
  all('[data-inr]').forEach(node=>node.textContent=node.dataset[currency.toLowerCase()]);
  if(el('.start-price'))el('.start-price').hidden=false;
  if(el('#extra'))el('#extra').hidden=currency!=='USD';
  if(query.has('plan')&&el('#brief')&&el('#brief').value===query.get('plan').slice(0,40)+' plan')el('#brief').value+=' ('+currency+')';
 }catch{} // Keep the quote action available if no region is available.
}
resolvePrices();
function filters(attr,card,key,start){
 const buttons=all('['+attr+']');
 function show(value){
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute(attr)===value)));
   all(card).forEach(c=>c.hidden=value!=='-1'&&c.dataset[key]!==value);
 }
 buttons.forEach(b=>b.onclick=()=>show(b.getAttribute(attr)));
 show(start);
}
filters('data-kindfilter','.project','kind','-1');
filters('data-filter','.sample','group',['0','1','2','3'].includes(query.get('industry'))?query.get('industry'):'-1');
const dialog=el('dialog');
if(dialog){
 el('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 all('.sample').forEach(b=>b.onclick=()=>{
  el('#preview').className=b.classList[1];
  el('#preview').replaceChildren(b.firstElementChild.cloneNode(true));
  el('dialog h2').textContent=b.dataset.design+' concept';
  el('dialog p').textContent=['Show your products, ordering details and collection times.','Introduce your team and help patients reach reception.','Compare batches and invite course enquiries.','Present photos, floor plans and viewing options.'][b.dataset.group];
  el('dialog a').search='design='+encodeURIComponent(b.dataset.design);
  dialog.showModal();
 });
}
const form=el('#lead');
const sheetsEndpoint=''; // Optional deployed Google Apps Script web app URL
if(form){
 if(query.has('plan')){
  el('#request').value='Website quote';
  el('#brief').value=query.get('plan').slice(0,40)+' plan';
 }
 if(query.has('design'))el('#brief').value='I like the '+query.get('design').slice(0,50)+' concept.';
 if(sheetsEndpoint){
   el('#notice').textContent='Your enquiry and contact information will be sent to GSITE and saved in a Google Sheet for follow-up.';
   el('form button').textContent='Send enquiry';
   const label=document.createElement('label');
   label.innerHTML='Email for reply<input required type="email" maxlength="180" id="reply" autocomplete="email">';
   el('#notice').before(label);
 }
 form.onsubmit=async e=>{
  e.preventDefault();
  const fields=['person','business','request','brief','reply'];
  const lead=Object.fromEntries(fields.map(k=>[k,el('#'+k)?.value.trim()||'']));
  const status=el('[role=status]');
  if(!lead.person||!lead.business){status.textContent='Please enter your name and business.';return}
  const message='Hi GSITE, I would like a '+lead.request.toLowerCase()+'.\nName: '+lead.person+'\nBusiness: '+lead.business+'\n'+lead.brief;
  const href='https://wa.me/919130030227?text='+encodeURIComponent(message);
  if(!sheetsEndpoint){
    location.assign(href);return
  }
  const submit=el('form button');
  submit.disabled=true;status.textContent='Sending…';
  try{
    const res=await fetch(sheetsEndpoint,{method:'POST',body:new URLSearchParams(lead),signal:AbortSignal.timeout(15000)});
    if(!(await res.json()).ok)throw Error();
    status.textContent='Thank you. GSITE received your enquiry.';form.reset();
  }catch{
    status.textContent='Delivery could not be confirmed. ';
    const a=document.createElement('a');a.href=href;a.textContent='Send via WhatsApp instead';a.className='text';status.append(a);
  }finally{submit.disabled=false}
 };
}


};window.initGSITE();