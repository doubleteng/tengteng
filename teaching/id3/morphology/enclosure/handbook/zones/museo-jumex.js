import {plans,levels,strips} from '../cases/museo-jumex.js';
import {registered,spec,block,sectionAlong,roundFix} from './four-drawing-tools.js';
const project='https://www.architecturalrecord.com/articles/7976-museo-jumex';
const detail='https://upcommons.upc.edu/server/api/core/bitstreams/66d75b5f-f46d-4191-a226-00d4504717be/content#page=79';
const fischer='https://www.fischerfinland.fi/-/media/fixing-systems/rebrush/fiint/service/informationmaterial/documents/catalogues/facades-catalogue.pdf';
const plan='https://davidchipperfield.com/media/Projects/886-Museo-Jumex/886-dca-museo-jumex-third-floor-plan.jpg';
const pt=([x,z])=>[(x-303)*.163,(z-187)*.163],a=pt([397,256]),b=pt([235,256]),W=a[0]-b[0],H=6;
const sands=['#d6c8ae','#ddceb3','#e4d7bd','#d3c6ae'];
const plate=spec('drawing','Nominal 2,000 × 1,000 × 40 mm tray-free travertine. Boundary stones are cut to terminate at corners and floor lines.',detail);
const sys=spec('product','Indicative folded aluminium hanger section, 62 mm high and 6 m stock length. Actual profile and cut list are unavailable.',fischer+'#page=115');
const clasp=spec('product','Fischer FHC-C reference clasp: 62 mm high, 20 mm deep, 2–3 mm wall. Its stand-off and position on the undercut stud are illustrative.',fischer+'#page=119');
const stud=spec('estimated','Representative 8 mm undercut fixing with 21 mm embedment in a 40 mm plate. The installed anchor variant is unpublished.',detail);
const carrier=spec('estimated','Vertical aluminium L section 60 × 60 × 3 mm; site section and spacing are unresolved.',detail);
const backing=spec('drawing','Cast-in-place reinforced concrete gallery wall. The model uses a proportional 240 mm cut depth.',project);
export default {singleSource:true,
 label:'Upper gallery · closed travertine elevation',...registered(a,b,16),
 extent:[0,W,-.8,H],skin:[-.52,.11],focus:[5.99,2.30],detail:[2.7,2.0],source:detail,
 note:'The third-floor plan establishes the complete unpierced elevation. Undercut anchors belong in the stone. Separate wall anchors hold the carriers on concrete. The stone dimensions come from the project. The rail and clasp follow the depth and height of Fischer reference products; their spacing, rail-to-wall stand-offs and the end cuts are teaching reconstructions.',
 captions:{
  3:"The 40 mm travertine plates meet across open, staggered joints. Each plate hangs independently, and the edge stones are cut to meet the gallery corners.",
  4:"The stone screens a ventilated cavity outside the concrete gallery wall. Inside, plywood supports the plasterboard gallery finish; lining thicknesses and cavity depth are indicative.",
  5:"Rear undercut anchors connect each stone to clasps on horizontal rails. The load passes through vertical angles and wall brackets into concrete; the model uses Fischer catalogue profiles for the unresolved rail and clasp sections."
 },
 build(z){
  for(const [j,ring] of plans.entries())for(const [i,start] of ring.entries()){
   const end=ring[(i+1)%4],l=Math.hypot(end[0]-start[0],end[1]-start[1]);
   const {along:[u,w]}=registered(start,end);
   // Emit each side in the drawing coordinate system of the featured wall.
   const locate=([x,y,d])=>[a[0]-start[0]-u*x-w*d,y-16,start[1]-a[1]+w*x-u*d];
   const id=j===2&&i===2?'':'side/'+j+'/'+i+'/';
   const local={part(layer,key,name,property,draw){
    z.part(layer,id+key,name,property,receiver=>{
     const g=Object.create(receiver);
     g.mesh=(label,v,f,c)=>receiver.mesh(label,v.map(locate),f,c);
     draw(g);
    });
   }};
   const {areas}=strips(j,i,l);
   areas.forEach(([m,n,lo,hi],k)=>{
    const y=lo===levels[j+1]?lo-(j===2?.8:1.38):lo;
    const top=Math.min(hi,levels[j+2]-[1.38,.8,0][j]);
    if(top>y+.1)field(local,k,m,n,y,top);
   });
  }
 }
};
function field(z,k,m,n,base,top){
 const L=n-m,h=top-base,N=Math.ceil(L/5.95),rows=Math.ceil(h-.001);
 const inner='finish-'+k;
 block(z,'backing',inner,'Plywood substrate to gallery lining',backing,m+.78,n-.78,base,top,-.435,-.42,'#b49b73');
 block(z,'backing',inner,'Interior plasterboard lining',backing,m+.78,n-.78,base,top,-.4475,-.435,'#f2efdf');
 // Each stock length has two end supports and its own intermediate uprights.
 const rails=[];
 for(let bay=0;bay<N;bay++){
  const x0=m+L*bay/N,x1=m+L*(bay+1)/N;
  const first=x0+(bay===0?.49:.16),last=x1-(bay===N-1?Math.min(.49,(x1-first)*.42):.16);
  const steps=Math.max(1,Math.ceil((last-first)/1.65)),xs=[];
  for(let j=0;j<=steps;j++){
   const x=first+(last-first)*j/steps,key='frame-'+[k,bay,j].join('-');
   xs.push(x);
   z.part('support',key,'Vertical L carrier',carrier,g=>{
    const poly=[[x-.031,-.102],[x-.028,-.102],[x-.028,-.045],[x+.029,-.045],[x+.029,-.042],[x-.031,-.042]];
    g.plate('Vertical aluminium angle',poly.map(([q,d])=>[q,base+.016,d]),[0,h-.032,0],'#71828a');
   });
   const count=Math.max(2,Math.ceil(h/1.4));
   for(let r=0;r<count;r++){
    const y=base+h*(r+.5)/count;
    z.part('support',key,'Wall holder',carrier,g=>{
     g.box('Wall holder fixing plate',[x,y,-.177],[.11,.14,.006],'#7f8a8c');
     g.box('Wall holder blade',[x-.034,y,-.122],[.006,.1,.104],'#879396');
    });
    z.part('fixing',key,'Bracket anchors · illustrative',carrier,g=>{
     for(const dy of [-.042,.042])roundFix(g,'Anchor to structural concrete',x+.016,y+dy,-.25,-.17,.005,'#59666e');
     g.tube('Bolt through vertical angle',[x-.041,y,-.083],[x-.024,y,-.083],.004,'#495e65');
    });
   }
  }
  rails.push({x0:x0+(bay?.004:.108),x1:x1-(bay===N-1?.108:.004),xs});
 }
 for(let row=0;row<rows;row++){
  const v0=base+row*h/rows,v1=base+(row+1)*h/rows,ys=[v0+.22*(v1-v0),v1-.22*(v1-v0)];
  for(const [bay,{x0,x1,xs}] of rails.entries())for(const y of ys){
   const key='rail-'+[k,bay,y].join('-');
   z.part('support',key,'Horizontal hanger rail',sys,g=>{
    const profile=[[y-.031,-.042],[y+.021,-.042],[y+.021,-.040],[y-.029,-.040],[y-.029,-.024],[y+.031,-.024],[y+.031,-.022],[y-.031,-.022]];
    sectionAlong(g,'Horizontal hanger profile',x0,x1,profile,'#5e6e77');
   });
   z.part('fixing',key,'Rail screws · illustrative',carrier,g=>{
    for(const x of xs)roundFix(g,'Rail to angle screw',x,y,-.052,-.036,.0036,'#59666e');
   });
  }
  const edges=[m];
  for(let q=m+(row%2?1:2);q<n-.55;q+=2)edges.push(q);
  if(n-edges.at(-1)>2.01)edges.push((n+edges.at(-1))/2);
  edges.push(n);
  for(let i=1;i<edges.length;i++){
   const lo=edges[i-1]+.008,hi=edges[i]-.008,id='stone-course-'+(row+1)+'-unit-'+i+'-'+k;
   block(z,'panel',id,'40 mm travertine facing plate',plate,lo,hi,v0+.008,v1-.008,0,.04,sands[(i+row)%4]);
   for(let x of [lo+(hi-lo)*.22,lo+(hi-lo)*.78]){
    if(rails.some(r=>Math.abs(x-r.x1)<.044))x-=.068;
    for(const y of ys){
     z.part('fixing',id,'Clasp engaging horizontal carrier rail',clasp,g=>{
      const hook=[[y-.029,-.006],[y+.033,-.006],[y+.033,-.026],[y+.025,-.026],[y+.025,-.024],[y+.031,-.024],[y+.031,-.008],[y-.029,-.008]];
      sectionAlong(g,'Hooked rear clasp',x-.030,x+.030,hook,'#8c999a');
     });
     z.part('fixing',id,'Rear undercut stud',stud,g=>{
      // One closed turned solid, including the rear stop and flared buried end.
      const vs=[],fs=[],N=8;
      for(const [d,r] of [[-.014,.008],[-.008,.008],[-.008,.004],[.014,.004],[.019,.008],[.021,.008]]){
       const off=vs.length;
       for(let t=0;t<N;t++){
        const a=t*Math.PI*2/N;
        vs.push([x+r*Math.cos(a),y+r*Math.sin(a),d]);
        const i=off+t,j=off+(t+1)%N;
        if(off)fs.push([i-N,j-N,j,i]);
       }
      }
      const cap=Array.from({length:N},(_,i)=>i);
      fs.push(cap.map(i=>i+vs.length-N),cap.reverse());
      g.mesh('Rear undercut stud and expansion head',vs,fs,'#525f64');
     });
    }
   }
  }
 }
}
