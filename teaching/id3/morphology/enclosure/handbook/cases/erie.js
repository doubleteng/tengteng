import {facade,deck,iBeam,drive} from './drawing-geometry.js';
const colors={r:'#ac8073',s:'#d9bc91',w:'#d7d4c8',g:'#92969b',v:'#62818c',m:'#4e5558'};
const L=38.10,D=13.61,H=14.22;
// Boundaries digitized independently from the three architect's elevation drawings.
// The tall lower solids have a horizontal lift joint where it is visible on the elevation.
const street=[
 [70,98,[[72,77,'r'],[77,197,'s'],[197,373,'g'],[373,548,'s'],[548,692,'g'],[692,696,'s']]],
 [98,146,[[72,213,'w'],[213,314,'m'],[314,430,'r'],[430,532,'m'],[532,696,'w']]],
 [146,203,[[72,85,'g'],[85,197,'v'],[197,330,'s'],[330,415,'v'],[415,548,'g'],[548,683,'v'],[683,696,'r']]],
 [203,291,[[72,213,'r'],[213,314,'v'],[314,430,'w'],[430,532,'v'],[532,696,'s']]],
 [291,313,[[72,77,'w'],[77,197,'w'],[197,373,'g'],[373,548,'r'],[548,696,'g']]]];
const main=[[58,85,[[538,713,'r']]],[85,132,[[538,581,'w'],[581,650,'m'],[650,713,'s']]],[132,188,[[538,713,'g']]],[188,277,[[561,602,'s'],[602,699,'v'],[699,713,'r']]],[277,297,[[561,713,'g']]]];
const rear=[[74,99,[[65,230,'s']]],[99,141,[[65,230,'g']]],[141,193,[[65,230,'r']]],[193,249,[[65,97,'s'],[97,143,'v'],[143,230,'w']]],[249,273,[[65,97,'s'],[97,143,'v'],[143,196,'w']]],[273,292,[[65,196,'r']]]];
function field(f,rows,bounds,zones,face){
 const [x,u,top,base]=bounds;
 for(const [a,b,runs] of rows)for(const [l,r,k] of runs){
  const x0=(l-x)*f.length/(u-x),x1=(r-x)*f.length/(u-x),y0=(base-b)*H/(base-top),y1=(base-a)*H/(base-top);
  const screen=k==='m', window=k==='v',name=screen?'Roof play court · open steel screen':window?'Low-e glazing':'Polished precast concrete';
  let color=zones?(screen?'#e99860':window?'#66a8ba':'#c9c4ab'):colors[k];
  if(screen){
    const lines=Math.max(2,Math.round((y1-y0)/.11));
    for(let k=1;k<lines;k++){
      const yy=y0+k*(y1-y0)/lines;
      f.rect('Open court screen · indicative wire spacing',x0+.015,x1-.015,yy-.004,yy+.004,-.14,.009,color);
    }
  }else f.rect(name+' · '+face,x0+.018,x1-.018,y0+.014,y1-.014,window?-.14:0,window?.035:.29,color);
  if(window||screen){const divisions=Math.max(2,Math.round((x1-x0)/(screen?.78:1.4)));for(let i=1;i<divisions;i++){const at=x0+i*(x1-x0)/divisions;f.rect(screen?'Play court screen upright':'Window mullion',at-.025,at+.025,y0,y1,-.115,.06,'#3b4549');}
   if(!screen&&y1-y0>4)f.rect('Glazing transom',x0,x1,(y1+y0)/2-.025,(y1+y0)/2+.025,-.115,.06,'#3b4549');
  } else if(a===203){f.rect('Panel lift joint',x0+.02,x1-.02,(y1+y0)/2-.014,(y1+y0)/2+.014,.002,.005,'#706d66');}
 }
}
function frame(g){
 const c='#afada3', steel='#56676d', ys=[0,3.02,6.25];
 for(const [i,y] of ys.entries()){
  // West and east stair wells are cropped out of the deck.
  deck(g,'Level '+(i+1)+' · long street edge',.29,L-.29,3.3,D-.30,y,.20,c);
  for(const [x,u] of [[.29,2.9],[4.9,31.2],[37.3,L-.29]])deck(g,'Level '+(i+1)+' · deck beside stairs',x,u,.29,3.3,y,.20,c);
  for(const [x,u] of [[2.9,4.9],[31.2,37.3]])deck(g,'Landing beside stair void',x,u,2.7,3.3,y,.20,c);
 }
 deck(g,'Upper west playground support',0,8.17,0,D,9.7,.32,c);deck(g,'Upper east side room roof',28.50,L,0,D,9.95,.32,c);
 deck(g,'Roof over double-height gym',8.17,28.5,0,D,13.9,.18,c);
 for(const x of [.15,8.17,18.35,28.5,L-.15])for(const z of [.46,D-.46]){
  const ht=(x===18.35?6.25:(x===8.17||x===28.5)?13.85:9.75);
  g.box('Steel frame support · longitudinal section',[x,ht/2,z],[.21,ht,.21],steel);}
 for(const z of [.46,D-.46])for(const y of [2.67,5.9])iBeam(g,'Steel floor-edge beam',.2,L-.2,y,z,.29,.16);
 for(const z of [.46,D-.46])iBeam(g,'Deep beam at raised gym roof',8.17,28.5,12.78,z,1.1,.24);
}
function seam(g){
 const f=facade(g,[0,0],[6,0]);
 f.rect('Lower panel · grey concrete',0,2.6,0,1.85,0,.29,colors.g);f.rect('Lower panel · red concrete',2.62,6,0,1.85,0,.29,colors.r);
 f.rect('Upper panel · continuous white concrete',.10,5.91,1.88,3.86,0,.29,colors.w);
}
function opening(g,explode){
 const f=facade(g,[0,0],[2.35,0]);
 f.rect('Polished architectural precast head',0,2.35,2.11,2.75,0,.29,colors.w);
 f.rect('Precast head return',0,2.35,2.06,2.11,-.13,.16,colors.w);
 f.rect('Polished precast sill',0,2.35,-.45,0,0,.29,colors.g);
 const z=explode?.58:-.145;
 f.rect('Low-e glazing · assembly envelope',.07,2.28,.07,2.04,z,.03,colors.v);
 for(const x of [.01,2.28])f.rect('Glazing jamb',x,x+.06,0,2.10,z+.018,.09,'#3e484b');
 for(const y of [0,2.04])f.rect('Glazing head or sill',.01,2.34,y,y+.06,z+.018,.09,'#3e484b');
 if(!explode){iBeam(g,'Steel floor edge at panel head',0,2.35,2.28,-.43,.26,.15);deck(g,'Floor deck adjoining frame',0,2.35,-1.03,-.29,2.55,.12);}
}
export default {title:'Erie Elementary Charter School Addition',architect:'John Ronan Architects',system:'Polished precast concrete, low-e glazing and court screens',
sources:[
 {label:'John Ronan Architects · project and construction',url:'https://www.jrarch.com/erie-elementary-charter-school-10'},
 drive('Architect · long street elevation','16ZcnHCBY5Jo8ngqLqgfjisgC1LO7L_ej'),
 drive('Architect · precast wall sections','1_JsWdYbri-jz41FAgxBIkA1HHL7WfdDd'),
 drive('Architect · longitudinal section','1O0ipmx_f1DI4EWIM-_Sv073Lmhr3UR-a'),
 drive('Architect · third floor and gym plan','1O-i-MaSEaXI8p95E9RsgS4nhmdTE8kki'),
 drive('Architect · front elevation','1O_O-ShQ6FcdZaWsh-cUE1pKguHc_sakC'),drive('Architect · rear elevation','10qwXDR6xLVffibPfgZAER0En4jN37ru0'),
 drive('Construction photograph · T-joint','11hvQy3XmfY6yEgh4dTa_BASz68BWEUcw'),
 {label:'Architectural Record · structural framing and windows',url:'https://www.architecturalrecord.com/articles/7286-erie-elementary-charter-school'}],
views:[
 {title:'Gym over classroom floors',note:'The longitudinal section locates two lower decks, the raised central gym roof and two lower roof levels. The steel brace frame is documented. Brace elevations and concealed framing are unresolved.',source:3},
 {title:'Three exposed elevations',note:'The long elevation and the two returns use separate panel schedules. Recessed glazing and the upper play-court screens interrupt the stack. The two lower roof planes flank the raised gym. The fourth side meets the existing school.',source:1},
 {title:'Opaque panels, glass and open court',note:'Sand marks opaque concrete, blue marks low-e glazing, and orange marks mesh-protected openings at the roof court. The joint layout follows the addition elevations.',source:1},
 {title:'Three panels at a staggered joint',note:'Two lower panels meet below a continuous upper unit. The recess follows the joint photograph. Sealant, bearing pads and their internal profiles are unresolved.',source:7},
 {title:'Precast head and recessed window',note:'The section separates the polished concrete head, its stepped return and the recessed low-e window. Glazing is displaced for inspection. Concrete reinforcement and opaque insulation specifications remain unresolved.',source:2},
 {title:'Window and panel at the steel edge',note:'The drawn cut locates the glazing head below the precast return and the steel section beside the floor. The concealed plate or insert connecting concrete to steel is unresolved.',source:2}],
build(g,v){if(v===0)return frame(g);if(v===1||v===2){field(facade(g,[L,D],[0,D],true),street,[72,696,70,313],v===2,'long elevation');field(facade(g,[0,D],[0,0],true),main,[538,713,58,297],v===2,'front return');field(facade(g,[L,0],[L,D],true),rear,[65,230,74,292],v===2,'back return');deck(g,'Raised gym roof',8.17,28.5,0,D,13.91,.17,'#b6b8aa');
deck(g,'Rooftop playground surface',0,8.17,0,D,9.71,.08,'#b2af9c');
deck(g,'Lower east roof',28.5,L,0,D,9.96,.08,'#aaafa3');return;}if(v===3)return seam(g);opening(g,v===4);}}
