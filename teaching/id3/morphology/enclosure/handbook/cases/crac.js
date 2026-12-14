import {concreteFlight} from './stair-flight.js';
const concrete='#aba99f', metal='#a5aaa8', dark='#434e50', glass='#98b5bd', yellow='#f1b718';
const story=34*5/67, bay=5/67, len=267*bay, dep=145*bay;

// Coordinates read from the typical office plan and transverse section.
function annexRoof(g){
  g.box('Entrance wing roof · volume visible in the transverse section',[len*.605,story,-1.53],[len*.53,.13,3.06],concrete);
}
function frame(g) {
  annexRoof(g);
  const openings=[[217,112,245,163],[276,139,304,168],[363,169,392,193]];
  const cx=x=>(x-127)*bay,cz=z=>(254-z)*bay;
  for(let n=0;n<=7;n++){
    const holes=n===0?[]:n===7?[openings[1]]:openings;
    const ys=[109,...new Set(holes.flatMap(r=>[r[1],r[3]])),254].sort((a,b)=>a-b);
    for(let k=1;k<ys.length;k++){
      const z0=ys[k-1],z1=ys[k],z=(z0+z1)/2;
      const cuts=holes.filter(r=>r[1]<z&&r[3]>z).sort((a,b)=>a[0]-b[0]);
      let start=127;
      for(const [end,next] of [...cuts.map(r=>[r[0],r[2]]),[394,394]]){
        if(end>start)g.box(n===7?'Concrete roof slab with lift overrun opening':'Concrete floor around two stairs and lift shaft',[cx((start+end)/2),n*story,cz(z)],[(end-start)*bay,.15,(z1-z0)*bay],concrete);
        start=next;
      }
    }
    if(n<6)for(const [x,z,dx,dz] of [[217,112,28,51],[363,169,29,24]]){
      const y=n*story,split=x+dx/2,end=z+dz*.77,far=z+dz;
      if(x===363){
        // East stair runs parallel to the long elevation.
        const turn=cx(x+dx-8),from=cx(x),middle=cz(z+dz/2),mid=y+story/2;
        const rotated={plate:(n,points,t,c)=>g.plate(n,points.map(([z,y,x])=>[x,y,z]),[t[2],t[1],t[0]],c)};
        concreteFlight(rotated,'East stair · lower flight',cz(far),middle-.02,from,turn,y,mid,Math.ceil(story/.36),.12,concrete);
        concreteFlight(rotated,'East stair · return flight',middle+.02,cz(z),turn,from,mid,y+story,Math.ceil(story/.36),.12,concrete);
        g.box('East half landing',[(turn+cx(x+dx))/2,mid-.06,middle],[8*bay,.12,dz*bay],concrete);
        continue;
      }
      const flight=(name,xl,xr,z0,z1,low,high)=>g.plate(name,[[cx(xl),low,cz(z0)],[cx(xr),low,cz(z0)],[cx(xr),high,cz(z1)],[cx(xl),high,cz(z1)]],[0,-.09,0],concrete);
      concreteFlight(g,'Concrete stair · first stepped flight, risers indicative',cx(x),cx(split-.25),cz(z),cz(end),y,y+story/2,Math.ceil(story/.36),.12,concrete);
      flight('Concrete half landing',x,x+dx,end,far,y+story/2,y+story/2);
      concreteFlight(g,'Concrete stair · return stepped flight, risers indicative',cx(split+.25),cx(x+dx),cz(end),cz(z),y+story/2,y+story,Math.ceil(story/.36),.12,concrete);
    }
  }
  for(const z of [113,167,196,249])for(const x of [158,187,216,246,275,304,334,363]){
    // Two posts on the northern corridor line are integrated in the circulation enclosures.
    if(z===167&&(x===246||x===275))continue;
    g.box(z===113||z===249?'Existing balcony-line concrete post':'Existing office/corridor concrete post',[cx(x),3.5*story,cz(z)],[2.4*bay,7*story,6*bay],'#858b84');
  }
  for(const x of [276,290,304])g.box('Lift shaft wall around the paired wells',[cx(x),3.5*story,cz(153.5)-.0325],[.13,7*story,29*bay-.065],concrete);
  g.box('Lift shaft back wall',[cx(290),3.5*story,cz(139)],[28*bay,7*story,.13],concrete);
  for(const [xl,xr,zl,zr] of [[.55,.57,.12,.61],[.93,.95,.12,.61],[.57,.93,.12,.14],[.57,.93,.59,.61]])
    g.box('Rooftop headhouse wall · envelope proportional to sections',[(xl+xr)*len/2,7*story+.63,dep-(zl+zr)*dep/2],[(xr-xl)*len,1.26,(zr-zl)*dep],concrete);
  g.box('Headhouse roof',[.75*len,7*story+1.32,.635*dep],[.40*len,.14,.49*dep],concrete);
  for(const x of [-.09,len+.07]) for(const [a,b] of [[-4,62],[82,148]])
    g.box('Existing concrete end wall',[x,3.5*story,dep-(a+b)*bay/2],[.28,7*story,(b-a)*bay],concrete);
}
const front=[[.043,.15,.29],[.070,.166,.266,.357,.466,.574,.686,.812],[.094,.195,.292,.365,.502,.581,.693,.779,.915],
 [.043,.155,.30,.393,.466,.606,.722,.812,.90],[.097,.191,.253,.361,.498,.585,.722,.783,.921],[.069,.18,.253,.39,.474,.611,.668,.812,.895]];
const back=[[.045,.175,.34,.49,.69,.86],[.088,.22,.37,.57,.74,.90],[.050,.17,.32,.52,.70,.86],[.070,.20,.37,.57,.73,.91],[.045,.17,.33,.51,.69,.86],[.087,.21,.37,.56,.74,.905]];
function longFace(g,atBack,zones) {
 const width=len+1.20, z=atBack?dep+.6:-.6, s=atBack?1:-1;
 const block=(name,x0,x1,y0,y1,d,offset,c)=>{if(x1>x0&&y1>y0)g.box(name,[(x0+x1)/2-.6,(y0+y1)/2,z+offset*s],[x1-x0,y1-y0,d],c)};
 for (let n=0;n<6;n++) {
   const low=(n+1)*story,high=low+story-.022;
   let start=0;
   for(const rel of (atBack?back:front)[n]){
     const x=rel*width,w=atBack?.39:.57;
     if(x>start)block('Ribbed, insulated wall field',start,x,low,high,.20,0,zones?'#b8814d':metal);
     block('Aluminium-framed triple glazing',x,x+w,low+story*.24,high,.04,.09,zones?'#37929e':glass);
     block('Dark spandrel below window',x,x+w,low,low+story*.24,.08,.09,dark);
     if(!atBack)block('Site-installed yellow aluminium sun visor',x-.012,x+.012,low+.01,high,.40,.21,yellow);
     start=x+w;
   }
   block('Timber cassette with profiled finish',start,width,low,high,.20,0,zones?'#b8814d':metal);
 }
}
function envelope(g,zones){
 longFace(g,false,zones);longFace(g,true,zones);
 for(let n=0;n<6;n++) for(const x of [-.6,len+.6]){
   const edge=(n%2?.49:.44)*(dep+1.2)-.60,w=.095*dep, low=(n+1)*story;
   for(const [a,b,c] of [[-.6,edge,metal],[edge,edge+w,dark],[edge+w,dep+.60,metal]])
     g.box(c===dark?'End elevation · staggered ribbon':'End elevation · metal cassette',[x,low+story*.5,(a+b)/2],[.16,story-.025,b-a],zones&&c===metal?'#b8814d':c);
 }
 // Terminate the roof finish at the lift and stair enclosure.
 const left=.55*len,right=.95*len,near=.39*dep,far=.88*dep;
 for(const [a,b,c,d] of [[-.6,left,-.6,dep+.6],[right,len+.6,-.6,dep+.6],[left,right,-.6,near],[left,right,far,dep+.6]])
   g.box('Flat insulated roof around stair and lift',[(a+b)/2,story*7+.15,(c+d)/2],[b-a,.17,d-c],'#abae9e');
 annexRoof(g);
 g.box('Existing low entrance wing · volume at section', [len*.69,.49*story,-2.0],[len*.54,.98*story,3.1],'#c3bfa7');
 g.box('Entrance fascia · yellow perforated aluminium', [len*.69,.87*story,-3.58],[len*.54,.26*story,.045],yellow);
}
const path=[[0,0],[.018,0],[.035,.05],[.044,.05],[.060,0],[.113,0],[.129,.05],[.157,.05],[.176,0],[.211,0],[.251,.05],[.259,.05],[.277,0],[.338,0],[.353,.05],[.364,.05],[.385,0],[.423,0],[.442,.05],[.475,.05],[.494,0],[.539,0],[.555,.05],[.565,.05],[.585,0],[.617,0],[.66,.05],[.668,.05],[.687,0],[.714,0]];
function folded(g,x,y,z,h,name){
 let points=path.map(([a,b])=>[x+a,y,z+b]);let verts=points.concat(points.map(p=>[p[0],p[1]+h,p[2]]));let f=[];
 for(let j=0;j<points.length-1;j++)f.push([j,j+1,j+points.length+1],[j,j+points.length+1,j+points.length]);
 g.mesh(name,verts,f,metal);
}
function detail(g,v) {
 if(v===3) {
   for(const [x,n] of [[0,'Left profiled sheet'],[.70,'Right profiled sheet · overlapping edge']])folded(g,x,0,0,1.25,n);
   g.box('Horizontal timber batten behind both sheets',[.70,.64,-.019],[1.40,.063,.038],'#b68556');
   return;
 }
 const shift=v===4?.095:0,w=1.40,h=1.14;
 for(const x of [0,.70])folded(g,x,0,shift*3,h,'Aluzinc-coated profiled metal · 50 mm relief');
 for(const y of [.19,.95])g.box('38 × 63 mm horizontal counter-batten',[w/2,y,-.019+shift*2],[w,.063,.038],'#b7916b');
 for(const x of [.0315,.70,1.3685])g.box('38 × 63 mm vertical batten',[x,h/2,-.057+shift],[.063,h,.038],'#a9825b');
 g.box('Fibre-cement sheathing · 14 mm',[w/2,h/2,-.083],[w,h,.014],'#a9ada9');
 for(const x of [.024,.70,1.376])g.box('Prefabricated timber cassette stud',[x,h/2,-.190-shift],[.048,h,.20],'#c39971');
 for(const x of [.362,1.038])g.box('200 mm mineral wool infill',[x,h*.46,-.190-shift],[.628,h*.91,.20],'#c8b77d');
 g.box('Polyethylene vapour-control layer',[w*.5,h*.45,-.292-shift*2],[w,h*.88,.002],'#e2c584');
 if(v===5){
   g.box('Existing balcony slab at cassette support',[.7,.04,-.78],[1.80,.17,.94],concrete);
   g.box('Existing reinforced concrete perimeter column',[.70,.65,-.96],[.27,1.50,.36],'#a29f96');
   g.box('Steel reinforcement from existing column to cassette · position only',[.70,.45,-.604],[.065,.07,.625],'#636d72');
   g.box('Steel return at facade fixing position',[.70,.47,-.304],[.11,.14,.025],'#636d72');
 }
}
export default {
 title:'CRAC Building',architect:'URBAN architectes + Lejuste Architecte',system:'Prefabricated timber retrofit cassettes',
 sources:[
  {label:'Architect · typical floor plan',url:'https://drive.google.com/open?id=150hDRnoQndpbJx-T4WVtlnq9wl2S273M'},
  {label:'Architect · four elevations',url:'https://drive.google.com/open?id=1Xhn8AOvq4FZUdt7_igzr809LF_l4i1Ca'},
  {label:'Architect · cassette jamb and folded profile, sheet 06',url:'https://drive.google.com/open?id=1pGtyzqI4ML9_Ud0l_fY3yswgX1_c3Qxi'},
  {label:'MBS · factory-built cassettes and installation',url:'https://machielsbuildingsolutions.be/fr/project/namur-renovation-immeuble-de-bureaux-crac/'},
  {label:'Architect · transverse section',url:'https://drive.google.com/open?id=1d5MtU4RZ12OosIzvmEexXB7TcLEA_jsW'},
  {label:'Architect · installation sequence',url:'https://drive.google.com/open?id=1_7asm_2qz3RSrINVEhhMsEXLGSsC43Yk'},
  {label:'Infosteel · existing concrete structure and engineer EURECA',url:'https://www.infosteel.eu/fr/projet-acier/208-magazines/4277-nieuwe-gevels-voor-het-crac-in-jambes'}],
 views:[
 {title:'Existing concrete office block',direction:[0.78,0.55,-1.6],note:'The typical plan resolves four principal rows of concrete posts, paired lift wells and two stairs. The roof headhouse and entrance-wing roof follow the sections. Beam sizes, foundations and annex supports remain unresolved.',source:0},
 {title:'A new perimeter outside the balconies',direction:[0.78,0.55,-1.6],note:'All four tower faces follow the elevation sheet. Window positions at the rear and the entrance wing depth are proportional to the small drawing. Cassette boundaries behind continuous metal are unresolved.',source:1},
 {title:'Solid wall, windows and solar control',direction:[0.78,0.55,-1.6],note:'Ochre marks insulated wall fields, blue marks glazing, and yellow marks site-installed window fins and the entrance. Dark spandrels interrupt the glazing at each storey.',source:1},
 {title:'Adjacent folded sheets',direction:[0.74,0.44,1.3],note:'The asymmetric 50 mm-deep ribs repeat at 700 mm of effective cover. The end folds overlap on a horizontal batten. The larger transportable timber cassette carries several of these sheets.',source:2},
 {title:'Through the timber cassette',direction:[1.1,0.65,1.45],note:'Outside to inside, the section gives folded steel, crossed timber battens, fibre cement, 200 mm of mineral wool in a timber frame, and polyethylene. Layers separate along the wall normal for inspection.',source:2},
 {title:'From cladding to the old structure',direction:[1.5,0.65,1],note:'Battens carry the sheet to the timber cassette. The jamb detail locates the metal reinforcement and facade fixing across the service space at the existing concrete column. Its section, welds and anchors are undimensioned.',source:2}],
 build(g,v){if(v===0)return frame(g);if(v===1||v===2)return envelope(g,v===2);detail(g,v)}
};
