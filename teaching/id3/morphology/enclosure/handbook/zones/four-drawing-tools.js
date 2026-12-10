export function registered(a,b,level=0) {
  const x=b[0]-a[0],z=b[1]-a[1],length=Math.hypot(x,z);
  return {origin:[a[0],level,a[1]],along:[x/length,z/length],outward:[z/length,-x/length]};
}
export function spec(basis,size,source) { return {basis,size,source}; }
export function block(z,kind,id,name,properties,u0,u1,v0,v1,d0,d1,color){
 if(u1<=u0||v1<=v0||d1<=d0)return;
 z.part(kind,id,name,properties,g=>g.box(name,[(u0+u1)/2,(v0+v1)/2,(d0+d1)/2],[u1-u0,v1-v0,d1-d0],color));
}
export function sectionAlong(g,name,u1,u2,profile,color){
 g.plate(name,profile.map(([v,d])=>[u1,v,d]),[u2-u1,0,0],color);
}
export function roundFix(g,name,u,v,back,front,rad,color){
 g.tube(name,[u,v,back],[u,v,front],rad,color);
}
