import {makeObjects} from './objects.js';
import {createServices} from './services-3d.js';
import {createModulo} from './motion-pieces.js';
import {createStudies} from './studies.js';
import {createOrbit} from './orbita-3d.js';
import * as THREE from './three.module.js';
import {SVGLoader} from './SVGLoader.js';
import svg from './assets/handcode-symbol-color-dark.svg';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const canvas=document.querySelector('#logo'),pause=document.querySelector('#pause');
let paused=reduce.matches,render,orbit=null;
const t=(es,en)=>typeof window!=='undefined'&&window.hcI18n?window.hcI18n.t(es,en):(document.documentElement.lang==='en'?en:es);
function updatePause(){pause.textContent=paused?t('Reanudar','Resume'):t('Pausar','Pause');pause.setAttribute('aria-pressed',String(paused));orbit?.setPaused(paused);}
updatePause();pause.addEventListener('click',()=>{paused=!paused;updatePause()});reduce.addEventListener('change',e=>{paused=e.matches;updatePause()});document.addEventListener('hc-language-change',updatePause);
try{
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setClearColor(0x101412,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.z=8;
// A local studio environment gives metallic surfaces something to reflect.
const studio=new THREE.Scene();studio.background=new THREE.Color(0x5d7d63);
for(const [x,y,z,w,h,color] of [[-4,3,3,5,7,0xf0ede2],[4,1,2,3,6,0xa6dab5],[0,5,-2,7,2,0xf0ede2]]){
const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));panel.position.set(x,y,z);panel.lookAt(0,0,0);studio.add(panel);
}
const pmrem=new THREE.PMREMGenerator(renderer);const environment=pmrem.fromScene(studio,.05);scene.environment=environment.texture;pmrem.dispose();
scene.add(new THREE.HemisphereLight(0xf0ede2,0x193f32,2.2));
for(const [color,intensity,x,y,z] of [[0xf0ede2,5,-3,4,5],[0xa6dab5,4,4,1,2],[0x5d7d63,3,-2,-3,-2]]){const l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)}
// The source SVG outline is retained. Extrusion and bevel add volume only.
const data=new SVGLoader().parse(svg);const shape=SVGLoader.createShapes(data.paths[0])[0];
const geometry=new THREE.ExtrudeGeometry(shape,{depth:24,bevelEnabled:true,bevelThickness:7,bevelSize:6,bevelSegments:8,steps:1,curveSegments:24});geometry.center();geometry.rotateX(Math.PI);geometry.scale(.008,.008,.008);geometry.computeVertexNormals();
const material=new THREE.MeshPhysicalMaterial({color:0xa6dab5,metalness:.88,roughness:.19,clearcoat:1,clearcoatRoughness:.2,envMapIntensity:1.1,emissive:0x193f32,emissiveIntensity:.18});
const logo=new THREE.Mesh(geometry,material);scene.add(logo);
const presets={satin:{color:0xa6dab5,metalness:.25,roughness:.27},pearl:{color:0xf0ede2,metalness:.12,roughness:.2},metal:{color:0xa6dab5,metalness:.88,roughness:.19}};
document.querySelectorAll('[data-material]').forEach(b=>b.addEventListener('click',()=>{const p=presets[b.dataset.material];material.color.setHex(p.color);material.metalness=p.metalness;material.roughness=p.roughness;document.querySelectorAll('[data-material]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render?.()}));
let width=innerWidth,height=innerHeight,progress=0,target=0,time=0,last=0,mx=0,my=0;
const backgroundScene=new THREE.Scene();const backgroundCamera=new THREE.Camera();
const backgroundMaterial=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{chapter:{value:0},time:{value:0},resolution:{value:new THREE.Vector2(1,1)},pointer:{value:new THREE.Vector2(0,0)}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;uniform float time,chapter;uniform vec2 resolution,pointer;float grain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 uv=gl_FragCoord.xy/resolution;vec2 q=uv+pointer*.025;
vec2 d=q-.5;
float angle=chapter*1.18;
vec2 direction=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*vec2(4.,-5.);
float phase=dot(d,direction)-.5+time*.15;
phase+=sin(chapter*1.6)*sin(q.y*5.+time*.22)*1.65;
phase=mix(phase,length(d-vec2(.2,0.))*9.-time*.22, smoothstep(3.,4.,chapter));
float a=.5+.5*sin(phase);vec3 c=mix(vec3(.063,.078,.071),vec3(.098,.247,.196),a);c=mix(c,vec3(.651,.855,.71),pow(a,7.)*.72);c=mix(c,vec3(.941,.929,.886),exp(-length(q)*4.)*.35);c*=1.-.39*smoothstep(0.,1.,chapter);c+=(grain(gl_FragCoord.xy)-.5)*.095;gl_FragColor=vec4(c,1.);}`});
backgroundScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),backgroundMaterial));renderer.autoClear=false;
const first=document.querySelector('.first'),second=document.querySelector('.second');
function resize(){width=canvas.clientWidth;height=canvas.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();render?.()}
// One camera keeps the material and reflections consistent across chapters.
// Capabilities now has its own orbit canvas, so scenes map explicitly by kind.
const serviceSlot=document.querySelector('.services-section .sculpture');
const capabilitiesPage=document.querySelector('#capacidades');
const studioSlot=document.querySelector('.studio-section .sculpture');
const stackSlot=document.querySelector('.stack-track');
const contactSlot=document.querySelector('#contacto .sculpture');
const {cube,studio:study,drawMark}=createStudies(scene,geometry,material,shape);
const art=makeObjects(scene,geometry,material);
art.hub.visible=false;
const modulo=createModulo();scene.add(modulo.group);
const services=createServices(cube,material,art.ivory,()=>render?.());
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>THREE.MathUtils.smoothstep(x,0,1);
const entries=[
  {slot:serviceSlot,page:serviceSlot?.closest('.chapter'),chapter:serviceSlot?.closest('section'),object:cube,kind:0},
  {slot:null,page:capabilitiesPage,chapter:capabilitiesPage?.querySelector('.page-section'),object:null,kind:1},
  {slot:studioSlot,page:studioSlot?.closest('.chapter'),chapter:studioSlot?.closest('section'),object:study,kind:2},
  {slot:stackSlot,page:stackSlot?.closest('.chapter'),chapter:stackSlot?.closest('section'),object:null,kind:3},
  {slot:contactSlot,page:contactSlot?.closest('.chapter'),chapter:contactSlot?.closest('section'),object:logo,kind:4},
];
const pages=entries.map(entry=>entry.page);
const journey=document.querySelector('.journey');
const visibleHeight=16*Math.tan(17*Math.PI/180);
const getSnapshot=()=>window.hcScenes&&window.hcScenes.snapshot;
const readHero=()=>{
  const snap=getSnapshot();
  if(snap&&Number.isFinite(snap.hero))return clamp(snap.hero);
  return clamp(scrollY/Math.max(1,journey.offsetHeight+parseFloat(getComputedStyle(journey).marginBottom)-document.querySelector('.stage').offsetHeight));
};
let heroRevealed=false;
render=()=>{
  const mobile=width<=800, still=paused||reduce.matches;
  const snap=getSnapshot();
  const snapChapters=snap&&Array.isArray(snap.chapters)?snap.chapters:null;
  const snapProgressOf=(page,index)=>{
    if(!snapChapters)return null;
    let entry=null;
    if(page&&page.id)entry=snapChapters.find(c=>c&&c.id===page.id)||null;
    if(!entry)entry=snapChapters[index]||null;
    return entry&&Number.isFinite(entry.progress)?clamp(entry.progress):null;
  };
  const p=still?Math.round(target):progress, turn=ease((p-.22)/.56);
  const unit=visibleHeight/height;
  const natural=innerHeight<664||innerWidth<355;

  const outgoing=ease((p-.24)/.25),incoming=ease((p-.51)/.25);
  first.style.opacity=1-outgoing;
  first.style.visibility=outgoing===1?'hidden':'visible';
  first.style.transform='translateX('+(-6*outgoing)+'%)';
  second.style.opacity=incoming;
  second.style.visibility=incoming===0?'hidden':'visible';
  second.style.transform='translateX('+(6*(1-incoming))+'%)';
  if(natural){
    first.style.cssText=second.style.cssText='';
  }
  const sequence=document.body.classList.contains('sequence');
  let exit;
  if(sequence){
    const p0=snapProgressOf(pages[0],0);
    exit=p0!==null?ease((p0-.26)/.16):1-Number(document.querySelector('.stage').style.opacity||1);
  }else{
    exit=clamp(-document.querySelector('.stage').getBoundingClientRect().top/height);
  }
  logo.position.set(mobile?0:width*unit*.22*(1-2*turn), (mobile?-1.39:0)+exit*visibleHeight,0);
  logo.rotation.set(.12+my*.12,.25+turn*Math.PI*1.72+mx*.18+exit*2,Math.sin(time*.6)*.025);
  logo.scale.setScalar(Math.min(mobile?.52:1.1,width*unit*(mobile?.24:.14))*(1+Math.sin(p*Math.PI)*.28)*(1-.7*exit));
  const revealGrid=ease((p-.26)/.32);
  logo.scale.multiplyScalar(1-revealGrid);
  logo.visible=exit<.8&&revealGrid<1;
  art.frame.visible=revealGrid>0&&exit<1;
  art.frame.position.copy(logo.position);
  art.frame.scale.setScalar(Math.min(.88,width*unit*(mobile?.19:.115))*revealGrid*(1-exit));
  art.fit(still?1:Math.min(1,p/.84),time,still);
  if(natural){logo.visible=false;art.frame.visible=false;}
  let chapter=0;
  modulo.group.visible=false;
  entries.forEach((entry,i)=>{
    const slot=entry.slot;
    const page=entry.page;
    if(!page)return;
    const top=page.getBoundingClientRect().top;
    const snapChapter=snapProgressOf(page,i);
    chapter+=ease(snapChapter!==null?snapChapter/.82:(height-top)/(.82*height));
    if(entry.kind===3||entry.kind===1)return;
    if(!slot||!entry.chapter)return;
    const rect=slot.getBoundingClientRect();
    const reveal=Number(entry.chapter.dataset.reveal??1);
    if(rect.bottom<0||rect.top>height||reveal===0){
      if(entry.kind!==4&&entry.object)entry.object.visible=false;
      return;
    }
    const object=entry.object;
    if(!object)return;
    const y=rect.top+rect.height/2;
    const travel=(height/2-y)/height;
    object.visible=true;
    const entryFactor=still?1:ease((.68-Math.abs(travel))/.42);
    object.position.set((rect.left+rect.width/2-width/2)*unit,travel*visibleHeight,0);
    object.scale.setScalar(Math.min(rect.width,rect.height)*unit*[.24,.23,.25,.225,.28][i]*(.52+.48*entryFactor));
    if(entry.kind===0||entry.kind===2){
      const hold=entry.chapter.parentElement.offsetHeight-entry.chapter.offsetHeight;
      const fallbackF=clamp(-top/Math.max(1,hold));
      const detail=entry.kind===0?(snap&&snap.services):(snap&&snap.methods);
      const f=detail&&Number.isFinite(detail.fraction)?clamp(detail.fraction):fallbackF;
      if(entry.kind===0){
        const prog=still?Math.round(f*2):f*2;
        cube.scale.multiplyScalar(reveal);
        const modFade=1-ease((prog-.08)/.26);
        if(modFade>.001){
          modulo.group.visible=true;
          modulo.group.position.copy(cube.position);
          modulo.group.scale.copy(cube.scale).multiplyScalar((mobile?1.19:1)*(1+.09*Math.sin(Math.PI*prog/2)));
          modulo.material.opacity=modFade;
          modulo.draw(still?4.6:time);
        }
        services(prog,time,mobile);
        return;
      }
      drawMark(still?.84:.13+.71*f);
    }else{
      // Give taller forms their natural scroll before the final turn.
      const hold=page.offsetHeight-entry.chapter.offsetHeight;
      const overflow=Math.max(0,entry.chapter.offsetHeight-height);
      const rotation=still||hold<=0?0:ease((-top-overflow)/hold);
      object.rotation.set(.14,.25+rotation*2*Math.PI+(1-reveal)*1.1,0);
    }
    object.scale.multiplyScalar(reveal);
    if(entry.kind!==2)object.rotation.z=(1-reveal)*(entry.kind===0?.85:-.55);
  });
  const uniforms=backgroundMaterial.uniforms;
  uniforms.chapter.value=still?Math.round(chapter):chapter;
  uniforms.time.value=time;
  renderer.getDrawingBufferSize(uniforms.resolution.value);
  uniforms.pointer.value.set(mx,my);
  renderer.clear();
  renderer.render(backgroundScene,backgroundCamera);
  renderer.clearDepth();
  renderer.render(scene,camera);
  if(!heroRevealed){heroRevealed=true;if(typeof window.hcHeroReady==='function')window.hcHeroReady();}
};
function onProgress(){
  target=readHero();
  if(paused||reduce.matches){progress=target;render?.()}
}
function onScroll(){onProgress()}
resize();onScroll();
addEventListener('resize',()=>{resize();onScroll()});
addEventListener('scroll',onScroll,{passive:true});
document.addEventListener('hc-progress',onProgress);
addEventListener('pointermove',e=>{
  if(!paused){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}
},{passive:true});
function loop(now){
  if(!paused&&!document.hidden){
    const dt=Math.min((now-last)/1000,.05);
    time+=dt;
    progress+=(target-progress)*(1-Math.exp(-dt*6));
    render();
  }
  last=now;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
}catch(error){document.body.classList.add('no-webgl');if(typeof window.hcHeroReady==='function')window.hcHeroReady();console.error(error)}
orbit=createOrbit({THREE:{
  WebGLRenderer:THREE.WebGLRenderer,Scene:THREE.Scene,OrthographicCamera:THREE.OrthographicCamera,
  Shape:THREE.Shape,ExtrudeGeometry:THREE.ExtrudeGeometry,Color:THREE.Color,DoubleSide:THREE.DoubleSide,
  PlaneGeometry:THREE.PlaneGeometry,MeshBasicMaterial:THREE.MeshBasicMaterial,PMREMGenerator:THREE.PMREMGenerator,
  Mesh:THREE.Mesh,MeshPhysicalMaterial:THREE.MeshPhysicalMaterial,MeshStandardMaterial:THREE.MeshStandardMaterial,
  HemisphereLight:THREE.HemisphereLight,DirectionalLight:THREE.DirectionalLight,SphereGeometry:THREE.SphereGeometry,
  Group:THREE.Group,CatmullRomCurve3:THREE.CatmullRomCurve3,TubeGeometry:THREE.TubeGeometry,Vector3:THREE.Vector3,
}});
if(orbit)orbit.setPaused(paused);
