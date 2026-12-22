import * as T from './three.module.js';
import cronos from './assets/cronos.jpg';
import midi from './assets/midi.jpg';
import pajaro from './assets/pajaro.jpg';

const {smoothstep:step,lerp:mix}=T.MathUtils;
const specs=[
  // width, height, depth, radius, center, tilt, screen
  [1.03,1.42,.066,.086,[-1.22,-.18,1.39],[.12,.34,.065],midi],
  [2.58,1.66,.055,.067,[0,.23,-.45],[.32,-.12,-.025],cronos],
  [.586,1.205,.072,.095,[1.08,-.35,1.5],[.12,-.29,-.06],pajaro]
];

// Each face samples the same rounded box, including the shared edges.
// The inner box contracts to a point when the shell becomes a sphere.
function shell(){
  const geo=new T.BoxGeometry(2,2,2,20,20,12);
  const {position,normal}=geo.attributes, base=position.array.slice();
  const n=new T.Vector3();
  const directions=new Float32Array(base.length);
  for(let j=0;j<base.length;j+=3){
    n.set(base[j]**9,base[j+1]**9,base[j+2]**9).normalize().toArray(directions,j);
  }
  const divisor=Math.tanh(3);
  for(let j=0;j<base.length;j++)base[j]=Math.tanh(3*base[j])/divisor;
  geo.boundingSphere=new T.Sphere(new T.Vector3(),2);
  let previous='';
  return {geo, reshape(w,h,d,rxy,rz,twist){
    const key=[w,h,d,rxy,rz,twist].join('/');
    if(previous===key)return;
    previous=key;
    // Planar corner radius (rxy) is independent from the edge radius (rz),
    // so the body silhouette matches the bezel and glass corner radii.
    const a=w/2-rxy,b=h/2-rxy,c=d/2-rz;
    for(let j=0;j<position.count;j++){
      const u=base[j*3],v=base[j*3+1],s=base[j*3+2];
      n.fromArray(directions,j*3);
      const X=a*u+rxy*n.x,Y=b*v+rxy*n.y,Z=c*s+rz*n.z;
      const angle=twist*Y,co=Math.cos(angle),si=Math.sin(angle);
      position.setXYZ(j,X*co+Z*si,Y,Z*co-X*si);
      n.y+=twist*(X*n.z-Z*n.x);
      n.normalize();
      normal.setXYZ(j,n.x*co+n.z*si,n.y,n.z*co-n.x*si);
    }
    position.needsUpdate=normal.needsUpdate=true;
  }};
}

function panel(parent,w,h,r,depth,material,x,y,z){
  const shape=new T.Shape();
  const a=w/2,b=h/2;
  shape.moveTo(-a+r,-b);
  shape.lineTo(a-r,-b);shape.absarc(a-r,-b+r,r,-Math.PI/2,0);
  shape.lineTo(a,b-r);shape.absarc(a-r,b-r,r,0,Math.PI/2);
  shape.lineTo(-a+r,b);shape.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);
  shape.lineTo(-a,-b+r);shape.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI);
  const geo=depth?new T.ExtrudeGeometry(shape,{depth,bevelSize:.004,bevelThickness:.004,bevelSegments:3}):new T.ShapeGeometry(shape);
  if(!depth){
    const {position,uv}=geo.attributes;
    for(let j=0;j<uv.count;j++)uv.setXY(j,position.getX(j)/w+.5,position.getY(j)/h+.5);
  }
  const item=new T.Mesh(geo,material);
  parent.add(item);item.position.set(x,y,z);
  return item;
}

function hardware(parent,i,alloy,refresh){
  const [w,h,d,r,,,src]=specs[i];
  const bezel=new T.MeshStandardMaterial({color:0x101319,roughness:.24,metalness:.28});
  const face=new T.Group();parent.add(face);
  panel(face,w-.018,h-.018,r-.009,.006,bezel,0,0,d/2);
  const map=new T.TextureLoader().load(src,refresh);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  if(i===0){map.repeat.x=.446;map.offset.x=.277}
  const glass=new T.MeshBasicMaterial({map,toneMapped:false});
  const inset=[.054,.036,.024][i];
  panel(face,w-2*inset,h-2*inset,r-inset,0,glass,0,0,d/2+.012);
  if(i!==0)panel(face,.15,.037,.018,.003,bezel,0,h/2-inset-(i===2?.031:.008),d/2+.013);
  if(i!==1){
    for(const y of [.17,.32])panel(face,.014,.105,.006,.028,alloy,-w/2,y,-.014);
    return face;
  }
  const hinge=new T.Group();face.add(hinge);hinge.position.y=-h/2;
  hinge.rotation.x=-Math.PI/2-.13;
  panel(hinge,w+.025,1.6,.075,.059,alloy,0,-.8,-.065);
  panel(hinge,2.24,.826,.04,.009,bezel,0,-.525,0);
  const keys=new T.InstancedMesh(new T.BoxGeometry(.133,.116,.012),new T.MeshStandardMaterial({color:0x26292c}),75);
  const m=new T.Matrix4();
  for(let k=0;k<75;k++)keys.setMatrixAt(k,m.makeTranslation((k%15-7)*.148,-.194-Math.floor(k/15)*.144,.019));
  hinge.add(keys);
  panel(hinge,1,.102,.018,.014,bezel,0,-.84,.012);
  panel(hinge,.87,.49,.035,.003,new T.MeshStandardMaterial({color:0x899295,metalness:.68}),0,-1.234,0);
  panel(hinge,.856,.476,.029,.004,alloy,0,-1.234,.005);
  panel(hinge,.41,.045,.021,.004,bezel,0,-1.58,0);
  return face;
}

export function createServices(cube,metal,ivory,refresh){
  const alloy=new T.MeshStandardMaterial({color:0xb6bfc5,metalness:.8,roughness:.27});
  const bodies=cube.children.map((part,i)=>{
    const {geo,reshape}=shell();
    part.geometry=geo;
    const face=hardware(part,i,alloy,refresh);
    return {part,reshape,face,color:part.material.color.clone()};
  });
  const cloud=new T.Group();cube.add(cloud);
  const seeds=[new T.Vector3(-.78,-.34,.28),new T.Vector3(0,.51,-.22),new T.Vector3(.78,-.34,.28)];
  const points=[],edges=[];
  const orb=new T.SphereGeometry(1,22,16);
  for(let i=0;i<32;i++){
    const end=new T.Vector3().setFromSphericalCoords(1.35,Math.acos(1-2*(i+.5)/32),i*2.39996);
    const node=new T.Mesh(orb,i%4?metal:ivory);
    cloud.add(node);
    for(const other of points)if(other.end.distanceTo(end)<1.01)edges.push(other.node,node);
    points.push({node,end});
  }
  const lines=new T.BufferGeometry();
  const coords=new T.BufferAttribute(new Float32Array(edges.length*3),3);
  lines.setAttribute('position',coords);
  const threads=new T.LineBasicMaterial({color:0xc1eed6,transparent:true,opacity:.56});
  const links=new T.LineSegments(lines,threads);links.frustumCulled=false;cloud.add(links);
  const aim=new T.Quaternion(),dest=new T.Vector3(),axis=new T.Vector3(0,1,0);
  const carCenter=new T.Vector3(-.0467,0,.8133),carRel=new T.Vector3();
  const carAxis=new T.Vector3(0,1,0),carSpin=new T.Quaternion();
  const CAR_SPEED=Math.PI*2/24;
  let lastTime=null,carPhase=0;
  return (progress,time,mobile)=>{
    const appear=step(progress,.12,.42);
    const dt=lastTime===null?0:Math.max(0,Math.min(time-lastTime,.1));
    lastTime=time;
    const open=step(progress,.035,.965),round=step(progress,1.035,1.57);
    const scatter=step(progress,1.42,1.97);
    const twist=Math.sin(Math.PI*open)+Math.sin(Math.PI*round);
    cube.rotation.set(0,twist*1.36,-twist*.15);
    cube.scale.multiplyScalar((mobile?1.19:1)*(1+.09*Math.sin(Math.PI*progress/2))*appear);
    cube.visible=appear>.001;
    // Slow carousel only at the resting web state; invisible during both morphs.
    const carWeight=step(progress,.92,.99)*(1-step(progress,1.0,1.03));
    if(carWeight>.001)carPhase+=dt*CAR_SPEED;
    else carPhase=0;
    const carousel=carWeight>.001;
    if(carousel)carSpin.setFromAxisAngle(carAxis,carPhase);
    bodies.forEach(({part,reshape,face,color},i)=>{
      const [w,h,d,r,center,tilt]=specs[i];
      const t=step(progress,.03+i*.035,.9+i*.035);
      const detail=step(t,.72,1)*(1-step(round,0,.26));
      face.visible=detail>0;
      face.scale.set(detail,detail,1);
      const bump=Math.sin(t*Math.PI);
      const size=1.06-.12*Math.abs(i-1);
      const depth=mix(mix(.595,d,t),size,round);
      face.position.z=(depth-d)/2;
      const rxy=mix(mix(.025,r,t)+.08*bump,size/2,round);
      const rz=mix(Math.min(depth/2,mix(.025,d/2,t)+.08*bump),size/2,round);
      reshape(mix(mix(1.84,w,t),size,round),mix(mix(1.84,h,t),size,round),depth,rxy,rz,
        twist*.56*(1-step(t,.45,.72)+step(round,.26,.65)));
      part.position.set(0,(i-1)*.62,0).lerp(dest.fromArray(center),t).lerp(seeds[i],round);
      part.position.z+=(i===1?-.46:.12)*bump;
      part.position.y+=(i-1)*.38*bump;
      part.rotation.set(.42,.62+.76*3.6,0);
      part.rotateY(-Math.PI);
      part.rotateX(-Math.PI/2);
      aim.setFromEuler(new T.Euler(...tilt));
      part.quaternion.slerp(aim,t);
      part.rotateOnWorldAxis(axis,round*2.7);
      if(carousel){
        carRel.copy(part.position).sub(carCenter).applyQuaternion(carSpin).add(carCenter);
        part.position.lerp(carRel,carWeight);
      }
      part.scale.setScalar(1-scatter);
      part.visible=scatter<1;
      part.material.color.copy(color).lerp(alloy.color,t).lerp(color,round);
      part.material.metalness=.32+.48*detail;
      part.material.roughness=.34-.11*detail;
    });
    cloud.visible=scatter>0;
    if(!cloud.visible)return;
    cloud.rotation.set(.25+.1*Math.sin(time*.46),time*.23+5+(scatter-1)*1.6,-.18);
    const inverse=cloud.quaternion.clone().invert();
    points.forEach(({node,end},i)=>{
      node.position.copy(seeds[i%3]).applyQuaternion(inverse).lerp(end,scatter);
      const radius=(i%4?.066:.112)*(.95+.29*Math.sin(time*2+i*1.3));
      node.scale.setScalar(radius*scatter+.105*Math.sin(Math.PI*scatter));
    });
    edges.forEach(({position:p},i)=>coords.setXYZ(i,p.x,p.y,p.z));
    coords.needsUpdate=true;
    threads.opacity=.56*step(scatter,.18,.95);
  };
}

