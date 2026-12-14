// All plan points are [x,z] in metres. y is the top surface of a deck.
// The project supplies every span, level, bearing line, footprint and opening.
import polygon from './vendor/polygon-clipping.js';
import {planPrism} from './structural-plates.js';
import {at,between,distance,panel,spans,trim,upright,walk,windows} from './drawing-solids.js';
import {concreteFlight} from './cases/stair-flight.js';
export function assembly(g,v){
 const C='#bebdb3',S='#485965',T='#ba8350',L='#deb788',M='#abaeaa',V='#80acbe',W='#e2e0d6',D='#60666b';
 const R=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]],A=at,I=between,d=distance,F=walk;
 const div=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
 const pairs=(lines,f)=>lines.slice(1).forEach((b,i)=>f(lines[i],b,i));
 const P=(name,r,y,t=.22,c=C,cuts=[])=>{
  if(!cuts.length){g.plate(name,r.map(p=>A(p,y)),[0,-t,0],c);return;}
  const pieces=polygon.difference([r],...cuts.map(q=>[q]));
  for(const q of pieces){let [pts,faces]=planPrism(q,[y-t,y]);g.mesh(name,pts,faces,c);}
 };
 const B=(n,a,b,lo,hi,c=S,w=.21,h=.36)=>g.beam(n,A(a,lo),A(b,hi),w,h,c);
 const H=(n,a,b,y,c=S,w=.21,h=.36)=>B(n,a,b,y,y,c,w,h);
 const J=(n,a,b,y,w=.20,h=.4)=>g.wideFlange(n,A(a,y),A(b,y),w,h,Math.min(.011,w*.09),Math.min(.016,h*.07),S);
 const E=(n,r,y,c=S,w=.21,h=.36,close=true)=>trim(g,r,y,w,h,c,n,close);
 const U=(p,y,Y,c=C,w=.32,h=w,n='Column')=>upright(g,p,y,Y,w,h,c,n);
 const Q=(a,b,y,Y,c=C,t=.20,n='Bearing wall',o=-t/2)=>panel(g,n,a,b,y,Y,c,t,o);
 const wall=(r,y,Y,c=C,t=.20,n='Bearing wall',o=-t/2)=>F(r,(a,b)=>Q(a,b,y,Y,c,t,n,o));
 const G=(a,b,y,Y,n,c=V,f=S,name='Window',levels=[],o=0,w=.06,dep=.12)=>windows(g,a,b,y,Y,n,c,f,name,levels,w,dep,o);
 const face=(a,b,y,Y,n,low,high,c=M,f=S,glass=V,name='Window',d=.15)=>{
  if(low>0)Q(a,b,y,y+low,c,d,'Sill panel');
  if(high>0)Q(a,b,Y-high,Y,c,d,'Head panel');
  G(a,b,y+low,Y-high,n,glass,f,name,[],0,.06,d);
 };
 const line=(r,y,Y,w,low,high,c=M,f=S,glass=V)=>F(r,(a,b,i,len)=>face(a,b,y,Y,Math.max(1,Math.round(len/w)),low,high,c,f,glass));
 const infill=(r,ys,w,lo,hi,c=M,f=S,glass=V)=>pairs(ys,(y,Y)=>line(r,y,Y,w,lo,hi,c,f,glass));
 const ribs=(r,axis,lines,y,c=S,w=.15,h=.28,name='Secondary beam',holes=[])=>{for(let x of lines)for(let [a,b] of spans([r,...holes],axis,x))H(name,a,b,y,c,w,h);};
 const stair=(x,X,z,Z,y,Y,c=C,l=1.05)=>{
  const m=(y+Y)/2,u=(x+X)/2,k=Math.ceil((Y-y)/.36);
  P('Landing',R(x,X,z,z+l),y,.17,c);P('Half landing',R(x,X,Z-l,Z),m,.17,c);
  concreteFlight(g,'Stair flight',x,u-.055,z+l,Z-l,y,m,k,.17,c);
  concreteFlight(g,'Return flight',u+.055,X,Z-l,z+l,m,Y,k,.17,c);
  P('Arrival landing',R(x,X,z,z+l),Y,.17,c);
 };
 // Triangulate each strip separately where the roof changes slope.
 const roof=(name,a,b,A1,B1,t,c)=>g.plate(name,[a,b,B1,A1],[0,-t,0],c);
 const truss=(a,b,y,Y,n,c=S,w=.17,name='Roof truss')=>{
  H(name+' upper chord',a,b,Y,c,w,w);H(name+' lower chord',a,b,y,c,w,w);
  for(let j=0;j<=n;j++){let p=I(a,b,j/n);
   if(j===0||j===n)U(p,y,Y,c,w,w,name+' end post');
   if(j<n)B(name+' diagonal',p,I(a,b,(j+1)/n),j%2?Y:y,j%2?y:Y,c,w*.68,w*.74);
  }
 };
 return {g,v,C,S,T,L,M,V,W,D,R,A,I,d,F,div,pairs,P,B,H,J,E,U,Q,wall,G,face,line,infill,ribs,stair,roof,truss};
}
