import {assembly} from '../assembly.js';
const xScale=7*3.6576/235,westSkin=205-.456/xScale;
const north=[[205,149],[740,149],[718,217],[724,284],[205,284]];
const west=[[205,284],[374,284],[374,419],[205,419]];
const east=[[609,284],[724,284],[736,375],[609,414]];
const south=[[273,509],[609,414],[736,375],[741,497],[330,617]];
const levels=[0,4.572,8.8392,13.1064],woodColor='#956c4e';
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const studioRoof=p=>13.1064+6.096*Math.max(0,Math.min(1,(635-p[0])/430));
function clipX(poly,x,left){
 const out=[];
 for(const [i,b] of poly.entries()){
  const a=poly[(i+poly.length-1)%poly.length],ia=left?a[0]<=x:a[0]>=x,ib=left?b[0]<=x:b[0]>=x;
  if(ia!==ib)out.push(blend(a,b,(x-a[0])/(b[0]-a[0])));
  if(ib)out.push(b);
 }
 return out;
}
const cores=[[[311,217],[340,217],[340,284],[311,284]],[[374,257],[406,257],[406,284],[374,284]],[[611,165],[629,165],[629,233],[611,233]],[[680,392],[708,385],[716,460],[688,467]]];
const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
const photoFaces={
 west:{edges:[46,340],scale:1.58,
  rows:[[65,5,85,6,113,7,145,7,167,7,186,12,214,9,249,10,302,14],
        [53,5,80,6,105,7,128,10,143,7,165,8,203,10,240,10,274,15,301,13],
        [53,5,69,5,82,8,104,7,129,8,163,8,186,9,210,14,240,10,280,13]]},
 north:{edges:[115,523],scale:2.35,
  rows:[[129,4,143,6,153,4,167,5,177,6,191,7,201,7,212,8,228,9,245,8,260,8,274,11,289,9,304,11,336,33,392,16,416,13,449,18,489,21],
        [130,4,144,5,152,4,167,5,178,7,192,7,203,7,213,8,228,9,246,8,260,8,273,11,291,10,306,8,336,34,371,10,392,11,417,16,455,20,485,13],
        [129,4,144,5,152,4,166,5,178,6,193,7,205,7,213,7,228,8,245,8,256,5,273,10,291,10,309,6,324,12,341,8,362,13,391,16,415,12,449,19,489,21]]},
 south:{edges:[245,810],scale:.47,
  rows:[[343,14,431,14],[386,16,417,16,470,13,510,13,564,10,601,10,621,10,653,9,675,8,713,7,735,7,749,7,770,6,787,5],
        [357,20,416,16,459,15,522,13,564,12,586,12,621,10,647,9,683,8,710,8,727,7,750,7,769,6,795,5]]},
 east:{edges:[60,592],scale:1.88,
  rows:[[],[78,6,90,7,113,7,145,7,183,9,190,8,230,10,274,12,302,11,397,21],
        [75,8,100,8,117,8,148,9,184,10,237,13,273,12,315,15,405,26]]}
};
function windows(side,r){
 const {edges:[l,h],scale,rows}=photoFaces[side],v=rows[r],ranges=[];
 const normalized=px=>{const f=(px-l)/(h-l);return f/(scale+(1-scale)*f);};
 for(let i=0;i<v.length;i+=2){
  const a=normalized(v[i]-v[i+1]/2),b=normalized(v[i]+v[i+1]/2);
  ranges.push([1-b,1-a]);
 }
 return ranges.sort((a,b)=>a[0]-b[0]);
}
function buildFromPlans({g,v,C,S,M,T,L,V,W,D,R,A,I,d,F,div,pairs,P,B,H,J,E,U,Q,wall,G,face,line,roof,truss}){
 const p=([x,z])=>[(x-205)*xScale,(z-149)*.095],map=r=>r.map(p);
 const commons=[[374,284],[609,284],[609,414],[374,480]],corner=[[205,419],[374,419],[374,480],[273,509]];
 const cuts=cores.map(map),[zero,y,Y,t]=levels,h=Y-.301625-.2286,top=t-.301625-.13,copper='#ae6845';
 if(!v){
  for(const r of [...cuts])F(r,(a,b,j)=>{if(j!==1)Q(a,b,0,t,L,.244475,'Timber core')});
  for(const r of [north,west,east,south,commons,corner]){
   P('Ground slab',map(r),0,.26);
   if(r===corner)continue;
   for(let level of r===commons?[Y]:[y,Y])P('Timber floor and topping',map(r),level,.301625,L,cuts);
   if(r===commons)continue;
   if(r===north||r===west)P('Upper studio',map(clipX(r,402,true)),t,.301625,L,cuts);
   else P('Timber roof',map(r),t,.244475,L);
  }
  for(let z of [149,217,284,352,419]){
   let end=z>284?374:z===149?740:z===217?718:724;
   const xs=z>284?[205,238,311,336,374]:z===149?[205,238,311,336,374,440,507,574,641,718]:z===217?[205,238,374,440,507,574,641,718]:[205,238,311,374,440,507,574,641,724];
   for(let x of xs)U(p([x,z]),0,studioRoof([x,z])-.244475,T,.356,.563,'Glulam column');
   for(let a of [y,Y,t])H('Glulam beam',p([205,z]),p([a===t?Math.min(end,402):end,z]),a-.508125,T,.356,.413);
   pairs(end>635?[205,635,end]:[205,end],(x,X)=>B('Sloped beam',p([x,z]),p([X,z]),studioRoof([x,z])-.506975,studioRoof([X,z])-.506975,T,.356,.525));
  }
  // Braced timber bays. The round tension rods in the commons are separate.
  for(const [a,b] of [[[205,149],[205,217]],[[205,352],[205,419]],[[574,149],[641,149]]]){
   for(const [bottom,top] of [[0,y],[y,Y]]){
    B('Glulam diagonal brace',p(a),p(b),bottom,top-.714625,T,.356,.356);
    B('Glulam diagonal brace',p(b),p(a),bottom,top-.714625,T,.356,.356);
   }
  }
  for(let j of levels.slice(1)){
   const yc=j-(j===t?.450975:.508125);
   for(let x of [205,311,374,440,507,574,641])if(j<t||x<402)H('North floor beam',p([x,149]),p([x,x>374?284:419]),yc,T,.356,.413);
   for(let [a,b] of [[[273,509],[736,375]],[[302,566],[738,435]],[[330,617],[741,497]],[[609,284],[609,414]],[[724,284],[736,375]]])H('Glulam girder',p(a),p(b),yc,T,.356,.413);
   for(let u of [0,.20,.39,.55,.72,.87,1]){
    const a=p([273+463*u,509-134*u]),b=p([330+411*u,617-120*u]);
    H('Oblique beam',a,b,yc,T,.356,.413);
    if(j===t)for(let q of [a,b])U(q,0,t-.244475,T,.356,.563,'Glulam column');
   }
  }
  const a=u=>p([374+235*u,302]),b=u=>p([374+235*u,480-66*u]),nodes=div(0,1,7);
  for(const q of [a(0),a(1),b(0),b(1)])U(q,0,h,T,.356,.563,'Garden bearing post');
  for(let u of nodes){
   H('Glulam cross beam',a(u),b(u),h,T,.255,.4572);
   U(a(u),h,top,S,.15,.15,'Transfer post');
  }
  for(let j of [h,top])H('Steel transfer chord',a(0),a(1),j,S,.24,.26);
  H('South edge beam',b(0),b(1),h,S,.356,.4572);
  pairs(nodes,(l,r,k)=>{
   const m=(l+r)/2,center=A(I(a(m),b(m),.5),h-2.5146+k*.1016);
   for(let q of [l,r])for(let s of [1/3,2/3,.06,.94])g.tube(s<.1||s>.9?'Steel tension rod':'Timber compression strut',center,A(I(a(q),b(q),s),h),s<.1||s>.9?.01905:.1143,s<.1||s>.9?S:T);
   if(k<=3)B('Transfer diagonal',a(l),a(r),top,h,S,.14,.14);
   if(k>=3)B('Transfer diagonal',a(l),a(r),h,top,S,.14,.14);
  });
 }else{
  const r=[[205,149],[740,149],[718,217],[724,284],[736,375],[741,497],[330,617],[273,509],[374,480],[374,419],[205,419]];
  F(r,(a,b,k)=>{
   const side=k===0?'north':k===10?'west':k===5?'south':'east',studio=k===0||k===10,span=[0,.202,.391,.653,1],f=i=>side==='east'?span[k-1+i]:i;
   const loc=u=>p(I(a,b,u)),len=d(p(a),p(b));
   if(k>=6&&k<=9){G(p(a),p(b),0,t,len/1.65,V,S,'Commons glazing',[y,Y]);return}
   if(studio)G(p(a),p(b),0,y,len/2,V,S,'Entry glazing');
   pairs(studio?[y,Y,t,19.2024]:levels,(l,r,j)=>{
    const rows=windows(side,j).map(q=>q.map(x=>(x-f(0))/(f(1)-f(0)))).filter(q=>q[1]>0&&q[0]<1);
    pairs([0,1,...rows.flat().filter(u=>u>0&&u<1),...div(0,1,Math.ceil(len/2))].sort((a,b)=>a-b),(u,w)=>{
     if(w-u<.0001)return;
     const up=q=>Math.min(r,studio?studioRoof(I(a,b,q)):r),hi=Math.min(up(u),up(w));
     if(hi-l<.01)return;
     const open=rows.some(([m,n])=>m<(u+w)/2&&n>(u+w)/2);
     const opaque=(y0,y1,name)=>{
      const L=loc(u),R=loc(w),a=loc(Math.min(w,u+.042/len));
      Q(L,R,y0,y1,copper,.002032,name,.072968);
      Q(L,R,y0,y1,'#ddbe7f',.1016,'Mineral wool',-.0836);
      Q(L,R,y0,y1,'#708f82',.0006,'Air and water barrier',-.0842);
      Q(L,R,y0,y1,'#bcb3a5',.0159,'Glass-mat gypsum sheathing',-.1001);
      const n=Math.ceil((w-u)*len/.61);
      for(let j=0;j<n;j++){
       const x=u+j*(w-u)/n;
       Q(loc(x),loc(Math.min(x+.042/len,w)),y0,y1,S,.152,'Cold-formed steel stud',-.2521);
      }
      Q(L,a,y0,y1,copper,.029718,'Cassette edge return',.04325);
      for(let f of [.18,.82]){
       const z=y0+f*(y1-y0),e=Math.min(.018,(y1-y0)*.1);
       Q(L,R,z-e,z+e,S,.02525,'Horizontal furring channel',.018);
       Q(L,a,z-e,z+e,'#638653',.1016,'Clip through insulation',-.0836);
      }
     };
     if(open&&hi-l>.82){
      opaque(l,l+.45,'Sill panel');opaque(hi-.29,hi,'Head panel');
      G(loc(u),loc(w),l+.45,hi-.29,1,V,S,'Window');
     }else opaque(l,hi,'Copper rainscreen');
     if(Math.abs(up(u)-up(w))>.01){
      const q=up(u)>up(w)?u:w;
      g.plate('Sloping head',[A(loc(u),hi),A(loc(w),hi),A(loc(q),up(q))],k?[.12,0,0]:[0,0,.12],copper);
     }
    });
   });
  });
  P('Roof garden',map(commons),Y+.27,.27,'#869668');
  for(const r of [east,south])P('Roof finish',map(r),t+.09,.09,M);
 }
 for(let r of [north,west])for(let side of [true,false]){
  let q=clipX(r,635,side);
  if(q.length>=3)g.plate(v?'Standing seam roof':'Studio timber roof',q.map(a=>A(p(a),studioRoof(a)+(v?.08:0))),[0,v?-.08:-.244475,0],v?M:L);
 }
}

const record={
 "title": "John W. Olver Design Building",
 "architect": "Leers Weinzapfel Associates",
 "system": "Copper-anodized aluminium rainscreen on timber–concrete construction",
 "sources": [
  {
   "label": "Leers Weinzapfel / WoodWorks · structural plan S102, framework and zipper truss, pp. 29, 35, 41",
   "url": "https://www.woodworks.org/wp-content/uploads/presentation_slides-CHUNG-UMass-Design-Building-WDS-191016.pdf#page=29"
  },
  {
   "label": "UMass Amherst · photographed wall erection sequence",
   "url": "https://www.umass.edu/bct/about-us/the-design-building-at-umass-amherst/design-building-virtual-construction-site-visit/exterior/"
  },
  {
   "label": "Dri-Design · typical horizontal joint, p. 3",
   "url": "https://dri-design.com/hubfs/DD_ARCHITECTURAL%20DETAILS_05-14-24.pdf#page=3"
  },
  {
   "label": "WoodWorks / UMass · project wall build-up, p. 10",
   "url": "https://www.umass.edu/bct/wp-content/uploads/2018/01/UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study-2017.pdf#page=10"
  },
  {
   "label": "Course photographs and plans · enclosure field, courtyard, workyard",
   "url": "https://drive.google.com/drive/folders/1R6aVq2BVme7XQjD6DiSHsmj1CFuRCI_n"
  },
  {
   "label": "EQUILIBRIUM · engineer’s account of the seven zipper trusses",
   "url": "https://equilibrium-eq.com/projects/john-w-olver-design-building-university-of-massachusetts/"
  },
  {
   "label": "West entrance · west studio windows, glass plinth and two glazed end walls",
   "url": "https://drive.google.com/file/d/1ay5h0xQNxVyll3RGWYGM9HgnQkrYM9wz/view"
  },
  {
   "label": "North façade · grouped windows beneath the rising roof",
   "url": "https://drive.google.com/file/d/1xfPlCmwqi_zucK76WCTcn_L8R-OGiBVc/view"
  },
  {
   "label": "South façade · shifted openings above the workyard",
   "url": "https://drive.google.com/file/d/1jYPzP-2XteLEera0EiPKwx2u9ejWXNuj/view"
  },
  {
   "label": "East façade · two rows of staggered windows",
   "url": "https://drive.google.com/file/d/1OLbBTF2P5nVZ2hFZ0fND6XTzotGAYC8q/view"
  },
  {
   "label": "Architect longitudinal section · rising roof and partial upper studio floor",
   "url": "https://drive.google.com/file/d/1j0KNYh1luh8kVwfmJ1A8xTB3c8SJesto/view"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
