// The two nearly frontal COOKFOX photographs share the jambs of the boardwalk entrance.
// Stations increase from the archive corner (left in the photographs) towards the theater.
const maker='https://dmd-world.com/projects/bruce-springsteen-archives';
const process='https://debrief.zakwof.com/storage/figures/3c/3caa9bdacb4040954c81dc8f5909cf06590902ed035ae95aa88e705afd886328.jpg';
const length=206*.3048,height=30*.3048;
const station=px=>(px-132)*length/771;
const bands=[.28,2.82,5.54,height];
const ticks=[132,214,270,371,438,466,503,531,598,629,703,776,852,903];
const joints=ticks.flatMap((a,i)=>{
 if(i===ticks.length-1)return [a];
 const b=ticks[i+1],count=Math.round((b-a)/9.35);
 return Array.from({length:count},(_,k)=>a+(b-a)*k/count);
});
const source=(size,url=maker)=>({basis:'estimated',size,source:url});
const patina=['#9c6041','#a96a46','#8f573d','#a46443','#ad7250','#965b3c'];
const steel='#555e5d',glass='#72979e';
function block(g,n,a,b,c,d,e,f,color){
 if(b>a&&d>c&&f>e)g.box(n,[(a+b)/2,(c+d)/2,(e+f)/2],[b-a,d-c,f-e],color);
}
function profile(g,name,points,bottom,top,color){
 g.plate(name,points.map(([x,d])=>[x,bottom,d]),[0,top-bottom,0],color);
}
function metal(z,id,a,b,y,h,kind,hand,colour){
 const gauge=.003,projection=kind==='angled'?.21:0;
 const def=source('Station and type traced from completed elevation. Sheet gauge 3 mm, edge return and projection are indicative.');
 z.part('panel',id,kind==='angled'?'Inclined steel cassette':'Flat steel cassette',def,g=>{
  // A single brake-formed section extruded through the course, with a planar face
  // and end returns. The projection is constant over its height.
  const back=-.032,l=hand>0?0:projection,r=hand>0?projection:0;
  const slope=(r-l)/(b-a),inset=gauge*Math.hypot(1,slope);
  profile(g,'Weathering-steel face and integral side returns',[[a,back],[a,l],[b,r],[b,back],[b-gauge,back],[b-gauge,r-slope*gauge-inset],[a+gauge,l+slope*gauge-inset],[a+gauge,back]],y,h,colour);
 });
 z.part('backing','wall-'+id,'Continuous insulation behind rainscreen',source('Fibrous boards and dark backing visible during erection. Depth of insulation and membrane thickness are indicative.',process),g=>{
  block(g,'Fibrous insulation board',a,b,y,h,-.178,-.078,'#b8ac8f');
  block(g,'Dark continuous backing',a,b,y,h,-.1795,-.178,'#505453');
 });
 z.part('fixing','retainer-'+id,'Rainscreen edge retention',source('Head visible on the exposed panel edge. Fastener size and concealed engagement are indicative.',process),g=>{
  const x=hand>0?a+.035:b-.035,front=kind==='angled'?projection*.035/(b-a):0;
  g.tube('Lower fixing head and shank',[x,y+.045,-.05],[x,y+.045,front+.003],.0045,steel);
 });
}
function rail(z,id,a,b,y){
 z.part('support',id,'Horizontal rainscreen rail',source('Course rail visible during erection. Folded section dimensions proportional.',process),g=>{
  const w=.053,t=.002;
  g.plate('Folded metal course rail',[[a,y-.026,-.032],[a,y+.027,-.032],[a,y+.027,-.032-t],[a,y-.026+t,-.032-t],[a,y-.026+t,-.032-w+t],[a,y+.005,-.032-w+t],[a,y+.005,-.032-w],[a,y-.026,-.032-w]],[b-a,0,0],steel);
 });
}
function curtain(z,id,a,b,y,h,entry){
 const desc=source('Bay subdivision and transoms read from the finished entrance photograph. Glass make-up, frame sections and recess are indicative.');
 z.part('panel',id,entry?'Entrance insulating glass':'Screened window glazing',desc,g=>{
  const leafPair=entry&&/^entry-(2|4)-0$/.test(id),center=(a+b)/2;
  const edges=leafPair?[[a+.073,center-.032],[center+.032,b-.073]]:[[a+.025,b-.025]];
  const bottom=leafPair?.095:y+.025,top=leafPair?h-.07:h-.025;
  for(const [left,right] of edges){
   for(const d of [-.277,-.253])block(g,'Glazing leaf',left,right,bottom,top,d,d+.006,glass);
   for(const x of [left,right-.009])block(g,'IGU edge spacer',x,x+.009,bottom,top,-.271,-.253,'#647478');
   for(const v of [bottom,top-.009])block(g,'IGU edge spacer',left+.009,right-.009,v,v+.009,-.271,-.253,'#647478');
  }
 });
 z.part('support',id,'Glazing edge support',desc,g=>{
  block(g,'Vertical glazing mullion',a-.025,a+.025,y,h,-.355,-.247,steel);
  if(y===bands[0])block(g,'Bearing below window mullion',a-.025,a+.025,0,y,-.355,-.247,steel);
  if(h===height)block(g,'Window seat at roof girder',a-.023,a+.023,height-.497,height-.445,-.39,-.355,steel);
  block(g,'Glazing transom',a+.025,b-.025,h-.025,h,-.33,-.247,steel);
 });
}
const ranges=[[132,466,'Archive frontage'],[466,629,'Boardwalk entrance'],[629,903,'Theater frontage']];
function build(z){
 for(let k=0;k<3;k++){
  const y=bands[k],h=bands[k+1];
  for(let i=1;i<joints.length;i++){
   const left=joints[i-1],right=joints[i],px=(left+right)/2;
   const a=station(left)+.006,b=station(right)-.006,id='W-'+k+'-'+i;
   const entrance=px>531&&px<598;
   const screened=(k===2&&(entrance||px>703&&px<776))||(k===0&&px>466&&px<503);
   if(entrance&&k<2)continue;
   if(screened){
    const w=(b-a)*.53;
    z.part('panel',id,'Weathering-steel window blade',source('Blade spacing and width-to-opening ratio from the front view. Plate thickness and rotation are proportional.'),g=>{
     profile(g,'Shading plate',[[a,-.10],[a+w,.11],[a+w+.002,.105],[a+.002,-.105]],y+.009,h-.009,patina[i%6]);
    });
    curtain(z,'window-'+k+'-'+i,a,b,y,h,false);
    z.part('support','shade-'+id,'Bearing of the blade on its back frame',source('Connection envelope at the mullion. Bracket profile is schematic.',process),g=>{
     for(const end of [y+.07,h-.07])block(g,'Blade support at window',a-.008,a+.008,end-.024,end+.024,-.247,-.095,steel);
    });
   }else{
    const inclined=k===2?(px<270||px>371&&px<466||px>776):k===1?(px>214&&px<438||px>598&&px<776):(px<214||px>503&&px<531||px>598&&px<704||px>852);
    metal(z,id,a,b,y+.009,h-.009,inclined?'angled':'flat',k===1?-1:1,patina[(i*5+k*3)%6]);
    const x=a+.035,concrete=px>598;
    const receiver=concrete?-.40:-.225;
    z.part('support','carrier-'+id,'Indicative support behind opaque panel',source('Section and anchorage are a teaching reconstruction. The erection photograph shows the rail and boards; concealed connections are not published.',process),g=>{
      if(!concrete)profile(g,'Indicative vertical channel behind insulation',[[x-.032,-.181],[x+.032,-.181],[x+.032,receiver],[x+.029,receiver],[x+.029,-.184],[x-.029,-.184],[x-.029,receiver],[x-.032,receiver]],y,h,steel);
      const depth=concrete?receiver:-.183;
      block(g,'Indicative rail cleat to backing support',x-.026,x+.026,y+.043,y+.048,depth,-.033,steel);
      block(g,'Indicative cleat bearing leg',x-.026,x+.026,y+.048,y+.094,depth,depth+.004,steel);
    });
    if(!concrete&&k===2)z.part('fixing','seat-'+id,'Indicative roof restraint at perimeter girder',source('Steel edge beam is documented. Bracket section, material and bolt pattern are unpublished.'),g=>{
      block(g,'Indicative restraint to perimeter steel',x-.032,x+.032,height-.520,height-.48,-.39,-.221,steel);
    });
   }
  }
  // Each installation zone owns its own profiled rail. Stop at the entrance void.
  for(const [left,right] of ranges)for(const [a,b] of (k<2?[[left,Math.min(right,531)],[Math.max(left,598),right]]:[[left,right]])){
   if(b>a)rail(z,'rail-'+k+'-'+a,station(a),station(b),y+.048);
  }
 }
 const start=station(531),stop=station(598);
 const bays=[0,.09,.47,.55,.91,1];
 for(let j=1;j<bays.length;j++){
  const a=start+bays[j-1]*(stop-start),b=start+bays[j]*(stop-start);
  for(const [k,[y,h]] of [[0,2.82],[2.82,5.54]].entries()){
   const id='entry-'+j+'-'+k;
   curtain(z,id,a,b,y,h,true);
   if(k===0&&(j===2||j===4)){
    z.part('panel',id,'Framed pair of glazed entrance doors',source('Door pair and stiles visible in the frontal entrance photograph. Frame and glass dimensions are proportional.'),g=>{
     const mid=(a+b)/2;
     for(const [left,right] of [[a+.027,mid-.003],[mid+.003,b-.027]]){
      const stile=.029,start=left===a+.027?a+.073:left+stile,end=right===b-.027?b-.073:right-stile;
      block(g,'Door stile',left,start,.03,h-.025,-.301,-.239,steel);
      block(g,'Door stile',end,right,.03,h-.025,-.301,-.239,steel);
      block(g,'Door bottom rail',start,end,.03,.095,-.301,-.239,steel);
      block(g,'Door head rail',start,end,h-.07,h-.025,-.301,-.239,steel);
     }
    });
   }
  }
 }
 for(const [start,end] of [[132,531],[598,903]])z.part('backing','plinth-'+start,'Exposed concrete plinth',source('Base course and entrance break from photographs. Exposed height estimated.'),g=>{
  block(g,'Concrete upstand',station(start),station(end),0,.28,-.19,-.035,'#a6a39a');
 });
}
export default {
 completeElevation:true,label:'Boardwalk entrance elevation',origin:[length,0,0],along:[-1,0],outward:[0,-1],
 extent:[0,length,0,height],skin:[-.36,.22],focus:[station(513),4.1],detail:[1.6,1.8],source:maker,
 regions:ranges.map(([a,b,label])=>({label,from:station(a)-1e-8,to:station(b)})),
 captions:{3:'Compare the two installed panel edges and the course rail behind them.',4:'The angled face and its returned edges are one formed steel sheet. The backing stays behind the ventilated cavity.',5:'The erection photograph locates the course rail ahead of the fibrous insulation. The concealed rail-to-building connection is unpublished.'},
 note:'The finished boardwalk elevation is traced from COOKFOX photographs published by DMD. Panel widths and course elevations are scaled. Concealed fasteners, sheet gauge, and individual glass plies are indicative.',build
};
