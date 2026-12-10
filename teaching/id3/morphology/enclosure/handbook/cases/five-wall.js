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

// Divide a plan into strips at each shaft jamb. Every strip remains a closed solid.
export function openDeck(g,name,outline,holes,y,t,color) {
 const xs=[...new Set([...outline.map(p=>p[0]),...holes.flatMap(h=>h.slice(0,2))])].sort((a,b)=>a-b);
 const zs=[...new Set([...outline.map(p=>p[1]),...holes.flatMap(h=>h.slice(2,4))])].sort((a,b)=>a-b);
 function clip(pts,axis,value,sign){
  const out=[];
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length],aa=sign*(a[axis]-value),bb=sign*(b[axis]-value);
   if(aa>=-1e-8)out.push(a);
   if(aa*bb< -1e-12){
    const p=[...a];p[axis]=value;p[1-axis]=a[1-axis]+(b[1-axis]-a[1-axis])*aa/(aa-bb);
    out.push(p);
   }
  }
  return out.filter((p,i)=>i===0||Math.hypot(p[0]-out[i-1][0],p[1]-out[i-1][1])>1e-6);
 }
 for(let i=0;i<xs.length-1;i++){
  const a=xs[i],b=xs[i+1],mid=(a+b)/2;
  const strip=clip(clip(outline,0,a,1),0,b,-1);
  if(strip.length<3)continue;
  const cuts=holes.filter(([l,r])=>mid>l&&mid<r);
  // Use only z divisions needed by the holes active in this strip.
  const edges=[...new Set([zs[0],zs.at(-1),...cuts.flatMap(h=>h.slice(2,4))])].sort((l,r)=>l-r);
  for(let j=0;j<edges.length-1;j++){
   const l=edges[j],r=edges[j+1];if(cuts.some(h=>(l+r)/2>h[2]&&(l+r)/2<h[3]))continue;
   const ring=clip(clip(strip,1,l,1),1,r,-1);
   const area=Math.abs(ring.reduce((s,p,i)=>s+p[0]*ring[(i+1)%ring.length][1]-p[1]*ring[(i+1)%ring.length][0],0))*.5;
   if(area>1e-5)horizontal(g,name,ring,y,t,color);
  }
 }
}

export function glazingSpacer(z,unit,s,l,r,b,t,d0,d1,w=.009){
 const name='Insulating-glass perimeter spacer';
 z.part('panel',unit,name,s,g=>{
  for(const [a,e,f,h] of [[l,l+w,b,t],[r-w,r,b,t],[l+w,r-w,b,b+w],[l+w,r-w,t-w,t]])
   rectangle(g,name,a,e,f,h,d0,d1,'#839698');
 });
}
