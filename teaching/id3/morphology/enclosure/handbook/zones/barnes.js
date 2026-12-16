import {pavilion,gallery,north,south,southWindows} from '../cases/barnes.js';
import {registered,spec,block,sectionAlong,roundFix} from './four-drawing-tools.js';
const section='https://www.marybethrobbins.com/uploads/1/0/9/2/109214257/lowe_robbins_barnesfoundation.pdf#page=3';
const elevation='https://drive.google.com/open?id=1BmommKzI00B5brcuCX-qEcUm53YS8dPK';
const narrative='https://s3.amazonaws.com/barnes-images-p-e1c3c83bd163b8df/assets/R3-Design-Narrative-REV.pdf#page=5';
const engineer='https://www.piccoengineering.com/stone/barnes-foundation';
const [a,b]=pavilion,W=b[0]-a[0],H=12*.3048;
const marks=[195,226,260,302,336,345,406,462,479,556,576,632,671,706,735,759,786,809,849,877,910,948,979,1029,1064,1108,1133,1184,1234];
const us=marks.map(x=>(x-195)/(1234-195)*W);
const stone=['#bfb4a3','#c9bfab','#d0c9b6','#b9ad9d','#c6b9a6'];
const unitSpec=spec('drawing','12 ft high factory assembly of 3 in (76.2 mm) limestone pieces. The published range for individual stones is 3 × 5 to 4 × 8 ft. Perimeter stones fit the elevation.',narrative);
const hanger=spec('estimated','PICCO identifies custom steel struts and heavy-gauge connections. Strut section and number per assembly are illustrative.',engineer);
export default {singleSource:true,
 label:'Pavilion · upper limestone band',...registered(a,b,2*H),origin:[b[0],2*H,b[1]],along:[-1,0],
 extent:[0,W,0,H],skin:[-.69,.16],focus:[us[10],1.75],detail:[3.55,2.55],source:elevation,
 note:'The entire upper band follows the staggered super-panel edges in the long pavilion elevation. The museum records 12 ft high, approximately 4,800 lb assemblies of 3 in stone. The green-roof wall section locates hangers, insulation and concrete. Internal stone cuts, individual strut sizes and concealed connections are illustrative.',
 captions:{
  3:"Narrow seams divide the limestone pieces within each 12 ft assembly. A wider recessed stainless-steel reveal marks the joint between separately shipped super-panels.",
  4:"The 3 in limestone facing hangs clear of continuous insulation and the moisture-control membrane on masonry backup. A stone coping caps the field, while a jamb returns the facing at the ribbon window.",
  5:"Rear hangers connect the stone pieces to the steel struts of each assembly. A heavy steel connection transfers their load to the edge framing via a steel receiver; the strut section and individual anchors are indicative."
 },
 build(z){
  const metal='#566771',ss='#828d90',panelH=3*H;
  for(const ring of [pavilion,gallery])for(const [j,A] of ring.entries()){
   const B=ring[(j+1)%ring.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=Math.round((B[0]-A[0])/L),dz=Math.round((B[1]-A[1])/L);
   const main=ring===pavilion&&j===0,front=ring===gallery&&j===2;
   const seq=main?north:front?south:null;
   const x=u=>seq?(u-seq[0][0])*L/(seq[0].at(-1)-seq[0][0]):u;
   // Dimensions below refer to the first and second floor plan axes.
   const bay=(u,v,y,t)=>[(u-(dx?244:33))*.3048*240/492,(v-(dx?244:33))*.3048*240/492,y,t];
   const side=ring===gallery?[
    [[260,274],[288,322],[338,351],[373,387],[400,456],[495,508],[531,545],[560,592],[608,621]].map(([u,v])=>[(u-227)*L/428,(v-227)*L/428,0,4.35]),
    [[1.85,4.45,4.95,8.7]],[],
    [[9.1,11.3,0,7.1],[12.55,14.3,5.05,8.7]]
   ]:[
    [],[bay(110,129,5.1,8.65),bay(235,249,5.1,8.65)],[],
    [[3.5,9.5,0,4.2]],
    [[351,456],[531,598]].map(([u,v])=>[(674-v)*L/486,(674-u)*L/486,0,4.4]),
    [[2.4,6.1,0,4.25],[2.4,6.1,5.1,8.95],[10,12.8,5.1,8.95]]
   ];
   const holes=(main?[[490,549,0,7.25],[754,915,0,2.43],[946,977,0,2.43],[1142,1154,0,2.14],[1184,1234,5.6,9.9]]:front?southWindows:side[j]).map(([u,v,y,t])=>[x(u),x(v),y,t]);
   const prefix='ax/'+dz+'/0/'+(-dx)+'/'+(ring===gallery?'G':'P')+j+'/';
   const wall={part(layer,key,n,sp,draw){
    z.part(layer,prefix+key,n,sp,receiver=>{
     const g=Object.create(receiver);
     g.mesh=(name,v,f,c)=>receiver.mesh(name,v.map(([u,y,d])=>[main?u:front?b[0]-B[0]-u:b[0]-A[0]-u*dx-d*dz,y-2*H,a[1]-A[1]-u*dz+d*dx]),f,c);
     draw(g);
    });
   }};
   const box=(id,n,l,r,y,t,d,e,c=metal,layer='support')=>block(wall,layer,id,n,hanger,l,r,y,t,d,e,c);
   const range=(l,r,n)=>Array.from({length:n+1},(_,i)=>l+(r-l)*i/n);
   const pairs=(arr,cb)=>arr.slice(1).forEach((r,i)=>cb(arr[i],r,i));
   const intervals=(cuts,l=0,r=L)=>{
    const out=[];
    for(const [u,v] of cuts.sort((p,q)=>p[0]-q[0])){
     if(u>l+.005)out.push([l,u]);
     l=Math.max(v,l);
    }
    if(l<r-.005)out.push([l,r]);
    return out;
   };
   // Anchor rails bridge only the opaque stretches. Continuous receivers
   // sit on the building side of the masonry, clear of the punched openings.
   const jambs=new Set([.62,L-.62]);
   for(const [p,q] of holes){
    if(p>.65)jambs.add(p-.09);
    if(q<L-.65)jambs.add(q+.09);
   }
   for(const u of range(.62,L-.62,Math.ceil(L/3.4)))if(!holes.some(([p,q])=>u>p-.22&&u<q+.22))jambs.add(u);
   for(const u of [...jambs].sort((x,y)=>x-y)){
    let i=0;
    for(const [y,t] of intervals(holes.filter(([p,q])=>u>=p-.04&&u<=q+.04).map(o=>o.slice(2)),0,panelH)){
     box('steel '+u+'-'+i++,'Facade receiver',u-.035,u+.035,y,t,-.54,-.43);
    }
   }
   // Each anchor line is continuous past adjacent panels on its own row.
   const levels=new Set();
   function rail(y){
    if(levels.has(y))return;
    levels.add(y);
    for(const [l,r] of intervals(holes.filter(q=>q[2]<y&&q[3]>y)))
     box('rail '+y+' '+l,'Horizontal support tube',Math.max(.46,l),Math.min(L-.46,r),y-.048,y+.048,-.43,-.38);
   }
   for(const [k,[u,v,y,t]] of holes.entries()){
    const key='window '+k;

    for(const h of [y+.06,t-.06]){
     box(key,'Window cross rail',u,Math.min(v,L-.14),h-.04,h+.04,-.38,-.09,'#866a55');
     // A recessed opening transfers to the opaque jamb on either side.
     box(key,'Window tie',u-.13,Math.min(L-.46,v+.13),h-.035,h+.035,-.43,-.38);
    }
    const grid=range(u+.035,Math.min(v,L-.14)-.035,front?Math.max(3,Math.round((v-u)/.62)):main&&k===4?2:Math.max(2,Math.round((v-u)/1.4)));
    for(const a of grid)box(key,'Timber window jamb',a-.035,a+.035,y+.10,t-.10,-.19,-.08,'#896b53');
    if(main&&k===4)continue;
    pairs(grid,(l,r)=>{
     box(key,'Pavilion glazing',l+.035,r-.035,y+.10,t-.10,-.144,-.12,'#799293','panel');
     if(front)for(const h of range(y+.1,t-.1,Math.ceil((t-y)/.72)).slice(1,-1))
      box(key,'Timber transom',l+.035,r-.035,h-.018,h+.018,-.12,-.08,'#866a55');
    });
   }
   if(main){
    const start=x(1102),door=x(1142);
    box('base','Exposed concrete base',start,door,0,H,-.38,-.04,'#99968e','panel');
    box('base','Exposed concrete base',x(1154),W-.14,0,H,-.38,-.04,'#99968e','panel');
    box('base','Concrete lintel',door,x(1154),2.14,H,-.38,-.04,'#99968e','panel');
    box('base','Concrete entrance hood',start+.9,W-1.9,2.14,2.29,-.04,1.15,'#bbb9ad','panel');
    const u=us.at(-2),m=(u+W-.14)/2;
    for(const [side,l,r] of [['west',u+.07,m-.035],['east',m+.035,W-.21]]){
     for(const [row,y,t] of [['lower',5.70,8.79],['upper',8.85,9.8]])
      block(z,'panel','ribbon-'+row+'-'+side,'Pavilion window lite',hanger,l,r,y-2*H,t-2*H,-.144,-.12,'#88a5af');
     box('window 4','Timber transom',l,r,8.79,8.85,-.19,-.08,'#866a55');
    }
   }
   let num=0;
   for(let row=0;row<3;row++){
    const y=row*H,t=(row+1)*H,focus=main&&row===2;
    const field=focus?z:wall,dy=focus?-2*H:0;
    const raw=seq?seq[row].map(x):range(0,L,Math.ceil(L/3.4));
    const cuts=holes.filter(q=>q[2]<t-.02&&q[3]>y+.02);
    // The canopy bears through the court side. The east return ends
    // under the canopy sill, not through its glazing or bottom chord.
    if(ring===pavilion&&j===3&&row===2)cuts.push([0,L,8.60,t]);
    // Leave clearance at the west bearing arms, with independently
    // supported stone above and below the pockets.
    if(main&&row===0)cuts.push([x(1102),L,0,H]);
    if(row===2&&ring===gallery&&j===0)cuts.push([0,1.46,8.63,9.30]);
    if(row===2&&ring===pavilion&&j===4)cuts.push([L-8.04,L-5.82,8.63,9.30]);
    const edges=cuts.flatMap(q=>q.slice(0,2));
    const bounds=[...new Set([0,L,...edges,...raw.filter(u=>u>.32&&u<L-.32&&edges.every(a=>Math.abs(a-u)>.32)&&!cuts.some(c=>u>c[0]&&u<c[1]&&c[2]===8.63))])].sort((a,b)=>a-b);
    pairs(bounds,(l,r)=>{
     const omit=cuts.filter(q=>l>=q[0]-.001&&r<=q[1]+.001).map(o=>o.slice(2));
     for(const [Y,T] of intervals(omit,y,t)){
      if(T-Y<.18)continue;
      const id='super-panel-'+String(focus?us.findIndex(v=>Math.abs(v-l)<.001)+1:++num).padStart(2,'0');
      const add=(layer,n,p,q,b,c,d,e,col=metal,sp=hanger)=>block(field,layer,id,n,sp,p,q,b+dy,c+dy,d,e,col);
      const lo=l===0?.14:l+.018,hi=r===L?L-.14:r-.018,bot=Y+.018,cap=T-.018,w=hi-lo;
      const cols=Math.max(1,Math.round(w/1.12)),rows=cap-bot>2.45?2:1;
      const seed=Math.round(l*113)+row*31+j;
      const xs=range(lo,hi,cols).map((x,i)=>i&&i<cols?x+.062*Math.sin(seed+i*37):x);
      const lower=bot+.137,upper=cap-.137;
      rail(lower);rail(upper);
      // Stainless-steel picture frame, with a narrow internal stone joint.
      for(const y of [bot,cap-.028])add('joint','Stainless perimeter channel',lo,hi,y,y+.028,-.044,0,ss);
      for(const u of [lo,hi-.028])add('joint','Stainless jamb channel',u,u+.028,bot+.028,cap-.028,-.044,0,ss);
      for(const y of [lower,upper])add('support','Panel cross tube',lo+.028,hi-.028,y-.026,y+.026,-.119,-.088);
      for(let i=0;i<cols;i++){
       const ys=range(bot,cap,rows);
       if(rows===2)ys[1]+=.24*Math.sin(seed+i*11);
       const left=xs[i]+.002,right=xs[i+1]-.002;
       const faceL=i===0&&l===0?.01:left,faceR=i===cols-1&&r===L?L-.01:right;
       for(let k=0;k<rows;k++)
        add('panel','Ramon Gray stone',faceL,faceR,ys[k]+.002,ys[k+1]-.002,0,.0762,stone[(seed+i*7+k*3)%5],unitSpec);
       for(const u of [left+.22*(right-left),right-.22*(right-left)]){
        add('support','Steel hanging strut behind stone assembly',u-.023,u+.023,bot,cap,-.088,-.044);
        for(let k=0;k<rows;k++)for(const f of [.2,.8]){
         const y=ys[k]+(ys[k+1]-ys[k])*f;
         add('fixing','Hanging connector to back of limestone',u-.018,u+.018,y-.018,y+.018,-.044,.016,ss);
        }
       }
      }
      for(const u of [Math.max(.53,lo+.085),Math.min(L-.53,hi-.085)])for(const y of [lower,upper]){
       add('fixing',y===upper?'Gravity bracket':'Restraint bracket',u-.028,u+.028,y-.032,y+.032,-.366,-.119);
       add('support','Steel bearing plate',u-.052,u+.052,y-.039,y+.039,-.38,-.366,ss);
       field.part('fixing',id,'Bolt through backing plate',hanger,g=>roundFix(g,'Receiver bolt',u,y+dy,-.41,-.343,.009,metal));
      }
      const start=Math.max(.40,l),end=Math.min(L-.40,r);
      if(end>start){
       box(id+' wall','CMU backing',start,end,Y,T,-.38,-.225,'#b8b29f','backing');
       box(id+' wall','Continuous moisture-control layer',start,end,Y,T,-.225,-.223,'#6b7c79','backing');
       box(id+' wall','Continuous rigid insulation',start,end,Y,T,-.223,-.143,'#c8a76c','backing');
      }
      // A folded stainless reveal closes the back of each open seam.
      if(l>.01)box('joint '+l+' '+Y,'Recessed stainless reveal',l-.018,l+.018,bot,cap,-.041,-.037,ss,'joint');
      if(focus)sectionCap(z,l,r,Number(id.slice(-2)));
     }
    });
   }
  }
 }
};
function sectionCap(z,l,r,i){
 z.part('finish','stone-coping-'+i,'Sloping stone parapet cap',hanger,g=>sectionAlong(g,'Parapet coping segment',l+.006,r-.006,[[H,.11],[H,-.56],[H+.09,-.56],[H+.15,.11]],'#c3b8a4'));
}
