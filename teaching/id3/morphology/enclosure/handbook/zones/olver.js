import {planPrism} from '../structural-plates.js';
const erection='https://www.umass.edu/bct/about-us/the-design-building-at-umass-amherst/design-building-virtual-construction-site-visit/exterior/';
const plan='https://www.woodworks.org/wp-content/uploads/presentation_slides-CHUNG-UMass-Design-Building-WDS-191016.pdf#page=29';
const assembly='https://www.umass.edu/bct/wp-content/uploads/2018/01/UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study-2017.pdf#page=10';
const joint='https://dri-design.com/hubfs/DD_ARCHITECTURAL%20DETAILS_05-14-24.pdf#page=3';
const product='https://neufert-cdn.archdaily.net/uploads/product_file/file/67269/CopperAnodized.pdf';
const photo='https://drive.google.com/file/d/1ay5h0xQNxVyll3RGWYGM9HgnQkrYM9wz/view';
const frame='#617175',grain='#b18763',width=6.46,face=.075,t=.002032;
const spec=(basis,size,source)=>({basis,size,source});
function bx(g,n,a,b,c,d,e,f,col){
 if(b>a&&d>c&&f>e)g.box(n,[(a+b)/2,(c+d)/2,(e+f)/2],[b-a,d-c,f-e],col);
}
function sheet(z,id,a,b,c,d){
 const w=b-a,h=d-c;if(w<.035||h<.04)return;
 const n=Number(id.split('-').pop()),color=['#b17e5e','#af7657','#bc8360'][n%3]||'#b17e5e';
 z.part('panel',id,'Copper-anodized aluminium cassette',spec('product','2.032 mm standard sheet, 31.75 mm system depth. Sheet field widths and cut lengths are proportional.',product),g=>{
  bx(g,'Formed aluminium face',a,b,c,d,face-t,face,color);
  for(const x of [a,b-t])bx(g,'Side return of the same sheet',x,x+t,c,d,face-.03175,face-t,color);
 });
 z.part('joint',id,'Receiving upstand and lower folded hook',spec('product','Dri-Design standard half-inch horizontal reveal and 1¼ in depth. Installed variation remains unverified.',joint),g=>{
  const lip=(n,v0,d0,v1,d1)=>{const len=Math.hypot(v1-v0,d1-d0);g.plate(n,[[a,v0,d0],[b,v0,d0],[b,v1,d1],[a,v1,d1]],[0,t*(d1-d0)/len,-t*(v1-v0)/len],color);};
  lip('Cassette head return',d,face-t,d,face-.029);lip('Concealed fixing upstand',d,face-.029,d+.039,face-.029);
  lip('Lower inward turn',c,face-t,c,face-.025);lip('Folded hook',c,face-.025,c-.006,face-.025);lip('Hooked tip',c-.006,face-.025,c-.010,face-.014);
 });
 z.part('fixing',id,'Concealed screw through head upstand into horizontal furring',spec('estimated','Top-edge fastening is documented for Dri-Design. Estimated 5.5 mm shank, approximate pitch and screw length.',joint),g=>{
  const count=Math.max(1,Math.ceil(w/.28));
  for(let i=0;i<count;i++){const x=a+w*(i+.5)/count;g.tube('Cassette head screw',[x,d+.016,face-.023],[x,d+.016,face-.054],.00275,frame);g.tube('Screw head',[x,d+.016,face-.023],[x,d+.016,face-.026],.0052,frame);}
 });
}
function faceRow(z,row,runs){
 const y=[0,4.2672][row],top=[4.2672,8.5344][row];
 const sill=y+.48,head=top-.29;
 const data=row===0?[[65,5],[85,6],[113,7],[145,7],[167,7],[186,12],[214,9],[249,10],[302,14]]:[[53,5],[80,6],[105,7],[128,10],[143,7],[165,8],[203,10],[240,10],[274,15],[301,13]];
 const local=p=>{const f=(p-46)/294;return 25.65*f/(1.58-.58*f)-12.825;};
 const openings=data.map(([cx,w])=>[local(cx-w/2),local(cx+w/2)]).filter(([a,b])=>a<width&&b>0).map(([a,b])=>[Math.max(0,a),Math.min(width,b)]);
 const rects=[[0,width,y,sill],[0,width,head,top]];
 let start=0;
 for(const [a,b] of openings){
  if(a>start)rects.push([start,a,sill,head]);start=b;
  const id='west-window-'+row+'-'+a.toFixed(2);
  z.part('panel',id,'Recessed studio window',spec('estimated','Jambs registered from west photograph. Estimated 65 mm perimeter frame and 28 mm glazing depth.',photo),g=>{
   for(const x of [a,b-.05])bx(g,'Window jamb',x,x+.05,sill,head,-.086,-.013,frame);
   for(const v of [sill,head-.05])bx(g,'Window sill or head',a+.05,b-.05,v,v+.05,-.086,-.013,frame);
   bx(g,'Recessed glazing',a+.05,b-.05,sill+.05,head-.05,-.058,-.030,'#8baab0');
  });
 }
 if(start<width)rects.push([start,width,sill,head]);
 // Lay out the backup independently of the sheet and insulation rectangles.
 // Jamb studs run past heads and sills. Only studs inside an opening are interrupted.
 const jambs=[.035,width-.035];
 for(const [left,right] of openings){
  if(left>.04)jambs.push(left-.035);
  if(right<width-.04)jambs.push(right+.035);
 }
 const axes=[...new Set(jambs)];
 for(let x=.05;x<width;x+=.61)if(axes.every(other=>Math.abs(other-x)>.045))axes.push(x);
 for(const x of axes){
  const opening=openings.find(([a,b])=>x>a&&x<b);
  const intervals=opening?[[y,sill],[head,top]]:[[y,top]];
  const key=x.toFixed(7);
  if(!runs.has(key))runs.set(key,{x,intervals:[]});
  runs.get(key).intervals.push(...intervals);
 }
 for(const [idx,[a,b,c,d]] of rects.entries()){
  if(b-a<.04)continue;
  const nr=Math.max(1,Math.round((b-a)/.52)),id='west-field-'+row+'-'+idx;
  for(let j=0;j<nr;j++)sheet(z,id+'-'+j,a+(b-a)*j/nr+.00794,a+(b-a)*(j+1)/nr-.00794,c+.00635,d-.00635);
  z.part('backing',id,'Exterior mineral wool layer',spec('drawing','4 inches (101.6 mm) of continuous exterior mineral wool. Each wall patch stops at the window perimeter.',assembly),g=>bx(g,'Mineral wool',a,b,c,d,-.0836,.018,'#c5b47c'));
  z.part('backing',id,'Air and water barrier over glass-mat gypsum',spec('estimated','Gypsum and membrane sequence documented. Estimated 15.9 mm board and 0.6 mm membrane.',erection),g=>{
   bx(g,'Air and water barrier',a,b,c,d,-.0842,-.0836,'#708f82');
   bx(g,'Glass-mat gypsum sheathing',a,b,c,d,-.1001,-.0842,'#bcb3a5');
  });
  const levels=[c+.10,d+.010];
  for(let h=c+1.2;h<d-.12;h+=1.2)levels.push(h);
  for(const v of levels){
   z.part('support',id,'Horizontal galvanized furring',spec('estimated','The university confirms horizontal furring. Estimated 50 mm flange, 25 mm depth and 1.6 mm steel.',erection),g=>{
    bx(g,'Furring face for panel screws',a,b,v-.018,v+.032,.042,.0436,frame);
    bx(g,'Horizontal channel web',a,b,v-.018,v-.0164,.018,.0436,frame);
    bx(g,'Girt fixing leg',a,b,v-.034,v-.018,.018,.0196,frame);
   });
   for(const x of axes.filter(x=>x>a&&x<b)){
    const sw=Math.min(.060,(b-a)/4);
    z.part('support',id,'Fibreglass thermal-isolation Z clip',spec('estimated','Working depth follows the 101.6 mm insulation. Estimated 4 mm fibreglass and 60 mm crosspiece.',erection),g=>{
     bx(g,'Clip inside leg',x-sw/2,x+sw/2,v-.073,v-.014,-.0836,-.0796,'#638653');
     bx(g,'Clip web through insulation',x-sw/2,x+sw/2,v-.018,v-.014,-.0796,.022,'#638653');
     bx(g,'Clip outer leg behind furring',x-sw/2,x+sw/2,v-.042,v-.018,.014,.018,'#638653');
    });
    z.part('fixing',id,'Girt and clip fixings into stud',spec('estimated','Through-fastening position follows the construction sequence. Approximate 5 mm shanks. Project fastener schedule unavailable.',erection),g=>{
     g.tube('Furring-to-clip screw',[x,v-.028,.023],[x,v-.028,.009],.0025,frame);
     g.tube('Clip-to-stud screw',[x,v-.047,-.076],[x,v-.047,-.119],.0025,frame);
    });
   }
  }

 }
}
function studBackup(z,runs){
 for(const {x,intervals} of runs.values()){
  const spans=[];
  for(const [start,end] of intervals){
   const prior=spans.at(-1);
   if(prior&&Math.abs(prior[1]-start)<1e-6)prior[1]=end;
   else spans.push([start,end]);
  }
  const leg=x-.0185,tip=x+.0215,front=-.1001,back=-.2521,gauge=.0012;
  const section=[[leg,back],[tip,back],[tip,back+gauge],[leg+gauge,back+gauge],
   [leg+gauge,front-gauge],[tip,front-gauge],[tip,front],[leg,front],[leg,back]];
  for(const [start,end] of spans)
   z.part('support','West wall stud '+x.toFixed(3)+' / '+start.toFixed(3),'Cold-formed steel stud backup',
    spec('estimated','The university documents the steel-stud backup. The model traces aligned stud runs through the opaque wall. Individual stock lengths, splice locations and floor anchors on this elevation are unconfirmed. The 152 mm web, 40 mm flanges and 1.2 mm gauge are indicative.',erection),
    g=>g.mesh('Cold-formed steel C-stud',...planPrism([section],[start,end]),frame));
 }
}
export default {
 captions:{3:'Fold each sheet at its head and foot. The concealed upstand screws to horizontal furring and the course above covers it. The joint profile follows Dri-Design’s standard detail.',4:'The 2.03 mm aluminium skin sits outside a drained cavity, fibreglass clips and 101.6 mm of mineral wool. The air barrier continues across the gypsum behind the sheet joints.',5:'From the screw in the upstand, follow the furring to the fibreglass clip and the steel stud. The glulam and composite slab sit immediately inboard. The stud-to-floor anchor is undocumented.'},
 label:'West studio wall · two storeys of one glulam bay',origin:[-.456,4.572,12.825],along:[0,1],outward:[-1,0],
 extent:[0,width,0,8.5344],skin:[-.265,.088],focus:[3.37,4.2672],detail:[1.65,1.55],source:erection,
 note:'Two rows of west-facing windows are registered to the construction frame. The aluminium sheets fold into the course below. Their concealed fixings land on horizontal furring held by fibreglass Z-clips outside 4 inches of mineral wool. The stud backup stands outside the composite floor edge. Its exact floor anchor and the panel shop schedule are unresolved.',
 build(z){
  const runs=new Map();
  faceRow(z,0,runs);faceRow(z,1,runs);studBackup(z,runs);
  for(const x of [0,width])z.part('primary','West glulam grid '+x,'Glulam perimeter column',spec('estimated','S102 locates the column. Estimated 350 × 410 mm section.',plan),g=>bx(g,'Glulam perimeter column',x-.205,x+.205,-.22,8.7544,-.631,-.281,grain));
  for(const y of [0,4.2672,8.5344]){
   z.part('primary','Beam '+y,'Glulam floor-edge beam',spec('estimated','S102 locates the framing. Estimated 280 × 530 mm edge member.',plan),g=>bx(g,'Glulam edge member',.205,width-.205,y-.831625,y-.301625,-.596,-.316,grain));
   z.part('secondary','Floor '+y,'Timber–concrete composite floor edge',spec('drawing','WoodWorks records 4 in concrete, 1 in rigid acoustic insulation and 6⅞ in five-ply CLT.',assembly.replace('#page=10','#page=7')),g=>{
    bx(g,'Composite slab · concrete topping',0,width,y-.1016,y,-1.31,-.2521,'#b8b6ab');
    bx(g,'Composite slab · five-ply CLT',0,width,y-.301625,y-.127,-1.31,-.2521,'#c8a179');
   });
   z.part('backing','Floor '+y,'Acoustic separation in the composite floor',spec('drawing','One inch of rigid acoustic insulation separates the timber and concrete.',assembly.replace('#page=10','#page=7')),g=>{
    bx(g,'Rigid acoustic insulation between timber and concrete',0,width,y-.127,y-.1016,-1.31,-.2521,'#bbaa84');
   });
  }
 }
};
