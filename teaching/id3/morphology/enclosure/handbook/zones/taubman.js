import {taubmanDatums as D} from '../cases/taubman.js';
const ft=.3048,bay=D.bay,panelW=D.panel,course=D.course,end=2*bay,height=13*course;
const start=8*bay,bottom=D.roof-height;
const classSet='https://drive.google.com/drive/folders/1aXZOSDyJiaHzyprbi7x9OG6BLw9zH9ij';
const film='https://www.flexfacades.com/projects/taubman-complex-lawrence-technological-university';
const imp='https://metlspan.com/wp-content/uploads/2022/11/Metl-Span-Architectural-Insulated-Panels-CFA-Architectural-Wall-Panel-CF-Architectural-Horizontal-Wall-Panel-with-PUR-Data-Sheet.pdf';
const owner='https://ltu-capture-cms.s3.us-east-2.amazonaws.com/external_attach/MAGs%20and%20INNO/Innovation%20Spring%202017.pdf#page=36';
const joint='https://metlspan.com/wp-content/uploads/2022/11/Metl-Span-Architectural-Panels-CF-Horizontal-book-with-part-numbers-Resources-CAD.pdf#page=6';
const s=(basis,size,source)=>({basis,size,source});
const member=s('estimated','Section depths indicative. Beam and girt axes follow the class frame.',classSet);
const cut=s('drawing','9 ft wide × 3 ft high · 9 opaque courses, 3-course clerestory and 1 roof-edge course',classSet);
const product=s('product','3 in overall. Representative 22 ga outer sheet ≈ 0.76 mm, 26 ga liner ≈ 0.46 mm. Project gauge and foam chemistry unverified.',imp);
const clip=s('product','Concealed clip/tongue arrangement from CF horizontal technical details. Project clip schedule unverified.',joint);
const wcolor='#bcbaa8',liner='#cbd5d0',steel='#546972',rails='#80979a';
export default {singleSource:true,
 label:'East laboratory frontage · two structural bays',origin:[start,bottom,0],along:[1,0],outward:[0,-1],extent:[0,end,0,height],skin:[-.88,.51],focus:[panelW*2,course*8.7],detail:[2.8,2.0],source:classSet,
 note:'Two 27 ft bays include the end of the projecting opaque band and the short roof return. The class section counts nine opaque courses, a three-course clerestory and a final roof-edge course. Aligning the section to the roof fixes its lower datum proportionally. The example joint and gauges are product references. Screen brackets and frame sizes are schematic.',
 build(z){
  // Map the very same assembly to each straight facade run.
  function field(x0,z0,sign,count,first,labFrom,labTo,tag,turn=0){
   const normal=turn?[sign,0,0]:[0,0,-sign];
   const part=(layer,id,n,sp,draw)=>{
    z.part(layer,(tag?'ax/'+normal.join('/')+'/'+tag+'/':'')+id,n,sp,receiver=>{
     const g=Object.create(receiver);
     g.mesh=(n,v,f,c)=>receiver.mesh(n,v.map(([x,y,d])=>turn?[x0-start+sign*d,y,-z0-x*sign]:[x0-start+x*sign,y,d*sign-z0]),f,c);
     draw(g);
    });
   };
   const box=(layer,id,n,sp,x0,x1,y0,y1,d0,d1,c)=>{if(x1>x0&&y1>y0&&d1>d0)part(layer,id,n,sp,g=>g.box(n,[(x0+x1)/2,(y0+y1)/2,(d0+d1)/2],[x1-x0,y1-y0,d1-d0],c));};
   if(!turn){
   const ys=D.levels.map(y=>y-bottom-.39);
   const low=k=>k>=labFrom&&k<labTo?0:6;
   const length=count*panelW;
   for(let k=first;k<=2*count;k++){
    const x=k*panelW/2,id='Girt '+k,half=.061;
    const base=Math.min(22.6*ft-bottom,Math.min(low((k-1)/2),low(k/2))*course);
    const steelPart=(n,d,t)=>box('support',id,n,member,x-t,x+t,base,height,...d,rails);
    steelPart('Girt face',[-.0822,-.0762],half);
    steelPart('Girt web',[-.2822,-.0822],.003);
    steelPart('Girt return flange',[-.2882,-.2822],half);
    for(const y of ys)if(y>=base)box('support',id,'Girt seat',member,x-half,x+half,y-.05,y+.05,-.30,-.2882,steel);
   }
  for(let row=0;row<13;row++){
   const lo=row*course,hi=lo+course,maximum=length;
   if(row>=9&&row<12)continue;
   for(let k=0;k<count;k++){
    const left=k*panelW,right=Math.min(maximum,(k+1)*panelW),id='IMP '+(k+1)+' / '+(row+1),t=.0762;
    if(row<low(k)||right-left<.01)continue;
    box('backing',id,'Interior galvanized steel liner',product,left+.004,right-.004,lo+.003,hi-.003,-t,-t+.00046,liner);
    box('panel',id,'Factory-bonded insulating core',product,left+.004,right-.004,lo+.004,hi-.004,-t+.00046,-.00076,'#d5b473');
    box('finish',id,'Exterior coated steel face',product,left+.004,right-.004,lo+.003,hi-.003,-.00076,0,wcolor);
    for(const y of [lo+.003,hi-.003])box('joint',id,'Folded steel face return at horizontal joint',clip,left+.004,right-.004,y-.00038,y+.00038,-.022,0,wcolor);
    box('joint',id,'Continuous tongue at horizontal lap',clip,left+.005,right-.005,hi-.005,hi+(row===8||row===12?-.003:.004),-.049,-.038,liner);
    for(const x of [left+.035,(left+right)/2,right-.035]){
     if(right-left<panelW-.05&&x===(left+right)/2)continue;
     part('fixing',id,'Concealed clip into girt at panel course',clip,g=>{
      g.box('Clip foot',[x,hi-.014,-.0747],[.043,.036,.003],'#9a7754');
      g.box('Clip leg',[x,hi-.003,-.05585],[.043,.003,.0347],'#9a7754');
      g.tube('Indicative concealed fixing axis',[x,hi-.016,-.066],[x,hi-.016,-.092],.0026,'#465a60');
     });
    }
   }
  }
  for(let k=0;k<count;k++){
   const left=k*panelW,right=Math.min(left+panelW,length),id='Clerestory '+(k+1),lo=9*course,hi=12*course;
   for(const d of [-.030,-.006])box('panel',id,'Clerestory glass lite',s('estimated','9 × 9 ft light. Indicative 6 mm lites and 18 mm interspace; section unavailable.',classSet),left+.05,right-.05,lo+.05,hi-.05,d,d+.006,'#84acb9');
   const edge=s('estimated','Representative 12 mm spacer at the IGU perimeter; product and project cavity dimensions unconfirmed.',classSet);
   for(const x of [left+.055,right-.055])box('joint',id,'Clerestory IGU edge spacer',edge,x-.005,x+.005,lo+.05,hi-.05,-.024,-.006,'#71888b');
   for(const y of [lo+.055,hi-.055])box('joint',id,'Clerestory IGU head or sill spacer',edge,left+.06,right-.06,y-.005,y+.005,-.024,-.006,'#71888b');
   for(const x of [left+.025,right-.025])box('support',id,'Glazing jamb',cut,x-.025,x+.025,lo,hi,-.0762,0,rails);
   for(const y of [lo+.025,hi-.025])box('joint',id,'Head or sill bound to the steel girt line',cut,left+.05,right-.05,y-.025,y+.025,-.0762,0,rails);
  }
   }
  const foilLo=22.6*ft-bottom,step=turn?turn/(2*count):panelW/2;
  for(let k=0;k<2*count;k++){
   const left=k*step,right=left+step,id='ETFE '+(k+1);
   // Continue the four terminal foils to the perpendicular edge rails.
   const a=left===0&&(tag==='east'||tag==='west')?-D.scrim:left+.002;
   const b=k===2*count-1&&(tag===''||tag==='bridge')?right+D.scrim:right-.002;
   box('finish',id,'Single-layer tensioned ETFE foil',s('estimated','Nominal 250 μm foil. Module inferred from the elevation.',film),a,b,foilLo,height,D.scrim,D.scrim+D.film,'#d3ded7');
   for(const y of [foilLo+.021,height-.021]){
    if(a<left||b>right)box('joint',id,'ETFE perimeter tensioning rail',member,a<left?a+.049:right,a<left?left:b-.049,y-.021,y+.021,D.scrim-.038,D.scrim,rails);
    box('joint',id,'ETFE perimeter tensioning rail',member,left+.018,right-.018,y-.021,y+.021,D.scrim-.038,D.scrim,rails);
   }
   for(const x of [left+.009,right-.009])
    box('support',id,'Vertical ETFE edge rail',member,x-.009,x+.009,foilLo,height,D.scrim-.049,D.scrim,rails);
  }
  for(let k=first;k<=2*count;k++){
   const x=k*step,id='Screen support '+k;
   if(turn){
    const a=Math.max(.90,Math.min(turn-.90,x));
    box('support',id,'Return post',member,a-.035,a+.035,foilLo,height,.12,.20,steel);
    for(const y of D.levels.slice(1).map(h=>h-bottom-.39))
     box('support',id,'Return seat',member,a-.035,a+.035,y-.04,y+.04,-.16,.12,steel);
    for(const y of [foilLo+.021,height-.12])
     box('support',id,'Return arm',member,Math.min(a,x)-.009,Math.max(a,x)+.009,y-.021,y+.021,.20,D.scrim-.049,steel);
    continue;
   }
   for(const y of [foilLo+.021,height-.12]){
    // Offsets meet the girt below the glass and at the roof band.
    box('support',id,'Screen outrigger',s('estimated','Schematic connection from the screen to a vertical steel girt. Proprietary joint not published.',film),x-.009,x+.009,y-.021,y+.021,-.0762,D.scrim-.049,steel);
   }
  }
  }
  field(D.length,-D.scrim,1,7,0,0,0,'south',D.west+2*D.scrim);
  field(0,D.width+D.scrim,-1,8,0,0,0,'north',D.width+2*D.scrim);
  field(start,0,1,6,1,0,5,'');
  field(0,0,1,24,0,9,24,'east');
  field(D.length,D.west,-1,16.5,0,0,12,'west');
  field(3.5*bay,D.width,-1,10.5,0,0,0,'bridge');
 }
};
