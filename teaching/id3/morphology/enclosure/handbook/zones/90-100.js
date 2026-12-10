import {registered,spec,block,sectionAlong,roundFix} from './four-drawing-tools.js';
const drawing='https://drive.google.com/open?id=1otvjrTcL1TItTiS76k-9BiKLmc1Whv-s';
const section='https://drive.google.com/open?id=1IhYzD5wvDkNCz7YrMho3j0K6zmQ0bL-T';
const project='https://www.architecturalrecord.com/articles/18289-the-bend-wraps-an-adapted-winnipeg-warehouse-adding-apartments-and-defining-public-space';
const gauge='https://ibhs.org/guidance/ricowi-roof-guide-metal-flashing/';
const pt=([x,z])=>[(x-450)*.131,(z-280)*.131];
const a=pt([749,116]),b=pt([821,144]),W=Math.hypot(b[0]-a[0],b[1]-a[1]);
const H=11.8,storeys=4,height=H/storeys,pieces=17,projection=.2032,t=.000607;
const stock=88*.0254,bays=Math.ceil(W/stock),endWidth=(W-(bays-2)*stock)/2;
const cuts=[0,...Array.from({length:bays-1},(_,i)=>endWidth+i*stock),W];
const estimated=txt=>spec('estimated',txt,drawing);
const flashing=spec('drawing','8 in (203 mm) projection. The brake-formed steel uses 7 ft 4 in stock. The pitch and length wrapped at the two terminal corners are proportional.',project);
const steelGauge=spec('estimated','24 gauge (0.61 mm) steel teaching sample, selected from the IBHS thickness table. The project gauge is unpublished.',gauge);
export default {
 label:'Street-end screen · levels 2–5',...registered(a,b,3.7),
 extent:[0,W,0,H],skin:[-.48,.44],focus:[cuts[2],1.48],detail:[2.4,1.75],source:drawing,
 note:'The narrow end of the angled wing has a blind metal screen above its open base. The architect’s sheet gives an 8 in brake shape, interleaving ends, a stiffening clip and a 17-part example. The 7 ft 4 in coil-length strips are fitted to the full middle band shown in the end photograph. Actual gauges, carrier spacing and the concealed weathering wall are unpublished.',
 captions:{
  3:"Each of the 17 strips ends independently. Alternating end lengths stagger the seams and interleave where the screen turns a corner.",
  4:"The brake-formed steel projects 8 in from its carrier. Open space separates the strips from the occupied wall; the 0.61 mm sheet gauge and concealed backing are indicative.",
  5:"The folded back of each strip bears on a stiffening clip. The clip transfers its load to the vertical carrier and on to the floor-edge receiver, whose section and fasteners are reconstructed."
 },
 build(z){
  const frame=spec('drawing','Level changes follow Section 01. Floor thickness 190 mm is proportional to the section.',section);
  for(let k=0;k<=storeys;k++){
   const v=k*height;
   block(z,'primary','floor-'+k,'Floor slab at street-end screen',frame,0,W,v-.19,v,-.88,0,'#c6c3b9');
   block(z,'secondary','rim-'+k,'Perimeter receiver at floor line',estimated('120 × 70 mm indicative receiver; attachment to the floor edge is not detailed.'),0,W,v-.13,v-.01,0,.07,'#53636a');
  }
  for(let k=0;k<storeys;k++){
   block(z,'backing','backwall-'+k,'Occupied wall behind open flashings',spec('estimated','80 mm display envelope for an unscheduled backing assembly. The source section shows its position only.',section),0,W,height*k,height*(k+1)-.19,-.085,-.005,'#898a80');
  }
  for(let k=0;k<storeys;k++)for(let c=0;c<bays;c++){
   const id='screen-'+(k+2)+'-'+(c+1),u=cuts[c],bay=cuts[c+1]-u,y=k*height;
   for(const x of [u+.13,u+bay-.13]){
    block(z,'support',id,'Vertical carrier at module edge',estimated('Folded vertical support; 55 × 70 mm envelope and 130 mm setback from the end are illustrative.'),x-.0275,x+.0275,y-.08,y+height-.06,.07,.14,'#77868a');
    z.part('fixing',id,'Carrier to perimeter receiver',estimated('Representative seat at slab line; project fastener type, size and number are unresolved.'),g=>{
     g.box('Steel seat at floor receiver',[x,y-.062,.080],[.080,.06,.040],'#97a3a2');
     roundFix(g,'Indicative fixing position',x,y-.068,.024,.106,.005,'#51585e');
    });
   }
   for(let r=0;r<pieces;r++){
    let lo=c===0?0:u+(r%2?.075:-.075)+.004;
    let hi=c===bays-1?W:u+bay+(r%2?.075:-.075)-.004;
    let v=y+(r+.28)*height/pieces,d=.145,tip=d+projection;
    const part=id+'-strip-'+(r+1);
    const shape=[[v,d],[v+.043,d],[v+.043,d+.027],[v+.008,tip],[v-.016,tip],[v-.016,tip-t],[v+.0075,tip-t],[v+.043-t,d+.027],[v+.043-t,d+t],[v,d+t]];
    z.part('panel',part,'Brake-formed flashing · strip '+(r+1),flashing,g=>sectionAlong(g,'Folded 8 in projecting sheet',lo,hi,shape,(r+k+c)%2?'#4e585c':'#586065'));
    for(const x of [u+.13,u+bay-.13]){
     block(z,'fixing',part,'Clip at back of brake formation',estimated('Support clip B in architect’s schematic; section shown 36 mm wide, proportional.'),x-.018,x+.018,v+.005,v+.041,.133,d+.007,'#9aa9a9');
    }
    if(c===0||c===bays-1){
     const start=c===0,ux=start?0:W,side=start?1:-1;
     // At both ends the section turns the corner; neighbouring faces use the opposite comb offset.
     const alongReturn=(start?1:-1)*(r%2?.013:.026);
     z.part('joint',part,'Finger-lap return at end corner',steelGauge,g=>{
      const returnDepth=Math.max(.06,stock-(hi-lo)-tip),span=.135;
      g.plate('Corner return leg',[[ux,v+.008,tip],[ux+side*span,v+.008,tip],[ux+side*span+alongReturn,v+.008,-returnDepth],[ux+alongReturn,v+.008,-returnDepth]],[0,t,0],'#677176');
     });
    }
   }
  }
 }
};
