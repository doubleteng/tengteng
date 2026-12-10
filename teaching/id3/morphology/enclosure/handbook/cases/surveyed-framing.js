// Intersect a framing axis with a surveyed slab and each of its openings.
export function frameSpans(rings,axis,value){
  const cross=1-axis,hits=[];
  for(const ring of rings)for(let j=0;j<ring.length;j++){
    const a=ring[j],b=ring[(j+1)%ring.length];
    if((a[axis]<=value&&b[axis]>value)||(b[axis]<=value&&a[axis]>value))hits.push(a[cross]+(b[cross]-a[cross])*(value-a[axis])/(b[axis]-a[axis]));
  }
  hits.sort((a,b)=>a-b);
  const spans=[];
  for(let j=0;j+1<hits.length;j+=2)if(hits[j+1]-hits[j]>.05)spans.push([hits[j],hits[j+1]]);
  return spans;
}
export function insidePlan(rings,x,z,tolerance=0){
  return frameSpans(rings,0,x).some(([lo,hi])=>z>=lo-tolerance&&z<=hi+tolerance);
}
export function ellipseXZ(x,z,rx,rz,tilt=0){
  return Array.from({length:36},(_,i)=>{const a=i*Math.PI/18,u=rx*Math.cos(a),v=rz*Math.sin(a);return [x+u*Math.cos(tilt)-v*Math.sin(tilt),z+u*Math.sin(tilt)+v*Math.cos(tilt)];});
}
