const wood='#c49666',copper='#ad7353',glass='#94b2b9',steel='#617079',deck='#c2c2b7';
// All plan coordinates below use the same raster of structural drawing S102.
const xScale=7*3.6576/235,westSkin=205-.456/xScale;
const to=(p,y)=>[(p[0]-205)*xScale,y,(p[1]-149)*.095];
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
function studioRoofPlates(g,poly,name,c,finish=false){
 for(const flag of [false,true]){
  const part=clipX(poly,635,flag);
  if(part.length>2)g.plate(name,part.map(p=>to(p,studioRoof(p))),[0,finish?.06:-.244475,0],c);
 }
}
const view=(title,note,source)=>({title,note,source,...([4,6,7].includes(source)?{direction:[-1,.46,.64]}:{})});
function floor(g,n,pts,y,c,t=.2){g.plate(n,pts.map(p=>to(p,y)),[0,-t,0],c);}
// S102 shows three stair shafts and a separate elevator opening.
const cores=[[[311,217],[340,217],[340,284],[311,284]],[[374,257],[406,257],[406,284],[374,284]],[[611,165],[629,165],[629,233],[611,233]],[[680,392],[708,385],[716,460],[688,467]]];
const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
function trim(poly,a,b,sign){
 const out=[];
 for(const [i,q] of poly.entries()){
  const p=poly[(i+poly.length-1)%poly.length],v=side(a,b,p)*sign,w=side(a,b,q)*sign;
  if((v<0)!==(w<0))out.push(blend(p,q,v/(v-w)));
  if(w>=0)out.push(q);
 }
 return out;
}
function withoutCore(poly,core){
 let inner=poly;const pieces=[];
 for(const [i,a] of core.entries()){
  const b=core[(i+1)%core.length],outer=trim(inner,a,b,-1);
  if(outer.length>2)pieces.push(outer);
  inner=trim(inner,a,b,1);
  if(inner.length<3)return [poly];
 }
 return pieces.filter(pts=>Math.abs(pts.reduce((sum,a,i)=>{const b=pts[(i+1)%pts.length];return sum+a[0]*b[1]-a[1]*b[0];},0))>.1);
}
function occupiedFloor(g,n,outline,y){
 let polygons=[outline];for(const core of cores)polygons=polygons.flatMap(poly=>withoutCore(poly,core));
 for(const poly of polygons){
  floor(g,n+' · reinforced concrete topping',poly,y,deck,.1016);
  floor(g,n+' · rigid acoustic insulation',poly,y-.1016,'#bbaa84',.0254);
  floor(g,n+' · five-ply CLT deck',poly,y-.127,wood,.174625);
 }
}
function beam(g,n,a,b,y,w=.356,d=.413,c=wood){
 const cuts=[0,1];
 for(const core of cores)for(const [i,p] of core.entries()){
  const q=core[(i+1)%core.length],u=side(p,q,a),v=side(p,q,b);
  if(u*v<0)cuts.push(u/(u-v));
 }
 const valid=cuts.sort((a,b)=>a-b);
 let begin;
 for(let j=1;j<valid.length;j++){
  const l=valid[j-1],r=valid[j];if(r-l<.00001)continue;
  const p=blend(a,b,(l+r)/2),inside=cores.some(core=>core.every((q,i)=>side(q,core[(i+1)%4],p)>.01));
  if(!inside&&begin===undefined)begin=l;
  if(inside&&begin!==undefined){g.beam(n,to(blend(a,b,begin),y),to(blend(a,b,l),y),w,d,c);begin=undefined;}
 }
 if(begin!==undefined)g.beam(n,to(blend(a,b,begin),y),to(b,y),w,d,c);
}
function commonTrusses(g){
 const yc=8.8392-.301625-.4572/2,step=3.6576/xScale;
 const left=(374+609)/2-3.5*step,edge=(x,south)=>[x,south?480-66*(x-374)/235:302];
 // The engineer’s plan shows eight transverse boundary lines around seven
 // bullet nodes. The outboard member closes the final zipper cell.
 for(let edgeIndex=0;edgeIndex<=7;edgeIndex++){
  const x=left+edgeIndex*step,north=edge(x,false),south=edge(x,true);
  beam(g,edgeIndex===7?'Transverse boundary member closing the seventh zipper bay':'18-inch glulam top chord of zipper truss',north,south,yc,.255,.4572);
  for(const p of [north,south])g.box('Steel end cap',to(p,yc),[.26,.47,.09],steel);
 }
 for(let j=0;j<7;j++){
  const x=left+(j+.5)*step,north=edge(x,false),south=edge(x,true);
  const center=blend(north,south,.5),low=yc-(2.7432-(2.7432-2.1336)*j/6)+.23;
  for(const end of [north,south]){
    const skew=end===north?0:-66/235;
    for(const sign of [-1,1]){
     const dx=sign*step*.5,p=[end[0]+dx,end[1]+skew*dx],q=blend(p,edge(p[0],end===north),1/3);
     g.tube('9-inch circular glulam compression strut',to(center,low),to(q,yc),.1143,woodColor);
     g.tube('Steel tension rod · diameter within 1–2 inch range',to(center,low),to(blend(p,edge(p[0],end===north),.06),yc),.01905,steel);
    }
  }
  g.tube('Central steel bullet connector',to(center,low-.085),to(center,low+.075),.095,steel);
 }
 const l=edge(left,false),r=edge(left+7*step,false),top=13.1064-.301625-.13;
 beam(g,'Longitudinal steel transfer truss · bottom chord',l,r,yc,.20,.26,steel);
 beam(g,'Longitudinal steel transfer truss · top chord',l,r,top,.20,.26,steel);
 for(let j=0;j<7;j++){
   const a=edge(left+j*step,false),b=edge(left+(j+1)*step,false);
   g.beam('Transfer truss vertical',to(a,yc),to(a,top),.14,.14,steel);
   if(j===6)g.beam('Transfer truss end post',to(b,yc),to(b,top),.14,.14,steel);
   if(j<=3)g.beam('Steel transfer truss diagonal',to(a,top),to(b,yc),.14,.14,steel);
   if(j>=3)g.beam('Steel transfer truss diagonal',to(a,yc),to(b,top),.14,.14,steel);
 }
}
function framing(g){
 const cols=new Map(),register=(p,h)=>cols.set(p.join(),[p,Math.max(h,cols.get(p.join())?.[1]||0)]);
 const yRoof=13.1064;
 for(const yy of [149,217,284,352,419]){
  const stop=yy>284?374:yy===149?740:yy===217?718:724;
  const xs=yy>284?[205,238,311,336,374]:yy===149?[205,238,311,336,374,440,507,574,641,718]:yy===217?[205,238,374,440,507,574,641,718]:[205,238,311,374,440,507,574,641,724];
  for(const x of xs)register([x,yy],studioRoof([x,yy]));
  for(const y of [4.572,8.8392])beam(g,'S102 straight-wing glulam beam',[205,yy],[stop,yy],y-.508125);
  beam(g,'Upper studio framing',[205,yy],[Math.min(stop,402),yy],13.1064-.508125);
  const pts=stop>635?[[205,yy],[635,yy],[stop,yy]]:[[205,yy],[stop,yy]];
  for(let i=1;i<pts.length;i++)g.beam('Inclined studio roof girder',to(pts[i-1],studioRoof(pts[i-1])-.506975),to(pts[i],studioRoof(pts[i])-.506975),.356,.525,wood);
 }
 for(const x of [205,311,374,440,507,574,641]){
   const stop=x<=374?419:284;
   for(const y of [4.572,8.8392,...(x<402?[13.1064]:[]),studioRoof([x,149])])beam(g,'Transverse span',[x,149],[x,stop],y-(y===studioRoof([x,149])?.450975:.508125));
 }
 for(const y of levels.slice(1)){
   for(const [a,b] of [[[273,509],[736,375]],[[302,566],[738,435]],[[330,617],[741,497]]])beam(g,'Glulam girder in oblique wing',a,b,y-(y===13.1064?.450975:.508125));
   for(const t of [0,.20,.39,.55,.72,.87,1]){
     const a=[273+463*t,509-134*t],b=[330+411*t,617-120*t];
     beam(g,'Oblique-wing transverse glulam beam',a,b,y-(y===13.1064?.450975:.508125));register(a,yRoof);register(b,yRoof);
   }
 }
 // Opposite ends of the longitudinal truss bear on columns at the
 // inner return. The two support lines follow the skew garden edge.
 for(const p of [[374,302],[609,302],[374,480],[609,414]])register(p,8.8392-.301625-.4572+.244475);
 for(const y of [4.572,8.8392,13.1064]){
   for(const [a,b] of [[[609,284],[609,414]],[[724,284],[736,375]],[[609,284],[724,284]]])
    beam(g,'Girder at workyard return',a,b,y-(y===13.1064?.450975:.508125));
 }
 for(const p of [[609,284],[724,284]])register(p,13.1064);
 for(const [p,h] of cols.values())g.beam('Glulam column at framing axis',to(p,0),to(p,h-.244475),.356,.563,wood);
 for(const [name,poly] of [['North wing',north],['West wing',west],['East return',east],['Oblique wing',south]]){
  for(const y of [4.572,8.8392])occupiedFloor(g,name,poly,y);
  if(poly===north||poly===west){
   const upper=clipX(poly,402,true);
   if(upper.length>2)occupiedFloor(g,'Upper studio floor',upper,13.1064);
   studioRoofPlates(g,poly,name+' · pitched timber roof',wood);
  }else floor(g,name+' · seven-ply CLT roof',poly,13.1064,wood,.244475);
 }
 for(const ring of cores){
  for(const [i,p] of ring.entries())if(i!==1){const q=ring[(i+1)%4],a=to(p,0),b=to(q,0),dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);g.plate('CLT shaft wall',[a,b,to(q,yRoof),to(p,yRoof)],[.245*dz/l,0,-.245*dx/l],'#bb9973');}}
 const commons=[[374,284],[609,284],[609,414],[374,480]];
 occupiedFloor(g,'Commons garden roof',commons,8.8392);
 // See USDA B1010. The ground floor and the sloping site are not a
 // continuous timber diaphragm. The basement extent is unresolved.
 for(const plan of [north,west,east,south,[[374,284],[609,284],[609,414],[374,480]],[[205,419],[374,419],[374,480],[273,509]]])
   floor(g,'First floor · concrete, depth indicative',plan,0,deck,.25);
 const line=(x,z)=>to([x,z],8.8392-.301625-.4572/2);
 g.beam('South bearing girder under zipper truss ends',line(374,480),line(609,414),.356,.4572,steel);
 commonTrusses(g);
}
function face(g,name,a,b,h1,h2,colour){
 let p=to(a,0),q=to(b,0),dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz);
 g.plate(name,[to(a,h1),to(b,h1),to(b,h2),to(a,h2)],[.075*dz/l,0,-.075*dx/l],colour);
}
// Image-plane endpoints and the visible opening centre/width pairs on each floor.
// Separate schedules preserve the staggered windows and large studio lights.
// A one-dimensional projective correction removes approximate perspective depth.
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
function enclosure(g,zoning){
 const outer=[[westSkin,149],[740,149],[718,217],[724,284],[736,375],[741,497],[330,617],[273,509],[374,480],[374,419],[westSkin,419]];
 const metal=zoning?'#c17b52':copper,gl=zoning?'#6094a3':glass,unknown='#a8a59c';
 const eastEdges=[0,.202,.391,.653,1];
 for(let i=0;i<outer.length;i++){
  const a=outer[i],b=outer[(i+1)%outer.length],at=t=>blend(a,b,t);
  const roof=t=>i===0||i>=9?studioRoof(at(t)):13.1064;
  const atWorld=(t,y)=>to(at(t),y);
  const pane=(name,f,t,low,hi,c)=>{
   if(t-f<1e-5)return;
   const bottoms=[f,t].map(u=>Math.min(roof(u),typeof low==='function'?low(u):low));
   const tops=[f,t].map(u=>Math.min(roof(u),typeof hi==='function'?hi(u):hi));
   if(tops[0]-bottoms[0]<.002&&tops[1]-bottoms[1]<.002)return;
   const p=atWorld(f,0),q=atWorld(t,0),dx=q[0]-p[0],dz=q[2]-p[2],d=Math.hypot(dx,dz);
   g.plate(name,[atWorld(f,bottoms[0]),atWorld(t,bottoms[1]),atWorld(t,tops[1]),atWorld(f,tops[0])],[.075*dz/d,0,-.075*dx/d],c);
  };
  if([6,7,8,9].includes(i)){
   const base=i===6?1.15:0,breaks=[4.572,8.8392,13.1064];
   if(base)pane('Concrete sill of the oblique wing end wall',0,1,0,base,deck);
   pane('Full-height glazing towards the Commons plaza',0,1,base,roof,gl);
   const n=i===6?8:i===9?10:4;
   for(let j=0;j<=n;j++){const t=j/n;g.beam('Curtain-wall mullion',atWorld(t,base),atWorld(t,roof(t)),.075,.12,steel);}
   for(const y of breaks)if(y<roof(.5))pane('Dark transom and floor-edge zone',0,1,y-.22,y+.12,steel);
   continue;
  }
  const side=i===0?'north':i===10?'west':i===5?'south':'east';
  const studio=side==='west'||side==='north';
  if(studio){
   const extent=side==='west'?1:.74;
   pane('Glazed entrance and north-side plinth',0,extent,0,4.572,gl);
   for(let j=0;j<Math.ceil(extent*(side==='west'?12:24));j++){
    const t=j/(side==='west'?12:24);g.beam('Glazed plinth perimeter mullion',atWorld(t,.05),atWorld(t,4.572),.07,.1,steel);
   }
   if(extent<1)pane('Ground level partly obscured by rising grade',extent,1,0,4.572,unknown);
  }
  const bounds=studio?[4.572,8.8392,13.1064,19.2024]:[0,4.572,8.8392,13.1064];
  const from=side==='east'?eastEdges[i-1]:0,toFraction=side==='east'?eastEdges[i]:1;
  for(let r=0;r<3;r++){
   const low=bounds[r],high=bounds[r+1],sill=low+(r===2?.28:.48);
   const head=t=>Math.max(sill,Math.min(roof(t)-.35,high-.29)),field=(!studio&&r===0)?unknown:metal;
   pane('Copper sheet spandrel or surveyed service plinth',0,1,low,sill,field);
   let cursor=0;
   for(const [l,h] of windows(side,r)){
    if(h<=from||l>=toFraction)continue;
    const f=Math.max(0,(l-from)/(toFraction-from)),t=Math.min(1,(h-from)/(toFraction-from));
    pane('Opaque field between adjacent photographed openings',cursor,f,sill,head,field);
    pane('Photograph-registered opening',f,t,sill,head,gl);
    cursor=t;
   }
   pane('Opaque field to the corner',cursor,1,sill,head,field);
   pane('Window-head cladding',0,1,head,high,field);
  }
 }
 const westEave=poly=>poly.map(([x,y])=>[x===205?westSkin:x,y]);
 studioRoofPlates(g,westEave(north),'Rising studio roof · long wing','#a4a7a0',true);
 studioRoofPlates(g,westEave(west),'Rising studio roof · west return','#a4a7a0',true);
 for(const [name,p] of [['Workyard roof',east],['Oblique wing roof',south]])floor(g,name,p,13.1664,'#a4a7a0',.06);
 floor(g,'Learning courtyard above the Commons',[[374,284],[609,284],[609,414],[374,480]],8.9192,'#889573',.08);
}
function folds(g,which){
 const q=.03175/(352-263),draw=(name,profile,c)=>{
   let prev;for(const [px,py] of profile){
    const y=(451-py)*q,z=(352-px)*q;
    if(prev){const [y0,z0]=prev,d=Math.hypot(y-y0,z-z0);g.plate(name,[[-.17,y0,z0],[.17,y0,z0],[.17,y,z],[-.17,y,z]],[0,.0011*(z-z0)/d,-.0011*(y-y0)/d],c);}
    prev=[y,z];
   }};
 draw('Upper cassette hem · Dri-Design standard joint',[[265,239],[265,411],[268,415],[336,415],[339,418],[338,422],[309,437]],copper);
 draw('Lower cassette fixing upstand',[[265,560],[265,460],[268,455],[341,455],[345,451],[345,343],[348,340],[352,340]],'#bc8564');
}
function layers(g,attachment){
 const width=.96,height=.88;
 function board(name,x,y,z,w,h,t,c){g.box(name,[x,y,z],[w,h,t],c);}
 const shift=attachment?.018:.22;
 board('Copper-anodized aluminium face',.22,0,.18+shift,.48,height,.003,copper);
 board('Horizontal furring',0,0,.085+shift*.18,width,.044,.027,'#82918f');
 for(const x of [-.32,.33]){
  board('Fibreglass Z-clip · outer flange',x,.005,.068,.11,.06,.008,'#659263');
  board('Fibreglass Z-clip · web',x,.025,.018,.11,.008,.105,'#659263');
  board('Fibreglass Z-clip · inner flange',x,.05,-.031,.11,.055,.009,'#659263');
 }
 board('Exterior mineral wool · four inches',-.06,-.22,-.001-shift*.32,.78,.40,.1016,'#bdac74');
 board('Weather barrier',0,0,-.082-shift*.8,width,height,.004,'#647f7e');
 board('Gypsum sheathing on steel stud backup',0,0,-.092-shift*1.6,width,height,.013,'#a69f99');
 for(const x of [-.36,.36]){board('Steel stud web',x,0,-.157-shift*2,.007,height,.095,steel);board('Steel stud flange',x+.023,0,-.108-shift*2,.053,height,.006,steel);}
 if(attachment){board('Glulam primary column',-.24,0,-.42,.21,1.18,.24,wood);board('Composite floor edge',0,-.34,-.42,1.15,.14,.37,deck);}
}
export default{
 title:'John W. Olver Design Building',architect:'Leers Weinzapfel Associates',system:'Copper-anodized aluminium rainscreen on timber–concrete construction',
 sources:[
 {label:'Leers Weinzapfel / WoodWorks · structural plan S102, framework and zipper truss, pp. 29, 35, 41',url:'https://www.woodworks.org/wp-content/uploads/presentation_slides-CHUNG-UMass-Design-Building-WDS-191016.pdf#page=29'},
 {label:'UMass Amherst · photographed wall erection sequence',url:'https://www.umass.edu/bct/about-us/the-design-building-at-umass-amherst/design-building-virtual-construction-site-visit/exterior/'},
 {label:'Dri-Design · typical horizontal joint, p. 3',url:'https://dri-design.com/hubfs/DD_ARCHITECTURAL%20DETAILS_05-14-24.pdf#page=3'},
 {label:'WoodWorks / UMass · project wall build-up, p. 10',url:'https://www.umass.edu/bct/wp-content/uploads/2018/01/UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study-2017.pdf#page=10'},
 {label:'Course photographs and plans · enclosure field, courtyard, workyard',url:'https://drive.google.com/drive/folders/1R6aVq2BVme7XQjD6DiSHsmj1CFuRCI_n'},
 {label:'EQUILIBRIUM · engineer’s account of the seven zipper trusses',url:'https://equilibrium-eq.com/projects/john-w-olver-design-building-university-of-massachusetts/'},
 {label:'West entrance · west studio windows, glass plinth and two glazed end walls',url:'https://drive.google.com/file/d/1ay5h0xQNxVyll3RGWYGM9HgnQkrYM9wz/view'},
 {label:'North façade · grouped windows beneath the rising roof',url:'https://drive.google.com/file/d/1xfPlCmwqi_zucK76WCTcn_L8R-OGiBVc/view'},
 {label:'South façade · shifted openings above the workyard',url:'https://drive.google.com/file/d/1jYPzP-2XteLEera0EiPKwx2u9ejWXNuj/view'},
 {label:'East façade · two rows of staggered windows',url:'https://drive.google.com/file/d/1OLbBTF2P5nVZ2hFZ0fND6XTzotGAYC8q/view'},
 {label:'Architect longitudinal section · rising roof and partial upper studio floor',url:'https://drive.google.com/file/d/1j0KNYh1luh8kVwfmJ1A8xTB3c8SJesto/view'}],
 views:[
 view('Oblique wing and seven zipper truss bays','The straight wings and oblique southern wing follow S102. Seven zipper assemblies at 12 ft centres span the tapering Commons and bear on a longitudinal steel truss. Floor plates leave four shaft openings. A five-ply CLT deck, acoustic insulation and concrete topping form the composite floors. The longitudinal section sets the rising roof and partial upper studio level. Upper grids, levels and member sizes are proportional. The basement is unresolved.',0),
 view('Copper skin, glazing and courtyard','The studio roof rises above the plaza. Separate photographs register the west, north, south and east windows row by row. The two glazed end walls frame the entrance. Depth correction and heights are approximate. Grey lower workyard surfaces mark areas concealed in the photographs.',6),
 view('Opaque cladding, recessed glass and roof garden','The upper copper fields, blue-grey entrance glazing, metal transom bands and planted roof occupy separate volumes. The north window group and its changing roof height follow the façade photograph. Grey fields identify obscured service or sloping-grade areas.',7),
 view('Two formed sheets at a horizontal joint','The returning edge of the upper sheet overlaps the adjacent cassette’s upstand. The section follows Dri-Design’s standard ½ in reveal detail. The exact reveal and edge variant installed on this building require a shop drawing.',2),
 view('Thermally isolated rainscreen build-up','The separated plates expose the copper-anodized aluminium, furring on fibreglass clips, 4 in exterior mineral wool, weather barrier, gypsum sheathing and stud backup. The clip shapes and stud spacing are proportional.',3),
 view('Clip, furring and stud backup at a timber floor','Construction photographs locate green Z-clips through the insulation and furring on the exterior side. The timber and composite floor are shown behind the stud wall. The concealed stud-to-frame fastening remains unverified.',1)],
 build(g,v){if(v===0)framing(g);if(v===1||v===2)enclosure(g,v===2);if(v===3)folds(g);if(v===4||v===5)layers(g,v===5);}
};
