import {assembly} from '../assembly.js';
const xy=([x,z])=>[(x-303)*.163,(z-187)*.163];
const plan=ring=>ring.map(xy);
export const plans=[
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
export const levels=[0,4.9,10.8,16,22,28];
// Inward offset along each edge, with true mitres at the four corners.
function inset(r,t){
 const norms=r.map(([x,z],i)=>{
  const [u,v]=r[(i+1)%r.length],l=Math.hypot(u-x,v-z);
  return [(z-v)/l,(u-x)/l];
 });
 return r.map(([x,z],i)=>{
  const a=norms[i],b=norms[(i+r.length-1)%r.length],k=t/(1+a[0]*b[0]+a[1]*b[1]);
  return [x+(a[0]+b[0])*k,z+(a[1]+b[1])*k];
 });
}
export function strips(j,i,l){
 const y=levels[j+1],Y=levels[j+2];
 const gap=j===0?[[.18,.85],[.20,.84],[.09,.91],[.08,.78]][i]:i===0&&j===1?[.31,.50]:null;
 if(!gap)return {areas:[[0,l,y,Y]]};
 const [a,b]=gap.map(t=>t*l),lo=j?y:y+1.44,hi=j?Y-.8:Y-1.38;
 return {areas:[[0,a,y,Y],[b,l,y,Y],[a,b,y,lo],[a,b,hi,Y]].filter(q=>q[3]>q[2]),opening:[a,b,lo,hi]};
}
function buildFromPlans({g,v,C,S,M,V,W,D,R,A,I,d,F,div,pairs,P,B,H,J,E,U,Q,wall,G,face,line,roof}){
 const main=plans[2],h=levels,stone=['#dfcdb0','#e4d5bd','#e4dbc8','#e1d1b6'],shafts=[...tallWells,...shortWells];
 if(!v){
  P('Basement',plaza,-4.55,.28);wall(plaza,-4.55,-.36,C,.32,'Retaining wall');
  P('Public plaza',plaza,0,.36,C,shafts);
  // The fourteen round shafts meet the deep transfer beams under the terrace.
  columns.forEach(p=>{
   g.tube('Lower concrete column',A(p,-4.55),A(p,-.92),.55,W);
   g.tube('Concrete column',A(p,0),A(p,h[1]-1.38),.55,W);
  });
  E('Plaza girder',columns,-.64,C,.72,.56);
  cores.forEach((r,i)=>F(r,(p,q,k)=>{
   const ys=[-4.55,...h.slice(0,i===2?4:5)];
   if(k)Q(p,q,-4.55,ys.at(-1));else pairs(ys,(y,Y)=>{
    for(const [a,b] of [[0,.32],[.68,1]])Q(I(p,q,a),I(p,q,b),y,Y);
    Q(I(p,q,.32),I(p,q,.68),y+2.15,Y);
   });
  }));
 }else for(let j=0;j<2;j++)F(foyer,(a,b,i,l)=>G(a,b,h[j],h[j+1]-1.38,l/1.7,V,S,'Recessed glass wall',[h[j]+2.6]));
 plans.forEach((r,j)=>{
  const y=h[j+1],Y=h[j+2],t=j===2?.80:1.38;
  if(!v){
   const edge=inset(r,.18),inner=inset(r,j===0?1.56:.88);
   const cuts=j===2?tallWells:shafts;
   const bottom=y-t,web=bottom+(j<2?.15:0);
   P('Gallery slab',edge,y,.24,C,cuts);
   // A–A shows a lower concrete skin at the first two deep floors.
   if(j<2)P('Box floor soffit',inner,web,.15,C,cuts);
   F(edge,(a,b,i)=>P(j?'Gallery perimeter beam':'Column line girder',
    [a,b,inner[(i+1)%4],inner[i]],y-.24,t-.24,C));
   for(const w of cuts)E('Shaft trimmer',w,(web+y-.24)/2,C,.27,y-.24-web);
   // Web stations measured on A–A. Clip the ribs at the perimeter
   // and shaft trimmers. No second crossing grid in the same plane.
   for(const f of (j===0?[.18,.254,.317,.443,.572,.704,.862]:[.12,.254,.317,.443,.572,.704,.862])){
    const guide=inset(r,.43),p=I(guide[0],guide[1],f),q=I(guide[3],guide[2],f),dx=q[0]-p[0],dz=q[1]-p[1],values=[0,1];
    for(const ring of cuts)F(ring,(a,b)=>{
     const u=b[0]-a[0],z=b[1]-a[1],det=dx*z-dz*u,dl=a[0]-p[0],dr=a[1]-p[1];
     if(Math.abs(det)<1e-8)return;
     const s=(dl*z-dr*u)/det,k=(dl*dz-dr*dx)/det;
     if(k>0&&k<1&&s>0&&s<1)values.push(s);
    });
    values.sort((a,b)=>a-b);
    pairs(values,(l,b,k)=>{if(!(k%2))H('Concrete floor beam',I(p,q,l),I(p,q,b),(web+y-.24)/2,C,.23,y-.24-web)});
   }
  }
  F(r,(a,b,i,l)=>{
   const {areas,opening}=strips(j,i,l),p=u=>I(a,b,u/l);
   if(!v){
    const limit=Y-(j===0?1.38:j===1?.8:0);
    const front=inset(r,.18),rear=inset(r,.42),next=(i+1)%4;
    const setback=(q,t)=>[q[0]-t*(b[1]-a[1])/l,q[1]+t*(b[0]-a[0])/l];
    for(const [m,n,lo,hi] of areas)if(lo<limit){
     const h=Math.min(hi,limit);
     P('Gallery wall',[m?setback(p(m),.18):front[i],n===l?front[next]:setback(p(n),.18),
       n===l?rear[next]:setback(p(n),.42),m?setback(p(m),.42):rear[i]],h,h-lo,C);
    }
   }
   if(v&&opening){
    const [m,n,lo,hi]=opening;
    if(j)G(p(m),p(n),lo,hi,3,V,S,'Gallery window',[],-.29);
    for(const [x,dir] of [[m,1],[n,-1]])
     Q(p(x+dir*.02-.02),p(x+dir*.02+.02),lo,hi,stone[i],.46,'Stone reveal',-.42);
   }
  });
 });
 // Tie the sawtooth valleys and ridges into the two long gallery walls.
 const left=inset(main,.32);
 if(!v){
  E('Roof bearing',left,21.80,C,.28,.40);
 }
 for(let j=0;j<4;j++){
  const row=(k,s)=>I(left[k?3:0],left[k?2:1],(j+s)/4);
  const pt=(k,s,y=0)=>A(row(k,s),22.56+5.44*s+y);
  const at=(s,t,dy)=>I(pt(0,s,dy),pt(1,s,dy),t);
  if(!v){
   for(let k of [0,1]){
    const lo=pt(k,0,-.21),hi=pt(k,1,-.21),foot=A(row(k,1),22);
    g.beam('Sloping roof rafter',lo,hi,.24,.30,S);
    g.beam('Roof end post',foot,pt(k,1,-.33),.20,.20,S);
    if(!j)g.beam('Valley bearing',A(row(k,0),22),pt(k,0,-.33),.22,.19,S);
   }
   for(const s of [0,1]){
    const top=t=>at(s,t,-.22),bottom=t=>at(s,t,s?-1.66:-.54);
    const setback=!s&&j?.052/d(row(0,s),row(1,s)):0;
    g.beam('Roof truss chord',top(setback),top(1-setback),.21,.22,S);
    g.beam('Roof truss tie',bottom(.048/d(row(0,s),row(1,s))),bottom(1-.048/d(row(0,s),row(1,s))),.17,.17,S);
    for(const t of div(0,1,8))g.beam('Truss vertical',bottom(t),top(t),.12,.12,S);
    pairs(div(0,1,8),(l,r,i)=>g.beam('Roof diagonal',i%2?top(l):bottom(l),i%2?bottom(r):top(r),.11,.11,S));
   }
   for(let t of div(0,1,8).slice(1,-1)){
    const edge=(s,sign)=>at(s,t+sign*.07/d(row(0,s),row(1,s)),-.11);
    g.plate('Secondary rafter',[edge(.008,-1),edge(.008,1),edge(.992,1),edge(.992,-1)],[0,-.22,0],S);
   }
   for(let s of [.26,.52,.76])g.beam('Roof purlin',at(s,0,-.15),at(s,1,-.15),.15,.16,S);
  }else{
   // Separate the weather deck from the removable stone. These roof
   // rails span the steel rafters, independently of the gallery wall.
   for(const [u,t] of [[0,.52],[.52,.76],[.76,1]])for(let l=0;l<8;l++){
    const glazing=u===.52;
    roof(glazing?'Roof light':'Composite roof assembly',at(u,l/8,0),at(u,(l+1)/8,0),at(t,l/8,0),at(t,(l+1)/8,0),.115,glazing?V:M);
   }
   for(const [lo,hi,num] of [[.013,.517,5],[.763,.987,2]]){
    pairs(div(lo,hi,num),(a,b)=>{
     const sites=[a+.21*(b-a),b-.21*(b-a)];
     for(const s of sites){
      // Seats align with each rafter through the thickness of the build-up.
      g.beam('Roof stone rail',at(s,0,.06),at(s,1,.06),.10,.066,S);
      for(const t of div(0,1,8))g.beam('Roof rail shoe',at(s,t,-.145),at(s,t,.027),.075,.065,S);
     }
     const count=Math.ceil(Math.max(d(row(0,a),row(1,a)),d(row(0,b),row(1,b)))/2);
     pairs(div(0,1,count),(l,r,k)=>{
      const x=l+.0006,X=r-.0006;
      roof('Stone slope',at(a+.0008,x,.19),at(a+.0008,X,.19),at(b-.0008,x,.19),at(b-.0008,X,.19),.052,stone[(j+k)%4]);
      for(const s of sites)for(const t of [l+.22*(r-l),r-.22*(r-l)]){
       const along=I(row(0,s),row(1,s),t),next=I(row(0,s+.01),row(1,s+.01),t);
       const [dx,dz]=row(1,s).map((v,i)=>v-row(0,s)[i]),slope=.0544/(dz*(next[0]-along[0])-dx*(next[1]-along[1]));
       const normal=[-dz*slope,1,dx*slope],len=Math.hypot(...normal);
       const pin=h=>at(s,t,.138).map((v,i)=>v+h*normal[i]/len);
       g.tube('Roof stone anchor',pin(-.080),pin(.018),.007,S);
       g.tube('Roof undercut head',pin(.018),pin(.022),.011,S);
      }
     });
    });
   }
   Q(row(0,1),row(1,1),22,28,stone[j],.13,'Sawtooth return');
   for(let k of [0,1])g.plate('Gable wall',[pt(k,0),pt(k,1),A(row(k,1),22),A(row(k,0),22)],[0,0,k?.09:-.09],stone[j]);
   for(let t of div(0,1,8))g.beam('Rooflight glazing bar',at(.52,t,0),at(.76,t,0),.075,.12,S);
   for(let l=0;l<8;l++)roof('Daylight diffuser',at(.52,l/8,-2.8288),at(.52,(l+1)/8,-2.8288),at(.76,l/8,-4.1344),at(.76,(l+1)/8,-4.1344),.04,W);
   for(let t of div(0,1,8))for(let s of [.54,.74])g.beam('Diffuser hanger',at(s,t,-5.44*s-.02),at(s,t,-.23),.035,.035,S);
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
export default {...record,jumex:true,build(g,v){buildFromPlans(assembly(g,v),0)}};
