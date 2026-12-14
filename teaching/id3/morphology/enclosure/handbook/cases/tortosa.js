import {piercedSlab} from './facade-solid-helpers.js';
import polygons from '../vendor/polygon-clipping.js';
import {planPrism} from '../structural-plates.js';
const grc='#b98e75', smooth='#c3a491', concrete='#a8aaa2', glass='#8daab1', shadow='#555f61';
// The repeated south-bay pitch is 49.16 pixels on the plan; the panel sheet gives 0.99 + 1.99 m.
const H=3.48, base=3.65, pitch=2.98, scale=pitch/49.16, firstSouth=(1033-1010)*scale;
const boundary=[[139,96],[567,177],[745,210],[1033,332],[1033,451],[126,451],[148,323],[120,324]];
const plan=(p)=>[(p[0]-126)*scale,(p[1]-451)*scale];
const outer=boundary.map(plan);
const upper=[[139,96],[256,119],[256,177],[567,177],[745,210],[1033,332],[1033,451],[126,451],[148,323],[120,324]].map(plan);
// North elevation: the last third terminates one floor lower. The
// setback station is registered to the nearest south panel boundary.
const stepX=1010-6*49.16,stepZ=177+(stepX-567)*33/178;
const pent=[[139,96],[256,119],[256,177],[567,177],[stepX,stepZ],[stepX,451],[126,451],[148,323],[120,324]].map(plan);
const face=(p,q)=>{
 const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz),u=dx/len,v=dz/len;
 return {len,point:(x,y,d)=>[p[0]+u*x+v*d,y,p[1]+v*x-u*d]};
};
function part(g,s,name,x0,x1,y0,y1,d0,d1,col){
 if(x1<=x0||y1<=y0)return;
 const p=s.point;
 const f=[p(x0,y0,d0),p(x1,y0,d0),p(x1,y1,d0),p(x0,y1,d0)];
 const a=p(0,0,d1-d0),b=p(0,0,0);
 g.plate(name,f,a.map((v,i)=>v-b[i]),col);
}
function slab(g,points,y,name){g.plate(name,points.map(([x,z])=>[x,y,z]),[0,-.32,0],concrete)}
// Cut the circulation wells out of the irregular plate using non-overlapping trapezoids.
function openSlab(g,outline,y,voids,name){
 const shape=polygons.difference([outline],...voids.map(v=>[v.map(plan)]));
 const pockets=[];
 if(y>=base){
  const corner=(1033-126)*scale-firstSouth-9*pitch;
  const module=pitch/3;
  for(let row=0;row<3;row++)for(let col=0;col<9;col++){
   const x=corner+col*module+.07,z=-1.32-(row+1)*module;
   pockets.push([[[x,z],[x+module-.14,z],[x+module-.14,z+module-.14],[x,z+module-.14]]]);
  }
 }
 if(!pockets.length){for(const poly of shape)g.mesh(name,...planPrism(poly,[y-.32,y]),concrete);return;}
 for(const poly of shape)g.mesh(name+' · continuous topping',...planPrism(poly,[y-.075,y]),concrete);
 for(const poly of polygons.difference(shape,...pockets)){
  piercedSlab(g,name+' · waffle at south study bay, layout indicative',poly.map(r=>r.slice(0,-1)),y-.32,.245,concrete);
 }
}
const floorWells=[
 [[206,131],[226,131],[226,184],[206,184]],
 [[193,249],[218,249],[218,269],[193,269]],
 [[727,302],[752,302],[752,322],[727,322]],
 [[798,269],[852,293],[865,303],[860,312],[807,294],[807,328],[798,328]]
];
// The circulation cuts follow the architectural plan. The small rectangle is the lift well.
function shellFrame(g){
 const below=-3.30;
 slab(g,outer,below,'Basement floor · section-proportional datum');
 openSlab(g,outer,0,floorWells.slice(0,3),'Ground-floor plate over basement');
 openSlab(g,outer,base,[...floorWells,[[144,110],[203,119],[203,217],[131,217]],[[891,287],[910,245],[940,260],[929,287]]],'Concrete floor over open ground storey');
 openSlab(g,upper,base+H,floorWells,'Setback upper floor with open circulation wells');
 openSlab(g,upper,base+2*H,floorWells,'Upper floor with circulation openings');
 slab(g,pent,base+3*H,'Roof over stepped courthouse');
 for(let i=0;i<outer.length;i++){
   const e=face(outer[i],outer[(i+1)%outer.length]);
   part(g,e,'Basement concrete perimeter · section envelope',0,e.len,below,0,-.30,-.05,concrete);
 }
 for(const [a,b] of [[[139,96],[120,242]],[[256,119],[256,177]],[[203,106],[203,216]],[[157,254],[157,338]],[[713,236],[713,340]],[[757,247],[757,338]],[[724,299],[753,299]]]){
   const edge=face(plan(a),plan(b));part(g,edge,'Concrete circulation wall · plan trace',0,edge.len,below,base+(Math.max(a[0],b[0])>stepX?2:3)*H,-.10,.10,concrete);
 }
 // Ground plan. Wall lengths follow the service spine and courtroom
 // partitions. Their structural role is inferred from line weights.
 for(const [a,b] of [[[202,237],[202,323]],[[289,237],[289,449]],[[353,237],[353,449]],[[412,237],[412,412]],[[534,237],[534,408]],[[628,237],[628,406]],[[656,237],[656,407]],[[685,261],[685,405]],[[282,238],[653,238]],[[731,340],[928,340]]]){
   const line=face(plan(a),plan(b));
   part(g,line,'Ground wall below first floor · plan trace',0,line.len,0,base-.32,-.09,.09,concrete);
 }
 // Primary inner skin is drawn interrupted by the window bays.
 for(let i=0;i<outer.length;i++){
  const s=face(outer[i],outer[(i+1)%outer.length]);
  if(i===4){
   for(let j=5;j<=14;j++){
    const x=firstSouth+j*pitch;
    for(let l=0;l<3;l++){
      if(l===2&&j<6)continue;
      const u=l%2 ? x+1.99 : x;
      part(g,s,'Concrete pier behind south GRC panel',u,u+.99,base+l*H,base+(l+1)*H,-.545,-.335,concrete);
    }
   }
  }else if(i<4){part(g,s,'Interior concrete skin at perimeter · envelope extent',0,s.len,0,base+H,-.3,-.10,concrete)}
 }
}
function corrugated(g,s,x,y,w,h,d,c,count){
 const v=[],f=[];const seg=count*8, p=s.point;
 for(let j=0;j<=seg;j++){
   const u=j/seg;
   const profile=.045*(1-Math.cos(u*count*2*Math.PI));
   v.push(p(x+u*w,y,d+profile),p(x+u*w,y+h,d+profile),p(x+u*w,y,d-.05),p(x+u*w,y+h,d-.05));
   if(j===seg)break;
   const a=j*4;
   f.push([a,a+4,a+5],[a,a+5,a+1],[a+2,a+3,a+7],[a+2,a+7,a+6],[a,a+2,a+6],[a,a+6,a+4],[a+1,a+5,a+7],[a+1,a+7,a+3]);
 }
 const e=seg*4; f.push([0,1,3],[0,3,2],[e,e+2,e+3],[e,e+3,e+1]);g.mesh('Fluted GRC panel',v,f,c);
}
function fins(g,s,x,y,w,h,d,c){
 for(let i=0;i<5;i++){
   const t=x+.035+i*(w-.07)/4, rad=w*.045;
   const points=[[t-rad,0],[t-rad*.70,-.105],[t,-.19],[t+rad*.7,-.105],[t+rad,0],[t+.55*rad,.04],[t-.55*rad,.04]].map(([u,v])=>s.point(u,y,d+v));
   g.plate('Tapered GRC screen fin',points,[0,h,0],c);
 }
}
function recess(g,s,x,y,w,h,c,flip=false){
 const p=s.point, mid=x+w*.51;
 const shape=flip?[[x,.0],[mid,-.40],[x+w,-.40],[x+w,-.45],[mid,-.45],[x,-.05]]:[[x,-.40],[mid,-.40],[x+w,.0],[x+w,-.05],[mid,-.45],[x,-.45]];
 const subset=flip?[shape[0],shape[1],shape[4],shape[5]]:[shape[1],shape[2],shape[3],shape[4]];
 g.plate('Smooth GRC splayed reveal',subset.map(([u,d])=>p(u,y,d)),[0,h,0],c);
 const x0=flip?mid:x,x1=flip?x+w:mid;
 part(g,s,'Recessed laminated insulating window',x0,x1,y+.32,y+h-.22,-.405,-.37,glass);
 part(g,s,'Window sill closure',x0,x1,y,y+.32,-.405,-.33,smooth);
 part(g,s,'Window head closure',x0,x1,y+h-.22,y+h,-.405,-.33,smooth);
}
function buildingSkin(g,zones){
 const cols=zones?['#ae794b','#b79877','#428e99','#ceab9a']:[grc,smooth,grc,smooth];
 for(let i=0;i<outer.length;i++){
   const s=face(outer[i],outer[(i+1)%outer.length]);
   if(i!==3){part(g,s,'Cast-in-place street plinth',0,s.len,0,base-.02,-.29,0,cols[3])}
   else{part(g,s,'Plinth cheek at east entrance',0,s.len*.32,0,base-.02,-.29,0,cols[3]);part(g,s,'Recessed east entrance glass',s.len*.32,s.len,0,base-.02,-.63,-.58,glass)}
   if(i===4){
     for(let l=0;l<3;l++){
      const y=base+l*H;
      if(l<2)part(g,s,'East termination of south screen',0,firstSouth-.01,y,y+H-.018,-.12,.045,cols[0]);
      part(g,s,'West termination of south screen',firstSouth+17*pitch+.01,s.len,y,y+H-.018,-.12,.045,cols[0]);
      for(let j=l===2?6:0;j<17;j++){
       const x=firstSouth+j*pitch,lo=(l%2===0),sw=l%2?x+1.99:x;
       const openEnd=(j<5||j>14);
       if(openEnd){fins(g,s,sw,y,.99,H-.02,.04,cols[2]);part(g,s,'Glazing at open GRC screen',sw,sw+.99,y,y+H-.02,-.40,-.37,glass)}
       else corrugated(g,s,sw,y,.99,H-.02,.025,cols[0],8);
       if(lo)recess(g,s,x+.99,y,1.99-.012,H-.02,cols[1]);
       else recess(g,s,x,y,1.99-.012,H-.02,cols[1],true);
      }
     }
   }else{
    const n=Math.max(1,Math.round(s.len/1.06)),w=s.len/n;
    for(let l=0;l<3;l++){
     if(i===0&&l>0||l===2&&i>=1&&i<=3)continue;
     for(let j=0;j<n;j++){
       let y=base+l*H,open=(i<4&&((j>n*.21&&j<n*.44)||(j>n*.68&&j<n*.85)));
       if(open){fins(g,s,j*w+.004,y,w-.008,H-.018,.05,cols[2]);part(g,s,'Glazing behind GRC screening',j*w,(j+1)*w,y,y+H,-.28,-.25,glass)}
       else part(g,s,'Fluted GRC field · unit bounds',j*w+.008,(j+1)*w-.008,y,y+H-.018,-.08,.07,cols[0]);
     }
    }
   }
 }
 // Returned upper terraces read on the second-floor plan.
 for(const [a,b] of [[upper[0],upper[1]],[upper[1],upper[2]],[upper[2],upper[3]]]){
  const s=face(a,b);for(let l=1;l<=2;l++)part(g,s,'Setback upper screen field',0,s.len,base+l*H,base+(l+1)*H,-.12,.04,cols[0]);
 }
 for(const [a,b] of [[pent[3],pent[4]],[pent[4],pent[5]]]){
  const e=face(a,b);
  part(g,e,'Return at upper terrace · opening pattern unresolved',0,e.len,base+2*H,base+3*H,-.12,.04,cols[0]);
 }
 slab(g,pent,base+3*H,'Roof datum behind GRC coping');
}
const close=face([0,0],[4,0]);
// Horizontal section traced from the dimensioned 0.60 × 1.22 m corner detail.
const cornerTrace=[[52,3],[46,2],[44,0],[34,0],[33,1],[33,5],[34,6],[36,5],[40,6],[42,8],[42,77],[40,79],[33,80],[33,84],[31,85],[30,92],[28,94],[9,94],[7,92],[6,85],[1,85],[1,96],[3,98],[4,104],[7,105],[9,102],[9,99],[12,96],[14,100],[14,103],[16,105],[18,105],[20,98],[22,96],[24,98],[25,104],[28,105],[30,102],[31,97],[33,96],[35,99],[36,104],[39,105],[42,96],[45,93],[53,91],[53,89],[51,87],[48,87],[44,85],[45,83],[50,82],[53,80],[52,77],[46,76],[44,74],[46,72],[53,70],[53,67],[44,64],[45,62],[50,61],[53,59],[52,56],[46,55],[44,53],[45,51],[53,49],[52,45],[44,43],[45,41],[53,38],[52,35],[47,34],[44,32],[45,30],[53,28],[53,25],[44,22],[46,19],[49,19],[53,17],[52,14],[47,13],[44,11],[45,9],[53,7],[53,4]];
function closeUp(g,v){
 if(v===3){
   corrugated(g,close,0,0,.99,H,0,grc,8);
   fins(g,close,1.00,0,1.12,H,.05,grc);
   recess(g,close,2.13,0,1.99,H,smooth);
   const corner=cornerTrace.map(([a,b])=>close.point(4.15+(a-1)*.60/52,0,(b-105)*1.22/105));
   g.plate('Cast L corner · 0.60 × 1.22 m legs',corner,[0,H,0],grc);
   return;
 }
 if(v===4){
   fins(g,close,0,0,1.12,H,.38,grc);
   const lay=[['Laminated outer lite · 5 + 5 mm',.010,-.12],['Laminated inner lite · 4 + 4 mm',.008,-.25]];
   for(const [name,t,d] of lay)part(g,close,name,.08,1.04,.12,H-.14,d,d+t,glass);
   for(const x of [.04,1.04])part(g,close,'Aluminium window jamb · FE.01',x,x+.04,.08,H-.10,-.42,-.35,shadow);
   for(const y of [.08,H-.15])part(g,close,'Aluminium head or sill · FE.01',.04,1.08,y,y+.05,-.42,-.35,shadow);
   return;
 }
 // C.03 is the documented roof-edge fixing, unlike the intermediate panel anchors.
 part(g,close,'Roof slab · 320 mm in-situ concrete',0,1.3,1.05,1.37,-1.6,-.21,concrete);
 part(g,close,'Concrete perimeter upstand',0,1.3,1.37,1.77,-.49,-.27,concrete);
 part(g,close,'Mortar bed to perimeter finish',0,1.3,1.75,1.79,-.49,-.21,'#ccbc9d');
 part(g,close,'GRC roof perimeter finish · C.03',0,1.3,1.77,1.83,-.55,.10,grc);
 part(g,close,'Sloped GRC face at perimeter return',0,1.3,1.47,1.82,.036,.10,grc);
 part(g,close,'Metal fixing zone at concrete upstand · C.03',.48,.82,1.70,1.75,-.31,-.10,'#717a78');
 corrugated(g,close,0,0,.99,1.40,0,grc,8);
}
export default {
 title:'Tortosa Law Courts',architect:'Camps Felip Arquitecturia',system:'Cast-in-place concrete and prefabricated GRC',
 sources:[
 {label:'Architect · upper-floor plan',url:'https://drive.google.com/open?id=1BdJIuen-I5g7Uwc_enSnqyIR9fd_FfQi'},
 {label:'Architect · north elevation',url:'https://drive.google.com/open?id=1LW4EwNPDXOTQhFtYwTGVyB5fkA3gp95S'},
 {label:'Project · south facade photograph',url:'https://drive.google.com/open?id=1zls91j2EBy34_eCZDkubkwwWQHwEippq'},
 {label:'Architect · GRC elevations, horizontal sections and dimensions',url:'https://drive.google.com/open?id=1YNY1wfvmG7iZQ4yBqi0iyvZ7plyVt-wX'},
 {label:'Architect · constructed facade section and material key',url:'https://drive.google.com/open?id=1B6Tb3eTxgTK6kf5pWJwzIeTZfUatHzO1'},
 {label:'Camps and Felip · project and material',url:'https://doi.org/10.5821/palimpsesto.19.8533'},
 {label:'Architects’ construction monograph · floor plans, sections and wall specification',url:'https://www.elmaterialdeloconstruido.com/sites/elmaterialdeloconstruido.com/files/libros-download/2024-08/06-%20Olga%20Felip-Josep%20Camps.pdf#page=48'},
 {label:'Arquitecturia · structural designer Manuel Arguijo y Asociados',url:'https://lacasadelaarquitectura.es/en/resource/edificio-judicial-de-tortosa/b9d0fb69-2e48-4a9d-ae56-7bad5845d79f'}],
 views:[
 {title:'Stepped courthouse structure',direction:[1.2,0.7,1.7],note:'The tapered plan and section locate the basement, northern setback, circulation openings and concrete inner walls. The 320 mm floor depth follows the waffle-slab key. Rib spacing, lower-storey wall thicknesses and the exact outline of the top setback remain unresolved.',source:0},
 {title:'Two concrete skins',direction:[0.82,0.58,1.4],note:'The street plinth carries three courses of upper facade. South-facing reveals alternate with fluted units. The sloping north street has an open screen. Panel runs away from the photographed bay are proportional.',source:2},
 {title:'Plinth, screen and window reveals',direction:[0.82,0.58,1.4],note:'Trace the smooth ground-storey wall around the entrance, the recessed windows on the long south side and the screened portions of the north elevation. Full as-built unit addresses are unavailable.',source:1},
 {title:'GRC unit family',direction:[0.9,0.45,-1.65],note:'The shop-type drawing dimensions a 0.99 m fluted panel, a 1.12 m five-fin screen a 1.99 m splayed window unit and a 0.60 × 1.22 m L corner. All four stand at the documented 3.48 m height. Joint clearance is illustrative.',source:3},
 {title:'GRC shade and insulated window',direction:[1.05,0.66,-1.45],note:'The slats form an exterior shading screen. The FE.01 window behind it has laminated 5+5 mm and 4+4 mm lites separated by a 12 mm cavity in an aluminium frame. Display separation is enlarged.',source:4},
 {title:'GRC coping to concrete upstand',direction:[1.4,0.7,-1.25],note:'Detail C.03 calls out a metal fixing into the roof-edge upstand. The model locates that fixing between coping and concrete, with the 320 mm slab below. The architects’ wall key identifies stainless-steel supports at the intermediate panels. Fixing dimensions and anchor schedules remain unresolved.',source:4}],
 build(g,v){if(v===0)return shellFrame(g);if(v<3)return buildingSkin(g,v===2);closeUp(g,v)}
};
