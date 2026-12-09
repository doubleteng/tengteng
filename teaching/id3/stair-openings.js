// Stairwell coordinates are registered to the exhibited GLBs, in metres.
// Caleigh's floor finish is an independent sheet over the structural opening.
// Hannah's exterior turf overlaps the lower enclosed service landing.
import {BoxGeometry,BufferGeometry,Float32BufferAttribute,Mesh,Vector3} from './lib/three.module.min.js';

const angle=35*Math.PI/180;
const c=Math.cos(angle),s=Math.sin(angle);
const caleigh=[
 {floor:1.04,box:[-6.86,31.40,-4.07,35.23]},
 {floor:4.915,box:[-6.86,31.40,-4.07,35.23]},
 {floor:4.915,box:[-6.85,60.15,-4.07,63.98]}
];
const hannah=[{floor:2.438,box:[-33.30,28.06,-25.22,32.48]}];

// A glulam runs through one of Madison's spiral stairs. Its local return
// follows the opening and bears on the existing west transverse girder.
const spiralOpening={floor:5.37,tolerance:.21,box:[-69.73,39.55,-66.50,40.71]};
const spiralBeam={floor:5.17,tolerance:.38,span:[39.615,39.965],box:[-69.74,39.62,-66.50,39.97]};

function frameSpiral(root,material){
 const inverse=root.matrixWorld.clone().invert();
 const beams=[[-69.70,-66.35,40.71,41.01],[-66.50,-66.19,39.63,40.71]];
 for(const [x0,x1,z0,z1] of beams){
  const beam=new Mesh(new BoxGeometry(x1-x0,.736,z1-z0),material);
  beam.position.set((x0+x1)/2,5.1722,(z0+z1)/2);
  beam.updateMatrix();beam.applyMatrix4(inverse);
  beam.name='Spiral stair opening header';beam.userData={layer:'Structure / Beams and Rafters',walkable:false,openedStairwell:true};
  beam.castShadow=true;beam.receiveShadow=true;root.add(beam);
 }
}

function split(poly,axis,edge,sign){
 const inside=[],outside=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];
  const da=sign*(a[axis]-edge),db=sign*(b[axis]-edge);
  if(da>=0)inside.push(a);
  if(da<=0)outside.push(a);
  if(da*db<0){
   const t=da/(da-db),v=a.map((val,j)=>val+t*(b[j]-val));
   inside.push(v);outside.push(v);
  }
 }
 return [inside,outside];
}

function cutSheet(mesh,holes,rotated){
 const src=mesh.geometry,attrs=Object.entries(src.attributes),pos=src.attributes.position;
 const vertex=new Vector3(),vertices=[];
 for(let i=0;i<pos.count;i++){
  vertex.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
  const {x,y,z}=vertex,point=rotated?[x*c+z*s,-x*s+z*c,y]:[x,z,y];
  for(const [,attr] of attrs)for(let j=0;j<attr.itemSize;j++)point.push(attr.getComponent(i,j));
  vertices.push(point);
 }
 const index=src.index,triangles=[];let changed=false;
 for(let i=0;i<(index?.count??pos.count);i+=3){
  let polys=[[0,1,2].map(j=>vertices[index?index.getX(i+j):i+j])];
  for(const {floor,tolerance=.045,span,box:[x0,z0,x1,z1]} of holes){
   const result=[];
   for(let poly of polys){
    // The cut applies only to the sheet crossing the stair, not to deeper
    // ground, alternate landings or the storeys directly above and below.
    if(poly.some(v=>Math.abs(v[2]-floor)>tolerance||(span&&(v[1]<span[0]||v[1]>span[1])))||
       poly.every(v=>v[0]<=x0)||poly.every(v=>v[0]>=x1)||
       poly.every(v=>v[1]<=z0)||poly.every(v=>v[1]>=z1)){result.push(poly);continue;}
    const strips=[];
    for(const [axis,edge,sign] of [[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]]){
     const [inside,outside]=split(poly,axis,edge,sign);
     if(outside.length>=3)strips.push(outside);
     poly=inside;if(poly.length<3)break;
    }
    result.push(...strips);changed=true;
   }
   polys=result;
  }
  for(const poly of polys)for(let j=1;j<poly.length-1;j++)triangles.push(poly[0],poly[j],poly[j+1]);
 }
 if(!changed)return;
 const geometry=new BufferGeometry();let start=3;
 for(const [name,attr] of attrs){
  const values=new Float32Array(triangles.length*attr.itemSize);
  for(let i=0;i<triangles.length;i++)for(let j=0;j<attr.itemSize;j++)values[i*attr.itemSize+j]=triangles[i][start+j];
  geometry.setAttribute(name,new Float32BufferAttribute(values,attr.itemSize));
  start+=attr.itemSize;
 }
 geometry.computeBoundingBox();geometry.computeBoundingSphere();mesh.geometry=geometry;
}

export function openStairwells(root,key){
 if(!['caleigh-bovensiep','hannah-brown','madison-pounall'].includes(key))return;
 let headerMaterial;
 root.updateWorldMatrix(true,true);
 root.traverse(mesh=>{
  if(!mesh.isMesh||mesh.userData.openedStairwell)return;
  if(key==='caleigh-bovensiep'&&mesh.userData.floorFinish)cutSheet(mesh,caleigh,true);
  else if(key==='hannah-brown'&&(mesh.userData.stairwellGround||mesh.userData.layer==='Site / grass'))cutSheet(mesh,hannah,false);
  else if(key==='madison-pounall'&&mesh.userData.layer==='Structure / Beams and Rafters'){
   cutSheet(mesh,[spiralBeam],false);headerMaterial=mesh.material;
  }else if(key==='madison-pounall'&&(mesh.userData.layer==='Structure / Floors'||mesh.userData.floorFinish))cutSheet(mesh,[spiralOpening],false);
  else return;
  mesh.userData.openedStairwell=true;
 });
 if(headerMaterial&&!root.userData.spiralOpeningFramed){frameSpiral(root,headerMaterial);root.userData.spiralOpeningFramed=true;}
}
