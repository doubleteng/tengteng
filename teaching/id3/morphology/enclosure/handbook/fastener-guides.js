import * as T from '../../../lib/three.module.min.js';

// Real line segments work in both the WebGL and CPU renderers. Reuse the
// same buffer through the slider, camera tween and departing scene.
export function fastenerGuides(rows){
  const paths=rows.filter(r=>r.guide).map(r=>r.guide);
  if(!paths.length)return null;
  const positions=new T.BufferAttribute(new Float32Array(paths.length*6*32),3);
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',positions);
  const line=new T.LineSegments(geometry,new T.LineBasicMaterial({
    color:'#126b72',transparent:true,opacity:.96,depthWrite:false,toneMapped:false
  }));
  line.frustumCulled=false;line.renderOrder=3;
  line.userData={offset:[0,0,0],guides:paths,update(t){
    line.visible=t>.0001;
    if(!line.visible){geometry.setDrawRange(0,0);return;}
    let count=0;
    for(const path of paths){
      // Each hole lies on the same installed axis. Span the union of all
      // the exposed intervals; the intervening opaque faces hide the rest.
      const travel=t*Math.hypot(...path.delta);
      const tail=path.lo+travel,head=path.hi+travel;
      let a=tail,b=head;
      for(const seat of path.seats){
        const d=seat.depth+t*Math.hypot(...seat.delta);
        a=Math.min(a,d);b=Math.max(b,d);
      }
      if(a===tail&&b===head)continue;
      if(a===tail)a=head;
      else if(b===head)b=tail;
      const far=b-a;
      const start=path.origin.map((x,i)=>x+path.normal[i]*a);
      const dir=path.normal.map(x=>x*far);
      if(far<.0002)continue;
      const n=Math.max(2,Math.min(32,Math.ceil(far/.066)));
      for(let j=0;j<n;j++)for(const a of [j/(n-.4),(j+.6)/(n-.4)])
        positions.setXYZ(count++,start[0]+dir[0]*a,start[1]+dir[1]*a,start[2]+dir[2]*a);
    }
    geometry.setDrawRange(0,count);positions.needsUpdate=true;
  }};
  return line;
}
