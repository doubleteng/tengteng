// Drawing coordinates are plan pairs [x,z]. Every section is measured from the
// same vertical datum as the source floor. Width/depth arguments are metres.
export const at=([x,z],y)=>[x,y,z];
export const between=(p,q,t)=>p.map((n,i)=>n+(q[i]-n)*t);
export const distance=(p,q)=>Math.hypot(...p.map((n,i)=>n-q[i]));
export function walk(r,fn,closed=true){
 for(let j=0;j<r.length-(closed?0:1);j++){
  const a=r[j],b=r[(j+1)%r.length],d=distance(a,b);
  if(d>.00001)fn(a,b,j,d);
 }
}
export function spans(rings,axis,value){
 const hits=[];
 for(const r of rings)walk(r,(a,b)=>{
  if((a[axis]>value)!==(b[axis]>value))
   hits.push(between(a,b,(value-a[axis])/(b[axis]-a[axis]))[1-axis]);
 });
 hits.sort((a,b)=>a-b);
 const pos=u=>axis?[u,value]:[value,u],out=[];
 for(let i=0;i+1<hits.length;i+=2)if(hits[i+1]-hits[i]>.12)out.push([pos(hits[i]),pos(hits[i+1])]);
 return out;
}
export function trim(g,r,y,w,d,c,label,closed=true){
 walk(r,(a,b)=>g.beam(label,at(a,y),at(b,y),w,d,c),closed);
}
export function panel(g,name,a,b,y0,y1,c,t=.042,off=0){
 const d=distance(a,b);if(d<.002||y1-y0<.002)return;
 const u=(b[1]-a[1])/d,v=(a[0]-b[0])/d;
 const p=([x,z],y)=>[x+u*off,y,z+v*off];
 g.plate(name,[p(a,y0),p(b,y0),p(b,y1),p(a,y1)],[t*u,0,t*v],c);
}
// A glazing run has a shared mullion at every interior grid line.
export function windows(g,a,b,base,top,n,glass,frame,name='Window',fractions=[],w=.055,d=.114,offset=0){
 const len=distance(a,b);if(len<.07||top<=base)return;
 const u=(b[1]-a[1])/len,v=(a[0]-b[0])/len;
 const along=x=>between(a,b,x/len);
 n=Math.max(1,Math.round(n));
 const stops=Array.isArray(fractions)?[base,...fractions.filter(y=>y>base&&y<top),top]:[base,top];
 for(let j=0;j<=n;j++){
  const x=len*j/n;
  panel(g,name+' · mullion',along(x-w/2),along(x+w/2),base,top,frame,d,offset-d*.5);
  if(j<n)for(let i=1;i<stops.length;i++){
   const A=along(x+w/2),B=along(x+len/n-w/2);
   panel(g,name+' · glass',A,B,stops[i-1]+w/2,stops[i]-w/2,typeof glass==='function'?glass(j,i):glass,.03,offset-.015);
  }
 }
 for(const y of stops)panel(g,name+' · transom',a,b,y-w/2,y+w/2,frame,d,offset-d*.5);
}
export function upright(g,p,lo,hi,w,h,c,name='Column'){
 if(hi-lo>.005)g.box(name,at(p,(lo+hi)/2),[w,hi-lo,h],c);
}
