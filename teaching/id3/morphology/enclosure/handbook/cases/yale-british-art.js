import {facade,deck,drive} from './drawing-geometry.js';
const b=6.096,L=10*b,D=6*b;
const levels=[0,3.82,7.60,11.40,15.21],stone='#c6c1b2',metal='#74767a',glass='#587581';
function voidBay(i,j){return j>=2&&j<4&&((i>=1&&i<3)||(i>=5&&i<8));}
function core(g){
 for(const y of [0,3.82,7.60,11.40]){
  for(const z of [2*b,3.55*b])for(const x of [4*b,4.95*b])g.box('Service core · concrete wall',[x,y+1.86,z+.22*b],[.24,3.72,.46*b],stone);
 }
 const cx=5.70*b,cz=3*b,r=.46*b;
 for(let i=0;i<40;i++){
  const a=i*Math.PI/20,beta=(i+1)*Math.PI/20;
  if(i>=17&&i<=21)continue;
  const p=[cx+r*Math.cos(a),cz+r*Math.sin(a)],q=[cx+r*Math.cos(beta),cz+r*Math.sin(beta)];
  const face=facade(g,p,q);face.rect('Library court · hollow concrete stair enclosure',0,face.length,0,11.42,0,.18,stone);
 }
}
const serviceRoof=(i,j)=>(i===4&&(j===2||j===3))||(i===9&&j===1)||(i===0&&j===5);
function dome(g,x,z,y){
 const half=.88,rise=.31,gauge=.004,n=5,stride=n+1,innerStart=stride*stride;
 const outer=[],inner=[],faces=[];
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
  const u=2*i/n-1,v=2*j/n-1;
  const p=[x+u*half,y+rise*(1-u*u)*(1-v*v),z+v*half];
  const nx=2*rise*u*(1-v*v)/half,nz=2*rise*v*(1-u*u)/half;
  const t=gauge/Math.hypot(nx,1,nz);
  outer.push(p);
  inner.push([p[0]-t*nx,p[1]-t,p[2]-t*nz]);
 }
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const a=i*stride+j,b=a+1,c=a+stride,d=c+1;
  faces.push([a,b,c],[c,b,d],[c+innerStart,b+innerStart,a+innerStart],[d+innerStart,b+innerStart,c+innerStart]);
 }
 const rim=[];
 for(let j=0;j<n;j++)rim.push(j);
 for(let i=0;i<n;i++)rim.push(i*stride+n);
 for(let j=n;j>0;j--)rim.push(n*stride+j);
 for(let i=n;i>0;i--)rim.push(i*stride);
 for(let i=0;i<rim.length;i++){
  const a=rim[i],b=rim[(i+1)%rim.length];
  faces.push([b,a,a+innerStart,b+innerStart]);
 }
 g.mesh('Original acrylic skylight dome · estimated 4 mm shell',outer.concat(inner),faces,'#a9bcc0');
}
function roof(g,lights){
 const y=levels[4],inner=.91;
 for(let i=0;i<10;i++)for(let j=0;j<6;j++){
  const x=i*b,z=j*b;
  if(serviceRoof(i,j)){deck(g,'Roof service bay',x,x+b,z,z+b,y+1.68,.23,'#9a9d94');continue;}
  const p=[[x+.11,y,z+.11],[x+b-.11,y,z+.11],[x+b-.11,y,z+b-.11],[x+.11,y,z+b-.11]];
  const q=[[x+inner,y+1.70,z+inner],[x+b-inner,y+1.70,z+inner],[x+b-inner,y+1.70,z+b-inner],[x+inner,y+1.70,z+b-inner]];
  for(let k=0;k<4;k++){const k2=(k+1)%4;g.plate('Roof coffer · sloping concrete V-beam face',[p[k],p[k2],q[k2],q[k]],[0,-.12,0],lights?'#afb0a8':stone);}
  if(lights)for(const u of [.33,.67])for(const v of [.33,.67])dome(g,x+b*u,z+b*v,y+1.69);
 }
}
function frame(g){
 deck(g,'Lower level · building footprint',0,L,0,D,-3.76,.28,stone);
 for(let f=0;f<4;f++)for(let i=0;i<10;i++)for(let j=0;j<6;j++){
  if((f>0&&voidBay(i,j))||(f>0&&i===4&&j>=2&&j<=3))continue;
  deck(g,'Cast concrete slab · level '+(f+1),i*b,(i+1)*b,j*b,(j+1)*b,levels[f],.22,stone);
 }
 for(let f=0;f<4;f++)for(let i=0;i<=10;i++)for(let j=0;j<=6;j++){
  const x=i===0?.15:i===10?L-.15:i*b,z=j===0?.15:j===6?D-.15:j*b,y=levels[f],high=levels[f+1],h=high-y;
  const courtyardPost=(j===3&&(i===2||i===6||i===7));
  if(!courtyardPost)g.box('Exposed cast-in-place concrete column',[x,y+h/2,z],[.30,h,.30],stone);
  if(i<10&&(f===3||!((j===3)&&voidBay(i,2))))g.box('Concrete beam · east–west',[(i+.5)*b,high-.19,z],[b,.38,.30],stone);
  if(j<6&&(f===3||!(j>=2&&j<4&&(i===2||i===6||i===7))))g.box('Concrete beam · north–south',[x,high-.19,(j+.5)*b],[.30,.38,b],stone);
 }
 core(g);roof(g,false);
}
// Each two-character pair describes the openings in two half-bays, left to right.
// Chapel Street and the short return are independently read from the published elevations.
const front=[
 ['L.','..','..','..','.L','L.','.L','L.','.L','L.'],
 ['L.','MM','MM','.M','M.','HH','HH','HH','..','..'],
 ['L.','.L','L.','..','.L','ab','ab','ab','ab','ab']];
const side=[
 ['..','..','ab','ab','..','..'],['..','..','HH','HH','HH','..'],
 ['.b','a.','ab','ab','ab','..']];
const gloss=['#757479','#78797c','#77787d'];
function infill(f,u0,u1,y0,y1,code,zones){
 const w=u1-u0,h=y1-y0;
 let window=code==='.'?null:code==='a'?[0,.31,.27,.84]:code==='b'?[.69,1,.27,.84]:code==='H'?[0,1,.69,1]:code==='M'?[0,1,.32,1]:[0,1,.26,1];
 const pieces=[];
 if(window){
  const [a,b,c,d]=window;
  f.rect('Insulating glass · gallery opening',u0+w*a+.016,u0+w*b-.016,y0+h*c+.012,y0+h*d-.012,-.087,.025,zones?'#6baec0':glass);
  for(const x of [a,b])f.rect('Stainless glazing surround',u0+w*x-.019,u0+w*x+.019,y0+h*c,y0+h*d,-.066,.055,'#8f9997');
 }
 for(let band=0;band<3;band++){
  const l=band/3,r=(band+1)/3;
  if(!window){pieces.push([0,1,l,r]);continue;}
  const [a,b,c,d]=window;
  if(d<=l||c>=r){pieces.push([0,1,l,r]);continue;}
  if(c>l)pieces.push([0,1,l,c]);if(d<r)pieces.push([0,1,d,r]);
  if(a>0)pieces.push([0,a,Math.max(l,c),Math.min(r,d)]);
  if(b<1)pieces.push([b,1,Math.max(l,c),Math.min(r,d)]);
 }
 for(const [a,b,c,d] of pieces)f.rect('Folded opaque stainless sheet',u0+w*a+.009,u0+w*b-.009,y0+h*c+.008,y0+h*d-.008,-.061,.070,zones?'#b6ae96':gloss[Math.min(2,Math.floor(3*c))]);
}
function skin(g,zones){
 const boundaries=[[[0,0],[L,0],front],[[L,0],[L,D],side],[[L,D],[0,D],null],[[0,D],[0,0],null]];
 for(const [a,c,chart] of boundaries){
  const f=facade(g,a,c,true),n=Math.round(f.length/b);
  for(let i=0;i<=n;i++)f.rect('Exposed concrete facade column',Math.max(0,i*b-.15),Math.min(f.length,i*b+.15),0,levels[4],0,.30,stone);
  for(let j=1;j<=4;j++)f.rect('Exposed horizontal concrete edge',0,f.length,levels[j]-.25,levels[j],0,.30,stone);
  for(let i=0;i<n;i++){
   const u0=i*b+.16,u1=(i+1)*b-.16,mid=(u0+u1)/2;
   const recessed=chart===front&&i<2;
   if(chart){f.rect('Street level · recessed facade',u0,u1,.08,levels[1]-.27,recessed?-b:-.52,.07,zones?'#7597a7':'#71848a');
    if(!recessed)for(const x of [u0,mid,u1])f.rect('Ground-level facade framing',x-.03,x+.03,.08,levels[1]-.27,-.49,.10,'#4a5355');
   }else f.rect('Ground-floor perimeter · infill allocation unresolved',u0,u1,.08,levels[1]-.28,-.18,.08,'#9a9c95');
   for(let j=0;j<3;j++){
    const floor=3-j,low=levels[floor]+.024,hi=levels[floor+1]-.27;
    if(chart){const cells=chart[j][i];infill(f,u0,mid-.01,low,hi,cells[0],zones);infill(f,mid+.01,u1,low,hi,cells[1],zones);}
    else f.rect('Perimeter bay · individual sheet and glass allocation unresolved',u0,u1,low,hi,-.061,.07,'#a4a59e');
   }
  }
 }
 roof(g,true);
}
function detail(g,v){
 const f=facade(g,[0,0],[3,0]),n='#778084',width=2.57;
 if(v===3){
  // Two independently returned sheet edges around a narrow butt joint.
  for(const [a,b] of [[0,width/2-.008],[width/2+.008,width]]){
   f.rect('12 ga stainless sheet face',a,b,0,1.28,0,.003,n);
   for(const x of [a,b-.003])f.rect('Folded stainless edge return',x,x+.003,0,1.28,0,.061,n);
   for(const y of [0,1.277])f.rect('Top or bottom return',a,b,y,y+.003,0,.061,n);
   f.rect('Rigid insulation behind individual sheet',a+.006,b-.006,.01,1.27,-.006,.076,'#d2bb81');
  }return;
 }
 if(v===4){
  f.rect('12 ga pewter-finish stainless facing',0,width,0,1.52,.63,.003,n);
  f.rect('Folded lower return',0,width,0,.005,.63,.075,n);
  f.rect('Rigid insulation',0,width,0,1.52,.35,.075,'#d2bb81');
  f.rect('Marine plywood',0,width,0,1.52,.062,.01905,'#b98f65');
  f.rect('26 ga galvanized back facing laminated to plywood',0,width,0,1.52,-.21,.003,'#95a0a3');
  return;
 }
 const w=1.24;
 // Cut through the uninterrupted bottom portion of the 1978 typical wall panel.
 f.rect('Pewter-finish stainless panel face',0,w,.14,1.02,0,.003,n);f.rect('Folded bottom of 12 ga sheet',0,w,.138,.142,0,.065,n);
 f.rect('Rigid insulation above lower return',0,w,.144,1.015,-.004,.073,'#d2bb81');
 f.rect('Marine plywood · backing',0,w,.152,1.015,-.081,.01905,'#be996e');
 f.rect('26 ga galvanized metal facing',0,w,.159,1.015,-.101,.002,'#95a0a3');
 f.rect('Continuous structural tee · flange',0,w,.132,.140,-.057,.037,'#647275');
 f.rect('Continuous structural tee · stem',0,w,.10,.134,-.076,.006,'#647275');
 f.rect('Continuous steel angle · vertical leg',0,w,.085,.136,-.062,.006,'#748185');
 f.rect('Continuous steel angle · horizontal leg',0,w,.081,.087,-.030,.037,'#748185');
 g.box('Cast-in-place concrete floor edge at sill',[w/2,-.044,-.240],[w,.25,.30],stone);
 f.rect('Stainless sheet around underside of slab edge',0,w,.074,.079,.160,.235,n);f.rect('Stainless sheet return below slab edge',0,w,-.106,.078,.160,.004,n);
}
const yaleCase={title:'Yale Center for British Art',architect:'Louis I. Kahn',system:'Exposed concrete bay, folded stainless-steel infill and insulating glass',
sources:[drive('Architectural section and plans · two courts','1VisDooZM6E8bBevYEDAifsA7RXr1vUyW'),drive('Chapel Street and end elevations · Archweb study','1uv-6bst0UyQZjXCL37oTjjDIOTpV3tpk'),drive('Construction photograph · cast frame','14kEJ8c2WUX4PoX5vimj0ohvs-4p2_GoR'),{label:'Progressive Architecture, February 1978 · typical wall panel detail',url:'https://www.usmodernist.org/PA/PA-1978-02.pdf#page=70'},drive('Aerial photograph · skylight and service positions','1ASZ3OBrGncKEyClL6dU32kBjF9YrLMzN'),{label:'Yale · 224 skylights in groups of four',url:'https://news.yale.edu/2023/02/16/yale-center-british-art-close-public-exterior-renovations'},drive('Photograph · panel and window allocation, street frontage','1WED0HJjGMRlyQIOQAI3ST2gldDpncrfo'),
 {label:'Knight · gallery wall retrofit and conservation',url:'https://www.docomomo.pt/wp-content/uploads/2019/04/DocomomoJournal58_2018_GKnight.pdf'},
 {label:'Yale · original acrylic domes and 2025 polycarbonate replacements',url:'https://britishart.yale.edu/news-and-press/yale-center-british-art-reopen-march-2025'}],
views:[
 {title:'Twenty-foot frame around two courts',note:'Ten by six bays organize the exhibition floors and square concrete roof coffers. The two courts interrupt the slabs, and the circular stair rises in the library court. Member profiles and foundation geometry are unresolved.',source:0},
 {title:'Metal and glass set into the frame',note:'The two independently drawn facades retain different window patterns. Grey fields mark perimeter bays whose sheet schedules are unresolved. The 56 four-dome roof bays and four service cells follow the aerial image. Original acrylic domes are modeled with an estimated 4 mm shell. Yale replaced them with polycarbonate in 2025.',source:1},
 {title:'Street, gallery and roof zones',note:'Blue identifies documented windows, ochre the stainless panels, and light concrete the exposed bay outlines. The ground-floor entry recess follows the plan. Grey bays have no assigned infill schedule.',source:6},
 {title:'Folded sheets across a bay',note:'Adjacent stainless faces turn back at the sheet edges. Their narrow joint remains distinct from the larger joint against concrete. The horizontal cut resolves the return concept. Individual clip and sealant schedules remain unresolved.',source:3},
 {title:'Opaque panel in the original wall',note:'The 1978 section identifies 12 ga stainless steel, rigid insulation, marine plywood and a 26 ga galvanized facing bonded to the plywood. The model separates the original assembly. Later conservation changed the internal wall build-up.',source:3},
 {title:'Lower sill and concrete floor edge',note:'The outer sheet returns over a continuous structural tee and steel angle. The soffit sheet wraps the edge below. This is the original uninterrupted sill detail. Shop bolt spacing is unresolved.',source:3}],
build(g,v){if(v===0)return frame(g);if(v===1||v===2)return skin(g,v===2);detail(g,v);}}

for (const stage of [1,2]) yaleCase.views[stage].direction=[1,.62,-1.4];
export default yaleCase;
