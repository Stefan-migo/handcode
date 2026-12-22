import * as T from './three.module.js';
import {createATuMedida} from './motion-pieces.js';

function iconTexture(draw){
  const size=192,c=document.createElement('canvas');
  c.width=c.height=size;
  const g=c.getContext('2d');
  g.setTransform(size/128,0,0,size/128,0,0);
  g.clearRect(0,0,128,128);
  g.lineWidth=8;g.lineCap='round';g.lineJoin='round';
  g.strokeStyle='#fff';g.fillStyle='#fff';
  draw(g);
  const texture=new T.CanvasTexture(c);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}
function rr(g,x,y,w,h,r){
  g.beginPath();
  g.moveTo(x+r,y);
  g.lineTo(x+w-r,y);g.arcTo(x+w,y,x+w,y+r,r);
  g.lineTo(x+w,y+h-r);g.arcTo(x+w,y+h,x+w-r,y+h,r);
  g.lineTo(x+r,y+h);g.arcTo(x,y+h,x,y+h-r,r);
  g.lineTo(x,y+r);g.arcTo(x,y,x+r,y,r);
  g.closePath();
}
function dot(g,x,y,r){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
}
function star(g,x,y,R){
  g.beginPath();
  for(let i=0;i<8;i++){
    const a=-Math.PI/2+i*Math.PI/4,rad=i%2?R*.32:R;
    const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;
    if(i)g.lineTo(px,py);else g.moveTo(px,py);
  }
  g.closePath();g.stroke();
}
// Icons in the exact order of #capacidades .choices buttons.
const iconDraws=[
  // 1 Cotizadores interactivos — calculator
  g=>{
    rr(g,30,16,68,96,12);g.stroke();
    g.beginPath();g.moveTo(44,40);g.lineTo(84,40);g.stroke();
    for(const y of [62,80,98])for(const x of [46,64,82])dot(g,x,y,4);
  },
  // 2 Reservas y agendas online — calendar
  g=>{
    rr(g,22,30,84,78,10);g.stroke();
    g.beginPath();
    g.moveTo(22,50);g.lineTo(106,50);
    g.moveTo(44,20);g.lineTo(44,42);
    g.moveTo(84,20);g.lineTo(84,42);
    g.stroke();
    for(const y of [68,88])for(const x of [44,64,84])dot(g,x,y,4);
  },
  // 3 Pagos digitales — credit card
  g=>{
    rr(g,16,36,96,56,10);g.stroke();
    g.beginPath();g.moveTo(16,54);g.lineTo(112,54);g.stroke();
    rr(g,30,66,20,14,4);g.stroke();
    g.beginPath();g.moveTo(62,86);g.lineTo(96,86);g.stroke();
  },
  // 4 Catálogos y tiendas online — shopping bag
  g=>{
    rr(g,28,48,72,58,10);g.stroke();
    g.beginPath();
    g.moveTo(46,48);g.bezierCurveTo(46,20,82,20,82,48);
    g.stroke();
  },
  // 5 Paneles administrativos — dashboard layout
  g=>{
    rr(g,16,24,96,80,10);g.stroke();
    g.beginPath();
    g.moveTo(16,44);g.lineTo(112,44);
    g.moveTo(44,44);g.lineTo(44,104);
    g.moveTo(44,74);g.lineTo(112,74);
    g.stroke();
  },
  // 6 Gestión de inventario — package
  g=>{
    g.beginPath();
    g.moveTo(64,18);g.lineTo(106,40);g.lineTo(106,86);
    g.lineTo(64,108);g.lineTo(22,86);g.lineTo(22,40);
    g.closePath();g.stroke();
    g.beginPath();
    g.moveTo(22,40);g.lineTo(64,62);g.lineTo(106,40);
    g.moveTo(64,62);g.lineTo(64,108);
    g.stroke();
  },
  // 7 Contenidos autoadministrables — pencil
  g=>{
    g.save();
    g.translate(64,64);g.rotate(-Math.PI/4);
    g.beginPath();
    g.moveTo(-34,-11);g.lineTo(24,-11);g.lineTo(24,11);g.lineTo(-34,11);
    g.moveTo(-34,-11);g.lineTo(-52,0);g.lineTo(-34,11);
    g.moveTo(14,-11);g.lineTo(14,11);
    g.stroke();
    g.restore();
  },
  // 8 Portales de clientes — user
  g=>{
    g.beginPath();g.arc(64,44,17,0,Math.PI*2);g.stroke();
    g.beginPath();
    g.moveTo(28,108);
    g.bezierCurveTo(28,78,42,70,64,70);
    g.bezierCurveTo(86,70,100,78,100,108);
    g.stroke();
  },
  // 9 Asistentes de IA — sparkles
  g=>{
    star(g,52,54,26);star(g,92,34,13);star(g,92,88,16);
  },
  // 10 Automatización de procesos — workflow zap
  g=>{
    g.beginPath();
    g.moveTo(72,14);g.lineTo(34,70);g.lineTo(60,70);
    g.lineTo(52,114);g.lineTo(94,54);g.lineTo(66,54);
    g.closePath();g.stroke();
  },
  // 11 Integraciones con WhatsApp — chat message
  g=>{
    rr(g,18,22,92,66,16);g.stroke();
    g.beginPath();
    g.moveTo(38,88);g.lineTo(34,112);g.lineTo(60,88);
    g.stroke();
    dot(g,42,55,5);dot(g,64,55,5);dot(g,86,55,5);
  },
  // 12 Reportes y estadísticas — bar chart
  g=>{
    g.beginPath();
    g.moveTo(24,22);g.lineTo(24,106);g.lineTo(108,106);
    g.stroke();
    rr(g,38,74,14,32,3);g.stroke();
    rr(g,60,54,14,52,3);g.stroke();
    rr(g,82,34,14,72,3);g.stroke();
  },
  // 13 Integraciones API — code
  g=>{
    g.beginPath();
    g.moveTo(46,38);g.lineTo(22,64);g.lineTo(46,90);
    g.moveTo(82,38);g.lineTo(106,64);g.lineTo(82,90);
    g.moveTo(72,28);g.lineTo(56,100);
    g.stroke();
  },
  // 14 Gestión de clientes y CRM — users
  g=>{
    g.beginPath();g.arc(86,42,12,0,Math.PI*2);g.stroke();
    g.beginPath();
    g.moveTo(78,104);
    g.bezierCurveTo(80,84,92,76,106,78);
    g.bezierCurveTo(112,82,114,92,114,104);
    g.stroke();
    g.beginPath();g.arc(52,48,14,0,Math.PI*2);g.stroke();
    g.beginPath();
    g.moveTo(18,106);
    g.bezierCurveTo(18,80,30,72,52,72);
    g.bezierCurveTo(74,72,86,80,86,106);
    g.stroke();
  }
];

export function makeObjects(scene,geometry,metal){
  const group=()=>{const g=new T.Group();scene.add(g);return g};
  const frame=group(),hub=group();
  const ivory=new T.MeshStandardMaterial({color:0xf2e7cd,metalness:.46,roughness:.21});
  function put(g,geo,mat,x=0,y=0,z=0){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);g.add(o);return o;
  }
  // Scene 2: «A tu medida» replaces the three figures.
  const piece=createATuMedida();
  frame.add(piece.mesh);
  let stillDrawn=false;
  function fit(p,time,still){
    if(still){
      if(!stillDrawn){piece.draw(4.6);stillDrawn=true;}
    }else{
      stillDrawn=false;
      piece.draw(time);
    }
  }
  const core=put(hub,geometry,metal);core.scale.setScalar(.45);
  const pinSize=.26,pins=[],pinLines=[];
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7,r=i%2?1.38:1.65;
    const material=new T.SpriteMaterial({
      map:iconTexture(iconDraws[i]),color:0xf2e7cd,transparent:true,
      depthWrite:false,toneMapped:false
    });
    const node=new T.Sprite(material);
    node.position.set(r*Math.cos(a),r*Math.sin(a),.34*Math.sin(a*3));
    node.scale.setScalar(pinSize);
    hub.add(node);
    const lineMat=new T.LineBasicMaterial({color:0xc1eed6,transparent:true,opacity:.34});
    hub.add(new T.Line(new T.BufferGeometry().setFromPoints([core.position,node.position]),lineMat));
    pinLines.push(lineMat);pins.push(node);
  }
  function highlight(index,time){
    hub.rotation.set(.19,.16*Math.sin(time*.5),-.08);
    core.scale.setScalar(.45*(1+.1*Math.sin(time*3.2)));
    core.rotation.y=.48*Math.sin(time*.45);
    pins.forEach((node,i)=>{
      const on=i===index;
      node.material.color.setHex(on?0xb5f9ca:0xf2e7cd);
      node.scale.setScalar(pinSize*(on?2.1+.3*Math.sin(time*3):1));
      const lineMat=pinLines[i];
      if(lineMat){
        lineMat.color.setHex(on?0xb5f9ca:0xc1eed6);
        lineMat.opacity=on?.98:.34;
      }
    });
  }
  return {frame,ivory,hub,fit,highlight};
}
