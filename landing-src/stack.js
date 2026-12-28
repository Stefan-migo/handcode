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
  const isStacked=()=>document.body.classList.contains('sequence')
    &&!document.body.classList.contains('no-webgl')
    &&!reduce.matches;
  const last=cards.length-1;
  const stackSnapshot=()=>{
    const snap=window.hcScenes&&window.hcScenes.snapshot;
    const stack=snap&&snap.stack;
    return stack&&Number.isFinite(stack.raw)&&Number.isFinite(stack.current)&&Number.isFinite(stack.index)
      ? stack
      : null;
  };
  track.style.setProperty('--steps',last);
  const range=()=>track.offsetHeight-stage.offsetHeight;
  const digits=n=>String(n).padStart(2,'0');
  const chapter=section.closest('.chapter');
  const STORE='hc-proyecto-transition';
  let leaving=false;
  function leave(card,event){
    if(leaving||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const href=card.getAttribute('href');
    const art=card.querySelector('.project-art');
    const cover=art&&art.querySelector('img');
    if(!href||!art||!cover)return;
    if(reduce.matches||!isStacked()||typeof art.animate!=='function')return;
    event.preventDefault();
    leaving=true;
    const rect=art.getBoundingClientRect(),radius=getComputedStyle(art).borderRadius;
    try{sessionStorage.setItem(STORE,JSON.stringify({href,image:cover.currentSrc||cover.src}))}catch{}
    const takeover=document.createElement('div');
    takeover.className='hc-takeover';
    takeover.setAttribute('aria-hidden','true');
    takeover.style.left=rect.left+'px';
    takeover.style.top=rect.top+'px';
    takeover.style.width=rect.width+'px';
    takeover.style.height=rect.height+'px';
    takeover.style.borderRadius=radius;
    takeover.style.willChange='left,top,width,height,border-radius';
    const image=document.createElement('img');
    image.src=cover.currentSrc||cover.src;
    image.alt='';
    takeover.append(image);
    document.body.append(takeover);
    document.documentElement.classList.add('hc-leaving');
    const animation=takeover.animate([
      {left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',borderRadius:radius},
      {left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px'}
    ],{duration:620,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});
    let moved=false;
    const go=()=>{if(moved)return;moved=true;location.href=href};
    animation.finished.then(go,go);
    setTimeout(go,850);
  }
  cards.forEach(card=>card.addEventListener('click',event=>leave(card,event)));
  addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    leaving=false;
    document.documentElement.classList.remove('hc-leaving');
    document.querySelectorAll('.hc-takeover').forEach(node=>node.remove());
    paint();
  });
  const dock=()=>parseFloat(getComputedStyle(stage).top);
  // Use the anchor position so the entry transform cannot change the active card.
  const start=()=>chapter.getBoundingClientRect().top+track.offsetTop-dock();
  cards.forEach((card,i)=>{
    const art=card.querySelector('.project-art');
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',t('Ver ','View ')+card.querySelector('h3').textContent);
    button.append(art.cloneNode(true));
    button.onclick=()=>{
      const snap=stackSnapshot();
      const top=snap&&Number.isFinite(snap.start)&&Number.isFinite(snap.end)
        ? snap.start+(snap.end-snap.start)*(i/last)
        : scrollY+start()+range()*(i/last);
      window.scrollTo({top,behavior:paused()?'instant':'smooth'});
    };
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
    if(!isStacked())return;
    const still=paused();
    const entry=still?1:1-chapter.getBoundingClientRect().top/innerHeight;
    const snap=stackSnapshot();
    // raw spans 0..last, not 0..1: clamp to the card range or the last transition saturates.
    const raw=snap?Math.max(0,Math.min(last,snap.raw)):clamp(-start()/range())*last;
    const current=snap?snap.current:Math.round(raw);
    const index=snap?snap.index:Math.floor(raw);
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
    const stacked=isStacked();
    section.classList.toggle('stacked',stacked);
    active=-1;
    cards.forEach(card=>{card.removeAttribute('style');card.inert=false});
    paint();
  }
  reduce.addEventListener('change',setup);
  pause.addEventListener('click',paint);
  addEventListener('scroll',paint,{passive:true});
  addEventListener('resize',paint);
  document.addEventListener('hc-progress',paint);
  if(typeof window.MutationObserver==='function'){
    new window.MutationObserver(()=>setup()).observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  setup();
})();
