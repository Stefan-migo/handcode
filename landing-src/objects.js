import * as T from './three.module.js';
export function makeObjects(scene,geometry,metal){
  const group=()=>{const g=new T.Group();scene.add(g);return g};
  const frame=group(),hub=group();
  const ivory=new T.MeshStandardMaterial({color:0xf2e7cd,metalness:.46,roughness:.21});
  const glow=new T.MeshBasicMaterial({color:0xb5f9ca});
  function put(g,geo,mat,x=0,y=0,z=0){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);g.add(o);return o;
  }
  // A rigid grid opens up to meet a sphere, a block and a ring.
  const blocks=[new T.SphereGeometry(.39,40,32),new T.BoxGeometry(.7,.7,.7),new T.TorusGeometry(.32,.12,32,64)];
  const frames=blocks.map((geo,i)=>{
    const g=new T.Group();frame.add(g);
    const outline=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.03,1.03,1.03)),new T.LineBasicMaterial({color:0xc4ffdb,transparent:true,opacity:.78}));
    g.add(outline);const part=put(g,geo,[metal,ivory,metal][i]);
    return {g,part,outline};
  });
  const core=put(hub,geometry,metal);core.scale.setScalar(.45);
  const pins=[],pinLines=[];
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7,r=i%2?1.38:1.65;
    const node=put(hub,new T.SphereGeometry(.084,24,18),ivory,r*Math.cos(a),r*Math.sin(a),.34*Math.sin(a*3));
    const lineMat=new T.LineBasicMaterial({color:0xc1eed6,transparent:true,opacity:.34});
    hub.add(new T.Line(new T.BufferGeometry().setFromPoints([core.position,node.position]),lineMat));
    pinLines.push(lineMat);pins.push(node);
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
  return {frame,ivory,hub,fit,highlight};
}
