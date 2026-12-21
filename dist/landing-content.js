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
let summary='';
function buildSummary(){
  const data=new FormData(form);
  const choices=['intent','service'].map(k=>form.elements?.[k]?.selectedOptions[0]?.textContent).filter(Boolean);
  const company=data.get('company')?.trim(),budget=data.get('budget')?.trim();
  const extras=[...choices,company&&t('Empresa o proyecto: ','Company or project: ')+company,
    budget&&t('Presupuesto: ','Budget: ')+budget].filter(Boolean);
  const name=data.get('name').trim(),email=data.get('email').trim(),need=data.get('need').trim();
  summary=t(
    `Proyecto para HandCode\n\nNombre: ${name}\nCorreo: ${email}\n\nQué quiero construir o mejorar\n${need}`,
    `Project for HandCode\n\nName: ${name}\nEmail: ${email}\n\nWhat I want to build or improve\n${need}`
  );
  if(extras.length)summary+='\n\n'+extras.join('\n');
  const draft=document.querySelector('.mail');
  if(draft)draft.href='mailto:info.handcode@gmail.com?subject='+encodeURIComponent('HandCode · '+choices.join(' / '))+'&body='+encodeURIComponent(summary);
  output.textContent=summary;
}
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!form.reportValidity())return;
  buildSummary();
  document.querySelector('#brief-result').hidden=false;
  document.querySelector('#brief-result').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
});
document.addEventListener('hc-language-change',()=>{
  if(!document.querySelector('#brief-result').hidden){buildSummary();document.querySelector('#copy-status').textContent=''}
});
document.querySelector('#download').addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([summary],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=t('mi-proyecto-handcode.txt','handcode-project-brief.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
document.querySelector('#copy').addEventListener('click',async()=>{
  const status=document.querySelector('#copy-status');
  try{await navigator.clipboard.writeText(summary);status.textContent=t('Resumen copiado.','Summary copied.')}catch{status.textContent=t('Puedes seleccionar el texto o descargar el resumen.','You can select the text or download the summary.')}
});
