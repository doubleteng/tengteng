import {frameSpans,insidePlan,ellipseXZ} from './surveyed-framing.js';
import {piercedSlab} from './facade-solid-helpers.js';
const ft=.3048, bay=27*ft, length=10*bay, width=70*ft, roof=44*ft;
// Shared survey datums keep selected construction and the parent building coincident.
export const taubmanDatums={bay,roof,width,length,edge:.44,levels:[14*ft,28.5*ft,roof],
  panel:9*ft,course:3*ft,film:.00025,scrim:.4572,metalEnd:.961*length};
const steel='#536b70', girt='#82989b', glass='#91b7c1', foil='#dbded3', face='#b7b4a4';
function frame(g){
  // Screen-coordinate traces of 2.1, 2.2 and 2.3 plan drawings, independently
  // registered at the east curtain line, the far bar end and the spiral stair.
  const groundOuter=[[305,50],[580,50],[580,143],[417,143],[416,156],[393,156],[393,121],[344,121],[344,163],[305,163]];
  const labOuter=[[365,10],[687,10],[687,128],[661,128],[656,140],[534,140],[534,101],[413,101],[413,115],[372,115],[372,101],[365,101]];
  const topOuter=[[179,13],[650,13],[650,141],[410,141],[400,132],[391,119],[380,111],[370,108],[357,110],[347,117],[342,127],[342,143],[349,155],[358,166],[179,166]];
  const groundMap=([u,v])=>[(u-177)*length/(580-177),(v-50)*width/(177-50)];
  const labMap=([u,v])=>[(u-220)*length/(687-220),(v-10)*width/(165-10)];
  const topMap=([u,v])=>[(u-179)*length/(650-179),(v-13)*width/(166-13)];
  const floors=[
    [groundOuter.map(groundMap)],
    [labOuter.map(labMap)],
    [topOuter.map(topMap),ellipseXZ(259,134,19,29,.55).map(topMap)]
  ];
  const northUpper=[ [0,0],[length,0],[length,width],[0,width] ];
  const roofRings=[topOuter.map(topMap),ellipseXZ(...topMap([259,134]),3.0,3.8,.55)];
  const ys=[0,...taubmanDatums.levels];
  // At the transverse section the third floor stops at the hall. Its upper
  // footprint loses the strip from the north face to the intermediate aisle.
  const hallOpening=[[449,18],[645,18],[645,69],[449,69]].map(topMap);
  floors[2].push(hallOpening);
  for(let n=0;n<3;n++){
    piercedSlab(g,n===0?'Recessed ground-floor slab · plan 2.1':n===1?'Level 2 slab · west porch cut-back and stair':'Level 3 slab · oval cut and double-height laboratory',floors[n],ys[n]-.18,.18,'#aeb7af');
  }
  piercedSlab(g,'Roof deck · oval roof penetration and outer bar',roofRings,roof-.14,.14,'#bcc3b6');
  const levels=[floors[1],floors[2],roofRings];
  const stops=[.44,width*.52,width-.44],yroof=taubmanDatums.roof;
  function locate(x,z,lo,hi,name){
    if(hi>lo)g.wideFlange(name,[x,lo,z],[x,hi,z],.28,.28,.012,.018,steel);
  }
  for(let c=0;c<=10;c++)for(const z of stops){
    const x=c*bay,probe=Math.max(.08,Math.min(length-.08,x)),localZ=z;
    const lower=insidePlan(floors[0],probe,localZ,.24),floor2=insidePlan(floors[1],probe,localZ,.28);
    if(lower||c>=8&&z===.44)locate(x,z,0,yroof-.14,'Steel column · occupied ground footprint or drawing-registered outer bay');
    else if(floor2)locate(x,z,ys[1],yroof-.14,'Steel column above the recessed ground storey');
    else if(c===0||c===10)locate(x,z,0,yroof-.14,'End-frame column visible in the course axon');
  }
  for(let i=0;i<3;i++){
    const rings=levels[i],soffit=ys[i+1]-(i===2?.14:.18);
    for(const z of stops){
      for(const [a,b] of frameSpans(rings,1,z))g.wideFlange('Longitudinal edge or spine girder terminating at opening',[a,soffit-.23,z],[b,soffit-.23,z],.23,.46,.011,.017,steel);
    }
    for(let k=0;k<=30;k++){
      const x=9*ft*k,probe=Math.max(.04,Math.min(length-.04,x)),isPrimary=k%3===0;
      for(const [a,b] of frameSpans(rings,0,probe)){
        const start=Math.max(a,.44),end=Math.min(b,width-.44);
        const y=soffit-(isPrimary?.25:.16);
        if(end-start>.10)g.wideFlange(isPrimary?'Transverse primary girder on 27 ft grid':'Secondary floor or roof beam · 9 ft grid',[x,y,start],[x,y,end],isPrimary?.34:.15,isPrimary?.5:.32,isPrimary?.012:.009,isPrimary?.018:.014,isPrimary?steel:girt);
      }
    }
  }
  // West erection photographs show two rakers on one transverse axis.
  const bx=groundMap([265,126])[0];
  for(const [v,target] of [[126,stops[1]],[159,stops[2]]]){
    const bz=groundMap([265,v])[1];
    g.box('Plate at foot of raking steel',[bx,.021,bz],[.5,.042,.55],'#859291');
    g.wideFlange('Forecourt raker · transverse pair',[bx,.042,bz],[bx,ys[2]-.29,target],.25,.36,.013,.019,steel);
  }
  g.wideFlange('Collector over forecourt pair',[bx,ys[2]-.31,stops[1]],[bx,ys[2]-.31,stops[2]],.25,.4,.012,.018,steel);
  const stop=topMap([342,127])[0],z=stops[2],y0=ys[2]-.30,y1=roof-.29;
  for(const y of [y0,y1])g.wideFlange('West bridge truss chord',[0,y,z],[stop,y,z],.21,.31,.01,.016,steel);
  const panels=Math.round(stop/(9*ft));
  for(let k=0;k<panels;k++){
    const a=stop*k/panels,b=stop*(k+1)/panels;
    g.beam('West bridge web · spacing scaled from erection photograph',[a,k%2?y1:y0,z],[b,k%2?y0:y1,z],.15,.15,steel);
  }
  const arc=topOuter.slice(3,14).map(topMap);
  for(let j=1;j<arc.length;j++)for(const y of [y0,y1]){
    const a=arc[j-1],b=arc[j];g.wideFlange('Curved steel edge at orb · chord segment',[a[0],y,a[1]],[b[0],y,b[1]],.20,.3,.012,.016,steel);
  }
}
function orb(g){
  const height=13.4,skin=.00635,flangeWidth=.051,flangeThickness=.0105,skylightLip=.305;
  const section=[[0,480,510,675,732],[.14,472,518,654,747],[.35,464,525,635,760],[.51,462,525,630,766],[.70,470,521,644,762],[.88,482,513,660,745],[.97,488,506,675,731],[1,491,504,681,723]];
  const course=[...section.map(r=>r[0]*height),11].sort((a,b)=>a-b);
  const size=(y)=>{
    const k=Math.max(1,section.findIndex(r=>r[0]*height>=y-1e-7));
    const a=section[k-1],b=section[k],f=(y-a[0]*height)/((b[0]-a[0])*height);
    const [left,right,back,front]=a.slice(1).map((x,i)=>x+(b[i+1]-x)*f);
    return {x:((left+right)/2-202)*length/803,rx:(right-left)/63*3.05,
      z:width+((back+front)/2-766)*roof/278,rz:(front-back)/136*3.05};
  };
  function point(y,angle){
    const s=size(y);return [s.x+s.rx*Math.cos(angle),y,s.z+s.rz*Math.sin(angle)];
  }
  function skinPoint(y,a){
    const p=point(y,a),u=point(y,a+.0001),v=point(Math.min(height,y+.0001),a);
    const l=point(Math.max(0,y-.0001),a),du=u.map((x,i)=>x-p[i]),dv=v.map((x,i)=>x-l[i]);
    const n=[dv[1]*du[2]-dv[2]*du[1],dv[2]*du[0]-dv[0]*du[2],dv[0]*du[1]-dv[1]*du[0]],m=Math.hypot(...n);
    return p.map((x,i)=>x-skin*n[i]/m);
  }
  // Duplicate the moulded surface at its measured gauge; return the free edges
  // that bound the shell, its skylight opening, and its entrance cutout.
  function solid(name,front,back,quads,color){
    const n=front.length,boundary=new Map(),faces=[];
    for(const q of quads){
      faces.push(q,[...q].reverse().map(i=>i+n));
      for(let k=0;k<q.length;k++){
        const a=q[k],b=q[(k+1)%q.length],key=Math.min(a,b)+'/'+Math.max(a,b);
        if(boundary.has(key))boundary.delete(key);else boundary.set(key,[a,b]);
      }
    }
    for(const [a,b] of boundary.values())faces.push([b,a,a+n,b+n]);
    g.mesh(name,[...front,...back],faces,color);
  }
  const count=12,angle0=-Math.PI/10,sweep=2*Math.PI/5;
  for(let k=0;k<5;k++){
    const begin=angle0+k*sweep,end=begin+sweep,outer=[],inner=[],quads=[];
    function angle(y,j){
      const delta=Math.asin(Math.min(.94,.75/size(y).rx));
      if(k===3)return j<=9?begin+(sweep-delta)*j/9:end-delta+delta*(j-9)/3;
      if(k===4)return j<=3?begin+delta*j/3:begin+delta+(sweep-delta)*(j-3)/9;
      return begin+sweep*j/count;
    }
    for(const [row,y] of course.entries()){
      for(let j=0;j<=count;j++){const a=angle(y,j);outer.push(point(y,a));inner.push(skinPoint(y,a));}
      if(!row)continue;
      for(let j=0;j<count;j++){
        if(y<=11+.000001&&((k===3&&j>=9)||(k===4&&j<3)))continue;
        const a=(row-1)*(count+1)+j,b=a+1;
        quads.push([a,a+count+1,b+count+1,b]);
      }
    }
    solid('Prefabricated glass-fibre stair shroud · shell '+(k+1)+' · 6.35 mm',outer,inner,quads,'#404f54');
    // Opposing moulded lips are 10.5 mm thick and project 51 mm inside the shell.
    for(const [a,sign,cut] of [[begin,1,k===4],[end,-1,k===3]]){
      const face=[],rear=[],fs=[];
      const ys=cut?course.filter(y=>y>=11-1e-7):course;
      for(const [i,y] of ys.entries()){
        const p=skinPoint(y,a),q=[p[0]-flangeWidth*Math.cos(a),p[1],p[2]-flangeWidth*Math.sin(a)];
        const thickness=[-sign*flangeThickness*Math.sin(a),0,sign*flangeThickness*Math.cos(a)];
        face.push(p,q);rear.push(...[p,q].map(v=>v.map((x,k)=>x+thickness[k])));
        if(i)fs.push([i*2-2,i*2-1,i*2+1,i*2]);
      }
      solid('51 mm inward side flange · 10.5 mm moulded laminate',face,rear,fs,'#697778');
    }
    const top=[],bottom=[],faces=[];
    for(let j=0;j<=count;j++){
      const a=angle(height,j),p=point(height,a);
      const q=[p[0]-skylightLip*Math.cos(a),height,p[2]-skylightLip*Math.sin(a)];
      top.push(p,q);bottom.push(...[p,q].map(v=>[v[0],v[1]-skin,v[2]]));
      if(j)faces.push([j*2-2,j*2-1,j*2+1,j*2]);
    }
    solid('305 mm skylight mounting flange · shell '+(k+1),top,bottom,faces,'#687578');
  }
}
function whole(g,zones){
  const white=zones?'#acc5c2':foil, metal=zones?'#cd9973':face;
  const y0=22.6*ft,{film,scrim}=taubmanDatums;
  // The notched structural deck already carries the roof outline.
  // Elevations face opposite directions. Here X increases from the glazed link toward the far end.
  for(let i=0;i<60;i++){
    const x=(i+.5)*4.5*ft, p=x/length;
    g.box('East ETFE scrim · outboard of clerestory',[x,(roof+y0)/2,-scrim-film/2],[4.5*ft-.024,roof-y0,film],white);
    g.box('East scrim edge rail',[x-2.25*ft,(roof+y0)/2,-scrim+.0245],[.036,roof-y0,.049],girt);
    if(p<.337||p>.457)g.box('West upper field · articulated at facade bays',[x,(roof+y0)/2,width+scrim+film/2],[4.5*ft-.024,roof-y0,film],white);
    if(p>.377&&p<.457){
      g.box('West glazing beside orb',[x,(roof+y0)/2,width-.22],[4.5*ft-.035,roof-y0,.028],glass);
      g.beam('Raking mullion beside circulation orb',[x,y0,width-.19],[x-1.65,roof,width-.19],.038,.062,girt);
    }
  }
  const low=roof-39*ft;
  for(let c=0;c<30;c++){
    const x=(c+.5)*9*ft;
    for(let j=0;j<13;j++){
      const lower=j<6,glazed=j>=9&&j<12;
      const left=lower?Math.max(.306*length,c*9*ft):Math.max(taubmanDatums.scrim,c*9*ft);
      const right=lower?Math.min(taubmanDatums.metalEnd,(c+1)*9*ft):Math.min(length-taubmanDatums.scrim,(c+1)*9*ft);
      if(right-left<.008||glazed&&j!==9)continue;
      const h=(glazed?9:3)*ft;
      g.box(glazed?'East 9 ft clerestory light':'East 3 ft opaque IMP course',[(left+right)/2,low+j*3*ft+h/2,glazed?.018:.0381],[right-left-.008,h-.008,glazed?.036:.0762],glazed?glass:metal);
    }
  }
  for(let i=0;i<30;i++)for(let row=0;row<4;row++){
    const x=(i+.5)*9*ft,y=y0-(row+.5)*3*ft;
    if(x>length*.512&&x<length*.976)g.box('West insulated metal panel · nine by three feet',[x,y,width-.23],[9*ft-.018,3*ft-.012,.075],metal);
  }
  g.box('East recessed base',[(.306+.897)*length/2,4.85*ft,1.04],[(.897-.306)*length,9.7*ft,.12],zones?'#556e73':'#78817c');
  g.box('West recessed ground-level wall',[(.405+.896)*length/2,4.85*ft,width-1.04],[(.896-.405)*length,9.7*ft,.12],zones?'#556e73':'#78817c');
  for(const x of [0,length]){
    g.box('Short return at upper enclosure',[x===0?scrim:length-scrim,(roof+y0)/2,width/2],[.0762,roof-y0,width],metal);
    for(let j=0;j<Math.ceil(width/(4.5*ft));j++){
      const a=j===0?-scrim:j*4.5*ft,b=(j+1)*4.5*ft>=width?width+scrim:(j+1)*4.5*ft;
      g.box('ETFE return at the bar end',[x+(x===0?-film/2:film/2),(roof+y0)/2,(a+b)/2],[film,roof-y0,b-a-.014],white);
    }
  }
  // The neighboring campus building is outside the new bar’s frame.
  orb(g);
}
function profile(g,name,xy,start,len,color){
  const points=xy.map(([y,z])=>[start,y,z]);g.plate(name,points,[len,0,0],color);
}
function panel(g,x,y,z,part,spread=0){
  const w=9*ft-.008,h=3*ft-.007,d=.077;
  if(part!=='outer'&&part!=='inner')profile(g,'Factory-bonded insulating core',[[y+.01,z+.009],[y+h-.018,z+.009],[y+h-.018,z+.031],[y+h,z+.038],[y+h-.018,z+.049],[y+h-.018,z+d-.007],[y+.01,z+d-.007],[y+.01,z+.047],[y+.032,z+.038],[y+.01,z+.030]],x,w,'#c9a76a');
  if(part!=='core'){
    if(part!=='inner'){
      g.box('Exterior finished metal face',[x+w/2,y+h/2,z+d+spread],[w,h,.002],face);
      for(const yy of [y,y+h])g.box('Folded facing return',[x+w/2,yy,z+d-.01+spread],[w,.002,.024],face);
    }
    if(part!=='outer')g.box('Interior metal liner',[x+w/2,y+h/2,z-spread],[w,h,.002],'#cad5d1');
  }
}
function detail(g,v){
  if(v===3){
    for(let col=0;col<2;col++)for(let row=0;row<2;row++)panel(g,col*9*ft,row*3*ft,(row+col===2)?.19:0,'all');
  }else if(v===4){panel(g,0,0,0,'all',.44);}
  else{
    g.box('Perimeter primary steel column',[-.16,1,-.47],[.27,2.50,.28],steel);
    g.box('Edge girder delivering wall reactions to columns',[1.45,.20,-.47],[3.46,.30,.22],steel);
    for(const x of [0,4.5*ft,9*ft]){
      g.box('Vertical tertiary girt · 4 ft 6 in centres',[x,1.04,-.15],[.08,2.27,.20],girt);
      g.box('Concealed panel clip · reference profile',[x,.926,-.006],[.095,.095,.024],'#996f52');
      g.box('Clip return behind panel joint',[x,.965,.016],[.095,.014,.065],'#996f52');
    }
    panel(g,0,0,0,'all');panel(g,0,3*ft,.16,'all');
  }
}
export default {title:'A. Alfred Taubman Complex · Lawrence Technological University',architect:'Morphosis and Albert Kahn Associates',system:'Steel frame, insulated metal panels and offset ETFE screen',
sources:[{label:'ID3 course drawings · frame, 27 ft bay, 9 ft panels, girt overlay',url:'https://drive.google.com/drive/folders/1aXZOSDyJiaHzyprbi7x9OG6BLw9zH9ij'},{label:'Morphosis · exploded building, east elevation and transverse section',url:'https://www.archdaily.com/798177/taubman-complex-at-lawrence-tech-morphosis-architects'},{label:'FlexFacades · ETFE screen and outer frame',url:'https://www.flexfacades.com/projects/taubman-complex-lawrence-technological-university'},{label:'Metl-Span CF · representative horizontal joint / concealed clip',url:'https://metlspan.com/wp-content/uploads/2022/11/MetlSpan-CF-Horizontal-ApplicationTechBull_v2.pdf'},{label:'Morphosis · dimensioned west elevation',url:'https://drive.google.com/file/d/1-peNNUWjm1BNXXNB7SUuV6H0TThbD4uD/view'},{label:'Morphosis · dimensioned east elevation',url:'https://drive.google.com/file/d/1AZj8CnJqPN5lDo79N9TUJ3necyPNANUa/view'},{label:'Morphosis · section through the orb',url:'https://drive.google.com/file/d/117HxofTxuw1rh9HThuxVXnluQ8bo_mTM/view'},{label:'CONSTRUCT / CompositesWorld · five moulded glass-fibre panels, laminate, opening and flanges',url:'https://static1.squarespace.com/static/6148b5e340eea973016fea86/t/6171dc523a072d6b03d9587b/1634851924253/CW%2BJUL%2B16%2BFOD-CONSTRUCT-LTU%2BTaubman%2BStairwell%2BShroud%2BLayout.pdf#page=2'},{label:'Morphosis · plan 2.1',url:'https://drive.google.com/file/d/1X8DP6hM_1ytJbBuHu7byIM-_yruWI8r1/view'},{label:'Morphosis · plan 2.2',url:'https://drive.google.com/file/d/1yxwYZ-etH4rK5x28fS7kwf8NEoSANJFV/view'},{label:'Morphosis · plan 2.3',url:'https://drive.google.com/file/d/1HnWa7XGgvrPuHkbsmDF23yVf0iSVT98Y/view'},{label:'Morphosis · longitudinal section',url:'https://drive.google.com/file/d/1Yzu9nd3eXOeJ2RdFUbzCfHha5h-sypWP/view'}],
views:[{title:'Long-span laboratory bar',source:0,note:'The 50 ft elevation scale registers a bar approximately 270 ft long and 44 ft high. The three plans distinguish the recessed ground floor, second-floor porch and upper oval opening. The transverse cut locates the partial mezzanine and full-height hall. The course axon gives the 27 ft bay. Member sections, bracing beyond the pictured cuts and foundations lack an issued steel schedule.'},{title:'Laboratory bar and stair orb',source:1,note:'The upper scrim and clerestory pass over the recessed lower frontage. The stair orb cuts the west elevation. The east scrim passes continuously across the clerestory. Both long elevations and the orb section are registered; the short-return panel schedules are unresolved.'},{title:'Scrim, insulated belt and recessed base',source:2,note:'FlexFacades records an approximately 18 in screen offset. A 250 μm film gauge is illustrative because the project specification is unpublished. The opaque middle belt has a different joint module and support line.'},{title:'Horizontal panel and adjacent units',source:0,note:'Four adjoining 9 × 3 ft units expose the horizontal interlock and vertical butt joint. One unit is pulled out. The folded joint shape follows a representative product detail.'},{title:'Bonded insulated metal panel',source:3,note:'Outer sheet, continuous insulation and inner liner arrive as one panel. Their separation is enlarged. Core composition, sheet gauge and project-specific joint tooling are unconfirmed.'},{title:'Concealed clip, tertiary girt and primary steel',source:0,note:'One 9 ft unit crosses three girt lines at 4 ft 6 in centres. The adjacent unit is separated at the seam to expose the clip. Clip profile follows the linked product detail; project fastener locations remain unresolved.'}],
build(g,v){if(v===0)frame(g);else if(v<3)whole(g,v===2);else detail(g,v);}
};
