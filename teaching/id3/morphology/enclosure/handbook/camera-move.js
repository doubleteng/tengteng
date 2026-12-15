import * as T from '../../../lib/three.module.min.js';

const blend=(a,b,f)=>a*Math.exp(Math.log(b/a)*f);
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
export function cameraPath(a,b,pick){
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
  return {duration,inward,anchor,locked,at(t,camera,target){
    const f=ease(t),radius=blend(u.radius,v.radius,f),span=blend(a.span,b.span,f);
    const {right,up,back}=frame(u.theta+yaw*f,lerp(u.phi,v.phi,f));
    camera.zoom=blend(a.zoom,b.zoom,f);
    if(locked){
      const depth=blend(u.depth,v.depth,f),scale=(perspective?depth:span)/camera.zoom;
      camera.position.copy(anchor).addScaledVector(back,depth)
        .addScaledVector(right,-lerp(u.x,v.x,f)*scale)
        .addScaledVector(up,-lerp(u.y,v.y,f)*scale);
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

// One clock for the camera, assembly and change of material visibility.
// The order reverses on the way back, so an open stack is closed before
// its frame comes into view. Direct jumps never visit a temporary stage.
export function transitionPlan(source,stage,goal,path){
  if(!source)return {duration:path.duration};
  if(source.camera)return {duration:260,still:true,fade:t=>ease(t)};
  const fromBuilding=source.stage<=1,toBuilding=stage<=1;
  const overview=fromBuilding&&toBuilding;
  const crossing=fromBuilding!==toBuilding;
  const leaving=source.explosion>0,opening=goal>0;
  const duration=overview?1060:crossing?Math.min(1490,path.duration+230):
    leaving||opening?1140:1010;
  const start=leaving?.31:crossing?.23:.08,end=opening?.69:crossing?.77:.92;
  return {duration,fade:t=>ease(t,start,end),
    close:leaving?t=>source.explosion*(1-ease(t,0,.34)):null,
    open:opening?t=>goal*ease(t,.66,1):null};
}

// Both passes use the moving camera and actual installed solids. Blending
// resolved pixels prevents double edges and depth flicker on shared faces.
export class ViewBlend{
  constructor(){
    this.targets=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{samples:2}));
    const shader=new T.ShaderMaterial({
      uniforms:{before:{value:this.targets[0].texture},after:{value:this.targets[1].texture},amount:{value:0}},
      depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 v;
        uniform sampler2D before;
        uniform sampler2D after;
        uniform float amount;
        void main(){
          vec4 c=mix(texture2D(before,v),texture2D(after,v),amount);
          gl_FragColor=vec4(c.rgb/max(c.a,0.00001),c.a);
          #include <colorspace_fragment>
          gl_FragColor.rgb*=gl_FragColor.a;
        }`
    });
    this.quad=new T.Mesh(new T.PlaneGeometry(2,2),shader);
    this.quad.frustumCulled=false;
    this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  }
  draw(renderer,scene,camera,old,next,f,sourceCamera=camera){
    const size=renderer.getDrawingBufferSize(new T.Vector2());
    const ratio=Math.min(1,1900/Math.max(size.x,size.y));
    const previous=renderer.getRenderTarget();
    for(let i=0;i<2;i++){
      const dst=this.targets[i];
      dst.setSize(Math.max(1,Math.round(size.x*ratio)),Math.max(1,Math.round(size.y*ratio)));
      old.visible=i===0;next.visible=i===1;
      renderer.setRenderTarget(dst);renderer.render(scene,i===0?sourceCamera:camera);
    }
    this.quad.material.uniforms.amount.value=f;
    renderer.setRenderTarget(previous);renderer.render(this.quad,this.camera);
  }
  dispose(){
    this.quad.geometry.dispose();this.quad.material.dispose();
    for(const t of this.targets)t.dispose();
  }
}
