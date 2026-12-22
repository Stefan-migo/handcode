import * as T from './three.module.js';

function surface(size){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d');
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return {canvas,g,texture};
}

function clear(g,size){
  g.setTransform(1,0,0,1,0,0);
  g.clearRect(0,0,size,size);
  g.setTransform(size,0,0,size,0,0);
}

// «A tu medida»: a rigid plate splits into nine modules that settle onto a fixed relief.
const AM_PIECES=[1,1.65,3.2,2.35,1.05,1.05,2.65,2.1,.65];
const amEase=x=>x<0?0:x>1?1:x*x*(3-2*x);
function amMix(a,b,p){
  return '#'+a.slice(1).match(/../g).map((s,i)=>
    Math.round(parseInt(s,16)*(1-p)+parseInt(b.slice(1+i*2,3+i*2),16)*p).toString(16).padStart(2,'0')
  ).join('');
}
function aTuMedidaFrame(time,offset=0){
  const t=time%9,out=[],r=(a,b)=>amEase((t-a)/(b-a));
  const angle=.58+.115*Math.cos(t*Math.PI*2/9)+offset,c=Math.cos(angle),s=Math.sin(angle);
  const h=.46-.16*r(1.8,4.9)+.16*r(6.6,8.85),v=Math.sqrt(1-h*h);
  const P=(x,y,z)=>[.5+.084*(x*c-z*s),.5+.084*((2.73-y)*v+(x*s+z*c)*h)];
  function box(x,w,z,y,b,colors){
    const l=x-w/2,u=x+w/2;
    const A=P(l,b,z),B=P(u,b,z),C=P(u,b,-z),D=P(l,b,-z);
    out.push([colors[1],false,[A,B,P(u,y,z),P(l,y,z)]],[colors[2],false,[B,C,P(u,y,-z),P(u,y,z)]],[colors[0],false,[D,C,B,A]]);
  }
  const dark=['#79ad8d','#365f49','#234434'],mint=['#c6f4d6','#90ceaa','#5b997a'];
  const split=r(2.55,3.32)-r(8.03,8.68);
  const level=4.97-1.76*r(.38,1.62)+1.76*r(1.79,2.72);
  for(let i=0;i<9;i++){
    const m=AM_PIECES[i],x=i-4;
    const fit=r(3.05+i*.208,4.13+i*.208)-r(6.92+(8-i)*.065,7.73+(8-i)*.065);
    const pulse=Math.exp(-(((t-5.87-i*.105)/.14)**2));
    box(x,.977,1.18,0,m,dark.map(col=>amMix(col,'#82c59f',pulse*.44)));
    const y=level+(m+.036-level)*fit;
    const touch=Math.exp(-(((t-4.13-i*.208)/.11)**2));
    if(fit>.98)box(x,.973,1.182,m,m+.035,mint.map(col=>amMix(col,'#e0ffe6',touch+pulse*.83)));
    box(x,1-.038*split,1.18,y,y+.52,mint.map(col=>amMix(col,'#f1ffea',.48*touch+.65*pulse)));
  }
  return out;
}

export function createATuMedida(){
  const size=512,{g,texture}=surface(size);
  const material=new T.MeshBasicMaterial({
    map:texture,transparent:true,toneMapped:false,depthWrite:false,side:T.DoubleSide
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(3.4,3.4),material);
  const lw=1/Math.max(size,1);
  function draw(time){
    clear(g,size);
    g.lineJoin='round';
    for(const [col,line,pts] of aTuMedidaFrame(time,0)){
      g.beginPath();
      g.moveTo(pts[0][0],pts[0][1]);
      for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);
      g.closePath();
      g.fillStyle=g.strokeStyle=col;
      g.lineWidth=lw;
      if(!line)g.fill();
      g.stroke();
    }
    texture.needsUpdate=true;
  }
  draw(0);
  return {mesh,material,texture,draw};
}

// «Módulo HandCode»: 27 cuboid cells grow into a rotating isometric cube.
const MOD_PALETTE=['#abdab9','#79ad8d','#365f49'];
const modEase=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const modRamp=(t,a,b)=>modEase((t-a)/(b-a));
const MOD_CELLS=[
  [0,0,0,-1,.5],[0,0,-1,.58,1.03],[0,-1,0,.8,.89],
  [1,0,0,1.27,.69],[0,1,0,1.46,.74],[0,0,1,1.65,.61],
  [1,-1,1,1.73,.59],[0,-1,1,2.01,.81],[-1,0,0,2.02,.72],
  [1,-1,-1,2.31,.91],[1,0,1,2.59,.79],[0,1,-1,2.95,.95],
  [1,-1,0,3.02,.84],[-1,0,1,3.17,.85],[-1,1,0,3.21,.86],
  [0,-1,-1,3.56,.65],[-1,1,-1,3.76,1.09],[-1,0,-1,4.08,.79],
  [-1,-1,1,4.4,.78],[-1,-1,0,4.72,.81],[0,1,1,4.95,1.02],
  [1,1,0,5.15,1.14],[-1,1,1,5.54,1.25],[-1,-1,-1,5.98,1.16],
  [1,0,-1,6.32,1.16],[1,1,1,6.41,1.05],[1,1,-1,6.97,.88]
];
function moduloGeometry(time,offset=0){
  const t=time%8.4;
  const turn=t<.5?0:t>7.9?1:(t-.5)/7.4;
  const a=Math.PI*(.25+turn-Math.sin(2*Math.PI*turn)*.24/(2*Math.PI))+offset;
  const c=Math.cos(a),s=Math.sin(a),h=.56-.045*Math.sin(Math.PI*turn),v=Math.sqrt(1-h*h);
  const zoom=.219-.05*modRamp(t,.55,3)-.067*modRamp(t,3,6.3)-.029*modRamp(t,6.3,8.12);
  const project=(x,y,z)=>[.5+zoom*(x*c-z*s),.5+zoom*(h*(x*s+z*c)-y*v)];
  const blocks=[];
  for(const [x,y,z,start,d] of MOD_CELLS){
    const p=modRamp(t,start,start+d);
    if(p<=.11)continue;
    const r=.5*modRamp(p,0,.47),b=.5*modRamp(p,.11,1);
    const yc=y+(y||-1)*(1-p)*(y===0?.98:.89);
    const X=x+Math.sign(s)*r,Z=z+Math.sign(c)*r;
    const u=2*x-X,w=2*z-Z;
    const P=(i,j,k)=>project(i,yc+j*b,k);
    const faces=[
      [1,P(u,1,Z),P(X,1,Z),P(X,-1,Z),P(u,-1,Z)],
      [2,P(X,1,w),P(X,1,Z),P(X,-1,Z),P(X,-1,w)],
      [0,P(u,1,w),P(X,1,w),P(X,1,Z),P(u,1,Z)]
    ];
    blocks.push({depth:x*s+z*c+yc*h/v,faces});
  }
  return blocks.sort((a,b)=>a.depth-b.depth).flatMap(b=>b.faces);
}

export function createModulo(){
  const size=512,{g,texture}=surface(size);
  const material=new T.MeshBasicMaterial({
    map:texture,transparent:true,toneMapped:false,depthWrite:false,side:T.DoubleSide
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(3,3),material);
  const group=new T.Group();
  group.add(mesh);
  const lw=.85/size;
  function draw(time){
    clear(g,size);
    g.lineWidth=lw;
    g.lineJoin='round';
    for(const [color,...points] of moduloGeometry(time,0)){
      g.beginPath();
      g.moveTo(points[0][0],points[0][1]);
      for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1]);
      g.closePath();
      g.fillStyle=g.strokeStyle=MOD_PALETTE[color];
      g.fill();
      g.stroke();
    }
    texture.needsUpdate=true;
  }
  draw(0);
  return {group,mesh,material,texture,draw};
}
