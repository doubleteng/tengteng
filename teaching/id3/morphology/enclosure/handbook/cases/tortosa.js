import {assembly} from '../assembly.js';
import {H,base,pitch,scale,firstSouth,end,offset,edge} from '../zones/tortosa.js';
// Common datum in the published floor-plan sheet (1397 px, cropped at x=115).
const pt=([x,z])=>[(x-23)*scale,(z-441)*scale];
const outline=[[39,21],[755,158],[1099,302],[1099,441],[23,441],[51,294],[16,197]];
const upper=[[39,21],[175,47],[175,119],[542,119],[755,158],...outline.slice(2)];
const step=1099-(firstSouth+6*pitch)/scale;
const pent=[...upper.slice(0,4),[step,119+(step-542)*39/213],[step,441],...outline.slice(4)];
const corners=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]].map(pt);
const wells=[corners(121,206,29,21),corners(730,262,35,22),corners(120,55,44,100),
 [[810,222],[899,262],[892,273],[819,241],[819,303],[810,303]].map(pt)];
const atria=[[[44,32],[111,45],[111,159],[30,159]],[[956,251],[989,264],[973,300],[934,300]]].map(r=>r.map(pt));
function buildFromPlans({g,v,C,S,V,D,R,I,F,div,pairs,P,H:beam,U,Q,wall,G}){
 const rings=[outline,outline,upper,upper,pent].map(r=>r.map(pt));
 const ys=[0,base,base+H,base+2*H,base+3*H],m='#bc9077',c='#c49d83';
 const south=(u,d=0)=>[end-firstSouth-u,d];
 const door=pt([315,441])[0],exit=pt([720,441])[0];
 if(!v){
  P('Basement floor',rings[0],-3.3,.32);
  wall(rings[0],-3.3,-.32,C,.27,'Basement wall');
  // Concrete edges stop behind the frames. The solid bands and column
  // heads are reserved when forming E.01 soffit pockets in solve.py.
  for(const [i,r] of rings.entries()){
   const slab=r.map(([x,z])=>[x,z===0&&i?edge:z]);
   const cuts=[wells.slice(0,2),[...wells,...atria],wells,wells.slice(0,3),[]][i];
   P('Concrete floor',slab,ys[i],.32,C,cuts);
  }
  // Vertical cores and returns, separate from office partitions.
  for(const [i,r] of wells.entries())if(i<3)F(r,(a,b,k)=>{
   if(k!==2)Q(a,b,-3.3,ys[i===1?3:4]-.32,C,.20,'Lift and stair wall');
  });
  for(const [a,b] of [[[111,45],[111,159]],[[175,48],[175,162]],[[670,186],[670,307]],[[810,221],[810,302]],[[810,302],[945,302]]])
   Q(pt(a),pt(b),-3.3,ys[a[0]>step?3:4]-.32,C,.22,'Core return');
  // Interior bearing axes inferred from aligned partitions and corridor edges.
  const stations=[[75,186],[178,186],[305,186],[424,186],[547,186],
   [79,388],[178,390],[305,406],[424,406],[547,406],[671,406],
   [718,332],[795,332],[861,332],[930,332],[1016,332],[1048,332],
   [230,140],[350,140],[467,140],[592,140],[704,170]];
  for(const q of stations){
   const top=q[0]<step?4:3;
   for(let i=-1;i<top;i++)U(pt(q),i<0?-3.3:ys[i],ys[i+1]-.32,C,.32,.32,i<0?'Basement column':'Concrete column');
  }
  // Entrance beam spans the street glazing. The two returns continue below grade.
  for(const x of [door-.15,exit+.15]){
   for(const [y,t,n] of [[-3.3,-.32,'Basement jamb'],[0,base-1.04,'Street jamb']])
    Q([x,-.48],[x,-2.59],y,t,C,.30,n);
  }
  beam('Entrance beam',[door-.30,-.75],[exit+.30,-.75],base-.68,C,.54,.72);
  for(const [a,b] of [[.25,door-.30],[exit+.30,end-.25]])
   Q([a,-.69],[b,-.69],0,base-.32,C,.28,'Ground bearing wall');
  F(rings[0],(a,b,k)=>{
   if(k!==2&&k!==3)Q(a,b,0,base-.32,C,.22,'Ground return',-.33);
  });
  for(let j=0;j<3;j++){
   const y=ys[j+1],Y=ys[j+2];
   // Perimeter supports remain on common axes across the north setback.
   for(const [x,z] of [[48,30],[36,176],[75,302],[36,425],[538,135],[631,151],[717,167],[803,191],[921,241],[1030,286],[1085,309],[1085,427]]){
    if(j===2&&x>=step)continue;
    U(pt([x,z]),y,Y-.32,C,.31,.31,'Perimeter pier');
   }
   if(j===1)Q(south(5*pitch,edge),south(5*pitch+.99,edge),y,Y-.32,C,.255,'Concrete pier',-.255);
   for(let k=j===2?6:0;k<17;k++){
    const u=k*pitch+offset(j,k);
    Q(south(u,edge),south(u+.99,edge),y,Y-.32,C,.255,'Concrete pier',-.255);
    Q(south(u+.99,edge),south(u+pitch,edge),y,y+.20,C,.16,'Window upstand',-.16);
   }
  }
  return;
 }
 F(rings[0],(a,b,j,len)=>{
  if(j===2){
   const left=I(a,b,.29),right=I(a,b,.71);
   const l=[left[0]-1.78,left[1]],r=[right[0]-1.78,right[1]];
   Q(a,l,0,base-.32,c,.12,'Entrance return');
   Q(r,b,0,base-.32,c,.12,'Entrance return');
   G(l,r,0,2.42,3,V,S,'Entrance glass',[]);
   Q(l,r,2.42,base-.32,c,.12,'Entrance head');
   P('Recess soffit',[a,b,r,l],base-.32,.105,c);
  }
  else if(j!==3)Q(a,b,0,base,c,.075,'Concrete plinth',-.075);
 });
 for(const [a,b] of [[0,door],[exit,end]])Q([a,0],[b,0],0,base,c,.075,'Concrete plinth',-.075);
 G([door,-.806],[exit,-.806],0,base-1.04,15,V,S,'Street glass',[]);
 Q([exit,-.48],[door,-.48],base-1.04,base,c,.48,'Street fascia',0);
 P('North terrace',rings[1],base+.06,.06,D,[rings[2],...atria]);
 P('Lower terrace',rings[3],ys[3]+.07,.07,D,[rings[4]]);P('Roof',rings[4],ys[4]+.07,.07,D);
 for(let j=0;j<3;j++){
  const r=rings[j+2],y=ys[j+1],Y=y+H;
  F(r,(a,b,k,len)=>{
   if(a[1]===0&&b[1]===0)return;
   const shortEnd=j<2&&Math.abs(a[0]-end)<.001&&Math.abs(b[0]-end)<.001;
   const open=shortEnd||(b[0]>a[0]&&len>3.2);
   pairs(div(0,1,Math.max(1,Math.round(len/(open?1.12:.99)))),(l,h,u)=>{
    const p=I(a,b,l),q=I(a,b,h);
    if(open){

     Q(p,q,Y-.32,Y-.21,c,.06,'Spandrel panel',0);
     const screen=!shortEnd&&((k===0&&u===2)||(k===2&&u>3&&u<9)||(k===4&&u>=2&&u<5));
     // Open 1.12 m screens use five blades. Opaque units have a continuous back.
     if(screen)G(p,q,y+.135,Y-.34,1,V,S,'Inner glazing',[],-.15,.04,.07);
     if(!screen)Q(p,q,y+.01,Y-.01,m,.05,'GRC screen back',.09);
     for(const t of div(.055,.945,screen?4:7)){
      const x=I(p,q,t-.024),xx=I(p,q,t+.024);
      Q(x,xx,y+.01,Y-.01,m,.13,'GRC screen fin',screen?.09:.14);
     }
     // Monograph pp. 90–91: upper hanging angle and lower levelling tube.
     // The seats run through one unit only. Leave a gap at each end.
     const A=I(p,q,.025),B=I(p,q,.975),dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);
     const section=(h,points)=>g.plate('Screen support rail',points.map(([d,t])=>[A[0]+dz*d/L,h+t,A[1]-dx*d/L]),[dx,0,dz],S);
     section(Y-.20,[[0,0],[.09,0],[.09,.014],[.014,.014],[.014,.115],[0,.115]]);
     section(y,[[-.10,0],[.09,0],[.09,.095],[-.10,.095],[-.10,.085],[.08,.085],[.08,.01],[-.10,.01]]);
     if(screen)Q(p,q,y,y+.115,S,.09,'Screen window sill',-.20);
    }else Q(p,q,y,Y,m,.18,'Concrete panel',j===2&&k===4?0:-.18);
   });
  });
  if(j===2){
   Q(south(9*pitch,edge),[.10,edge],Y,Y+.34,C,.23,'Roof return upstand',-.23);
   Q(south(9*pitch,edge),[.10,edge],Y+.34,Y+.40,m,.845,'Roof coping',-.25);
  }
  Q(r.at(-3),south(17*pitch+offset(j,16)),y,Y,c,.17,'West return');
  if(j<2)Q([end,0],south(0),y,Y,c,.17,'East return');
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
export default {...record,tortosa:true,build(g,v){buildFromPlans(assembly(g,v),0)}};
