/* Z-up teaching geometry. Each primitive keeps a semantic role, parent study and assembly stage. */
(function(root){
'use strict';
const add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),scale=(a,b)=>a.map(n=>n*b);
const dot=(a,b)=>a.reduce((v,n,i)=>v+n*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a),unit=a=>scale(a,1/(length(a)||1));
const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
const corners=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const avg=p=>scale(p.reduce((a,b)=>add(a,b),[0,0,0]),1/p.length);
function triangles(points,poly){
 if(poly.length<=3)return poly.length===3?[poly]:[];
 // Project the polygon to its dominant plane and ear-clip concave footprints.
 let normal=[0,0,0];for(let i=0;i<poly.length;i++)normal=add(normal,cross(points[poly[i]],points[poly[(i+1)%poly.length]]));
 let ax=normal.map(Math.abs).indexOf(Math.max(...normal.map(Math.abs)));
 const p={};
 for(const i of poly)p[i]=points[i].filter((_,k)=>k!==ax);
 const wedge=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 let ring=poly.slice(),area=ring.reduce((s,i,j)=>{let q=p[ring[(j+1)%ring.length]];return s+p[i][0]*q[1]-p[i][1]*q[0]},0),dir=area>=0?1:-1,out=[];
 while(ring.length>3){let cut=false;for(let i=0;i<ring.length;i++){let a=ring[(i+ring.length-1)%ring.length],b=ring[i],c=ring[(i+1)%ring.length];if(wedge(p[a],p[b],p[c])*dir<1e-9)continue;
 // A vertex on the proposed diagonal also blocks the ear. Ignoring the
 // boundary can fill the outside corners of a re-entrant steel I-section.
 if(ring.some(d=>d!==a&&d!==b&&d!==c&&wedge(p[a],p[b],p[d])*dir>=-1e-9&&wedge(p[b],p[c],p[d])*dir>=-1e-9&&wedge(p[c],p[a],p[d])*dir>=-1e-9))continue;
 out.push([a,b,c]);ring.splice(i,1);cut=true;break;}if(!cut){for(let i=1;i<ring.length-1;i++)out.push([ring[0],ring[i],ring[i+1]]);return out;}}
 if(ring.length===3)out.push(ring);return out;
}
// Only independently located wall families enter the shear-wall subset.
const shearWalls={
 2:/^E \/ cast-in-place bracing end wall$/,
 3:/^(Stepped south party wall|South party-wall return|North stair support wall|North stair support-wall return)$/,
 8:/^Interior gallery support wall$/,
 12:/^(Load-bearing precast wall panel|West end bearing panels of the teaching return|Exposed return of wall panel)$/,
 14:/^Parking lift bank (transverse )?shaft wall$/,
 19:/^Concrete elevator-shaft wall$/,
 27:/^(Post-tensioned CLT wall|West stair exterior CLT shear wall)/,
 33:/OSB.*shear wall|shear wall.*OSB/i,
 34:/concrete shear.wall|stair.*shear.wall/i,
 35:/CLT shaft (wall|return|opening jamb|partition)|CLT.*shaft.*wall/i,
 38:/^(CLT wall head between portals|Deep-end CLT head over glazing)$/,
 41:/^Service and stair core wall$/
};
function build(project,{structureOnly=false}={}){
 const parts=[];let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 // A custom beam or tube can enclose volume even when its section is
 // concave or hollow. Open skins and diagram plates have naked edges.
 const meshTopology=new WeakMap();
 function enclosesVolume(sides){
  if(sides.length<4)return false;
  if(meshTopology.has(sides))return meshTopology.get(sides);
  const counts=new Map();
  for(const f of sides)for(let i=0;i<f.length;i++){
   const a=f[i],b=f[(i+1)%f.length];
   const key=Math.min(a,b)+','+Math.max(a,b);
   counts.set(key,(counts.get(key)||0)+1);
  }
  const closed=[...counts.values()].every(count=>count===2);
  meshTopology.set(sides,closed);
  return closed;
 }
 function primitive(pts,sides,role,name,stage,convexSolid=false,closedMesh=false){
  if(structureOnly && role==='program')return;
  if(!pts.length||!pts.every(p=>p.length===3&&p.every(Number.isFinite)))throw Error(project.name+' has invalid geometry: '+name);
  let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];pts.forEach(pt=>pt.forEach((v,i)=>{lo[i]=Math.min(v,lo[i]);hi[i]=Math.max(v,hi[i]);}));
  if(role!=='grid'){min=min.map((v,i)=>Math.min(v,lo[i]));max=max.map((v,i)=>Math.max(v,hi[i]));}
  const part={id:parts.length,convexSolid,closedMesh,pts,faces:sides,tris:sides.flatMap(p=>triangles(pts,p)),role,name:String(name||role),stage:Math.max(1,Math.min(4,Number(stage)||2)),center:avg(pts),lo,hi};
  parts.push(part);
  return part;
 }
 function prism(center,vectors,role,name,stage,options){
  const pts=corners.map(signs=>vectors.reduce((pt,v,i)=>add(pt,scale(v,signs[i])),center));
  const part=primitive(pts,faces,role,name,stage,true);
  if(part&&options?.finish)part.finish=options.finish;
  if(part&&options?.tone)part.tone=options.tone;
 }
 const g={beam(a,b,w,d,role='primary',name,stage=2){
 let delta=sub(b,a);if(length(delta)<1e-7)return;let v=unit(delta);let side=unit(cross(Math.abs(v[2])>.999?[0,1,0]:[0,0,1],v)),up=cross(v,side);
 prism(scale(add(a,b),.5),[scale(v,length(delta)/2),scale(side,w/2),scale(up,d/2)],role,name,stage);
 },box(c,size,role='primary',name,stage=2,options){prism(c,[[size[0]/2,0,0],[0,size[1]/2,0],[0,0,size[2]/2]],role,name,stage,options);},
 face(points,role='plate',name,stage=4,options){
  if(points.length<3)return;
  const part=primitive(points,[points.map((_,i)=>i)],role,name,stage);
  if(part&&options?.finish)part.finish=options.finish;
 },
 mesh(points,faces,role='plate',name,stage=4,options={}){
  if(!faces.length||faces.some(face=>face.length<3||face.some(i=>!Number.isInteger(i)||i<0||i>=points.length)))throw Error(project.name+' has an invalid mesh face: '+name);
  const part=primitive(points,faces,role,name,stage,options.closed===true,enclosesVolume(faces));
  if(part && options.color)part.color=options.color;
  if(part && options.finish)part.finish=options.finish;
 },
 // A flight support with a pitched underside and level seats under the treads.
 // The two XY endpoints define the run; width selects a narrow stringer or full waist.
 stairWaist(start,end,width,seats,depth,name){
  const dx=end[0]-start[0],dy=end[1]-start[1],run=Math.hypot(dx,dy),count=seats.length;
  if(!run || !count)return;
  const rise=count>1?(seats[count-1]-seats[0])/(count-1):0;
  const bottom=t=>seats[0]+(t*count-.5)*rise-depth-Math.abs(rise)/2;
  const ring=[[0,bottom(0)],[1,bottom(1)]];
  for(let i=count-1;i>=0;i--)ring.push([(i+1)/count,seats[i]],[i/count,seats[i]]);
  const n=ring.length;
  const side=d=>ring.map(([t,z])=>[start[0]+dx*t-d*dy/run,start[1]+dy*t+d*dx/run,z]);
  const sides=[ring.map((_,i)=>i),ring.map((_,i)=>2*n-1-i)];
  for(let i=0;i<n;i++){const j=(i+1)%n;sides.push([j,i,i+n,j+n]);}
  g.mesh([...side(-width/2),...side(width/2)],sides,'secondary',name,3);
 },
 zone(c,size,name){g.box(c,size,'program',name,4);}};
 project.build(g);
 const caseID=project.caseId??Object.keys(root.ATLAS||{}).find(key=>root.ATLAS[key]===project);
 const roles=root.ATLAS_DIAGRAM_ROLES?.[caseID];
 if(roles)for(const part of parts){
  if(part.role==='program'||part.role==='grid'||partOpacity(part)<1)continue;
  if(roles.lateral(part)){
   part.lateral=true;
   const family=shearWalls[caseID];
   if(family?.test(part.name))part.shearWall=true;
  }
  if(roles.slab(part))part.diagramRole='slab';
  else if(part.lateral)part.diagramRole='lateral';
 }
 let center=scale(add(min,max),.5),radius=Math.max(1,length(sub(max,min))*.5);return {parts,min,max,center,radius};
}
const palette={primary:'#526c75',secondary:'#889ca3',support:'#52766a',core:'#788b78',plate:'#bac4ab',brace:'#97754e',joint:'#bc653b',grid:'#a0ada1',program:'#9cbab0'};
const materialColors={steel:'#526c75',timber:'#ac7750',concrete:'#93948b',composite:'#a99b87'};
const zoneColors=['#f9a66c','#ffc94b','#f17a7e','#a7b7b2','#dfcdbd','#f7b8ba','#778d8c'];
function programColors(parts) {
 const colors = new Map();
 const byUse = new Map();
 for (const part of parts) {
  if (part.role !== 'program') continue;
  if (!byUse.has(part.name)) byUse.set(part.name, zoneColors[byUse.size % zoneColors.length]);
  colors.set(part.id, byUse.get(part.name));
 }
 return colors;
}
function memberMaterial(part) {
 // Only named materials override the drawing's role colours. A project folder
 // alone cannot establish that an individual beam, column or transfer is timber.
 if(part.role==='program'||part.role==='grid')return null;
 const n=part.name.toLowerCase();
 const timber=/\b(glulam|timber|clt|lvl|plywood|spruce|brettschichtholz)\b/.test(n);
 const steel=/\bsteel\b/.test(n);
 const concrete=/\b(concrete|precast|uhpc|uhpfrc|rc)\b|cast-in-place/.test(n);
 if([timber,steel,concrete].filter(Boolean).length>1)return /composite/.test(n)?'composite':null;
 return timber?'timber':steel?'steel':concrete?'concrete':null;
}
const plateColors={steel:'#9ba9ab',timber:'#c49b79',concrete:'#b6b8af',composite:'#b9aa95'};
function partOpacity(part){
 // A structural role does not specify an optical material.
 if(part.finish==='glass')return .32;
 if(part.finish==='translucent')return .55;
 return 1;
}
// Optical overrides group actual physical member types. A lattice facade and
// a solid bearing panel can both receive floor loads, but only one is a wall.
const structuralWallNames=new Set([
 'Pi wall rib','Lift shaft beside foyer','F / auditorium transfer wall','E / lift shaft side',
 'Stepped south party wall','South party-wall return','North stair support wall','North stair support-wall return',
 'Concrete over window within same casting','Concrete sill within same casting','Panel head / stacking interface',
 'Tower / recessed southwest return','Tower / recessed vertical end above low roof','Vertical circulation enclosure',
 'Lift shaft end wall','Division between lift wells','Supporting wall along lower exercise room',
 'Landward service gallery wall','Lower changing-room / plinth wall','Central gallery / local supporting wall',
 'Interior gallery support wall','Basement perimeter below self-bearing screen',
 'Load-bearing precast wall panel','West end bearing panels of the teaching return',
 'Parking lift bank shaft wall','Parking lift bank transverse shaft wall','Single lift at private roof garden shaft wall',
 'Single lift at private roof garden transverse shaft wall','Sand-cast load-bearing concrete wall piece',
 'Representative sand relief on outer face','Sand-cut reveal at panel edge','Rear support wall, analysis segment',
 'Below-grade concrete wall, interpreted extent','Basement perimeter wall','Melting pit retaining edge',
 'Concrete foundation wall under diagrid','CLT lift doorway jamb','CLT lift doorway head',
 'CLT shaft opening jamb','CLT shaft opening head','Concrete pool wall','Concrete pool end wall',
 'Concrete duct outer wall','CLT wall head between portals','Deep-end CLT head over glazing',
 'End wall of sampled basement','Service and stair core wall'
]);
const structuralWallTypes=[
 /^(?:Tower|Low wing) \/ (?:continuous multi-storey panel pier|short-end (?:solid|head|sill))$/,
 /^Structural wall flange\b|^Sand-cast WA24 [AC] profiled face$/,
 /^(?:[^/]+ \/ )?(?:cast-in-place bracing end wall|(?:reinforced )?concrete shear[ -]wall|post-tensioned CLT wall|concrete elevator-shaft wall)\b/i,
 /^CLT (?:lift-shaft (?:side|rear) wall|shaft (?:wall|return))$/,
 /\bretaining wall\b/i
];
// Each of these names designates a spanning assembly or its integral members.
// For example the Warren diagonal belongs to a gravity truss, whereas the
// Pompidou facade diagonals and Sainsbury wind crosses stay independently legible.
const beamAssemblyNames=new Set([
 'Steel transverse frame','Steel portal rafter','Longitudinal frame','Skewed program line','Perimeter roof head',
 'Transverse Pi roof rib','E / precast rib','F / hall floor or roof member','North loggia floor rib',
 'Cast gerberette profile','Raised-link edge member, schematic','Upper longitudinal transfer truss web, schematic',
 'Lower edge chord of upper wall truss','Deep cantilever beam and backspan',
 'Perimeter truss chord','Intermediate perimeter floor chord','Front or rear edge chord','Storey-deep truss post',
 'Hollow-section diagonal','Corner-return truss diagonal, schematic','Core tie to cantilevered street wall, indicative',
 'Local transfer across offset, schematic','Tubular roof lattice web','Lattice knee chord','Approach pier crosshead, schematic',
 'Longitudinal precast carrier','Longitudinal roof member','Fold return at frame knee','Roof segment / inclined folded web',
 'Prestressed roof segment fold','Outer circulation header','Upper veranda truss web','Veranda roof cross tie',
 'Horizontal landing support','East landing support','Independent crane runway','Truss web',
 'Cut roof edge','End-return collector on exterior wall',
 'Collector at side-return junction','Radial timber frame head','Radial floor bearing in frame plane',
 'Timber compression strut','Cross-floor timber member','Glulam zipper top chord'
]);
const horizontalMember=/\b(?:beams?|crossbeams?|girders?|joists?|purlins?|rafters?|bearers?|headers?|trimmers?|lintels?|stringers?)\b/i;
const beamAssembly=/\b(?:truss (?:lower chord|upper chord|bottom chord|chord|web|upright|vertical|diagonal)|roof-truss (?:chord|web)|Warren truss|timber truss web|steel edge truss|roof lattice web|steel truss web)\b/i;
function transparencyGroup(part,rank){
 if(!part||part.role==='grid'||part.role==='program'||partOpacity(part)!==1)return null;
 if(part.diagramRole==='slab')return 'slab';
 const name=part.name||'';
 if(structuralWallNames.has(name)||structuralWallTypes.some(type=>type.test(name)))return 'wall';
 // Base plates, isolated piers, real upright columns, connection samples and
 // isolated brace diagonals keep their normal drawing even when beams are transparent.
 if(beamAssemblyNames.has(name))return 'beam';
 if(part.role==='support'||(part.role==='core'&&name!=='Core ring beam')||
    /\b(?:gusset|socket|anchorage|shear key|foundation|bearing zone|seat plate|reinforcement)\b/i.test(name))return null;
 if(beamAssembly.test(name) && rank!=='PV' && !/\b(?:anchorage|cross brace|support plinth)\b/i.test(name))return 'beam';
 if(part.role==='joint'||part.role==='brace'||rank==='PV'||/\b(?:guard|glazing (?:frame|bar)|handrail)\b/i.test(name))return null;
 if(horizontalMember.test(name))return 'beam';
 if(rank==='PH'||rank==='S'){
  if(/\b(?:carrier|collector|cross member|crosshead)\b/i.test(name))return 'beam';
  if(/^(?:Prestressed central rib of palm|Edge canopy rib|End canopy rib|Sloping glulam rib|Overlapping transverse roof member|Upper timber framing above transverse members|Longitudinal head over forked posts)\b/.test(name))return 'beam';
 }
 return null;
}
function displayOpacity(part,group,settings,highlighted=false){
 const intrinsic=partOpacity(part);
 if(intrinsic<1||!group||!settings||settings[group]!==true)return intrinsic;
 return highlighted ? 0.54 : 0.28;
}
const diagramPalette={slab:'#78a7bf',lateral:'#825781',focusLateral:'#a34391',active:'#db6419'};
function memberTone(part,color){
 if(!part.tone)return color;
 return '#'+[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*part.tone).toString(16).padStart(2,'0')).join('');
}
function partColor(part){
 if(part.diagramRole)return memberTone(part,diagramPalette[part.diagramRole]);
 if(part.color)return part.color;
 const m=memberMaterial(part);
 if(m)return part.role==='plate'?plateColors[m]:materialColors[m];
 if(part.finish)return '#9ab9c1';
 return palette[part.role] || '#71827c';
}
// Coordinates stay in each reconstruction's documented unit so drawing cuts,
// member selectors and connections share the same frame of reference.
const metersPerFoot=.3048;
// Pick the boundary of an actual member in the complete reconstruction. Stage
// clipping must never move grade up to an elevated bay or down to a foundation.
// Fields: member name, boundary, grade label, optional inferred exterior level.
const gradeAnchors={
 1:['Production ground slab','hi','Factory grade'],
 2:['E / entry floor','hi','Entrance court grade'],
 3:['Paved north entrance apron at stair','hi','North entrance grade'],
 4:['Ground floor beneath roof deck','hi','Street grade'],
 5:['Track support at grade, schematic','lo','Trackside grade',true],
 6:['Showroom ground slab','hi','Showroom entrance grade',true],
 7:['Sports floor finish over screed','hi','Landward entrance grade',true],
 8:['Gallery base','hi','Quayside grade',true],
 9:['Ground floor','hi','Entrance grade',true],
 10:['Shared mobility level','hi','Lower street grade',true],
 11:['Curtain-wall backing mullion, schematic','lo','Street entrance grade',true],
 12:['Grade slab of sculpture and service yard','hi','Sculpture yard grade'],
 13:['Subgrade support at documented frame axis','hi','Factory grade',true],
 14:['Circular street-level concrete column','lo','Lincoln Road grade'],
 15:['Building base','hi','Entrance grade',true],
 16:['Entrance-level circulation floor','hi','Gateway grade'],
 17:['Main tubular steel column, diagram segment','lo','Column-base grade',true],
 18:['254 mm structural concrete ground slab','hi','Street entrance grade'],
 19:['Set-back lower column','lo','Waterfront entrance grade',true],
 20:['Basement perimeter wall','hi','Bowery street grade'],
 21:['Below-grade concrete wall, interpreted extent','hi','Gallery entrance grade',true],
 22:['Street-level library footprint','hi','Street grade'],
 23:['Ground floor at grade','hi','Library entrance grade'],
 24:['Grade landing at foot of exterior stair','hi','Exterior stair grade'],
 25:['Ground floor at the plot boundary','hi','Street grade'],
 26:['Foundry working floor','hi','Foundry entrance grade'],
 27:['Academic ground-floor footprint','hi','Academic wing grade',true],
 28:['Ground floor within the stepped enclosure','hi','Porch entrance grade',true],
 29:['Ground-floor annular sector','hi','Outer entrance grade',true],
 30:['Library floor strip · interval 1','hi','Library entrance grade',true],
 31:['Concrete foundation wall under diagrid','hi','Atrium entrance grade',true],
 32:['Single public floor · roof 1','hi','Public entrance grade',true],
 33:['Reinforced concrete slab, pile-supported','hi','Sports hall entrance grade',true],
 34:['Lower forum and ground floor','hi','Lower campus grade'],
 35:['Commons ground floor at foot of stairs','hi','Lower commons grade',true],
 36:['Occupied ground slab','hi','Teaching wing grade',true],
 37:['Concrete bearing plinth','lo','Showroom grade',true],
 38:['Poolside deck','hi','Pool-deck grade',true],
 39:['Buried stall pad footing','hi','Stable yard grade',true],
 40:['Slab above basement','hi','Street entrance grade',true],
 41:['Polygonal corner floor','hi','Street entrance grade',true],
 42:['Clear hall ground slab','hi','Lower entrance grade',true],
};
function groundDatum(project,geo){
 const id=project.caseId??Object.keys(root.ATLAS||{}).find(key=>root.ATLAS[key]===project);
 const anchor=gradeAnchors[id];
 if(anchor){
  const [name,boundary,label,approximate=false]=anchor;
  // Some names repeat up the building. Only the lowest instance sets grade.
  let z=Infinity;
  for(const part of geo.parts)if(part.name===name)z=Math.min(z,part[boundary][2]);
  if(Number.isFinite(z))return {z:Math.abs(z)<1e-7?0:z,label,approximate};
 }
 return {z:0,label:'Model grade datum',approximate:true};
}
function feetPerModelUnit(project){
 switch(project.sequence.unit){
 case 'm': return 1/metersPerFoot;
 case 'ft': return 1;
 default: return null;
 }
}
// Scale bars are meaningful only for orthographic projections and scaled studies.
function imperialScaleBar(modelUnitsPerPixel,modelFeet,maxPixels){
 if(!(modelUnitsPerPixel>0 && modelFeet>0 && maxPixels>0))return null;
 const feetPerPixel=modelUnitsPerPixel*modelFeet;
 const available=feetPerPixel*maxPixels*(1+8*Number.EPSILON);
 let feet,label;
 if(available<1){
  const choices=[[1/16,'1/16'],[1/8,'1/8'],[1/4,'1/4'],[1/2,'1/2'],[1,'1'],[2,'2'],[3,'3'],[6,'6'],[9,'9']];
  const choice=choices.filter(([inches])=>inches<=available*12).pop();
  if(!choice)return null;
  feet=choice[0]/12;label=choice[1]+' in';
 }else{
  const magnitude=10**Math.floor(Math.log10(available));
  const increment=[1,2,5].filter(n=>n*magnitude<=available).pop();
  feet=increment*magnitude;label=feet.toLocaleString('en-US')+' ft';
 }
 return {label,pixels:feet/feetPerPixel};
}
// The source indices also identify the original stage thumbnails and saved student observations.
const structuralStages=[
 {source:0,label:'Single bay',chapter:2,question:'Which supports bound one bay? Trace a spanning member to its bearings.'},
 {source:1,label:'Repeated bays',chapter:3,question:'Follow two neighboring bays to their supports. Which members, bearings or support lines do the bays share?'},
 {source:3,label:'Morphology',chapter:4,question:'Where does the repeated structure change, and how does that change shape the building?'}
];
function structuralCallouts(project){return (project.callouts||[]).filter(callout=>callout.chapter>0);}
function visibleInStage(project, part, index) {
 const stage=project.sequence.stages[index];
 if(part.role==='grid')return false;
 if(index<2)return part.role!=='program' && stage.select(part);
 if(index===2)return part.role==='program' || Boolean(stage.select?.(part));
 return part.role!=='program' && (!stage.select || stage.select(part));
}
root.AtlasGeometry={metersPerFoot,feetPerModelUnit,imperialScaleBar,groundDatum,build,structuralStages,structuralCallouts,palette,programColors,diagramPalette,memberTone,partColor,partOpacity,transparencyGroup,displayOpacity,memberMaterial,visibleInStage,add,sub,scale,dot,cross,unit,length};
})(typeof window!=='undefined'?window:globalThis);
