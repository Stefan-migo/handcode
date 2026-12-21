import * as T from './three.module.js';
export function makeObjects(scene,geometry,metal){
  const group=()=>{const g=new T.Group();scene.add(g);return g};
  const frame=group(),web=group(),network=group(),hub=group();
  const ivory=new T.MeshStandardMaterial({color:0xf2e7cd,metalness:.46,roughness:.21});
  const dark=new T.MeshStandardMaterial({color:0x192824,metalness:.68,roughness:.32});
  const glow=new T.MeshBasicMaterial({color:0xb5f9ca});
  function put(g,geo,mat,x=0,y=0,z=0){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);g.add(o);return o;
  }
  const box=(g,w,h,d,m,x,y,z)=>put(g,new T.BoxGeometry(w,h,d),m,x,y,z);
  // A rigid grid opens up to meet a sphere, a block and a ring.
  const blocks=[new T.SphereGeometry(.39,40,32),new T.BoxGeometry(.7,.7,.7),new T.TorusGeometry(.32,.12,32,64)];
  const frames=blocks.map((geo,i)=>{
    const g=new T.Group();frame.add(g);
    const outline=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.03,1.03,1.03)),new T.LineBasicMaterial({color:0xc4ffdb,transparent:true,opacity:.78}));
    g.add(outline);const part=put(g,geo,[metal,ivory,metal][i]);
    return {g,part,outline};
  });
  const device=(w,h,kind)=>{
    const g=new T.Group();web.add(g);
    box(g,w+.08,h+.08,.075,ivory,0,0,0);
    box(g,w+.045,h+.045,.035,dark,0,0,.045);
    const screen=document.createElement('canvas');screen.width=720;screen.height=Math.round(720*h/w);
    const ctx=screen.getContext('2d'),H=screen.height;
    const grad=ctx.createRadialGradient(520,H*.46,0,470,H*.5,590);
    grad.addColorStop(0,'#749a80');grad.addColorStop(.55,'#233e32');grad.addColorStop(1,'#0b1512');
    ctx.fillStyle=grad;ctx.fillRect(0,0,720,H);
    ctx.fillStyle='#e9efda';ctx.font='600 '+(kind===2?49:26)+'px Segoe UI';ctx.fillText('HandCode',40,65);
    ctx.font='500 '+(kind===2?108:66)+'px Segoe UI';
    ctx.fillText('Hand',40,H*.49);ctx.fillText('Code',40,H*.49+(kind===2?118:74));
    ctx.strokeStyle='#a6dab5';ctx.lineWidth=2;
    for(let i=0;i<17;i++){ctx.beginPath();ctx.ellipse(620,H*.53,106+i*5,142+i*6,.2+i*.053,0,Math.PI*2);ctx.stroke()}
    const map=new T.CanvasTexture(screen);map.colorSpace=T.SRGBColorSpace;
    put(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),0,0,.065);
    if(kind===0){
      const deck=new T.Group();g.add(deck);deck.position.y=-h/2;deck.rotation.x=.08;
      box(deck,w+.16,.07,1.35,ivory,0,-.034,.69);
      box(deck,w*.88,.016,.67,dark,0,.01,.41);
      for(let k=1;k<5;k++)box(deck,w*.88,.01,.012,metal,0,.022,.074+k*.135);
      box(deck,.74,.015,.4,metal,0,.01,1.04);
    }
    return g;
  };
  const devices=[device(2.36,1.48,0),device(.91,1.27,1),device(.57,1.17,2)];
  const balls=[],pins=[];
  const lineMaterial=new T.LineBasicMaterial({color:0xc1eed6,transparent:true,opacity:.56});
  function connect(g,a,b,material=lineMaterial){
    const line=new T.Line(new T.BufferGeometry().setFromPoints([a.position,b.position]),material);
    g.add(line);
    return line;
  }
  for(let i=0;i<32;i++){
    const v=new T.Vector3().setFromSphericalCoords(1.35,Math.acos(1-2*(i+.5)/32),i*2.39996);
    const b=put(network,new T.SphereGeometry(i%4?.066:.112,24,16),i%4?metal:ivory,...v.toArray());
    for(const a of balls)if(a.position.distanceTo(v)<1.01)connect(network,a,b);
    balls.push(b);
  }
  const core=put(hub,geometry,metal);core.scale.setScalar(.45);
  const pinLines=[];
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7,r=i%2?1.38:1.65;
    const node=put(hub,new T.SphereGeometry(.084,24,18),ivory,r*Math.cos(a),r*Math.sin(a),.34*Math.sin(a*3));
    const lineMat=new T.LineBasicMaterial({color:0xc1eed6,transparent:true,opacity:.34});
    connect(hub,core,node,lineMat);pinLines.push(lineMat);pins.push(node);
  }
  function fit(p,time){
    frame.rotation.set(.22,.18+.26*Math.sin(p*3),-.23);
    frames.forEach(({g,part,outline},i)=>{
      const t=T.MathUtils.smoothstep(p,.48+i*.052,.87+i*.052);
      g.position.set((i-1)*(1.07+.14*t),(i===1?.33:-.31)*t,0);
      outline.scale.set(.72+t*.34,.64+t*.42,1);
      part.position.set(0,(1-t)*(i===1?-1:1),1.7*(1-t));
      part.rotation.set(.12+.4*(1-t),time*.23,Math.PI*(1-t));
    });
  }
  function devicesAt(p){
    devices.forEach((o,i)=>{
      const q=T.MathUtils.smoothstep(p,.24+.044*i,.48);
      o.position.set([-.21,-1.1,1.02][i]*q,[.17,-.08,-.35][i]+(1-q)*(i-1),[0,.64,.86][i]);
      o.rotation.set(.16,[-.22,.34,-.38][i]+(1-q)*1.4+(p-.5)*1.5,[-.04,.09,-.05][i]);
    });
  }
  function nodes(time,p){
    network.rotation.set(.25+.1*Math.sin(time*.46),time*.23+p*5,-.18);
    balls.forEach((b,i)=>b.scale.setScalar(.95+.29*Math.sin(time*2+i*1.3)));
  }
  function highlight(index,time){
    hub.rotation.set(.19,.16*Math.sin(time*.5),-.08);
    core.scale.setScalar(.45*(1+.1*Math.sin(time*3.2)));
    core.rotation.y=.48*Math.sin(time*.45);
    pins.forEach((node,i)=>{
      const on=i===index;
      node.material=on?glow:ivory;
      node.scale.setScalar(on?2.1+.3*Math.sin(time*3):1);
      const lineMat=pinLines[i];
      if(lineMat){
        lineMat.color.setHex(on?0xb5f9ca:0xc1eed6);
        lineMat.opacity=on?.98:.34;
      }
    });
  }
  return {frame,web,network,hub,fit,devicesAt,nodes,highlight};
}
