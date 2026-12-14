import {assembly} from '../assembly.js';
const colors={r:'#ac8073',s:'#d9bc91',w:'#d7d4c8',g:'#92969b',v:'#62818c',m:'#4e5558'};
const street=[
 [70,98,[[72,77,'r'],[77,197,'s'],[197,373,'g'],[373,548,'s'],[548,692,'g'],[692,696,'s']]],
 [98,146,[[72,213,'w'],[213,314,'m'],[314,430,'r'],[430,532,'m'],[532,696,'w']]],
 [146,203,[[72,85,'g'],[85,197,'v'],[197,330,'s'],[330,415,'v'],[415,548,'g'],[548,683,'v'],[683,696,'r']]],
 [203,291,[[72,213,'r'],[213,314,'v'],[314,430,'w'],[430,532,'v'],[532,696,'s']]],
 [291,313,[[72,77,'w'],[77,197,'w'],[197,373,'g'],[373,548,'r'],[548,696,'g']]]];
const main=[[58,85,[[538,713,'r']]],[85,132,[[538,581,'w'],[581,650,'m'],[650,713,'s']]],[132,188,[[538,713,'g']]],[188,277,[[561,602,'s'],[602,699,'v'],[699,713,'r']]],[277,297,[[561,713,'g']]]];
const rear=[[74,99,[[65,230,'s']]],[99,141,[[65,230,'g']]],[141,193,[[65,230,'r']]],[193,249,[[65,97,'s'],[97,143,'v'],[143,230,'w']]],[249,273,[[65,97,'s'],[97,143,'v'],[143,196,'w']]],[273,292,[[65,196,'r']]]];
function buildFromPlans({v,g,P,R,U,Q,J,F,H,G,face,S,C,M,V,D,I,div,pairs,E}){
 const w=38.1,b=13.61,h=14.3764,u=8.17,r=28.5,zs=[.46,b-.46],axes=[.15,u,18.35,r,w-.15];
 const outline=[[0,3.55],[2.9,3.55],[2.9,0],[w,0],[w,b],[0,b]],upper=R(0,w,0,b);
 const roofs=[[[[.15,2.88],[2.51,2.88],[2.51,0],[u,0],[u,b],[.15,b]],9.779],[R(u,r,.15,b-.15),13.91],[[[r,0],[37.05,0],[37.05,2.53],[w-.15,2.53],[w-.15,b],[r,b]],10.0838]];
 if(!v){
  const y=3.0734,Y=6.2992;
  P('Entrance slab',outline,0,.22);
  const upper2=[[0,6.07],[2.48,6.07],[2.48,0],[w,0],[w,b],[0,b]];
  for(let [level,ring,open] of [[y,upper2,[R(2.48,7.42,3.04,5.7),R(30.4,36.93,2.6,5.75)]],[Y,upper,[R(2.95,4.88,.65,2.74),R(31.65,37.2,3.05,5.24)]]]){
   P('Floor around stair openings',ring,level,.2,C,open);
   E('Perimeter girder',ring,level-.39,S,.28,.38);
   for(const hole of open)E('Opening beam',hole,level-.39,S,.18,.38);
   for(const x of axes)J('Floor beam',[x,x===.15&&level===y?6.07:.46],[x,b-.46],level-.39,.22,.38);
   for(const z of zs)J('Edge girder',[z===.46&&level===y?2.48:.15,z],[w-.15,z],level-.39,.21,.38);
  }
  for(const x of axes)for(let z of zs){
   if(x===.15&&z===.46)z=3.75;
   if(x===w-.15&&z===.46)z=2.53;
   U([x,z],0,x===18.35?Y-.2:x===u||x===r?13.73:x===.15?9.459:9.7638,S,.26);
  }
  for(let z of zs)J('Deep gym girder',[u,z],[r,z],13.18,.26,1.1);
  for(let x of div(u,r,8))J('Gym roof beam',[x,.46],[x,b-.46],13.62,.17,.22);
  for(let i of [0,2]){
   let [p,y]=roofs[i];E('Low roof girder',p,y-.53,S,.22,.42);
   for(const z of div(.46,b-.46,5))J('Low roof beam',[i?r:z<2.88?2.51:.15,z],[i?z<2.53?37.05:w-.15:u,z],y-.51,.18,.38);
  }
 }else{
  for(const [p,q,rows,a,X,top,base] of [[[w,b],[0,b],street,72,696,70,313],[[0,b],[0,0],main,538,713,58,297],[[w,0],[w,b],rear,65,230,74,292]]){
   for(const [t,l,runs] of rows)for(let [s,e,k] of runs){
    const A=I(p,q,(s-a)/(X-a)),B=I(p,q,(e-a)/(X-a)),y=(base-l)*h/(base-top),Y=(base-t)*h/(base-top);
    if(k==='v')G(A,B,y,Y,Math.ceil((e-s)/26),colors.v,D);
    else if(k==='m'){
     for(let u of [A,B])U(u,y,Y,S,.08,.08,'Screen edge');
     for(let u of div(y,Y,24))H('Court screen',A,B,u,S,.04,.025);
    }else Q(A,B,y,Y,colors[k],.29,'Polished concrete panel');
   }
  }
  Q([2.9,0],[w,0],0,h,M,.22,'Rear wall');
  Q([0,0],[2.9,0],6.07,h,M,.22,'Entry head');
  G([0,3.55],[2.9,3.55],0,6.07,2,V,S,'Entry',[2.6,3.1]);G([2.9,0],[2.9,3.55],0,6.07,3,V,S,'Entry return',[2.6,3.1]);
  for(let x of [u,r])face([x,0],[x,b],6.2992,13.91,9,3.8,.92,M);
 }
 for(let [p,y] of roofs)P(v?'Roof finish':'Roof deck',p,y+(v?.08:0),v?.08:y>12?.18:.32,v?M:C);
}

const record={
 "title": "Erie Elementary Charter School Addition",
 "architect": "John Ronan Architects",
 "system": "Polished precast concrete, low-e glazing and court screens",
 "sources": [
  {
   "label": "John Ronan Architects · project and construction",
   "url": "https://www.jrarch.com/erie-elementary-charter-school-10"
  },
  {
   "label": "Architect · long street elevation",
   "url": "https://drive.google.com/file/d/16ZcnHCBY5Jo8ngqLqgfjisgC1LO7L_ej/view"
  },
  {
   "label": "Architect · precast wall sections",
   "url": "https://drive.google.com/file/d/1_JsWdYbri-jz41FAgxBIkA1HHL7WfdDd/view"
  },
  {
   "label": "Architect · longitudinal section",
   "url": "https://drive.google.com/file/d/1O0ipmx_f1DI4EWIM-_Sv073Lmhr3UR-a/view"
  },
  {
   "label": "Architect · third floor and gym plan",
   "url": "https://drive.google.com/file/d/1O-i-MaSEaXI8p95E9RsgS4nhmdTE8kki/view"
  },
  {
   "label": "Architect · front elevation",
   "url": "https://drive.google.com/file/d/1O_O-ShQ6FcdZaWsh-cUE1pKguHc_sakC/view"
  },
  {
   "label": "Architect · rear elevation",
   "url": "https://drive.google.com/file/d/10qwXDR6xLVffibPfgZAER0En4jN37ru0/view"
  },
  {
   "label": "Construction photograph · T-joint",
   "url": "https://drive.google.com/file/d/11hvQy3XmfY6yEgh4dTa_BASz68BWEUcw/view"
  },
  {
   "label": "Architectural Record · structural framing and windows",
   "url": "https://www.architecturalrecord.com/articles/7286-erie-elementary-charter-school"
  },
  {
   "label": "Architect · second floor over entry",
   "url": "https://drive.google.com/file/d/1mjzsiUbFzWvAy-x6qRvQnKTIe52aF1gk/view"
  },
  {
   "label": "Architect · ground-floor plan",
   "url": "https://drive.google.com/file/d/1I1ux3hHGZTBxk4BT7XIi1ojCp4TxHAtH/view"
  },
  {
   "label": "Photograph · gym roof framing",
   "url": "https://drive.google.com/file/d/19GHSHmwRJnZm1UC11_elzTXJ3gHxIIHq/view"
  },
  {
   "label": "Architect · roof court and side-room roofs",
   "url": "https://drive.google.com/file/d/1111dBlrBj-mnBmwJVTrCdcup_T4fttIi/view"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
