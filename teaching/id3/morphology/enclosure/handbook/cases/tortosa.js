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
  F(outer,(a,b,k)=>{if(k<4)Q(a,b,0,base+H-.32,C,.20,'Perimeter support')});
 }else{
  F(outer,(a,b,j,len)=>{
   if(j===3)G(a,b,0,base,len/1.55,V,S,'Entrance glass',[2.28]);
   else Q(a,b,0,base,c,.21,'Concrete plinth');
  });
  P('Lower terrace',upper,ys[3]+.07,.07,D,[pent]);P('Roof',pent,ys[4]+.07,.07,D);
 }
 for(let j=0;j<3;j++){
  const r=rings[j+2],y=ys[j+1],Y=y+H;
  F(r,(a,b,k,len)=>{
   if(a[1]===0&&b[1]===0)return;
   if(!v)return;
   const n=Math.ceil(len/1.06);
   pairs(div(0,1,n),(l,h,u)=>{
    const p=I(a,b,l),q=I(a,b,h);
    if(k<5&&(u/n>.21&&u/n<.44||u/n>.68&&u/n<.85))face(p,q,y,Y,1,.32,.22,c);
    else Q(p,q,y,Y,m,.15,'Concrete panel');
   });
  });
  const pt=(x,z=0)=>[end-firstSouth-x,z];
  for(let k=j===2?6:0;k<17;k++){
   const u=k*pitch,s=u+(j?j===1?1.99:0:0),a=u+(j===1?0:.99),open=k<5||k>14;
   if(!v){
    if(!open)Q(pt(s,-.44),pt(s+.99,-.44),y,Y-.32,C,.21,'Concrete pier');
   }else{
    if(open)G(pt(s,-.4),pt(s+.99,-.4),y,Y,1);
    else Q(pt(s,-.12),pt(s+.99,-.12),y,Y,m,.12,'Fluted panel');
    for(let l of div(s+.04,s+.95,7))U(pt(l,open?-.13:-.03),y,Y,m,.055,open?.49:.085,'Vertical fin');
    const b=a+.995;
    face(pt(j===1?b:a,-.4),pt(j===1?a+1.99:b,-.4),y,Y,1,.32,.22,c);
    Q(pt(b,-.4),pt(j===1?a:a+1.99,0),y,Y,c,.08,'Splayed reveal');
   }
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
