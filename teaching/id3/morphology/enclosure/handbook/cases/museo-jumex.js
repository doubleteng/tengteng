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
  // The fourteen round shafts meet the deep transfer beams under the terrace.
  columns.forEach(p=>{
   g.tube('Lower concrete column',A(p,-4.55),A(p,-.36),.55,W);
   g.tube('Concrete column',A(p,0),A(p,h[1]-1.38),.55,W);
  });
  E('Plaza girder',columns,-.64,C,.72,.56);
  E('Column line girder',columns,h[1]-.85,C,.84,1.06);
  for(let [i,j] of [[1,11],[2,10],[3,9],[5,13]])H('Concrete transfer beam',columns[i],columns[j],h[1]-.85,C,.48,1.06);
  for(const [j,q] of columns.entries()){
   const i=j<4?0:j<8?1:j<12?2:3;
   const a=plans[0][i],b=plans[0][(i+1)%4],u=((q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1]))/d(a,b)**2;
   H('Cantilever to perimeter',q,I(a,b,Math.max(0,Math.min(1,u))),h[1]-.85,C,.42,1.06);
  }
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
   F(r,(a,b)=>Q(a,b,y-t,y-.32,C,.50,'Concrete edge beam',-.50));
   for(const w of (j===2?tallWells:shafts))E('Shaft trimmer',w,y-(t+.32)/2,C,.27,t-.32);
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
    if(!v){Q(p(m),p(n),bottom,top,C,.24,'Gallery wall',-.42);return;}
    if(j===2&&i===2)return;
    Q(p(m),p(n),bottom,top,'#c2a17b',.015,'Plywood substrate to gallery lining',-.435);
    Q(p(m),p(n),bottom,top,'#ddd9cd',.0125,'Interior plasterboard lining',-.4475);
    const count=Math.max(1,Math.ceil((n-m)/1.15));
    for(let b=0;b<count;b++){
     const center=m+(b+.5)*(n-m)/count,w=Math.min(.028,(n-m)/count*.3);
     const a=p(center-w),c=p(center+w);
     Q(a,c,bottom,top,S,.059,'Vertical aluminium carrier',-.10);
     const lifts=Math.ceil((top-bottom)/1.15);
     for(let u=0;u<lifts;u++){
      const v=bottom+(u+.5)*(top-bottom)/lifts,d=Math.min(.042,(top-bottom)/lifts*.42);
      Q(a,c,v-d,v+d,S,.08,'Wall holder blade',-.18);
     }
    }
    for(let k=0;bottom+k<top;k++){
     const b=bottom+k,h=Math.min(1,top-b);
     for(let u of [.22,.78]){
      const v=b+h*u,d=Math.min(.026,h*.2);
      Q(p(m),p(n),v-d,v+d,S,.019,'Hanger rail',-.041);
     }
     for(let u=-(k%2);u<n;u+=2){
      const x=Math.max(m,u),X=Math.min(u+2,n);
      if(X-x<=.02||h<.021)continue;
      Q(p(x+.004),p(X-.004),b+.008,b+h-.008,stone[(k+Math.ceil(u/2)+i)%4],.04,'Travertine',0);
      for(let f of [.22,.78]){
       const v=b+h*f,d=Math.min(.018,h*.15),w=Math.min(.026,(X-x)*.21);
       for(let t of [.26,.74]){
        const c=x+(X-x)*t;
        Q(p(c-w),p(c+w),v-d,v+d,M,.022,'Hooked rear clasp',-.022);
       }
      }
     }
    }
   };
   strip(0,L,y,Y);
   if(gap){
    strip(R,l,y,Y);strip(L,R,y,lo);strip(L,R,hi,Y);
    if(v&&j)G(p(L),p(R),lo,hi,3,V,S,'Gallery window');
    if(!v&&j===0)Q(p(L),p(R),Y-1.38,Y-.32,C,.43,'Terrace lintel',-.43);
    if(v)for(let x of [L,R])Q(p(x-.02),p(x+.02),lo,hi,stone[i],.46,'Stone reveal',-.42);
   }
  });
 });
 // Tie the sawtooth valleys and ridges into the two long gallery walls.
 const left=main.map((p,i)=>I(p,main[(3-i)],.014));
 if(!v){
  F(main,(a,b,i)=>Q(a,b,21.61,22,C,.28,'Roof bearing',i===2?-.42:-.28));
 }
 for(let j=0;j<4;j++){
  const row=(k,s)=>I(left[k?3:0],left[k?2:1],(j+s)/4);
  const pt=(k,s,y=0)=>A(row(k,s),22.34+5.66*s+y);
  const at=(s,t,dy)=>I(pt(0,s,dy),pt(1,s,dy),t);
  if(!v){
   for(let k of [0,1]){
    const lo=pt(k,0,-.21),hi=pt(k,1,-.21),foot=A(row(k,1),22);
    g.beam('Sloping roof rafter',lo,hi,.24,.30,S);
    g.beam('Roof end post',foot,hi,.20,.20,S);
    g.beam('Valley bearing',A(row(k,0),21.96),lo,.22,.19,S);
   }
   for(const s of [0,1]){
    const top=t=>at(s,t,-.22),bottom=t=>at(s,t,s?-1.66:-1.01);
    g.beam('Roof truss chord',top(0),top(1),.21,.22,S);
    g.beam('Roof truss tie',bottom(0),bottom(1),.17,.17,S);
    for(const t of div(0,1,8))g.beam('Truss vertical',bottom(t),top(t),.12,.12,S);
    pairs(div(0,1,8),(l,r,i)=>g.beam('Roof diagonal',i%2?top(l):bottom(l),i%2?bottom(r):top(r),.11,.11,S));
   }
   for(let t of div(0,1,8).slice(1,-1))g.beam('Secondary rafter',at(0,t,-.21),at(1,t,-.21),.14,.28,S);
   for(let s of [.26,.52,.76])g.beam('Roof purlin',at(s,0,-.15),at(s,1,-.15),.15,.16,S);
  }else{
   for(let [u,t] of [[0,.52],[.52,.76],[.76,1]])for(let l=0;l<8;l++)roof(u===.52?'Roof light':'Stone slope',at(u,l/8,0),at(u,(l+1)/8,0),at(t,l/8,0),at(t,(l+1)/8,0),.075,u===.52?V:stone[j]);
   Q(row(0,1),row(1,1),22,28,stone[j],.13,'Sawtooth return');
   for(let k of [0,1])g.plate('Gable wall',[pt(k,0),pt(k,1),A(row(k,1),22),A(row(k,0),22)],[0,0,k?.09:-.09],stone[j]);
   for(let t of div(0,1,8))g.beam('Rooflight glazing bar',at(.52,t,0),at(.76,t,0),.075,.12,S);
   for(let l=0;l<8;l++)roof('Daylight diffuser',at(.12,l/8,-1.18),at(.12,(l+1)/8,-1.18),at(.75,l/8,-1.18),at(.75,(l+1)/8,-1.18),.04,W);
   for(let t of div(0,1,8))for(let s of [.16,.71])g.beam('Diffuser hanger',at(s,t,-1.2),at(s,t,-.23),.035,.035,S);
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
