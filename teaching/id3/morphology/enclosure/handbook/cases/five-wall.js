// Local coordinates follow one elevation. The normal points toward the exterior.
export function elevation(g, start, end) {
  const dx = end[0] - start[0], dz = end[1] - start[1];
  const length = Math.hypot(dx,dz), ux = dx / length, uz = dz / length;
  const point = (u,y,n=0) => [start[0]+u*ux-n*uz,y,start[1]+u*uz+n*ux];
  function plate(name,u,y,w,h,offset,thickness,color) {
    const ring = [[u,y],[u+w,y],[u+w,y+h],[u,y+h]].map(([s,t])=>point(s,t,offset));
    g.plate(name,ring,[-uz*thickness,0,ux*thickness],color);
  }
  return {length, point, plate};
}
export function horizontal(g,name,outline,y,thickness,color) {
  g.plate(name,outline.map(([x,z])=>[x,y,z]),[0,thickness,0],color);
}
export function rectangle(g,name,x0,x1,y0,y1,z0,z1,color) {
  g.box(name,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[x1-x0,y1-y0,z1-z0],color);
}
export const drive = id => 'https://drive.google.com/open?id='+id;

export const spec=(basis,size,source)=>({basis,size,source});
export function zoneBox(z,layer,unit,name,s,x0,x1,y0,y1,d0,d1,color){
 if(x1<=x0||y1<=y0||d1<=d0)return;
 z.part(layer,unit,name,s,g=>rectangle(g,name,x0,x1,y0,y1,d0,d1,color));
}
