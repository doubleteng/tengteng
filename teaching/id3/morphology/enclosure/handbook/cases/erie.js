import {facade,deck,slab,iBeam,drive} from './drawing-geometry.js';
const colors={r:'#ac8073',s:'#d9bc91',w:'#d7d4c8',g:'#92969b',v:'#62818c',m:'#4e5558'};
const L=38.10,D=13.61,H=14.3764;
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
function sectionPlate(g,name,runs,y,t,c){
 for(const [x0,x1,z0,z1] of runs)if(x1>x0&&z1>z0)deck(g,name,x0,x1,z0,z1,y,t,c);
}
function courtRoofs(g,skin){
 const color=skin?'#b6b8aa':'#b1afa3',w=(x)=>(x-100)*L/729,d=z=>D-(866-z)*D/260;
 const west=[[103,661],[148,661],[148,606],[260,606],[260,716],[263,716],[263,866],[103,866]];
 const east=[[645,607],[809,607],[809,654],[827,654],[829,866],[645,866]];
 for(const [name,ring,y] of [['West rooftop play court',west,9.779],['East side-room roof',east,10.0838]])
  slab(g,name,ring.map(([x,z])=>[w(x),d(z)]),y,skin?.08:.32,color);
 deck(g,'Raised gym roof',8.17,28.5,.15,D-.15,13.91,skin?.10:.18,color);
}
function frame(g){
 const c='#afada3',steel='#56676d',back=.29,front=D-.30;
 // The 125-foot street edge and corners register the independent floor drawings.
 sectionPlate(g,'Ground slab and recessed street entry',[[.29,2.9,3.55,front],[2.9,L-.29,back,front]],0,.20,c);
 // The white, unhatched area on the second-floor plan is the open entry volume.
 sectionPlate(g,'Second floor around open entrance and east stair',[
  [.29,2.48,6.07,front],[2.48,7.42,back,3.04],[2.48,4.90,5.70,6.07],
  [7.42,30.4,back,front],[30.4,36.93,back,2.60],[30.4,36.93,5.75,front],[36.93,L-.29,back,front]
 ],3.0734,.20,c);
 // Gym-floor trace follows the re-entrant corners at the adjoining school and the two circulation holes.
 const wx=x=>(x-75)*L/750,wz=z=>(z-657)*D/273;
 const tiles=[[78,126,720,927],[126,133,659,927],[133,171,659,670],[133,171,712,927],
  [171,635,659,927],[635,698,660,928],[698,806,660,718],[698,809,762,928],[809,824,712,928],[806,809,712,718]];
 sectionPlate(g,'Gym floor and side rooms around two stair and lift openings',tiles.map(([x,u,z,v])=>[Math.max(back,wx(x)),Math.min(L-.29,wx(u)),Math.max(back,wz(z)),Math.min(front,wz(v))]),6.2992,.20,c);
 courtRoofs(g,false);
 for(const x of [.15,8.17,18.35,28.5,L-.15])for(const z of [.46,D-.46]){
  const ht=x===18.35?6.2992:(x===8.17||x===28.5)?13.85:(x<8.17?9.779:10.0838);
  g.wideFlange('Steel frame support · section size indicative',[x,0,z],[x,ht,z],.21,.21,.010,.015,steel);
 }
 for(const z of [.46,D-.46]){
  for(const y of [2.7234,5.9492])iBeam(g,'Steel floor-edge beam',.2,L-.2,y,z,.29,.16);
  iBeam(g,'Deep girder at raised gym roof',8.17,28.5,12.64,z,1.1,.24);
  for(const [a,b,y] of [[.15,8.17,9.779],[28.5,L-.15,10.0838]])iBeam(g,'Court floor or side-room roof edge girder',a,b,y-.69,z,.37,.18);
 }
 for(const y of [3.0734,6.2992])for(const x of [8.17,18.35,28.5])
  g.wideFlange('Cross beam between drawn framing lines · section estimated',[x,y-.35,.46],[x,y-.35,D-.46],.17,.30,.008,.012,steel);
 for(let j=0;j<=8;j++){
  const x=8.17+(28.50-8.17)*j/8;
  g.wideFlange('Gym roof · transverse roof framing above the clear court, spacing proportional',[x,13.62,.46],[x,13.62,D-.46],.14,.22,.008,.012,steel);
 }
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
 {label:'Architectural Record · structural framing and windows',url:'https://www.architecturalrecord.com/articles/7286-erie-elementary-charter-school'},drive('Architect · second floor over entry','1mjzsiUbFzWvAy-x6qRvQnKTIe52aF1gk'),drive('Architect · ground-floor plan','1I1ux3hHGZTBxk4BT7XIi1ojCp4TxHAtH'),drive('Photograph · gym roof framing','19GHSHmwRJnZm1UC11_elzTXJ3gHxIIHq'),drive('Architect · roof court and side-room roofs','1111dBlrBj-mnBmwJVTrCdcup_T4fttIi')],
views:[
 {title:'Gym over classroom floors',note:'The longitudinal section locates the double-height west entry, raised central gym and lower roof levels. The plans set stair openings and roof setbacks. Roof framing orientation follows the gym photograph. Steel sections, brace elevations and foundations remain unresolved.',source:3},
 {title:'Three exposed elevations',note:'The long elevation and the two returns use separate panel schedules. Recessed glazing and the upper play-court screens interrupt the stack. The two lower roof planes flank the raised gym. The fourth side meets the existing school.',source:1},
 {title:'Opaque panels, glass and open court',note:'Sand marks opaque concrete, blue marks low-e glazing, and orange marks mesh-protected openings at the roof court. The joint layout follows the addition elevations.',source:1},
 {title:'Three panels at a staggered joint',note:'Two lower panels meet below a continuous upper unit. The recess follows the joint photograph. Sealant, bearing pads and their internal profiles are unresolved.',source:7},
 {title:'Precast head and recessed window',note:'The section separates the polished concrete head, its stepped return and the recessed low-e window. Glazing is displaced for inspection. Concrete reinforcement and opaque insulation specifications remain unresolved.',source:2},
 {title:'Window and panel at the steel edge',note:'The drawn cut locates the glazing head below the precast return and the steel section beside the floor. The concealed plate or insert connecting concrete to steel is unresolved.',source:2}],
build(g,v){if(v===0)return frame(g);if(v===1||v===2){field(facade(g,[L,D],[0,D],true),street,[72,696,70,313],v===2,'long elevation');field(facade(g,[0,D],[0,0],true),main,[538,713,58,297],v===2,'front return');field(facade(g,[L,0],[L,D],true),rear,[65,230,74,292],v===2,'back return');courtRoofs(g,true);return;}if(v===3)return seam(g);opening(g,v===4);}}
