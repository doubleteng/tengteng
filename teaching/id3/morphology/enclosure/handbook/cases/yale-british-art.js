import {assembly} from '../assembly.js';
const b=6.096,L=10*b,D=6*b;
const levels=[0,3.82,7.60,11.40,15.21],stone='#c6c1b2',metal='#74767a',glass='#587581';
const serviceRoof=(i,j)=>(i===4&&(j===2||j===3))||(i===9&&j===1)||(i===0&&j===5);
const front=[
 ['L.','..','..','..','.L','L.','.L','L.','.L','L.'],
 ['L.','MM','MM','.M','M.','HH','HH','HH','..','..'],
 ['L.','.L','L.','..','.L','ab','ab','ab','ab','ab']];
const side=[
 ['..','..','ab','ab','..','..'],['..','..','HH','HH','HH','..'],
 ['.b','a.','ab','ab','ab','..']];
function buildFromPlans({g,v,P,E,F,H,U,B,Q,G,R,I,A,pairs,div,C,M,W,D,V,S,roof,wall,ribs,face}){
 const r=R(0,10*b,0,6*b),Y=levels[4],stair=div(0,Math.PI*2,40).slice(0,-1).map(t=>[(5.7+.46*Math.cos(t))*b,(3+.46*Math.sin(t))*b]),wells=[R(4.02*b,4.94*b,2.01*b,2.46*b),R(4.02*b,4.94*b,3.54*b,3.98*b)];
 if(!v){
  P('Basement',r,-3.76,.28);wall(r,-3.76,0,C,.26,'Basement wall');
  const x=6.56*b,z=2.02*b,Z=3.98*b;
  roof('Raked lecture room',[x,0,z],[x,0,Z],[8.45*b,-3.6,z],[8.45*b,-3.6,Z],.22,C);
  F(stair,(p,q,k)=>{if(k<17||k>21)Q(p,q,-3.76,Y-.38,C,.18,'Circular stair wall')});
  for(let a of wells)F(a,(p,q,k)=>{if(k!==1)Q(p,q,-3.76,Y-.38)});
  levels.forEach((y,k)=>{
   const floorHoles=[...wells];
   if(k===0)floorHoles.push(R(x,9.44*b,z,Z));
   if(k&&k<4)floorHoles.push(R(b,3*b,2*b,4*b));
   if(k>1&&k<4)floorHoles.push(R(5*b,8*b,2*b,4*b));else if(k<2)floorHoles.push(stair);
   if(k<4)P('Gallery slab',r,y,.22,C,floorHoles);
   let lo=k?levels[k-1]:-3.76;
   const ax=(i,n)=>i===0?.15:i===n?n*b-.15:i*b;
   for(let i=0;i<=10;i++)for(let j=0;j<=6;j++){
    const court=j===3&&(i===2&&k>0||(i===6||i===7)&&k>1);
    if(i===6&&j===3||court||j===3&&i>=7&&i<10&&k<2||k===1&&i+j===1)continue;
    const w=j%2===0&&i>0&&i<4?.30+(4-k)*.045:.30;
    U([ax(i,10),ax(j,6)],lo,y-(k===4?.38:.22),C,w,w,'Concrete column');
   }
   for(let axis of [0,1])ribs(r,axis,Array.from({length:axis?7:11},(_,i)=>ax(i,axis?6:10)),y-(k===4?.19:.30),C,.30,k===4?.38:.16,'Cast concrete beam',floorHoles);
  });
 }else F(r,(a,c,j,len)=>{
  const chart=[front,side,null,null][j],n=Math.round(len/b),pt=u=>I(a,c,u/n);
  for(let i=0;i<n;i++){
   const offset=(j===0&&i<2||j===3&&i>=4)?-2*b:-.5;
   G(pt(i),pt(i+1),0,3.6,3,V,D,'Street glazing',[],offset);
   for(let k=1;k<=3;k++)for(let m=0;m<2;m++){
    const code=chart?.[3-k][i][m]||'.',p=pt(i+.025+m*.475),q=pt(i+.5+m*.475),y=levels[k],Y=levels[k+1]-.22,h=Y-y;
    const l=code==='b'?.69:0,t=code==='a'?.31:1;
    if(code==='.')pairs(div(y,Y,3),(b,t)=>Q(p,q,b,t,'#77797a',.092,'Stainless steel'));
    else{
     if(l)Q(p,I(p,q,l),y,Y,D,.09,'Stainless steel');
     if(t<1)Q(I(p,q,t),q,y,Y,D,.09,'Stainless steel');
     face(I(p,q,l),I(p,q,t),y,Y,1,h*({H:.69,M:.32,L:.26}[code]||.27),l||t<1?.16*h:0,'#75797b',D,V);
    }
   }
  }
 });
 for(let i=0;i<10;i++)for(let j=0;j<6;j++){
  const u=i*b,z=j*b,ring=t=>R(u+t,u+b-t,z+t,z+b-t),a=ring(.11),q=ring(.91);
  if(serviceRoof(i,j)){
   if(!v){wall(a,Y,Y+1.51,C,.16,'Service curb');P('Service cover',a,Y+1.7,.19);}
   else P('Service roof',a,Y+1.78,.08,M);
   continue;
  }
  if(!v){
   F(a,(p,r,k)=>roof('Concrete coffer',A(p,Y),A(r,Y),A(q[k],Y+1.7),A(q[(k+1)%4],Y+1.7),.12,C));
   E('Coffer head',q,Y+1.62,S,.16,.16);
   for(let axis of [0,1])ribs(q,axis,[(axis?z:u)+b/2],Y+1.62,S,.25,.16,'Roof light cross bar');
  }else for(let x of [.33,.67])for(let t of [.33,.67]){
   const cx=u+x*b,cz=z+t*b,box=r=>R(cx-r,cx+r,cz-r,cz+r);
   F(box(1.03),(a,b,k)=>roof('Roof light',A(a,Y+1.69),A(b,Y+1.69),A(box(.74)[k],Y+1.99),A(box(.74)[(k+1)%4],Y+1.99),.047,V));
   P('Roof light cap',box(.74),Y+1.99,.047,V);
  }
 }
}

const record={
 "title": "Yale Center for British Art",
 "architect": "Louis I. Kahn",
 "system": "Exposed concrete bay, folded stainless-steel infill and insulating glass",
 "sources": [
  {
   "label": "Architectural section and plans · two courts",
   "url": "https://drive.google.com/file/d/1VisDooZM6E8bBevYEDAifsA7RXr1vUyW/view"
  },
  {
   "label": "Chapel Street and end elevations · Archweb study",
   "url": "https://drive.google.com/file/d/1uv-6bst0UyQZjXCL37oTjjDIOTpV3tpk/view"
  },
  {
   "label": "Construction photograph · cast frame",
   "url": "https://drive.google.com/file/d/14kEJ8c2WUX4PoX5vimj0ohvs-4p2_GoR/view"
  },
  {
   "label": "Progressive Architecture, February 1978 · typical wall panel detail",
   "url": "https://www.usmodernist.org/PA/PA-1978-02.pdf#page=70"
  },
  {
   "label": "Aerial photograph · skylight and service positions",
   "url": "https://drive.google.com/file/d/1ASZ3OBrGncKEyClL6dU32kBjF9YrLMzN/view"
  },
  {
   "label": "Yale · 224 skylights in groups of four",
   "url": "https://news.yale.edu/2023/02/16/yale-center-british-art-close-public-exterior-renovations"
  },
  {
   "label": "Photograph · panel and window allocation, street frontage",
   "url": "https://drive.google.com/file/d/1WED0HJjGMRlyQIOQAI3ST2gldDpncrfo/view"
  },
  {
   "label": "Knight · gallery wall retrofit and conservation",
   "url": "https://www.docomomo.pt/wp-content/uploads/2019/04/DocomomoJournal58_2018_GKnight.pdf"
  },
  {
   "label": "Yale · original acrylic domes and 2025 polycarbonate replacements",
   "url": "https://britishart.yale.edu/news-and-press/yale-center-british-art-reopen-march-2025"
  },
  {
   "label": "Contemporary plans and section · two court elevations",
   "url": "https://www.usmodernist.org/C/C-1977-07.pdf#page=55"
  },
  {
   "label": "Yale · original entrance and library courts",
   "url": "https://britishart.yale.edu/stories/building-conservation-project"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
