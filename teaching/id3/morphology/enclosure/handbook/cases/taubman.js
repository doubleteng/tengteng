import {assembly} from '../assembly.js';
import {frameSpans,insidePlan,ellipseXZ} from './surveyed-framing.js';
const ft=.3048, bay=27*ft, length=10*bay, width=70*ft, roof=44*ft;
export const taubmanDatums={bay,roof,width,length,edge:.44,levels:[14*ft,28.5*ft,roof],
  panel:9*ft,course:3*ft,film:.00025,scrim:.4572,metalEnd:.961*length};
const steel='#536b70', girt='#82989b', glass='#91b7c1', foil='#dbded3', face='#b7b4a4';
function profile(g,name,xy,start,len,color){
  const points=xy.map(([y,z])=>[start,y,z]);g.plate(name,points,[len,0,0],color);
}
function panel(g,x,y,z,part,spread=0){
  const w=9*ft-.008,h=3*ft-.007,d=.077;
  if(part!=='outer'&&part!=='inner')profile(g,'Factory-bonded insulating core',[[y+.01,z+.009],[y+h-.018,z+.009],[y+h-.018,z+.031],[y+h,z+.038],[y+h-.018,z+.049],[y+h-.018,z+d-.007],[y+.01,z+d-.007],[y+.01,z+.047],[y+.032,z+.038],[y+.01,z+.030]],x,w,'#c9a76a');
  if(part!=='core'){
    if(part!=='inner'){
      g.box('Exterior finished metal face',[x+w/2,y+h/2,z+d+spread],[w,h,.002],face);
      for(const yy of [y,y+h])g.box('Folded facing return',[x+w/2,yy,z+d-.01+spread],[w,.002,.024],face);
    }
    if(part!=='outer')g.box('Interior metal liner',[x+w/2,y+h/2,z-spread],[w,h,.002],'#cad5d1');
  }
}
function buildFromPlans({g,v,P,F,G,Q,U,H,J,B,E,div,pairs,A,I,R,V,C,M,S,D,ribs,truss,face}){
 const {levels:[lab,loft,Y],width:w,length:l,bay,scrim}=taubmanDatums;
  // Screen-coordinate traces of 2.1, 2.2 and 2.3 plan drawings, independently
  // registered at the east curtain line, the far bar end and the spiral stair.
  const groundOuter=[[305,50],[580,50],[580,143],[417,143],[416,156],[393,156],[393,121],[344,121],[344,163],[305,163]];
  const labOuter=[[365,10],[687,10],[687,128],[661,128],[656,140],[534,140],[534,101],[413,101],[413,115],[372,115],[372,101],[365,101]];
  const topOuter=[[179,13],[650,13],[650,141],[410,141],[400,132],[391,119],[380,111],[370,108],[357,110],[347,117],[342,127],[342,143],[349,155],[358,166],[179,166]];
  const groundMap=([u,v])=>[(u-177)*l/(580-177),(v-50)*w/(177-50)];
  const labMap=([u,v])=>[(u-220)*l/(687-220),(v-10)*w/(165-10)];
  const topMap=([u,v])=>[(u-179)*l/(650-179),(v-13)*w/(166-13)];
 const base=groundOuter.map(groundMap),second=labOuter.map(labMap),third=topOuter.map(topMap);
 const cut=ellipseXZ(...topMap([259,134]),3,3.8,.55),hall=[[449,18],[645,18],[645,69],[449,69]].map(topMap);
 const rows=[.44,w*.52,w-.44],end=topMap([342,127])[0],px=groundMap([265,126])[0];
 if(!v){
  P('Recessed base',base,0,.23);
  for(let [r,y,holes] of [[second,lab,[]],[third,loft,[cut,hall]],[third,Y,[cut]]]){
   P('Composite deck',r,y,.18,C,holes);
   E('Edge channel',r,y-.34,S,.18,.32);
   for(let a of holes)E('Opening girder',a,y-.39,S,.21,.42);
   ribs(r,1,rows,y-.41,S,.24,.46,'Longitudinal girder',holes);
   ribs(r,0,div(.06,l-.06,30),y-.34,S,.16,.32,'Secondary steel',holes);
  }
  for(let k=0;k<=10;k++)for(let [j,z] of rows.entries()){
   const x=k*bay;
   if(k&&k<4)continue;
   if(j===2&&x>end&&k<6)continue;
   if(k>6&&j===1&&z<hall[2][1])continue;
   const bearing=j===2&&k>=6?topMap([650,141])[1]-.21:z;
   if(j===0&&k>=8){
    // The face detail and the full frame share the same I-section.
    for(const d of [-.131,.131])U([x,bearing+d],0,Y-.18,S,.28,.018,'Steel column flange');
    U([x,bearing],0,Y-.18,S,.012,.244,'Steel column web');
   }else U([x,bearing],0,Y-.18,S,.28,.28,'Steel column');
   P('Column base',R(x-.28,x+.28,bearing-.28,bearing+.28),0,.23);
  }
  for(let [u,z] of [[126,rows[1]],[159,rows[2]]]){
   const [x,t]=groundMap([265,u]);
   B('Sloping support',[x,t],[x,z],0,loft-.31,S,.29,.38);
   P('Raker base',R(x-.34,x+.34,t-.34,t+.34),0,.23);
  }
  J('Collector',[px,rows[1]],[px,rows[2]],loft-.4,.3,.44);
  truss([0,rows[2]],[end,rows[2]],loft-.33,Y-.34,10,S,.23,'West bridge');
  for(let z of rows.slice(0,2))J('Steel bridge girder',[0,z],[4*bay,z],loft-.49,.28,.62);
 }else{
  F(base,(a,b,j,len)=>face(a,b,0,lab,len/1.6,.23,.78,M));
  F(second,(a,b,j,len)=>face(a,b,lab,loft,len/2.74,.86,.91,M));
  F(third,(a,b,j,len)=>{
   const n=Math.max(1,Math.round(len/(9*ft)));
   pairs(div(0,1,n),(l,r)=>{
    const p=I(a,b,l),q=I(a,b,r);
    Q(p,q,loft,32*ft,M,.0762,'Insulated metal');
    G(p,q,32*ft,41*ft,1,V,D,'Clerestory');
    Q(p,q,41*ft,Y,M,.0762,'Metal coping');
   });
   if(len<7)return;
   pairs(div(0,1,2*n),(s,t)=>{
    const p=I(a,b,s),q=I(a,b,t),y=22.6*ft;
    Q(p,q,y,Y,'#d1dedb',.001,'ETFE screen',scrim);
    const outside=[p[0]+scrim*(b[1]-a[1])/len,p[1]-scrim*(b[0]-a[0])/len];
    U(outside,y,Y,S,.049,.049,'Screen rail');
    for(let h of [loft-.2,Y-.25])H('Screen bracket',p,outside,h,D,.055,.075);
   });
  });
  P('Roof membrane',third,Y+.075,.075,D,[cut]);
  E('Rooflight curb',cut,Y+.08,S,.11,.16);
  P('Stair rooflight',cut,Y+.15,.15,V);
 }
 const section=[[0,480,510,675,732],[.14,472,518,654,747],[.35,464,525,635,760],[.51,462,525,630,766],[.70,470,521,644,762],[.88,482,513,660,745],[.97,488,506,675,731],[1,491,504,681,723]];
 const pt=([h,a,b,c,d],u)=>[((b+a)/2-202)*l/803+3.05*(b-a)/63*Math.cos(u),h*Y,w+((c+d)/2-766)*Y/278+3.05*(d-c)/136*Math.sin(u)];
 pairs(section,(a,b)=>pairs(div(0,2*Math.PI,32),(t,u,j)=>{
  const p=pt(a,t),q=pt(a,u),r=pt(b,u),s=pt(b,t);
  if(!v){
   if(!(j%4))g.beam('Curved stair rib',p,s,.085,.10,S);
   g.beam('Stair ring',p,q,.07,.11,S);if(b[0]===1)g.beam('Top ring',s,r,.09,.12,S);
  }else g.plate('Stair shell',[p,q,r,s],[.00635*Math.cos(t),0,.00635*Math.sin(t)],'#c3c5c1');
 }));
}

const record={
 "title": "A. Alfred Taubman Complex · Lawrence Technological University",
 "architect": "Morphosis and Albert Kahn Associates",
 "system": "Steel frame, insulated metal panels and offset ETFE screen",
 "sources": [
  {
   "label": "ID3 course drawings · frame, 27 ft bay, 9 ft panels, girt overlay",
   "url": "https://drive.google.com/drive/folders/1aXZOSDyJiaHzyprbi7x9OG6BLw9zH9ij"
  },
  {
   "label": "Morphosis · exploded building, east elevation and transverse section",
   "url": "https://www.archdaily.com/798177/taubman-complex-at-lawrence-tech-morphosis-architects"
  },
  {
   "label": "FlexFacades · ETFE screen and outer frame",
   "url": "https://www.flexfacades.com/projects/taubman-complex-lawrence-technological-university"
  },
  {
   "label": "Metl-Span CF · representative horizontal joint / concealed clip",
   "url": "https://metlspan.com/wp-content/uploads/2022/11/MetlSpan-CF-Horizontal-ApplicationTechBull_v2.pdf"
  },
  {
   "label": "Morphosis · dimensioned west elevation",
   "url": "https://drive.google.com/file/d/1-peNNUWjm1BNXXNB7SUuV6H0TThbD4uD/view"
  },
  {
   "label": "Morphosis · dimensioned east elevation",
   "url": "https://drive.google.com/file/d/1AZj8CnJqPN5lDo79N9TUJ3necyPNANUa/view"
  },
  {
   "label": "Morphosis · section through the orb",
   "url": "https://drive.google.com/file/d/117HxofTxuw1rh9HThuxVXnluQ8bo_mTM/view"
  },
  {
   "label": "CONSTRUCT / CompositesWorld · five moulded glass-fibre panels, laminate, opening and flanges",
   "url": "https://static1.squarespace.com/static/6148b5e340eea973016fea86/t/6171dc523a072d6b03d9587b/1634851924253/CW%2BJUL%2B16%2BFOD-CONSTRUCT-LTU%2BTaubman%2BStairwell%2BShroud%2BLayout.pdf#page=2"
  },
  {
   "label": "Morphosis · plan 2.1",
   "url": "https://drive.google.com/file/d/1X8DP6hM_1ytJbBuHu7byIM-_yruWI8r1/view"
  },
  {
   "label": "Morphosis · plan 2.2",
   "url": "https://drive.google.com/file/d/1yxwYZ-etH4rK5x28fS7kwf8NEoSANJFV/view"
  },
  {
   "label": "Morphosis · plan 2.3",
   "url": "https://drive.google.com/file/d/1HnWa7XGgvrPuHkbsmDF23yVf0iSVT98Y/view"
  },
  {
   "label": "Morphosis · longitudinal section",
   "url": "https://drive.google.com/file/d/1Yzu9nd3eXOeJ2RdFUbzCfHha5h-sypWP/view"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
