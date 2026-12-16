import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,seal,grey} from './fabric.js?v=trim8';
import {photovoltaic} from './photovoltaic.js?v=trim8';

// Dimensions are in metres. Counts with published totals are conserved, while
// pitches, member sizes and unmeasured grid offsets are study reconstructions.
export function solar(f,id){
 const {box,span,strut,aperture}=f;
 const sides=[-1,1],bronze=0x473933,green=0x345f43;
 const metal=id===37?bronze:id===38?green:id===35?alu:white;
 const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
 // Trace one tributary bearing of each installed module. Keep the actual
 // plate transforms, since several fields rotate in plan as well as section.
 const nearest=(values,q)=>values.reduce((a,b)=>Math.abs(b-q)<Math.abs(a-q)?b:a);
 function path(u,...points){
  u.load=[];u.loadLabels=[];
  for(const [pt,label] of points){
   if(u.load.length&&pt.distanceToSquared(u.load.at(-1))<1e-10)continue;
   u.load.push(pt.clone());u.loadLabels.push(label);
  }
 }
 function bearing(u){
  const shoe=u.parts.find(p=>p.layer===1);
  const head=v(0,.5,0).applyMatrix4(shoe.m),foot=v(0,-.5,0).applyMatrix4(shoe.m);
  const p=foot.clone().addScaledVector(u.title==='Racked rooftop module'?v(0,1,0):u.normal,-.095);
  return {p,route:[[head,'Module rail'],[foot,'Bearing shoe'],[p,'Purlin']]};
 }
 function supported(u,xs,zs,seat,h,roof=0){
  const {p,route}=bearing(u),x=nearest(xs,p.x),z=nearest(zs,p.z);
  const top=seat(x),y=top-h/2;
  route.push([v(x,top+.095/(u.title==='Racked rooftop module'?1:u.normal.y),p.z),'Purlin end'],
   [v(x,y,p.z),'Primary girder'],[v(x,y,z),'Column head']);
  if(roof)route.push([v(x,roof,z),'Roof pedestal'],[v(x,roof-.45,z),'Building column']);
  path(u,...route,[v(x,0,z),'Base plate'],[v(x,-.12,z),'Foundation']);
 }
 // A plumb cut at either end, including the full vertical thickness.
 // Shearing the unit box keeps the cut faces planar through section and explode.
 function pitched(x,X,y,Y,z,h,d,c){
  const p=box((x+X)/2,(y+Y)/2,z,Math.abs(X-x),h,d,c);
  p.m.elements[1]=(Y-y)*Math.sign(X-x);
 }
 // Saw both ends square to their host faces. A rotated rectangular
 // extrusion otherwise projects through one side of the flange.
 const up=v(0,1,0);
 function brace(a,b,w,c,start=up,end=up){
  const p=strut(a,b,w,c),g=p.g.clone(),pts=g.attributes.position;
  const axis=b.clone().sub(a),q=v();
  for(let i=0;i<pts.count;i++){
   const top=pts.getY(i)>0,n=top?end:start;
   q.fromBufferAttribute(pts,i).applyMatrix4(p.m).sub(top?b:a);
   pts.setY(i,pts.getY(i)-q.dot(n)/axis.dot(n));
  }
  g.computeVertexNormals();p.g=g;
 }
 // Horizontal secondary beams terminate at the faces of the supporting webs.
 function cross(xs,z,y,h,d,c,half=.01){
  for(let k=1;k<xs.length;k++)
   box((xs[k-1]+xs[k])/2,y,z,xs[k]-xs[k-1]-2*half,h,d,c);
 }
 // A vertically glazed or clad panel with independent head heights.
 function infill(x,X,b,y,Y,z,d,c,B=b){
  const shape=new T.Shape();
  shape.moveTo(x,b);shape.lineTo(X,B);shape.lineTo(X,Y);shape.lineTo(x,y);shape.closePath();
  f.solid(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),c,v(0,0,z-d/2));
 }
 function panel(x,y,z,L,W,a=0,title='Roof array',rackOffset=0){
  const layers=title==='Façade PV screen'?['Wall bracket','Vertical rail','PV glass','Edge clips']:
   id===36?['Canopy truss','Substrate','Thin-film laminate','Retaining clips']:
   title==='Racked rooftop module'?['Support leg','Inclined rack','PV laminate','Clamps and bolts']:
   ['Bearing shoe','Secondary rails',title==='Terrace PV glazing'?'PV glass':'PV laminate','Clamps and bolts'];
  const u=aperture(title,x,y,z,L,W,a,{pv:true,base:y-.565,tilt:0,layers,rackOffset});
  photovoltaic(f,u,id);
  return u;
 }
 const tube=new T.CylinderGeometry(.5,.5,1,20);
 function post(x,z,base,top,w=.22,round=false,level=base,pad=!base){
  if(top<=level+.08)return;
  const foot=w+.21;
  if(pad)box(x,-.12,z,foot+.28,.24,foot+.28,stone);
  box(x,level+.02,z,foot,.04,foot,metal);
  for(const s of sides)for(const t of sides){
   const X=x+s*(w/2+.052),Z=z+t*(w/2+.052);
   box(X,level+.051,Z,.051,.022,.051,steel);
   box(X,level+.074,Z,.023,.024,.023,alu);
  }
  const mid=(top+level+.01)/2,h=top-level-.07;
  if(id===32&&base===0){
   // Cast steel transitions between the round shaft, neck and capital.
   const cone=(a,b,lo,hi)=>f.solid(new T.CylinderGeometry(b/2,a/2,hi-lo,20),white,v(x,(lo+hi)/2,z));
   cone(.324,.324,level+.04,top-1.66);
   cone(.324,.148,top-1.66,top-.56);
   cone(.148,.219,top-.56,top-.31);
   cone(.219,.219,top-.31,top-.03);
   for(const y of [top-.31,top-.19])f.solid(tube,white,v(x,y,z),v(.286,.03,.286));
  }else if(round)f.solid(tube,metal,v(x,mid,z),v(w,h,w));
  else box(x,mid,z,w,h,w,metal);
  box(x,top-.015,z,w+.11,.03,w+.11,metal);
 }
 // Longitudinal wide flange with the top flange seated under the purlins.
 function girder(x,y,z,d,h=.45,b=.23,slope=0){
  box(x,y-h+.012,z,b,.024,d,metal);
  if(Math.abs(slope)<1e-9){
   box(x,y-.012,z,b,.024,d,metal);
   box(x,y-h/2,z,.02,h-.048,d,metal);
   return;
  }
  // The flange follows the underside of the inclined purlin. Cut the
  // web to its slope without tilting the bottom plate off the column.
  infill(x-.01,x+.01,y-h+.024,y-.024-.01*slope,y-.024+.01*slope,z,d,metal);
  const t=.024/Math.hypot(1,slope);
  span(x-b/2,y-b*.5*slope-.012,x+b/2,y+b*.5*slope-.012,z,t,d,metal);
 }
 function framing(xs,zs,z,d,y,base,h=.45,w=.22){
  for(const x of xs){
   const top=y(x);
   girder(x,top,z,d,h,.23,y(x+1)-top);
   for(const Z of zs){
    const b=base(x,Z);
    const slab=id===32&&x>=-18.5&&x<20.5&&Math.abs(Z)<9.5||
     id===33&&((x>-18.5&&Z<10.6&&x<6.5)||(x>6.5&&Z< -6.24))||
     id===37&&((x>=-24&&x<=-7.44)||(x>=1.4&&x<16.2))&&Z<0;
    const shared=id===33&&(x===6.75||x===7.25)&&Math.abs(Z)>19;
    post(x,Z,b,top-h,w,id===37||id===36,slab?.2:b,!b&&!shared);
   }
  }
 }
 // Each row bears on the same two purlins as the module feet.
 function rack(x,y,z,n,m,dx,dz,a,omit=()=>false){
  const drop=id===32?.57:.565;
  for(let j=0;j<=m;j++){
   const Z=z+dz*(j-m/2);
   // Do not carry purlins across the central light well in Chicago.
   if(id===32&&j>14&&j<19){
    // Land the cut ends over the two edge girders.
    for(const [l,r] of [[-17*dx,-1.685],[18.485,17*dx]])
     box((l+r)/2,y-drop-.095,Z,r-l,.19,.18,metal);
   }else box(x,y-drop-.095,Z,n*dx,.19,.18,metal);
   if(j===m)break;
   for(let i=0;i<n;i++)if(!omit(i,j)){
    // Chicago's 17 ridges each carry two tiles across a single incline.
    const shift=id===32?((i%2)-.5)*-.19:0;
    const offset=id===32?((i%2)-.5)*(dx-.19)*Math.tan(a):0;
    panel(x+dx*(i+.5-n/2)+shift,y+offset,Z+dz/2,(dx-(id===32?.218:.105))/Math.cos(a),dz-.024,a,'Racked rooftop module',offset);
   }
  }
  return y-drop-.19;
 }
 // Each inclined face uses a single eave-to-ridge plane. Project the bearing
 // depth onto its normal, matching the shoe length in photovoltaic.js.
 function plane(x,X,y,Y,z,n,m,d,title,skip=()=>false){
  const a=Math.atan2(Y-y,X-x),L=Math.hypot(X-x,Y-y)/n,dz=d/m;
  for(let j=0;j<=m;j++){
   const Z=z+dz*(j-m/2);
   // Offset the whole purlin in the plane's normal direction. A world-Y
   // translation alone misses the outer shoe on a steep folded edge.
   const sx=.43*Math.sin(a)*Math.cos(a),sy=.43*Math.cos(a)**2;
   // At the restaurant the patio and the short return share one rail.
   if(id!==34&&!(id===33&&title==='Roof array'&&j===m&&x===7))
    span(x+sx,y-sy,X+sx,Y-sy,Z,.19,.18,metal);
   for(let i=0;i<n;i++){
    const u=(i+.5)/n,px=x+(X-x)*u,py=y+(Y-y)*u;
    if(skip(i,j)){
     // The open strips carry an edge rib on both end rows. Its bottom
     // face meets the inclined purlin at the same depth as a module shoe.
     const seat=.43*Math.cos(a)-.095,h=(seat+.009)/2;
     const shift=h*Math.sin(a),rise=h*Math.cos(a);
     span(px+shift-(X-x)/n/2,py-rise-(Y-y)/n/2,px+shift+(X-x)/n/2,py-rise+(Y-y)/n/2,Z,seat-.009,.05,metal);
    }else if(j<m)panel(px,py,Z+dz/2,L-.036,dz-.02,a,title);
   }
  }
  return px=>y+(Y-y)*(px-x)/(X-x)-.43-.095/Math.cos(a);
 }
 // Glazing between the two end mullions. Along Z for the return elevations.
 function windowWall(x,z,len,bottom,top,side=false,c=steel){
  const bays=Math.ceil(len/1.64),pitch=(len-.07)/bays;
  for(let i=0;i<=bays;i++){
   const t=(i-bays/2)*pitch;
   function member(s,y,w,h,d,C){
    if(side)box(x,y,z+s,d,h,w,C);
    else box(x+s,y,z,w,h,d,C);
   }
   member(t,(bottom+top)/2,.07,top-bottom,.16,c);
   if(i===bays)continue;
   const s=t+pitch/2;
   const transom=bottom+(top-bottom)*.67;
   for(const [lo,hi] of [[bottom+.07,transom-.035],[transom+.035,top-.07]])
    member(s,(hi+lo)/2,pitch-.07,hi-lo,.026,glass);
   for(const level of [bottom+.035,top-.035,transom])
    member(s,level,pitch-.07,.07,.129,c);
  }
 }
 function level(x,z,w,d,b,t,c=steel){
  box(x,b+.1,z,w,.2,d,stone);
  for(const s of sides){
   windowWall(x,z+s*(d/2-.08),w-.32,b+.2,t,false,c);
   windowWall(x+s*(w/2-.08),z,d,b+.2,t,true,c);
  }
 }
 if(id===31){
  // Lower sorting hall, two-storey office strip and the covered outdoor room.
  box(-13,.1,0,54,.2,63,stone);
  for(const s of sides){
   if(s<0)box(-13,3.15,s*31.36,54,5.9,.28,brick);
   else{
    // Split the loading-front wall at the overhead door openings.
    box(-13,5.3,31.36,54,1.6,.28,brick);
    for(let i=0;i<6;i++){
     const X=-35.5+9*i;
     for(const t of sides)box(X+t*3.45,2.35,31.36,2.1,4.3,.28,brick);
     for(let j=0;j<10;j++)box(X,.415+.43*j,31.25,4.8,.425,.09,j===4?glass:alu);
     box(X,4.57,32.2,6,.14,1.4,white);
    }
   }
   box(-13,6.47,s*31.36,54,.74,.28,glass);
  }
  box(-39.85,3.52,0,.3,6.64,62.44,brick);
  for(const z of range(-30,30,12))box(-40.08,3.52,z,.16,6.64,.47,brick);
  box(-13,6.99,0,54,.3,63,grey);
  for(const x of [-31,-22,-13,-4,5])for(const z of range(-26,26,5)){
   const h=x===5&&z>10?6.21:6.64;
   box(x,.2+h/2,z,.34,h,.34,steel);
  }
  level(27,0,26,63,0,4.2,white);
  box(27,4.3,0,26,.2,63,stone);
  // Level 02: training occupies the full north bay. The cut-out over
  // the south half of the office wing is the open terrace (room 8).
  windowWall(27.05,-31.42,25.58,4.4,8.4,false,white);
  windowWall(29.8,31.42,20.08,4.4,8.4,false,white);
  windowWall(39.92,0,63,4.4,8.4,true,white);
  windowWall(19.68,12.8,37.4,4.4,7.97,true,white);
  windowWall(16.93,-5.98,5.34,4.4,7.97,false,white);
  box(14.13,6.4,-18.74,.26,4,25.52,brick);
  box(14.13,5.78,12.8,.26,2.76,37.4,brick);
  box(16.93,4.93,31.41,5.34,1.06,.04,glass);
  for(const x of [14.4,16.8,19.2])box(x,4.93,31.459,.056,1.06,.058,white);
  for(const z of [1.5,9.2,16.9,24.6]){
   box(16.89,5.2,z,1.26,.081,2.68,wood);
   for(const sign of sides)box(16.89,4.77975,z+sign,.12,.7595,.122,steel);
  }
  box(41.92,3.62,10,3.36,.24,14,white);
  for(const z of [4,16])post(43.25,z,0,3.5,.16,true);
  box(27,8.56,-18.74,26,.32,25.52,white);
  box(29.8,8.56,12.76,20.4,.32,37.48,white);
  // Keep the PV support on the open side of the terrace independent
  // of the roof membrane, with its own beam and steel cap at the eave.
  box(15.2,8.56,12.76,.48,.32,37.48,white);
  for(const z of range(-31.3,31.3,25)){
   box(40.12,1.8775,z,.24,3.755,.24,white);
   box(40.12,6.155,z,.24,3.1,.24,white);
  }
  for(const y of [4.18,8.13])box(40.125,y,0,.25,.85,63,white);
  for(const z of [-27,-16.3,-6,16,27])box(40.3575,6.155,z,.235,3.1,3.24,white);
  const roof=rack(27,10.32,1,12,44,2.43,1.5,-.195);
  const fields=[
   [range(15.2,38.8,3),range(-29,29,6),1,66.2,roof,8.72],
   [[-.8,5,10.8],[12.5,20.5,28.5],20.5,21.2,rack(5,8.75,20.5,7,14,2.45,1.5,-.195),7.14]
  ];
  for(const [xs,zs,zc,d,y,b] of fields){
   framing(xs,zs,zc,d,()=>y,()=>b);
   const office=b===8.72,soffit=office?8.4:6.84;
   for(const x of xs){
    girder(x,soffit,office?0:zc,office?62.68:21,.43);
    for(const z of zs){
     box(x,-.16,z,1.28,.32,1.28,stone);
     if(office){
      box(x,2.2,z,.284,4,.284,steel);
      box(x,6.185,z,.284,3.57,.284,steel);
     }else box(x,soffit/2-.115,z,.284,soffit-.63,.284,steel);
    }
   }
   for(const z of zs)cross(xs,z,soffit-.215,.382,.16,steel);
  }
  for(const u of f.units){
   const [xs,zs,,,y,b]=fields[u.origin.y>10?0:1];
   supported(u,xs,zs,()=>y,.45,b);
  }
  for(const z of range(-29,29,6)){
   cross(fields[0][0],z,3.98,.44,.19,steel,.142);
   for(const s of sides)box(27+s*12.371,3.98,z,.858,.44,.19,steel);
  }
  for(const z of [-23.3,-14.2,-5.8,4.3,8.0]){
   const start=z< -6?14.26:19.76;
   box((start+28.92)/2,6.185,z,28.92-start,3.57,.12,white);
  }
  windowWall(29,-11.4,39.4,4.4,7.97,true,white);
  windowWall(33,0,62.6,4.4,7.97,true,white);
  for(const z of [-23,-16,-12,-7,0,5.2,9.6,13.4,20.1,24,27])box(35.869,6.185,z,5.578,3.57,.12,white);
  for(const z of range(12.4,26.4,9))box(25.1,5.31,z,8.76,1.82,.68,grey);
  for(let i=0;i<10;i++)box(31.4,1.98,-27+i*5.55,.14,3.56,5.4,stone);
  return;
 }
 if(id===32){
  // Seventeen white steel pergola strips around the planted roof opening.
  const hole=(i,j)=>i>=16&&i<28&&j>=14&&j<19;
  // Dining is north (+X) of the service block. The rack falls toward -X.
  const top=rack(0,9,0,34,33,1.68,1.07,.205,hole);
  const xs=[-27.5,-18.5,-9.5,-1.8,18.6,27.5];
  framing(xs,[-16.05,-5.35,5.35,16.05],0,35.56,()=>top,()=>0,.57,.255);
  for(const z of [-2.675,2.675])cross([-1.8,18.6],z,top-.285,.522,.28,metal);
  for(const s of sides){
   const edge=2.675+.14,far=17.78;
   girder(8.4,top,s*(edge+far)/2,far-edge,.57);
   for(const Z of [s*5.35,s*16.05])post(8.4,Z,0,top-.57,.255,false,Math.abs(Z)<9.5?.2:0);
  }
  for(const u of f.units){
   const {p}=bearing(u);
   const girders=Math.abs(p.z)>=2.815?[...xs,8.4]:xs;
   const posts=nearest(girders,p.x)===8.4?(p.z>0?[5.35,16.05]:[-16.05,-5.35]):[-16.05,-5.35,5.35,16.05];
   supported(u,girders,posts,()=>top,.57);
  }
  // Continuous glulam roof beams and two CLT fields split at the atrium.
  box(1,.1,0,39,.2,19,stone);
  windowWall(20.42,0,19,.2,5.3,true,alu);
  for(const [a,b] of [[-9.5,-5.5825],[-5.1175,5.1175],[5.5825,9.5]])
   box(-18.36,2.75,(a+b)/2,.28,5.1,b-a,0x696761);
  for(const s of sides){
   windowWall(7.3,s*9.42,26.08,.2,5.3,false,alu);
   box(-11.98,2.75,s*9.36,12.48,5.1,.28,0x696761);
   windowWall(s*7.5+8.4,0,5.84,.2,5.3,true,alu);
   box(-12.08,2.75,3.2*s,12.22,5.1,.155,grey);
   for(const x of [-14.1,-10.8,-7.5])box(x,2.75,5.98*s,.155,5.1,5.4,grey);
   for(const x of range(-16,20,6))post(x,s*9,.2,5.3,.13,true);
  }
  box(-5.86,2.75,-2.12,.22,5.1,14.15,0x696761);
  box(-4.6,.72,-1.8,2.3,1.04,9,stone);
  for(const x of range(-17,19,12)){
   if(x<.9||x>15.9)box(x,5.56,0,.22,.52,19.2,wood);
   else for(const s of sides)box(x,5.56,s*6.3,.22,.52,6.6,wood);
  }
  for(const s of sides)box(8.45,5.56,s*2.9,14.88,.52,.2,wood);
  for(const x of [1.8,15])for(const z of [-2.86,2.86])
   box(x,4.9775,z,.052,.645,.052,steel);
  for(const s of sides){
   box(1,5.93,s*6.4,39.6,.22,6.8,wood);
   box(1,6.11,s*6.4,39.6,.14,6.8,0x778752);
   windowWall(8.4,s*3,15,.2,5.3);
  }
  for(const [x,w] of [[-9.45,18.7],[17.85,3.9]])box(x,5.93,0,w,.22,6,wood);
  box(8.4,4.53,0,14,.25,5.8,wood);
  box(8.4,4.74,0,13.7,.17,5.5,0x748653);
  return;
 }
 if(id===33){
  // The high edge covers the terrace. Opposing low roof falls to a common valley.
  const top=plane(-21,7,11.45,6.55,0,22,37,42.64,'Roof array');
  const back=plane(7,17.8,6.55,8.35,-13.644,12,21,15.352,'Roof array');
  framing([-19.8,-11,-2,6.75],range(-19.76,19.76,4),0,42.84,top,()=>0,.64,.275);
  framing([7.25,16.75],[-19.76,-13.64,-7.6],-13.644,15.352,back,()=>0);
  // The two close post lines at each end of the valley share a pad.
  box(7,-.12,-19.76,1.28,.24,.78,stone);
  box(7,-.12,19.98,1.28,.24,1.22,stone);
  // The porch is on the short upturn beyond the valley. Clear panel sizes
  // are published. The split into rows follows the proportions of the plan.
  const run=8*2.093/Math.hypot(1,1/6),rise=run/6;
  const patio=plane(7,7+run,6.55,6.55+rise,7.676,8,24,27.288,'Terrace PV glazing');
  framing([7.25,6+run],[-4.9,3,12,20.2],7.676,27.288,patio,()=>0,.64,.245);
  for(const u of f.units){
   if(u.title==='Terrace PV glazing')supported(u,[7.25,6+run],[-4.9,3,12,20.2],patio,.64);
   else if(u.origin.x>7)supported(u,[7.25,16.75],[-19.76,-13.64,-7.6],back,.45);
   else supported(u,[-19.8,-11,-2,6.75],range(-19.76,19.76,4),top,.64);
  }
  // The curtain wall closes against the pitched soffit. Slope each pane
  // separately, keeping vertical mullions and a continuous horizontal sill.
  function room(a,b,z,d,seat,c){
   box((a+b)/2,.1,z,b-a,.2,d,stone);
   const high=x=>seat(x)-.78;
   const bays=range(a+.195,b-.195,Math.ceil((b-a)/1.55));
   for(const x of a<0?[a+.08,b-.08]:[b-.08])windowWall(x,z,d,.2,Math.min(high(x-.08),high(x+.08)),true,steel);
   for(const s of sides){
    const Z=z+s*(d/2-.08);
    for(let i=1;i<bays.length;i++){
     const l=bays[i-1],r=bays[i],mid=(l+r)/2;
     box(mid,2.24,Z,r-l-.07,4.08,.043,c);
     infill(l+.035,r-.035,4.32,high(l+.035),high(r-.035),Z,.043,c);
     box(mid,4.3,Z,r-l-.07,.04,.138,steel);
    }
    for(const x of bays)infill(x-.035,x+.035,.2,high(x-.035),high(x+.035),Z,.158,steel);
   }
   // Leave openings for the full-depth canopy columns through the soffit.
   const holes=a<0?[[-11,.385],[-2,.385]]:[[6.75,.385],[7.25,.22],[16.75,.22]];
   const sheet=(l,r,t,u)=>pitched(l,r,high(l)+.055,high(r)+.055,(t+u)/2,.11,u-t,wood);
   let left=a;
   for(const [x,w] of holes){
    sheet(left,x-w/2,z-d/2,z+d/2);
    let lo=z-d/2;
    for(const Z of x<7?range(-19.76,19.76,4):[-19.76,-13.64,-7.6]){
     if(Z<lo||Z>z+d/2)continue;
     sheet(x-w/2,x+w/2,lo,Z-w/2);
     lo=Z+w/2;
    }
    sheet(x-w/2,x+w/2,lo,z+d/2);
    left=x+w/2;
   }
   sheet(left,b,z-d/2,z+d/2);
  }
  room(-18.5,6.5,-5.2,31.6,top,glass);
  room(6.5,17.7,-13.64,14.8,back,0x797468);
  // Service block, air-lock and queue partitions behind the timber screen.
  for(const z of [-17.6,-13.2,-10.1])for(const [a,b] of [[7.975,8.925],[9.075,17.525]])box((a+b)/2,2.66,z,b-a,4.92,.15,white);
  box(9,2.66,-14,.15,4.92,11.6,white);
  box(.72,2.66,-7.1,11.24,4.92,.16,steel);
  box(.72,.72,-5.95,11.24,1.04,2.14,wood);
  const lines=[-19.8,-11,-2,6.75];
  for(const x of lines)for(const z of [-19.76,19.76]){
   const s=Math.sign(z);
   // Keep the knees above the occupied ceiling in the enclosed bays.
   if(z>0||x===lines[0])
    brace(v(x,top(x)-2.2,z-s*.1375),v(x,top(x)-.64,z-s*2.41),.092,metal,v(0,0,1));
  }
  for(const x of [-19.8,-11]){
   const s=x===-19.8?1:-1,z=19.76+s*.072;
   brace(v(x+s*.1375,.22,z),v(-30.8-x-s*.1375,top(-30.8-x)-.82,z),.105,metal,v(1,0,0),v(1,0,0));
  }
  for(let i=0;i<30;i++){
   box(17.84,.32+i*.16,-13.64,.28,.115,14.8,wood);
   box(-6,.32+i*.16,-21.28,25,.115,.18,wood);
  }
  for(const x of range(-18.4,6.44,13)){
   const h=top(x)-.78;
   box(x,h/2,-21.095,.112,h,.19,steel);
   for(let i=0;i<24;i++){
    const y=5.12+.16*i;
    if(y<h-.225)box(x,y,-21.28,1.9,.115,.18,wood);
   }
  }
  for(const x of [-16,-12,-7.1,-2.35])box(x,2.69,-16.33,.14,4.98,9.04,white);
  box(-7.5,.83,4.5,11,1.26,.99,wood);
  for(const [a,b] of [[-13,-12.07],[-11.93,-7.17],[-7.03,-2.42],[-2.28,-2]])box((a+b)/2,.83,-14,b-a,1.26,.99,wood);
  for(const x of range(-20.8,6.8,92)){
   if(Math.abs(x-nearest(lines,x))<.205)continue;
   pitched(x-.09,x+.09,top(x-.09)-.36,top(x+.09)-.36,0,.12,42.6,wood);
  }
  const ends=[-21,...lines,7];
  for(const z of range(-19.76,19.76,4))for(let i=1;i<ends.length;i++){
   const a=ends[i-1]+(i===1?0:.01),b=ends[i]-(i===ends.length-1?0:.01);
   pitched(a,b,top(a)-.49,top(b)-.49,z,.14,.15,metal);
  }
  return;
 }
 if(id===34){
  // The plan and the long section both fold. The short returns admit daylight.
  // 6 bays, 2 x 24 roof panes and 2 x 6 wall panes per bay (split inferred).
  const wallPanel=new T.BoxGeometry();
  const run=Math.sqrt((2*(1.507+.036))**2-.9**2),pitch=run+1.45;
  const depth=24*(.637+.02),w=6*pitch,front=depth/2;
  // Clear the full six-panel wall stack below the low end of the soffit.
  const low=8.10,high=low+.9,wallHead=3.54+6*.657;
  const eave=front+.47,roofZ=(eave-front)/2,extent=eave+front;
  level(0,0,w-1.5,depth-1.5,0,3.26,seal);
  // Follow the folded perimeter of the upper floor; the slab projects
  // beyond the recessed classroom glazing along the outer wall only.
  const outline=new T.Shape();
  outline.moveTo(-w/2,front);outline.lineTo(w/2,front);
  outline.lineTo(w/2,-front-.45);
  for(let k=5;k>=0;k--){
   const a=(k-3)*pitch;
   outline.lineTo(a+run,-front+.45);outline.lineTo(a,-front-.45);
  }
  outline.closePath();
  f.solid(new T.ExtrudeGeometry(outline,{depth:.28,bevelEnabled:false}),stone,v(0,3.26,0),v(1,1,1),new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2));
  windowWall(0,-front+.12,w,3.54,7.25);
  const rows=[-front+1.12,0,front-1.12];
  for(const z of rows)box(0,3.09,z,w-1.82,.34,.21,wood);
  for(const s of sides)box(0,1.73,4.72*s,w-1.82,3.06,.112,wood);
  for(const s of sides)windowWall(s*(w/2-.11),0,depth-.46,3.54,7.25,true);
  for(let k=0;k<6;k++){
   const x=(k-3)*pitch,X=x+run,end=x+pitch;
   const first=f.units.length,axis=X-.246;
   const tail=front-.94,head=-front+.2,zc=(head+tail)/2;
   const ang=Math.atan2(-.9,run),len=Math.hypot(.9,run),drop=h=>h/Math.cos(ang);
   const at=(a,h)=>low+(X-a)*.9/run-drop(h);
   plane(x,X,high,low,0,2,24,depth,'Roof array');
   for(const u of f.units.slice(first)){
    const [end,cap]=u.guides[0],a=-u.L/2+.005,z=nearest(rows,u.origin.z);
    const pick=Math.max(x+.03,end.x),seatZ=Math.max(head+.03,Math.min(tail-.03,end.z));
    path(u,[cap,'Retainer'],[end,'Batten screw'],[v(pick,at(pick,.074),end.z),'Timber batten'],
     [v(pick,at(pick,.298),end.z),'Rafter'],[v(axis,at(axis,.298),end.z),'Rafter foot'],
     [v(axis,at(axis,.49),end.z),'Sheathing'],[v(axis,at(axis,.49),seatZ),'Valley seat'],
     [v(axis,7.154,seatZ),'Valley beam'],
     [v(axis,7.154,z),'Upper post'],[v(axis,3.4,z),'Transfer slab'],[v(axis,0,z),'Lower post'],[v(axis,-.14,z),'Footing']);
   }
   // OPUS, Westfassade M 1:20 (BIPV BW, p. 4). Keep the roof
   // layers continuous across the two modules on each fall.
   // Cut both slopes vertically at each fold. The valley and ridge have
   // one shared line across all layers, including the rafter insulation.
   const skinAt=(h,t,z,d,c)=>pitched(x,X,high-drop(h),low-drop(h),z,drop(t),d,c);
   for(const u of [-(len-.08)/2,0,(len-.08)/2]){
    for(const [h,t,c] of [[.012,.002,seal],[.053,.08,wood]]){
     const l=Math.max(x,(x+X)/2+(u-.04)*Math.cos(ang)+h*Math.sin(ang));
     const r=Math.min(X,(x+X)/2+(u+.04)*Math.cos(ang)+h*Math.sin(ang));
     pitched(l,r,at(l,h),at(r,h),0,drop(t),depth,c);
    }
   }
   let off=.093;
   const skin=(t,c)=>{skinAt(off+t/2,t,roofZ,extent,c);off+=t};
   skin(.004,seal);skin(.021,wood);
   for(let j=0;j<24;j++){
    const z=-front+(j+.5)*.657;
    skinAt(off+.18,.36,z,.12,wood);
    for(const s of sides)skinAt(off+.18,.36,z+s*.19425,.2685,0xd8bb7c);
   }
   skinAt(off+.18,.36,front+.235,.47,wood);
   off+=.36;skin(.0002,seal);skin(.018,wood);skin(.028,0x504c47);
   for(let j=0;(j+1)*.07<=extent;j++){
    const z=-front+(j+.5)*.07;
    const cuts=z+.0175<head||z-.0175>tail?[[x,X]]:[[x,axis-.115],[axis+.115,X]];
    for(const [a,b] of cuts)pitched(a,b,at(a,off+.01),at(b,off+.01),z,drop(.02),.035,wood);
   }
   const underside=low-drop(off),clear=underside-drop(.02);
   pitched(X,end,underside+.105,underside+1.005,roofZ,.21,extent,wood);
   pitched(X,end,underside+.32,underside+1.22,roofZ,.22,extent,0x505254);
   // The longitudinal valley beam stops on the interior side of the wall.
   box(axis,7.154,zc,.23,.4,tail-head,wood);
   const wedge=a=>underside+(X-a)*.9/run;
   infill(axis-.115,axis+.115,7.354,wedge(axis-.115),wedge(axis+.115),zc,tail-head,wood);
   for(const z of rows){
    box(axis,5.247,z,.23,3.414,.23,stone);
    box(axis,1.56,z,.23,2.72,.23,stone);
    box(axis,-.14,z,1.06,.28,1.06,stone);
   }
   infill(x,X,7.25,clear+.9,clear,-front+.11,.17,wood);
   infill(X,end,7.25,clear,clear+.9,-front+.11,.087,glass);
   // The folded gable closes under the slats. The end studs in the
   // insulated wall already frame the vertical joints between panels.
   function foldedHead(a,b,e,capA,capB,material){
    const width=Math.hypot(b-a,e),pts=new T.Shape();
    pts.moveTo(0,wallHead);pts.lineTo(width,wallHead);
    pts.lineTo(width,capB);pts.lineTo(0,capA);pts.closePath();
    const m=new T.Quaternion().setFromAxisAngle(v(0,1,0),-Math.atan2(e,b-a));
    const prism=new T.ExtrudeGeometry(pts,{depth:.07,bevelEnabled:false}).translate(0,0,-.07);
    f.solid(prism,material,v(a,0,front-e/2),v(1,1,1),m);
   }
   foldedHead(x,X,-.9,clear+.9,clear,0x171a1c);
   foldedHead(X,end,.9,clear,clear+.9,glass);
   // Apply the same azimuth to the entire wall assembly, its bolts
   // and its local coordinates, so the explosion follows the real normal.
   const yaw=-Math.atan2(run,.9),q=new T.Quaternion().setFromAxisAngle(v(0,1,0),yaw);
   for(let j=0;j<2;j++){
    const s=(j+.5)/2,cx=x+run*s,cz=front+.9*(.5-s);
    for(let r=0;r<6;r++){
     const cy=3.54+(.637+.02)*(r+.5);
     const u=panel(cx,cy,cz,.637,1.507,-Math.PI/2,'Façade PV screen');
     const origin=u.origin;
     const M=new T.Matrix4().makeTranslation(...origin).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(-cx,-cy,-cz));
     for(const p of u.parts)p.m.premultiply(M);
     for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(M);
     u.normal.applyQuaternion(q);
     const tangent=v(0,0,1).applyQuaternion(q);
     u.at=(a=0,b=0,c=0)=>origin.clone().addScaledVector(u.along,a).addScaledVector(u.normal,b).addScaledVector(tangent,c);
     const [end,cap]=u.guides[0],rail=u.at(0,-.083,-.718),stud=u.at(0,-.268,-.718),line=rows.at(-1);
     path(u,[cap,'Retainer'],[end,'Screw'],[rail,'Vertical rail'],[stud,'Timber stud'],
      [v(stud.x,3.4,stud.z),'Slab edge'],[v(stud.x,3.4,line),'Cantilever slab'],
      [v(stud.x,3.09,line),'Transverse beam'],[v(axis,3.09,line),'Column head'],
      [v(axis,0,line),'Lower post'],[v(axis,-.14,line),'Footing']);
     if(r===0){
      // Schletter rails run behind the complete six-pane stack. The
      // cavity remains open between the rail webs.
      function backing(h,t,z,w,c){
       f.solid(wallPanel,c,u.at(-1.6425,-h,z),v(t,3.942,w),q);
      }
      for(const sign of sides){
       const off=sign*.718;
       backing(.015,.008,off,.067,alu);
       backing(.051,.064,off,.007,alu);
       backing(.087,.008,off,.067,alu);
       for(let ix=0;ix<6;ix++)strut(u.at(-.657*ix,-.083,off+.018),u.at(-.657*ix,-.197,off+.018),.009,steel);
      }
      const width=1.543;
      backing(.092,.002,0,width,seal);
      backing(.1005,.015,0,width,wood);
      for(const z of [-.718,0,.718])backing(.268,.32,z,.107,wood);
      for(const t of sides)backing(.268,.32,t*.359,.611,0xe2bc77);
      backing(.4281,.0002,0,width,seal);
      backing(.4357,.015,0,width,wood);
     }
    }
   }
   const az=-Math.atan2(.9,1.45);
   f.solid(wallPanel,glass,v((X+end)/2,(3.54+wallHead)/2,front),v(Math.hypot(1.45,.9)-.04,wallHead-3.54,.06),new T.Quaternion().setFromAxisAngle(v(0,1,0),az));
   for(const b of [0,3.54]){
    const h=b?2.76:2.72;
    box(x+.6,b+.2+h/2,-2,.15,h,5,wood);
   }
  }
  return;
 }
 if(id===35){
  // Three occupied floors above the battery / loading level. Vertical
  // polycarbonate cassettes flank the two-storey glazed recesses.
  const h=12.8,roof=h+.32;
  box(0,-4.08,0,23,.32,48,stone);
  for(const s of sides)box(s*11.32,-1.96,0,.36,3.92,48,stone);
  for(let i=0;i<3;i++)level(0,0,23,48,h*i/3,h*(i+1)/3,alu);
  for(const x of [-9,0,9])for(const z of range(-21,21,6))for(let k=0;k<3;k++)
   box(x,h*(k+.5)/3+.1,z,.36,h/3-.2,.36,steel);
  for(const s of sides){
   for(let i=0;i<12;i++){
    const z=4*i-22;
    if((i<3&&s<0)||(i>8&&s>0))continue;
    box(s*11.66,8.5,z,.31,8.6,3.98,0xc1c8c7);
    for(let j=0;j<16;j++)box(s*11.832,8.5,z-1.875+j/4,.034,8.6,.028,0xf4f3e9);
   }
   for(let j=0;j<12;j++){
    const x=23*(j-5.5)/12;
    if(s*x>5)continue;
    box(x,8.5,s*24.15,1.9,8.6,.3,0xc1c8c7);
    for(let i=0;i<8;i++)box(x+(i-3.5)*.237,8.5,s*24.318,.036,8.6,.036,white);
   }
   for(let i=0;i<19;i++)box(s*10.16,2.2,2.5*i-22.5,.26,4,2.48,stone);
  }
  box(0,h+.16,0,23,.32,48,grey);
  const top=roof+2.9+.56;
  // Owner installation record: groups of four on a pair of steel
  // channels, 7° due south. Each course offsets to follow the building.
  const start=f.parts.length,dx=1.035,dz=2.285,slope=-7*Math.PI/180;
  const yaw=(10-90)*Math.PI/180,q=new T.Quaternion().setFromAxisAngle(v(0,1,0),yaw);
  const R=new T.Matrix4().makeRotationFromQuaternion(q),tangent=v(0,0,1).applyQuaternion(q);
  const bands=[],xs=[-9,0,9],zs=range(-21,21,6);
  for(let j=0;j<14;j++){
   const a=(j-6.5)*4.18,shift=Math.round((a*Math.tan(10*Math.PI/180))/dz)*dz;
   const lo=j===13?1:0,hi=j===0?12:13;
   const cross=[a-1.44,a+1.44];
   for(const x of cross){
    const z=shift+((lo+hi)/2-6.5)*dz,len=(hi-lo)*dz+.16;
    girder(x,top+.32,z,len,.32,.21);
   }
   for(let k=lo;k<hi;k++){
    if(j===6&&k>=4&&k<8)continue;
    const z=shift+(k-6)*dz;
    for(const sign of sides){
     // Outturned lips and a web. Adjacent quartets have separate seats.
     const b=z+sign*(dz/2-.042);
     for(const y of [top+.323,top+.507])box(a,y,b,4*dx,.006,.081,alu);
     box(a,top+.415,b+sign*.0375,4*dx,.178,.006,alu);
    }
    for(let m=0;m<4;m++){
     const tx=(m-1.5)*dx,offset=tx*Math.tan(slope);
     const u=panel(a+tx,top+1.075+offset,z,(dx-.026)/Math.cos(slope),dz-.024,slope,'Racked rooftop module',offset);
     bands.push({u,cross});
    }
   }
  }
  for(const p of f.parts.slice(start))p.m.premultiply(R);
  for(const {u,cross} of bands){
   u.origin.applyQuaternion(q);u.normal.applyQuaternion(q);u.along.applyQuaternion(q);
   for(const pair of u.guides)for(const p of pair)p.applyQuaternion(q);
   u.at=(a=0,b=0,c=0)=>u.origin.clone().addScaledVector(u.along,a).addScaledVector(u.normal,b).addScaledVector(tangent,c);
   const {p,route}=bearing(u),web=p.clone().addScaledVector(tangent,-.0375);
   const local=web.clone().applyAxisAngle(v(0,1,0),-yaw);
   local.x=nearest(cross,local.x);
   const transfer=local.applyQuaternion(q),x=nearest(xs,transfer.x);
   const atGirder=transfer.clone().addScaledVector(tangent,(x-transfer.x)/tangent.x);
   const z=nearest(zs,atGirder.z);
   route[2]=[route[1][0].clone().addScaledVector(tangent,-.0375),'Steel channel'];
   route.push([web,'Steel channel']);
   path(u,...route,[transfer,'Channel seat'],[transfer.clone().setY(top+.16),'Cross beam'],
    [atGirder.setY(top+.16),'Girder seat'],[v(x,top-.28,atGirder.z),'Primary girder'],
    [v(x,top-.28,z),'Canopy column'],[v(x,roof,z),'Roof base plate'],
    [v(x,h-.3,z),'Building column'],[v(x,0,z),'Ground floor'],[v(x,-3.92,z),'Basement'],[v(x,-4.41,z),'Footing']);
  }
  framing(xs,zs,0,63,()=>top,()=>roof,.56,.3);
  for(const x of xs)for(const z of zs){
   for(const s of sides)brace(v(x,roof+.58,z+s*.15),v(x,top-.56,z+3.37*s),.093,alu,v(0,0,1));
   box(x,-1.96,z,.45,3.92,.45,steel);
   box(x,-4.41,z,1.65,.34,1.65,stone);
  }
  for(const z of zs)for(let k=0;k<4;k++){
   const half=k?.18:.225,end=k?10.03:11.14;
   const y=k*h/3-.235;
   cross(xs,z,y,.47,.19,steel,half);
   for(const s of sides)box(s*(end+9+half)/2,y,z,end-9-half,.47,.19,steel);
  }
  for(const s of sides){
   box(0,-1.96,s*23.84,22.28,3.92,.32,stone);
   box(5.3*s,-2.195,-6.94,.23,3.45,33.48,stone);
  }
  // Partition the laboratory and work bays around the circulation core.
  for(let k=0;k<3;k++)for(const z of [-12.5,3.5]){
   box(-3.0775,k*h/3+2,z,13.905,3.6,.15,white);
   box(3.8,k*h/3+1.995,z+4,.15,3.59,7.85,white);
  }
  return;
 }
 if(id===36){
  // Two long wards, the operating block, a transverse gallery and canopy
  // maintenance spines. Each selectable film cassette represents four sheets.
  const d=49*2.36,run=3*(3301/588/(2.36-.02)+.036);
  const ridgeStations=range(-52,52,13),piers=range(-50,50,10);
  for(const c of [-18,18]){
   const wall=0xae6742;
   box(c,.12,0,12.4,.24,d-5,stone);
   box(c,3.14,0,12.4,.28,d-5,stone);
   for(const s of sides){
    const x=c+s*6.02;
    box(x,-.155,0,.82,.31,d-5,stone);
    for(const z of piers){
     for(const [lo,hi] of [[.24,3],[3.28,5.56]])box(x,(lo+hi)/2,z,.36,hi-lo,1.44,wall);
     // Clinical rooms open towards the central corridor.
     if(Math.abs(z)<49)for(const [b,h] of [[.24,2.76],[3.28,2.28]]){
      const clear=b<1?h-.34:h;
      box(c+s*3.77825,b+clear/2,z,4.1135,clear,.132,stone);
      box(c+s*1.66,b+clear/2,z+4.14,.123,clear,8.28,white);
     }
    }
    for(let j=0;j<10;j++){
     const z=j*10-45;
     for(const b of [.24,3.28]){
      if(x*s<0&&b<1&&z>-47&&z<29){
       box(x,1.62,z,.36,2.76,8.56,stone);
       continue;
      }
      box(x,b+.43,z,.36,.86,8.56,wall);
      windowWall(x,z,8.56,b+.86,b+2.28,true,alu);
      if(b<1)box(x,2.76,z,.36,.48,8.56,wall);
     }
    }
    for(const t of sides)for(const [lo,hi] of [[.24,3],[3.28,5.56]])box(x,(lo+hi)/2,t*(d/2-4.79),.36,hi-lo,4.58,wall);
    const end=s*(d/2-2.61);
    windowWall(c,end,11.65,.24,3,false,alu);
    windowWall(c,end,11.65,3.28,5.56,false,alu);
    for(const face of sides){
     const head=a=>6.46-.88*a/5.825;
     for(let i=0;i<7;i++){
      const l=i*5.825/7,r=(i+1)*5.825/7;
      infill(c+face*l,c+face*(l+.067),5.56,head(l),head(l+.067),end,.16,alu);
      infill(c+face*(l+.067),c+face*r,5.56,head(l+.067),head(r),end,.055,glass);
     }
    }
    const x1=c+s*.94,x2=c+s*(.94+run);
    // The ventilation spine at the ridge has its own uprights. The
    // shallow internal roof stops either side of the inspection walkway.
    const a=x1+s*.08,b=x-s*.195;
    pitched(a,b,6.58,5.91,0,.24,d-5,alu);
    for(const z of ridgeStations)pitched(a,b,6.395,5.725,z,.13,.137,seal);
    const start=f.units.length;
    const seat=plane(Math.min(x1,x2),Math.max(x1,x2),8.2,8.2,0,3,49,d,'Roof array');
    for(const u of f.units.slice(start)){
     const {p,route}=bearing(u),a=nearest([x1,x],p.x);
     const z=nearest(a===x1?ridgeStations:[...piers,-d/2+.45,d/2-.45],p.z);
     route.push([v(a,seat(a)+.095,p.z),'Purlin end'],[v(a,7.51,p.z),'Longitudinal girder'],[v(a,7.51,z),'Canopy post']);
     if(a===x&&Math.abs(z)<51)route.push([v(a,5.67,z),'Wall plate'],[v(a,5.34,z),'Rammed earth pier']);
     else if(a===x1)route.push([v(a,6.54,z),'Ridge upright'],[v(a,3.14,z),'Corridor column']);
     path(u,...route,[v(a,0,z),'Ground'],[v(a,-.12,z),a===x&&Math.abs(z)<51?'Strip footing':'Pad footing']);
    }
    // A longitudinal bearing strip picks up the canopy legs over the wall.
    box(x,5.67,0,.39,.22,d-5,alu);
    girder(x1,7.675,0,d+.22,.33);
    girder(x,7.675,0,d+.22,.33);
    for(const z of piers)post(x,z,5.78,7.345,.145,true);
    for(const z of ridgeStations){
     post(x1,z,0,7.345,.146,true,.24);
     // The inspection spine stays clear of both the flue and the walkway.
     for(const t of sides)brace(v(x1,6.78,z+t*.073),v(x1,7.345,z+t*1.16),.061,alu,v(0,0,1));
    }
    for(const z of piers){
     box(c+s*3.4265,2.83,z,4.827,.34,.18,steel);
     for(const t of sides)brace(v(x,6.53,z+t*.0725),v(x,7.345,z+t*1.52),.069,alu,v(0,0,1));
    }
    for(const t of sides)post(x,t*(d/2-.45),0,7.345,.15,true);
   }
   box(c,6.69,0,1.73,.1,d,alu);
   for(const z of range(-52,52,13)){
    box(c,6.6,z,1.734,.08,.1,alu);
    f.solid(tube,alu,v(c,7.06,z),v(.76,.64,.76));
   }
  }
  // The garden and cross galleries align with the upper ward level.
  box(0,1.54,-9,23.6,3.08,76,0x98795b);
  box(0,3.18,0,23.6,.2,58,0x8d9b57);
  level(0,-38,23.6,18,3.08,6.08,brick);
  box(0,6.23,-38,23.6,.3,18,stone);
  for(const x of [-6,0,6])box(x,4.68,-39,.17,2.8,15.7,white);
  for(const z of [-22,20]){
   box(0,3.325,z,23.6,.09,3.6,stone);
   box(0,6.18,z,23.6,.18,3.6,white);
   for(const x of [-8,-4,0,4,8])for(const s of sides)post(x,z+1.5*s,3.37,6.09,.085,true);
  }
  return;
 }
 if(id===37){
  // Stanford operations pavilion, open stairs and rear tank yard.
  const roof=10.6,w=28*2.4;
  const top=rack(0,roof,0,56,10,1.2,1.91,-.145);
  const xs=range(-31.2,31.2,8);
  const rows=[-7.55,1.35,7.55];
  framing(xs,rows,0,19.34,()=>top,()=>0,.53,.22);
  for(const u of f.units)supported(u,xs,rows,()=>top,.53);
  const ends=[-33.4,...xs,33.4];
  for(const z of rows)for(let i=1;i<ends.length;i++){
   const a=ends[i-1]+(i===1?0:.01),b=ends[i]-(i===ends.length-1?0:.01);
   for(const h of [top-.49,top-.29])box((a+b)/2,h,z,b-a,.026,.17,bronze);
   box((a+b)/2,top-.39,z,b-a,.174,.019,bronze);
  }
  for(const x of xs){
   for(const z of [-7.55,7.55])for(const s of sides){
    const overRoof=z<0&&x>=-31.2&&x<=15.6;
    const h=overRoof?8.98:top-1.79;
    brace(v(x+s*.11,h,z),v(x+s*1.75,top-.503,z),.082,bronze,v(1,0,0));
   }
  }
  // Battens rest on the transverse caps between the full-depth girders.
  for(let k=0;k<28;k++){
   const x=(k-13.5)*2.4;
   for(let j=0;j<10;j++){
    const X=x+(j-4.5)*.203;
    if(Math.abs(X-nearest(xs,X))>=.0965)box(X,top-.212,0,.173,.13,18.94,wood);
   }
  }
  // The raised operations suite spans a recessed ground-floor plinth
  // and open passage. The independent trellis columns continue to grade.
  box(-7,4.14,-3.21,48,.32,10.92,stone);
  for(const z of [-7.55,1.35]){
   box(-7,3.79,z,48,.38,.2,bronze);
   for(const x of [-30.4,16.6])post(x,z,0,3.6,.189,true);
  }
  for(const x of xs.slice(0,7))for(const [a,b] of [[-8.67,-7.65],[-7.45,1.25],[1.45,2.25]])
   girder(x,3.98,(a+b)/2,b-a,.38,.155);
  for(const [x,b] of [[-15.72,16.56],[8.8,14.8]]){
   level(x,-3.81,b,9.72,0,3.6,bronze);
   box(x,1.9,-7.89,b-.38,3.4,.21,0xa26946);
   for(const t of [-.33,0,.33])box(x+t*b,1.9,-3.54,.123,3.4,7.47,wood);
   for(const X of range(x-b/2,x+b/2,Math.round(b/.23)))box(X,1.9,1.16,.095,3.4,.19,0x915935);
  }
  for(const z of [-8.78,2.36]){
   for(const x of [-9.25,11.15]){
    for(const h of [4.44,8.35])box(x,h,z,9.8,.09,.093,bronze);
    for(const X of range(x-4.85,x+4.85,48))box(X,6.395,z,.117,3.82,.083,0xb56b3c);
   }
  }
  for(const z of [-8.4,1.98])windowWall(-7,z,48,4.3,8.49,false,bronze);
  for(const x of [-30.9,16.9])windowWall(x,-3.21,10.22,4.3,8.49,true,bronze);
  box(-7,8.64,-3.21,48,.3,10.92,wood);
  for(const x of [-28,-17,-6,5,16])box(x,6.32,-3.21,.12,4.04,9.87,wood);
  for(const x of [-21,3]){
   const rise=4.3,run=7.8;
   for(let k=0;k<26;k++)box(x,(k+1)*rise/26-.06,2.25+run-(k+.5)*.3,3.42,.12,.3,stone);
   for(const s of sides){
    // The side stringer meets the edge of the treads and the vertical
    // landing face. Balusters stop at the two inclined bearing faces.
    const a=v(x+s*1.8035,0,10.05),b=v(x+s*1.8035,rise-.11,2.25);
    const vertical=v(0,0,1),normal=v(0,1,b.y/run);
    brace(a,b,.187,bronze,up,vertical);
    for(let k=0;k<=9;k++){
     const p=a.clone().lerp(b,.03+.96*k/9);
     brace(p.clone().add(v(0,.0935*normal.length(),0)),p.add(v(0,1.1-.025*normal.length(),0)),.05,bronze,normal,normal);
    }
    brace(a.add(v(0,1.1,0)),b.add(v(0,1.1,0)),.05,alu,vertical,vertical);
   }
  }
  level(0,-40,w,22,0,14,bronze);
  box(0,14.16,-40,w,.32,22,grey);
  for(const x of range(-32,32,8)){
   for(const z of [-50.3,-29.7])post(x,z,.2,13.34,.32);
   girder(x,14,-40,21.68,.66,.29);
  }
  for(const x of [-19,0,19]){
   f.solid(tube,0x4c5158,v(x,6.8,-19),v(17,13.6,17));
   f.solid(tube,x===19?0xc05f46:grey,v(x,13.7,-19),v(17,.2,17));
  }
  return;
 }
 if(id===38){
  // Surgical centre. The tree columns rise directly from the court.
  // Shorter side forks bear over the outward-falling ward roofs. Both meet the
  // same longitudinal rails that carry the alternating clear and PV strips.
  const d=25*1.91,stations=range(-22.92,22.92,6);
  const roof=x=>3.98-.147*(Math.abs(x)-4.1),rafter=x=>roof(x)-.195;
  const forkBase=3.61,cap=4.28,plateT=.025;
  const branches=stations.flatMap(z=>sides.map(t=>({base:z,tip:z+t*2.4}))).filter(b=>Math.abs(b.tip)<d/2);
  for(const s of sides){
   const x=s*7.38;
   box(x,.09,0,6.26,.18,d-1.6,stone);
   for(const t of sides){
    const edge=x+t*3.01;
    // Each curtain-wall bay terminates at the side of a structural post.
    function between(lo,hi,build,half=.0725){
     let a=lo;
     for(const z of stations){
      if(z+half<=a||z-half>=hi)continue;
      if(z-half>a)build((a+z-half)/2,z-half-a);
      a=z+half;
     }
     if(hi>a)build((hi+a)/2,hi-a);
    }
    const pane=(z,d,b,h,c)=>d>.15?windowWall(edge,z,d,b,h,true,c):box(edge,(b+h)/2,z,.16,h-b,d,c);
    between(-d/2+.8,d/2-.8,(z,w)=>{
     box(edge,.73,z,.24,.9,w,brick);
     if(t===s){
      pane(z,w,1.18,2.61,steel);
      box(edge,2.635,z,.24,.05,w,stone);
     }else{
      pane(z,w,2.8,3.55,green);
      box(edge,3.56,z,.24,.02,w,stone);
     }
    });
    between(-d/2+.8,d/2-.8,(z,w)=>box(edge,.23,z,.24,.1,w,brick),.1775);
    if(t!==s)for(const z of range(-20,20,8)){
     between(z-2.5,z+.5,(Z,w)=>box(edge,1.99,Z,.24,1.62,w,brick));
     between(z+.5,z+2.5,(Z,w)=>pane(Z,w,1.18,2.8,steel));
    }
    const end=t*(d/2-.93);
    infill(s*4.49,s*10.27,2.702,rafter(4.49)-.109,rafter(10.27)-.109,end,.25,brick);
    box(x,.23,end,5.665,.1,.26,brick);
    if(t<0)box(x,1.49,end,5.78,2.42,.26,brick);
    else{
     box(x,.49,end,5.78,.42,.26,brick);
     for(let row=0;row<13;row++)for(let k=0;k<16;k++)
      box(x+(k-7.5+(row%2-.5)*.5)*.35,.777+row*.154,t*(d/2-.93),.236,.154,.241,brick);
    }
   }
   // The registration rooms and the two theatre bays have different spans.
   const rooms=s>0?[-19,-13.6,-8.1,-4.1,1.6,9.6,13.8,18.7]:[-20.1,-16.5,-12.1,-4.2,6.4,11.7,17.7];
   for(const z of rooms){
    infill(s*5.59,s*10.27,.18,roof(5.59)-.09,roof(10.27)-.09,z,.16,brick);
    box(x-s*2.34,2.93,z,1.1,.78,.16,wood);
   }
   span(s*4.1,roof(4.1),s*10.63,roof(10.63),0,.17,d-1.3,grey);
   box(s*3.15,2.86,s>0?5.5:11.2,2.2,.09,s>0?34.84:23.44,0x328360);
   for(const z of range(-10,22,8))if(s>0||z>0)post(s*2.16,z,0,2.815,.06,true,.18);
   const x1=s*.06,x2=s*10.76;
   const y=x=>5.12+.164*Math.abs(x);
   const left=Math.min(x1,x2),right=Math.max(x1,x2);
   const start=f.units.length;
   const seat=plane(left,right,y(left),y(right),0,10,25,d,'Solar trellis',i=>s<0?i%2===0:i%2===1);
   const lines=[s*.19,s*3.34,s*6.7,s*10.36];
   for(const x of lines)girder(x,seat(x),0,d+.18,.202,.116,s*.164);
   for(const u of f.units.slice(start)){
    const {p,route}=bearing(u),X=nearest(lines,p.x),outer=Math.abs(X)>5;
    const z=X===s*3.34?nearest(branches.map(b=>b.tip),p.z):nearest(stations,p.z);
    const trunk=X===s*3.34?branches.find(b=>b.tip===z).base:z;
    const column=outer?s*10.39:0,h=seat(X);
    route.push([v(X,h+.095/u.normal.y,p.z),'Trellis rail'],[v(X,h-.101,p.z),'Longitudinal girder'],
     [v(X,h-.101,z),'Branch seat'],[v(X,h-.202,z),'Steel fork']);
    if(X===s*3.34)route.push([v(X,h-.202-plateT,z),'Fork plate']);
    if(outer)route.push([v(s*8.22+Math.sign(X-s*8.22)*.064,4.05,z),'Fork plate'],[v(s*8.22,4.05,z),'Roof stanchion'],[v(s*8.22,rafter(8.22),z),'Raking beam'],
     [v(column,rafter(column),z),'Perimeter column']);
    else{
     if(X===s*.19)route.push([v(s*.076,cap,z),'Head plate']);
     route.push([v(0,X===s*.19?cap:forkBase,trunk),'Court column']);
    }
    path(u,...route,[v(column,0,trunk),'Base plate'],[v(column,-.12,trunk),'Footing']);
   }
   for(const z of stations){
    const fork=v(0,forkBase,z),side=v(s*8.22,4.05,z);
    for(const t of sides){
     if(Math.abs(z+t*2.4)>d/2)continue;
     const tip=v(s*3.34,seat(s*3.34)-.202-plateT,z+t*2.4);
     box(tip.x,tip.y+plateT/2,tip.z-t*.16,.32,plateT,.62,green);
     // Lower and upper diagonals have individual seats on the same flange.
     brace(fork.clone().lerp(tip,.11/3.34),tip,.076,green,v(1,0,0));
     brace(v(s*.11,4.12,z+t*.08),tip.clone().add(v(0,0,-t*.32)),.043,green,v(1,0,0));
    }
    const toe=v(s*.19,seat(s*.19)-.202,z);
    brace(v(s*.076,cap,z),toe,.078,green);
    for(const a of [6.7,10.36]){
     const tip=v(s*a,seat(s*a)-.202,z);
     brace(v(s*8.22+Math.sign(tip.x-side.x)*.064,4.05,z),tip,.068,green);
    }
    pitched(s*4.2,s*10.56,rafter(4.2),rafter(10.56),z,.218,.21,green);
    for(const edge of [4.37,10.39]){
     const h=rafter(edge)-.129;
     post(s*edge,z,0,h,.145,false,.18);
     infill(s*edge-.1275,s*edge+.1275,h,rafter(s*edge-.1275)-.109,rafter(s*edge+.1275)-.109,z,.21,green);
    }
    const base=roof(8.22)+.085*Math.hypot(1,.147),plate=base+.026;
    const taper=s*.147*.1625;
    infill(s*8.22-.1625,s*8.22+.1625,base+taper,plate,plate,z,.325,green,base-taper);
    post(s*8.22,z,plate,4.05,.115,true);
    for(const t of sides)brace(v(s*8.22,3.94,z+t*.0575),v(s*8.22,base,z+t*.37),.047,green,v(0,0,1),v(s*.147,1,0));
    if(s>0){
     post(0,z,0,cap,.147,true,z< -22?0:.18);
     for(const h of [forkBase+.012,4.12])box(0,h,z,.22,.125,.27,green);
    }
   }
  }
  box(0,.09,-17,8.5,.18,10,stone);
  box(0,.09,5.6,8.5,.18,35.2,0xb88562);
  // The surgery block closes the rear courtyard. A short angled wall
  // defines the entrance to the central registration suite.
  box(0,1.75,-17,8.5,3.14,.15,brick);
  for(const x of [-2.6,.3,2.5])box(x,1.75,-19.4975,.14,3.14,4.815,brick);
  const skew=new T.Quaternion().setFromAxisAngle(v(0,1,0),-.18);
  f.solid(new T.BoxGeometry(),brick,v(-.88,1.75,-5.75),v(.21,3.14,10.45),skew);
  box(-3.056,1.75,-.62,2.238,3.14,.19,brick);
  box(-2.32,3.41,-6.3,3.86,.18,11.4,grey);
  box(0,3.41,-17,8.5,.18,10,grey);
  windowWall(0,-12,8.5,.18,3.32);
  for(let j=0;j<21;j++)for(let i=0;i<24;i++)
   box((i-11.5+(j%2-.5)*.5)*.344,.18+(j+.5)*3.14/21,-22,.235,3.14/21,.19,brick);
 }
}
