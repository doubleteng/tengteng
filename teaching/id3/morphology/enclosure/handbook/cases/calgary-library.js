import polygons from '../vendor/polygon-clipping.js';
import {insidePlan} from './surveyed-framing.js';
import {wall,piercedSlab,blend} from './facade-solid-helpers.js';
import {developedElevation} from './calgary-developed-elevation.js';
const tones={vision:'#6c969f',frit:'#acc6c9',pale:'#e0dfd3'},ztones={vision:'#38829a',frit:'#83acb8',pale:'#d5ad7e'};
const slab='#b5b5a8',edge='#607778';
const plans='https://drive.google.com/drive/folders/1gingdnhjuaZcOEGqQyhlTaLl0PS23R7B';
const sourceDrawing='https://drive.google.com/open?id=137tc7SJJ-kS-XOnlgF1eSry0K3CtaNT4';
// Calibrated from the north and south faces of the approximately 12 m LRT enclosure.
// Upper floor drawing origins and scale differ. Align a shared set of column footprints.
const levels=[12,16.6,21.2],roofY=25.8;
const M=.202;
function centre(points){return points.reduce((s,p)=>[s[0]+p[0]/points.length,s[1]+p[1]/points.length],[0,0]);}
function align(record){
  const a=record.columnFootprints.map(centre),b=floorData[1].columnFootprints.map(centre),ca=centre(a),cb=centre(b);
  let num=0,den=0; a.forEach((p,i)=>{for(let n=0;n<2;n++){num+=(p[n]-ca[n])*(b[i][n]-cb[n]);den+=(p[n]-ca[n])**2;}});
  const s=num/den;return ([x,z])=>[((x-ca[0])*s+cb[0]-31)*M,((z-ca[1])*s+cb[1]-330)*M];
}
const lower=[
  {title:'Level 0',alt:0,ref:[655,181,654,346],width:.235,
   outlines:[[[148,433],[167,409],[203,385],[245,362],[285,347],[327,340],[385,338],[434,343],[484,353],[485,381],[476,423],[451,457],[406,472],[363,477],[310,477],[262,474],[208,461]],[[499,187],[536,181],[575,181],[615,180],[655,181],[654,346],[621,331],[569,308],[499,285]]]},
  {title:'Level 1',alt:4.65,ref:[654,154,649,327],width:.236,
   outlines:[[[88,353],[116,325],[162,294],[219,267],[276,249],[329,239],[382,236],[437,241],[458,265],[474,293],[481,323],[480,358],[471,396],[448,433],[429,441],[387,449],[339,454],[287,454],[240,449],[178,432],[122,405]],[[509,157],[551,152],[601,151],[654,154],[649,327],[604,304],[559,286],[530,274],[511,255]]]},
  {title:'Level 1 mezzanine',alt:7.5,ref:[660,156,656,333],width:.233,
   outlines:[[[98,397],[119,372],[108,357],[146,325],[187,295],[232,273],[294,253],[346,244],[395,241],[445,245],[469,271],[486,309],[493,351],[488,388],[471,426],[454,448],[402,460],[399,474],[360,477],[310,475],[255,468],[205,456],[146,430]],[[522,158],[560,153],[603,152],[660,156],[656,333],[609,308],[567,291],[540,278],[523,256]]]}
];
function lowerMap(rec,p){
  const [x,z,u,v]=rec.ref;
  return [(679-31)*M+(p[0]-x)*rec.width,(139-330)*M+(p[1]-z)*(289-139)*M/(v-z)];
}
// Level 3 drawing trace aligned on the north pointed end and southeast corner.
const level3Point=([u,v])=>[(u-40)*(648*.202)/835,(v-427)*(191*.202)/248];
const shafts=[
 [[234,404],[297,423],[290,466],[216,447]],
 [[492,428],[532,420],[539,465],[494,475]],
 [[679,195],[724,195],[725,245],[679,245]]
].map(r=>r.map(level3Point));
const footprintMarks=[[66,424],[139,368],[142,460],[211,484],[282,501],[355,511],[429,513],[645,476],[714,449],[779,417],[298,381],[362,365],[427,356],[492,354],[556,361],[619,369],[348,289],[421,279],[494,277],[419,259],[486,235],[549,218],[613,206],[752,195],[808,195],[867,200],[752,297],[808,297],[865,245]];
// The architectural outline runs along the weather face. Locate the street-side
// slab behind the curtain-wall frame using the setback of the registered edge detail.
function streetSlab(g,name,rings,y,thickness,color){
 const r=floorData[1],outline=r.perimeter.map(align(r)),street=[outline[0],...outline.slice(23).reverse()];
 const leftNormal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return [-dz/l,dx/l];};
 function edge(distance){
  return street.map((p,i)=>{
    const a=leftNormal(street[Math.max(0,i-1)],street[Math.max(1,i)]);
    const b=leftNormal(street[Math.min(i,street.length-2)],street[Math.min(i+1,street.length-1)]);
    const denominator=1+a[0]*b[0]+a[1]*b[1];
    return p.map((x,j)=>x+distance*(a[j]+b[j])/denominator);
  });
 }
 const sign=leftNormal(street[0],street[1])[1]>0?1:-1;
 const setback=[...edge(-.26*sign),...edge(5*sign).reverse()];
 for(const polygon of polygons.difference(rings,[setback]))piercedSlab(g,name,polygon.map(loop=>loop.slice(0,-1)),y,thickness,color);
}
function primary(g){
  const lowerRings=lower.map(rec=>rec.outlines.map(ring=>ring.map(p=>lowerMap(rec,p))));
  const present=(ring,shaft)=>shaft.every(([x,z])=>insidePlan([ring],x,z));
  for(const [i,floor] of lower.entries())for(const ring of lowerRings[i]){
    const cuts=shafts.filter(s=>present(ring,s));
    piercedSlab(g,floor.title+' · separate polygon around transit corridor',[ring,...cuts],floor.alt-.22,.22,slab);
  }
  for(const [i,rec] of floorData.entries()){
    const xy=align(rec),outline=rec.perimeter.map(xy),atrium=rec.atrium.map(xy);
    streetSlab(g,'Level '+rec.level+' · atrium and service-core openings',[outline,atrium,...shafts.filter(s=>present(outline,s))],levels[i]-.23,.23,slab);
  }
  const top=floorData[2],map=align(top),outer=top.perimeter.map(map),eye=top.atrium.map(map);
  streetSlab(g,'Roof plate · outside edge and skylight opening',[outer,eye],roofY,.18,'#c6c4b5');
  for(const [k,ring] of shafts.entries()){
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      if(i===2){
       wall(g,'Concrete core '+(k+1)+' · doorway return',a,blend(a,b,.25),0,roofY,.25,'#748b8a');
       wall(g,'Concrete core '+(k+1)+' · doorway return',blend(a,b,.72),b,0,roofY,.25,'#748b8a');
      }else wall(g,'Concrete core '+(k+1)+' · traced stair/lift bank',a,b,0,roofY,.25,'#748b8a');
    }
  }
  const mid=floorData[1],m=align(mid);
  const marks=mid.columnFootprints.map(r=>r.map(m)),locations=marks.map(centre);
  for(const p of footprintMarks){
    const c=level3Point(p);if(locations.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1])<1.15))continue;
    marks.push([[-.32,-.32],[.32,-.32],[.32,.32],[-.32,.32]].map(a=>[c[0]+a[0],c[1]+a[1]]));locations.push(c);
  }
  for(const [i,ring] of marks.entries()){
    const [x,z]=locations[i];
    if(shafts.some(r=>insidePlan([r],x,z,.01)))continue;
    const first=lowerRings.findIndex(rr=>rr.some(r=>insidePlan([r],x,z,.12)));
    const lo=first>=0?lower[first].alt:levels[0]-.23;
    piercedSlab(g,'Plan-marked column '+(i+1)+' · lower bearings from occupied footprint',[ring],lo,roofY-lo,edge);
  }
  const course=[[108,366],[145,337],[190,311],[240,289],[293,275],[344,269],[388,269],[438,275],[484,286],[532,302],[577,318]];
  const below=[[134,430],[173,401],[213,378],[258,360],[301,345],[345,337],[390,335],[432,342],[474,351],[522,365],[567,378]];
  const left=course.map(p=>lowerMap(lower[0],p)),right=below.map(p=>lowerMap(lower[0],p));
  for(const r of [left,right])for(let i=1;i<r.length;i++)wall(g,'Concrete sidewall · curved LRT encapsulation',r[i-1],r[i],-.8,4.45,.30,'#8e9a98');
  for(let i=0;i<53;i++){
    const l=pointOn(left,i/53),r=pointOn(right,i/53),L=pointOn(left,(i+1)/53),R=pointOn(right,(i+1)/53);
    function endProfile(a,b){
      const half=.08/Math.hypot(b[0]-a[0],b[1]-a[1]);
      return [[0,4.58],[1,4.58],[1,4.45],[.73+half,4.45],[.73+half,4.01],
        [.73-half,4.01],[.73-half,4.45],[.27+half,4.45],[.27+half,4.01],
        [.27-half,4.01],[.27-half,4.45],[0,4.45]].map(([t,y])=>{
          const p=blend(a,b,t);return [p[0],y,p[1]];
        });
    }
    const leftEnd=endProfile(l,L),rightEnd=endProfile(r,R),n=leftEnd.length;
    const ring=Array.from({length:n},(_,j)=>j);
    const fs=[ring.slice().reverse(),ring.map(j=>j+n),...ring.map(j=>[j,(j+1)%n,(j+1)%n+n,j+n])];
    g.mesh('Precast double tee '+(i+1)+' · continuous flange and twin stems',[...leftEnd,...rightEnd],fs,'#99a6a3');
  }
  // Source identifies the 55 m curved and 30 m supporting-span relationship;
  // panel stations follow the three-storey depth and the plan’s exterior curvature.
  const perimeter=mid.perimeter.map(m);
  const street=[perimeter[0],...perimeter.slice(23).reverse()],far=perimeter.slice(0,24);
  const len=p=>p.slice(1).reduce((s,v,i)=>s+Math.hypot(v[0]-p[i][0],v[1]-p[i][1]),0);
  const truss=(name,nodes)=>{
    const hi=roofY-.13,lo=hi-18,p=(v,y)=>[v[0],y,v[1]];
    for(let j=0;j+1<nodes.length;j++){
      const a=nodes[j],b=nodes[j+1];
      for(const h of [lo,hi])g.beam(name+' · continuous chord',p(a,h),p(b,h),.40,.52,'#586f75');
      g.beam(name+' · diagonal web, stations proportional',p(a,j%2?hi:lo),p(b,j%2?lo:hi),.28,.38,'#71898d');
    }
  };
  // The station is inferred by fitting the documented 30 m span to both
  // plan curves. Use the same nodes for chord ends and transverse bearings.
  const runA=len(street),runB=len(far);
  const onA=d=>pointOn(street,d/runA),onB=d=>pointOn(far,d/runB);
  let near=21,farther=44;
  for(let k=0;k<40;k++){
    const d=(near+farther)/2,p=onA(d),q=onB(d);
    if(Math.hypot(p[0]-q[0],p[1]-q[1])<30)near=d;
    else farther=d;
  }
  const stations=[0,10,21,(near+farther)/2,44,55];
  const a=stations.map(onA),b=stations.map(onB);
  truss('Curved steel transfer truss · nominal 55 m',a);
  truss('Opposite entrance truss line · extent proportional',b);
  const t=a[3],end=b[3];
  truss('Transverse truss · 30 m between chord nodes',[t,blend(t,end,1/3),blend(t,end,2/3),end]);
  for(const ref of [a[1],b[1]])g.beam('North overhang bearing line · 10 m behind the tip',[ref[0],4.58,ref[1]],[ref[0],roofY-.13-18-.26,ref[1]],.48,.52,'#677e7e');
}
function pointOn(path,t){
  const lengths=[];let length=0;
  for(let k=1;k<path.length;k++){const d=Math.hypot(...path[k].map((v,j)=>v-path[k-1][j]));length+=d;lengths.push(length);}
  const d=Math.min(.99999999,Math.max(0,t))*length;let i=lengths.findIndex(s=>s>=d);if(i<0)i=lengths.length-1;
  return blend(path[i],path[i+1],(d-(i?lengths[i-1]:0))/(lengths[i]-(i?lengths[i-1]:0)));
}
// Hexagons are visual repeat cells. The rectangular factory joints cut those cells.
const R=1.55,half=R*Math.sqrt(3)/2;
const vertices=[[0,-1],[1,-.5],[1,.5],[0,1],[-1,.5],[-1,-.5]];
const ring=vertices.flatMap((v,i)=>[v,blend(v,vertices[(i+1)%6],.5)]);
function clip(poly,axis,k,keepHigh){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    const va=(a[axis]-k)*(keepHigh?1:-1),vb=(b[axis]-k)*(keepHigh?1:-1);
    if(va>=0)out.push(a);
    if((va>0&&vb<0)||(va<0&&vb>0))out.push(blend(a,b,va/(va-vb)));
  }
  return out;
}
function rect(poly,x0,x1,y0,y1){
  return clip(clip(clip(clip(poly,0,x0,true),0,x1,false),1,y0,true),1,y1,false);
}
function cellParts(cell){
  const rays=cell.rays;
  return cell.fields.map(([mat,tone],j)=>{
    const boundary=[];
    if(!rays.length)boundary.push(...vertices);
    else{
      const a=rays[j],steps=(rays[(j+1)%rays.length]-a+12)%12;
      boundary.push([0,0]);
      for(let m=0;m<=steps;m++){const k=(a+m)%12;if(m===0||m===steps||k%2===0)boundary.push(ring[k]);}
    }
    return {mat,tone,polygon:boundary.map(([u,v])=>[u+cell.k,v+cell.n])};
  });
}
const mel={light:'Pale infill',clear:'Vision glass',frit:'Fritted glass'};
const color=(mat,zone)=>({light:zone?'#d2a980':'#e1dfd4',clear:zone?'#428198':'#536e78',frit:zone?'#90adbc':'#a7bdc1'})[mat];
function polygonPart(g,poly,to,name,shade,depth){
  if(poly.length<3)return;
  const area=Math.abs(poly.reduce((s,a,i)=>{const b=poly[(i+1)%poly.length];return s+a[0]*b[1]-a[1]*b[0];},0));
  if(area<.002)return;
  const m=centre(poly),points=poly.map(v=>to(...blend(m,v,.991)));
  g.plate(name,points,depth,shade);
}
function belt(g,zone){
  const rec=floorData[1],path=rec.perimeter.map(align(rec));
  const street=[path[0],...path.slice(23).reverse()],opposite=path.slice(0,24);
  for(let i=1;i<opposite.length;i++)wall(g,'Upper enclosure extent · opposite face schedule unresolved',opposite[i-1],opposite[i],levels[0],roofY,.045,zone?'#a3aca9':'#c5cbc7');
  const stretch=street.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-street[i][0],p[1]-street[i][1]),0);
  const from=.105,span=69*half/stretch, to=from+span;
  const xy=(k)=>pointOn(street,from+span*k/69);
  const height=n=>roofY-(n+3)*R;
  function pos(k,n){const p=xy(k);return [p[0],height(n),p[1]];}
  // Extend the sourced street view with a neutral perimeter where individual fields cannot be registered.
  for(const [u,v] of [[0,from],[to,1]])for(let j=0;j<7;j++){
    const a=pointOn(street,u+(v-u)*j/7),b=pointOn(street,u+(v-u)*(j+1)/7);
    wall(g,'Adjacent curtain-wall volume · unit schedule unresolved',a,b,levels[0],roofY,.03,'#c3c9c5');
  }
  for(const cell of motifs.cells){
    for(const part of cellParts(cell)){
      const first=Math.floor((cell.n-1)/3)*3,last=Math.ceil((cell.n+1)/3)*3;
      for(let lo=first;lo<last;lo+=3){
        const poly=rect(part.polygon,0,69,Math.max(-3,lo),Math.min(lo+3,8.4));
        polygonPart(g,poly,pos,mel[part.mat]+' · asymmetric street motif',color(part.mat,zone),[0,0,.035]);
      }
    }
  }
  for(const rec of [lower[1],lower[2]]){
    const bottom=rec===lower[1]?0:lower[1].alt,top=rec===lower[1]?lower[1].alt:levels[0];
    for(const rr of rec.outlines){const r=rr.map(p=>lowerMap(rec,p));for(let i=0;i<r.length;i++)wall(g,'Lower volumes · enclosing line from plan',r[i],r[(i+1)%r.length],bottom,top,.028,'#99adb0');}
  }
  const deck=floorData[2],map=align(deck);
  piercedSlab(g,'Roof perimeter and oculus',[deck.perimeter.map(map),deck.atrium.map(map)],roofY,.13,'#b8b8a9');
}
// Position the six-unit teaching crop on the same photographed and plan-registered street arc.
export function calgaryFieldPoint(k,n){
 const rec=floorData[1],path=rec.perimeter.map(align(rec));
 const street=[path[0],...path.slice(23).reverse()];
 const length=street.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-street[i][0],p[1]-street[i][1]),0);
 const p=pointOn(street,.105+k*half/length);
 return [p[0],roofY-(n+3)*R,p[1]];
}
export function calgaryFieldPieces(left,right,top,bottom){
 const pieces=[];
 for(const cell of motifs.cells){
  if(cell.k+1<left||cell.k-1>right||cell.n+1<top||cell.n-1>bottom)continue;
  for(const part of cellParts(cell)){
   const polygon=rect(part.polygon,left,right,top,bottom);
   const area=Math.abs(polygon.reduce((s,a,i)=>{const b=polygon[(i+1)%polygon.length];return s+a[0]*b[1]-a[1]*b[0];},0));
   if(area>.002)pieces.push({mat:part.mat,polygon,cell:cell.k+'/'+cell.n});
  }
 }
 return pieces;
}
function units(g){
  for(let c=0;c<3;c++)for(let r=0;r<2;r++){
    const left=14+2*c,right=left+2,top=3+3*r,bot=top+3,focus=c===1&&r===0,z=focus?.20:0;
    const pos=(k,n)=>[(k-17)*half,(6-n)*R,z];
    for(const cell of motifs.cells){
      if(cell.k+1<left||cell.k-1>right||cell.n+1<top||cell.n-1>bot)continue;
      for(const part of cellParts(cell)){
        const poly=rect(part.polygon,left,right,top,bot);
        polygonPart(g,poly,pos,(focus?'Selected cassette · ':'Adjacent cassette · ')+mel[part.mat],color(part.mat,false),[0,0,-.035]);
      }
    }
    const col=focus?'#a25931':'#687b80';
    for(const side of [left,right])g.beam('Cassette jamb · visual motif crosses this factory joint',pos(side,top),pos(side,bot),focus?.059:.035,.15,col);
    for(const n of [top,bot])g.beam('Horizontal stack joint',pos(left,n),pos(right,n),focus?.059:.035,.15,col);
  }
}
function layers(g){
  const cell=motifs.cells.find(c=>c.k===17&&c.n===5.5);
  const part=cellParts(cell).find(p=>p.mat==='frit');
  const shape=rect(part.polygon,16,18,3,6);
  for(const [z,c,n] of [[-.35,'#64939d','Solarban 60 lite'],[0,'#a8c6cd','Starphire Ultra-Clear centre lite'],[.35,'#7fa9b4','Solarban 72 lite']])polygonPart(g,shape,(x,y)=>[(x-17)*half,(6-y)*R,z],n,c,[0,0,.008]);
  const p=(x,n)=>[(x-17)*half,(6-n)*R,-.51];
  g.beam('Parent unit · lower horizontal stack rail',p(16,6),p(18,6),.055,.15,'#60767a');
  for(const x of [16,18])g.beam('Parent unit · cropped jamb',p(x,6),p(x,4.5),.055,.15,'#60767a');
}
export function hanger(g){
  // Two orthogonal catalogue cuts: Trigon Unit L, sheet 113. Drawing 1:2, raster at 108 dpi.
  const sc=.0254*2/108, Z=x=>(88-x)*sc,Y=y=>(505-y)*sc,X=y=>(y-942)*sc;
  function planPart(name,poly,elev0,elev1,col){g.plate(name,poly.map(([x,y])=>[X(y),Y(elev0),Z(x)]),[0,Y(elev1)-Y(elev0),0],col);}
  function sidePart(name,poly,x0,x1,col){g.plate(name,poly.map(([x,y])=>[x0,Y(y),Z(x)]),[x1-x0,0,0],col);}
  const steel='#6b8186',silver='#a0aba6',bronze='#a8764c';
  const cheek=[[249,838],[485,838],[509,819],[552,819],[552,783],[579,783],[579,873],[552,873],[552,843],[520,843],[494,862],[249,862]];
  function boxAt(name,c,size,col){g.box(name,c,size,col);}
  // Two independent jamb extrusions flank the coupled joint; the open rear chambers receive backplates.
  for(const sign of [-1,1]){
    const xx=sign*.019;
    for(const u of [-.015,.015])boxAt('Trigon Unit L · chamber side wall',[xx+u,.022,Z(365)],[.0022,.28,.135],silver);
    for(const u of [218,503])boxAt('Trigon Unit L · chamber return',[xx,.022,Z(u)],[.032,.28,.0023],silver);
    boxAt('Glazing rebate / pressure cap',[xx,.022,Z(101)],[.033,.28,.009],silver);
    for(const x of [xx-.009,xx+.009])boxAt('Thermally separated frame nose',[x,.022,Z(159)],[.006,.28,.054],'#53666a');
    boxAt('Triple IGU · edge of selected or adjoining unit',[sign*.12,.022,Z(120)],[.165,.28,.028],'#9ebbc2');
    const shape=sign<0?cheek:cheek.map(([u,v])=>[u,1884-v]);
    planPart('Profiled double hanger cheek',shape,501,289,bronze);
    const side=sign*.030;
    boxAt('Backing plate inside jamb',[side,Y(390),Z(392)],[.010,.104,.090],steel);
    for(const sx of [326,433])for(const sy of [342,438]){
      g.tube('Backing-plate fixing · paired on two axes',[sign*.025,Y(sy),Z(sx)],[sign*.061,Y(sy),Z(sx)],.0063,silver);
      g.tube('Backing-plate fixing head',[sign*.055,Y(sy),Z(sx)],[sign*.064,Y(sy),Z(sx)],.0095,steel);
    }
    const seatX=sign*.054;
    boxAt('Suspension seat at structural angle',[seatX,Y(391),Z(575)],[.061,.075,.048],steel);
    g.tube('Vertical adjustment screw',[seatX,Y(591),Z(566)],[seatX,Y(291),Z(566)],.0057,silver);
    g.tube('Seat fixing to structural angle',[seatX,Y(392),Z(611)],[seatX,Y(392),Z(670)],.0065,silver);
  }
  sidePart('Slab-edge angle · horizontal foot and vertical leg',[[624,293],[645,293],[645,482],[847,482],[847,505],[624,505]],-.112,.112,steel);
  sidePart('Main structure · local concrete slab edge',[[644,511],[847,511],[847,663],[644,663]],-.147,.147,slab);
}
function detail(g,v){if(v===3)units(g);else if(v===4)layers(g);else hanger(g);}
const project={title:'Calgary Central Library',architect:'Snøhetta and DIALOG',system:'Oversized unitized curtain wall with asymmetric hexagonal infill',
sources:[{label:'Snøhetta + DIALOG · floor plans from level 0 to 4 and three sections',url:plans},{label:'Project drawing · developed joints and infill',url:sourceDrawing},{label:'Ferguson · fabricated units, curved frame and individual connections',url:'https://ferguson.ca/projects/new-central-library/'},{label:'CMLC · first unit lift, sizes and transport weights',url:'https://www.calgarymlc.ca/articles/new-central-library-curtain-wall-installation-begins'},{label:'Vitro · three glass lites and centre-lite specification',url:'https://projects.vitroglazings.com/project-assets/files/879/Vitro-Calgary%20Central%20Library-Case%20Study-Concierge.pdf'},{label:'Entuitive · 12 m clear-span curved LRT enclosure',url:'https://www.entuitive.com/projects/calgary-new-central-library'},{label:'Canam · erection images of five multistorey trusses',url:'https://www.canam.com/en/project/calgary-central-library/'},{label:'HUECK · Calgary project confirms Trigon Unit L',url:'https://hueck.com/alu-sys/de/en/home/reference/elementfassade_bildungsbau/central_library_calgary_id_2336743f-037a-4b06-a32e-bf96256d6c44'},{label:'HUECK unit suspension · paired plan and section, sheets 113–114',url:'https://hueck.blaetterkatalog.de/app_documents/catalogs/Katalog_Trigon_Unit_L/pdf/complete.pdf#page=113'},{label:'Street photograph · facade repeat and infill',url:'https://www.travelgumbo.com/calgarys-central-library-where-gumbo-was-346/'},{label:'Construction interview · 53 precast double tees and three-storey trusses',url:'https://media.acm.s3.amazonaws.com/2016/ACM_160301TS.pdf#page=43'},{label:'CMLC · three completed concrete cores',url:'https://www.calgarymlc.ca/articles/another-major-milestone-reached-at-new-central-library-site'},{label:'Engineering award · 55 m, 30 m and north cantilever',url:'https://www.canadianconsultingengineer.com/wp-content/uploads/2019/10/CCE_OctNov-2019_Digital-Edition.pdf#page=34'}],
views:[{title:'Six floor plans above and around the railway',source:0,note:'The level 0, 1 and mezzanine plans split around the curved rail enclosure. Levels 2–4 surround the atrium; three surveyed core banks pass through separate floor cuts. The 53 double tees span the curved railway. Three truss lines follow the reported depth and span, with approximate web stations; the full five-truss fabrication layout is unavailable.'},{title:'Curved enclosure and lower entrance volumes',source:9,direction:[.08,.2,1],note:'The street photograph supplies the asymmetric branching seams and infill types on the curved frontage. Registration to the floor plan is proportional. Neutral faces lack a mapped infill schedule. The cedar entrance soffit remains unresolved.'},{title:'Vision, frit and pale infill',source:1,direction:[.08,.2,1],note:'The architect’s colored drawing records daylight and opaque fields. The long face is positioned proportionally. Color boundaries are infill edges; a hexagonal motif can span factory cassette boundaries.'},{title:'Cassette boundaries across the motif',source:3,direction:[.13,.12,1],note:'Six adjacent cassette envelopes split the photographed asymmetric motifs at the stack lines. The highlighted frame is pulled forward. CMLC gives factory sizes ranging from 1.2 × 3.7 to 2.7 × 9.1 m. Individual shop boundaries are proportional.'},{title:'Triple-glazed infill and cropped parent frame',source:4,direction:[1.2,.35,1],note:'The three glass plies follow the same cut shape inside the highlighted cassette. A Starphire Ultra-Clear centre lite sits between Solarban 60 and Solarban 72 glass. Component spacing is exploded. Project thicknesses, spacer widths, coating orientation and perimeter seals are unresolved.'},{title:'Trigon Unit L suspension at the floor edge',source:8,direction:[1.15,.75,-.90],note:'HUECK identifies Trigon Unit L on Calgary. Its system drawing shows two hanger cheeks, bolted backplates, vertical adjustment and a slab-edge angle. Ferguson engineered individual seats for the curved building. The selected cassette’s final anchor arrangement remains unresolved.'}],
build(g,v){if(v===0)primary(g);else if(v<3)belt(g,v===2);else detail(g,v);}
};

const developedViews=[...project.views];
developedViews[1]={
  title:'44-bay developed enclosure',source:1,direction:[.10,.09,1],
  note:'All 44 bays and three tiers follow the architect’s developed elevation. The raised joint web comes from the upper drawing. Each glass or pale infill face follows its boundary in the lower drawing. The strip is unrolled, with proportional thickness and scale.'
};
developedViews[2]={
  title:'Infill schedule across all 44 bays',source:1,direction:[.04,.05,1],
  note:'Select a field to identify its bay, tier and infill type. The model registers 553 cut faces in the colored strip against the joint web above it. The drawing provides no station marks for wrapping this strip around the building.'
};
project.variants=[
  {id:'building',title:'Building and cassette'},
  {id:'developed',title:'Developed elevation',frameOverlay:false,
   views:developedViews,initialRefs:['L3','developed','developed','outline','window','hueck-114'],
   build(g,v){if(v===1||v===2)developedElevation(g,v===2);else project.build(g,v);}}
];
export default project;

const floorData=[{"level":2,"perimeter":[[137,278],[159,259],[182,239],[209,222],[236,207],[263,196],[292,185],[325,177],[352,173],[367,171],[366,166],[397,153],[428,143],[457,134],[490,126],[522,123],[557,119],[594,117],[637,118],[674,120],[670,158],[668,196],[670,244],[645,260],[615,279],[588,293],[555,309],[521,320],[491,330],[457,338],[422,343],[387,346],[347,344],[311,340],[278,334],[245,326],[215,316],[184,302],[157,289]],"atrium":[[298,263],[320,252],[347,243],[373,236],[400,232],[425,232],[450,233],[476,237],[495,243],[474,254],[449,262],[425,268],[399,272],[373,274],[345,273],[320,270]],"registration":[137,278,537],"sectionLevel":0,"sectionSpan":525,"columnFootprints":[[[336.789,188.875],[336.789,191.15],[335.879,191.606],[333.603,192.061],[333.148,191.606],[332.693,189.33],[333.148,188.875],[334.968,188.42],[336.334,188.42]],[[378.66,171.125],[378.205,169.76],[378.66,169.305],[379.57,168.85],[380.936,168.394],[381.846,168.394],[382.301,169.305],[382.756,170.67],[382.756,171.125],[380.48,172.035],[379.115,172.035]],[[466.043,143.363],[466.043,145.638],[464.223,146.094],[462.402,146.094],[461.947,144.728],[461.947,143.363],[465.133,142.453],[465.588,142.453]],[[300.834,249.406],[300.834,248.04],[303.565,247.13],[304.02,247.13],[304.475,247.585],[304.93,248.951],[304.93,249.861],[304.475,250.316],[301.745,251.226],[301.29,250.771]],[[345.891,238.028],[345.891,239.848],[344.071,240.303],[342.25,240.303],[341.795,238.028],[341.795,237.573],[342.705,237.118],[344.981,236.662],[345.436,236.662]],[[387.307,231.201],[387.762,233.021],[387.762,234.387],[385.032,234.842],[384.121,234.842],[383.666,233.932],[383.666,231.656],[385.942,231.201]],[[466.043,235.752],[466.498,233.932],[466.953,233.021],[469.684,233.021],[470.594,233.477],[470.594,234.387],[470.139,236.207],[467.408,236.207]],[[511.1,240.303],[510.645,243.034],[508.824,243.034],[507.004,242.579],[507.004,239.848],[510.19,239.848]],[[200.253,300.379],[201.163,298.104],[201.618,297.649],[202.984,298.104],[204.804,299.014],[204.804,299.924],[204.349,301.29],[203.894,301.745],[202.984,301.745],[200.708,300.834]],[[527.029,308.116],[527.939,310.847],[527.484,311.302],[524.753,312.212],[524.298,312.212],[523.843,311.757],[522.933,309.482],[523.388,309.027],[525.209,308.116]],[[567.08,293.097],[567.08,292.642],[567.535,292.187],[570.265,290.822],[570.721,291.277],[571.631,293.097],[571.631,293.552],[571.176,294.008],[568.445,295.373],[567.99,294.918]],[[383.666,182.048],[383.666,184.779],[382.301,185.234],[380.025,185.234],[379.57,182.958],[379.57,182.503],[380.025,182.048]]]},{"level":3,"perimeter":[[31,330],[56,307],[84,286],[115,266],[148,248],[179,233],[213,220],[247,211],[276,205],[307,201],[308,198],[349,181],[390,166],[430,153],[469,147],[511,142],[550,138],[593,137],[637,137],[679,139],[675,177],[673,217],[673,252],[674,289],[646,310],[615,330],[581,348],[542,366],[504,381],[466,393],[425,401],[381,407],[343,410],[301,410],[262,407],[219,400],[178,391],[139,378],[100,362],[64,347]],"atrium":[[223,311],[250,300],[281,290],[312,283],[342,278],[375,277],[403,279],[431,283],[465,294],[444,303],[419,311],[392,318],[360,323],[328,329],[298,330],[272,325],[248,319]],"registration":[31,330,648],"sectionLevel":20,"sectionSpan":525,"columnFootprints":[[[268.254,226.805],[267.788,226.339],[267.322,224.01],[267.322,223.079],[269.185,222.613],[271.514,222.147],[271.979,222.613],[272.445,224.476],[272.445,225.873],[271.048,226.339]],[[322.743,200.724],[322.743,199.793],[323.208,199.327],[325.537,198.396],[326.934,198.396],[327.4,199.327],[327.865,200.724],[327.865,201.656],[326.003,202.587],[324.605,203.053],[323.674,203.053],[323.208,202.122]],[[427.995,167.193],[428.461,169.521],[428.461,170.453],[427.995,170.918],[425.666,171.384],[423.803,171.384],[423.338,169.521],[423.338,168.124],[423.803,167.658],[426.132,167.193]],[[232.859,293.402],[233.79,296.197],[233.79,296.662],[232.859,297.128],[230.065,298.06],[229.133,298.06],[228.668,296.662],[228.202,294.799],[228.668,294.334],[231.462,293.402]],[[278.499,283.622],[278.499,281.759],[280.362,281.294],[282.691,280.828],[283.157,281.759],[283.622,284.088],[283.622,284.554],[282.225,285.019],[279.897,285.485],[278.965,285.485]],[[333.454,274.308],[333.454,278.034],[329.263,278.034],[328.797,277.568],[328.797,274.774],[329.263,274.308]],[[428.926,278.499],[429.392,276.171],[431.255,276.171],[434.049,276.636],[434.049,278.034],[433.583,280.362],[432.186,280.362],[429.392,279.897],[428.926,279.431]],[[480.621,288.745],[478.292,288.279],[477.361,287.814],[477.361,287.348],[477.827,285.019],[478.292,284.554],[480.621,284.554],[482.484,285.019],[482.484,287.348],[482.018,288.745]],[[107.115,357.671],[108.512,354.877],[109.444,354.877],[111.772,355.809],[112.704,356.274],[112.704,357.206],[112.238,358.603],[111.772,359.534],[110.375,359.534],[108.047,358.603],[107.115,358.137]],[[497.853,368.383],[502.044,366.986],[502.975,369.314],[502.975,370.712],[500.647,371.643],[499.25,372.109],[498.784,372.109],[498.318,371.177],[497.853,369.78]],[[550.479,348.357],[550.479,347.891],[553.273,346.494],[554.67,346.028],[555.136,346.494],[556.067,348.357],[556.067,349.288],[555.602,349.754],[553.739,350.686],[552.342,351.151],[551.876,351.151]],[[328.797,214.696],[328.797,218.422],[325.071,218.887],[324.605,218.887],[324.14,218.422],[324.14,215.162],[326.468,214.696]]]},{"level":4,"perimeter":[[105,289],[125,269],[151,248],[179,229],[210,212],[235,201],[266,191],[297,183],[331,177],[341,175],[340,171],[373,158],[402,148],[432,138],[462,131],[494,126],[527,122],[560,119],[600,117],[641,119],[671,122],[667,167],[665,204],[667,252],[639,270],[606,289],[574,306],[539,321],[508,333],[476,343],[438,350],[402,356],[362,358],[325,358],[288,355],[250,349],[214,340],[182,329],[151,316],[126,304]],"atrium":[[282,268],[305,258],[328,250],[351,244],[376,243],[398,244],[422,249],[446,255],[470,263],[446,272],[424,278],[399,283],[374,286],[351,288],[327,286],[304,280],[290,275]],"registration":[105,289,566],"sectionLevel":40,"sectionSpan":525,"columnFootprints":[[[315.398,192.971],[315.853,194.791],[315.853,195.702],[315.398,196.157],[313.578,196.612],[311.757,196.612],[311.302,194.791],[311.302,193.881],[311.757,193.426],[313.578,192.971]],[[359.545,173.856],[359.545,172.946],[361.82,172.035],[363.186,171.58],[363.641,172.491],[364.096,173.856],[364.096,174.766],[363.641,175.221],[360.91,176.131],[360.455,176.131],[360.0,175.221]],[[447.838,147.914],[447.383,146.549],[447.838,145.638],[450.569,144.728],[451.479,144.728],[451.934,145.183],[452.389,147.004],[452.389,147.914],[451.024,148.369],[449.204,148.824],[448.293,148.824]],[[278.078,258.963],[277.168,256.233],[277.623,255.777],[280.809,254.867],[281.264,254.867],[281.719,255.777],[282.174,257.598],[282.174,258.053],[279.444,258.963]],[[321.315,246.675],[321.315,244.855],[322.68,244.399],[324.956,244.399],[325.411,244.855],[325.866,246.675],[325.866,247.13],[325.411,247.585],[322.225,248.04],[321.77,248.04]],[[369.558,238.938],[369.558,241.669],[365.917,242.124],[365.461,241.669],[365.461,238.483],[369.102,238.483]],[[452.389,242.579],[452.845,240.303],[453.3,239.848],[453.755,239.848],[456.485,240.303],[456.941,240.759],[456.941,242.579],[456.485,243.489],[453.755,243.489],[452.389,243.034]],[[495.171,250.316],[495.171,248.496],[495.626,247.13],[496.081,247.13],[498.357,247.585],[499.722,248.04],[500.177,248.951],[499.267,250.771],[498.812,251.226],[498.357,251.226],[496.536,250.771]],[[172.035,311.757],[171.58,311.302],[172.035,309.937],[172.491,309.027],[172.946,308.571],[173.401,308.571],[175.676,309.482],[176.587,309.937],[176.587,310.392],[176.131,311.757],[175.676,312.668],[175.221,313.123],[172.946,312.212]],[[512.01,321.315],[512.92,320.405],[515.651,319.494],[516.561,319.494],[517.016,320.405],[517.472,321.77],[517.472,322.68],[514.741,323.59],[513.831,323.59],[513.375,323.135]],[[564.349,302.2],[563.894,304.02],[562.073,304.93],[560.708,305.386],[560.253,305.386],[559.343,304.475],[558.887,303.11],[558.887,302.655],[561.618,301.29],[562.984,301.29]],[[365.006,186.144],[365.006,189.33],[363.641,189.785],[361.365,189.785],[360.91,188.875],[360.91,186.599],[362.731,186.144]]]}];
const motifs={"cells":[{"k":0,"n":-5.0,"rays":[],"fields":[["frit",102]]},{"k":2,"n":-5.0,"rays":[],"fields":[["frit",102]]},{"k":4,"n":-5.0,"rays":[],"fields":[["frit",102]]},{"k":6,"n":-5.0,"rays":[],"fields":[["frit",108]]},{"k":8,"n":-5.0,"rays":[],"fields":[["frit",108]]},{"k":10,"n":-5.0,"rays":[],"fields":[["frit",108]]},{"k":46,"n":-5.0,"rays":[],"fields":[["light",160]]},{"k":48,"n":-5.0,"rays":[],"fields":[["light",164]]},{"k":50,"n":-5.0,"rays":[],"fields":[["light",164]]},{"k":52,"n":-5.0,"rays":[],"fields":[["light",168]]},{"k":-1,"n":-3.5,"rays":[],"fields":[["frit",102]]},{"k":1,"n":-3.5,"rays":[1,6,10,11],"fields":[["clear",78],["clear",60],["clear",66],["clear",96]]},{"k":3,"n":-3.5,"rays":[2,6,11],"fields":[["clear",72],["clear",72],["frit",132]]},{"k":5,"n":-3.5,"rays":[1,6,10,11],"fields":[["light",160],["frit",156],["frit",150],["frit",120]]},{"k":7,"n":-3.5,"rays":[1,2,6,11],"fields":[["light",160],["clear",84],["light",160],["frit",114]]},{"k":9,"n":-3.5,"rays":[1,2,6,11],"fields":[["frit",144],["light",168],["light",160],["frit",114]]},{"k":11,"n":-3.5,"rays":[2,10],"fields":[["light",172],["frit",120]]},{"k":13,"n":-3.5,"rays":[2,10],"fields":[["light",176],["frit",120]]},{"k":15,"n":-3.5,"rays":[2,6,10],"fields":[["light",180],["frit",102],["frit",120]]},{"k":17,"n":-3.5,"rays":[2,3,5,10],"fields":[["light",160],["light",188],["light",188],["frit",120]]},{"k":19,"n":-3.5,"rays":[2,7,9,10],"fields":[["light",192],["light",192],["light",160],["frit",126]]},{"k":21,"n":-3.5,"rays":[2,9],"fields":[["light",196],["frit",132]]},{"k":23,"n":-3.5,"rays":[3,8],"fields":[["light",200],["frit",132]]},{"k":25,"n":-3.5,"rays":[4,9],"fields":[["light",208],["frit",138]]},{"k":27,"n":-3.5,"rays":[4,9],"fields":[["light",208],["frit",144]]},{"k":29,"n":-3.5,"rays":[4,8],"fields":[["light",208],["frit",144]]},{"k":31,"n":-3.5,"rays":[4,8],"fields":[["light",208],["frit",150]]},{"k":33,"n":-3.5,"rays":[1,8],"fields":[["light",208],["frit",150]]},{"k":35,"n":-3.5,"rays":[4,9],"fields":[["light",208],["light",160]]},{"k":37,"n":-3.5,"rays":[4,9],"fields":[["light",208],["light",160]]},{"k":39,"n":-3.5,"rays":[4,8],"fields":[["light",196],["light",160]]},{"k":41,"n":-3.5,"rays":[4,8],"fields":[["light",208],["light",160]]},{"k":43,"n":-3.5,"rays":[4,8],"fields":[["light",164],["light",160]]},{"k":45,"n":-3.5,"rays":[4,8],"fields":[["light",168],["light",160]]},{"k":47,"n":-3.5,"rays":[4,8],"fields":[["light",172],["light",164]]},{"k":49,"n":-3.5,"rays":[4,8],"fields":[["light",208],["light",168]]},{"k":51,"n":-3.5,"rays":[],"fields":[["light",168]]},{"k":53,"n":-3.5,"rays":[],"fields":[["light",172]]},{"k":55,"n":-3.5,"rays":[],"fields":[["light",172]]},{"k":57,"n":-3.5,"rays":[],"fields":[["light",172]]},{"k":59,"n":-3.5,"rays":[],"fields":[["light",176]]},{"k":0,"n":-2.0,"rays":[2,9],"fields":[["clear",60],["clear",60]]},{"k":2,"n":-2.0,"rays":[1,6,10],"fields":[["clear",42],["clear",54],["clear",42]]},{"k":4,"n":-2.0,"rays":[1,6,10],"fields":[["clear",48],["frit",138],["clear",72]]},{"k":6,"n":-2.0,"rays":[1,6,10],"fields":[["light",160],["frit",150],["clear",78]]},{"k":8,"n":-2.0,"rays":[2,6],"fields":[["clear",66],["light",164]]},{"k":10,"n":-2.0,"rays":[2,6,9,11],"fields":[["clear",96],["clear",36],["clear",54],["clear",96]]},{"k":12,"n":-2.0,"rays":[1,6,10],"fields":[["clear",42],["clear",90],["light",172]]},{"k":14,"n":-2.0,"rays":[1,6,10],"fields":[["frit",96],["clear",36],["clear",42]]},{"k":16,"n":-2.0,"rays":[1,6,10],"fields":[["frit",108],["clear",96],["light",180]]},{"k":18,"n":-2.0,"rays":[1,6,10],"fields":[["light",192],["light",188],["clear",48]]},{"k":20,"n":-2.0,"rays":[1,6],"fields":[["clear",48],["light",192]]},{"k":22,"n":-2.0,"rays":[0,2,6,10],"fields":[["frit",120],["frit",120],["light",192],["frit",120]]},{"k":24,"n":-2.0,"rays":[],"fields":[["light",204]]},{"k":26,"n":-2.0,"rays":[],"fields":[["light",208]]},{"k":28,"n":-2.0,"rays":[6,10],"fields":[["clear",42],["light",208]]},{"k":30,"n":-2.0,"rays":[],"fields":[["light",208]]},{"k":32,"n":-2.0,"rays":[1,6,10,11],"fields":[["light",208],["light",208],["clear",84],["frit",108]]},{"k":34,"n":-2.0,"rays":[],"fields":[["light",208]]},{"k":36,"n":-2.0,"rays":[1,6],"fields":[["frit",144],["light",208]]},{"k":38,"n":-2.0,"rays":[2,4,6,9],"fields":[["frit",138],["frit",108],["clear",60],["light",176]]},{"k":40,"n":-2.0,"rays":[1,6,10],"fields":[["light",160],["light",208],["light",164]]},{"k":42,"n":-2.0,"rays":[1,2,6,11],"fields":[["frit",120],["light",160],["frit",114],["frit",144]]},{"k":44,"n":-2.0,"rays":[2,6],"fields":[["light",168],["light",164]]},{"k":46,"n":-2.0,"rays":[3,5,6,10],"fields":[["frit",138],["light",200],["light",208],["light",208]]},{"k":48,"n":-2.0,"rays":[],"fields":[["light",172]]},{"k":50,"n":-2.0,"rays":[2,9],"fields":[["frit",144],["light",208]]},{"k":52,"n":-2.0,"rays":[],"fields":[["light",180]]},{"k":54,"n":-2.0,"rays":[6,8],"fields":[["light",160],["light",192]]},{"k":56,"n":-2.0,"rays":[],"fields":[["light",208]]},{"k":58,"n":-2.0,"rays":[3,10],"fields":[["light",208],["light",176]]},{"k":60,"n":-2.0,"rays":[],"fields":[["light",180]]},{"k":-1,"n":-0.5,"rays":[2,3,5,10],"fields":[["clear",78],["clear",78],["clear",78],["clear",48]]},{"k":1,"n":-0.5,"rays":[1,6,10],"fields":[["clear",48],["clear",78],["clear",48]]},{"k":3,"n":-0.5,"rays":[1,6,10],"fields":[["clear",42],["clear",54],["clear",42]]},{"k":5,"n":-0.5,"rays":[2,6,11],"fields":[["clear",96],["clear",78],["clear",66]]},{"k":7,"n":-0.5,"rays":[1,6,10],"fields":[["clear",96],["clear",66],["clear",84]]},{"k":9,"n":-0.5,"rays":[1,6,10],"fields":[["clear",90],["frit",102],["light",160]]},{"k":11,"n":-0.5,"rays":[2,6,9,11],"fields":[["light",172],["clear",78],["clear",48],["clear",48]]},{"k":13,"n":-0.5,"rays":[1,6,10],"fields":[["clear",96],["frit",102],["light",168]]},{"k":15,"n":-0.5,"rays":[2,6,11],"fields":[["light",180],["clear",42],["clear",42]]},{"k":17,"n":-0.5,"rays":[],"fields":[["light",184]]},{"k":19,"n":-0.5,"rays":[2,6,11],"fields":[["light",192],["light",192],["clear",24]]},{"k":21,"n":-0.5,"rays":[1,5,10],"fields":[["light",196],["light",192],["clear",30]]},{"k":23,"n":-0.5,"rays":[],"fields":[["light",200]]},{"k":25,"n":-0.5,"rays":[1,6,10],"fields":[["light",204],["light",204],["clear",36]]},{"k":27,"n":-0.5,"rays":[],"fields":[["light",204]]},{"k":29,"n":-0.5,"rays":[6,11],"fields":[["clear",42],["light",208]]},{"k":31,"n":-0.5,"rays":[],"fields":[["light",208]]},{"k":33,"n":-0.5,"rays":[1,5,10],"fields":[["light",208],["light",208],["clear",54]]},{"k":35,"n":-0.5,"rays":[],"fields":[["light",208]]},{"k":37,"n":-0.5,"rays":[1,6,10,11],"fields":[["light",208],["light",208],["light",168],["frit",138]]},{"k":39,"n":-0.5,"rays":[],"fields":[["light",208]]},{"k":41,"n":-0.5,"rays":[6,11],"fields":[["clear",60],["light",208]]},{"k":43,"n":-0.5,"rays":[1,6],"fields":[["light",160],["light",208]]},{"k":45,"n":-0.5,"rays":[1,5,10],"fields":[["frit",132],["light",164],["frit",132]]},{"k":47,"n":-0.5,"rays":[2,6,7,9],"fields":[["light",208],["light",160],["frit",132],["frit",138]]},{"k":49,"n":-0.5,"rays":[],"fields":[["light",172]]},{"k":51,"n":-0.5,"rays":[],"fields":[["light",180]]},{"k":53,"n":-0.5,"rays":[2,5,7,10],"fields":[["light",208],["light",160],["light",208],["light",168]]},{"k":55,"n":-0.5,"rays":[],"fields":[["light",208]]},{"k":57,"n":-0.5,"rays":[],"fields":[["light",208]]},{"k":59,"n":-0.5,"rays":[],"fields":[["light",208]]},{"k":61,"n":-0.5,"rays":[],"fields":[["light",208]]},{"k":63,"n":-0.5,"rays":[],"fields":[["light",208]]},{"k":0,"n":1.0,"rays":[1,3,6,10],"fields":[["frit",114],["clear",60],["clear",60],["clear",72]]},{"k":2,"n":1.0,"rays":[0,2,4,6],"fields":[["clear",54],["clear",66],["clear",90],["clear",60]]},{"k":4,"n":1.0,"rays":[0,6],"fields":[["frit",102],["clear",84]]},{"k":6,"n":1.0,"rays":[6,11],"fields":[["clear",96],["light",160]]},{"k":8,"n":1.0,"rays":[2,6],"fields":[["frit",114],["light",164]]},{"k":10,"n":1.0,"rays":[1,6,10],"fields":[["frit",108],["frit",114],["light",168]]},{"k":12,"n":1.0,"rays":[1,6,10],"fields":[["frit",108],["clear",54],["light",168]]},{"k":14,"n":1.0,"rays":[],"fields":[["light",176]]},{"k":16,"n":1.0,"rays":[6,10],"fields":[["clear",48],["light",188]]},{"k":18,"n":1.0,"rays":[],"fields":[["light",192]]},{"k":20,"n":1.0,"rays":[],"fields":[["light",192]]},{"k":22,"n":1.0,"rays":[6,10],"fields":[["frit",102],["light",200]]},{"k":24,"n":1.0,"rays":[2,6],"fields":[["clear",30],["light",200]]},{"k":26,"n":1.0,"rays":[6,11],"fields":[["frit",114],["light",204]]},{"k":28,"n":1.0,"rays":[],"fields":[["light",204]]},{"k":30,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":32,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":34,"n":1.0,"rays":[6,10],"fields":[["clear",72],["light",208]]},{"k":36,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":38,"n":1.0,"rays":[1,5,10],"fields":[["clear",48],["frit",132],["light",208]]},{"k":40,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":42,"n":1.0,"rays":[1,2,6,11],"fields":[["clear",72],["light",208],["light",208],["frit",120]]},{"k":44,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":46,"n":1.0,"rays":[2,10],"fields":[["light",208],["light",172]]},{"k":48,"n":1.0,"rays":[6,10],"fields":[["light",168],["light",208]]},{"k":50,"n":1.0,"rays":[2,10],"fields":[["light",208],["light",176]]},{"k":52,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":54,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":56,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":58,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":60,"n":1.0,"rays":[],"fields":[["light",208]]},{"k":62,"n":1.0,"rays":[3,8],"fields":[["clear",96],["light",208]]},{"k":-1,"n":2.5,"rays":[0,2,4,8,10],"fields":[["frit",102],["clear",84],["frit",102],["clear",84],["frit",102]]},{"k":1,"n":2.5,"rays":[2,4,6,8,10],"fields":[["clear",72],["clear",96],["frit",102],["clear",84],["frit",102]]},{"k":3,"n":2.5,"rays":[1,6,10,11],"fields":[["clear",84],["clear",96],["clear",78],["clear",96]]},{"k":5,"n":2.5,"rays":[1,4,6,8],"fields":[["clear",60],["clear",96],["clear",96],["clear",90]]},{"k":7,"n":2.5,"rays":[2,6,10],"fields":[["clear",90],["clear",84],["frit",108]]},{"k":9,"n":2.5,"rays":[1,5,10],"fields":[["light",168],["light",168],["frit",108]]},{"k":11,"n":2.5,"rays":[2,6,9,11],"fields":[["frit",114],["frit",108],["clear",96],["light",176]]},{"k":13,"n":2.5,"rays":[],"fields":[["light",176]]},{"k":15,"n":2.5,"rays":[6,10],"fields":[["clear",54],["light",180]]},{"k":17,"n":2.5,"rays":[2,6,11],"fields":[["frit",102],["light",188],["frit",96]]},{"k":19,"n":2.5,"rays":[],"fields":[["light",192]]},{"k":21,"n":2.5,"rays":[3,5,6,10],"fields":[["frit",108],["frit",138],["light",196],["frit",108]]},{"k":23,"n":2.5,"rays":[6,10],"fields":[["frit",108],["light",200]]},{"k":25,"n":2.5,"rays":[],"fields":[["light",200]]},{"k":27,"n":2.5,"rays":[1,5,10],"fields":[["clear",30],["frit",114],["frit",120]]},{"k":29,"n":2.5,"rays":[1,6],"fields":[["frit",120],["light",204]]},{"k":31,"n":2.5,"rays":[1,6,10],"fields":[["clear",48],["light",208],["frit",132]]},{"k":33,"n":2.5,"rays":[4,6,8,10],"fields":[["light",208],["clear",84],["clear",48],["light",208]]},{"k":35,"n":2.5,"rays":[],"fields":[["light",208]]},{"k":37,"n":2.5,"rays":[6,11],"fields":[["frit",132],["light",208]]},{"k":39,"n":2.5,"rays":[],"fields":[["light",208]]},{"k":41,"n":2.5,"rays":[],"fields":[["light",208]]},{"k":43,"n":2.5,"rays":[1,6,10],"fields":[["light",208],["light",208],["frit",144]]},{"k":45,"n":2.5,"rays":[],"fields":[["light",208]]},{"k":47,"n":2.5,"rays":[],"fields":[["light",208]]},{"k":49,"n":2.5,"rays":[2,6,11],"fields":[["light",184],["light",208],["frit",150]]},{"k":51,"n":2.5,"rays":[],"fields":[["light",208]]},{"k":53,"n":2.5,"rays":[2,6,9,11],"fields":[["light",208],["light",208],["light",160],["light",208]]},{"k":55,"n":2.5,"rays":[],"fields":[["light",208]]},{"k":57,"n":2.5,"rays":[],"fields":[["light",208]]},{"k":59,"n":2.5,"rays":[1,3,4,8],"fields":[["light",208],["frit",114],["light",208],["light",208]]},{"k":61,"n":2.5,"rays":[1,3,6,10],"fields":[["clear",78],["frit",102],["light",208],["light",208]]},{"k":63,"n":2.5,"rays":[4,8,9,11],"fields":[["clear",60],["clear",54],["clear",78],["clear",66]]},{"k":0,"n":4.0,"rays":[3,8],"fields":[["clear",90],["clear",96]]},{"k":2,"n":4.0,"rays":[0,5,7,8],"fields":[["clear",90],["frit",114],["clear",90],["clear",96]]},{"k":4,"n":4.0,"rays":[0,2,6,10],"fields":[["clear",90],["clear",84],["clear",84],["clear",84]]},{"k":6,"n":4.0,"rays":[6,10],"fields":[["clear",96],["light",160]]},{"k":8,"n":4.0,"rays":[1,6,10],"fields":[["clear",66],["clear",90],["frit",108]]},{"k":10,"n":4.0,"rays":[6,10],"fields":[["frit",102],["light",172]]},{"k":12,"n":4.0,"rays":[6,11],"fields":[["frit",108],["light",176]]},{"k":14,"n":4.0,"rays":[1,6,10],"fields":[["clear",48],["light",168],["clear",90]]},{"k":16,"n":4.0,"rays":[1,6],"fields":[["clear",24],["light",180]]},{"k":18,"n":4.0,"rays":[1,6,10],"fields":[["light",188],["light",180],["clear",96]]},{"k":20,"n":4.0,"rays":[6,10],"fields":[["frit",102],["light",196]]},{"k":22,"n":4.0,"rays":[2,6,11],"fields":[["light",200],["light",196],["clear",36]]},{"k":24,"n":4.0,"rays":[1,6],"fields":[["clear",30],["light",200]]},{"k":26,"n":4.0,"rays":[2,6,11],"fields":[["frit",120],["frit",114],["light",204]]},{"k":28,"n":4.0,"rays":[],"fields":[["light",204]]},{"k":30,"n":4.0,"rays":[6,10],"fields":[["frit",120],["light",208]]},{"k":32,"n":4.0,"rays":[2,6,11],"fields":[["light",208],["light",208],["frit",132]]},{"k":34,"n":4.0,"rays":[6,11],"fields":[["clear",54],["light",208]]},{"k":36,"n":4.0,"rays":[1,6,10],"fields":[["frit",132],["clear",54],["frit",132]]},{"k":38,"n":4.0,"rays":[1,6,10,11],"fields":[["light",208],["light",208],["light",160],["frit",138]]},{"k":40,"n":4.0,"rays":[],"fields":[["light",208]]},{"k":42,"n":4.0,"rays":[],"fields":[["light",208]]},{"k":44,"n":4.0,"rays":[0,10],"fields":[["light",208],["frit",144]]},{"k":46,"n":4.0,"rays":[],"fields":[["light",208]]},{"k":48,"n":4.0,"rays":[],"fields":[["light",208]]},{"k":50,"n":4.0,"rays":[],"fields":[["light",208]]},{"k":52,"n":4.0,"rays":[],"fields":[["light",208]]},{"k":54,"n":4.0,"rays":[],"fields":[["light",208]]},{"k":56,"n":4.0,"rays":[],"fields":[["light",208]]},{"k":58,"n":4.0,"rays":[0,4,5,7],"fields":[["light",176],["frit",132],["light",208],["light",208]]},{"k":60,"n":4.0,"rays":[],"fields":[["light",208]]},{"k":62,"n":4.0,"rays":[0,2,4,6],"fields":[["clear",54],["clear",54],["clear",66],["clear",84]]},{"k":-1,"n":5.5,"rays":[2,10],"fields":[["clear",66],["frit",114]]},{"k":1,"n":5.5,"rays":[2,10],"fields":[["clear",66],["frit",114]]},{"k":3,"n":5.5,"rays":[0,4,7,9],"fields":[["clear",78],["clear",60],["frit",96],["frit",108]]},{"k":5,"n":5.5,"rays":[2,6,9,11],"fields":[["clear",72],["clear",24],["clear",78],["clear",84]]},{"k":7,"n":5.5,"rays":[1,3,6,10],"fields":[["clear",36],["clear",24],["clear",24],["clear",36]]},{"k":9,"n":5.5,"rays":[1,6,10],"fields":[["frit",102],["clear",42],["frit",102]]},{"k":11,"n":5.5,"rays":[2,6,9,11],"fields":[["frit",108],["clear",84],["frit",102],["light",172]]},{"k":13,"n":5.5,"rays":[2,6,11],"fields":[["clear",24],["clear",84],["light",168]]},{"k":15,"n":5.5,"rays":[2,6,11],"fields":[["light",180],["light",180],["clear",48]]},{"k":17,"n":5.5,"rays":[1,6,10],"fields":[["frit",102],["frit",108],["light",184]]},{"k":19,"n":5.5,"rays":[1,2,6,11],"fields":[["clear",24],["light",180],["clear",24],["clear",24]]},{"k":21,"n":5.5,"rays":[6,10],"fields":[["clear",30],["light",196]]},{"k":23,"n":5.5,"rays":[1,6,10],"fields":[["light",200],["light",200],["clear",30]]},{"k":25,"n":5.5,"rays":[1,6],"fields":[["frit",120],["light",196]]},{"k":27,"n":5.5,"rays":[1,6,10],"fields":[["frit",120],["frit",120],["clear",30]]},{"k":29,"n":5.5,"rays":[2,7,11],"fields":[["frit",120],["clear",30],["frit",120]]},{"k":31,"n":5.5,"rays":[2,6,11],"fields":[["clear",48],["frit",120],["light",208]]},{"k":33,"n":5.5,"rays":[1,6],"fields":[["frit",132],["light",208]]},{"k":35,"n":5.5,"rays":[1,2,6,11],"fields":[["frit",150],["light",208],["clear",54],["frit",132]]},{"k":37,"n":5.5,"rays":[1,6,8,10],"fields":[["clear",60],["clear",84],["clear",48],["light",208]]},{"k":39,"n":5.5,"rays":[2,6,11],"fields":[["clear",72],["frit",132],["light",208]]},{"k":41,"n":5.5,"rays":[2,7,11],"fields":[["light",208],["light",208],["frit",144]]},{"k":43,"n":5.5,"rays":[2,7,11],"fields":[["frit",144],["frit",132],["light",208]]},{"k":45,"n":5.5,"rays":[2,5,10],"fields":[["clear",60],["light",208],["frit",138]]},{"k":47,"n":5.5,"rays":[6,10],"fields":[["light",160],["light",208]]},{"k":49,"n":5.5,"rays":[],"fields":[["light",208]]},{"k":51,"n":5.5,"rays":[2,7,10],"fields":[["light",180],["light",164],["light",208]]},{"k":53,"n":5.5,"rays":[],"fields":[["light",208]]},{"k":55,"n":5.5,"rays":[],"fields":[["light",208]]},{"k":57,"n":5.5,"rays":[],"fields":[["light",208]]},{"k":59,"n":5.5,"rays":[2,7,11],"fields":[["light",208],["frit",132],["light",160]]},{"k":61,"n":5.5,"rays":[0,6],"fields":[["clear",84],["light",208]]},{"k":0,"n":7.0,"rays":[1,4,8,11],"fields":[["clear",30],["clear",42],["clear",30],["clear",42]]},{"k":2,"n":7.0,"rays":[1,3,4,8],"fields":[["clear",24],["clear",48],["clear",42],["clear",30]]},{"k":4,"n":7.0,"rays":[0,2,4,8],"fields":[["clear",24],["frit",150],["clear",36],["clear",24]]},{"k":6,"n":7.0,"rays":[2,6,10],"fields":[["light",160],["frit",150],["clear",96]]},{"k":8,"n":7.0,"rays":[0,6],"fields":[["light",164],["light",160]]},{"k":10,"n":7.0,"rays":[0,2,4,7],"fields":[["clear",54],["clear",48],["clear",66],["clear",42]]},{"k":12,"n":7.0,"rays":[0,2,6,10],"fields":[["clear",24],["clear",90],["clear",60],["clear",72]]},{"k":14,"n":7.0,"rays":[2,6,11],"fields":[["clear",90],["clear",84],["clear",24]]},{"k":16,"n":7.0,"rays":[2,6,9,11],"fields":[["light",184],["clear",24],["clear",48],["light",184]]},{"k":18,"n":7.0,"rays":[1,6,10],"fields":[["light",188],["light",184],["clear",24]]},{"k":20,"n":7.0,"rays":[0,2,6,10],"fields":[["frit",102],["frit",108],["frit",102],["clear",24]]},{"k":22,"n":7.0,"rays":[1,6,10],"fields":[["clear",30],["clear",30],["light",192]]},{"k":24,"n":7.0,"rays":[1,6,10],"fields":[["frit",120],["light",196],["frit",114]]},{"k":26,"n":7.0,"rays":[2,6],"fields":[["clear",24],["light",200]]},{"k":28,"n":7.0,"rays":[1,6,10,11],"fields":[["clear",24],["light",200],["clear",36],["clear",54]]},{"k":30,"n":7.0,"rays":[1,6,10],"fields":[["light",208],["clear",42],["clear",48]]},{"k":32,"n":7.0,"rays":[],"fields":[["light",208]]},{"k":34,"n":7.0,"rays":[1,6,10],"fields":[["clear",42],["light",208],["clear",60]]},{"k":36,"n":7.0,"rays":[6,11],"fields":[["frit",126],["light",208]]},{"k":38,"n":7.0,"rays":[1,6,10],"fields":[["light",208],["frit",132],["clear",84]]},{"k":40,"n":7.0,"rays":[1,6,10],"fields":[["light",208],["light",208],["frit",144]]},{"k":42,"n":7.0,"rays":[6,10],"fields":[["frit",132],["light",208]]},{"k":44,"n":7.0,"rays":[2,7,11],"fields":[["light",208],["light",208],["frit",144]]},{"k":46,"n":7.0,"rays":[],"fields":[["light",208]]},{"k":48,"n":7.0,"rays":[],"fields":[["light",208]]},{"k":50,"n":7.0,"rays":[0,4],"fields":[["light",168],["light",208]]},{"k":52,"n":7.0,"rays":[],"fields":[["light",208]]},{"k":54,"n":7.0,"rays":[],"fields":[["light",208]]},{"k":56,"n":7.0,"rays":[],"fields":[["light",208]]},{"k":58,"n":7.0,"rays":[0,2,4,6],"fields":[["frit",126],["light",160],["frit",138],["light",208]]},{"k":60,"n":7.0,"rays":[],"fields":[["light",208]]},{"k":62,"n":7.0,"rays":[2,7,11],"fields":[["clear",60],["clear",84],["clear",60]]},{"k":64,"n":7.0,"rays":[],"fields":[["clear",66]]},{"k":66,"n":7.0,"rays":[],"fields":[["clear",66]]},{"k":68,"n":7.0,"rays":[],"fields":[["clear",66]]},{"k":5,"n":8.5,"rays":[],"fields":[["clear",24]]},{"k":7,"n":8.5,"rays":[2,4,6,9],"fields":[["clear",42],["clear",60],["light",208],["clear",36]]},{"k":9,"n":8.5,"rays":[0,3,8,10],"fields":[["clear",48],["clear",48],["clear",36],["clear",54]]},{"k":11,"n":8.5,"rays":[3,6,8,10],"fields":[["frit",108],["clear",48],["clear",60],["light",168]]},{"k":13,"n":8.5,"rays":[0,2,4,6,10],"fields":[["clear",84],["clear",90],["clear",84],["clear",84],["clear",84]]},{"k":15,"n":8.5,"rays":[2,6,11],"fields":[["light",180],["light",180],["clear",84]]},{"k":17,"n":8.5,"rays":[1,6,10],"fields":[["light",188],["light",188],["clear",24]]},{"k":19,"n":8.5,"rays":[1,6,10],"fields":[["light",192],["clear",24],["clear",24]]},{"k":21,"n":8.5,"rays":[1,6,10],"fields":[["light",196],["light",196],["clear",24]]},{"k":23,"n":8.5,"rays":[],"fields":[["light",200]]},{"k":25,"n":8.5,"rays":[],"fields":[["light",200]]},{"k":27,"n":8.5,"rays":[1,6,9],"fields":[["light",200],["light",204],["frit",108]]},{"k":29,"n":8.5,"rays":[2,6,11],"fields":[["light",204],["light",204],["clear",30]]},{"k":31,"n":8.5,"rays":[],"fields":[["light",208]]},{"k":33,"n":8.5,"rays":[0,5,7,8],"fields":[["light",208],["frit",114],["light",208],["light",208]]},{"k":35,"n":8.5,"rays":[0,4,5,7],"fields":[["light",208],["light",204],["clear",48],["light",208]]},{"k":37,"n":8.5,"rays":[0,4,5,7],"fields":[["light",208],["frit",144],["clear",36],["light",208]]},{"k":39,"n":8.5,"rays":[0,5,7,8],"fields":[["light",208],["clear",36],["frit",156],["light",208]]},{"k":41,"n":8.5,"rays":[2,5,7,10],"fields":[["light",208],["clear",48],["frit",138],["frit",144]]},{"k":43,"n":8.5,"rays":[0,4,5,7],"fields":[["light",208],["clear",72],["clear",36],["light",208]]},{"k":45,"n":8.5,"rays":[4,8],"fields":[["clear",54],["light",208]]},{"k":47,"n":8.5,"rays":[4,8],"fields":[["clear",60],["light",208]]},{"k":49,"n":8.5,"rays":[4,8],"fields":[["clear",66],["light",208]]},{"k":51,"n":8.5,"rays":[4,8],"fields":[["clear",72],["light",208]]},{"k":53,"n":8.5,"rays":[1,3,4,8],"fields":[["light",208],["clear",96],["clear",66],["light",208]]},{"k":55,"n":8.5,"rays":[4,8,9,11],"fields":[["clear",60],["clear",96],["light",208],["light",208]]},{"k":57,"n":8.5,"rays":[4,8,9,11],"fields":[["clear",60],["frit",108],["light",208],["light",208]]},{"k":59,"n":8.5,"rays":[4,8,9,11],"fields":[["clear",66],["clear",84],["frit",126],["light",208]]},{"k":61,"n":8.5,"rays":[3,8,11],"fields":[["clear",78],["light",208],["clear",84]]},{"k":63,"n":8.5,"rays":[3,8],"fields":[["clear",78],["clear",60]]},{"k":65,"n":8.5,"rays":[2,9],"fields":[["clear",78],["clear",60]]},{"k":67,"n":8.5,"rays":[2,9],"fields":[["clear",78],["clear",60]]},{"k":12,"n":10.0,"rays":[2,6,7,9],"fields":[["clear",66],["clear",36],["clear",66],["clear",60]]},{"k":14,"n":10.0,"rays":[3,7,10],"fields":[["clear",72],["clear",72],["light",184]]},{"k":16,"n":10.0,"rays":[2,5,7,10],"fields":[["light",184],["clear",54],["light",180],["clear",96]]},{"k":18,"n":10.0,"rays":[1,3,4,8],"fields":[["light",180],["frit",108],["clear",24],["light",188]]},{"k":20,"n":10.0,"rays":[2,6,9,11],"fields":[["clear",36],["clear",36],["light",184],["light",196]]},{"k":22,"n":10.0,"rays":[2,7,9,10],"fields":[["clear",24],["clear",24],["clear",96],["light",200]]},{"k":24,"n":10.0,"rays":[1,5,10],"fields":[["clear",24],["clear",24],["light",200]]},{"k":26,"n":10.0,"rays":[1,4,8,11],"fields":[["clear",24],["clear",30],["clear",24],["frit",108]]},{"k":28,"n":10.0,"rays":[1,5,8],"fields":[["clear",24],["clear",48],["clear",24]]},{"k":30,"n":10.0,"rays":[],"fields":[["clear",24]]},{"k":32,"n":10.0,"rays":[0,4,5,7],"fields":[["clear",24],["clear",42],["clear",24],["clear",24]]},{"k":34,"n":10.0,"rays":[6,8],"fields":[["clear",36],["clear",24]]},{"k":36,"n":10.0,"rays":[0,4,5,7],"fields":[["clear",36],["clear",54],["clear",30],["clear",24]]},{"k":38,"n":10.0,"rays":[2,9],"fields":[["clear",30],["clear",42]]},{"k":40,"n":10.0,"rays":[6,8],"fields":[["clear",30],["clear",24]]},{"k":42,"n":10.0,"rays":[],"fields":[["clear",24]]},{"k":44,"n":10.0,"rays":[],"fields":[["clear",24]]},{"k":46,"n":10.0,"rays":[2,5,7,10],"fields":[["frit",132],["clear",96],["clear",24],["clear",48]]},{"k":48,"n":10.0,"rays":[0,4,7,9],"fields":[["frit",138],["clear",48],["clear",96],["frit",108]]},{"k":50,"n":10.0,"rays":[0,5,7,8],"fields":[["frit",150],["clear",84],["clear",54],["frit",150]]},{"k":52,"n":10.0,"rays":[1,6,9],"fields":[["light",168],["frit",144],["light",160]]},{"k":54,"n":10.0,"rays":[0,6],"fields":[["clear",60],["light",172]]},{"k":56,"n":10.0,"rays":[0,2,7,10],"fields":[["clear",66],["clear",72],["frit",144],["frit",126]]},{"k":58,"n":10.0,"rays":[4,11],"fields":[["clear",60],["clear",72]]},{"k":60,"n":10.0,"rays":[0,4],"fields":[["clear",66],["clear",90]]},{"k":62,"n":10.0,"rays":[1,4,8,11],"fields":[["clear",60],["clear",90],["clear",60],["clear",72]]},{"k":64,"n":10.0,"rays":[4,8],"fields":[["clear",90],["clear",60]]},{"k":66,"n":10.0,"rays":[4,8],"fields":[["clear",90],["clear",60]]},{"k":68,"n":10.0,"rays":[3,8],"fields":[["clear",90],["clear",60]]},{"k":17,"n":11.5,"rays":[],"fields":[["clear",24]]}]};
