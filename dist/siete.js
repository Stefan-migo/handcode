(() => {
  const $=s=>document.querySelector(s);
  const all=s=>[...document.querySelectorAll(s)];
  const choices=all('.choices button'),examples=all('.examples p');
  choices.forEach((button,i)=>button.onclick=()=>{
    choices.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
    examples.forEach((el,j)=>el.hidden=i!==j);
    document.dispatchEvent(new CustomEvent('feature',{detail:i}));
  });
  const brief=$('#brief'),intent=$('#intent');
  const service=new URLSearchParams(location.search).get('servicio');
  if(['web','software','ia'].includes(service))$('#service').value=service;
  all('[data-intent]').forEach(button=>button.onclick=()=>{
    intent.value=button.dataset.intent;
    brief.dispatchEvent(new Event('input'));
    $('#name').focus({preventScroll:true});
    brief.scrollIntoView({block:'start',behavior:'instant'});
  });
  brief.oninput=()=>$('#brief-result').hidden=true;

  const offers=all('[data-offer]'),methods=all('.method div');
  const selectors=all('.selectors a');
  const track=$('.service-track'),process=$('.studio-track');
  function fraction(t){
    return Math.max(0,Math.min(1,-t.parentElement.getBoundingClientRect().top/Math.max(1,t.offsetHeight-t.firstElementChild.offsetHeight)));
  }
  let last='';
  function update(){
    const free=!document.body.classList.contains('sequence')||document.body.classList.contains('no-webgl');
    const index=Math.round(fraction(track)*2),step=Math.round(fraction(process)*4);
    const key=[free,index,step].join(':');
    if(key===last)return;
    last=key;
    offers.forEach((el,i)=>{
      el.inert=!free&&index!==i;
      el.dataset.active=index===i;
      selectors[i].setAttribute('aria-current',index===i);
    });
    methods.forEach((el,i)=>{
      el.dataset.active=i===step;
      el.firstElementChild.setAttribute('aria-current',i===step);
    });
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  document.addEventListener('hc-language-change',update);
  new MutationObserver(update).observe(document.body,{attributes:true,attributeFilter:['class']});
  update();
})();
