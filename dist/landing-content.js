const bar=document.querySelector('.reading-bar');
const fill=bar.querySelector('span');
const links=[...document.querySelectorAll('nav a[href^="#"]')];
const sections=[...document.querySelectorAll('[data-section]')];
const t=(es,en)=>typeof window!=='undefined'&&window.hcI18n?window.hcI18n.t(es,en):(document.documentElement.lang==='en'?en:es);
let queued=false;
function update(){
  queued=false;
  const max=document.documentElement.scrollHeight-innerHeight;
  const value=max>0?Math.max(0,Math.min(scrollY/max,1)):0;
  fill.style.transform=`scaleX(${value})`;
  bar.setAttribute('aria-valuenow',String(Math.round(value*100)));
  document.querySelector('header').classList.toggle('scrolled',scrollY>35);
  const current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.45).at(-1);
  links.forEach(a=>{if(a.hash==='#'+current?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
function requestUpdate(){if(!queued){queued=true;requestAnimationFrame(update)}}
addEventListener('scroll',requestUpdate,{passive:true});addEventListener('resize',requestUpdate);update();
const form=document.querySelector('#brief');
const output=document.querySelector('#brief-output');
const result=document.querySelector('#brief-result');
const direct=document.querySelector('.direct');
const mail=document.querySelector('.mail');
const FALLBACK_EMAIL='info.handcode@gmail.com';
let summary='';
let summarySubject='';
function contactEmail(){
  const value=form&&form.dataset&&typeof form.dataset.email==='string'?form.dataset.email.trim():'';
  return value||FALLBACK_EMAIL;
}
function mailtoHref(subject,body){
  const address=contactEmail();
  let href='mailto:'+address;
  const query=[];
  if(subject)query.push('subject='+encodeURIComponent(subject));
  if(body)query.push('body='+encodeURIComponent(body));
  if(query.length)href+='?'+query.join('&');
  return href;
}
function syncContactLinks(){
  const address=contactEmail();
  if(direct){
    direct.href='mailto:'+address;
    direct.textContent=address;
  }
  if(mail){
    mail.href=summary?mailtoHref(summarySubject,summary):'mailto:'+address;
  }
}
function buildSummary(){
  const data=new FormData(form);
  const read=key=>{
    const raw=data&&typeof data.get==='function'?data.get(key):null;
    return raw==null?'':String(raw).trim();
  };
  const optionText=key=>{
    try{
      const control=form&&form.elements?form.elements[key]:null;
      const option=control&&control.selectedOptions?control.selectedOptions[0]:null;
      return option&&option.textContent?option.textContent.trim():'';
    }catch{return ''}
  };
  const intentText=optionText('intent')||read('intent');
  const serviceText=optionText('service')||read('service');
  const name=read('name'),email=read('email'),company=read('company'),need=read('need'),budget=read('budget');
  const missing=t('No indicado','Not provided');
  summary=t('Proyecto para HandCode','Project for HandCode')+'\n\n'+[
    t('Motivo de contacto','Reason for contact')+': '+(intentText||missing),
    t('Nombre','Name')+': '+name,
    t('Correo','Email')+': '+email,
    t('Empresa o proyecto','Company or project')+': '+(company||missing),
    t('Qué necesitas','What you need')+': '+(serviceText||missing),
    t('Cuéntanos un poco más','Tell us a little more')+':\n'+(need||missing),
    t('Presupuesto estimado','Estimated budget')+': '+(budget||missing)
  ].join('\n');
  const parts=[intentText,serviceText].filter(Boolean);
  summarySubject='HandCode'+(parts.length?' · '+parts.join(' / '):'');
  if(mail)mail.href=mailtoHref(summarySubject,summary);
  if(output)output.textContent=summary;
}
syncContactLinks();
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(typeof form.reportValidity==='function'&&!form.reportValidity())return;
  buildSummary();
  if(result)result.hidden=false;
  const status=document.querySelector('#copy-status');
  if(status)status.textContent='';
  if(result&&typeof result.scrollIntoView==='function'){
    const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    result.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});
  }
});
form.addEventListener('input',()=>{
  if(result)result.hidden=true;
  summary='';
  summarySubject='';
});
document.addEventListener('hc-language-change',()=>{
  if(result&&!result.hidden){
    buildSummary();
    const status=document.querySelector('#copy-status');
    if(status)status.textContent='';
  }
  syncContactLinks();
});
document.querySelector('#download').addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([summary],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=t('mi-proyecto-handcode.txt','handcode-project-brief.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
document.querySelector('#copy').addEventListener('click',async()=>{
  const status=document.querySelector('#copy-status');
  try{await navigator.clipboard.writeText(summary);if(status)status.textContent=t('Resumen copiado.','Summary copied.')}catch{if(status)status.textContent=t('Puedes seleccionar el texto o descargar el resumen.','You can select the text or download the summary.')}
});
