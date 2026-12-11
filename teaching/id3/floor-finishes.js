// Lightweight top finish, clipped offline to existing indoor slab footprints.
import * as T from './lib/three.module.min.js';
import {addStudentInteriors} from './student-interiors.js?v=90e2f85012';
export {updateAccentLightPool} from './student-interiors.js?v=90e2f85012';

export function createFloorFinishes(data,material){
 const label='Wood flooring';
 const group=new T.Group();group.name='Interior '+label.toLowerCase();
 group.userData={layer:'Interior / '+label,floorFinish:true};
 // A project can register its planks to the building grid in the shared city model.
 const {origin:[ox,oz],u:[ux,uz],v:[vx,vz]}=data.uvFrame??{origin:[0,0],u:[1,0],v:[0,1]};
 for(const level of data.levels){
  const positions=new Float32Array(level.positions.flat()),uv=new Float32Array(positions.length/3*2);
  for(let i=0,j=0;i<positions.length;i+=3,j+=2){
   const x=positions[i]-ox,z=positions[i+2]-oz;
   uv[j]=(x*ux+z*uz)/2.88;uv[j+1]=(x*vx+z*vz)/2.88;
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2));geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,material);mesh.name=`Oak floor · ${level.elevation.toFixed(2)} m`;
  mesh.userData={layer:group.userData.layer,floorFinish:true,walkSurface:true,walkable:true,modelRole:'floorFinish',noShadowCast:true,projectSurface:true};
  group.add(mesh);
 }
 return group;
}
// The stepped auditorium slabs are each smaller than the general floor-mask
// area threshold. Take their actual cap triangles (including the side-aisle
// half treads), leaving the void between the two side aisles open.
export function auditoriumFinishes(root) {
 const levels=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 root.updateWorldMatrix(true,true);
 root.traverse(mesh=>{
  const layer=mesh.userData.layer;
  if(!mesh.isMesh||!['Structure / Timber / Floor slabs','Circulation::Auditorium stair::Treads'].includes(layer))return;
  const g=mesh.geometry,position=g.attributes.position,id=g.index;
  const get=(v,i)=>v.fromBufferAttribute(position,id?id.getX(i):i).applyMatrix4(mesh.matrixWorld);
  for(let i=0,count=id?.count??position.count;i<count;i+=3){
   get(a,i);get(b,i+1);get(c,i+2);
   if(a.y<2.5||a.y>6.51||Math.max(a.y,b.y,c.y)-Math.min(a.y,b.y,c.y)>.003)continue;
   if([a,b,c].some(v=>v.x < -55.8||v.x > -43.0||v.z < 31.8||v.z > 37.6))continue;
   const upArea=(b.z-a.z)*(c.x-a.x)-(b.x-a.x)*(c.z-a.z);
   if(upArea<=1e-8||layer==='Structure / Timber / Floor slabs'&&upArea<2)continue;
   const elevation=Math.round(a.y*100)/100;
   if(!levels.has(elevation))levels.set(elevation,{elevation:elevation+.006,positions:[]});
   for(const v of [a,b,c])levels.get(elevation).positions.push([v.x,v.y+.006,v.z]);
  }
 });
 return [...levels.values()];
}
let textureRequest;
function oakTexture(){
 return textureRequest??=new T.TextureLoader().loadAsync(new URL('https://lh3.googleusercontent.com/d/1eU8kbVOhquH8FwostM3wa9s6_vOnM-kw=s0',import.meta.url).href).then(texture=>{
  texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;texture.userData.viewerShared=true;return texture;
 }).catch(error=>{textureRequest=null;throw error;});
}
export async function addFloorFinishes(root,model,maxAnisotropy=1){
 if(!model.floorFinish)return;
 const response=await fetch(model.floorFinish);if(!response.ok)throw Error('Interior floor finish could not load');
 let bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes[0]===31&&bytes[1]===139)bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const data=JSON.parse(new TextDecoder().decode(bytes));
 const version=new URL(model.url,document.baseURI).searchParams.get('v');
 if(!version||!data.sourceSHA256.startsWith(version))throw Error('Interior floor finish does not match this model');
 addStudentInteriors(root,model.key);
 const map=await oakTexture().catch(()=>null);
 if(map)map.anisotropy=Math.min(8,maxAnisotropy);
 const tint=typeof data.tint==='string'&&/^#[0-9a-f]{6}$/i.test(data.tint)?data.tint:null;
 const material=new T.MeshStandardMaterial({name:'Natural matte oak flooring',map,
  color:map?(tint??0xffffff):0xc6a47a,roughness:.72,metalness:0,side:T.FrontSide});
 material.userData.proposalFinish='wood';
 if(model.key==='bryce-butler')data.levels.push(...auditoriumFinishes(root));
 const finish=createFloorFinishes(data,material);
 // Sidecars use the same registered world coordinates as the source project.
 root.updateWorldMatrix(true,true);finish.applyMatrix4(root.matrixWorld.clone().invert());root.add(finish);
}
