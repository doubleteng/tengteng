import {v,steel} from './fabric.js?v=build6';

// Read the installed solids before baking the pick buffers. Local dimensions
// preserve the frame of rotated end walls and tapered entrance returns.
const near=(a,b)=>Math.abs(a-b)<.0001;
function read(p,index){
 const {g,m}=p;
 if(!g.boundingBox)g.computeBoundingBox();
 const s=g.boundingBox.getSize(v()).multiply(v().setFromMatrixScale(m));
 const center=g.boundingBox.getCenter(v()).applyMatrix4(m);
 const axis=s.x<s.y&&s.x<s.z?0:s.y<s.z?1:2;
 return {p,index,s,center,normal:v().setFromMatrixColumn(m,axis).normalize()};
}
function isWindow(id,{s}){
 // Guards, suspended diffusers and furniture share the glass material.
 if(id===1&&near(s.x,.034)&&near(s.y,1.12))return false;
 if(id===2&&near(s.y,.013))return false;
 if(id===5&&near(s.y,1.08))return false;
 if(id===11&&near(s.y,.048)&&near(s.x,.25))return false;
 if(id===14&&near(s.y,.9515))return false;
 if(id===16&&near(s.y,1.08))return false;
 if(id===21&&(near(s.y,.014)||near(s.y,1.02)))return false;
 return true;
}
const corner=a=>near(a.s.y,4.05)&&near(a.s.x,.108);
const arch=a=>near(a.s.y,.146)&&near(a.s.z,.042);
function facing(id,a){
 const {center:{x,y,z},s,normal}=a;
 if(Math.abs(normal.y)>.995)return v(0,1,0);
 // Each local wing (including recessed returns) faces away from its own
 // occupied side. Court glazing faces the void, not the site perimeter.
 let X=0,Z=0;
 switch(id){
  case 0:X=16.915;break;
  case 1:X=5.625;Z=z<0?(y>36.45?-9:-12.6):12.6;break;
  case 2:X=13.285;break;
  case 5:X=27.432;if(near(s.x,3.6))Z=2*z;break;
  case 7:X=10.5;Z=28.5;break;
  case 8:{
   if(near(s.x,.14))return v(1,0,0);
   if(near(s.x,.029)||near(s.x,.028))return v(-1,0,0);
   if(near(s.x,.054)||near(s.z,.054)||near(s.z,.056)){
    const court=z<0?31.09:x<31.09?21.946:40.234;
    return near(s.x,.054)?v(Math.sign(court-x),0,0):v(0,0,Math.sign(Math.sign(z)*32.899-z));
   }
   return v(0,0,Math.sign(z-Math.round(z/32.899)*32.899));
  }
  case 9:X=y>7?16:12;Z=x<-18?6.096:0;break;
  case 10:X=-13;break;
  case 11:
   X=30.48;Z=18.288;
   if(near(s.y,2.042)){X=2*x-(x<25?12.192:39.624);Z=2*z-18.288}
   break;
  case 14:X=near(x,29.035)&&z>44?40:24.384;Z=24.384;break;
  case 15:if(near(s.y,1.1)){X=Math.sign(x)*2.9;Z=z<0?-5.6:z<4?1.92:5.6}break;
  case 16:if(z<-26){X=-20;Z=-30}break;
  case 17:X=12;break;
  case 18:if(z>6)X=18;break;
  case 19:Z=-2;break;
  case 20:if(Math.abs(z)<2){X=0;Z=2*z+.51}break;
  case 21:if(near(s.y,6.97))X=12;break;
 }
 return normal.dot(v(x-X,0,z-Z))<0?normal.negate():normal;
}
function attach(a,u,layer){
 a.p.u=u;a.p.layer=layer;u.parts.push(a.p);
}
function limits(parts,origin,axis){
 let lo=Infinity,hi=-Infinity;
 // Use actual vertices so a sloping gable's local bounding rectangle does
 // not enlarge the window when transformed into building coordinates.
 const point=v();
 for(const {p} of parts){
  const attr=p.g.attributes.position;
  for(let j=0;j<attr.count;j++){
   const d=point.fromBufferAttribute(attr,j).applyMatrix4(p.m).sub(origin).dot(axis);
   lo=Math.min(lo,d);hi=Math.max(hi,d);
  }
 }
 return [hi-lo,(hi+lo)/2];
}
function add(f,id,group,N,name,channel=false){
 const a=group[0],along=Math.abs(N.y)>.99?v(1,0,0):v(0,1,0);
 const across=v().crossVectors(along,N).normalize();
 along.crossVectors(N,across).normalize();
 const O=a.center.clone();
 const [L,ds]=limits(group,O,along),[W,dr]=limits(group,O,across);
 O.addScaledVector(along,ds).addScaledVector(across,dr);
 const interior=id===11&&near(a.s.y,2.042)||id===14&&near(a.s.x,.021)||
  id===15&&near(a.s.y,1.1)||id===21&&near(a.s.y,6.97);
 const title=name||(interior?'Interior window':N.y>.99?'Roof glazing':'Facade window');
 const layers=channel?['Fixed opening','Inner glass','Outer channel and return']:['Fixed opening',title];
 const u=f.aperture(title,...O,L,W,0,{secondary:true,interior,layers,
  floor:O.y-(N.y>.99?3:L/2),normal:N,along});
 u.at=(s=0,h=0,r=0)=>O.clone().addScaledVector(along,s).addScaledVector(N,h).addScaledVector(across,r);
 group.forEach((a,k)=>attach(a,u,channel&&k===1?2:3));
 // Only the independent head/sill or sash parts of this exact light move.
 // Adjacent bays continue to share their installed jambs and mullions.
 if(id>=15&&group.length===1&&a.p.g.type==='BoxGeometry'){
  const t=Math.min(a.s.x,a.s.z);
  const offsets=near(t,.024)?[-2,-1]:near(t,.026)?[-5,-4,-2,-1]:[];
  const members=offsets.map(j=>f.parts[a.index+j]);
  if(members.length&&members.every(p=>p&&p.c===steel&&!p.u)){
   const trim=members.map(p=>read(p));
   if(trim.every(({s})=>near(Math.max(s.x,s.z),W)||near(s.y,L+.18))){
    for(const b of trim)attach(b,u,1);
    layers.splice(1,0,trim.length===4?'Steel frame':'Steel head and sill');
   }
  }
 }
}
export function otherWindows(f,id){
 if(id>=22)return;
 const free=[];
 for(const [index,p] of f.parts.entries())if(p.glazed&&!p.u){
  const a=read(p,index);
  if(isWindow(id,a))free.push(a);
 }
 for(let i=0;i<free.length;i++){
  const a=free[i];
  if(id===3){
   // Each installed end channel consists of its two leaves and side return.
   const group=free.slice(i,i+3);
   add(f,id,group,a.center.clone().sub(group[1].center).normalize(),'Channel glass return',true);
   i+=2;
  }else if(id===8&&arch(a)){
   const group=[a];
   while(i+1<free.length&&arch(free[i+1])&&free[i+1].index===free[i].index+1)group.push(free[++i]);
   add(f,id,group,facing(id,a),'Vault end light');
  }else if(id===1&&corner(a)){
   const group=free.slice(i,i+4);
   const N=v(-1,0,Math.sign(group[3].center.z-a.center.z)).normalize();
   add(f,id,group,N,'Glass block corner');
   i+=3;
  }else add(f,id,[a],facing(id,a));
 }
}
