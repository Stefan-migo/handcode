(()=>{
  const cap=document.querySelector('#capacidades');
  const NOMINAL=cap?['hero1','hero2','services','web','ia','capabilities','studio','proposal','build','launch','support','projects','contact']:['hero1','hero2','services','studio','projects','contact'];
  const HASH_KEYS={
    capacidades:'capabilities',web:'web',ia:'ia',propuesta:'proposal',desarrollo:'build',implementacion:'launch',soporte:'support',inicio:'hero1',forma:'hero2',
    servicios:'services',services:'services',solutions:'services',
    estudio:'studio',studio:'studio',process:'studio',
    proyectos:'projects',projects:'projects',
    contacto:'contact',contact:'contact',
  };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const smoothstep=t=>t*t*(3-2*t);
  const easeOutCubic=t=>1-Math.pow(1-t,3);
  const clock=()=>window.performance&&typeof window.performance.now==='function'
    ? window.performance.now()
    : Date.now();

  const reduce=typeof window.matchMedia==='function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : {matches:false,addEventListener(){}};
  const pause=document.querySelector('#pause');
  const rootEl=document.documentElement;
  let touchAction='';
  const enabled=()=> (!cap||document.body.classList.contains('sequence'))&&!reduce.matches&&(!pause||pause.getAttribute('aria-pressed')!=='true');

  const journey=document.querySelector('.journey');
  const stage=document.querySelector('.stage');
  const svc=document.querySelector('#servicios');
  const est=document.querySelector('#estudio');
  const prj=document.querySelector('#proyectos');
  const cnt=document.querySelector('#contacto');
  const pickAll=sel=>{try{return typeof document.querySelectorAll==='function'?[...document.querySelectorAll(sel)]:[]}catch{return []}};
  const chapterEls=pickAll('.chapter');
  const stackCardLast=()=>{
    let count=0;
    try{if(prj&&typeof prj.querySelectorAll==='function')count=prj.querySelectorAll('.project').length}catch{}
    if(!count){try{if(typeof document.querySelectorAll==='function')count=document.querySelectorAll('#proyectos .project').length}catch{}}
    return Math.max(0,count-1);
  };

  const cs=el=>{
    if(!el||typeof window.getComputedStyle!=='function')return {};
    try{return window.getComputedStyle(el)||{}}catch{return {}}
  };
  const docTop=el=>el?el.getBoundingClientRect().top+window.scrollY:0;
  const maxScroll=()=>document.documentElement.scrollHeight-window.innerHeight;

  let anchors={};
  let order=[];
  let stops=[];
  let stackStart=0;
  let stackEnd=0;
  let stackRange=1;
  let animating=false;
  let tweenKey=null;
  let currentKey=null;
  let tweenToken=0;
  let rafId=null;
  let settleTimer=null;
  let gateAt=-1e9;
  let lastWheel=-1e9;
  let wheelLocked=false;
  let landAt=-1e9;
  const LAND_HOLD=550;
  const WHEEL_SILENCE=450;
  let touch=null;
  let selected=0;
  let snapshot=null;
  let publishedKey='';
  let wasEnabled=enabled();
  let savedLoc=null;
  let naturalLockUntil=-1e9;
  let lastWidth=window.innerWidth;
  let lastHeight=window.innerHeight;

  const stackFreeExists=()=>anchors.projects!==undefined&&stackEnd>anchors.projects+1;
  const inStackZone=y=>stackFreeExists()&&y>=anchors.projects-2&&y<=stackEnd+2;
  const isFreeZone=y=>(stackFreeExists()&&y>=anchors.projects&&y<=stackEnd)
    ||(anchors.contact!==undefined&&y>=anchors.contact-2);
  function syncTouchAction(){
    if(!rootEl||!rootEl.style)return;
    const active=enabled();
    const next=!active?'':(isFreeZone(window.scrollY)?'pan-y':'none');
    if(touchAction===next)return;
    touchAction=next;
    rootEl.style.touchAction=next;
  }

  function recomputeAnchors(){
    const H=window.innerHeight;
    const worldMax=document.documentElement.scrollHeight-H;
    const heroSpan=(journey?journey.offsetHeight:0)
      +(parseFloat(cs(journey).marginBottom)||0)
      -(stage?stage.offsetHeight:0);
    const heroEnd=heroSpan>0?heroSpan*0.78:0;
    const hero1=0;
    const svcTop=docTop(svc);
    const hero2=Math.max(heroEnd,Math.max(0,svcTop-H));

    const svcTrack=svc&&svc.querySelector?svc.querySelector('.service-track'):null;
    const svcSection=svc&&svc.querySelector?svc.querySelector('.services-section'):null;
    const hold0=Math.max(1,(svcTrack?svcTrack.offsetHeight:0)-(svcSection?svcSection.offsetHeight:0));
    const services=Math.round(svcTop-.25*H+(.25*H+hold0)*.76);

    const estTop=docTop(est);
    const estTrack=est&&est.querySelector?est.querySelector('.studio-track'):null;
    const estSection=est&&est.querySelector?est.querySelector('.studio-section'):null;
    const hold1=Math.max(1,(estTrack?estTrack.offsetHeight:0)-(estSection?estSection.offsetHeight:0));
    const studio=Math.round(estTop-.25*H+(.25*H+hold1)*.85);

    const projects=Math.round(docTop(prj));
    const track=prj&&prj.querySelector?prj.querySelector('.stack-track'):null;
    const stg=prj&&prj.querySelector?prj.querySelector('.stack-stage'):null;
    const dock=parseFloat(cs(stg).top)||0;
    stackRange=Math.max(1,(track?track.offsetHeight:0)-(stg?stg.offsetHeight:0));
    stackStart=projects+(track?track.offsetTop:0)-dock;
    stackEnd=Math.min(worldMax,Math.round(stackStart+stackRange));

    const contact=Math.round(docTop(cnt));
    const raw={hero1,hero2,services,studio,projects,contact};
    if(cap){
      Object.assign(raw,{
        services:svcTop,web:svcTop+hold0*.5,ia:svcTop+hold0,
        capabilities:docTop(cap),studio:estTop,proposal:estTop+hold1*.25,
        build:estTop+hold1*.5,launch:estTop+hold1*.75,support:estTop+hold1
      });
    }
    const nextAnchors={};
    const nextOrder=[];
    let prev=-Infinity;
    for(const key of NOMINAL){
      const y=clamp(raw[key],0,worldMax);
      if(!nextOrder.length||y>prev+1){
        nextAnchors[key]=y;
        nextOrder.push(key);
        prev=y;
      }
    }
    anchors=nextAnchors;
    order=nextOrder;
    stops=order.map(key=>({key,y:anchors[key]}));
    if(stackFreeExists()&&anchors.contact!==undefined&&stackEnd<anchors.contact-1){
      stops.push({key:'stackEnd',y:stackEnd});
    }
    stops.sort((a,b)=>a.y-b.y);
  }

  function resolveKey(key){
    if(order.includes(key))return key;
    const i=NOMINAL.indexOf(key);
    if(i<0)return order[order.length-1];
    for(let k=i;k<NOMINAL.length;k++)if(order.includes(NOMINAL[k]))return NOMINAL[k];
    return order[order.length-1];
  }
  const posOf=key=>key==='stackEnd'?stackEnd:anchors[key];

  function sceneKeyAt(y){
    for(let i=order.length-1;i>=0;i--){
      if(y>=anchors[order[i]]-1)return order[i];
    }
    return order[0];
  }
  function nextStop(y){
    for(const stop of stops)if(stop.y>y+2)return stop;
    return null;
  }
  function prevStop(y){
    for(let i=stops.length-1;i>=0;i--)if(stops[i].y<y-2)return stops[i];
    return null;
  }

  function prevent(e){
    if(e&&e.cancelable!==false&&typeof e.preventDefault==='function')e.preventDefault();
  }

  function trackFraction(chapterEl,track,section){
    if(!chapterEl)return 0;
    const hold=Math.max(1,(track?track.offsetHeight:0)-(section?section.offsetHeight:0));
    return clamp(-chapterEl.getBoundingClientRect().top/hold,0,1);
  }
  function buildSnapshot(){
    const y=window.scrollY||0;
    const H=window.innerHeight||1;
    const heroSpan=(journey?journey.offsetHeight:0)
      +(parseFloat(cs(journey).marginBottom)||0)
      -(stage?stage.offsetHeight:0);
    const hero=clamp(y/Math.max(1,heroSpan),0,1);
    const chapters=chapterEls.map(el=>({
      id:el.id||'',
      progress:clamp(1-el.getBoundingClientRect().top/H,0,1),
    }));
    const svcTrack=svc&&typeof svc.querySelector==='function'?svc.querySelector('.service-track'):null;
    const svcSection=svc&&typeof svc.querySelector==='function'?svc.querySelector('.services-section'):null;
    const servicesFraction=trackFraction(svc,svcTrack,svcSection);
    const estTrack=est&&typeof est.querySelector==='function'?est.querySelector('.studio-track'):null;
    const estSection=est&&typeof est.querySelector==='function'?est.querySelector('.studio-section'):null;
    const methodsFraction=trackFraction(est,estTrack,estSection);
    const stackFraction=clamp((y-stackStart)/Math.max(1,stackEnd-stackStart),0,1);
    const stackLast=stackCardLast();
    const raw=stackFraction*stackLast;
    return {
      enabled:enabled(),
      animating,
      scene:currentKey,
      scrollY:y,
      maxScroll:maxScroll(),
      hero,
      chapters,
      services:{fraction:servicesFraction,index:clamp(Math.round(servicesFraction*2),0,2)},
      methods:{fraction:methodsFraction,index:clamp(Math.round(methodsFraction*4),0,4)},
      stack:{start:stackStart,end:stackEnd,fraction:stackFraction,raw,current:Math.round(raw),index:Math.floor(raw)},
      capabilities:{selected},
    };
  }
  function publishSnapshot(force){
    const next=buildSnapshot();
    let key='';
    try{key=JSON.stringify(next)}catch{key=''}
    if(!force&&key&&key===publishedKey)return false;
    publishedKey=key;
    snapshot=next;
    if(window.hcScenes)window.hcScenes.snapshot=next;
    if(typeof window.CustomEvent==='function'&&typeof document.dispatchEvent==='function'){
      document.dispatchEvent(new window.CustomEvent('hc-progress',{detail:next}));
    }
    return true;
  }
  function setScene(sceneKey){
    if(!sceneKey||sceneKey===currentKey)return;
    currentKey=sceneKey;
    if(document.body&&document.body.dataset)document.body.dataset.scene=sceneKey;
    if(typeof window.CustomEvent==='function'&&typeof document.dispatchEvent==='function'){
      document.dispatchEvent(new window.CustomEvent('hc-scene-change',{detail:{scene:sceneKey}}));
    }
    publishSnapshot();
  }

  function scrollInstant(y){
    try{window.scrollTo({top:y,left:0,behavior:'instant'})}
    catch{window.scrollTo(0,y)}
  }
  function jumpTo(y,sceneKey){
    y=clamp(y,0,maxScroll());
    scrollInstant(y);
    setScene(sceneKey||sceneKeyAt(y));
    syncTouchAction();
    publishSnapshot();
    if(enabled())recordLocation();
  }
  function clearSettleTimer(){
    if(settleTimer!==null){
      if(typeof window.clearTimeout==='function')window.clearTimeout(settleTimer);
      settleTimer=null;
    }
  }
  function stopTween(){
    animating=false;
    tweenKey=null;
    tweenToken++;
    if(rafId!==null){
      if(typeof window.cancelAnimationFrame==='function')window.cancelAnimationFrame(rafId);
      rafId=null;
    }
  }

  function goTo(key,opts){
    const k=key==='stackEnd'?'stackEnd':resolveKey(key);
    goToPosition(posOf(k),k==='stackEnd'?'projects':k,opts);
  }
  function goToPosition(targetY,sceneKey,opts){
    opts=opts||{};
    targetY=clamp(targetY,0,maxScroll());
    const from=window.scrollY;
    const distance=Math.abs(targetY-from);
    clearSettleTimer();
    if(distance<.5){
      stopTween();
      scrollInstant(targetY);
      setScene(sceneKey);
      syncTouchAction();
      publishSnapshot();
      if(enabled())recordLocation();
      return;
    }
    stopTween();
    animating=true;
    tweenKey=sceneKey;
    setScene(sceneKey);
    publishSnapshot();
    const token=++tweenToken;
    const start=clock();
    // Validated production pace: hero cuts are brisk, other scenes breathe, focus moves are quick.
    // Service subscene morphs (services <-> web <-> ia) keep the prototype's quick 1100 ms handoff.
    const heroCut=sceneKey==='hero1'||sceneKey==='hero2';
    const serviceAnchors=[anchors.services,anchors.web,anchors.ia];
    const near=(value,list)=>list.some(y=>Number.isFinite(y)&&Math.abs(y-value)<2);
    const morph=cap&&near(targetY,serviceAnchors)&&near(from,serviceAnchors);
    const duration=morph&&!opts.settle
      ? 1100
      : opts.settle
        ? clamp(distance*1.5,480,1000)
        : opts.focus
          ? clamp(distance*1.6,1600,4200)
          : heroCut
            ? clamp(distance*2.6,2400,9600)
            : clamp(distance*3.8,3000,9600);
    const ease=opts.settle?easeOutCubic:smoothstep;
    if(typeof window.requestAnimationFrame!=='function'){
      scrollInstant(targetY);
      animating=false;
      landAt=clock();
      tweenKey=null;
      gateAt=clock()+180;
      setScene(sceneKey);
      syncTouchAction();
      publishSnapshot();
      if(enabled())recordLocation();
      return;
    }
    function frame(now){
      if(token!==tweenToken)return;
      if(typeof now!=='number')now=clock();
      const t=clamp((now-start)/duration,0,1);
      if(t>=1){
        scrollInstant(targetY);
        animating=false;
        landAt=clock();
        tweenKey=null;
        gateAt=clock()+180;
        setScene(sceneKey);
        syncTouchAction();
        publishSnapshot();
        if(enabled())recordLocation();
        rafId=null;
        return;
      }
      window.scrollTo({top:from+(targetY-from)*ease(t),left:0,behavior:'instant'});
      publishSnapshot();
      rafId=window.requestAnimationFrame(frame);
    }
    rafId=window.requestAnimationFrame(frame);
  }

  function onWheel(e){
    if(!enabled()||e.ctrlKey)return;
    const now=clock();
    const quiet=now-lastWheel>WHEEL_SILENCE;
    lastWheel=now;
    if(e.deltaY===0){
      if(animating)prevent(e);
      return;
    }
    const dir=e.deltaY>0?1:-1;
    if(animating){
      // Keep the gesture that is running a tween latched until a real silence.
      wheelLocked=true;
      prevent(e);
      return;
    }
    // One physical wheel gesture advances at most one stop; a real silence re-arms it.
    if(quiet)wheelLocked=false;
    const y=window.scrollY;
    if(inStackZone(y)){
      if(y<=anchors.projects+2){
        if(dir>0)return;
        prevent(e);
        if(!wheelLocked&&now>=gateAt){
          wheelLocked=true;
          goTo(resolveKey(cap?'support':'studio'));
        }
        return;
      }
      if(y>=stackEnd-2){
        if(dir<0)return;
        prevent(e);
        if(!wheelLocked&&now>=gateAt){
          wheelLocked=true;
          goTo('contact');
        }
        return;
      }
      return;
    }
    if(anchors.contact!==undefined&&y>=anchors.contact-2){
      if(y>anchors.contact+2)return;
      if(dir>0)return;
      prevent(e);
      if(!wheelLocked&&now>=gateAt){
        wheelLocked=true;
        goTo(stackFreeExists()?'stackEnd':resolveKey('projects'));
      }
      return;
    }
    if(now<landAt+LAND_HOLD){
      // Hold the stop just reached: continued wheel events keep the gesture latched.
      wheelLocked=true;
      prevent(e);
      return;
    }
    prevent(e);
    if(wheelLocked||now<gateAt)return;
    const stop=dir>0?nextStop(y):prevStop(y);
    if(stop){
      wheelLocked=true;
      goTo(stop.key);
    }
  }

  function onTouchStart(e){
    if(!enabled()||!e.touches||e.touches.length!==1){touch=null;return;}
    syncTouchAction();
    const p=e.touches[0];
    touch={x:p.clientX,y:p.clientY,free:isFreeZone(window.scrollY),leave:null,dir:0};
  }
  function onTouchMove(e){
    if(!enabled()||!touch||!e.touches||e.touches.length!==1)return;
    const p=e.touches[0],dy=touch.y-p.clientY,dx=touch.x-p.clientX;
    // Classify travel before canceling: taps and small drift must keep their click.
    const vertical=Math.abs(dy)>24&&Math.abs(dy)>=Math.abs(dx);
    if(animating){if(vertical)prevent(e);return;}
    if(touch.free){
      const y=window.scrollY;
      if(touch.leave===null&&vertical){
        const nearStart=stackFreeExists()&&y>=anchors.projects-24&&y<=anchors.projects+24;
        const nearEnd=stackFreeExists()&&y>=stackEnd-24&&y<=stackEnd+24;
        const nearContact=anchors.contact!==undefined&&y>=anchors.contact-24&&y<=anchors.contact+24;
        if(nearStart&&dy<-24){prevent(e);touch.leave=cap?'support':'studio';}
        else if(nearEnd&&dy>24){prevent(e);touch.leave='contact';}
        else if(nearContact&&dy<-24){prevent(e);touch.leave=stackFreeExists()?'stackEnd':'projects';}
      }
      if(touch.leave!==null)prevent(e);
      return;
    }
    if(vertical||touch.dir){
      prevent(e);
      touch.dir=vertical?(dy>0?1:-1):0;
    }
  }
  function onTouchEnd(){
    if(!enabled()||!touch)return;
    const t=touch;
    touch=null;
    if(animating)return;
    if(t.leave){
      goTo(t.leave);
      return;
    }
    if(t.dir){
      const y=window.scrollY;
      if(isFreeZone(y))return;
      const stop=t.dir>0?nextStop(y):prevStop(y);
      if(stop)goTo(stop.key);
    }
  }

  function onKey(e){
    if(!enabled()||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
    const target=e.target;
    if(target&&typeof target.closest==='function'
      &&target.closest('input,textarea,select,[contenteditable]'))return;
    let dir=0;
    if(e.key==='ArrowDown'||e.key==='PageDown')dir=1;
    else if(e.key==='ArrowUp'||e.key==='PageUp')dir=-1;
    else if(e.key===' '||e.key==='Spacebar'||e.key==='Space'){
      if(target&&typeof target.closest==='function'&&target.closest('button,a,summary'))return;
      dir=e.shiftKey?-1:1;
    }else return;
    if(animating){
      if(!isFreeZone(window.scrollY))prevent(e);
      return;
    }
    if(e.repeat){
      if(!isFreeZone(window.scrollY))prevent(e);
      return;
    }
    const y=window.scrollY;
    if(inStackZone(y)){
      if(y<=anchors.projects+2&&dir<0){
        prevent(e);
        goTo(resolveKey(cap?'support':'studio'));
      }else if(y>=stackEnd-2&&dir>0){
        prevent(e);
        goTo('contact');
      }
      return;
    }
    if(anchors.contact!==undefined&&y>=anchors.contact-2){
      if(y<=anchors.contact+2&&dir<0){
        prevent(e);
        goTo(stackFreeExists()?'stackEnd':resolveKey('projects'));
      }
      return;
    }
    prevent(e);
    const stop=dir>0?nextStop(y):prevStop(y);
    if(stop)goTo(stop.key);
  }

  const hashKey=hash=>{
    if(!hash||hash.length<2)return null;
    return HASH_KEYS[hash.slice(1)]||null;
  };

  function onClick(e){
    if(!enabled()||e.defaultPrevented||e.button!==0
      ||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const target=e.target;
    const a=target&&typeof target.closest==='function'?target.closest('a[href^="#"]'):null;
    if(!a)return;
    const hash=a.getAttribute('href');
    if(!hash||hash==='#'||hash==='#main')return;
    const key=hashKey(hash);
    if(!key)return;
    const resolved=resolveKey(key);
    prevent(e);
    try{window.history.pushState(null,'',hash)}catch{}
    if(animating)stopTween();
    goTo(resolved,{focus:true});
  }

  function onPopState(){
    if(!enabled())return;
    const hash=window.location&&window.location.hash;
    const key=hash?hashKey(hash):'hero1';
    if(!key)return;
    if(animating)stopTween();
    goTo(resolveKey(key),{focus:true});
  }

  function focus(target){
    if(!enabled())return false;
    if(!target||typeof target.closest!=='function')return false;
    if(target.closest('header, .site-footer'))return false;
    let key=null;
    if(target.closest('.journey')){
      key=target.closest('.copy.second')?'hero2':'hero1';
    }else if(cap&&target.closest('.selectors,.method'))key=hashKey(target.getAttribute('href'));
    else if(cap&&target.closest('#servicios'))key=['services','web','ia'][Number(target.closest('article')?.dataset.offer||0)];
    else if(cap&&target.closest('#capacidades'))key='capabilities';
    else if(target.closest('#servicios'))key='services';
    else if(target.closest('#estudio'))key='studio';
    else if(target.closest('#proyectos'))key='projects';
    else if(target.closest('#contacto'))key='contact';
    else return false;

    if(key==='projects'){
      const card=target.closest('.project');
      if(card){
        const cards=prj?[...prj.querySelectorAll('.project')]:[];
        const idx=cards.indexOf(card);
        const dest=clamp(stackStart+stackRange*(idx/Math.max(1,cards.length-1)),anchors.projects,stackEnd);
        if(animating)stopTween();
        if(Math.abs(window.scrollY-dest)>2)goToPosition(dest,'projects',{focus:true});
        return true;
      }
      if(window.scrollY>=anchors.projects-2&&window.scrollY<=stackEnd+2)return true;
      if(animating)stopTween();
      goTo('projects',{focus:true});
      return true;
    }
    const resolved=resolveKey(key);
    if(resolved==='contact'&&window.scrollY>=anchors.contact-2)return true;
    if(animating)stopTween();
    if(Math.abs(window.scrollY-anchors[resolved])>2)goTo(resolved,{focus:true});
    return true;
  }

  function state(){
    return {
      enabled:enabled(),animating,scene:currentKey,
      anchors:{...anchors},stackEnd,order:[...order],maxScroll:maxScroll(),
    };
  }

  // Nearest allowed rest for native leftovers; free zones stay put.
  function nearestAllowed(y){
    for(const key of order){
      if(Math.abs(y-anchors[key])<=1.5)return null;
    }
    let best=null;
    const consider=(distance,targetY,targetKey,free)=>{
      if(distance<0)distance=0;
      if(!best||distance<best.distance)best={distance,targetY,targetKey,free};
    };
    for(const key of order)consider(Math.abs(y-anchors[key]),anchors[key],key,false);
    if(stackFreeExists()){
      if(y>=anchors.projects&&y<=stackEnd){
        consider(0,y,'projects',true);
      }else{
        const dA=Math.abs(y-anchors.projects),dB=Math.abs(y-stackEnd);
        if(dA<=dB)consider(dA,anchors.projects,'projects',false);
        else consider(dB,stackEnd,'projects',false);
      }
    }
    if(anchors.contact!==undefined){
      if(y>=anchors.contact)consider(0,y,'contact',true);
      else consider(anchors.contact-y,anchors.contact,'contact',false);
    }
    if(!best)return null;
    if(best.distance===0&&best.free)return null;
    return best;
  }

  function snapInstant(){
    const y=window.scrollY;
    const n=nearestAllowed(y);
    if(n)jumpTo(n.targetY,n.targetKey);
    else setScene(sceneKeyAt(y));
  }
  function normalizeInitial(){
    if(!enabled())return;
    const hash=window.location&&window.location.hash;
    const key=hashKey(hash);
    if(key){
      const resolved=resolveKey(key);
      jumpTo(posOf(resolved),resolved);
      return;
    }
    snapInstant();
  }

  function captureLocation(){
    const y=window.scrollY;
    for(const key of order){
      if(Math.abs(y-anchors[key])<=1.5)return {type:'anchor',key};
    }
    if(stackFreeExists()&&y>=anchors.projects&&y<=stackEnd){
      return {type:'stack',t:clamp((y-anchors.projects)/(stackEnd-anchors.projects),0,1)};
    }
    if(anchors.contact!==undefined&&y>anchors.contact){
      const span=maxScroll()-anchors.contact;
      return {type:'tail',t:span>0?clamp((y-anchors.contact)/span,0,1):0};
    }
    return {type:'anchor',key:sceneKeyAt(y)};
  }
  function restoreLocation(loc){
    let y,targetKey=loc.key;
    if(loc.type==='stack'){
      y=anchors.projects+loc.t*(stackEnd-anchors.projects);
      targetKey='projects';
    }else if(loc.type==='tail'){
      y=anchors.contact+loc.t*(maxScroll()-anchors.contact);
      targetKey='contact';
    }else{
      y=anchors[loc.key];
    }
    if(!Number.isFinite(y))return false;
    jumpTo(clamp(y,0,maxScroll()),targetKey);
    return true;
  }
  function recordLocation(){
    if(!enabled())return;
    const loc=captureLocation();
    if(loc&&(loc.type!=='anchor'||anchors[loc.key]!==undefined))savedLoc=loc;
  }
  function naturalReadingLocation(){
    const y=window.scrollY||0;
    const line=y+Math.min(window.innerHeight*.35,260);
    const sections=document.querySelectorAll?[...document.querySelectorAll('[data-section]')]:[];
    const map={inicio:'hero1',servicios:'services',capacidades:'capabilities',estudio:'studio',proyectos:'projects',contacto:'contact'};
    let key='hero1';
    for(const section of sections){
      const top=section.getBoundingClientRect().top+y;
      if(top<=line)key=map[section.id]||key;
    }
    if(key==='hero1'){
      const second=document.querySelector?document.querySelector('.copy.second'):null;
      if(second&&typeof window.getComputedStyle==='function'){
        const style=window.getComputedStyle(second);
        const visible=style.visibility!=='hidden'&&Number(style.opacity)>.5;
        if(visible&&(style.position==='absolute'||second.getBoundingClientRect().top+y<=line))key='hero2';
      }
    }
    return {type:'anchor',key:resolveKey(key)};
  }
  function applyLayoutChange(){
    const active=enabled();
    const captured=active?captureLocation():null;
    if(active&&captured)savedLoc=captured;
    naturalLockUntil=clock()+1200;
    const wasAnimating=animating;
    const rememberedKey=tweenKey;
    if(wasAnimating)stopTween();
    lastWidth=window.innerWidth;
    lastHeight=window.innerHeight;
    recomputeAnchors();
    if(!enabled()){syncTouchAction();publishSnapshot();return;}
    if(wasAnimating&&rememberedKey){
      jumpTo(posOf(rememberedKey),rememberedKey);
      syncTouchAction();
      publishSnapshot();
      return;
    }
    if(captured)restoreLocation(captured);
    else if(savedLoc&&!restoreLocation(savedLoc))snapInstant();
    syncTouchAction();
    publishSnapshot();
  }
  function onResize(){
    const w=window.innerWidth,h=window.innerHeight;if(cap&&enabled()!==wasEnabled){syncEnabled();return;}
    if(w===lastWidth&&Math.abs(h-lastHeight)<.2*lastHeight)return;
    applyLayoutChange();
  }

  function syncEnabled(){
    const now=enabled();
    lastWidth=window.innerWidth;
    lastHeight=window.innerHeight;
    if(!now){
      if(wasEnabled&&!savedLoc)savedLoc={type:'anchor',key:currentKey||'hero1'};
      stopTween();
      touch=null;
      naturalLockUntil=clock()+1200;
    }else if(!wasEnabled){
      recomputeAnchors();
      if(savedLoc&&restoreLocation(savedLoc)){}else snapInstant();
    }
    wasEnabled=now;
    syncTouchAction();
    publishSnapshot();
  }

  function settle(){
    settleTimer=null;
    if(!enabled()||animating)return;
    const n=nearestAllowed(window.scrollY);
    if(n)goToPosition(n.targetY,n.targetKey,{settle:true});
  }
  function onScroll(){
    syncTouchAction();
    const active=enabled();
    if(!animating){
      if(active){
        const key=sceneKeyAt(window.scrollY||0);
        if(key&&key!==currentKey)setScene(key);
        recordLocation();
      }else if(clock()>naturalLockUntil){
        const loc=naturalReadingLocation();
        if(loc&&anchors[loc.key]!==undefined)savedLoc=loc;
      }
    }
    publishSnapshot();
    if(!active||animating)return;
    clearSettleTimer();
    if(typeof window.setTimeout!=='function'){
      settle();
      return;
    }
    settleTimer=window.setTimeout(settle,140);
  }

  recomputeAnchors();
  currentKey=sceneKeyAt(window.scrollY);
  if(document.body&&document.body.dataset)document.body.dataset.scene=currentKey;
  window.hcScenes={focus,state,snapshot:null};
  publishSnapshot(true);
  if(cap&&typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(()=>{
      if(!animating)applyLayoutChange();
    });
    for(const section of [svc,cap,est,prj,cnt])observer.observe(section);
  }
  normalizeInitial();
  if(enabled())recordLocation();
  syncTouchAction();
  publishSnapshot();

  window.addEventListener('wheel',onWheel,{passive:false});
  window.addEventListener('touchstart',onTouchStart,{passive:true});
  window.addEventListener('touchmove',onTouchMove,{passive:false});
  window.addEventListener('touchend',onTouchEnd,{passive:true});
  window.addEventListener('touchcancel',onTouchEnd,{passive:true});
  window.addEventListener('popstate',onPopState);
  window.addEventListener('resize',onResize);
  window.addEventListener('scroll',onScroll,{passive:true});
  document.addEventListener('keydown',onKey);
  document.addEventListener('click',onClick);
  document.addEventListener('hc-language-change',()=>applyLayoutChange());
  document.addEventListener('hc-layout-change',()=>applyLayoutChange());
  document.addEventListener('feature',event=>{
    const raw=event&&event.detail;
    const value=raw&&typeof raw==='object'?(raw.selected??raw.index??raw.value):raw;
    const n=Number(value);
    if(!Number.isFinite(n))return;
    const next=clamp(Math.round(n),0,13);
    if(next===selected)return;
    selected=next;
    publishSnapshot();
  });
  window.addEventListener('orientationchange',()=>applyLayoutChange());
  if(document.fonts&&document.fonts.ready&&typeof document.fonts.ready.then==='function'){
    document.fonts.ready.then(()=>applyLayoutChange()).catch?.(()=>{});
  }

  if(typeof window.MutationObserver==='function'&&pause){
    try{
      const observer=new window.MutationObserver(syncEnabled);if(cap)observer.observe(document.body,{attributes:true,attributeFilter:["class"]});
      if(observer&&typeof observer.observe==='function'){
        observer.observe(pause,{attributes:true,attributeFilter:['aria-pressed']});
      }
    }catch{}
  }
  if(reduce&&typeof reduce.addEventListener==='function')reduce.addEventListener('change',syncEnabled);
})();
