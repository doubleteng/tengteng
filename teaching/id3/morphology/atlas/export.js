(function(){
'use strict';
const G=window.AtlasGeometry;
function modelFile(p){
 const geo=G.build(p,{structureOnly:true}), sourceUnit=p.sequence.unit;
 const modelFeet=G.feetPerModelUnit(p);
 const studyUnit=modelFeet===null?'diagram':'ft';
 // glTF 2.0 encodes mesh positions in meters, including when Rhino displays
 // a scaled import in feet. Independently convert the teaching annotations.
 const factor=sourceUnit==='ft'?G.metersPerFoot:1;
 const id=Object.keys(window.ATLAS).find(key=>window.ATLAS[key]===p);
 const gravity=window.ATLAS_GRAVITY_RANKS?.[id];
 const display=window.AtlasImperial?.text || (value=>value);
 const originalReview=window.ATLAS_REVIEWS?.[id];
 let review;
 if(originalReview){
  review={...originalReview};
  for(const [key,study] of Object.entries(originalReview)){
   if(!study?.compare)continue;
   const compare={...study.compare,coordinateUnit:studyUnit};
   if(modelFeet!==null){
    compare.cut*=modelFeet;
    if(compare.window)compare.window=compare.window.map(n=>n*modelFeet);
   }
   review[key]={...study,basis:display(study.basis),revision:display(study.revision),limits:display(study.limits),compare};
  }
 }
 const doc={asset:{version:'2.0',generator:'Integrated Design III · Precedent atlas'},scene:0,scenes:[{name:p.name,nodes:[]}],nodes:[],meshes:[],materials:[],buffers:[{byteLength:0}],bufferViews:[],accessors:[],extras:{source:p.references,review,scale:display(p.scaleNote),modelUnit:sourceUnit,teachingUnit:studyUnit,meshPositionUnit:'m',physicalScale:studyUnit==='diagram'?'Uncalibrated proportional study.':'Conceptual geometry. Drawing coordinates in the teaching notes are in feet.',coordinateConversion:'Z-up teaching model to glTF Y-up'}};
 const chunks=[];let offset=0;
 function buffer(arr,target){const a=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength);let id=doc.bufferViews.length;doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:a.length,target});chunks.push(a);offset+=a.length;while(offset%4){chunks.push(new Uint8Array(1));offset++;}return id;}
 const materialIds=new Map();
 function material(part){
  const color=G.partColor(part);
  const alpha=G.partOpacity(part);
  const key=part.role+color+':'+alpha;
  if(materialIds.has(key))return materialIds.get(key);
  const rgb=[1,3,5].map(i=>Math.pow(parseInt(color.slice(i,i+2),16)/255,2.2));
  const name=[part.role,part.diagramRole,G.memberMaterial(part)].filter(Boolean).join(' · ');
  const index=doc.materials.push({name,pbrMetallicRoughness:{baseColorFactor:[...rgb,alpha],metallicFactor:0,roughnessFactor:.85},doubleSided:true,alphaMode:alpha<1?'BLEND':'OPAQUE'})-1;
  materialIds.set(key,index);
  return index;
 }
 for(const role of Object.keys(G.palette)){
  const parts=geo.parts.filter(a=>a.role===role&&role!=='grid');if(!parts.length)continue;
  let group=doc.nodes.length;doc.nodes.push({name:role,children:[]});doc.scenes[0].nodes.push(group);
  for(const a of parts){
   if(!a.tris.length)continue;
   const pos=a.pts.map(x=>[x[0]*factor,x[2]*factor,-x[1]*factor]);const mins=[0,1,2].map(k=>Math.min(...pos.map(x=>x[k]))),maxs=[0,1,2].map(k=>Math.max(...pos.map(x=>x[k])));
   const vert=doc.accessors.length;doc.accessors.push({bufferView:buffer(new Float32Array(pos.flat()),34962),componentType:5126,count:pos.length,type:'VEC3',min:mins,max:maxs});
   const indices=doc.accessors.length;doc.accessors.push({bufferView:buffer(new Uint32Array(a.tris.flat()),34963),componentType:5125,count:a.tris.length*3,type:'SCALAR'});
   const name=display(a.name),mesh=doc.meshes.length;doc.meshes.push({name,primitives:[{attributes:{POSITION:vert},indices,material:material(a)}]});
   const id=doc.nodes.length;doc.nodes.push({name,mesh,extras:{role,diagramRole:a.diagramRole,lateral:a.lateral,shearWall:a.shearWall,gravityRank:gravity?.(a)??undefined,namedMaterial:G.memberMaterial(a),assemblyStudyStage:a.stage,teachingUnit:studyUnit}});doc.nodes[group].children.push(id);
  }
 }
 doc.buffers[0].byteLength=offset;const json=new TextEncoder().encode(JSON.stringify(doc)),jl=(json.length+3)&~3,all=new Uint8Array(28+jl+offset),dv=new DataView(all.buffer);
 [0x46546c67,2,all.length,jl,0x4e4f534a].forEach((x,i)=>dv.setUint32(i*4,x,true));all.fill(32,20,20+jl);all.set(json,20);dv.setUint32(20+jl,offset,true);dv.setUint32(24+jl,0x004e4942,true);let n=28+jl;for(const chunk of chunks){all.set(chunk,n);n+=chunk.length;}return all;
}
window.AtlasModelFile=modelFile;
})();
