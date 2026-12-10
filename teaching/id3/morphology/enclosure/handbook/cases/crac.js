const concrete='#aba99f', metal='#a5aaa8', dark='#434e50', glass='#98b5bd', yellow='#f1b718';
const story=34*5/67, bay=5/67, len=267*bay, dep=145*bay;

// Coordinates read from the typical office plan and transverse section.
function annexRoof(g){
  g.box('Entrance wing roof · volume visible in the transverse section',[len*.69,story,-2.0],[len*.54,.13,3.10],concrete);
}
function frame(g) {
  annexRoof(g);
  for(let n=0;n<=7;n++){
    const boxes=n===0||n===7?[[127,109,394,254]]:[
      [127,109,218,254],[218,109,245,111],[218,173,245,254],[245,109,276,254],
      [276,109,302,137],[276,168,302,254],[302,109,394,254]];
    for(const [x,z,u,v] of boxes)
      g.box(n===7?'Concrete roof slab':'Office floor slab with stair and lift openings',[(x+u-254)*bay/2,n*story,(z+v-218)*bay/2],[(u-x)*bay,.15,(v-z)*bay],concrete);
  }
  for(const z of [113,249]) for(const x of [158,187,216,246,275,304,334,363])
    g.box('Concrete post on existing balcony line',[(x-127)*bay,3.5*story,(z-109)*bay],[2.4*bay,7*story,6*bay],'#858b84');
  for(const x of [-.09,len+.07]) for(const [a,b] of [[-4,62],[82,148]])
    g.box('Existing concrete end wall',[x,3.5*story,(a+b)*bay/2],[.28,7*story,(b-a)*bay],concrete);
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
 g.box('Flat insulated roof', [len/2,story*7+.04,dep/2],[len+1.2,.17,dep+1.2],'#abae9e');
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
  {label:'Architect · installation sequence',url:'https://drive.google.com/open?id=1_7asm_2qz3RSrINVEhhMsEXLGSsC43Yk'}],
 views:[
 {title:'Existing concrete office block',direction:[0.78,0.55,-1.6],note:'The typical plan records two lines of eight perimeter posts, end walls and two floor openings. Storey heights follow the transverse section. The section locates the entrance-wing roof. Interior beams, foundations and annex supports remain unresolved.',source:0},
 {title:'A new perimeter outside the balconies',direction:[0.78,0.55,-1.6],note:'All four tower faces follow the elevation sheet. Window positions at the rear and the entrance wing depth are proportional to the small drawing. Cassette boundaries behind continuous metal are unresolved.',source:1},
 {title:'Solid wall, windows and solar control',direction:[0.78,0.55,-1.6],note:'Ochre marks insulated wall fields, blue marks glazing, and yellow marks site-installed window fins and the entrance. Dark spandrels interrupt the glazing at each storey.',source:1},
 {title:'Adjacent folded sheets',direction:[0.74,0.44,1.3],note:'The asymmetric 50 mm-deep ribs repeat at 700 mm of effective cover. The end folds overlap on a horizontal batten. The larger transportable timber cassette carries several of these sheets.',source:2},
 {title:'Through the timber cassette',direction:[1.1,0.65,1.45],note:'Outside to inside, the section gives folded steel, crossed timber battens, fibre cement, 200 mm of mineral wool in a timber frame, and polyethylene. Layers separate along the wall normal for inspection.',source:2},
 {title:'From cladding to the old structure',direction:[1.5,0.65,1],note:'Battens carry the sheet to the timber cassette. The jamb detail locates the metal reinforcement and facade fixing across the service space at the existing concrete column. Its section, welds and anchors are undimensioned.',source:2}],
 build(g,v){if(v===0)return frame(g);if(v===1||v===2)return envelope(g,v===2);detail(g,v)}
};
