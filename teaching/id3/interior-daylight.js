import {indexMesh} from './camera-clearance.js?v=8e7f14c4d0';

function covers({min,max},x,z){
 return x>=min.x && x<=max.x && z>=min.z && z<=max.z;
}

// Intersect a vertical line with actual triangles, including sloping roof
// planes. Project bounds alone also contain streets, courts and stall roofs.
function sample(entry,x,z,range,isFloor){
 const {vertices:v,indices:id,blocks,bounds}=entry;
 if(!covers(bounds,x,z))return;
 for(const block of blocks){
  if(!covers(block.bounds,x,z))continue;
  for(const run of block.runs){
   if(!covers(run.bounds,x,z))continue;
   for(let i=run.start;i<run.end;i+=3){
    const a=id?id[i]:i,b=id?id[i+1]:i+1,c=id?id[i+2]:i+2;
    const ax=v.getX(a),az=v.getZ(a),bx=v.getX(b)-ax,bz=v.getZ(b)-az,cx=v.getX(c)-ax,cz=v.getZ(c)-az;
    const det=bx*cz-bz*cx;
    if(Math.abs(det)<1e-10)continue;
    const u=((x-ax)*cz-(z-az)*cx)/det,w=((z-az)*bx-(x-ax)*bz)/det;
    if(u< -1e-7 || w< -1e-7 || u+w>1.0000001)continue;
    const y=(1-u-w)*v.getY(a)+u*v.getY(b)+w*v.getY(c);
    if(isFloor)range.low=Math.min(range.low,y);
    range.high=Math.max(range.high,y);
   }
  }
 }
}

export function createIndoorProbe(root,clearance){
 const cached=new Map(clearance?.meshes.map(entry=>[entry.mesh,entry]));
 const floors=[],decks=[],flights=[],coversAbove=[];
 root.updateWorldMatrix(true,true);
 root.traverse(mesh=>{
  if(!mesh.isMesh || !mesh.geometry?.attributes.position)return;
  const d=mesh.userData;
  if(d.initialHidden || d.renderProxy || d.groundSurface || d.contextSourceSupport)return;
  const layer=d.layer || d.atlasPath || mesh.name;
  if(d.floorFinish){floors.push(mesh);return;}
  if(/frames and roof members/i.test(layer)){coversAbove.push(mesh);return;}
  if(/canop|exterior|outside|terrace|market stall|site\b|overhang|purlin|rafter|frame|framing|rail|connector|\bdoor|furniture|wall|cap\b|beam|fastener|fixing|post|brace|column|truss|parapet|photovoltaic|screw/i.test(layer))return;
  if(/stair.*(flight|tread|landing)|interior.*ramp|lobby stair/i.test(layer))flights.push(mesh);
  else if(/slab|floor|storey/i.test(layer))decks.push(mesh);
  else if(/roof|skylight|ceiling/i.test(layer))coversAbove.push(mesh);
 });
 const get=mesh=>cached.get(mesh)??indexMesh(mesh);
 // The finish polygons have been trimmed to indoor rooms. Use structural
 // floors as a fallback for projects with no finish layer.
 const base=(floors.length?floors:decks).concat(flights).map(get);
 const above=(floors.length?coversAbove.concat(decks):coversAbove).map(get);
 let lastX,lastZ;
 const range={low:Infinity,high:-Infinity};
 return ({x,y,z})=>{
  if(x!==lastX || z!==lastZ){
   lastX=x;lastZ=z;range.low=Infinity;range.high=-Infinity;
   for(const entry of base)sample(entry,x,z,range,true);
   if(Number.isFinite(range.low))for(const entry of above)sample(entry,x,z,range,false);
  }
  return y>range.low+.005 && y<range.high-.005;
 };
}

// Apply the gain to the sun and sky for this render only. Keep artificial
// lights, material colors, shadow controls and the next outdoor frame intact.
export function renderWithDaylight(probe,camera,sun,sky,draw){
 if(!camera.isPerspectiveCamera || !sun.visible || !probe?.(camera.position))return draw();
 const direct=sun.intensity,diffuse=sky.intensity;
 try{
  sun.intensity=1.5*direct;sky.intensity=1.5*diffuse;
  return draw();
 }finally{
  sun.intensity=direct;sky.intensity=diffuse;
 }
}
