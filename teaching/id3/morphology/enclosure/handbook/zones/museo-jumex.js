import {registered,spec,block,sectionAlong,roundFix} from './four-drawing-tools.js';
const project='https://www.architecturalrecord.com/articles/7976-museo-jumex';
const detail='https://upcommons.upc.edu/server/api/core/bitstreams/66d75b5f-f46d-4191-a226-00d4504717be/content#page=79';
const fischer='https://www.fischerfinland.fi/-/media/fixing-systems/rebrush/fiint/service/informationmaterial/documents/catalogues/facades-catalogue.pdf';
const plan='https://davidchipperfield.com/media/Projects/886-Museo-Jumex/886-dca-museo-jumex-third-floor-plan.jpg';
const pt=([x,z])=>[(x-303)*.163,(z-187)*.163],a=pt([397,256]),b=pt([235,256]),W=a[0]-b[0],H=6;
const sands=['#d6c8ae','#ddceb3','#e4d7bd','#d3c6ae'];
const plate=spec('drawing','Nominal 2,000 × 1,000 × 40 mm tray-free travertine. Boundary stones are cut to terminate at corners and floor lines.',detail);
const sys=spec('product','Fischer FHP-C 20 × 2 aluminium reference section, 62 mm high and 6 m stock length. Actual profile and cut list are unavailable.',fischer+'#page=115');
const clasp=spec('product','Fischer FHC-C reference clasp: 62 mm high, 20 mm deep, 2–3 mm wall. Its stand-off and position on the undercut stud are illustrative.',fischer+'#page=119');
const stud=spec('estimated','Representative 8 mm undercut fixing with 21 mm embedment in a 40 mm plate. The installed anchor variant is unpublished.',detail);
const carrier=spec('estimated','Vertical aluminium L section 60 × 60 × 3 mm; site section and spacing are unresolved.',detail);
const backing=spec('drawing','Cast-in-place reinforced concrete gallery wall. The model uses a proportional 240 mm cut depth.',project);
export default {
 label:'Upper gallery · closed travertine elevation',...registered(a,b,16),
 extent:[0,W,0,H],skin:[-.52,.11],focus:[5.99,2.30],detail:[2.7,2.0],source:detail,
 note:'The third-floor plan establishes the complete unpierced elevation. Its concrete wall receives Fischer ACT undercut anchors through carrier profiles. The stone dimensions come from the project. The rail and clasp are dimensioned Fischer reference products; their spacing, rail-to-wall stand-offs and the end cuts are teaching reconstructions.',
 captions:{
  3:"The 40 mm travertine plates meet across open, staggered joints. Each plate hangs independently, and the edge stones are cut to meet the gallery corners.",
  4:"The stone screens a ventilated cavity outside the concrete gallery wall. Inside, plywood supports the plasterboard gallery finish; lining thicknesses and cavity depth are indicative.",
  5:"Rear undercut anchors connect each stone to clasps on horizontal rails. The load passes through vertical angles and wall brackets into concrete; the model uses Fischer catalogue profiles for the unresolved rail and clasp sections."
 },
 build(z){
  block(z,'primary','upper-gallery-wall','Primary reinforced concrete gallery wall',backing,0,W,0,H,-.42,-.18,'#c4c2b8');
  block(z,'primary','upper-gallery-floor','Upper gallery floor slab at wall',backing,0,W,-.25,0,-.9,-.18,'#bdbbb0');
  block(z,'backing','inner-wall','Interior plasterboard / plywood lining',spec('drawing','The project specification identifies plasterboard over plywood. The model uses 12.5 + 15 mm indicative lining thicknesses.',project),0,W,0,H,-.4475,-.435,'#f2efdf');
  block(z,'backing','inner-wall','Plywood substrate to gallery lining',spec('drawing','Plywood behind gallery plasterboard; 15 mm indicative. The finish layer continues behind multiple stone units.',project),0,W,0,H,-.435,-.42,'#b49b73');
  const nr=Math.ceil(W/1.85);
  for(let j=0;j<=nr;j++){
   const u=.085+(W-.17)*j/nr,id='vertical-'+(j+1);
   z.part('support',id,'Vertical L carrier',carrier,g=>{
    const poly=[[u-.031,-.1],[u-.028,-.1],[u-.028,-.044],[u+.030,-.044],[u+.030,-.041],[u-.031,-.041]];
    g.plate('Vertical aluminium angle',poly.map(([x,d])=>[x,.02,d]),[0,H-.04,0],'#71828a');
   });
   for(let y=.44;y<H;y+=1.15){
    z.part('secondary',id,'Wall holder spanning the ventilated cavity',spec('estimated','Wall holder spans 80 mm from concrete to upright in the model. Shop dimensions are unresolved.',detail),g=>{
     g.box('Wall holder fixing plate',[u-.028,y,-.177],[.09,.11,.006],'#7f8a8c');
     g.box('Wall holder blade',[u-.029,y,-.137],[.005,.085,.08],'#879396');
    });
    z.part('fixing',id,'Holder fixed into concrete',spec('estimated','Indicative concrete fixing; embedment and setting-out vary with engineering design.',detail),g=>roundFix(g,'Anchor to structural concrete',u-.015,y,-.235,-.169,.005,'#59666e'));
   }
  }
  // Match the stagger of the parent elevation, whose stone courses begin at level 10.8.
  for(let row=5;row<12;row++){
   const v0=Math.max(0,row-5.2),v1=Math.min(H,row-4.2);
   if(v1<=v0)continue;
   const h=v1-v0,ys=[v0+h*.22,v0+h*.78];
   for(let y of ys)for(let start=0;start<W;start+=6){
    const end=Math.min(start+6,W);
    z.part('support','rail-'+row+'-'+y+'-'+start,'Horizontal hanger rail',sys,g=>{
     const profile=[[y-.031,-.042],[y+.031,-.042],[y+.031,-.022],[y+.025,-.022],[y+.025,-.024],[y+.029,-.024],[y+.029,-.040],[y-.029,-.040],[y-.029,-.024],[y-.025,-.024],[y-.025,-.022],[y-.031,-.022]];
     sectionAlong(g,'Horizontal C-shaped profile',start+.0015,end-.0015,profile,'#5e6e77');
    });
   }
   let i=0;
   for(let start=-(row%2);start<W;start+=2){
    const lo=Math.max(start,0)+.008,hi=Math.min(start+2,W)-.008;
    if(hi-lo<.012)continue;
    const id='stone-course-'+(row+1)+'-unit-'+(++i);
    const col=sands[(row+i)%4],edgeWidth=Math.min(.016,(hi-lo)/5);
    block(z,'panel',id,'40 mm travertine facing plate',plate,lo+edgeWidth,hi,v0+.008,v1-.008,0,.04,col);
    block(z,'joint',id,'Travertine edge beside unfilled reveal',spec('estimated','Same continuous 40 mm stone at edge. The model leaves a 16 mm joint; installed joint width is unresolved.',detail),lo,lo+edgeWidth,v0+.008,v1-.008,0,.04,col);
    for(let x of [lo+(hi-lo)*.22,lo+(hi-lo)*.78])for(let y of ys){
     z.part('fixing',id,'Clasp engaging horizontal carrier rail',clasp,g=>{
      // Follow the outer and inner faces of the bent sheet from its lower tip.
      // Its throat rests on the rail at y + 31 mm and wraps behind the rail lip.
      const hook=[[y-.029,-.006],[y+.033,-.006],[y+.033,-.026],[y+.025,-.026],
       [y+.025,-.024],[y+.031,-.024],[y+.031,-.008],[y-.029,-.008]];
      sectionAlong(g,'Hooked rear clasp',x-.030,x+.030,hook,'#8c999a');
     });
     z.part('fixing',id,'Rear undercut stud',stud,g=>roundFix(g,'Rear undercut stud and expansion head',x,y,-.008,.021,.0042,'#525f64'));
    }
   }
  }
 }
};
