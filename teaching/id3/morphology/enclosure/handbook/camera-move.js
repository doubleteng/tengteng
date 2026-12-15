import * as T from '../../../lib/three.module.min.js';

const geometric=(a,b,f)=>a*Math.exp(Math.log(b/a)*f);
const lerp=T.MathUtils.lerp;
export function ease(t,start=0,end=1){
  const x=T.MathUtils.clamp((t-start)/(end-start),0,1);
  return x*x*(3-2*x);
}
function frame(theta,phi){
  const right=new T.Vector3(Math.cos(theta),0,-Math.sin(theta));
  const back=new T.Vector3().setFromSphericalCoords(1,phi,theta);
  const up=new T.Vector3().crossVectors(back,right);
  return {right,up,back};
}
function pose(p,anchor,perspective){
  const {theta,phi,radius}=new T.Spherical().setFromVector3(p.position.clone().sub(p.target));
  const {right,up,back}=frame(theta,phi),v=anchor.clone().sub(p.position);
  const depth=-v.dot(back);
  const scale=(perspective?depth:p.span)/p.zoom;
  return {theta,phi,radius,depth,x:v.dot(right)/scale,y:v.dot(up)/scale,
    field:(perspective?radius:p.span)/p.zoom};
}

// Interpolate the chosen point's screen position, not the two world
// targets. Otherwise the object can leave the viewport during a long zoom.
export function cameraPath(a,b,pick,approach=false){
  const perspective=a.projection.isPerspectiveCamera;
  const span=p=>(perspective?p.position.distanceTo(p.target):p.span)/p.zoom;
  const inward=span(b)<span(a);
  const close=inward?b:a;
  let anchor=pick||close.target;
  let u=pose(a,anchor,perspective),v=pose(b,anchor,perspective);
  const usable=p=>p.depth>p.radius*.09&&Math.max(Math.abs(p.x),Math.abs(p.y))<1.3;
  if(!usable(u)||!usable(v)){
    anchor=close.target;u=pose(a,anchor,perspective);v=pose(b,anchor,perspective);
  }
  const locked=usable(u)&&usable(v);
  const yaw=Math.atan2(Math.sin(v.theta-u.theta),Math.cos(v.theta-u.theta));
  const rotation=Math.hypot(yaw*Math.sin((u.phi+v.phi)/2),v.phi-u.phi);
  const distance=Math.abs(Math.log(v.field/u.field));
  const duration=T.MathUtils.clamp(560+distance*144+rotation*165,620,1260);
  // When picking a visible panel, the near camera is on the original
  // sight line to its centre. Move the eye *along that ray*. Pan early
  // to hold the panel in the middle during the close part of the trip.
  const far=inward?a:b;
  const ray=far.position.clone().sub(anchor),length=ray.length();
  ray.normalize();
  const near=close.position.clone().sub(anchor),range=near.length();
  const straight=approach&&locked&&perspective&&close.target.distanceToSquared(anchor)<1e-10&&
    near.normalize().dot(ray)>1-1e-9;
  const orientation=p=>new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().lookAt(p.position,p.target,new T.Vector3(0,1,0)));
  const start=straight&&orientation(far),finish=straight&&orientation(close);
  return {duration,inward,anchor,locked,straight,at(t,camera,target){
    const f=ease(t),radius=geometric(u.radius,v.radius,f),span=geometric(a.span,b.span,f);
    const {right,up,back}=frame(u.theta+yaw*f,lerp(u.phi,v.phi,f));
    camera.zoom=geometric(a.zoom,b.zoom,f);
    if(straight){
      const progress=inward?t:1-t;
      camera.position.copy(anchor).addScaledVector(ray,geometric(length,range,ease(progress)));
      const facing=start.clone().slerp(finish,ease(progress,0,.68));
      target.set(0,0,-radius).applyQuaternion(facing).add(camera.position);
    }else if(locked){
      const depth=geometric(u.depth,v.depth,f),scale=(perspective?depth:span)/camera.zoom;
      const pan=!approach?f:inward?ease(t,0,.68):1-ease(1-t,0,.68);
      camera.position.copy(anchor).addScaledVector(back,depth)
        .addScaledVector(right,-lerp(u.x,v.x,pan)*scale)
        .addScaledVector(up,-lerp(u.y,v.y,pan)*scale);
      target.copy(camera.position).addScaledVector(back,-radius);
    }else{
      // Moving around a corner can start with the new wall behind the eye.
      const w=f*u.field/((1-f)*v.field+f*u.field);
      target.lerpVectors(a.target,b.target,w);
      camera.position.copy(target).addScaledVector(back,radius);
    }
    return span;
  }};
}


// Fit the selected unit's installed vertices, including sloping and
// folded faces. Leave a strip of the neighbouring panel for the joint.
export function panelFraming(rows,unit,geometry,center,dir,aspect,fov){
  const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),dir).normalize();
  const up=new T.Vector3().crossVectors(dir,right);
  const q=new T.Vector3(),tan=Math.tan(T.MathUtils.degToRad(fov*.5));
  let half=0,distance=0;
  for(const r of rows){
    if(r.owner!==unit)continue;
    const target=r.framing||r.clipped,a=target?.pos||geometry.batches.get(r.p.key).pos;
    const end=target?a.length:r.p.end;
    for(let i=target?0:r.p.start;i<end;i+=3){
      q.fromArray(a,i).sub(center);
      const reach=Math.max(Math.abs(q.dot(right))/aspect,Math.abs(q.dot(up)))/.69;
      half=Math.max(half,reach);
      distance=Math.max(distance,reach/tan+q.dot(dir));
    }
  }
  return {span:Math.max(.035,2*half),distance:Math.max(.05,distance)};
}

// Keep the installed wall fully drawn right up to the close-up. On the
// return trip restore it at that same camera position before backing away.
// Changing which solids are X-rayed never interpolates two rendered views.
export function transitionPlan(source,stage,goal,path,reduced){
  if(!source)return {duration:path.duration,move:t=>t};
  const fromBuilding=source.stage<=1,toBuilding=stage<=1;
  const overview=fromBuilding&&toBuilding,crossing=fromBuilding!==toBuilding;
  const leaving=source.explosion>0,opening=goal>0;
  const duration=overview?1060:crossing?T.MathUtils.clamp(path.duration+320,1240,1580):
    leaving||opening?1140:1010;
  // A direct panel selection is an explicit zoom command even when
  // decorative motion is disabled. Keep that trip short and unadorned.
  const start=leaving?.29:0,end=opening?.71:1;
  const change=crossing?(fromBuilding?end:start):overview?.5:(start+end)/2;
  return {duration:reduced?Math.min(560,duration):duration,
    showDestination:t=>t>=change,
    move:t=>T.MathUtils.clamp((t-start)/(end-start),0,1),
    close:leaving?t=>source.explosion*(1-ease(t,0,start)):null,
    open:opening?t=>goal*ease(t,end,1):null};
}
