// Lightweight top finish, clipped offline to existing indoor slab footprints.
import * as T from './lib/three.module.min.js';
export function createFloorFinishes(data,material){
 const label=data.finish?'Floor finish':'Wood flooring';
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
  const mesh=new T.Mesh(geometry,material);mesh.name=`${data.finish?label:"Oak floor"} · ${level.elevation.toFixed(2)} m`;
  mesh.userData={layer:group.userData.layer,floorFinish:true,walkSurface:true,walkable:true,modelRole:'floorFinish',noShadowCast:true,projectSurface:true};
  group.add(mesh);
 }
 return group;
}
let textureRequest;
function oakTexture(){
 return textureRequest??=new T.TextureLoader().loadAsync(new URL('./models/floors/oak-floor.webp',import.meta.url).href).then(texture=>{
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
 const surface=data.finish;
 const map=surface?null:await oakTexture();
 if(map)map.anisotropy=Math.min(8,maxAnisotropy);
 const material=new T.MeshStandardMaterial({name:surface?.name||'Natural matte oak flooring',map,
  color:surface?parseInt(surface.color,16):0xffffff,roughness:surface?.roughness??.72,metalness:0,side:T.FrontSide});
 material.userData.proposalFinish=surface?'concrete':'wood';
 const finish=createFloorFinishes(data,material);
 // Sidecars use the same registered world coordinates as the source project.
 root.updateWorldMatrix(true,true);finish.applyMatrix4(root.matrixWorld.clone().invert());root.add(finish);
}
