(()=>{
  const t=(es,en)=>typeof window!=='undefined'&&window.hcI18n?window.hcI18n.t(es,en):(document.documentElement.lang==='en'?en:es);
  const section=document.querySelector('#proyectos .projects');
  const track=section.querySelector('.stack-track');
  const stage=track.querySelector('.stack-stage');
  const grid=track.querySelector('.project-grid');
  const cards=[...grid.querySelectorAll('a')];
  const controls=stage.querySelector('.stack-controls');
  const count=controls.querySelector('output');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=document.querySelector('#pause');
  const paused=()=>pause.getAttribute('aria-pressed')==='true';
  const last=cards.length-1;
  track.style.setProperty('--steps',last);
  const range=()=>track.offsetHeight-stage.offsetHeight;
  const digits=n=>String(n).padStart(2,'0');
  const chapter=section.closest('.chapter');
  const dock=()=>parseFloat(getComputedStyle(stage).top);
  // Use the anchor position so the entry transform cannot change the active card.
  const start=()=>chapter.getBoundingClientRect().top+track.offsetTop-dock();
  cards.forEach((card,i)=>{
    const art=card.querySelector('.project-art');
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',t('Ver ','View ')+card.querySelector('h3').textContent);
    button.append(art.cloneNode(true));
    button.onclick=()=>window.scrollTo({top:scrollY+start()+range()*(i/last),behavior:paused()?'instant':'smooth'});
    controls.insertBefore(button,count);
  });
  const buttons=[...controls.querySelectorAll('button')];
  document.addEventListener('hc-language-change',()=>{
    buttons.forEach((b,i)=>b.setAttribute('aria-label',t('Ver ','View ')+cards[i].querySelector('h3').textContent));
  });
  let active=-1;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  function paint(){
    if(reduce.matches)return;
    const still=paused();
    const entry=still?1:1-chapter.getBoundingClientRect().top/innerHeight;
    const raw=clamp(-start()/range())*last;
    const current=Math.round(raw);
    const index=Math.floor(raw);
    const pos=still?current:index+smooth((raw-index-.28)/.44);
    cards.forEach((card,i)=>{
      // The farthest card unfolds first. Each link stays on its own plane.
      const opening=1-smooth((entry-.7-(last-i)*.04)/.22);
      const depth=Math.max(0,i-pos);
      const leaving=clamp(pos-i);
      const tilt=opening*48-leaving*82;
      const y=opening*18+leaving*14;
      const z=-depth*138-opening*430+leaving*115;
      card.style.transform='translate3d(0,calc('+y+'% - '+depth*3+'svh),'+z+'px) rotateX('+tilt+'deg) rotateY('+(opening*-12+leaving*5)+'deg) rotateZ('+(leaving*2)+'deg)';
      card.style.opacity=(1-opening)*(1-smooth((leaving-.48)/.47));
      card.style.filter='brightness('+(1-depth*.15)+')';
      card.style.zIndex=last-i+1;
      if(current!==active){
        card.inert=i!==current;
        buttons[i].setAttribute('aria-pressed',String(i===current));
      }
    });
    if(current!==active)count.textContent=digits(current+1)+' / '+digits(cards.length);
    active=current;
  }
  function setup(){
    section.classList.toggle('stacked',!reduce.matches);
    active=-1;
    cards.forEach(card=>{card.removeAttribute('style');card.inert=false});

    paint();
  }
  reduce.addEventListener('change',setup);
  pause.addEventListener('click',paint);
  addEventListener('scroll',paint,{passive:true});
  addEventListener('resize',paint);
  setup();
})();
