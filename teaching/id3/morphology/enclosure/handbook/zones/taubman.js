import {taubmanDatums as D} from '../cases/taubman.js';
const ft=.3048,bay=D.bay,panelW=D.panel,course=D.course,end=2*bay,height=13*course;
const start=8*bay,bottom=D.roof-height,metalEnd=D.metalEnd-start;
const classSet='https://drive.google.com/drive/folders/1aXZOSDyJiaHzyprbi7x9OG6BLw9zH9ij';
const elevation='https://drive.google.com/file/d/1AZj8CnJqPN5lDo79N9TUJ3necyPNANUa/view';
const film='https://www.flexfacades.com/projects/taubman-complex-lawrence-technological-university';
const imp='https://metlspan.com/wp-content/uploads/2022/11/Metl-Span-Architectural-Insulated-Panels-CFA-Architectural-Wall-Panel-CF-Architectural-Horizontal-Wall-Panel-with-PUR-Data-Sheet.pdf';
const owner='https://ltu-capture-cms.s3.us-east-2.amazonaws.com/external_attach/MAGs%20and%20INNO/Innovation%20Spring%202017.pdf#page=36';
const joint='https://metlspan.com/wp-content/uploads/2022/11/Metl-Span-Architectural-Panels-CF-Horizontal-book-with-part-numbers-Resources-CAD.pdf#page=6';
const s=(basis,size,source)=>({basis,size,source});
const grid=s('drawing','27 ft / 9 ft / 4 ft 6 in intervals · ID3 slides 17–27',classSet);
const member=s('estimated','Section depths indicative. Beam and girt axes follow the class frame.',classSet);
const cut=s('drawing','9 ft wide × 3 ft high · 9 opaque courses, 3-course clerestory and 1 roof-edge course',classSet);
const product=s('product','3 in overall. Representative 22 ga outer sheet ≈ 0.76 mm, 26 ga liner ≈ 0.46 mm. Project gauge and foam chemistry unverified.',imp);
const clip=s('product','Concealed clip/tongue arrangement from CF horizontal technical details. Project clip schedule unverified.',joint);
const rc=s('estimated','End return positions trace the elevation. Depth shown is a cropped length; actual corner trim profile unavailable.',elevation);
const wcolor='#bcbaa8',liner='#cbd5d0',steel='#546972',rails='#80979a';
export default {
 label:'East laboratory frontage · two structural bays',origin:[start,bottom,0],along:[1,0],outward:[0,-1],extent:[0,end,0,height],skin:[-.88,.51],focus:[panelW*2,course*8.7],detail:[2.8,2.0],source:classSet,
 note:'Two 27 ft bays include the end of the projecting opaque band and the short roof return. The class section counts nine opaque courses, a three-course clerestory and a final roof-edge course. Aligning the section to the roof fixes its lower datum proportionally. The example joint and gauges are product references.',
 build(z){
  const box=(layer,id,n,sp,x0,x1,y0,y1,d0,d1,c)=>{if(x1>x0&&y1>y0&&d1>d0)z.part(layer,id,n,sp,g=>g.box(n,[(x0+x1)/2,(y0+y1)/2,(d0+d1)/2],[x1-x0,y1-y0,d1-d0],c));};
  const horizontal=(layer,id,n,sp,x,y,d,len,h,b,tw,tf,c)=>z.part(layer,id,n,sp,g=>{
   for(const yy of [y-h/2+tf/2,y+h/2-tf/2])g.box(n,[x+len/2,yy,d],[len,tf,b],c);
   g.box(n,[x+len/2,y,d],[len,h-2*tf,tw],c);
  });
  for(let a=0;a<=2;a++){
   const x=a*bay,id='Primary '+(8+a);
   z.part('primary',id,'Steel column on the 27 ft grid',s('estimated','27 ft axis documented. Representative 280 mm I-section, 18 mm flanges and 12 mm web.',classSet),g=>{
    for(const dd of [-.44-.14+.009,-.44+.14-.009])g.box('Column flange',[x,height/2,dd],[.28,height,.018],steel);
    g.box('Column web',[x,height/2,-.44],[.012,height,.28-.036],steel);
   });
  }
  const ys=D.levels.map((y,j)=>y-bottom-(j===2?.14:.18)-.23);
  for(const [j,y] of ys.entries()){
   horizontal('primary','Edge '+j,'Perimeter girder between column flanges',member,0,y,-.44,end,.46,.23,.011,.017,steel);
   for(let k=0;k<=6;k++)z.part('secondary','Beam '+k+' / '+j,'Secondary beam entering the edge girder',s('estimated','9 ft grid documented. Representative 150 × 320 mm I-section.',classSet),g=>{
    const primary=k%3===0,h=primary?.50:.32,cy=y+.23-h/2;
    g.wideFlange(primary?'Transverse primary girder':'Secondary floor beam',[k*panelW,cy,-.555],[k*panelW,cy,-1.30],primary?.34:.15,h,primary?.012:.009,primary?.018:.014,rails);
   });
  }
  for(let k=0;k<=12;k++){
   const x=k*panelW/2,id='Girt '+k, half=k%2?.035:.061;
   z.part('support',id,k%2?'Intermediate vertical girt':'Girt receiving two panel ends',member,g=>{
    g.box('Girt face',[x,height/2,-.0792],[half*2,height,.006],rails);
    g.box('Girt web',[x,height/2,-.1822],[.006,height,.2],rails);
    g.box('Girt return flange',[x,height/2,-.2852],[half*2,height,.006],rails);
    for(const y of ys)g.box('Steel girt seat back to edge girder',[x,y+.23-.017,-.307],[half*2,.05,.05],rails);
   });
  }
  // The projecting wall ends between the 4 ft 6 in stations. Its cropped last
  // panel needs a terminal jamb in addition to the regular intermediate girts.
  box('support','Opaque band return','Terminal girt behind the end of the projecting band',rc,metalEnd-.064,metalEnd+.012,0,6*course,-.288,-.076,rails);
  for(let row=0;row<13;row++){
   const lo=row*course,hi=lo+course,maximum=row<6?metalEnd:end-D.scrim;
   if(row>=9&&row<12)continue;
   for(let k=0;k<6;k++){
    const left=k*panelW,right=Math.min(maximum,(k+1)*panelW),id='IMP '+(k+1)+' / '+(row+1),t=.0762;
    if(right-left<.01)continue;
    box('backing',id,'Interior galvanized steel liner',product,left+.004,right-.004,lo+.003,hi-.003,-t,-t+.00046,liner);
    box('panel',id,'Factory-bonded insulating core',product,left+.004,right-.004,lo+.004,hi-.004,-t+.00046,-.00076,'#d5b473');
    box('finish',id,'Exterior coated steel face',product,left+.004,right-.004,lo+.003,hi-.003,-.00076,0,wcolor);
    for(const y of [lo+.003,hi-.003])box('joint',id,'Folded steel face return at horizontal joint',clip,left+.004,right-.004,y-.00038,y+.00038,-.022,0,wcolor);
    box('joint',id,'Continuous tongue at horizontal lap',clip,left+.005,right-.005,hi-.005,hi+.004,-.049,-.038,liner);
    for(const x of [left+.035,(left+right)/2,right-.035]){
     if(right-left<panelW-.05&&x===(left+right)/2)continue;
     z.part('fixing',id,'Concealed clip into girt at panel course',clip,g=>{
      g.box('Clip foot',[x,hi-.014,-.079],[.043,.036,.003],'#9a7754');
      g.box('Clip leg',[x,hi-.003,-.059],[.043,.003,.041],'#9a7754');
      g.tube('Indicative concealed fixing axis',[x,hi-.016,-.066],[x,hi-.016,-.092],.0026,'#465a60');
     });
    }
   }
  }
  for(let k=0;k<6;k++){
   const left=k*panelW,right=Math.min(left+panelW,end-D.scrim),id='Clerestory '+(k+1),lo=9*course,hi=12*course;
   for(const d of [-.030,-.006])box('panel',id,'Clerestory glass lite',s('estimated','9 × 9 ft light. Indicative 6 mm lites and 18 mm interspace; section unavailable.',classSet),left+.05,right-.05,lo+.05,hi-.05,d,d+.006,'#84acb9');
   const edge=s('estimated','Representative 12 mm spacer at the IGU perimeter; product and project cavity dimensions unconfirmed.',classSet);
   for(const x of [left+.055,right-.055])box('joint',id,'Clerestory IGU edge spacer',edge,x-.005,x+.005,lo+.05,hi-.05,-.024,-.006,'#71888b');
   for(const y of [lo+.055,hi-.055])box('joint',id,'Clerestory IGU head or sill spacer',edge,left+.06,right-.06,y-.005,y+.005,-.024,-.006,'#71888b');
   for(const x of [left+.025,right-.025])box('support',id,'Glazing jamb',cut,x-.025,x+.025,lo,hi,-.076,0,rails);
   for(const y of [lo+.025,hi-.025])box('joint',id,'Head or sill bound to the steel girt line',cut,left+.05,right-.05,y-.025,y+.025,-.076,0,rails);
  }
  const foilLo=22.6*ft-bottom;
  for(let k=0;k<12;k++){
   const left=k*panelW/2,right=left+panelW/2,id='ETFE '+(k+1);
   box('finish',id,'Single-layer tensioned ETFE foil',s('estimated','4 ft 6 in module at 18 in standoff. 250 μm nominal representation; installed foil gauge unpublished.',film),left+.012,right-.012,foilLo,height,D.scrim,D.scrim+D.film,'#d3ded7');
   for(const y of [foilLo+.021,height-.021])box('joint',id,'ETFE perimeter tensioning rail',s('estimated','Head and sill of the screen panel. Representative 42 mm face and 38 mm depth; exact proprietary section unresolved.',film),left+.018,right-.018,y-.021,y+.021,D.scrim-.038,D.scrim,rails);
   box('support',id,'Vertical ETFE edge rail',s('estimated','Screen edge from photograph; rail cross-section indicative.',film),left-.018,left+.018,foilLo,height,D.scrim-.049,D.scrim,rails);
  }
  for(let k=0;k<=6;k++)for(const y of [foilLo+.021,height-.033]){
   box('support','Outrigger '+k,'Steel outrigger back to primary edge',s('estimated','9 ft centers documented. 54 × 46 mm support envelope indicative.',classSet),k*panelW-.027,k*panelW+.027,y-.023,y+.023,-.34,.442,steel);
  }
  for(const [x,lo,hi,label] of [[metalEnd,0,6*course,'Opaque band return'],[end-D.scrim,6*course,height,'End of upper enclosure']]){
   box('finish',label,'Exterior facing turns onto short return',rc,x-.00076,x,lo,hi,-.64,0,wcolor);
   box('panel',label,'Insulated return stops at section cut',rc,x-.0762,x-.00076,lo,hi,-.64,-.0762,'#d5b473');
  }
  const returnSpec=s('estimated','LTU documents that the single-layer screen wraps the building. Cropped to 0.64 m behind the front. The 250 μm illustrative gauge is shared by all film pieces.',owner);
  box('finish','ETFE end return','ETFE turns around the end of the laboratory bar',returnSpec,end,end+D.film,foilLo,height,-.64,D.scrim,'#d3ded7');
  box('support','ETFE end return','Vertical corner rail receiving two perpendicular films',returnSpec,end-.036,end,foilLo,height,D.scrim-.049,D.scrim,rails);
  box('finish','Soffit','Panel face turns beneath projecting opaque volume',rc,0,metalEnd,0,.00076,-.64,0,wcolor);
 }
};
