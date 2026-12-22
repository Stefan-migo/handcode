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
    '.intro p,.offer,.network,.options,.method,.section-label,.section-heading p,.service-list article,.studio-layout p,.studio-layout a,.stack-track,.project-note,.contact-layout p,.faq,form,.sculpture'
  )]);
  const clamp=v=>Math.min(1,Math.max(0,v));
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
  function snapshotSteps(){
    const snap=window.hcScenes&&window.hcScenes.snapshot;
    if(!snap||!Array.isArray(snap.chapters))return null;
    const byId=new Map(snap.chapters.map(entry=>[entry&&entry.id,entry]));
    const steps=[];
    for(let i=0;i<pages.length;i++){
      const page=pages[i];
      const entry=(page.id&&byId.get(page.id))||snap.chapters[i];
      if(!entry||!Number.isFinite(entry.progress))return null;
      steps.push(clamp(entry.progress));
    }
    return steps;
  }
  function readSteps(){
    const fromSnapshot=snapshotSteps();
    if(fromSnapshot)return fromSnapshot;
    return pages.map(page=>clamp(1-page.getBoundingClientRect().top/Math.max(1,innerHeight)));
  }
  function paint(){
    if(!document.body.classList.contains('sequence'))return;
    const steps=readSteps();
    hero.style.opacity=1-smooth(steps[0],.26,.42);
    hero.inert=steps[0]>=.42;
    panels.forEach((panel,i)=>{
      const p=steps[i],out=steps[i+1]||0;
      const enter=smooth(p,.7,.91),exit=smooth(out,.23,.4);
      const centered=1-smooth(p,.55,.84);
      const {title,lines,dx,dy,offsets,zoom}=headings[i];
      const focused=panel.contains(document.activeElement);
      const headingExit=focused?0:exit;
      const titleTransform=centered
        ? 'translate('+dx*centered+'px,'+dy*centered+'px) scale('+(1+(zoom-1)*centered)+')'
        : '';
      title.style.transform=(titleTransform+(headingExit?' translateY('+(-headingExit*26)+'px)':'')).trim()||'none';
      title.style.opacity=String(1-headingExit);
      lines.forEach((line,k)=>{
        const lineDelay=Math.min(k,2)*.022+.015;
        const lineRemaining=focused?0:1-smooth(p,.42+lineDelay,.64+lineDelay);
        line.style.opacity=String(1-lineRemaining);
        line.style.translate=offsets[k]*centered+'px '+(lineRemaining*26-headingExit*18)+'px';
      });
      panel.style.opacity=focused?1:smooth(p,.39,.49)*(1-exit);
      panel.style.pointerEvents=focused?'auto':(enter<.5||exit>.5?'none':'auto');
      panel.dataset.reveal=Math.min(1,Math.max(enter*(1-exit),focused?1:0));
      parts[i].forEach((part,k)=>{
        const delay=Math.min(k,5)*.05;
        const exitDelay=Math.min(k,5)*.01;
        const remaining=focused?0:1-smooth(p,.44+delay,.66+delay);
        const partExit=focused?0:smooth(out,.23+exitDelay,.4+exitDelay);
        part.style.opacity=String((1-remaining)*(1-partExit));
        if(part.matches('.sculpture,.stack-track'))return;
        const y=remaining*22-partExit*16;
        if(part.matches('form')){
          part.style.scale=String(1-.06*remaining-.035*partExit);
        }
        part.style.translate='0 '+y+'px';
      });
    });
  }
  function notifyLayout(){
    if(typeof window.CustomEvent!=='function'||typeof document.dispatchEvent!=='function')return;
    document.dispatchEvent(new window.CustomEvent('hc-layout-change',{detail:{}}));
  }
  function refresh(notify){
    if(!document.body.classList.contains('sequence'))return;
    measure();
    paint();
    if(notify)notifyLayout();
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
  if(typeof ResizeObserver==='function'){
    const main=document.querySelector('main');
    if(main)new ResizeObserver(()=>{measure();paint()}).observe(main);
  }
  addEventListener('scroll',()=>{
    if(window.hcScenes&&window.hcScenes.snapshot)return;
    paint();
  },{passive:true});
  document.addEventListener('hc-progress',paint);
  if(document.fonts&&document.fonts.ready&&typeof document.fonts.ready.then==='function'){
    document.fonts.ready.then(()=>refresh(true),()=>{});
  }
  document.addEventListener('hc-language-change',()=>refresh(false));
  document.addEventListener('toggle',event=>{
    const target=event.target;
    if(!(target&&target.matches&&target.matches('.faq details')))return;
    refresh(true);
  },true);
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
  addEventListener('resize',setup);
  addEventListener('orientationchange',()=>{setup();notifyLayout()});
  new MutationObserver(()=>{if(document.body.classList.contains('no-webgl')&&document.body.classList.contains('sequence'))setup()}).observe(document.body,{attributes:true,attributeFilter:['class']});
  new MutationObserver(setup).observe(pause,{attributes:true,attributeFilter:['aria-pressed']});
  reduce.addEventListener('change',setup);
  setup();
})();
