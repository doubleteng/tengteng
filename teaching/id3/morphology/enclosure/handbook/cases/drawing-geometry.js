// Geometry in a facade-local plane. The positive normal points to the exterior.
export function facade(g, start, end, reverse = false) {
  const dx = end[0]-start[0], dz = end[1]-start[1], length = Math.hypot(dx,dz);
  const x = dx/length, z = dz/length, nx = (reverse ? -1:1)*-z, nz = (reverse ? -1:1)*x;
  function point(u,y,d=0) { return [start[0]+u*x+d*nx,y,start[1]+u*z+d*nz]; }
  function prism(name, section, front, depth, color) {
    g.plate(name, section.map(([u,y])=>point(u,y,front)),[-depth*nx,0,-depth*nz],color);
  }
  function rect(name,u0,u1,y0,y1,front,depth,color) {
    if(u1<=u0||y1<=y0)return;
    prism(name,[[u0,y0],[u1,y0],[u1,y1],[u0,y1]], front,depth,color);
  }
  return {point,prism,rect,length};
}
export function slab(g,name,poly,y,t,c='#bab9ae'){
  g.plate(name,poly.map(([x,z])=>[x,y,z]),[0,-t,0],c);
}
export function deck(g,n,x0,x1,z0,z1,y,t,c){slab(g,n,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y,t,c)}
export function iBeam(g,n,x0,x1,y,z,depth,width,color='#52616a'){
  const t=depth*.075;
  g.box(n+' · lower flange',[(x0+x1)/2,y+t/2,z],[x1-x0,t,width],color);
  g.box(n+' · web',[(x0+x1)/2,y+depth/2,z],[x1-x0,depth-2*t,t*.8],color);
  g.box(n+' · upper flange',[(x0+x1)/2,y+depth-t/2,z],[x1-x0,t,width],color);
}
export function drive(label,id){return {label,url:'https://drive.google.com/file/d/'+id+'/view'};}
