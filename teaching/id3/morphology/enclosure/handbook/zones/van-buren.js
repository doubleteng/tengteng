const project='https://www.riversidegroup.net/projects/van-buren-u-s-land-point-of-entry/';
const extrusion='https://www.riversidegroup.net/wp-content/uploads/2022/06/R4-500-June17.22-2.jpg';
const product='https://www.riversidegroup.net/systems/';
const pattern='https://drive.google.com/open?id=1lFnTRQmFXxBPTGtfraDV0Cme8tBqf3z5';
const axon='https://drive.google.com/open?id=1Lp5aovqjBKmH6JtkqWAPWflowON-w59O';
import {wings,footprint,inset,lowOpen,highOpen} from '../cases/van-buren.js';
const [A,B]=footprint(wings[0]),L=Math.hypot(B[0]-A[0],B[1]-A[1]);
const origin=[A[0],0,A[1]],along=B.map((b,j)=>(b-A[j])/L),outward=[-along[1],along[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1],sub=(a,b)=>a.map((x,i)=>x-b[i]);
const colors=['#484e4e','#5b605c','#373f41'],metal='#778681';
const estimate='Indicative section and spacing. Project shop drawings unavailable.';
function box(z,layer,id,name,a,b,lo,hi,d,e,col=metal,size=estimate,basis='estimated',source=axon){
 z.part(layer,id,name,{basis,size,source},g=>g.box(name,[(a+b)/2,(lo+hi)/2,(d+e)/2],[b-a,hi-lo,e-d],col));
}
function edge(z,id,x,lo,hi,right){
 const s=right?-1:1,w=x+s*.009525,inward=.025;
 const name='R4-500 aluminium perimeter extrusion';
 // Folded shapes follow the manufacturer's section. Cross-section dimensions are diagrammatic.
 const line=[[0,-.003175],[s*.023,-.003175],[s*.023,-.007],[s*.004,-.007],[s*.004,-.053],[s*inward,-.053],[s*inward,-.058],[0,-.058]].map(([u,d])=>[u+w,lo,d]);
 z.part('support',id,name,{basis:'product',size:'R4-500 skin projects ¼–½ in beyond its perimeter extrusion. ⅜ in used here. Extrusion section dimensions estimated.',source:product},g=>g.plate(name,line,[0,hi-lo,0],'#8b9693'));
}
function plate(z,id,l,r,y,t,i){
 const a=l+.008,b=r-.008,lo=y+.007,hi=t-.007;
 box(z,'panel',id,'Anodised aluminium face plate · ⅛ in',a,b,lo,hi,-.003175,0,colors[i%3],'Solid aluminium example. Riverside also supplied ACM and perforated panels.','product',project);
 box(z,'backing',id,'Weather barrier',l,r,y,t,-.20,-.198,'#434544');
 box(z,'backing',id,'Exterior insulation',l,r,y,t,-.198,-.13,'#cfa86b');
 const start=a+(id==='Plate corner 0'?.102:0),end=b-(id==='Plate corner 1'?.102:0);
 for(const x of [start,end]){
  const s=x===start?1:-1,u=x+s*.022;
  edge(z,id,x,lo+.009525,hi-.009525,x===end);
  for(const f of [.18,.82]){
   const v=lo+f*(hi-lo);
   // Turn the receiver at a mitred corner so the anchor still lands in concrete.
   const heel=u+(x===start&&start>a?.323:x===end&&end<b?-.323:0);
   if(heel!==u){
    const section=[[-.017,-.058],[-.017,-.075],[.306,-.075],[.306,-.20],[.34,-.20],[.34,-.058]].map(([q,d])=>[u+s*q,v-.05,d]);
    z.part('support',id,'Concealed receiver',{source:extrusion,size:estimate,basis:'estimated'},g=>g.plate('Concealed receiver',section,[0,.10,0],metal));
   }else box(z,'support',id,'Concealed receiver',u-.017,u+.017,v-.05,v+.05,-.20,-.058,metal,estimate,'estimated',extrusion);
   z.part('fixing',id,'Receiver anchor',{source:extrusion,size:estimate,basis:'estimated'},g=>g.tube('Receiver anchor',[heel,v,-.28],[heel,v,-.09],.005,'#555f65'));
  }
 }
 for(const v of [lo+.015525,hi-.015525])box(z,'support',id,'R4-500 horizontal perimeter extrusion',start+.034525,end-.034525,v-.006,v+.006,-.058,-.003175);
}
function glass(z,id,a,b,y,t){
 const f=.035;
 box(z,'panel',id,'Flush patterned glazing',a+f,b-f,y+f,t-f,-.024,0,'#93b1b5','Silk-screen pattern and glass makeup indicative.','estimated',pattern);
 for(const u of [a,b-f]){
  box(z,'support',id,'Window frame jamb',u,u+f,y+.024,t-.024,-.17,0,'#475558');
  for(const v of [y,t-.024])box(z,'fixing',id,'Window frame seat',u,u+f,v,v+.024,-.25,-.03);
 }
 for(const v of [y,t-f])box(z,'support',id,'Window frame transom',a+f,b-f,v,v+f,-.165,0,'#475558');
}
function facade(z,len,H,end){
 const split=H*.415,at=x=>.65+(len-1.30)*(x-158)/757;
 const tail=end?158:738,count=Math.ceil((at(915)-at(tail))/1.5);
 const grid=Array.from({length:count+1},(_,j)=>tail+(915-tail)*j/count);
 // Each band has its own openings. No seam from the other band cuts a lite.
 for(const [row,y,t,holes] of [[0,0,split,lowOpen],[1,split,H,highOpen]]){
  const open=end?[]:holes;
  const cuts=[...new Set([...(end?[]:[158,218,268,318,368,418,468,518,568,618,668,718,...open.flat()]),...grid])]
   .filter(x=>!open.some(([a,b])=>x>a&&x<b||Math.abs(a-x)===1&&x!==b||Math.abs(b-x)===1&&x!==a)).sort((a,b)=>a-b);
  const solid=(a,b)=>!open.some(([l,r])=>l<(a+b)/2&&r>(a+b)/2)&&a<tail;
  for(let j=1;j<cuts.length;j++){
   const a=cuts[j-1],b=cuts[j],id=row+'.'+j;
   if(solid(a,b))plate(z,'Plate '+id,at(a),at(b),y,t,j+row);
   else glass(z,'Glass '+id,at(a),at(b),y,t);
  }
  const joints=end?[]:[158,218,268,318,369,418,468,519,568,617,668,717,738];
  for(let j=1;j<joints.length;j++){
   const l=joints[j-1],r=joints[j],xs=[l,...open.flat().filter(x=>x>l&&x<r),r];
   for(let k=1;k<xs.length;k++)if(solid(xs[k-1],xs[k]))
    box(z,'backing','Precast backup '+j,'Notched precast concrete',at(xs[k-1]),at(xs[k]),y,t,-.37,-.20,'#adb0a5');
  }
 }
 for(const [i,a,b] of [[0,0,.65],[1,len-.65,len]]){
  box(z,'backing','Precast backup corner '+i,'Notched precast concrete',a,b,0,H,-.37,-.20,'#adb0a5');
  plate(z,'Plate corner '+i,a,b,0,H,i);
 }
 box(z,'secondary','Head','Wall head closure',0,len,H,H+.70,-.27,0,'#54595c');
}
export default {singleSource:true,
 label:'Patterned plate wall · long wing',origin,along,outward,extent:[0,L,0,6.32],skin:[-.38,.01],focus:[L*.266,2.6],detail:[2.05,1.85],source:pattern,
 note:'The architect’s diagrams separate the glazing slots, aluminium strips and notched precast bays. The pattern is repeated on unmeasured elevations. Plate selection, insulation, corners and anchors are illustrative.',
 captions:{
  3:'The glass and aluminium share an outside face. The narrower aluminium joints do not dictate the concrete bay width.',
  4:'An anodised plate projects beyond its perimeter extrusion. A drainage cavity separates the rails from the insulation.',
  5:'Two pairs of concealed receivers connect the extrusions to the precast wall. The attachment layout is illustrative.'
 },
 build(z){
  for(const [i,w] of wings.entries()){
   const ring=footprint(w),inner=inset(ring,1);
   for(let j=0;j<4;j++){
    const k=(j+1)%4,a=ring[j],b=ring[k],len=Math.hypot(...sub(b,a)),u=sub(b,a).map(q=>q/len);
    const left=dot(sub(inner[j],a),u),right=dot(sub(inner[k],b),u);
    const n=sub(a,inner[j]).map((q,h)=>q+left*u[h]);
    const prefix=i||j?'ax/'+n[0]+'/0/'+n[1]+'/'+i+'-'+j+'/':'';
    const wall={part(layer,id,name,spec,draw){
     z.part(layer,prefix+id,name,spec,receiver=>{
      const g=Object.create(receiver);
      g.mesh=(name,v,f,c)=>receiver.mesh(name,v.map(([x,y,d])=>{
       // Mitre both ends on the common bisector, including the backing.
       if(Math.abs(x)<1e-7)x=-d*left;
       if(Math.abs(x-len)<1e-7)x=len-d*right;
       const q=sub(a,A).map((e,h)=>e+x*u[h]+d*n[h]);
       return [dot(q,along),y,dot(q,outward)];
      }),f,c);
      draw(g);
     });
    }};
    facade(wall,len,w.height-.82,j%2);
   }
  }
 }
};
