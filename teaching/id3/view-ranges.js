// Rhino layers can span whole blocks yet arrive as a single WebGL draw.
// Trim only complete primitive runs wholly outside the eye camera. The
// original index buffer remains available to shadow, drawing and walk queries.
import {BufferAttribute,BufferGeometry,DynamicDrawUsage,Box3,Frustum,Matrix4,StaticDrawUsage,Vector3} from './lib/three.module.min.js';

const groups=new WeakMap();
const projection=new Matrix4(),frustum=new Frustum(),point=new Vector3();
const primitivesPerBlock=64;

function blockBounds(geometry,primitive){
 const position=geometry.attributes.position,index=geometry.index;
 const posVersion=(position.data||position).version,idxVersion=index?.version;
 let record=groups.get(geometry);
 if(record&&record.position===position&&record.index===index&&record.posVersion===posVersion&&record.idxVersion===idxVersion&&record.primitive===primitive)return record;
 const blockSize=primitive*primitivesPerBlock,count=index?.count??position.count,boxes=[];
 for(let first=0;first<count;first+=blockSize){
  const box=new Box3();
  for(let i=first,end=Math.min(count,first+blockSize);i<end;i++){
   box.expandByPoint(point.fromBufferAttribute(position,index?index.getX(i):i));
  }
  boxes.push(box.expandByScalar(.0001));
 }
 // Skip whole off-screen runs before refining the two boundaries.
 const runs=[];
 for(let i=0;i<boxes.length;i+=16){
  const bounds=new Box3();
  for(let j=i;j<Math.min(i+16,boxes.length);j++)bounds.union(boxes[j]);
  runs.push(bounds);
 }
 record={position,index,posVersion,idxVersion,primitive,blockSize,count,boxes,runs};groups.set(geometry,record);
 return record;
}

export function limitViewRange(object){
 const primitive=object.isMesh?3:object.isLineSegments?2:0,g=object.geometry,position=g?.attributes.position;
 if(!primitive||!position||object.isInstancedMesh||object.isBatchedMesh||object.isSkinnedMesh||g.morphAttributes.position?.length||
    (position.data||position).usage!==StaticDrawUsage||(g.index&&g.index.usage!==StaticDrawUsage)||
    (g.index?.count??position.count)<primitive*primitivesPerBlock*3)return;
 blockBounds(g,primitive);
 const before=object.onBeforeRender,after=object.onAfterRender;
 let savedStart,savedCount,limited=false;
 object.onBeforeRender=function(renderer,scene,camera,geometry,material,group){
  before.call(this,renderer,scene,camera,geometry,material,group);
  if(geometry!==g)return;
  if(material.displacementMap||material.wireframe||material.isShaderMaterial||material.isRawShaderMaterial)return;
  const {blockSize,count,boxes,runs}=blockBounds(geometry,primitive);
  const original=geometry.drawRange;
  const start=Math.max(original.start,group?.start??0);
  const end=Math.min(original.start+original.count,group?group.start+group.count:Infinity,count);
  if(start%primitive||end-start<blockSize*2)return;
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld);
  // Leave a conservative margin around screen edges, including line coverage.
  projection.elements[0]*=.995;projection.elements[4]*=.995;projection.elements[8]*=.995;projection.elements[12]*=.995;
  projection.elements[1]*=.995;projection.elements[5]*=.995;projection.elements[9]*=.995;projection.elements[13]*=.995;
  frustum.setFromProjectionMatrix(projection);
  let left=Math.floor(start/blockSize),right=Math.ceil(end/blockSize)-1;
  while(left+15<=right&&!frustum.intersectsBox(runs[left>>4]))left=((left>>4)+1)*16;
  while(right-15>=left&&!frustum.intersectsBox(runs[right>>4]))right=(right>>4)*16-1;
  while(left<=right&&!frustum.intersectsBox(boxes[left]))left++;
  while(right>=left&&!frustum.intersectsBox(boxes[right]))right--;
  const first=Math.max(start,left*blockSize),last=Math.min(end,(right+1)*blockSize);
  if(first===start&&last===end)return;
  savedStart=original.start;savedCount=original.count;limited=true;
  geometry.setDrawRange(first,Math.max(0,last-first));
 };
 object.onAfterRender=function(renderer,scene,camera,geometry,material,group){
  if(limited){geometry.setDrawRange(savedStart,savedCount);limited=false;}
  after.call(this,renderer,scene,camera,geometry,material,group);
 };
}

// Avoid blocking the page on stale GPU work when WebGL is backed by a CPU.
export function softwarePacer(renderer){
 if(!renderer.isWebGLRenderer)return null;
 const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info');
 const name=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';
 if(!/SwiftShader|Basic Render Driver|llvmpipe|Software Rasterizer|Direct3D.*WARP/i.test(name))return null;
 let sync=null;
 return {
  ready(){
   if(!sync)return true;
   if(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED)return false;
   gl.deleteSync(sync);sync=null;return true;
  },
  submit(){
   if(!gl.isContextLost())sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  }
 };
}

// The original range limiter only clips the two ends. For large, fixed city
// layers, skip interior gaps too. Keep source order and every intersecting
// block. Shadow refreshes, picking and sections always use the source buffers.
const scratchViews=new WeakMap();
const swapped=[];
export function drawDistrictView(city,camera,draw){
 if(!city?.visible)return draw();
 camera.updateMatrixWorld();
 try{
  city.traverseVisible(o=>{
   const g=o.geometry, record=g&&groups.get(g);
   if(!record||record.boxes.length<32||g.groups.length||o.isInstancedMesh||o.isSkinnedMesh||
      o.isBatchedMesh||g.drawRange.start||g.drawRange.count<record.count||Array.isArray(o.material)||
      o.material.displacementMap||o.material.wireframe||o.material.isShaderMaterial||
      o.material.isRawShaderMaterial)return;
   const {count,boxes,runs,blockSize,index,position}=record;
   if(g.index!==index||g.attributes.position!==position||index?.version!==record.idxVersion||
      (position.data||position).version!==record.posVersion)return;
   projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld);
   for(let k=0;k<16;k+=4){projection.elements[k]*=.995;projection.elements[k+1]*=.995;}
   frustum.setFromProjectionMatrix(projection);
   let state=scratchViews.get(o);
   if(!state||state.source!==g){
    const view=new BufferGeometry();
    for(const [name,attr] of Object.entries(g.attributes))view.setAttribute(name,attr);
    if(!g.boundingSphere)g.computeBoundingSphere();
    view.boundingSphere=g.boundingSphere;
    const order=new BufferAttribute(new Uint32Array(count),1).setUsage(DynamicDrawUsage);
    view.setIndex(order);
    state={source:g,view,order,flags:new Uint8Array(boxes.length)};
    scratchViews.set(o,state);
    g.addEventListener('dispose',()=>view.dispose());
   }
   const {view,order,flags}=state;
   let changed=false,kept=0;
   for(let j=0;j<runs.length;j++){
    const visible=frustum.intersectsBox(runs[j]);
    for(let i=j*16;i<Math.min(boxes.length,j*16+16);i++){
     const hit=visible&&frustum.intersectsBox(boxes[i])?1:0;
     if(hit!==flags[i]){flags[i]=hit;changed=true;}
     kept+=hit;
    }
   }
   if(changed)state.dirty=true;
   if(kept>boxes.length*.85)return;
   if(state.dirty||!kept){
    let n=0;
    for(let i=0;i<flags.length;i++)if(flags[i]){
     const end=Math.min(count,(i+1)*blockSize);
     for(let k=i*blockSize;k<end;k++)order.array[n++]=index?index.array[k]:k;
    }
    view.setDrawRange(0,n);
    if(n){order.clearUpdateRanges();order.addUpdateRange(0,n);order.needsUpdate=true;}
    state.dirty=false;
   }
   swapped.push(o);o.geometry=view;
  });
  return draw();
 }finally{
  for(const o of swapped)o.geometry=scratchViews.get(o).source;
  swapped.length=0;
 }
}
