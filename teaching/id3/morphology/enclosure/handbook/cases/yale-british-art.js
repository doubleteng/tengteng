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
export {b,levels,front,side};
export const clear=3.302;
const ax=(i,n)=>i===0?.15:i===n?n*b-.15:i*b;
const columnWidth=(i,j,k)=>j%2===0&&j>0&&j<6&&i>0&&i<4?.30+(4-k)*.045:.30;
export const opening=(i,n)=>[ax(i,n)+.15,ax(i+1,n)-.15];
function buildFromPlans({g,v,P,F,H,U,Q,G,R,I,A,div,C,M,D,V,S,roof}){
 const width=6*b,r=R(0,L,0,width),Y=levels[4],edge=.40;
 const stair=div(0,Math.PI*2,48).slice(0,-1).map(t=>[(5.64+.46*Math.cos(t))*b,(3+.46*Math.sin(t))*b]);
 const wells=[R(4*b+.19,5*b-.19,2*b+.19,2.46*b),R(4*b+.19,5*b-.19,3.54*b,4*b-.19)];
 const street=levels[1]-.76;
 if(!v){
  P('Basement',r,-3.76,.28);
  P('Basement wall',r,-.48,3.28,C,[R(edge,L-edge,edge,width-edge)]);
  const x=6.56*b,z=2*b+.15,Z=4*b-.15;
  roof('Raked lecture room',[x,0,z],[x,0,Z],[8.45*b,-3.54,z],[8.45*b,-3.54,Z],.22,C);
  // Landing under the low end of the rake, bearing across its width.
  P('Lecture landing',R(8.45*b,9.44*b,z,Z),-3.54,.22,C);
  for(const u of [2*b,4*b])H('Lecture hall wall',[6.3*b,u],[9.4*b,u],(-3.76+street)/2,C,.30,street+3.76);
  // One open cylinder, with the entry slot facing the elevator landing.
  const arc=stair.slice(27).concat(stair.slice(0,22));
  const inner=arc.map(([x,z])=>[x+(5.64*b-x)*.065,z+(3*b-z)*.065]);
  P('Circular stair wall',arc.concat(inner.reverse()),Y-.48,Y-.48+3.76,C);
  for(const well of wells)F(well,(a,c,k)=>{if(k!==1)Q(a,c,-3.76,Y-.48,C,.16,'Lift wall',-.16)});
  levels.forEach((y,k)=>{
   const depth=k===1?.76:k>1?y-levels[k-1]-clear:.48,lo=k?levels[k-1]:-3.76;
   const cuts=[...wells];
   if(k===0)cuts.push(R(x,9.44*b,z,Z));
   if(k&&k<4)cuts.push(R(b+.15,3*b-.15,2*b+.15,4*b-.15));
   if(k>1&&k<4)cuts.push(R(5*b+.15,8*b-.15,2*b+.15,4*b-.15));
   else if(k<2)cuts.push(stair);
   // Third-floor library overlooks along the outer stacks.
   if(k===2)for(const [x1,x2,z1,z2] of [[5.48,7.76,.20,.85],[5.48,7.76,5.15,5.8],[8.17,8.83,1.14,3.86]])
    cuts.push(R(x1*b,x2*b,z1*b,z2*b));
   if(k<4){
    P('Gallery slab '+k,R(edge,L-edge,edge,width-edge),y,.22,C,cuts);
    for(const u of [0,width-edge])P('Perimeter beam '+k,R(0,L,u,u+edge),y,depth,C);
    for(const u of [0,L-edge])P('Perimeter beam '+k,R(u,u+edge,edge,width-edge),y,depth,C);
   }
   for(let i=0;i<=10;i++)for(let j=0;j<=6;j++){
    if((k<2&&i>=7&&i<=9&&(j===2||j===4))||(!k&&(!i||!j||i===10||j===6)))continue;
    if(j===3&&(i===6||i===2&&k>0||i===7&&k>1||i>=7&&i<=9&&k<2||i===3&&k===1))continue;
    if(k===1&&i+j===1)continue;
    const w=columnWidth(i,j,k);
    U([ax(i,10),ax(j,6)],lo,y-depth,C,w,w,'Concrete column '+k);
   }
   if(k===4)return;
   // Run the longer members through the joint and frame the transverse beams into their sides.
   const beam=(a,c,n='Gallery beam '+k,h=depth)=>H(n,a,c,y-(h+.22)/2,C,.30,h-.22);
   if(k===2){
    for(const t of [.20,.85,5.15,5.80]){
     const z=t*b+(t===.20||t===5.15?-.15:.15);
     beam([5*b+.15,z],[8*b-.15,z]);
    }
    for(const x of [8.17*b-.15,8.83*b+.15])beam([x,b+.15],[x,4*b-.15]);
   }
   for(let i=1;i<10;i++){
    const u=i*b;
    for(let j=0;j<6;){
     const a=j===0?edge:j*b;
     if(k===2&&(i===6||i===7)&&(j===0||j===5)){
      const c=j===0?.20:5.15,d=j===0?.85:5.80;
      beam([u,a],[u,c*b-.30]);beam([u,d*b+.30],[u,j===0?b:width-edge]);j++;continue;
     }
     if(j===2&&((k&&i===2)||(k<2&&i===6)||(k>1&&[6,7].includes(i))||(!k&&i>=7))){
      j=4;continue;
     }
     const transfer=j===2&&k===1&&i>=3&&[3,7,8,9].includes(i);
     const end=j+(transfer?2:1);
     beam([u,a],[u,end===6?width-edge:end*b],transfer?'Transfer beam':undefined,transfer?.94:depth);
     j=end;
    }
   }
   for(let j=1;j<6;j++)for(let i=0;i<10;i++){
    if(k===2&&i===8&&(j===2||j===3)){
     beam([8*b+.15,j*b],[8.17*b-.30,j*b]);beam([8.83*b+.30,j*b],[9*b-.15,j*b]);continue;
    }
    if(j===3&&((k&&i>=1&&i<3)||(k>1&&i>=5&&i<8)||(k<2&&i>=5&&i< (k?7:10))))continue;
    const z=j*b;
    beam([i?i*b+.15:edge,z],[i===9?L-edge:(i+1)*b-.15,z]);
   }
  });
  const apertures=[];
  for(let i=0;i<10;i++)for(let j=0;j<6;j++)apertures.push(R(i*b+.19,(i+1)*b-.19,j*b+.19,(j+1)*b-.19));
  P('Roof beam grid',r,Y,Y-levels[3]-clear,C,apertures);
 }else{
  // The portico returns meet at the inside corner of the two-bay setback.
  const l=.15,h=2*b;
  const path=[[h,h],[h,l],[L-l,l],[L-l,width-l],[l,width-l],[l,h]];
  F(path,(a,c,j,len)=>{
   const axis=a[0]===c[0]?1:0;
   const stops=[0,len];
   for(let k=1;k<(axis?6:10);k++){
    const t=(k*b-a[axis])*Math.sign(c[axis]-a[axis]);
    if(t>0&&t<len)stops.push(t);
   }
   stops.sort((a,b)=>a-b);
   for(let i=1;i<stops.length;i++){
    const jamb=t=>{
     const [x,z]=I(a,c,t/len);
     return columnWidth(Math.round(x/b),Math.round(z/b),1)/2+.03;
    };
    const t0=(stops[i-1]+jamb(stops[i-1]))/len,t1=(stops[i]-jamb(stops[i]))/len;
    G(I(a,c,t0),I(a,c,t1),.03,street-.03,3,V,D,'Street glazing',[],0,.06,.11);
   }
  });
 }
 for(let i=0;i<10;i++)for(let j=0;j<6;j++){
  const u=i*b,z=j*b,ring=t=>R(u+t,u+b-t,z+t,z+b-t),a=ring(.13),q=ring(.91);
  if(serviceRoof(i,j)){
   if(!v){P('Service curb',a,Y+1.51,1.51,C,[ring(.29)]);P('Service cover',a,Y+1.7,.19);}
   else P('Service roof',a,Y+1.78,.08,M);
   continue;
  }
  if(!v){
   const foot=ring(.205);
   P('Coffer bearing',a,Y+.12,.12,C,[foot]);
   F(foot,(p,r,k)=>roof('Concrete coffer',A(p,Y+.12),A(r,Y+.12),A(q[k],Y+1.7),A(q[(k+1)%4],Y+1.7),.12,C));
   const holes=[];
   for(const x of [u+1.04,u+b/2+.065])for(const t of [z+1.04,z+b/2+.065])holes.push(R(x,x+b/2-1.105,t,t+b/2-1.105));
   P('Skylight curb and cross frame',q,Y+1.74,.16,S,holes);
  }else for(const x of [u+.94,u+b/2+.012])for(const t of [z+.94,z+b/2+.012]){
   const w=b/2-.952,pts=[],faces=[],N=6,K=N+1;
   for(const dy of [0,.004])for(let m=0;m<=N;m++)for(let n=0;n<=N;n++){
    const s=Math.max(0,Math.min(1,(m-1)/(N-2))),r=Math.max(0,Math.min(1,(n-1)/(N-2)));
    const coord=i=>i===0?0:i===N?w:.045+(w-.09)*(i-1)/(N-2);
    pts.push([x+coord(m),Y+1.74+dy+4.48*s*(1-s)*r*(1-r),t+coord(n)]);
   }
   for(let m=0;m<N;m++)for(let n=0;n<N;n++){
    const a=m*K+n,c=a+K,L=K*K;
    for(const f of [[a,a+1,c],[c,a+1,c+1]])faces.push(f.slice().reverse(),f.map(i=>i+L));
    for(const [p,q,edge] of [[a,a+1,!m],[a+1,c+1,n===N-1],[c+1,c,m===N-1],[c,a,!n]])if(edge)faces.push([p,q,q+L,p+L]);
   }
   g.mesh('Roof light cap',pts,faces,V);
  }
 }
}

const record={yale:true,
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
