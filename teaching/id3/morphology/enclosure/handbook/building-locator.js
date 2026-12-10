import * as T from '../../../lib/three.module.min.js';
import {SoftwareRenderer} from './software-renderer.js';
import {world} from './integrated-model.js';
export class BuildingLocator{
  constructor(button){
    this.renderer=new SoftwareRenderer();this.renderer.setSize(206/1.2,112/1.2);this.button=button;
    const canvas=this.renderer.domElement;canvas.setAttribute('aria-hidden','true');button.prepend(canvas);
  }
  draw(view){
    if(this.key===view.key){this.drawUnit(view);return;}this.key=view.key;
    const scene=new T.Scene(),z=view.zone,model=view.building,b=model.bounds,lo=new T.Vector3(...b.lo),hi=new T.Vector3(...b.hi);
    const c=lo.clone().add(hi).multiplyScalar(.5),size=hi.clone().sub(lo).length();
    const dir=new T.Vector3(z.outward[0]+z.along[0]*.72,.57,z.outward[1]+z.along[1]*.72).normalize();
    const c2=new T.OrthographicCamera(-1,1,1,-1,.001,size*5);c2.position.copy(c).addScaledVector(dir,size*2);c2.lookAt(c);c2.updateMatrixWorld();
    const bounds=new T.Box3();
    for(const x of [lo.x,hi.x])for(const y of [lo.y,hi.y])for(const w of [lo.z,hi.z])bounds.expandByPoint(new T.Vector3(x,y,w).applyMatrix4(c2.matrixWorldInverse));
    const dim=bounds.getSize(new T.Vector3()),s=Math.max(dim.y,dim.x*112/206)*.57;
    Object.assign(c2,{top:s,bottom:-s,left:-s*206/112,right:s*206/112});c2.updateProjectionMatrix();
    for(const {mesh,members} of view.groups.values()){
      const geo=new T.BufferGeometry();geo.setAttribute('position',mesh.geometry.attributes.position);geo.setAttribute('normal',mesh.geometry.attributes.normal);
      const part=members[0],isZone=part.scope==='zone';
      const col=isZone?0xd68429:part.scope==='structure'?0x687d7c:0xb0c1bb;
      scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:col,side:T.DoubleSide})));
    }
    this.renderer.render(scene,c2);
    const ctx=this.renderer.ctx,[u0,u1,v0,v1]=z.extent,d=z.skin[1];
    function point(u,v){const a=new T.Vector3(...world(z,[u,v,d])).project(c2);return [(a.x+1)*103,(1-a.y)*56];}
    const points=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>point(u,v));
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle='rgba(246,150,20,.43)';ctx.fill();ctx.strokeStyle='#984000';ctx.lineWidth=2;ctx.stroke();
    const center=point((u0+u1)/2,(v0+v1)/2);
    if(Math.hypot(points[0][0]-points[2][0],points[0][1]-points[2][1])<16){ctx.beginPath();ctx.arc(center[0],center[1],8,0,Math.PI*2);ctx.stroke();}
    for(const m of scene.children){m.geometry.dispose();m.material.dispose();}
    this.drawUnit(view);
  }
  drawUnit(view){
    const detail=view.stage>=2;
    if(!this.zoneCanvas){this.zoneCanvas=document.createElement('canvas');this.zoneCanvas.width=206;this.zoneCanvas.height=112;this.zoneCanvas.setAttribute('aria-hidden','true');this.zoneCanvas.className='hb-loc-unit';this.button.insertBefore(this.zoneCanvas,this.renderer.domElement.nextSibling);}
    this.zoneCanvas.hidden=!detail;this.button.classList.toggle('dual',detail);
    const stamp=view.key+'|'+view.unit;if(!detail||this.unitKey===stamp)return;this.unitKey=stamp;
    const ctx=this.zoneCanvas.getContext('2d'),z=view.zone,[u0,u1,v0,v1]=z.extent;
    const scale=Math.min(184/(u1-u0),94/(v1-v0)),xy=([u,v])=>[103+(u-(u0+u1)/2)*scale,56-(v-(v0+v1)/2)*scale];
    const a=xy([u0,v1]),w=(u1-u0)*scale,h=(v1-v0)*scale;ctx.clearRect(0,0,206,112);
    ctx.fillStyle='#d9e1da';ctx.fillRect(...a,w,h);ctx.strokeStyle='#657a75';ctx.lineWidth=.9;ctx.strokeRect(...a,w,h);
    const units=view.building.panelUnits.map(id=>({id,b:view.building.unitBounds(id)}));
    for(const {id,b} of units){
      const q=xy([b.lo[0],b.hi[1]]),rw=(b.hi[0]-b.lo[0])*scale,rh=(b.hi[1]-b.lo[1])*scale;
      ctx.strokeStyle='#81938a';ctx.lineWidth=.6;ctx.strokeRect(...q,rw,rh);
    }
    const b=view.building.unitBounds(view.unit),q=xy([b.lo[0],b.hi[1]]),rw=(b.hi[0]-b.lo[0])*scale,rh=(b.hi[1]-b.lo[1])*scale;
    ctx.fillStyle='rgba(224,140,31,.67)';ctx.fillRect(...q,Math.max(2,rw),Math.max(2,rh));ctx.strokeStyle='#8a4300';ctx.lineWidth=2;ctx.strokeRect(...q,Math.max(2,rw),Math.max(2,rh));
  }
  destroy(){this.renderer.dispose();this.renderer.domElement.remove();this.zoneCanvas?.remove();}
}
