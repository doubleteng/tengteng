import {drive, elevation, rectangle} from './five-wall.js';

const glass='#597b87', concrete='#adb1b1', frame='#41535b';
const levels=[0,4.2,8.4,12.6,18.6];
const article='https://www.iuav.it/sites/default/files/2024-10/VesperNo.5_Moby-Dick_WEB_5_Barozzi-Trinari.pdf';
const caseSources=[
 {label:'Barozzi & Trinari · executive drawings, cladding and structure',url:article+'#page=7'},
 {label:'Built pair · project photography',url:'https://barozziveiga.com/projects/artists-atelier'}
];
// Elevation coordinates are measured from the outside-left corner on each sheet.
// Each tuple locates the two jambs and the storey; architectural levels set sill and head.
export const a1={
 id:'a1',title:'A1 · Natural Brite',W:30.6,D:12.2,finish:'Natural Brite aluminium',metal:'#bec8ca',alternate:'#c5cdcd',
 cuts:[0,0,.7,.7], plan:'1qjo9ErJl6fMnZFzX8PWbpC-Pj8xB0Y4i',section:'1NFjaWs8OwFHP-hhCev6AX-C466vFq2ko',
 sheets:['1jEkTkt2CiSXGwWsdqXt4rm_BGH7TsRdO','19yEJH3TBK63GFsW3rM9pprEVSmyQvG6I','1WV7IOzrxdzHME7vV_S3plSKjD6EchH1-','1eqpDRkMi444-Ko4CMEkcRaDckvD8S1Kj'],
 faces:[
  [[10.8,18,0],[0,5.4,1],[19.8,27,1],[7.2,12.6,2],[7.2,12.6,3],[25.2,30.6,3]],
  [[7.2,14.4,1],[0,3.6,2],[16.2,23.4,2],[5.4,10.8,3],[25.2,30.6,3]],
  [[1.6,7,0],[7,12.2,2],[0,3.4,3]],
  [[3.4,7,0],[8.8,12.2,1],[0,5.2,3]]
 ],
 stair:[3.6,12.6,25.2,2.7],core:[10.7,19.8,2.2,7.6]
};
export const d4={
 id:'d4',title:'D4 · Black aluminium',W:26.6,D:11.6,finish:'Black-finished aluminium',metal:'#363c41',alternate:'#41474b',
 cuts:[.7,.7,.4,.4], plan:'1oA5_kV7Q9_55N98b8kihm4GPVx91-EHz',section:'1rylUQck9i1AD2Up4Uge8BIs4OhMxw7eR',
 sheets:['1BMIpzzlLbU0leoikBJgjstDceov9yqu9','1myoPwyzBij7j3FFzyW6dgnQ55j7WHawD','1bczcElelcywNbrsUjqUGSa1UBCSYGLIQ','1F8gh7NOqL6wnqHqLT6NZKhSnzIW8X_k4'],
 faces:[
  [[10.6,16,0],[0,5.2,1],[17.8,23.2,1],[7,12.4,2],[7,12.4,3],[21.4,26.6,3]],
  [[7,12.4,1],[0,3.4,2],[14.2,19.6,2],[5.2,10.6,3],[21.4,26.6,3]],
  [[1.3,4.9,0],[6.7,11.6,2],[0,3.1,3]],
  [[3.1,6.7,0],[8.5,11.6,1],[0,4.9,3]]
 ],
 stair:[1.8,10.6,21.4,1.9],core:[8.8,17.9,2.2,7.6]
};
function structure(g,p) {
 const {W,D,core:[l,r,f,b]}=p;
 for(const [i,y] of levels.entries()){
  const bays=i===0?[[0,W,0,D]]:[[0,W,0,f],[0,W,b,D],[0,l,f,b],[r,W,f,b]];
  for(const [x0,x1,z0,z1] of bays)rectangle(g,'Reinforced-concrete floor '+(i+1),Math.max(x0,.245),Math.min(x1,W-.245),y-.26,y,Math.max(z0,.245),Math.min(z1,D-.245),concrete);
 }
 const colx=[.088,.363,.637,.912].map(t=>W*t),front=D*.198,rear=D*.802;
 for(const [x,z] of [...colx.map(x=>[x,rear]),[colx[0],front],[colx[3],front]])
  g.box('250 × 600 mm concrete column',[x,9.3,z],[.60,18.6,.25],'#9c9f9a');
 const walls=[[l,l+.23,f,b],[r-.23,r,f,b],[l,l+3.65,f,f+.23],[l+5.4,r,f,f+.23],
  [l,l+3.65,b-.23,b],[l+5.4,r,b-.23,b],[l+2.78,l+3.02,f,b],[r-2.9,r-2.67,f,b]];
 for(const [x0,x1,z0,z1] of walls)rectangle(g,'Concrete stair and service core',x0,x1,0,18.6,z0,z1,'#888e8c');
}
function cladSide(g,p,from,to,index,zones) {
 const side=elevation(g,from,to),openings=p.faces[index].map(([l,r,f])=>[l,r,levels[f],levels[f]+(f===3?5.4:3.6)]);
 const xCuts=new Set([0,side.length]);
 for(let x=p.cuts[index]||.9;x<side.length-.01;x+=.9)xCuts.add(Number(x.toFixed(3)));
 for(const [l,r] of openings){xCuts.add(l);xCuts.add(r);}
 const xs=[...xCuts].sort((a,b)=>a-b);
 for(let i=0;i<xs.length-1;i++){
  const x=xs[i],w=xs[i+1]-x;if(w<.012)continue;
  const intervals=openings.filter(([l,r])=>x+w*.5>l&&x+w*.5<r);
  const ys=[...new Set([0,4.2,8.4,12.6,16.2,19,...intervals.flatMap(o=>o.slice(2))])].sort((a,b)=>a-b);
  for(let j=0;j<ys.length-1;j++){
   const b=ys[j],t=ys[j+1];if(t-b<.015||intervals.some(o=>(b+t)/2>o[2]&&(b+t)/2<o[3]))continue;
   side.plate(p.finish+' field',x+.0025,b+.0025,w-.005,t-b-.005,.004,.004,zones?'#db9f64':(i%4===0?p.alternate:p.metal));
  }
 }
 for(const [l,r,b,t] of openings){
  side.plate('Studio glazing',l,b,r-l,t-b,-.10,.018,zones?'#409ca8':glass);
  const cols=Math.max(1,Math.round((r-l)/.9)),rows=Math.max(1,Math.round((t-b)/.9));
  for(let i=0;i<=cols;i++)side.plate('Glazing mullion',l+(r-l)*i/cols-.025,b,.05,t-b,-.09,.06,frame);
  for(let i=0;i<=rows;i++)side.plate('Glazing transom',l,b+(t-b)*i/rows-.025,r-l,.05,-.09,.06,frame);
 }
}
function stair(g,p){
 const [start,top,end,depth]=p.stair,mid=(start+top)/2,landing=1.18;
 const flights=[[start,mid-landing/2,0],[mid+landing/2,top,2.1]];
 rectangle(g,'Intermediate external landing',mid-landing/2,mid+landing/2,1.96,2.1,-depth,0,'#949e9c');
 rectangle(g,'First-floor landing',top,end,4.06,4.2,-depth,0,'#949e9c');
 g.beam('Landing guardrail',[top,5.35,-depth],[end,5.35,-depth],.045,.045,frame);
 g.beam('Landing guardrail',[mid-landing/2,3.25,-depth],[mid+landing/2,3.25,-depth],.045,.045,frame);
 for(const [s,e,h] of flights){
  for(let i=0;i<12;i++){
   const x=s+(e-s)*i/12,y=h+(i+1)*.175;
   rectangle(g,'External stair tread',x,x+(e-s)/12,y-.10,y,-depth,0,'#a3adac');
  }
  g.beam('Stair guardrail',[s,h+1.15,-depth],[e,h+3.25,-depth],.045,.045,frame);
 }
 for(const [x,h] of [[start,0],[mid-landing/2,2.1],[mid+landing/2,2.1],[top,4.2],[end,4.2]])
  g.beam('External railing post',[x,h,-depth],[x,h+1.15,-depth],.045,.045,frame);
 const door=(top+end)/2;
 for(const [l,r] of [[top,door-.6],[door+.6,end]])rectangle(g,'Panelled ground-floor entrance projection',l,r,0,4.06,-depth+.08,-depth+.18,p.metal);
 rectangle(g,'Entrance lintel',door-.6,door+.6,2.15,4.06,-depth+.08,-depth+.18,p.metal);
 rectangle(g,'Ground-floor entry leaf',door-.58,door+.58,0,2.12,-depth+.22,-depth+.28,glass);
}
function enclosure(g,p,zones){
 const {W,D}=p;
 const sides=[[[0,D],[W,D]],[[W,0],[0,0]],[[W,D],[W,0]],[[0,0],[0,D]]];
 sides.forEach(([from,to],i)=>cladSide(g,p,from,to,i,zones));
 rectangle(g,'Roof at parapet',.06,W-.06,18.58,18.62,.06,D-.06,zones?'#998b9a':'#818b8c');
 stair(g,p);
}
function rivet(g,x,y,z){
 g.tube('Steel face rivet · head',[x,y,z+.018],[x,y,z+.023],.009,'#626c6c');
 g.tube('Steel face rivet · shank',[x,y,z-.042],[x,y,z+.02],.003,'#717b7b');
}
function detail(g,p,view){
 if(view===3){
  for(const x of [0,.905]){
   rectangle(g,'900 × 4,000 mm '+p.finish+' sheet',x,x+.9,0,4,0,.006,p.metal);
   for(const dx of [.03,.87])for(const y of [.10,1.31,2.67,3.90])rivet(g,x+dx,y,-.011);
  }
  return;
 }
 const partial=view===5,h=partial?1.25:4;
 for(const [name,front,back,color] of [['Outer aluminium skin',.2535,.254,p.metal],['Composite panel core · grade unresolved',.2505,.2535,'#8b8981'],['Inner aluminium skin',.25,.2505,'#aab1ae']])
  rectangle(g,name,0,.9,0,h,front,back,color);
 rectangle(g,'Outer rock wool',partial?.53:0,.9,0,h,partial?-.035:-.16,partial?.05:-.08,'#d4ba79');
 rectangle(g,'Inner rock wool',partial?.59:0,.9,0,h,partial?-.13:-.44,partial?-.045:-.36,'#b99868');
 if(partial){
  for(const y of [.12,1.12])rivet(g,.035,y,.242);
  rectangle(g,'Concrete slab at facade interface',-.14,1.1,.46,.72,-.90,-.16,concrete);
 }
}
function variant(p){
 const id=p.id.toUpperCase(),sources=[...caseSources,{label:id+' · first-floor plan',url:drive(p.plan)},
  {label:id+' · longitudinal section',url:drive(p.section)},
  ...p.sheets.map((key,i)=>({label:id+' · '+['long elevation','external stair elevation','short elevation with second-floor corner glazing','short elevation with first-floor corner glazing'][i],url:drive(key)})),{label:'PCS Aluminium · installed A1 mirror composite sheet',url:'https://pcsaluminium.com/case-studies/greenwich-design-london/'}];
 const views=[
  {title:id+' · Concrete atelier',note:'The central core and six 250 × 600 mm columns support four floors. The section sets levels at 0, 4.2, 8.4 and 12.6 m and the parapet at 19 m. Floor and core-wall thicknesses are proportional.',source:2},
  {title:id+' · '+p.finish,note:'All four elevations register glazing against the 900 mm cladding module. The external stair reaches the first floor. Roof services, guards and small opening profiles are simplified.',source:4},
  {title:id+' · Sheet, glass and stair',note:'The orange field identifies the aluminium rainscreen. Glazed studio openings cross cladding courses and wrap selected corners. The entrance occupies the space beneath the external landing.',source:5},
  {title:id+' · Two adjacent sheets',note:'The architect specifies 900 × 4,000 mm sheets, a 5 mm open joint and steel face rivets. Rivet spacing and sheet gauge are illustrative.',source:0},
  {title:id+' · Ventilated wall layers',note:(p.id==='a1'?'PCS identifies A1’s mirror ALPOLIC composite cladding.':'The architect identifies ALUCOBOND C34 on D4.')+' Two aluminium skins enclose a bonded core. Two separate rock-wool layers sit behind the ventilated cavity. Core grade and project gauges are unresolved.',source:0},
  {title:id+' · Riveted face at floor edge',note:'The steel rivet, two rock-wool layers and concrete slab show the documented interfaces. The concealed support profile and its slab anchorage are unresolved.',source:0}
 ];
 return {id:p.id,title:p.title,sources,views,build(g,view){if(view===0)structure(g,p);else if(view<=2)enclosure(g,p,view===2);else detail(g,p,view);}};
}
const variants=[variant(a1),{
 ...variant(d4),
 evidence:[{key:'d4',title:'D4 long elevation',src:'references/ateliers-d4.png',kind:'Project elevation',credit:'Barozzi Veiga',url:drive(d4.sheets[0])}],
 initialRefs:Array(6).fill('d4')
}];
export default {
 ...variants[0],title:'Artists’ Ateliers',architect:'Barozzi Veiga',
 system:'Riveted aluminium rainscreens on two concrete ateliers',variants
};
