import * as T from './three.module.js';

export function createStudies(scene, geometry, metal, shape) {
  const cube=new T.Group(), studio=new T.Group();
  scene.add(cube,studio);
  const mesh=(group,geo,mat)=>{
    const item=new T.Mesh(geo,mat);
    group.add(item);
    return item;
  };
  const slab=new T.BoxGeometry(1.84,.595,1.84);
  for(const color of [0x34434a,0x89c5b0,0xffefd5]){
    mesh(cube,slab,new T.MeshPhysicalMaterial({
      color,metalness:.32,roughness:.34,clearcoat:.45,clearcoatRoughness:.24
    }));
  }

  function assemble(progress,departure){
    const phase=(a,b)=>T.MathUtils.smoothstep(progress,a,b);
    const fan=phase(.24,.49)-phase(.51,.76);
    const split=1-phase(0,.26)+fan;
    cube.rotation.set(.42+.16*split,.62+progress*3.6+departure*1.3,-.18*fan+.52*departure);
    cube.children.forEach((part,k)=>{
      part.position.y=(k-1)*(.62+.4*split);
      part.position.x=(k-1)*(.24*split-.58*fan);
      part.rotation.y=(k-1)*(.58*split+Math.PI*.5*phase(.28,.74));
      part.scale.y=1-.8*departure;
    });
  }

  // Match the SVG orientation and units used by the beveled hero mesh.
  const segments=600, sides=8;
  const points=shape.getSpacedPoints(segments).slice(0,-1)
    .map(p=>new T.Vector3(p.x,-p.y,0).multiplyScalar(.008));
  const center=new T.Box3().setFromPoints(points).getCenter(new T.Vector3());
  points.forEach(p=>p.sub(center));
  const path=new T.CatmullRomCurve3(points,true);
  path.arcLengthDivisions=segments;
  const ink=(color,opacity=1)=>new T.MeshBasicMaterial({
    color,opacity,transparent:true,depthWrite:false
  });
  const guide=mesh(studio,new T.TubeGeometry(path,segments,.006,4,true),ink(0xb6eed1,.25));
  const strokes=[0xfff5d9,0xb8ffdf,0x75e8bb,0x68c7b5,0x98ded8].map((color,i)=>{
    const tube=new T.TubeGeometry(path,segments,i===0?.023:.011,sides,true);
    return mesh(studio,tube,ink(color));
  });
  const tip=mesh(studio,new T.SphereGeometry(.061,24,16),ink(0xfff9e8));
  const halo=mesh(studio,new T.SphereGeometry(.124,24,16),ink(0xa0ffdf,.24));
  const finish=metal.clone();
  finish.transparent=true;
  const mark=mesh(studio,geometry,finish);
  mark.renderOrder=-1;

  function drawMark(progress){
    const phase=(a,b)=>T.MathUtils.smoothstep(progress,a,b);
    const trace=phase(0,.46),spread=phase(.19,.55),solid=phase(.54,.74);
    const settle=phase(.61,.85),exit=phase(.89,1);
    studio.rotation.set(.08+.26*spread-.21*settle,-.22-.63*spread+1.16*settle+exit*1.4,.09*(1-settle));
    studio.scale.multiplyScalar((1+.1*settle)*(1-exit));
    guide.material.opacity=.28*(1-spread);
    strokes.forEach((stroke,i)=>{
      const length=i===0?trace:phase(.1+i*.038,.46+i*.038);
      stroke.geometry.setDrawRange(0,Math.floor(segments*length)*sides*6);
      stroke.position.z=(2-i)*(.31*spread-.23*solid);
      stroke.material.opacity=(1-phase(.6,.76))*(1-i*.125);
    });
    path.getPointAt(trace,tip.position);
    tip.position.z=strokes[0].position.z;
    halo.position.copy(tip.position);
    tip.material.opacity=1-phase(.43,.49);
    halo.material.opacity=.24*tip.material.opacity;
    mark.visible=solid>0;
    mark.scale.z=.04+.96*solid;
    finish.opacity=solid;
  }
  return {cube,studio,assemble,drawMark};
}
