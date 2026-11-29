(function(){
'use strict';
const T=window.ATLAS_THREE,G=window.AtlasGeometry;
const v=p=>new T.Vector3(...p),clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function closest(part,point){return Math.hypot(...point.map((c,i)=>Math.max(part.lo[i]-c,0,c-part.hi[i])));}
function modelGroundFootprint(project,lo,hi){
 const span=Math.max(hi[0]-lo[0],hi[1]-lo[1],(hi[2]-lo[2])*.35,.01);
 // Scaled cases snap to round feet. The unlabelled grid in a proportional
 // study keeps its native units and makes no claim about a measured distance.
 const units=G.feetPerModelUnit(project)||1,interval=span*units/7;
 const decade=10**Math.floor(Math.log10(interval)),factor=interval/decade;
 const nearest=factor<Math.sqrt(2)?1:factor<Math.sqrt(10)?2:factor<Math.sqrt(50)?5:10;
 const step=nearest*decade/units;
 const pad=span*.16;
 return {x0:lo[0]-pad,x1:hi[0]+pad,y0:lo[1]-pad,y1:hi[1]+pad,step};
}
function createModelLighting(renderer,scene,datum,project){
 const direction=v([-.68,.54,1.12]).normalize();
 const right=v([0,0,1]).cross(direction).normalize(),up=direction.clone().cross(right);
 const sky=new T.HemisphereLight(0xf2f7ff,0xc6b29d,1.48);
 sky.position.set(0,0,1);
 const sun=new T.DirectionalLight(0xfff2de,2.55);
 sun.position.copy(direction);
 const fill=new T.DirectionalLight(0xe2edff,.48);
 fill.position.set(.8,-.5,.38);
 scene.add(sky,new T.AmbientLight(0xffffff,.32),sun,sun.target,fill);

 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 // All four cameras share a stationary light map. Orbit and zoom only redraw the model.
 renderer.shadowMap.autoUpdate=false;
 const size=Math.min(2048,renderer.capabilities.maxTextureSize);
 sun.shadow.mapSize.set(size,size);
 sun.shadow.camera.up.set(0,0,1);
 sun.shadow.intensity=.83;
 sun.shadow.radius=1.35;
 const palette={base:new T.Color(0xc8cdc2),grid:new T.Color(0xaeb8a9),edge:new T.Color(0x829180)};
 const drawingPalette={base:new T.Color(0xd8dad2),grid:new T.Color(0xcfd3c9),edge:new T.Color(0xbfc5ba)};
 const gradeUniforms={
  gradeRect:{value:new T.Vector4()},gradeStep:{value:1},gradeShadow:{value:0},
  gradeBase:{value:palette.base},gradeGrid:{value:palette.grid},gradeEdge:{value:palette.edge}
 };
 // Draw a matte datum as the first opaque pass, without filling the depth
 // buffer. Even members under grade remain legible, selectable and un-tinted.
 const groundMaterial=new T.ShadowMaterial({transparent:false,depthTest:false,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false});
 groundMaterial.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,gradeUniforms);
  shader.vertexShader='varying vec2 gradeXY;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n gradeXY=(modelMatrix*vec4(position,1.0)).xy;');
  shader.fragmentShader=`varying vec2 gradeXY;
uniform vec4 gradeRect;
uniform float gradeStep, gradeShadow;
uniform vec3 gradeBase, gradeGrid, gradeEdge;
`+shader.fragmentShader.replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',`
 vec2 pixel=max(fwidth(gradeXY),vec2(0.000001));
 vec2 gridDistance=abs(fract(gradeXY/gradeStep+0.5)-0.5)*gradeStep/pixel;
 vec2 gridCoverage=(1.0-smoothstep(vec2(.2),vec2(.95),gridDistance))*clamp(gradeStep/pixel/3.0-1.0,0.0,1.0);
 vec2 border=min(gradeXY-gradeRect.xy,gradeRect.zw-gradeXY)/pixel;
 float outline=1.0-smoothstep(.45,1.55,min(border.x,border.y));
 vec3 tint=mix(gradeBase,gradeGrid,max(gridCoverage.x,gridCoverage.y));
 tint=mix(tint,gradeEdge,outline);
 tint*=1.0-gradeShadow*(1.0-getShadowMask());
 gl_FragColor=vec4(tint,1.0);`);
 };
 const ground=new T.Mesh(new T.PlaneGeometry(1,1),groundMaterial);
 ground.receiveShadow=true;
 ground.renderOrder=-10;
 scene.add(ground);
 let nearGrade=false,hasGround=false;

 function fit(bounds,cast){
  hasGround=!bounds.isEmpty();
  sun.castShadow=cast&&hasGround;
  if(!hasGround){ground.visible=false;return;}
  // Project the active model bounds into the light's frame. Also fit the
  // depth extent to the farthest shadow on the project's common grade.
  const center=bounds.getCenter(new T.Vector3()),span=bounds.getSize(new T.Vector3());
  const extent=Math.max(.01,span.length()),pad=extent*.035;
  const grade=datum;
  const {x0,x1,y0,y1,step}=modelGroundFootprint(project,bounds.min.toArray(),bounds.max.toArray());
  ground.position.set((x0+x1)/2,(y0+y1)/2,grade);
  ground.scale.set(x1-x0,y1-y0,1);
  gradeUniforms.gradeRect.value.set(x0,y0,x1,y1);gradeUniforms.gradeStep.value=step;
  // An upper-storey sample casts on its own members. A remote shadow many
  // floors beneath the cut would read as a separate fragment of geometry.
  nearGrade=bounds.min.z-datum<=Math.max(span.x,span.y,span.z)*.06;
  if(!sun.castShadow)return;
  const xSize=Math.abs(right.x)*span.x+Math.abs(right.y)*span.y;
  const ySize=Math.abs(up.x)*span.x+Math.abs(up.y)*span.y+Math.abs(up.z)*span.z;
  const depthSize=Math.abs(direction.x)*span.x+Math.abs(direction.y)*span.y+direction.z*span.z;
  const distance=extent+pad,cam=sun.shadow.camera;
  cam.left=-(xSize/2+pad);cam.right=-cam.left;
  cam.bottom=-(ySize/2+pad);cam.top=-cam.bottom;
  cam.near=Math.max(.001,distance-depthSize/2-pad);
  const floorTravel=Math.max(0,(bounds.max.z-grade)/direction.z);
  cam.far=distance+depthSize/2+floorTravel+pad;
  cam.updateProjectionMatrix();
  const texel=Math.max(cam.right-cam.left,cam.top-cam.bottom)/size;
  sun.shadow.normalBias=texel*.28;
  sun.shadow.bias=-texel*.19/(cam.far-cam.near);
  sun.target.position.copy(center);
  sun.position.copy(center).addScaledVector(direction,distance);
  renderer.shadowMap.needsUpdate=true;
 }
 function prepareView(camera,mode,ink){
  ground.visible=hasGround&&(camera.isPerspectiveCamera===true||mode==='Top');
  const receivesShadow=sun.castShadow&&nearGrade&&camera.isPerspectiveCamera===true&&camera.position.z>datum;
  gradeUniforms.gradeShadow.value=receivesShadow ? .49 : 0;
  const colors=ink?drawingPalette:palette;
  gradeUniforms.gradeBase.value=colors.base;gradeUniforms.gradeGrid.value=colors.grid;gradeUniforms.gradeEdge.value=colors.edge;
 }
 function dispose(){ground.geometry.dispose();ground.material.dispose();sun.shadow.dispose();}
 return {fit,prepareView,dispose};
}
function create(holder,project,change){
 const geo=G.build(project,{structureOnly:true}),callouts=G.structuralCallouts(project);let canvas=document.createElement('canvas');holder.replaceChildren(canvas);
 let renderer,ctx;try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:false});renderer.setPixelRatio(Math.min(1.7,devicePixelRatio||1));renderer.setClearColor(0xe0e1da);renderer.setScissorTest(true);}catch(e){canvas.remove();canvas=document.createElement('canvas');holder.append(canvas);ctx=canvas.getContext('2d');}
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Interactive structural model. Drag to orbit, click a member to select it, Shift-drag to pan, and scroll to zoom. On touch, drag with one finger or pinch with two.');
 canvas.style.touchAction='none';
 canvas.style.cursor='grab';
 const overlay=document.createElement('div');overlay.className='atlasOver';holder.append(overlay);
 const modes=['Top','Perspective','Front','Right'];let axes={},four=false,single='Perspective',chapter=1,zoomScale='building',step=4,reveal=100,showLabels=true,showPlates=true,explode=0,selected=null,frame=0,stopped=false,dirty=true;
 const groundReference=G.groundDatum(project,geo);
 let scene=new T.Scene(),meshes=new T.Group(),pickMeshes=[],objStyles=new Map(),lastRects=[];
 scene.add(meshes);
 const lighting=renderer?createModelLighting(renderer,scene,groundReference.z,project):null;
 let seq=null,pathState=null,lateralState=null,cut=null,inkOnly=false,drawParts=geo.parts;
 const geometrySpan=G.sub(geo.max,geo.min),modelFeet=G.feetPerModelUnit(project);
 let loadTrace,pathContext=null;
 const stageContexts=new Map();
 let transparency={slab:false,beam:false,wall:false},hasTransparency=false;
 const contextColors={primary:'#526973',secondary:'#788c91',brace:'#657d80',support:'#506965',core:'#84938a',joint:'#677575',plate:'#b6bfb9'};
 function getLoadTrace(){
  if(loadTrace===undefined)loadTrace=project.hierarchy?.path&&window.AtlasLoadPath?window.AtlasLoadPath.trace(geo,project):null;
  return loadTrace;
 }
 function rankContext(){
  const stage=seq??0;
  if(!stageContexts.has(stage))stageContexts.set(stage,window.AtlasLoadPath.context(geo,project,getLoadTrace(),stage));
  return stageContexts.get(stage);
 }
 function setPathParts(){
  pathContext=pathState?rankContext():null;
  drawParts=pathContext?pathContext.parts:cut?geo.parts.map(p=>window.AtlasDrawingSection.clipPart(p,cut)).filter(Boolean):geo.parts;
 }
 let focus={target:geo.center,r:geo.radius};const ptr=new Map();let gesture=null,active='Perspective',lastKey='';
 function target(which){
  const entry=which==='building'?null:project.focus?.[which];if(entry&&entry.length>=4)return {target:entry.slice(0,3),r:Math.max(.25,Number(entry[3]))};return {target:geo.center,r:geo.radius};
 }
 let fitGradeInPerspective=false;
 function fit(){for(const mode of [...modes,'Back','Left']){axes[mode]={tar:v(focus.target),scale:1,yaw:project.sequence.stages[seq]?.yaw ?? project.initialYaw ?? .84,pitch:.47};}fitGradeInPerspective=seq!==null&&zoomScale==='building'&&!cut;schedule();}
 function sequenceFocus(index,source=geo.parts){
  const parts=source.filter(o=>G.visibleInStage(project,o,index));
  if(!parts.length)return target('building');
  const min=[0,1,2].map(k=>parts.reduce((n,p)=>Math.min(n,p.lo[k]),Infinity)),max=[0,1,2].map(k=>parts.reduce((n,p)=>Math.max(n,p.hi[k]),-Infinity));
  return {target:G.scale(G.add(min,max),.5),r:Math.max(.5,G.length(G.sub(max,min))*.5),dimensions:G.sub(max,min)};
 }
 function style(o){
  const r=o.role;
  const gravity=hasTransparency&&seq!==null&&project.hierarchy?.path?rankContext().rankByPart.get(geo.parts[o.id]):undefined;
  const group=hasTransparency?G.transparencyGroup(o,gravity):null;
  const alpha=G.displayOpacity(o,group,transparency,false);
  const roleColor=o.diagramRole?G.partColor(o):null;
  let color=G.partColor(o);
  if(pathState){
   const family=pathContext.rankByPart.get(o);
   const active=family&&family!=='L'&&(pathState.review||family===pathState.rank);
   return {color:active?G.memberTone(o,G.diagramPalette.active):roleColor||contextColors[r]||'#778985',
    alpha:active?G.displayOpacity(o,group,transparency,true):alpha,z:0,pathRank:family};
  }
  if(lateralState){
   if(r==='grid'||r==='program'||(seq!==null&&!G.visibleInStage(project,o,seq)))return null;
   const active=lateralState.matches(o);
   color=active?G.diagramPalette.focusLateral:roleColor||contextColors[r]||'#778985';
   return {color:selected===o.id&&!o.diagramRole?'#ec961a':color,alpha:active?G.displayOpacity(o,group,transparency,true):alpha,z:0};
  }
  if(!showPlates&&r==='plate')return null;
  if(seq!==null){
   if(!G.visibleInStage(project,o,seq))return null;
   if(cut)color=window.AtlasDrawingSection.backgroundColor(color,o,cut,geometrySpan);
   return {color:selected===o.id?'#ffc94b':color,alpha,z:0};
  }
  if(zoomScale!=='building'&&closest(o,focus.target)>focus.r*1.28)return null;
  if(chapter===1 && r==='grid')return null;
  if(chapter===2){
   if(r==='grid')return null;
   const f=target('bay');
   color=closest(o,f.target)>f.r*.86?(contextColors[r]||'#909b94'):(r==='plate'?'#d5b79e':'#ae6846');
  }
  if(chapter===3){
   if(r==='joint')return null;
   if(r==='grid')color='#b87335';
   if(r==='support'||r==='core')color='#3c7266';
  }
  if(chapter===4){
   const axis=geo.max[0]-geo.min[0]>geo.max[1]-geo.min[1]?0:1;
   const ratio=(o.center[axis]-geo.min[axis])/Math.max(.01,geo.max[axis]-geo.min[axis]);
   if(ratio>reveal/100||r==='grid'||r==='joint')return null;
  }
  if(chapter===5){
   if(r==='grid'||o.stage>step)return null;
   if(o.stage===step)color='#b4774b';
  }
  if(roleColor)color=roleColor;
  if(selected===o.id)color='#ffc94b';
  const z=chapter===5?explode/100*(o.stage-1)*geo.radius*.21:0;
  return {color,alpha,z};
 }
 let transparentBatch=null;
 function clean(){
  for(const child of [...meshes.children]){
   child.geometry?.dispose();child.material?.dispose();meshes.remove(child);
  }
  pickMeshes=[];transparentBatch=null;
 }
 function buildMesh(pack,translucent,structural=true){
  if(!pack.ids.length)return;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pack.p,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(pack.c,translucent?4:3));
  geometry.computeVertexNormals();
  const material=new T.MeshLambertMaterial({
   vertexColors:true,side:T.DoubleSide,transparent:translucent,opacity:1,depthWrite:!translucent,
   depthTest:true,forceSinglePass:true,flatShading:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1
  });
  const mesh=new T.Mesh(geometry,material);
  // A ghosted floor or wall must let daylight reach the selected framing below it.
  mesh.castShadow=structural&&!translucent;mesh.receiveShadow=mesh.castShadow;
  mesh.userData.lookup=pack.ids;
  if(translucent){
   // Every transparent triangle shares one draw call, including different
   // families, surface finishes, and alpha values. Vertices stay in source
   // order so an indexed raycast can always recover the original member.
   const count=pack.ids.length, ArrayType=count*3>65535?Uint32Array:Uint16Array;
   const index=new T.BufferAttribute(new ArrayType(count*3),1);
   index.setUsage(T.DynamicDrawUsage);
   geometry.setIndex(index);
   const centers=new Float32Array(3*count);
   for(let i=0;i<count;i++)for(let k=0;k<3;k++){
    const n=i*9+k;
    centers[i*3+k]=(pack.p[n]+pack.p[n+3]+pack.p[n+6])/3;
   }
   transparentBatch={centers,index,ArrayType,views:new Map(),current:null};
  }
  meshes.add(mesh);pickMeshes.push(mesh);
 }
 function sortTransparent(mode,camera){
  const batch=transparentBatch;
  if(!batch)return;
  const m=camera.matrixWorldInverse.elements,x=m[2],y=m[6],z=m[10];
  const count=batch.centers.length/3;
  let view=batch.views.get(mode);
  if(!view){
   view={x:NaN,y:NaN,z:NaN,indices:new batch.ArrayType(count*3)};
   batch.views.set(mode,view);
  }
  const changed=!(Math.abs(view.x-x)<1e-9 && Math.abs(view.y-y)<1e-9 && Math.abs(view.z-z)<1e-9);
  if(changed){
   // Camera-space Z is more negative farther away. Translation adds the same
   // offset to every depth, so orbit/axis changes alone invalidate this order.
   const centers=batch.centers;
   const depths=new Float64Array(count),order=new Uint32Array(count);
   for(let i=0;i<count;i++){
    order[i]=i;
    depths[i]=centers[3*i]*x+centers[3*i+1]*y+centers[3*i+2]*z;
   }
   order.sort((a,b)=>depths[a]-depths[b]||a-b);
   for(let i=0;i<count;i++){
    const first=order[i]*3;
    view.indices[i*3]=first;view.indices[i*3+1]=first+1;view.indices[i*3+2]=first+2;
   }
   view.x=x;view.y=y;view.z=z;
  }
  if(changed||batch.current!==view){
   batch.index.array.set(view.indices);batch.index.needsUpdate=true;batch.current=view;
  }
 }
 function pickedId(hit){
  // Three returns the actual first vertex even when faceIndex is the
  // temporary position in the camera's sorted index buffer.
  return hit.object.userData.lookup[Math.floor(hit.face.a/3)];
 }
 function rebuild(){
  clean();objStyles=new Map(drawParts.map(o=>[o,style(o)]));
  if(renderer){
   const solid={p:[],c:[],ids:[]},translucent={p:[],c:[],ids:[]},grid={p:[],c:[],ids:[]},lines=[];
   const lightBounds=new T.Box3();
   const cutInk=new T.Color(window.AtlasDrawingSection.ink);
   for(const o of drawParts){
    const st=objStyles.get(o);if(!st)continue;
    if(o.role!=='grid'){
     lightBounds.expandByPoint(v([o.lo[0],o.lo[1],o.lo[2]+st.z]));
     lightBounds.expandByPoint(v([o.hi[0],o.hi[1],o.hi[2]+st.z]));
    }
    const memberColor=new T.Color(st.color);
    for(const segment of o.sectionEdges||[])for(const i of segment)lines.push(...o.pts[i]);
    for(let i=0;i<o.tris.length;i++){
     const cap=i>=o.capTriangle;
     if(inkOnly&&!cap)continue;
     const alpha=cap?1:st.alpha,pack=alpha<1?translucent:o.role==='grid'?grid:solid,co=cap?cutInk:memberColor;
     for(const j of o.tris[i]){
      const q=o.pts[j];
      pack.p.push(q[0],q[1],q[2]+st.z);
      pack.c.push(co.r,co.g,co.b);
      if(alpha<1)pack.c.push(alpha);
     }
     pack.ids.push(o.id);
    }
   }
   buildMesh(solid,false);buildMesh(grid,false,false);buildMesh(translucent,true);
   lighting.fit(lightBounds,!cut&&!inkOnly&&solid.ids.length>0);
   if(lines.length){
    const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(lines,3));
    const strokes=new T.LineSegments(bg,new T.LineBasicMaterial({color:cutInk}));
    strokes.renderOrder=4;meshes.add(strokes);
   }
  }
  dirty=false;
 }
 function rects(w,h){if(!four)return [{m:single,x:0,y:0,w,h}];const hw=Math.floor(w/2),hh=Math.floor(h/2);return modes.map((m,i)=>({m,x:i%2?hw:0,y:i>=2?hh:0,w:i%2?w-hw:hw,h:i>=2?h-hh:hh}));}
 function camera(rect){
  const a=axes[rect.m],aspect=rect.w/rect.h,rad=focus.r*1.12/Math.min(1,aspect),dist=rad*2.95/a.scale,all=geo.radius*10+dist+20;
  let c;if(rect.m==='Perspective'){c=new T.PerspectiveCamera(40,aspect,Math.max(.001,dist*.001),all);const u=new T.Vector3(Math.cos(a.pitch)*Math.cos(a.yaw),Math.cos(a.pitch)*Math.sin(a.yaw),Math.sin(a.pitch));c.position.copy(a.tar).addScaledVector(u,dist);c.up.set(0,0,1);}
  else{const dims=focus.dimensions;
   const projected=dims && (rect.m==='Top'?[dims[0],dims[1]]:['Front','Back'].includes(rect.m)?[dims[0],dims[2]]:[dims[1],dims[2]]);
   const turn=rect.m==='Top' && cut?.view==='Top' ? cut.turn||0 : 0;
   if(projected && Math.abs(turn)%2)projected.reverse();
   const span=(projected ? Math.max(projected[0]/aspect,projected[1],.5)*.56 : rad)/a.scale;c=new T.OrthographicCamera(-span*aspect,span*aspect,span,-span,.001,all*3);let eye=rect.m==='Top'?[0,0,1]:rect.m==='Front'?[0,-1,0]:rect.m==='Back'?[0,1,0]:rect.m==='Left'?[-1,0,0]:[1,0,0];c.position.copy(a.tar).addScaledVector(v(eye),all);c.up.set(...(rect.m==='Top'?[Math.sin(turn*Math.PI/2),Math.cos(turn*Math.PI/2),0]:[0,0,1]));}c.lookAt(a.tar);c.updateMatrixWorld();return c;
 }
 const projectPoint=(pt,c,r)=>{let q=v(pt).project(c);return [r.x+(q.x+1)*r.w/2,r.y+(1-q.y)*r.h/2,q.z];};
 const light=G.unit([-.68,.54,1.12]),cpuShades=new WeakMap();
 const shadowX=light[0]/light[2],shadowY=light[1]/light[2];
 let cpuShadow=null,cpuFootprint=null,shadowStyle=null;
 let cpuViews=new Map();
 function shadedTriangles(part){
  if(!cpuShades.has(part)){
   const tone=(x,y,z)=>Math.min(1.055,.72+.12*z+.26*Math.max(0,x*light[0]+y*light[1]+z*light[2])
    +.035*Math.max(0,x*.65-y*.5));
   const shades=new Float32Array(part.tris.length*2);
   part.tris.forEach(([a,b,c],i)=>{
    const n=G.unit(G.cross(G.sub(part.pts[b],part.pts[a]),G.sub(part.pts[c],part.pts[a])));
    // Select the viewer-facing side when a folded plate has reverse winding.
    shades[2*i]=tone(n[0],n[1],n[2]);shades[2*i+1]=tone(-n[0],-n[1],-n[2]);
   });
   cpuShades.set(part,shades);
  }
  return cpuShades.get(part);
 }
 function shadowForScope(){
  if(shadowStyle===objStyles)return cpuShadow;
  shadowStyle=objStyles;
  const casters=[],offsets=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(const part of drawParts){
   const st=objStyles.get(part);
   if(!st||part.role==='grid')continue;
   for(let k=0;k<3;k++){
    const dz=k===2?st.z:0;
    lo[k]=Math.min(lo[k],part.lo[k]+dz);hi[k]=Math.max(hi[k],part.hi[k]+dz);
   }
   if(st.alpha===1){casters.push(part);offsets.push(st.z);}
  }
  cpuFootprint=modelGroundFootprint(project,Number.isFinite(lo[0])?lo:geo.min,Number.isFinite(hi[0])?hi:geo.max);
  if(!casters.length||inkOnly||cut){cpuShadow=null;return null;}
  // An isolated upper storey has no grade in its study. A projection many
  // storeys below it would look like a second detached piece of the model.
  const nearGrade=lo[2]-groundReference.z<=.06*Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]);
  // Camera moves and load-path colours do not change the light-space geometry.
  if(cpuShadow&&casters.length===cpuShadow.casters.length&&
     casters.every((part,i)=>part===cpuShadow.casters[i]&&offsets[i]===cpuShadow.offsets[i])){
   cpuShadow.nearGrade=nearGrade;return cpuShadow;
  }
  let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
  for(let i=0;i<casters.length;i++){
   const {lo,hi}=casters[i],z=offsets[i];
   left=Math.min(left,lo[0]-shadowX*(lo[2]+z));
   right=Math.max(right,hi[0]-shadowX*(hi[2]+z));
   bottom=Math.min(bottom,lo[1]-shadowY*(hi[2]+z));
   top=Math.max(top,hi[1]-shadowY*(lo[2]+z));
  }
  // Project parallel to the sun onto XY. A texel stores the highest surface
  // on its light ray. The owner prevents a thin member shadowing its own face.
  const scale=(casters.length>500?812:548)/Math.max(right-left,top-bottom,.001);
  const width=Math.ceil((right-left)*scale)+8,height=Math.ceil((top-bottom)*scale)+8;
  left-=4/scale;bottom-=4/scale;
  const levels=new Float32Array(width*height),owners=new Int32Array(width*height);
  levels.fill(-Infinity);owners.fill(-1);
  for(let i=0;i<casters.length;i++){
   const part=casters[i],dz=offsets[i];
   const points=part.pts.map(([x,y,z])=>[(x-shadowX*(z+dz)-left)*scale,
    (y-shadowY*(z+dz)-bottom)*scale,z+dz]);
   for(const tri of part.tris){
    const a=points[tri[0]],b=points[tri[1]],c=points[tri[2]];
    const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],det=bx*cy-by*cx;
    if(Math.abs(det)<1e-8)continue;
    const x0=Math.ceil(Math.min(a[0],b[0],c[0])-.5),x1=Math.floor(Math.max(a[0],b[0],c[0])-.5);
    const y0=Math.ceil(Math.min(a[1],b[1],c[1])-.5),y1=Math.floor(Math.max(a[1],b[1],c[1])-.5);
    const ux=cy/det,uy=-cx/det,vx=-by/det,vy=bx/det;
    const bz=b[2]-a[2],cz=c[2]-a[2];
    for(let y=y0;y<=y1;y++){
     let u=(x0+.5-a[0])*ux+(y+.5-a[1])*uy,v=(x0+.5-a[0])*vx+(y+.5-a[1])*vy;
     for(let x=x0,k=y*width+x0;x<=x1;x++,k++,u+=ux,v+=vx){
      if(u<0||v<0||u+v>1)continue;
      const z=a[2]+u*bz+v*cz;
      if(z>levels[k]){levels[k]=z;owners[k]=part.id;}
     }
    }
   }
  }
  cpuShadow={casters,offsets,left,bottom,width,height,scale,levels,owners,nearGrade};
  return cpuShadow;
 }
 function shadeReceivers(raster,camera,map,ground){
  if(!map&&!ground)return;
  const {left,bottom,scale,levels,owners,width:sw,height:sh}=map||{};
  const {depth,hits,bytes,width,height}=raster;
  const inv=new T.Matrix4().multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse).elements;
  const datum=groundReference.z;
  const {x0,x1,y0,y1,step}=cpuFootprint;
  const dx=2/width,dy=2/height,bias=.92/scale;
  const groundCasts=map?.nearGrade&&camera.isPerspectiveCamera&&camera.position.z>datum;
  const base=inkOnly?[216,218,210]:[200,205,194];
  const line=inkOnly?[207,211,201]:[174,184,169];
  const edge=inkOnly?[191,197,186]:[130,145,128];
  // For a background pixel, solve the projective ray/ground intersection
  // analytically. The studio ground contributes colour only, never depth/IDs.
  const groundDen=inv[10]-datum*inv[11];
  if(Math.abs(groundDen)<1e-12)ground=false;
  const zx=(datum*inv[3]-inv[2])*dx/groundDen,zy=(datum*inv[7]-inv[6])*dy/groundDen;
  const du=[inv[0]*dx+inv[8]*zx,inv[1]*dx+inv[9]*zx,inv[3]*dx+inv[11]*zx];
  const dv=[inv[4]*dy+inv[8]*zy,inv[5]*dy+inv[9]*zy,inv[7]*dy+inv[11]*zy];
  for(let y=0;y<height;y++){
   const sy=1-(y+.5)*dy;
   const rowX=inv[4]*sy+inv[12],rowY=inv[5]*sy+inv[13];
   const rowZ=inv[6]*sy+inv[14],rowW=inv[7]*sy+inv[15];
   for(let x=0,k=y*width;x<width;x++,k++){
    const onModel=Number.isFinite(depth[k]);
    if((onModel&&!map)||(!onModel&&!ground))continue;
    const sx=(x+.5)*dx-1,z0=inv[2]*sx+rowZ,w0=inv[3]*sx+rowW;
    const clipZ=onModel?depth[k]:(datum*w0-z0)/groundDen;
    if(clipZ < -1||clipZ >= 1)continue;
    const w=1/(w0+inv[11]*clipZ);
    const wx=(inv[0]*sx+rowX+inv[8]*clipZ)*w,wy=(inv[1]*sx+rowY+inv[9]*clipZ)*w;
    if(!onModel){
     if(wx<x0||wx>x1||wy<y0||wy>y1)continue;
     // World distance subtended by one pixel on the datum. This antialiases
     // the grid consistently in a tilted perspective and an orthographic plan.
     const px=Math.max(1e-8,w*(Math.abs(du[0]-wx*du[2])+Math.abs(dv[0]-wx*dv[2])));
     const py=Math.max(1e-8,w*(Math.abs(du[1]-wy*du[2])+Math.abs(dv[1]-wy*dv[2])));
     const gx=Math.abs(wx-Math.round(wx/step)*step)/px,gy=Math.abs(wy-Math.round(wy/step)*step)/py;
     const lineX=Math.max(0,.95-gx)*clamp(step/px/3-1,0,1);
     const lineY=Math.max(0,.95-gy)*clamp(step/py/3-1,0,1);
     const rimDistance=Math.min((wx-x0)/px,(x1-wx)/px,(wy-y0)/py,(y1-wy)/py);
     const border=Math.max(0,1.2-rimDistance);
     const coverage=Math.min(1,border>0?border:Math.max(lineX,lineY));
     const stroke=border>0?edge:line;
     const p=4*k;
     bytes[p]=base[0]+(stroke[0]-base[0])*coverage;
     bytes[p+1]=base[1]+(stroke[1]-base[1])*coverage;
     bytes[p+2]=base[2]+(stroke[2]-base[2])*coverage;
     if(!groundCasts)continue;
    }
    const z=onModel?(z0+inv[10]*clipZ)*w:datum;
    const s=(wx-shadowX*z-left)*scale-.5,t=(wy-shadowY*z-bottom)*scale-.5;
    if(s<1||t<1||s>=sw-2||t>=sh-2)continue;
    const ix=Math.floor(s),iy=Math.floor(t),index=iy*sw+ix,fx=s-ix,fy=t-iy;
    const id=onModel?drawParts[hits[k]].id:-2,threshold=z+bias;
    const a=owners[index]!==id&&levels[index]>threshold?1:0;
    const b=owners[index+1]!==id&&levels[index+1]>threshold?1:0;
    const d=owners[index+sw]!==id&&levels[index+sw]>threshold?1:0;
    const e=owners[index+sw+1]!==id&&levels[index+sw+1]>threshold?1:0;
    const coverage=(a*(1-fx)+b*fx)*(1-fy)+(d*(1-fx)+e*fx)*fy;
    if(!coverage)continue;
    const separation=Math.max(levels[index],levels[index+1],levels[index+sw],levels[index+sw+1])-z;
    const contact=1/(1+.038*scale*separation);
    const factor=1-coverage*(onModel?.14+.09*contact:.115+.12*contact);
    const p=4*k;
    bytes[p]*=factor;bytes[p+1]*=factor;bytes[p+2]*=factor;
   }
  }
 }
 function drawCPU(r,c,dpr){
  const left=Math.round(r.x*dpr),top=Math.round(r.y*dpr);
  const w=Math.round((r.x+r.w)*dpr)-left,h=Math.round((r.y+r.h)*dpr)-top;
  let raster=cpuViews.get(r.m);
  if(!raster||raster.width!==w||raster.height!==h){
   raster=new window.AtlasDepthRaster(w,h,0xe0e1da,true);
   cpuViews.set(r.m,raster);
  }else raster.clear(0xe0e1da);
  const m=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).elements;
  const project=([x,y,z,wc])=>[(1+x/wc)*w*.5,(1-y/wc)*h*.5,z/wc];
  const glass=[],ink=[];
  const inkColor=parseInt(window.AtlasDrawingSection.ink.slice(1),16);
  const side=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])>(w[0]-u[0])*(v[1]-u[1])?1:0;
  function drawTriangle(a,b,c,color,alpha,id){
   if(alpha===1)raster.triangle(a,b,c,color,alpha,id);
   else glass.push({a,b,c,color,alpha,id,depth:a[2]+b[2]+c[2]});
  }
  for(let id=0;id<drawParts.length;id++){
   const o=drawParts[id],st=objStyles.get(o);
   if(!st||(inkOnly&&o.capFace===undefined&&!o.sectionEdges?.length))continue;
   const clipPoints=o.pts.map(([x,y,z])=>{
    z+=st.z;
    return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],
            m[2]*x+m[6]*y+m[10]*z+m[14],m[3]*x+m[7]*y+m[11]*z+m[15]];
   });
   const screen=clipPoints.map(p=>p[2]+p[3]>=0?project(p):null);
   for(const [a,b] of o.sectionEdges||[])if(screen[a]&&screen[b])ink.push([screen[a],screen[b]]);
   if(!st.tones){
    const value=parseInt(st.color.slice(1),16),red=value>>>16,green=value>>8&255,blue=value&255;
    const channel=(n,s)=>Math.min(255,Math.round(n*s));
    st.tones=Uint32Array.from(shadedTriangles(o),s=>channel(red,s)<<16|channel(green,s)<<8|channel(blue,s));
   }
   for(let i=0;i<o.tris.length;i++){
    const cap=i>=o.capTriangle;
    if(inkOnly&&!cap)continue;
    const tri=o.tris[i],a=screen[tri[0]],b=screen[tri[1]],c=screen[tri[2]];
    const alpha=cap?1:st.alpha;
    if(a&&b&&c){drawTriangle(a,b,c,cap?inkColor:st.tones[2*i+side(a,b,c)],alpha,id);continue;}
    if(!a&&!b&&!c)continue;
    // Homogeneous clipping handles a close orbit into a storey.
    const clipped=[];
    for(let j=0;j<3;j++){
     const u=clipPoints[tri[j]],v=clipPoints[tri[(j+1)%3]],du=u[2]+u[3],dv=v[2]+v[3];
     if(du>=0)clipped.push(screen[tri[j]]);
     if((du<0)!==(dv<0))clipped.push(project(u.map((n,k)=>n+(v[k]-n)*du/(du-dv))));
    }
    for(let k=1;k<clipped.length-1;k++){
     const u=clipped[0],v=clipped[k],w=clipped[k+1];
     drawTriangle(u,v,w,cap?inkColor:st.tones[2*i+side(u,v,w)],alpha,id);
    }
   }
  }
  shadeReceivers(raster,c,shadowForScope(),r.m==='Perspective'||r.m==='Top');
  glass.sort((a,b)=>b.depth-a.depth);
  for(const f of glass)raster.triangle(f.a,f.b,f.c,f.color,f.alpha,f.id);
  for(const [a,b] of ink)raster.line(a,b,inkColor);
  ctx.putImageData(new ImageData(raster.bytes,w,h),left,top);
 }
 function visibleMemberPin(rect,camera,group,anchor,accept){
  if(!group.length)return null;
  // Prefer the chosen point. For a member behind a solid wall, try a visible
  // point on the same family; never mark the wall as though it were that member.
  const samples=anchor?[anchor]:[];
  for(const fraction of [0,.5,1,.25,.75]){
   const part=group[Math.round((group.length-1)*fraction)];
   if(part?.pts.length){
    samples.push(part.center,part.pts[0],part.pts[Math.floor(part.pts.length/2)]);
    for(const face of part.faces.slice(0,6))samples.push(G.scale(face.map(i=>part.pts[i]).reduce(G.add,[0,0,0]),1/face.length));
   }
  }
  const buffer=cpuViews.get(rect.m);
  const ray=renderer?new T.Raycaster():null;
  for(const point of samples){
   const p=projectPoint(point,camera,rect);
   const x=(p[0]-rect.x)/rect.w,y=(p[1]-rect.y)/rect.h;
   if(x<=0||y<=0||x>=1||y>=1||Math.abs(p[2])>1)continue;
   if(buffer){
    const i=Math.floor(y*buffer.height)*buffer.width+Math.floor(x*buffer.width);
    const hitPart=drawParts[buffer.hits[i]];
    if(hitPart&&accept(hitPart))return p;
   }else if(ray){
    ray.setFromCamera(new T.Vector2(2*x-1,1-2*y),camera);
    for(const hit of ray.intersectObjects(pickMeshes)){
     if(accept(geo.parts[pickedId(hit)]))return p;
     if(!hit.object.material.transparent)break;
    }
   }
  }
  return null;
 }
 function addTag(label,x,y,cls,action,title){
  let b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.style.left=x+'px';b.style.top=y+'px';if(title)b.title=title;overlay.append(b);if(action)b.onclick=action;return b;
 }
 // The datum stays at its project elevation when a model is cut or focused on one upper bay.
 let groundBounds,groundBoundsStyles;
 function shownBounds(){
  if(groundBoundsStyles===objStyles)return groundBounds;
  groundBoundsStyles=objStyles;
  const box=new T.Box3();
  for(const [part,st] of objStyles){
   if(!st||part.role==='grid')continue;
   box.expandByPoint(v([part.lo[0],part.lo[1],part.lo[2]+st.z]));
   box.expandByPoint(v([part.hi[0],part.hi[1],part.hi[2]+st.z]));
  }
  if(box.isEmpty())box.set(v(geo.min),v(geo.max));
  groundBounds=box;
  return box;
 }
 function frameGround(rect,redraw=true){
  const box=shownBounds().clone(),center=box.getCenter(new T.Vector3());
  box.expandByPoint(v([center.x,center.y,groundReference.z]));
  const c=camera(rect),a=axes[rect.m],size=box.getSize(new T.Vector3());
  box.getCenter(a.tar);
  if(c.isPerspectiveCamera)a.scale=clamp(focus.r/Math.max(.25,size.length()*.53),.01,1);
  else{
   const width=(rect.m==='Right'||rect.m==='Left')?size.y:size.x;
   const height=rect.m==='Top'?size.y:size.z;
   a.scale=clamp((c.top-c.bottom)*a.scale/(1.26*Math.max(width/(rect.w/rect.h),height,.5)),.01,1);
  }
  if(redraw)schedule();
 }
 function frameElevatedStudy(rect,c){
  if(!fitGradeInPerspective||!c.isPerspectiveCamera)return c;
  fitGradeInPerspective=false;
  const box=shownBounds(),center=box.getCenter(new T.Vector3());
  if(box.min.z<=groundReference.z)return c;
  const ground=projectPoint([center.x,center.y,groundReference.z],c,rect);
  if(Math.abs(ground[2])<1&&ground[1]>=rect.y+.10*rect.h&&ground[1]<=rect.y+.86*rect.h)return c;
  frameGround(rect,false);
  return camera(rect);
 }
 function showGround(rect,c){
  const box=shownBounds(),grade=groundReference.z,center=box.getCenter(new T.Vector3());
  const {x,y,w,h,m}=rect,elevation=m!=='Perspective'&&m!=='Top';
  const size=box.getSize(new T.Vector3()),foot=[center.x,center.y,grade];
  const projected=projectPoint(foot,c,rect),pad=8;
  const left=x+pad,right=x+w-pad,bottom=y+h-pad;
  const anchors=[projected];
  if(!elevation){
   const gap=Math.max(size.x,size.y,.1)*.07;
   for(const fx of [-1,1])for(const fy of [-1,1])
    anchors.push(projectPoint([center.x+fx*(size.x*.5+gap),center.y+fy*(size.y*.5+gap),grade],c,rect));
  }
  const inView=p=>p[2]>=-1&&p[2]<=1&&p[1]>y+24&&p[1]<bottom-4&&
    (elevation||(p[0]>=left+4&&p[0]<=right-4));
  // Put the label at a projected point in front of the model, near the lower right.
  const ideal=[x+.78*w,y+.8*h];
  const visible=anchors.filter(inView).sort((a,b)=>Math.hypot(a[0]-ideal[0],a[1]-ideal[1])-Math.hypot(b[0]-ideal[0],b[1]-ideal[1]));
  const pin=visible[0],offscreen=!pin;
  if(elevation&&pin){
   const line=document.createElement('span');
   line.className='atlasGroundLine';line.setAttribute('aria-hidden','true');
   line.style.left=left+'px';line.style.top=pin[1]+'px';line.style.width=(right-left)+'px';overlay.append(line);
  }
  const tag=document.createElement('span');
  tag.className='atlasGroundTag'+(offscreen?' is-offscreen':elevation?' is-elevation':' is-onplane');
  tag.setAttribute('data-view',m);tag.setAttribute('data-grade-z',String(grade));
  let label=(groundReference.approximate?'Ground ref.':'Ground')+' · 0 ft';
  const below=projected[1]>bottom,above=projected[1]<y+24;
  if(offscreen)label+=below?' ↓ below view':above?' ↑ above view':' · outside view';
  tag.textContent=label;
  const delta=box.min.z-grade;
  const elevated=delta>Math.max(.001,size.length()*.026);
  tag.title=groundReference.label+(groundReference.approximate?' · approximate local ground reference.':' · local project datum.');
  if(elevated){
   const gap=document.createElement('small');
   const feet=modelFeet&&delta*modelFeet;
   const dimension=feet>=1?Math.round(feet)+' ft':feet>0?Math.round(feet*12)+' in':'';
   gap.textContent=dimension?'Shown structure ≈ '+dimension+' above ground':'Shown structure above ground';
   tag.append(gap);
  }
  // Keep the label within its pane, including in four-view and narrow layouts.
  const tagWidth=Math.min(right-left,(offscreen||elevated)?177:108);
  tag.style.maxWidth=tagWidth+'px';
  const tagLeft=offscreen?right-tagWidth:elevation?left:clamp(pin[0]-8,left,right-tagWidth);
  tag.style.left=tagLeft+'px';
  if(pin&&!elevation)tag.style.setProperty('--datum-pin',Math.round(pin[0]-tagLeft)+'px');
  tag.style.top=(offscreen?(above?y+50:bottom):pin[1])+'px';
  if(offscreen||elevated){
   const control=document.createElement('button');
   control.type='button';control.textContent='Frame ground';
   control.title='Fit the visible structure and ground datum in this view';
   control.onclick=()=>frameGround(rect);tag.append(control);
  }
  overlay.append(tag);
 }
 function showScale(rect,camera){
  const note=document.createElement('span');
  if(modelFeet===null){
   if(four && rect.m!=='Perspective')return;
   note.className='atlasScaleNote';note.textContent='Model not to scale';
  }else{
   if(!camera.isOrthographicCamera)return;
   const unitsPerPixel=(camera.right-camera.left)/(camera.zoom*rect.w);
   const bar=G.imperialScaleBar(unitsPerPixel,modelFeet,Math.min(110,rect.w*.28));
   if(!bar)return;
   note.className='atlasScaleBar';note.style.width=bar.pixels+'px';note.textContent=bar.label;
   note.setAttribute('aria-label',rect.m+' model scale, '+bar.label);
  }
  note.style.left=rect.x+10+'px';note.style.top=rect.y+rect.h-8+'px';
  overlay.append(note);
 }
 function draw(){frame=0;if(stopped)return;let w=holder.clientWidth,h=holder.clientHeight;if(w<10||h<10)return;if(dirty)rebuild();
  const dpr=renderer?renderer.getPixelRatio():Math.min(devicePixelRatio||1,1.5);
  if(renderer){
   if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w,h,false);
  }else{
   const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
   if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#e0e1da';ctx.fillRect(0,0,w,h);
  }
  overlay.replaceChildren();lastRects=rects(w,h);
  if(!renderer)for(const mode of cpuViews.keys())if(!lastRects.some(r=>r.m===mode))cpuViews.delete(mode);
  for(const r of lastRects){
   const c=frameElevatedStudy(r,camera(r));r.camera=c;
   if(renderer){renderer.setViewport(r.x,h-r.y-r.h,r.w,r.h);renderer.setScissor(r.x,h-r.y-r.h,r.w,r.h);lighting.prepareView(c,r.m,inkOnly);sortTransparent(r.m,c);renderer.render(scene,c);}else drawCPU(r,c,dpr);
   const title=addTag(r.m,r.x+9,r.y+9,'atlasViewLabel',null,'Double-click to maximize or restore the four views');title.ondblclick=()=>{single=r.m;four=!four;change('layout',four?'Four views':single);schedule();};title.onclick=()=>{active=r.m};title.onkeydown=e=>{if(e.key==='Enter'){single=r.m;four=!four;change('layout',four?'Four views':single);schedule();}};
   showGround(r,c);showScale(r,c);
   if((pathState?.anchor||lateralState) && (r.m==='Perspective'||!four)){
    const scope=rankContext();
    const wallMode=Boolean(lateralState);
    const group=wallMode?scope.walls:scope.groupsByRank.get(pathState.rank)||[];
    const p=visibleMemberPin(r,c,group,pathState?.anchor,member=>wallMode?member?.shearWall:scope.rankByPart.get(member)===pathState.rank);
    if(p&&p[0]>r.x+6 && p[0]<r.x+r.w-6 && p[1]>r.y+7 && p[1]<r.y+r.h-7 && Math.abs(p[2])<=1){
     const tag=document.createElement('span'),label=document.createElement('span');
     tag.className='atlasPathPin'+(p[0]>r.x+r.w-110?' pin-left':'');
     tag.style.left=p[0]+'px';tag.style.top=p[1]+'px';tag.style.setProperty('--pin',wallMode?G.diagramPalette.focusLateral:pathState.tagColor);
     tag.setAttribute('aria-hidden','true');label.textContent=wallMode?'Shear wall':pathState.tag;tag.append(label);overlay.append(tag);
    }
   }
   if(showLabels&&!pathState&&!lateralState&&seq===null&&(r.m==='Perspective'||!four)){const occupied=[];const annotated=callouts.map((a,i)=>({a,i})).sort((u,v)=>(v.a.chapter===chapter)-(u.a.chapter===chapter));for(const {a,i} of annotated){if(zoomScale!=='building'&&G.length(G.sub(a.at,focus.target))>focus.r*1.65)continue;
    const p=projectPoint(a.at,c,r);if(p[0]<r.x+16||p[0]>r.x+r.w-15||p[1]<r.y+38||p[1]>r.y+r.h-20||p[2]<-1||p[2]>1||occupied.some(k=>Math.hypot(k[0]-p[0],k[1]-p[1])<34))continue;
    occupied.push(p);const title=window.AtlasImperial?.text(a.title)??a.title;let b=addTag(String(i+1),p[0],p[1],'atlasPin'+(a.chapter===chapter?' on':''),()=>change('callout',i),title);b.setAttribute('aria-label','Callout '+(i+1)+': '+title);
   }}
  }holder.classList.toggle('quad',four);
 }
 function schedule(){if(!stopped&&!frame)frame=requestAnimationFrame(draw);}
 function local(e){const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];}
 function rectAt(p){return lastRects.find(r=>p[0]>=r.x&&p[0]<=r.x+r.w&&p[1]>=r.y&&p[1]<=r.y+r.h)||lastRects[0];}
 function pan(r,dx,dy){const a=axes[r.m],c=camera(r),s=c.isOrthographicCamera?(c.top-c.bottom)/r.h:2*focus.r*1.12/(Math.min(1,r.w/r.h)*r.h*a.scale);const u=new T.Vector3().setFromMatrixColumn(c.matrixWorld,0),v=new T.Vector3().setFromMatrixColumn(c.matrixWorld,1);a.tar.addScaledVector(u,-dx*s).addScaledVector(v,dy*s);}
 function zoom(r,k){axes[r.m].scale=clamp(axes[r.m].scale*k,.12,30);schedule();}
 function pick(pos,r){let id=null;if(renderer){let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((pos[0]-r.x)/r.w*2-1,1-(pos[1]-r.y)/r.h*2),camera(r));
 const hits=ray.intersectObjects(pickMeshes);
 const hit=hits[0];
 if(hit)id=pickedId(hit);
 }else{
 const raster=cpuViews.get(r.m);
 if(raster){
  const x=Math.floor((pos[0]-r.x)*raster.width/r.w),y=Math.floor((pos[1]-r.y)*raster.height/r.h);
  const part=drawParts[raster.hits[y*raster.width+x]];
  if(part)id=part.id;
 }
 }selected=id;dirty=true;schedule();change('part',id==null?null:geo.parts[id]);}
 function startPinch(r){
  const [a,b]=ptr.values();
  gesture={r,kind:'pinch',mid:G.scale(G.add(a,b),.5),dist:G.length(G.sub(a,b)),moved:true,canPick:false};
 }
 function down(e){
  if(e.button<0||e.button>2||ptr.size>=2)return;
  const p=local(e),r=rectAt(p);if(!r)return;
  e.preventDefault();canvas.focus({preventScroll:true});
  active=r.m;ptr.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);
  canvas.style.cursor='grabbing';
  if(ptr.size===2){startPinch(gesture?.r||r);return;}
  let kind='rotate';
  if(e.button===2&&e.ctrlKey)kind='zoom';
  else if(e.button===1||e.shiftKey||r.m!=='Perspective')kind='pan';
  gesture={r,p,from:p,moved:false,kind,canPick:e.button===0&&!e.shiftKey&&!e.ctrlKey};
 }
 function move(e){
  if(!gesture||!ptr.has(e.pointerId))return;
  const p=local(e),g=gesture;ptr.set(e.pointerId,p);
  if(g.kind==='pinch'){
   const [a,b]=ptr.values(),mid=G.scale(G.add(a,b),.5),dist=G.length(G.sub(a,b));
   pan(g.r,mid[0]-g.mid[0],mid[1]-g.mid[1]);zoom(g.r,dist/Math.max(1,g.dist));
   g.mid=mid;g.dist=dist;
   return;
  }
  if(!g.moved&&G.length(G.sub(p,g.from))<4)return;
  const dx=p[0]-g.p[0],dy=p[1]-g.p[1];g.p=p;g.moved=true;
  if(g.kind==='rotate'){
   const a=axes[g.r.m];a.yaw-=dx*.008;a.pitch=clamp(a.pitch+dy*.008,-1.42,1.48);
  }else if(g.kind==='pan'){pan(g.r,dx,dy);}
  else{zoom(g.r,Math.exp(-dy*.012));}
  schedule();
 }
 function up(e){
  if(!ptr.has(e.pointerId))return;
  const g=gesture;
  if(e.type==='pointerup'&&g&&g.kind!=='pinch'&&!g.moved&&G.length(G.sub(local(e),g.from))>=4)move(e);
  const tap=e.type==='pointerup'&&g?.canPick&&!g.moved;
  ptr.delete(e.pointerId);
  if(ptr.size){
   const [p]=ptr.values(),r=g.r;gesture={r,p,from:p,moved:true,canPick:false,kind:r.m==='Perspective'?'rotate':'pan'};
  }else{gesture=null;canvas.style.cursor='grab';}
  if(tap)pick(local(e),g.r);
 }
 function navigate(action){
  let rect=lastRects.find(r=>r.m===active)||lastRects[0];if(!rect)return;
  if(action==='zoom-in'||action==='zoom-out'){zoom(rect,action==='zoom-in'?1.25:.8);return;}
  if(action!=='orbit-left'&&action!=='orbit-right')return;
  if(rect.m!=='Perspective'){
   active='Perspective';
   if(!four){single='Perspective';change('layout',single);}
  }
  axes.Perspective.yaw+=action==='orbit-left'?-Math.PI/12:Math.PI/12;
  schedule();
 }
 function wheel(e){const r=rectAt(local(e));if(!r)return;e.preventDefault();active=r.m;zoom(r,Math.exp(-e.deltaY*(e.deltaMode===1?.045:.00165)));}
 function key(e){const r=lastRects.find(r=>r.m===active)||lastRects[0];if(!r)return;const a=axes[r.m],k=e.key;
 if(k==='z'||k==='Z'){lastKey='z';return;}if((k==='e'||k==='E')&&lastKey==='z'||k==='Home'){fit();lastKey='';}else if(k==='+'||k==='=')zoom(r,1.18);else if(k==='-')zoom(r,1/1.18);else if(k.startsWith('Arrow')){let dx=k==='ArrowLeft'?-15:k==='ArrowRight'?15:0,dy=k==='ArrowUp'?-15:k==='ArrowDown'?15:0;if(r.m==='Perspective'&&!e.shiftKey){a.yaw+=dx*.012;a.pitch=clamp(a.pitch-dy*.012,-1.42,1.48);}else pan(r,dx,dy);schedule();}else return;e.preventDefault();}
 const ev=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['wheel',wheel,{passive:false}],['contextmenu',e=>e.preventDefault()],['keydown',key]];ev.forEach(([n,f,o])=>canvas.addEventListener(n,f,o));const obs=new ResizeObserver(schedule);obs.observe(holder);fit();
 return {geo,get sequence(){return seq;},get loadTrace(){return getLoadTrace();},get rankContext(){return rankContext();},update(opts){
  if(opts.transparency){transparency={...transparency,...opts.transparency};hasTransparency=Object.values(transparency).some(Boolean);}
  // Revealing a name, changing a pin or answering a question only updates the
  // annotation. Keep the existing model buffers and camera for these actions.
  const nextPath=opts.pathState;
  if(nextPath && pathState?.trace===nextPath.trace && pathState.review===nextPath.review &&
    pathState.rank===nextPath.rank && Object.keys(opts).length===1){
   pathState=nextPath;schedule();return;
  }
  if(Object.hasOwn(opts,'inkOnly'))inkOnly=opts.inkOnly;
  if(Object.hasOwn(opts,'cut') && cut!==opts.cut){
   cut=opts.cut;drawParts=cut?geo.parts.map(part=>window.AtlasDrawingSection.clipPart(part,cut)).filter(Boolean):geo.parts;
   if(seq!==null){
    focus=sequenceFocus(seq,drawParts);
    if(cut?.window){
      const lo=cut.window.slice(0,3),hi=cut.window.slice(3),dimensions=G.sub(hi,lo);
      focus={target:G.scale(G.add(lo,hi),.5),r:G.length(dimensions)*.5,dimensions};
    }
    fit();
   }
  }
  if(Object.hasOwn(opts,'lateralState'))lateralState=opts.lateralState;
  const prevSeq=seq;
  if(Object.hasOwn(opts,'seq') && (seq!==opts.seq||zoomScale!=='building')){
   seq=opts.seq;zoomScale='building';focus=seq===null?target('building'):sequenceFocus(seq);fit();
  }
  const hadPath=Boolean(pathState);
  if(Object.hasOwn(opts,'pathState'))pathState=opts.pathState;
  if(pathState || hadPath || (prevSeq!==seq&&pathContext))setPathParts();
  if(opts.chapter!==undefined)chapter=opts.chapter;if(opts.scale){zoomScale=opts.scale;focus=target(opts.scale);fit();}if(opts.at){focus={target:opts.at,r:opts.r||target('joint').r,dimensions:opts.dimensions};zoomScale='detail';fit();}if(opts.view){if(opts.view==='Four views')four=true;else{four=false;single=opts.view;active=single;}}if(opts.labels!==undefined)showLabels=opts.labels;if(opts.plates!==undefined)showPlates=opts.plates;if(opts.stage!==undefined)step=opts.stage;if(opts.reveal!==undefined)reveal=opts.reveal;if(opts.explode!==undefined)explode=opts.explode;if(opts.clear)selected=null;dirty=true;schedule();},fit,navigate,destroy(){stopped=true;obs.disconnect();cancelAnimationFrame(frame);ev.forEach(([n,f,o])=>canvas.removeEventListener(n,f,o));clean();lighting?.dispose();cpuViews.clear();renderer?.dispose();renderer?.forceContextLoss();holder.replaceChildren();}};
}
window.createAtlasView=create;
})();
