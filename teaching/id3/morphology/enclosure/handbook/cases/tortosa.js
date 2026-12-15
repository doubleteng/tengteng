import {southBay} from '../zones/tortosa.js';
import {assembly} from '../assembly.js';
const H=3.48, base=3.65, pitch=2.98, scale=pitch/49.16, firstSouth=(1033-1010)*scale;
const boundary=[[139,96],[567,177],[745,210],[1033,332],[1033,451],[126,451],[148,323],[120,324]];
const plan=(p)=>[(p[0]-126)*scale,(p[1]-451)*scale];
const outer=boundary.map(plan);
const upper=[[139,96],[256,119],[256,177],[567,177],[745,210],[1033,332],[1033,451],[126,451],[148,323],[120,324]].map(plan);
const stepX=1010-6*49.16,stepZ=177+(stepX-567)*33/178;
const pent=[[139,96],[256,119],[256,177],[567,177],[stepX,stepZ],[stepX,451],[126,451],[148,323],[120,324]].map(plan);
const floorWells=[
 [[206,131],[226,131],[226,184],[206,184]],
 [[193,249],[218,249],[218,269],[193,269]],
 [[727,302],[752,302],[752,322],[727,322]],
 [[798,269],[852,293],[865,303],[860,312],[807,294],[807,328],[798,328]]
];
function buildFromPlans({v,g,C,S,V,D,R,A,I,d,F,div,pairs,P,B,H:beam,J,E,U,Q,wall,G,face}){
 const pt=(x,z=0)=>[outer[4][0]-firstSouth-x,z];
 const rings=[outer,outer,upper,upper,pent],ys=[0,base,base+H,base+2*H,base+3*H],wells=floorWells.map(r=>r.map(plan)),end=outer[4][0],m='#bc9077',c='#c49d83';
 const extra=[[[144,110],[203,119],[203,217],[131,217]],[[891,287],[910,245],[940,260],[929,287]]].map(r=>r.map(plan));
 if(!v){
  P('Basement floor',outer,-3.3,.32);wall(outer,-3.30,0,C,.27,'Basement wall');
  rings.forEach((r,i)=>{
   const cuts=i===4?[]:i===1?[...wells,...extra]:i?wells:wells.slice(0,3);
   P('Concrete floor',r,ys[i],.32,C,cuts);
  });
  for(let [a,b] of [[[139,96],[120,242]],[[256,119],[256,177]],[[203,106],[203,216]],[[157,254],[157,338]],[[713,236],[713,340]],[[757,247],[757,338]],[[724,299],[753,299]]])Q(plan(a),plan(b),-3.3,ys[Math.max(a[0],b[0])>stepX?3:4],C,.21);
  for(let [a,b] of [[[202,237],[202,323]],[[289,237],[289,449]],[[353,237],[353,449]],[[412,237],[412,412]],[[534,237],[534,408]],[[628,237],[628,406]],[[656,237],[656,407]],[[685,261],[685,405]],[[282,238],[653,238]],[[731,340],[928,340]]])Q(plan(a),plan(b),0,base-.32,C,.19,'Ground bearing wall');
  // Carry the cores and the two rows of internal bearing points to the basement.
  for(const [i,w] of wells.slice(0,3).entries())F(w,(a,b,k)=>{
   if(k!==1)Q(a,b,-3.3,ys[i===2?3:4]-.32,C,.22,'Lift and stair wall');
  });
  F(outer,(a,b,k)=>{if(k!==3)Q(a,b,0,base-.32,C,.21,'Perimeter support',-.28)});
  const lines=[[[201,236],[202,407]],[[258,236],[258,421]],[[365,235],[365,424]],[[470,243],[470,425]],[[572,246],[572,424]],[[674,245],[674,425]],[[733,302],[733,425]],[[803,357],[803,425]],[[904,350],[904,425]]];
  for(const [a,b] of lines){
   for(const q of [a,b]){
    const p=plan(q),last=q[0]<stepX?4:3;
    U(p,-3.3,ys[last]-.32,C,.30,.30,'Concrete column');
   }
  }
  for(let j=0;j<4;j++){
   const r=rings[j+1],y=ys[j],Y=ys[j+1];
   const stop=j===3?stepX:1010;
   // Run through each bearing point, including the two offsets near the stairs.
   const span=(a,b)=>beam('Internal concrete beam',plan(a),plan(b),Y-.49,C,.36,.34);
   const axes=lines.filter(([a])=>a[0]<=stop);
   for(let side=0;side<2;side++){
    const row=axes.map(ab=>ab[side]);
    for(let i=1;i<row.length;i++)span(row[i-1],row[i]);
    if(stop-row.at(-1)[0]>1)span(row.at(-1),[stop,row.at(-1)[1]]);
   }
   for(const [a,b] of axes)span(a,b);
   F(r,(a,b,i,len)=>{
    if(!a[1]&&!b[1])return;
    Q(a,b,Y-.66,Y-.32,C,.34,'Perimeter lintel',-.52);
    if(!j)return;
    const count=Math.ceil(len/5.8);
    for(let t of div(0,1,count).slice(0,-1)){
     // The atrium cuts the floor at the north-east return. Keep the
     // pier on the solid lip of the opening at both upper levels.
     const u=Math.min(.97,t+.03+((i===4&&j<3&&t>.49&&t<.51)?1.03/len:0));
     Q(I(a,b,u),I(a,b,Math.min(1,u+.38/len)),y,Y-.66,C,.25,'Perimeter pier',-.46);
    }
   });
   for(const cut of (j===3?[]:wells))E('Opening beam',cut,Y-.46,C,.25,.28);
   for(const [,b] of axes)beam('Spandrel return',plan(b),plan([b[0],445]),Y-.53,C,.35,.42);
   Q(pt(j===3?6*pitch:-firstSouth,-.67),pt(end-firstSouth,-.67),Y-.64,Y-.32,C,.34,'South transfer lintel');
  }
  for(const q of [[201,236],[258,236],[365,235],[470,243],[572,246],[674,245],[733,302],[803,357],[904,350]]){
   const l=plan(q);Q(l,plan([q[0],425]),-3.3,-.32,C,.20,'Basement bearing wall');
  }
 }else{
  F(outer,(a,b,j,len)=>{
   if(j===3)G(a,b,0,base,len/1.55,V,S,'Entrance glass',[2.28]);
   else Q(a,b,0,base,c,.075,'Concrete plinth',-.075);
  });
  P('Lower terrace',upper,ys[3]+.07,.07,D,[pent]);P('Roof',pent,ys[4]+.07,.07,D);
 }
 for(let j=0;j<3;j++){
  const r=rings[j+2],y=ys[j+1],Y=y+H;
  F(r,(a,b,k,len)=>{
   if(a[1]===0&&b[1]===0)return;
   if(!v)return;
   const n=Math.ceil(len/1.01);
   pairs(div(0,1,n),(l,h,u)=>{
    const p=I(a,b,l),q=I(a,b,h);
    if(k<6&&len>3.2){
     G(p,q,y+.019,Y-.679,1,V,S,'Inner glazing',[],-.15,.038,.07);
     Q(p,q,Y-.66,Y,c,.06,'Spandrel panel',.016);
     for(const t of div(.06,.94,8)){
      const x=I(p,q,t),xx=I(p,q,t+.036);
      Q(x,xx,y,Y,m,.14,'GRC screen fin',.09);
     }
     for(const h of [y+.07,Y-.47])Q(p,q,h,h+.06,D,.255,'Screen support rail',-.16);
    }else Q(p,q,y,Y,m,.15,'Concrete panel',-.18);
   });
  });
  for(let k=j===2?6:0;k<17;k++){
   const u=k*pitch,flip=j===1,s=u+(flip?1.99:0);
   if(!v){
    Q(pt(s,-.455),pt(s+.99,-.455),y,Y-.32,C,.24,'Concrete pier');
    continue;
   }
   if(j>0&&k>=6&&k<9)continue;
   // Use the identical fluted shell, recess, frame, glass and mounting pieces.
   southBay({part(layer,id,name,spec,emit){
    if(layer==='primary')return;
    const sink=Object.create(g);
    sink.mesh=(n,vs,faces,color)=>g.mesh(n,vs.map(([x,b,z])=>[end-firstSouth-(u+x),b+y,z]),faces,color);
    emit(sink);
   }},0,0,flip,'Module');
  }
  if(v){Q(outer[5],pt(17*pitch),y,Y,c,.17,'West return');if(j<2)Q(outer[4],pt(0),y,Y,c,.17,'East return');}
 }
}

const record={
 "title": "Tortosa Law Courts",
 "architect": "Camps Felip Arquitecturia",
 "system": "Cast-in-place concrete and prefabricated GRC",
 "sources": [
  {
   "label": "Architect · upper-floor plan",
   "url": "https://drive.google.com/open?id=1BdJIuen-I5g7Uwc_enSnqyIR9fd_FfQi"
  },
  {
   "label": "Architect · north elevation",
   "url": "https://drive.google.com/open?id=1LW4EwNPDXOTQhFtYwTGVyB5fkA3gp95S"
  },
  {
   "label": "Project · south facade photograph",
   "url": "https://drive.google.com/open?id=1zls91j2EBy34_eCZDkubkwwWQHwEippq"
  },
  {
   "label": "Architect · GRC elevations, horizontal sections and dimensions",
   "url": "https://drive.google.com/open?id=1YNY1wfvmG7iZQ4yBqi0iyvZ7plyVt-wX"
  },
  {
   "label": "Architect · constructed facade section and material key",
   "url": "https://drive.google.com/open?id=1B6Tb3eTxgTK6kf5pWJwzIeTZfUatHzO1"
  },
  {
   "label": "Camps and Felip · project and material",
   "url": "https://doi.org/10.5821/palimpsesto.19.8533"
  },
  {
   "label": "Architects’ construction monograph · floor plans, sections and wall specification",
   "url": "https://www.elmaterialdeloconstruido.com/sites/elmaterialdeloconstruido.com/files/libros-download/2024-08/06-%20Olga%20Felip-Josep%20Camps.pdf#page=48"
  },
  {
   "label": "Arquitecturia · structural designer Manuel Arguijo y Asociados",
   "url": "https://lacasadelaarquitectura.es/en/resource/edificio-judicial-de-tortosa/b9d0fb69-2e48-4a9d-ae56-7bad5845d79f"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
