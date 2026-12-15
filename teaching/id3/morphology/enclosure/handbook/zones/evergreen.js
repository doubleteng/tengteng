import {planPrism} from '../structural-plates.js';
import {drive,spec,rectangle,glazingSpacer,zoneBox as box} from '../cases/five-wall.js';

const project='https://cladiator.com/wp-content/uploads/2024/06/SlottedZ_RebrandedBrochure_V3.4-1.pdf#page=7';
const catalog='https://cladiator.com/wp-content/uploads/2024/05/CLADIATOR-SLOTTED-Z-SPECIFICATIONS.pdf#page=8';
const guide='https://cladiator.com/wp-content/uploads/2025/08/Slotted-Z-Installation-Instructions-Guide.pdf';
const frame='https://continuingeducation.bnpmedia.com/architect/courses/the-steel-institute-of-new-york/timber-steel-hybrid-buildings/2/';
const photo=drive('1VHz4S72VrmbVFxzTE7ihvkUvOM94uf43');
const h=4.2672,W=23.1648,startWindow=10.4,metal='#acb7bb',steel='#607077';
const finish=spec('estimated','End-wall rectangular metal facing from photo. Panel width, 1.5 mm skin and 24 mm folded return are proportional; fabrication schedule unavailable.',photo);
const zspec=spec('product','Slotted-Z FRP, 39 mm exterior flange. Typical stock length 3.048 m. The model uses a 10 mm movement gap per the specification. Field cut locations, slot shape, 102 mm depth and 3 mm walls are illustrative.',catalog);
const skeleton=spec('estimated','Steel frame and 14 ft floor-to-floor height documented; column, girder profiles and end-wall offsets estimated from section and photograph.',frame);
const wool=spec('product','Illustrative 80 mm continuous insulation board between horizontal girts. Project board thickness and composition are unresolved.',guide);
const sub=spec('estimated','A product-guide steel stud and sheathed substrate; 150 mm stud depth, 1.5 mm wall and back-up wall spacing are representative.',guide);
const screws=spec('product','Self-drilling screw through back flange into stud; front flange receives cladding fasteners. Diameter, hidden clip and project fixing schedule are unresolved.',guide);
function sheet(z,id,l,r,b,t){
 const a=l+.008,c=r-.008,f=b+.009,e=t-.009;
 z.part('panel',id,'Formed metal end-wall panel',finish,g=>{
  rectangle(g,'Exterior facing',a,c,f,e,.0985,.10,metal);
  for(const x of [a,c-.0015])rectangle(g,'Side return',x,x+.0015,f,e,.076,.0985,metal);
  for(const x of [a+.0015,c-.035])rectangle(g,'Illustrative concealed fixing flange',x,x+.0335,f+.0015,e-.0015,.076,.0775,metal);
  for(const y of [f,e-.0015])rectangle(g,'End return',a+.0015,c-.0015,y,y+.0015,.076,.0985,metal);
 });
}
function rail(z,x0,x1,y,key,sites,panelEdges){
 const name='Horizontal slotted glass-fibre Z girt';
 z.part('support',key,name,zspec,g=>{
  const g0=-.026,g1=.076,th=.003;
  rectangle(g,'Front flange',x0,x1,y,y+.039,g1-th,g1,'#74739b');
  rectangle(g,'Rear flange',x0,x1,y-.04,y+.001,g0,g0+th,'#777c99');
  let end=x0;
  for(let x=x0+.16;x<x1-.14;x+=.29){
   rectangle(g,'Slotted web',end,x,y,y+th,g0+th,g1-th,'#74739b');
   rectangle(g,'Web at back of slot',x,x+.06,y,y+th,g0+th,g0+.026,'#74739b');
   rectangle(g,'Web at front of slot',x,x+.06,y,y+th,g1-.024,g1-th,'#74739b');
   end=x+.06;
  }
  if(end<x1)rectangle(g,'Z-girt web',end,x1,y,y+th,g0+th,g1-th,'#74739b');
 });
 z.part('fixing',key,'Girt-to-stud and cladding-to-girt fasteners',screws,g=>{
  for(const u of sites.filter(x=>x>=x0&&x<=x1))g.tube('Screw through back flange and sheathing into stud',[u,y-.018,-.063],[u,y-.018,-.021],.0032,steel);
  for(const x of panelEdges)for(const u of [x-.028,x+.028])if(u>x0+.008&&u<x1-.008)
   g.tube('Representative fixing behind the folded edge into girt flange',[u,y+.019,.068],[u,y+.019,.081],.003,steel);
 });
}
function window(z,y,a,b,index){
 const low=y+.62,top=low+2.18,unit='Window '+y.toFixed(1)+(index?'.'+index:'');
 const win=spec('estimated','Opening and hood follow the photograph. Frame, mounting plates and shade anchors are illustrative.',photo);
 for(const d of [-.06,-.036])box(z,'panel',unit,'Insulating glass lite',win,a+.04,b-.04,low+.04,top-.04,d,d+.006,'#648990');
 glazingSpacer(z,unit,win,a+.04,b-.04,low+.04,top-.04,-.054,-.036);
 for(const x of [a,b-.04])box(z,'joint',unit,'Window jamb profile',win,x,x+.04,low,top,-.078,.008,steel);
 for(const v of [low,top-.04])box(z,'joint',unit,'Window head / sill profile',win,a+.04,b-.04,v,v+.04,-.078,.008,steel);
 const shade=unit+' / sunshade';
 for(const [edge,s] of [[a,-1],[b,1]]){
  const u=edge+s*.019;
  for(const v of [low+.18,top-.18]){
   box(z,'fixing','Mount/'+unit,'Window jamb clip',win,u-.055,u+.055,v-.045,v+.045,-.12,-.078,steel);
  }
  for(const v of (s<0?[low+.14,top-.055]:[top-.055])){
   box(z,'support','Mount/'+shade,'Hood jamb anchor',win,u-.018,u+.018,v-.035,v+.035,-.052,.14,steel);
   box(z,'support','Mount/'+shade,'Projecting hood arm',win,u-.018,u+.018,v-.024,v+.024,.14,.82,steel);
  }
 }
 z.part('finish',shade,'Five projecting timber shade ribs',win,g=>{
  for(let n=0;n<5;n++){
   const d=.16+n*.135;
   rectangle(g,'Timber head slat',a-.05,b+.05,top-.031,top+.054,d,d+.09,'#af784b');
   rectangle(g,'Timber jamb slat',a-.092,a-.037,low,top-.031,d,d+.09,'#af784b');
  }
 });
}
export default {singleSource:true,label:'Classroom end wall · three classroom storeys with timber hoods',origin:[32,h,42],along:[1,0],outward:[0,1],
 extent:[0,W,0,3*h],skin:[-.245,.83],focusUnit:'End / 1 / 7',focus:[startWindow-.24,2.74],detail:[2.8,2.17],source:project,
 captions:{
  3:'Seven tall metal faces reach the jamb of the first hooded window. Horizontal Z girts cross both neighbouring panel edges and support each face at intermediate heights.',
  4:'Behind a formed metal facing, the illustrated drained space and FRP girts sit outside continuous board insulation and the air and water barrier. The exact facing build-up at this window is unpublished.',
  5:'Cladiator confirms the school’s Slotted-Z installation. Its guide takes the girt fastener through the sheathing into the supporting stud. The modeled stud track reaches the steel and CLT floor edge. The window clips and timber hood arms connect separately to jamb studs. Their exact geometry is unpublished.'
 },
 note:'Seven facing panels span the broad opaque field to the first hooded window. The construction supplier identifies Slotted-Z subframing on 30,000 ft² of this school. The illustrated horizontal girt, continuous insulation and stud-wall detail follows its product guide. The project-specific girt pitch, end-wall fasteners, panel edge profile and hood anchors remain unverified.',
 build(z){
  const openings=[[10.4,12.05],[16.75,18.4],[20.05,21.7]];
  const ranges=[[0,10.4,7],[12.05,16.75,3],[18.4,20.05,1],[21.7,W,1]];
  const sites=[],edges=new Set();
  for(const [a,b,n] of ranges){
   const count=Math.ceil((b-a)/.415);
   for(let k=0;k<=count;k++)sites.push(a+.019+(b-a-.038)*k/count);
   for(let k=0;k<=n;k++)edges.add(a+(b-a)*k/n);
  }
  for(let j=0;j<=3;j++){
   const y=j*h;
   z.part('support','Floor return '+j,'Stud track support at the end girder',sub,g=>{
    rectangle(g,'Edge angle at the upper flange',0,W,y-.614,y+.018,-.238,-.228,steel);
    rectangle(g,'Bearing leg under the stud track',0,W,y+.012,y+.018,-.228,-.042,steel);
    rectangle(g,'Head track restraint',0,W,y-.019,y-.013,-.228,-.042,steel);
   });
  }
  for(let row=0;row<3;row++){
   const y=h*row;
   let number=0;
   const fields=[];
   for(const [a,b,n] of ranges){
    for(let i=0;i<n;i++)sheet(z,'End / '+(row+1)+' / '+(++number),a+(b-a)*i/n,a+(b-a)*(i+1)/n,y,y+h);
    fields.push([a,b,y,y+h,'field']);
   }
   openings.forEach(([a,b],i)=>{
    const id=row+3*i;
    sheet(z,'Sill panel '+id,a,b,y,y+.62);
    sheet(z,'Head panel '+id,a,b,y+2.8,y+h);
    fields.push([a,b,y,y+.62,'sill'],[a,b,y+2.8,y+h,'head']);
    window(z,y,a,b,i);
   });
   function stud(u,b,t,id){
    z.part('support',id,'Steel stud between tracks',sub,g=>{
     const left=u-.019,right=u+.019,back=-.195,face=-.045,k=.0015;
     const section=[[left,back],[right,back],[right,back+k],[left+k,back+k],
      [left+k,face-k],[right,face-k],[right,face],[left,face],[left,back]];
     g.mesh('Cold-formed steel C-stud',...planPrism([section],[b,t]),steel);
    });
   }
   for(const u of sites)stud(u,y+.0195,y+h-.0205,'Stud '+u.toFixed(3)+'-'+row);
   for(const [l,r,b,t,key] of fields){
    const id='Back-up '+row+' '+key+' '+l;
    let receivers=sites.filter(u=>u>l&&u<r);
    if(key!=='field'){
     const sill=key==='sill';
     const v=sill?t-.038:b;
     box(z,'support',id,'Window rough opening rail',sub,l,r,v,v+.038,-.195,-.045,steel);
     receivers=[l+.04,l+.43,(l+r)/2,r-.43,r-.04];
     for(const u of receivers)stud(u,sill?b+.0195:b+.038,sill?t-.038:t-.0205,id);
    }
    box(z,'backing',id,'Exterior sheathing',sub,l,r,b,t,-.045,-.029,'#aaa5ac');
    box(z,'backing',id,'Air and water barrier',spec('estimated','Illustrative 1 mm control layer.',project),l,r,b,t,-.029,-.028,'#5b7e9b');
    const n=Math.max(1,Math.ceil((t-b)/.69)),step=(t-b-.16)/n;
    for(let m=0;m<=n;m++){
     const yy=b+.085+step*m;
     if(m<n)box(z,'backing',id,'Continuous board insulation',wool,l+.005,r-.005,yy+.003,yy+step,-.023,.056,'#c5b485');
     const count=Math.ceil((r-l)/3.048);
     for(let i=0;i<count;i++){
      const a=l+(r-l)*i/count+.005,c=l+(r-l)*(i+1)/count-.005;
      rail(z,a,c,yy,'Z-girt '+yy.toFixed(5)+' / '+a.toFixed(3),receivers,[...edges]);
     }
    }
   }
   for(const [edge,sign] of [[y+.018,1],[y+h-.019,-1]]){
    z.part('support','Track '+edge.toFixed(3),'Stud track at slab edge · illustrative',sub,g=>{
     const sheet=.0015,leg=.026,back=-.198,front=-.042;
     const section=[[0,back],[leg,back],[leg,back+sheet],[sheet,back+sheet],[sheet,front-sheet],[leg,front-sheet],[leg,front],[0,front]];
     g.plate('Folded steel stud track',section.map(([v,d])=>[0,edge+sign*v,d]),[W,0,0],steel);
    });
   }
  }
 }
};
