import {boundary,edge,face,floor,innerRing,rect,slabWithVoids,steel,vNote} from './panel-geometry-four.js';

const limestone=['#deceb0','#dfd2b9','#e9dfc9','#d7c7ae'];
const poured='#cfcac0',glazing='#8dabb2',stainless='#778791';
const xy=([x,z])=>[(x-303)*.163,(z-187)*.163];
const plan=ring=>ring.map(xy);
const plans=[
 [[215,179],[350,100],[394,257],[235,257]],
 [[216,180],[349,100],[394,256],[237,256]],
 [[214,180],[350,99],[397,256],[235,256]]
].map(plan);
const plaza=plan([[108,215],[347,73],[409,276],[123,276]]);
const columns=plan([[221,180],[253,161],[284,142],[316,124],[348,105],[358,142],[368,178],[378,213],[388,251],[351,251],[314,251],[277,251],[241,251],[231,215]]);
// Register the architect's high-resolution ground plan to its 14-column counterpart.
const registered=pts=>plan(pts.map(([x,z])=>[221+(x-355)*.411,180+(z-331)*.411]));
const cores=[registered([[600,259],[664,240],[690,327],[623,345]]),registered([[635,374],[697,358],[720,453],[658,474]]),registered([[426,393],[484,378],[510,477],[453,492]])];
// Ground-plan shaft interiors are cut individually so that lobby landings remain load-bearing floor.
const tallWells=[
 registered([[608,267],[623,263],[638,311],[624,316]]),
 registered([[633,263],[656,256],[673,317],[650,324]]),
 registered([[645,393],[695,378],[704,412],[654,427]])
];
const shortWells=[
 registered([[437,414],[462,407],[473,446],[447,453]]),
 registered([[470,399],[482,396],[488,417],[476,420]])
];
const shaftCuts=i=>i===2?tallWells:[...tallWells,...shortWells];
const foyer=registered([[461,295],[600,258],[635,377],[493,416]]);
const levels=[0,4.9,10.8,16,22,28];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const V=(p,y)=>[p[0],y,p[1]];
function walls(g,name,ring,y,h,col,t){boundary(ring,e=>face(g,name,e,0,e.length,y,h,t,col));}
function supports(g){
 // Section A–A records a basement floor about 4.6 m below the plaza.
 // The perimeter beneath the plaza is a proportional reconstruction from that cut.
 const baseY=-4.55;
 // Shared development basement. Only the first cut appears on A–A.
 const sublevels=[baseY];
 for(const [i,y] of sublevels.entries()){
  const wells=shaftCuts(0);
  slabWithVoids(g,'Basement B1 · museum section only, parking beyond cut omitted',plaza,wells,y-.25,.25,poured);
  walls(g,'Basement retaining wall below plaza',plaza,y,(sublevels[i+1]??-.12)-.25,poured,.25);
 }

 slabWithVoids(g,'Raised plaza and exposed white concrete edge',plaza,shaftCuts(0),-.37,.37,poured);
 columns.forEach((p,i)=>g.tube('Plaza column '+(i+1),V(p,0),V(p,levels[1]-.32),.55,poured));
 cores.forEach((r,i)=>{
  const finish=i===2?levels[3]-.32:levels[4];
  boundary(r,(e,j)=>{
   const lo=sublevels[0],depth=.23;
   if(j!==0){face(g,i===2?'Stair core wall':'Elevator and service core wall',e,0,e.length,lo,finish,depth,poured);return;}
   const starts=[...sublevels,0,levels[1],levels[2],levels[3]].filter(y=>y<finish);
   starts.forEach((y,k)=>{
    const top=starts[k+1]??finish,opening=Math.min(1.25,e.length*.48),mid=e.length*.52;
    face(g,'Core wall beside access opening',e,0,mid-opening/2,y,top,depth,poured);
    face(g,'Core wall beside access opening',e,mid+opening/2,e.length,y,top,depth,poured);
    face(g,'Core lintel · indicative door clearance',e,mid-opening/2,mid+opening/2,Math.min(top,y+2.2),top,depth,poured);
   });
  });
 });
 plans.forEach((r,i)=>{
  const floorY=levels[i+1],shafts=shaftCuts(i);
  slabWithVoids(g,'Concrete gallery slab with service openings · level '+(i+1),innerRing(r,.18),shafts,floorY-.32,.32,poured);
  // The section shows downstand webs between concrete soffits; their directions in plan are unscheduled.
  const depth=i===2?.80:1.38;
  const [a,b,c,d]=r;
  for(const f of [.14,.28,.34,.47,.60,.86]){
   const start=mix(a,b,f),end=mix(d,c,f),dx=end[0]-start[0],dz=end[1]-start[1];
   let us=[0,1];
   for(const ring of shafts)for(let j=0;j<ring.length;j++){
    const p=ring[j],q=ring[(j+1)%ring.length],ex=q[0]-p[0],ez=q[1]-p[1],den=dx*ez-dz*ex;
    if(Math.abs(den)<1e-8)continue;
    const px=p[0]-start[0],pz=p[1]-start[1],u=(px*ez-pz*ex)/den,v=(px*dz-pz*dx)/den;
    if(u>0&&u<1&&v>=0&&v<=1)us.push(u);
   }
   us.sort((a,b)=>a-b);
   for(let j=1;j<us.length;j+=2){
    const [l,h]=[us[j-1],us[j]];
    if(h-l>.015)g.beam('Concrete downstand at section web · indicative span direction',V(mix(start,end,l),floorY-(depth+.32)/2),V(mix(start,end,h),floorY-(depth+.32)/2),.20,depth-.32,poured);
   }
  }
 });
}
function roof(g,mode){
 const [a,b,c,d]=plans[2];
 const eave=levels[4],ridge=levels[5];
 for(let i=0;i<4;i++){
  const l=i/4,r=(i+1)/4;
  const p=mix(a,b,l),q=mix(a,b,r),s=mix(d,c,l),t=mix(d,c,r);
  // The section places the glazing on the inclined face, in a short band near each crest.
  const at=(f,end)=>V(mix(end?s:p,end?t:q,f),eave+(ridge-eave)*f);
  const pitchFace=(lo,hi)=>[at(lo,0),at(hi,0),at(hi,1),at(lo,1)];
  if(mode===0){
   for(const end of [0,1]){
    g.beam('Roof steel at perimeter of sawtooth',at(0,end),at(1,end),.19,.38,steel);
    const lower=f=>{const p=at(f,end);p[1]-=1.10;return p;};
    const knee=lower(.55),seat=at(.90,end);seat[1]=knee[1];
    g.beam('Inclined steel lower chord · roof truss',lower(.06),knee,.11,.16,steel);
    g.beam('Horizontal rooflight truss seat',knee,seat,.11,.16,steel);
    g.beam('Rooflight web at inner reveal',knee,at(.51,end),.085,.11,steel);
    g.beam('Rooflight web beneath crest',seat,at(.76,end),.085,.11,steel);
    g.beam('Steel return post at crest',at(1,end),V(end?t:q,eave),.13,.20,steel);
   }
   g.beam('Longitudinal steel at crest',V(q,ridge),V(t,ridge),.19,.32,steel);
   g.beam('Steel member at valley',V(q,eave),V(t,eave),.18,.31,steel);
  }else{
   for(const [lo,hi] of [[0,.52],[.76,1]])g.plate('Travertine-clad inclined roof pitch '+(i+1),pitchFace(lo,hi),[0,.06,0],mode===2?'#cd9757':limestone[i]);
   const diffuser=pitchFace(.52,.76).map(([x,y,z])=>[x,eave+.15,z]);
   g.plate('Horizontal daylight diffuser · extents indicative',diffuser,[0,-.028,0],'#dfded9');
   g.plate('West-facing inclined rooflight '+(i+1),pitchFace(.52,.76),[0,.03,0],mode===2?'#5593ab':glazing);
   g.plate('Stone-clad vertical return of sawtooth',[V(q,eave),V(t,eave),V(t,ridge),V(q,ridge)],[.04,0,0],mode===2?'#cd9757':limestone[i]);
   for(const [u,v] of [[p,q],[s,t]]){
    const wallFace=[V(u,eave),V(v,ridge),V(v,eave)];g.plate('Stone-clad sawtooth end',wallFace,[0,0,.06],mode===2?'#d1a36e':limestone[i]);
   }
  }
 }
}
function drawField(g,e,lo,hi,holes,zone){
 const n=Math.ceil((hi-lo)/1.0);let count=0;
 for(let j=0;j<n;j++){
  const bottom=lo+j,top=Math.min(bottom+1,hi);
  let x0=0;for(let x=-((j%2)*1);x<e.length;x+=2){
   x0=Math.max(x,0);let end=Math.min(x+2,e.length);if(end<=x0)continue;
   const cuts=[x0,end],ycuts=[bottom,top];
   for(let h of holes){if(h[0]>x0&&h[0]<end)cuts.push(h[0]);if(h[1]>x0&&h[1]<end)cuts.push(h[1]);if(h[2]>bottom&&h[2]<top)ycuts.push(h[2]);if(h[3]>bottom&&h[3]<top)ycuts.push(h[3]);}
   cuts.sort((a,b)=>a-b);ycuts.sort((a,b)=>a-b);
   for(let k=1;k<cuts.length;k++)for(let m=1;m<ycuts.length;m++){
    const u=(cuts[k]+cuts[k-1])/2,y=(ycuts[m]+ycuts[m-1])/2;
    if(holes.some(h=>u>h[0]&&u<h[1]&&y>h[2]&&y<h[3]))continue;
    const gap=.018;
    face(g,'Travertine plate · gallery field',e,cuts[k-1]+gap,cuts[k]-gap,ycuts[m-1]+gap,ycuts[m]-gap,.04,zone?'#c8a06f':limestone[(count+j)%4]);count++;
   }
  }
 }
}
function envelope(g,zone){
 slabWithVoids(g,'Raised public plaza',plaza,shaftCuts(0),-.37,.37,poured);
 columns.forEach((p,i)=>g.tube('Exposed white concrete column '+(i+1),V(p,0),V(p,levels[1]),.55,poured));

 walls(g,'Recessed glazed ground-floor enclosure',foyer,.07,levels[1]-.25,zone?'#6094a5':glazing,.035);
 plans.forEach((r,i)=>slabWithVoids(g,'Slab soffit at gallery',r,shaftCuts(i),levels[i+1]-.32,.32,poured));
 boundary(plans[1],(e,i)=>{
  const log=(i===0?[.18,.85]:i===1?[.20,.84]:i===2?[.09,.91]:[.08,.78]);
  const u=e.length*log[0],v=e.length*log[1];
  drawField(g,e,levels[1]-.04,levels[2],[[u,v,levels[1]+1.44,levels[2]-.48]],zone);

 });
 walls(g,'Recessed event-room glazing at loggia',foyer,levels[1]+.16,levels[2]-.4,zone?'#669ba8':glazing,.035);
 boundary(plans[2],(e,i)=>{
  const opening=i===0?[.31,.50]:null;
  const holes=opening?[[e.length*opening[0],e.length*opening[1],levels[2]+.12,levels[3]-.25]]:[];
  drawField(g,e,levels[2],levels[4],holes,zone);
  for(const [u,v,lo,hi] of holes)face(g,'Full-height gallery glazing',e,u,v,lo,hi,.05,glazing,-.06);
 }); roof(g,zone?2:1);
}
function installation(g,explode){
 const skin=explode?.80:.025,rail=explode?.32:-.075,vertical=explode?-.04:-.135,wall=explode?-.53:-.30;
 g.box('Cast-in-place concrete wall',[0,0,wall-.13],[2.20,1.27,.26],poured);
 for(const x of [-.62,.62]){
  g.box('Vertical carrier · ACT system',[x,0,vertical],[.055,1.06,.064],stainless);
  for(const y of [-.28,.28])g.beam('Stand-off to concrete wall',[x,y,wall],[x,y,vertical],.055,.055,steel);
 }
 for(const y of [-.28,.28]){
  g.box('Horizontal ACT carrier rail',[0,y,rail],[1.79,.06,.055],steel);
  for(const x of [-.62,.62]){
   g.box('Panel hanger',[x,y+.025,skin-.07],[.075,.087,.067],stainless);
   g.tube('Undercut anchor in rear of stone',[x,y+.035,skin-.037],[x,y+.035,skin+.014],.010,'#84929d');
  }
 }
 g.box('Travertine plate · 2000 × 1000 × 40 mm',[0,0,skin+.02],[2,1,.04],limestone[0]);
}
export default {
 title:'Museo Jumex',architect:'David Chipperfield Architects with TAAU',system:'Undercut-anchored travertine',
 sources:[{label:'Architect · four levels and steel sawtooth roof',url:'https://davidchipperfield.com/projects/museo-jumex'},{label:'Project specification · stone, anchorage, structure and glass',url:'https://www.architecturalrecord.com/articles/7976-museo-jumex'},{label:'UPC · project wall and roof details, printed p. 79',url:'https://upcommons.upc.edu/server/api/core/bitstreams/66d75b5f-f46d-4191-a226-00d4504717be/content#page=79'},{label:'Four project plans and section A–A',url:'https://drive.google.com/drive/folders/1UVhimFZ_YA_V7b-pHAacKftTIYgVy1Sy'},{label:'Museo Jumex · basement and four levels above grade',url:'https://www.fundacionjumex.org/en/fundacion/museojumex/arquitectura'},{label:'Section detail · outer glass, roof truss and internal diffusing louvers',url:'https://drive.google.com/file/d/1XloAmCrPMeWfBHvDw4DPxr7UbenXs3Gu/view'}],
 views:[
 vNote('Fourteen plaza columns and four roof pitches','The column centres and three gallery outlines follow the four-plan plate. Section A–A sets the floor and roof proportions. The stair and lift openings continue through the raised plaza and gallery plates. The section gives the basement and concrete downstand depths; their full perimeter, span direction and reinforcement are unverified.',3),
 vNote('Travertine pavilion and rooflights','The quadrilateral plan widens toward one end. Four sawtooth bays bring light into the top gallery, while the first-floor loggia opens above the colonnade. Face subdivisions follow nominal stone sizes. Window limits are proportional.',0),
 vNote('Plaza, loggia, galleries and roof','Rotate around the exposed plaza columns, recessed glazing and closed gallery walls. Each roof bay contains an inclined strip of west-facing glazing within its stone slope. The steep return is clad in stone. The colour breaks identify changes in envelope function.',5),
 vNote('Adjacent stone plates','Four nominal 2,000 × 1,000 mm wall plates meet at horizontal and vertical joints. The exposed edges show the 40 mm stone thickness. The teaching joint is widened to reveal individual edges; the installed joint width is unresolved.',2),
 vNote('Stone, anchorage and concrete backing','Exploding the 40 mm stone reveals rear hangers, horizontal carriers, uprights and the cast-in-place wall. The project detail identifies the Fischer ACT system. Carrier sections, anchor coordinates and stand-offs illustrate its arrangement.',2),
 vNote('Undercut anchors to concrete','Look behind the mounted stone. The panel-side fixings engage the carrier rails, which transfer load through stand-offs to the concrete wall. The roof uses a separate steel support. Wall fixation profiles and the fastener schedule remain unresolved.',1)],
 build(g,v){
  if(v===0){supports(g);boundary(plans[2],(e,i)=>{face(g,'Closed upper gallery concrete wall',e,0,e.length,levels[3],levels[4],.24,poured,-.42);if(i===0){face(g,'Second-floor gallery wall beside opening',e,0,e.length*.31,levels[2],levels[3],.24,poured,-.42);face(g,'Second-floor gallery wall beside opening',e,e.length*.5,e.length,levels[2],levels[3],.24,poured,-.42);}else face(g,'Second-floor gallery concrete wall',e,0,e.length,levels[2],levels[3],.24,poured,-.42);});roof(g,0);}
  else if(v<3)envelope(g,v===2);
  else if(v===3){for(let i=0;i<4;i++){let col=i%2,row=i>>1;g.box('40 mm stone plate '+(i+1),[(col-.5)*2.025,(row-.5)*1.025,0],[2,1,.04],limestone[i]);}g.box('Concrete wall behind stone joints',[0,0,-.28],[4.10,2.11,.24],poured);}
  else installation(g,v===4);
 }};
