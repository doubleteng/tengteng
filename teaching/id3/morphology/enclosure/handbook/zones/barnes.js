import {registered,spec,block,sectionAlong,roundFix} from './four-drawing-tools.js';
const section='https://www.marybethrobbins.com/uploads/1/0/9/2/109214257/lowe_robbins_barnesfoundation.pdf#page=3';
const elevation='https://drive.google.com/open?id=1BmommKzI00B5brcuCX-qEcUm53YS8dPK';
const narrative='https://s3.amazonaws.com/barnes-images-p-e1c3c83bd163b8df/assets/R3-Design-Narrative-REV.pdf#page=5';
const engineer='https://www.piccoengineering.com/stone/barnes-foundation';
const frame='https://www.severud.com/cultural/the-barnes-foundation-relocation-and-expansion/';
const s=275*.3048/622,pt=([x,z])=>[(x-470)*s,(z-190)*s];
const a=pt([200,33]),b=pt([831,33]),W=b[0]-a[0],H=12*.3048;
const marks=[195,226,260,302,336,345,406,462,479,556,576,632,671,706,735,759,786,809,849,877,910,948,979,1029,1064,1108,1133,1184,1234];
const us=marks.map(x=>(x-195)/(1234-195)*W);
const stone=['#bfb4a3','#c9bfab','#d0c9b6','#b9ad9d','#c6b9a6'];
const unitSpec=spec('drawing','12 ft high factory assembly of 3 in (76.2 mm) limestone pieces. The published range for individual stones is 3 × 5 to 4 × 8 ft. Perimeter stones fit the elevation.',narrative);
const hanger=spec('estimated','PICCO identifies custom steel struts and heavy-gauge connections. Strut section and number per assembly are illustrative.',engineer);
export default {
 label:'Pavilion · upper limestone band',...registered(a,b,2*H),
 extent:[0,W,0,H],skin:[-.69,.16],focus:[us[10],1.75],detail:[3.55,2.55],source:elevation,
 note:'The entire upper band follows the staggered super-panel edges in the long pavilion elevation. The museum records 12 ft high, approximately 4,800 lb assemblies of 3 in stone. The green-roof wall section locates hangers, insulation and concrete. Internal stone cuts, individual strut sizes and concealed connections are illustrative.',
 captions:{
  3:"Narrow seams divide the limestone pieces within each 12 ft assembly. A wider recessed stainless-steel reveal marks the joint between separately shipped super-panels.",
  4:"The 3 in limestone facing hangs clear of continuous insulation and the moisture-control membrane on masonry backup. A stone coping caps the field, while a jamb returns the facing at the ribbon window.",
  5:"Rear hangers connect the stone pieces to the steel struts of each assembly. A heavy steel connection transfers their load to the concrete edge beam; the strut section and individual anchors are indicative."
 },
 build(z){
  const windowStart=us.at(-2),openingTop=9.9-2*H;
  block(z,'primary','roof-edge','Concrete roof edge and beam',spec('drawing','The wall section shows a cast-in-place concrete beam behind the stone hangers. 420 × 500 mm cut is proportional.',section),0,W,H-.62,H-.12,-.64,-.22,'#b8b7ab');
  block(z,'primary','roof-slab','Pavilion concrete roof slab',spec('drawing','Exposed concrete pavilion framing with long-span voided slabs. The 24 in (610 mm) east-wing slab is documented in the Penn State project study. Void formers and west-wing roof thickness are unresolved.',frame),0,W,H-.35,H-.12,-1.30,-.60,'#c8c5b8');
  const easternStart=(735.6-200)*s;
  block(z,'primary','east-roof-slab','Lower depth of 24 in east-wing slab',spec('drawing','24 in upper concrete void slab in the east wing. Internal void locations are unresolved.','https://www.engr.psu.edu/ae/thesis/portfolios/2015/jmb6168/buildstat.html'),easternStart,W,H-.7296,H-.35,-1.30,-.60,'#c8c5b8');
  for(const [u0,u1,v0] of [[0,windowStart,0],[windowStart,W,openingTop]]){
   block(z,'backing','masonry-'+u0,'CMU backing',spec('drawing','CMU backup appears in the independent wall study. 190 mm nominal model thickness.',section),u0,u1,v0,H-.62,-.415,-.225,'#b8b29f');
   block(z,'backing','membrane-'+u0,'Continuous moisture-control layer',spec('drawing','Membrane position from the wall section; 2 mm model thickness.',section),u0,u1,v0,H-.12,-.225,-.223,'#6b7c79');
   block(z,'backing','insulation-'+u0,'Continuous rigid insulation',spec('drawing','Approx. 80 mm rigid insulation in the independent wall-section study. It continues behind assembly joints.',section),u0,u1,v0,H-.12,-.223,-.143,'#c8a76c');
  }
  for(let i=0;i<us.length-1;i++){
   const u0=us[i]+.018,u1=us[i+1]-.018,w=u1-u0;
   const v0=i===us.length-2?openingTop+.015:.014,v1=H-.014;
   const id='super-panel-'+String(i+1).padStart(2,'0'),cols=Math.max(1,Math.ceil(w/1.2192));
   // Smaller natural-stone leaves share the same lifted assembly ID.
   for(let r=0;r<2;r++)for(let c=0;c<cols;c++){
    const lo=u0+w*c/cols+.0015,hi=u0+w*(c+1)/cols-.0015;
    const lower=v0+(v1-v0)*r/2+.0015,upper=v0+(v1-v0)*(r+1)/2-.0015;
    block(z,'panel',id,'Ramon Gray stone '+(r*cols+c+1)+' · super-panel '+(i+1),unitSpec,lo,hi,lower,upper,0,.0762,stone[(i+c+r)%5]);
   }
   const nj=Math.max(2,Math.ceil(w/1.5));
   for(let n=0;n<nj;n++){
    const x=u0+w*(n+.5)/nj;
    block(z,'support',id,'Steel hanging strut behind stone assembly',hanger,x-.028,x+.028,v0+.035,v1-.035,-.095,-.045,'#626d70');
    z.part('fixing',id,'Stone-to-strut hangers',spec('estimated','The construction section locates rear hangings. Plate shape and fixing positions are schematic.',section),g=>{
     for(let row=0;row<2;row++){
      const y=v0+(v1-v0)*(row+.2)/2;
      g.box('Hanging connector to back of limestone',[x,y,-.021],[.055,.032,.054],'#949d99');
      roundFix(g,'Indicative fixing at rear of stone',x,y,-.022,.017,.006,'#626c70');
     }
    });
    z.part('support',id,'Heavy connection from strut to concrete edge',hanger,g=>{
     const y=H-.32;
     g.box('Structural seat fixed at concrete edge',[x,y,-.213],[.12,.14,.02],'#707d80');
     g.box('Stand-off from concrete to steel strut',[x,y,-.15],[.013,.09,.13],'#68767a');
     roundFix(g,'Anchor position in edge beam',x+.037,y,-.296,-.2,.008,'#5a676c');
    });
   }
   if(i>0){
    const x=us[i];
    z.part('joint','reveal-'+i,'Recessed stainless-steel reveal',spec('drawing','The museum identifies deep stainless-steel recesses between open assembly joints. The independent study records 1/8 in stainless sheet; reveal opening varies.',section),g=>{
     const d=-.038,t=.003175,half=.038;
     g.box('Recess back',[x,(H+v0)/2,d],[2*half,H-v0,t],'#717c7a');
     for(const side of [-1,1])g.box('Return beside stone edge',[x+side*half,(H+v0)/2,d/2],[t,H-v0,-d],'#7f8987');
    });
   }
  }
  // The terminal opening has two vertical lites on either side of the central mullion.
  const mid=(windowStart+W)/2,transom=1.50;
  for(const [side,lo,hi] of [['west',windowStart+.035,mid-.022],['east',mid+.022,W-.035]]){
   for(const [row,low,high] of [['lower',.015,transom-.026],['upper',transom+.026,openingTop]]){
    block(z,'panel','ribbon-'+row+'-'+side,'Pavilion window lite',spec('drawing','Two lites and a transom follow the terminal punched window in the elevation. The lower row continues below the study zone. 24 mm glazing build-up is indicative.',elevation),lo,hi,low,high,-.144,-.120,'#88a5af');
   }
  }
  block(z,'support','window-mullion','Timber mullion between ribbon lites',spec('estimated','The elevation shows the central mullion. A 44 mm face and 110 mm depth are indicative.',elevation),mid-.022,mid+.022,0,openingTop,-.19,-.08,'#886d55');
  block(z,'support','window-transom','Timber transom in punched opening',spec('estimated','Upper edge of the lower lites in the north elevation. Section is indicative.',elevation),windowStart,W,transom-.026,transom+.026,-.19,-.08,'#886d55');
  for(const x of [windowStart+.03,W-.03])block(z,'support','window-jamb','Window frame at stone termination',spec('estimated','Jamb section is proportional; the facade consultant identifies high-performance timber windows.', 'https://www.lerchbates.com/projects/barnes-foundation/'),x-.03,x+.03,0,openingTop,-.18,-.07,'#886d55');
  block(z,'support','window-head','Timber frame head in the terminal window opening',
   spec('estimated','The wall elevation locates the head of the fixed timber window. Head profile and concealed anchors are unresolved.',elevation),
   windowStart,W,openingTop,openingTop+.045,-.19,-.08,'#886d55');
  for(let i=1;i<us.length;i++)z.part('finish','stone-coping-'+i,'Sloping stone parapet cap and drip',spec('drawing','The wall section shows a projecting sloping stone cap with a rain drip. Cap cuts are indicative and align with the visible assembly boundaries.',section),g=>{
   sectionAlong(g,'Parapet coping segment',us[i-1]+.006,us[i]-.006,[[H,.11],[H,-.51],[H+.09,-.51],[H+.15,.11]],'#c3b8a4');
  });
 }
};
