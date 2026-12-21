(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const smoothstep=t=>t*t*(3-2*t);
  const easeOutCubic=t=>1-Math.pow(1-t,3);
  const clock=()=>window.performance&&typeof window.performance.now==='function'
    ? window.performance.now()
    : Date.now();

  const reduce=typeof window.matchMedia==='function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : {matches:false,addEventListener(){}};
  const pause=document.querySelector?document.querySelector('#pause'):null;
  const scrub=document.querySelector?document.querySelector('#scrub'):null;
  const rootEl=document.documentElement;
  let touchAction='';
  const enabled=()=>!(reduce&&reduce.matches)
    &&(!pause||String(pause.textContent||'').trim()!=='Animar');

  function chapters(){
    const p=window.proyecto;
    return p&&Array.isArray(p.capitulos)?p.capitulos:[];
  }
  function geometry(){
    const len=chapters().length;
    const height=window.innerHeight||0;
    const dist=height*1.72;
    const span=len-.24;
    const maxScroll=len>=1?dist*span:0;
    const anchors=[];
    for(let n=0;n<len;n++)anchors.push(n<=0?0:dist*(n+.41));
    const tailStart=anchors.length?anchors[anchors.length-1]:0;
    return {len,dist,span,maxScroll,anchors,tailStart};
  }
  function ready(){
    if(chapters().length<2)return false;
    const style=document.body&&document.body.style;
    return !!(style&&String(style.height||'').trim()!=='');
  }
  function syncTouchAction(){
    if(!rootEl||!rootEl.style)return;
    const active=enabled();
    const free=active&&ready()&&window.scrollY>geometry().tailStart+2;
    const next=!active?'':(free?'pan-y':'none');
    if(touchAction===next)return;
    touchAction=next;
    rootEl.style.touchAction=next;
  }
  function nearestIndex(g,y){
    if(!g.anchors.length)return 0;
    let best=0,bestDistance=Infinity;
    for(let i=0;i<g.anchors.length;i++){
      const distance=Math.abs(y-g.anchors[i]);
      if(distance<bestDistance){bestDistance=distance;best=i;}
    }
    return best;
  }
  function nextIndex(g,y){
    for(let i=0;i<g.anchors.length;i++)if(g.anchors[i]>y+2)return i;
    return null;
  }
  function prevIndex(g,y){
    for(let i=g.anchors.length-1;i>=0;i--)if(g.anchors[i]<y-2)return i;
    return null;
  }

  let animating=false;
  let tweenTarget=null;
  let tweenToken=0;
  let rafId=null;
  let settleTimer=null;
  let gateAt=-1e9;
  let lastWheel=-1e9;
  let touch=null;
  let wasEnabled=enabled();
  let lastWidth=window.innerWidth||0;
  let lastHeight=window.innerHeight||0;

  function prevent(e){
    if(e&&e.cancelable!==false&&typeof e.preventDefault==='function')e.preventDefault();
  }
  function halt(e){
    if(e&&typeof e.stopPropagation==='function')e.stopPropagation();
  }
  function block(e){
    prevent(e);
    halt(e);
  }
  function scrollInstant(y){
    try{window.scrollTo({top:y,left:0,behavior:'instant'});}
    catch(e){window.scrollTo(0,y);}
    syncTouchAction();
  }
  function clearSettleTimer(){
    if(settleTimer!==null){
      if(typeof window.clearTimeout==='function')window.clearTimeout(settleTimer);
      settleTimer=null;
    }
  }
  function stopTween(){
    animating=false;
    tweenTarget=null;
    tweenToken++;
    if(rafId!==null){
      if(typeof window.cancelAnimationFrame==='function')window.cancelAnimationFrame(rafId);
      rafId=null;
    }
  }

  function tweenTo(index,opts){
    opts=opts||{};
    const g=geometry();
    if(index===null||index===undefined||index<0||index>=g.anchors.length)return;
    const targetY=clamp(g.anchors[index],0,g.maxScroll);
    const from=window.scrollY;
    const distance=Math.abs(targetY-from);
    clearSettleTimer();
    if(distance<.5){
      stopTween();
      scrollInstant(targetY);
      return;
    }
    stopTween();
    animating=true;
    tweenTarget=index;
    const token=++tweenToken;
    const start=clock();
    const duration=opts.settle
      ? clamp(distance*1.5,480,1000)
      : clamp(distance*3.4,3200,6800);
    const ease=opts.settle?easeOutCubic:smoothstep;
    if(typeof window.requestAnimationFrame!=='function'){
      scrollInstant(targetY);
      animating=false;
      tweenTarget=null;
      gateAt=clock()+180;
      return;
    }
    function frame(now){
      if(token!==tweenToken)return;
      if(typeof now!=='number')now=clock();
      const t=clamp((now-start)/duration,0,1);
      if(t>=1){
        scrollInstant(targetY);
        animating=false;
        tweenTarget=null;
        rafId=null;
        gateAt=clock()+180;
        return;
      }
      scrollInstant(from+(targetY-from)*ease(t));
      rafId=window.requestAnimationFrame(frame);
    }
    rafId=window.requestAnimationFrame(frame);
  }

  function onWheel(e){
    if(!enabled()||!ready())return;
    if(e.ctrlKey)return;
    const now=clock();
    const quiet=now-lastWheel>110;
    lastWheel=now;
    if(e.deltaY===0){
      if(animating)prevent(e);
      return;
    }
    const dir=e.deltaY>0?1:-1;
    if(animating){
      prevent(e);
      return;
    }
    const g=geometry();
    const y=window.scrollY;
    if(y>g.tailStart+2)return;
    if(y>=g.tailStart-2){
      if(dir>0)return;
      prevent(e);
      if(quiet&&now>=gateAt)tweenTo(g.anchors.length-2);
      return;
    }
    prevent(e);
    if(!quiet||now<gateAt)return;
    const target=dir>0?nextIndex(g,y):prevIndex(g,y);
    if(target!==null)tweenTo(target);
  }

  function onTouchStart(e){
    if(!enabled()||!ready()){touch=null;return;}
    syncTouchAction();
    const target=e.target;
    if(target&&(target===scrub||(typeof target.closest==='function'&&target.closest('#scrub')))){
      touch=null;
      return;
    }
    if(!e.touches||e.touches.length!==1){touch=null;return;}
    const g=geometry();
    const point=e.touches[0];
    const y=window.scrollY;
    if(y>g.tailStart+2){touch=null;return;}
    touch={x:point.clientX,y:point.clientY,dir:0,startScroll:y,manualTail:false};
  }
  function onTouchMove(e){
    if(!enabled()||!ready()){touch=null;return;}
    if(!touch||!e.touches||e.touches.length!==1)return;
    const point=e.touches[0];
    const dy=touch.y-point.clientY;
    const dx=touch.x-point.clientX;
    // Classify travel before cancelling: taps and small drift must keep their click.
    const vertical=Math.abs(dy)>24&&Math.abs(dy)>=Math.abs(dx);
    if(animating){
      if(vertical)prevent(e);
      return;
    }
    const g=geometry();
    // Dragging down from the last chapter rest pans into the native tail one to one.
    if(touch.manualTail){
      if(dy>0){prevent(e);scrollInstant(clamp(touch.startScroll+dy,0,g.maxScroll));}
      return;
    }
    if(touch.startScroll>=g.tailStart-2){
      if(!vertical)return;
      if(dy>0){
        touch.manualTail=true;
        touch.dir=0;
        prevent(e);
        scrollInstant(clamp(touch.startScroll+dy,0,g.maxScroll));
        return;
      }
      prevent(e);
      touch.dir=-1;
      return;
    }
    if(vertical||touch.dir){
      prevent(e);
      touch.dir=vertical?(dy>0?1:-1):0;
    }
  }
  function onTouchEnd(){
    if(!enabled()||!ready()){touch=null;return;}
    if(!touch)return;
    const t=touch;
    touch=null;
    if(animating||t.manualTail)return;
    if(!t.dir)return;
    const g=geometry();
    const y=window.scrollY;
    if(y>g.tailStart+2)return;
    if(y>=g.tailStart-2){
      if(t.dir>0)return;
      tweenTo(g.anchors.length-2);
      return;
    }
    const target=t.dir>0?nextIndex(g,y):prevIndex(g,y);
    if(target!==null)tweenTo(target);
  }
  function onTouchCancel(){
    touch=null;
  }

  function isEditable(target){
    if(!target)return false;
    if(target===scrub)return true;
    if(typeof target.closest!=='function')return !!target.isContentEditable;
    if(target.closest('#scrub'))return true;
    if(target.closest('input,textarea,select,[contenteditable]'))return true;
    return !!target.isContentEditable;
  }
  function onKey(e){
    if(!enabled()||!ready())return;
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
    const target=e.target;
    if(isEditable(target))return;
    const key=e.key;
    let dir=0;
    let horizontal=false;
    if(key==='ArrowDown'||key==='PageDown')dir=1;
    else if(key==='ArrowUp'||key==='PageUp')dir=-1;
    else if(key==='ArrowRight'){dir=1;horizontal=true;}
    else if(key==='ArrowLeft'){dir=-1;horizontal=true;}
    else if(key===' '||key==='Spacebar'||key==='Space'){
      if(target&&typeof target.closest==='function'&&target.closest('button,a,summary'))return;
      dir=e.shiftKey?-1:1;
    }else return;
    if(animating||e.repeat){block(e);return;}
    const g=geometry();
    const y=window.scrollY;
    if(y>g.tailStart+2){
      halt(e);
      if(horizontal)prevent(e);
      return;
    }
    if(y>=g.tailStart-2){
      if(dir>0){
        halt(e);
        if(horizontal)prevent(e);
        return;
      }
      block(e);
      tweenTo(g.anchors.length-2);
      return;
    }
    block(e);
    const targetIndex=dir>0?nextIndex(g,y):prevIndex(g,y);
    if(targetIndex!==null)tweenTo(targetIndex);
  }

  function onScroll(){
    syncTouchAction();
    if(!enabled()||!ready()||animating)return;
    clearSettleTimer();
    if(typeof window.setTimeout!=='function'){
      settle();
      return;
    }
    settleTimer=window.setTimeout(settle,140);
  }
  function settle(){
    settleTimer=null;
    if(!enabled()||!ready()||animating)return;
    const g=geometry();
    const y=window.scrollY;
    if(y>=g.tailStart-1.5)return;
    const index=nearestIndex(g,y);
    if(Math.abs(y-g.anchors[index])>1.5)tweenTo(index,{settle:true});
  }
  function snapInstant(){
    if(!ready())return;
    const g=geometry();
    const y=window.scrollY;
    if(y>g.tailStart)return;
    const index=nearestIndex(g,y);
    scrollInstant(g.anchors[index]);
  }
  function syncEnabled(){
    const now=enabled();
    if(!now){
      stopTween();
      touch=null;
      clearSettleTimer();
    }else if(!wasEnabled){
      clearSettleTimer();
      snapInstant();
    }
    wasEnabled=now;
    syncTouchAction();
  }

  function onResize(){
    const width=window.innerWidth||0;
    const height=window.innerHeight||0;
    if(width===lastWidth&&height===lastHeight)return;
    const wasAnimating=animating;
    const remembered=tweenTarget;
    const oldDist=lastHeight*1.72;
    if(wasAnimating)stopTween();
    touch=null;
    clearSettleTimer();
    lastWidth=width;
    lastHeight=height;
    const g=geometry();
    if(wasAnimating&&remembered!==null&&remembered>=0&&remembered<g.anchors.length){
      scrollInstant(clamp(g.anchors[remembered],0,g.maxScroll));
      return;
    }
    if(oldDist>0){
      const progress=window.scrollY/oldDist;
      scrollInstant(clamp(progress*g.dist,0,g.maxScroll));
    }
  }
  function onPageShow(e){
    if(!e||!e.persisted)return;
    stopTween();
    touch=null;
    clearSettleTimer();
    syncTouchAction();
  }

  function state(){
    const g=geometry();
    return {
      enabled:enabled(),
      animating,
      ready:ready(),
      chapter:nearestIndex(g,window.scrollY),
      anchors:g.anchors.slice(),
      tailStart:g.tailStart,
      maxScroll:g.maxScroll,
    };
  }

  window.hcEscenas={state};

  window.addEventListener('wheel',onWheel,{passive:false});
  window.addEventListener('touchstart',onTouchStart,{passive:true});
  window.addEventListener('touchmove',onTouchMove,{passive:false});
  window.addEventListener('touchend',onTouchEnd,{passive:true});
  window.addEventListener('touchcancel',onTouchCancel,{passive:true});
  window.addEventListener('keydown',onKey,true);
  window.addEventListener('resize',onResize);
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('pageshow',onPageShow);

  if(pause&&typeof pause.addEventListener==='function')pause.addEventListener('click',syncEnabled);
  if(typeof window.MutationObserver==='function'&&pause){
    try{
      const observer=new window.MutationObserver(syncEnabled);
      if(observer&&typeof observer.observe==='function'){
        observer.observe(pause,{attributes:true,childList:true,characterData:true,subtree:true});
      }
    }catch(e){}
  }
  if(reduce){
    if(typeof reduce.addEventListener==='function')reduce.addEventListener('change',syncEnabled);
    else if(typeof reduce.addListener==='function')reduce.addListener(syncEnabled);
  }
  syncTouchAction();
})();
