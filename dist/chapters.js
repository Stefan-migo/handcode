(()=>{
  const pages=[...document.querySelectorAll('.chapter')];
  const hero=document.querySelector('.stage');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=document.querySelector('#pause');
  const tracks=pages.map(page=>page.firstElementChild);
  const panels=pages.map(page=>page.querySelector('.page-section'));
  const headings=panels.map(panel=>{
    const title=panel.querySelector('h2');
    return {title,lines:[...title.querySelectorAll('span')]};
  });
  const parts=panels.map(panel=>[...panel.querySelectorAll(
    '.intro p,.offer,.network,.options,.method,.section-label,.section-heading p,.service-list article,.studio-layout p,.studio-layout a,.stack-track,.project-note,.contact-layout p,form,.sculpture'
  )]);
  const smooth=(v,a,b)=>{
    const t=Math.min(1,Math.max(0,(v-a)/(b-a)));
    return t*t*(3-2*t);
  };
  function measure(){
    if(!document.body.classList.contains('sequence'))return;
    tracks.forEach(track=>track.style.setProperty('--pin',Math.min(0,innerHeight-track.offsetHeight)+'px'));
    for(const h of headings){
      const {title,lines}=h;
      h.dx=(document.documentElement.clientWidth-title.offsetWidth)/2-title.offsetLeft;
      h.dy=(innerHeight-title.offsetHeight)/2-title.offsetTop;
      h.offsets=lines.map(line=>(title.offsetWidth-line.offsetWidth)/2);
      h.zoom=Math.min(1.35,innerWidth*.87/title.offsetWidth,innerHeight*.65/title.offsetHeight);
    }
  }
  function paint(){
    if(!document.body.classList.contains('sequence'))return;
    const steps=pages.map(page=>Math.min(1,Math.max(0,1-page.getBoundingClientRect().top/innerHeight)));
    hero.style.opacity=1-smooth(steps[0],.26,.42);
    hero.inert=steps[0]>=.42;
    panels.forEach((panel,i)=>{
      const p=steps[i],out=steps[i+1]||0;
      const enter=smooth(p,.7,.91),exit=smooth(out,.23,.4);
      const centered=1-smooth(p,.55,.84);
      const {title,lines,dx,dy,offsets,zoom}=headings[i];
      title.style.transform=centered
        ? 'translate('+dx*centered+'px,'+dy*centered+'px) scale('+(1+(zoom-1)*centered)+')'
        : 'none';
      lines.forEach((line,k)=>line.style.translate=offsets[k]*centered+'px');
      const focused=panel.contains(document.activeElement);
      panel.style.opacity=focused?1:smooth(p,.39,.49)*(1-exit);
      panel.style.pointerEvents=focused?'auto':(enter<.5||exit>.5?'none':'auto');
      panel.dataset.reveal=Math.min(1,Math.max(enter*(1-exit),focused?1:0));
      parts[i].forEach((part,k)=>{
        const delay=Math.min(k,5)*.014;
        const remaining=focused?0:1-smooth(p,.69+delay,.88+delay);
        part.style.opacity=1-remaining;
        if(part.matches('.sculpture,.stack-track'))return;
        if(part.matches('form')){
          part.style.scale=String(1-.06*remaining-.035*exit);
        }else{
          part.style.translate=(i%2?1:-1)*(remaining*3-exit*1.5)+'vw 0';
        }
      });
    });
  }
  function setup(){
    const enabled=!document.body.classList.contains("no-webgl")&&innerHeight>=664&&innerWidth>=355&&!reduce.matches&&pause.getAttribute('aria-pressed')!=='true';
    document.body.classList.toggle('sequence',enabled);
    if(!enabled){
      hero.inert=false;
      for(const node of [hero,...tracks,...panels,...headings.flatMap(h=>[h.title,...h.lines]),...parts.flat()]){
        // Keep the stack controller's --steps custom property when clearing scene styles.
        if(node.matches&&node.matches('.stack-track')){node.style.opacity='';node.style.translate='';node.style.scale='';}
        else node.removeAttribute('style');
        delete node.dataset.reveal;
      }
    }else{measure();paint()}
  }
  new ResizeObserver(()=>{measure();paint()}).observe(document.querySelector('main'));
  addEventListener('scroll',paint,{passive:true});
  // A keyboard-focused control must stay visible even if its section is not revealed yet.
  document.addEventListener('focusin',event=>{
    paint();
    if(window.hcScenes&&window.hcScenes.focus(event.target))return;
    setTimeout(()=>{
      if(document.activeElement===event.target)event.target.scrollIntoView({block:'nearest',behavior:'instant'});
      paint();
    },80);
  });
  document.addEventListener('focusout',()=>requestAnimationFrame(paint));
  addEventListener('resize',setup);new MutationObserver(()=>{if(document.body.classList.contains('no-webgl')&&document.body.classList.contains('sequence'))setup()}).observe(document.body,{attributes:true,attributeFilter:['class']});
  new MutationObserver(setup).observe(pause,{attributes:true,attributeFilter:['aria-pressed']});
  reduce.addEventListener('change',setup);
  setup();
})();
