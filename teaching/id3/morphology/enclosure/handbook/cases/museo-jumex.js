import {assembly} from '../assembly.js';
const xy=([x,z])=>[(x-303)*.163,(z-187)*.163];
const plan=ring=>ring.map(xy);
const plans=[
 [[215,179],[350,100],[394,257],[235,257]],
 [[216,180],[349,100],[394,256],[237,256]],
 [[214,180],[350,99],[397,256],[235,256]]
].map(plan);
const plaza=plan([[108,215],[347,73],[409,276],[123,276]]);
const columns=plan([[221,180],[253,161],[284,142],[316,124],[348,105],[358,142],[368,178],[378,213],[388,251],[351,251],[314,251],[277,251],[241,251],[231,215]]);
const registered=pts=>plan(pts.map(([x,z])=>[221+(x-355)*.411,180+(z-331)*.411]));
const cores=[registered([[600,259],[664,240],[690,327],[623,345]]),registered([[635,374],[697,358],[720,453],[658,474]]),registered([[426,393],[484,378],[510,477],[453,492]])];
const tallWells=[
 registered([[608,267],[623,263],[638,311],[624,316]]),
 registered([[633,263],[656,256],[673,317],[650,324]]),
 registered([[645,393],[695,378],[704,412],[654,427]])
];
const shortWells=[
 registered([[437,414],[462,407],[473,446],[447,453]]),
 registered([[470,399],[482,396],[488,417],[476,420]])
];
const foyer=registered([[461,295],[600,258],[635,377],[493,416]]);
const levels=[0,4.9,10.8,16,22,28];
function buildFromPlans({g,v,C,S,M,V,W,D,R,A,I,d,F,div,pairs,P,B,H,J,E,U,Q,wall,G,face,line,roof}){
 const main=plans[2],h=levels,stone=['#dfcdb0','#e4d5bd','#e4dbc8','#e1d1b6'],shafts=[...tallWells,...shortWells];
 const holes=(i,j)=>j===0?[[.18,.85],[.20,.84],[.09,.91],[.08,.78]][i]:i===0&&j===1?[.31,.50]:null;
 if(!v){
  P('Basement',plaza,-4.55,.28);wall(plaza,-4.55,-.36,C,.32,'Retaining wall');
  P('Public plaza',plaza,0,.36,C,shafts);
  columns.forEach(p=>g.tube('Concrete column',A(p,-4.55),A(p,4.58),.55,W));
  cores.forEach((r,i)=>F(r,(p,q,k)=>{
   const ys=[-4.55,...h.slice(0,i===2?4:5)];
   if(k)Q(p,q,-4.55,ys.at(-1));else pairs(ys,(y,Y)=>{
    for(const [a,b] of [[0,.32],[.68,1]])Q(I(p,q,a),I(p,q,b),y,Y);
    Q(I(p,q,.32),I(p,q,.68),y+2.15,Y);
   });
  }));
 }else for(let j=0;j<2;j++)F(foyer,(a,b,i,l)=>G(a,b,h[j],h[j+1]-.32,l/1.7,V,S,'Recessed glass wall',[h[j]+2.6]));
 plans.forEach((r,j)=>{
  const y=h[j+1],Y=h[j+2],t=j===2?.80:1.38;
  if(!v){
   P('Gallery slab',r,y,.32,C,j===2?tallWells:shafts);
   E('Concrete edge beam',r,y-(t+.32)/2,C,.52,t-.32);
   const cuts=j===2?tallWells:shafts;
   for(const f of [.14,.28,.34,.47,.60,.86]){
    const p=I(r[0],r[1],f),q=I(r[3],r[2],f),dx=q[0]-p[0],dz=q[1]-p[1],values=[0,1];
    for(const ring of cuts)F(ring,(a,b)=>{
     const u=b[0]-a[0],z=b[1]-a[1],det=dx*z-dz*u,dl=a[0]-p[0],dr=a[1]-p[1];
     if(Math.abs(det)<1e-8)return;
     const s=(dl*z-dr*u)/det,k=(dl*dz-dr*dx)/det;
     if(k>0&&k<1&&s>0&&s<1)values.push(s);
    });
    values.sort((a,b)=>a-b);
    pairs(values,(l,b,k)=>{if(!(k%2))H('Concrete floor beam',I(p,q,l),I(p,q,b),y-(t+.32)/2,C,.23,t-.32)});
   }
  }
  F(r,(a,b,i,l)=>{
   let gap=holes(i,j),p=u=>I(a,b,u/l),L=gap?gap[0]*l:l,R=gap?gap[1]*l:l,lo=j?y:y+1.44,hi=j?Y-.32:Y-.48;
   const strip=(m,n,bottom,top)=>{
    if(n-m<.005||top-bottom<.005)return;
    if(!v)Q(p(m),p(n),bottom,top,C,.28,'Gallery wall',-.28);
    else for(let k=0;bottom+k<top;k++){
     for(let u=-(k%2);u<n;u+=2){
      const x=Math.max(m,u),X=Math.min(u+2,n);
      if(X-x>.02)Q(p(x),p(X),bottom+k,Math.min(top,bottom+k+1),stone[(k+Math.ceil(u/2)+i)%4],.04,'Travertine',0);
     }
    }
   };
   strip(0,L,y,Y);
   if(gap){
    strip(R,l,y,Y);strip(L,R,y,lo);strip(L,R,hi,Y);
    if(v&&j)G(p(L),p(R),lo,hi,3,V,S,'Gallery window');
    if(v)for(let x of [L,R])Q(p(x-.02),p(x+.02),lo,hi,stone[i],.34,'Stone reveal',-.30);
   }
  });
 });
 for(let j=0;j<4;j++){
  const row=(k,s)=>I(main[k?3:0],main[k?2:1],(j+s)/4);
  const p=(k,s)=>A(row(k,s),22+6*s);
  if(!v){
   for(let k of [0,1]){
    const low=[...p(k,.55)];low[1]-=1.08;
    g.beam('Sloping roof truss',p(k,0),p(k,1),.22,.38,S);
    g.beam('Truss tie',p(k,0),low,.16,.22,S);
    for(let s of [.38,.76])g.beam('Roof truss web',low,p(k,s),.11,.14,S);
    U(row(k,1),22,28,S,.2);
   }
   for(let s of [0,.26,.52,.76,1])H('Roof purlin',row(0,s),row(1,s),22+6*s,S,.18,.32);
  }else{
   for(let [u,t] of [[0,.52],[.52,.76],[.76,1]])roof(u===.52?'Roof light':'Stone slope',p(0,u),p(1,u),p(0,t),p(1,t),.07,u===.52?V:stone[j]);
   Q(row(0,1),row(1,1),22,28,stone[j],.13,'Sawtooth return');
   for(let k of [0,1])g.plate('Gable wall',[p(k,0),p(k,1),A(row(k,1),22)],[0,0,.09],stone[j]);
   for(let m of div(0,1,12))g.beam('Rooflight glazing bar',I(p(0,.52),p(1,.52),m),I(p(0,.76),p(1,.76),m),.075,.12,S);
   P('Daylight diffuser',[row(0,.52),row(0,.76),row(1,.76),row(1,.52)],22.1,.04,W);
   for(let k of [0,1])for(let s of [.52,.76])U(row(k,s),22.06,22+6*s,S,.035,.035,'Diffuser hanger');
  }
 }
}

const record={
 "title": "Museo Jumex",
 "architect": "David Chipperfield Architects with TAAU",
 "system": "Undercut-anchored travertine",
 "sources": [
  {
   "label": "Architect · four levels and steel sawtooth roof",
   "url": "https://davidchipperfield.com/projects/museo-jumex"
  },
  {
   "label": "Project specification · stone, anchorage, structure and glass",
   "url": "https://www.architecturalrecord.com/articles/7976-museo-jumex"
  },
  {
   "label": "UPC · project wall and roof details, printed p. 79",
   "url": "https://upcommons.upc.edu/server/api/core/bitstreams/66d75b5f-f46d-4191-a226-00d4504717be/content#page=79"
  },
  {
   "label": "Four project plans and section A–A",
   "url": "https://drive.google.com/drive/folders/1UVhimFZ_YA_V7b-pHAacKftTIYgVy1Sy"
  },
  {
   "label": "Museo Jumex · basement and four levels above grade",
   "url": "https://www.fundacionjumex.org/en/fundacion/museojumex/arquitectura"
  },
  {
   "label": "Section detail · outer glass, roof truss and internal diffusing louvers",
   "url": "https://drive.google.com/file/d/1XloAmCrPMeWfBHvDw4DPxr7UbenXs3Gu/view"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
