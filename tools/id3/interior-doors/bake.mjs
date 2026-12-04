import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync, renameSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import {Matrix4,Quaternion,Vector3} from '../../../teaching/id3/lib/three.module.min.js';

const widths={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
const formats={
  5120:[1,'readInt8','writeInt8'],5121:[1,'readUInt8','writeUInt8'],
  5122:[2,'readInt16LE','writeInt16LE'],5123:[2,'readUInt16LE','writeUInt16LE'],
  5125:[4,'readUInt32LE','writeUInt32LE'],5126:[4,'readFloatLE','writeFloatLE']
};
const align=n=>Math.ceil(n/4)*4;
const finite=(coords,n)=>Array.isArray(coords)&&coords.length===n&&coords.every(Number.isFinite);
const arraySlot=(array,slot,where)=>{
  assert(Number.isInteger(slot)&&slot>=0&&slot<array.length,where+' out of range: '+slot);
  return array[slot];
};

function unpack(bytes){
  const raw=bytes[0]===0x1f&&bytes[1]===0x8b?gunzipSync(bytes):bytes;
  assert.equal(raw.toString('ascii',0,4),'glTF');assert.equal(raw.readUInt32LE(4),2);
  assert.equal(raw.readUInt32LE(8),raw.length);
  const jsonLength=raw.readUInt32LE(12),binPos=20+jsonLength;
  assert.equal(raw.readUInt32LE(16),0x4e4f534a);assert.equal(raw.readUInt32LE(binPos+4),0x004e4942);
  const doc=JSON.parse(raw.subarray(20,binPos));assert.equal(doc.buffers.length,1);
  const bin=raw.subarray(binPos+8,binPos+8+doc.buffers[0].byteLength);
  assert.equal(bin.length,doc.buffers[0].byteLength);
  return {doc,bin};
}

function pack(doc,bin){
  const json=Buffer.from(JSON.stringify(doc)),jl=align(json.length),bl=align(bin.length);
  const out=Buffer.alloc(28+jl+bl);
  out.write('glTF');out.writeUInt32LE(2,4);out.writeUInt32LE(out.length,8);
  out.writeUInt32LE(jl,12);out.writeUInt32LE(0x4e4f534a,16);json.copy(out,20);out.fill(32,20+json.length,20+jl);
  out.writeUInt32LE(bl,20+jl);out.writeUInt32LE(0x004e4942,24+jl);bin.copy(out,28+jl);
  return out;
}

function bufferEditor(doc,original){
  const blocks=[original];let length=original.length;
  function accessor(id){
    const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],fmt=formats[a.componentType];
    assert(v&&v.buffer===0&&!a.sparse&&widths[a.type]&&fmt,'Unsupported source accessor '+id);
    const stride=v.byteStride||widths[a.type]*fmt[0],off=(v.byteOffset||0)+(a.byteOffset||0);
    return {a,stride,off,fmt,read:(i,c)=>original[fmt[1]](off+i*stride+c*fmt[0])};
  }
  function append(data,meta,stride,vertex){
    const padding=align(length)-length;if(padding)blocks.push(Buffer.alloc(padding));
    const view={buffer:0,byteOffset:length+padding,byteLength:data.length,target:vertex?34962:34963};
    if(vertex&&stride!==widths[meta.type]*formats[meta.componentType][0])view.byteStride=stride;
    blocks.push(data);length+=padding+data.length;
    const bufferView=doc.bufferViews.push(view)-1;
    return doc.accessors.push({...meta,bufferView})-1;
  }
  function compact(id,vertices){
    const {a,stride:srcStride,off,fmt}=accessor(id),n=widths[a.type];
    const bytes=n*fmt[0],stride=align(bytes),data=Buffer.alloc(stride*vertices.length);
    const minimum=Array(n).fill(Infinity),maximum=Array(n).fill(-Infinity);
    vertices.forEach((iv,i)=>{
      assert(iv<a.count,'vertex outside source accessor');
      original.copy(data,i*stride,off+iv*srcStride,off+iv*srcStride+bytes);
      for(let c=0;c<n;c++){
        const x=data[fmt[1]](i*stride+c*fmt[0]);minimum[c]=Math.min(minimum[c],x);maximum[c]=Math.max(maximum[c],x);
      }
    });
    const meta={componentType:a.componentType,type:a.type,count:vertices.length};
    if(a.normalized)meta.normalized=true;
    if(a.min)meta.min=minimum;if(a.max)meta.max=maximum;
    return append(data,meta,stride,true);
  }
  function indexBuffer(list){
    let min=Infinity,max=0;
    for(const v of list){min=Math.min(min,v);max=Math.max(max,v);}
    assert(list.length&&Number.isInteger(min)&&min>=0,'empty or invalid triangle indices');
    const type=max<65535?5123:5125,[bytes,,write]=formats[type],data=Buffer.alloc(bytes*list.length);
    list.forEach((v,i)=>data[write](v,i*bytes));
    return append(data,{componentType:type,type:'SCALAR',count:list.length,min:[min],max:[max]},bytes,false);
  }
  function floats(values,dimension,bounds=false){
    const stride=4*dimension,data=Buffer.alloc(values.length*stride);
    const lo=Array(dimension).fill(Infinity),hi=Array(dimension).fill(-Infinity);
    values.forEach((v,i)=>{
      assert(finite(v,dimension),'nonfinite geometry vector');
      v.forEach((f,c)=>{const x=Math.fround(f);data.writeFloatLE(x,i*stride+c*4);lo[c]=Math.min(lo[c],x);hi[c]=Math.max(hi[c],x);});
    });
    return append(data,{componentType:5126,type:'VEC'+dimension,count:values.length,...(bounds?{min:lo,max:hi}:{})},stride,true);
  }
  return {accessor,compact,indexBuffer,floats,finish:()=>Buffer.concat(blocks,length)};
}

// glTF permits several material textures to share coordinates, including maps in
// material extensions. Keep the requested coordinate-set numbers even if a map
// redirects its UV source via KHR_texture_transform.
function textureSets(material){
  const sets=new Set();
  function visit(obj){
    for(const [key,value] of Object.entries(obj)){
      if(!value||typeof value!=='object')continue;
      if(key.endsWith('Texture')&&Number.isInteger(value.index)){
        sets.add(value.texCoord??0);
        const transformed=value.extensions?.KHR_texture_transform?.texCoord;
        if(transformed!==undefined)sets.add(transformed);
      }else visit(value);
    }
  }
  visit(material);return sets;
}

export function bake(source,patch){
  assert.equal(patch.version,1);
  const sha=createHash('sha256').update(source).digest('hex');assert.equal(sha,patch.modelSha256,'model hash differs from the audited exhibit');
  const {doc,bin}=unpack(source);const e=bufferEditor(doc,bin);
  const scene=doc.scenes[doc.scene??0],sourceNodes=doc.nodes.slice(),sourceMeshes=doc.meshes.slice();
  const parent=new Map(),groups=[],targets=new Map(),addedOwners=new Map();
  sourceNodes.forEach((n,i)=>(n.children||[]).forEach(c=>{assert(!parent.has(c),'shared scene node');parent.set(c,i);}));
  function options(rec){
    assert(rec.group?.trim()&&rec.label?.trim()&&finite(rec.hinge,3),'Missing group, label or world hinge');
    assert(rec.slide?finite(rec.slide,3)&&Math.hypot(...rec.slide)>0:Number.isFinite(rec.angle)&&Math.abs(rec.angle)>0&&Math.abs(rec.angle)<=150,'missing or invalid slide/swing');
    return Object.fromEntries(['group','label','hinge','angle','slide','authoredOpen'].filter(k=>rec[k]!==undefined).map(k=>[k,rec[k]]));
  }
  for(const [i,l] of (patch.leaves||[]).entries()){
    assert((l.parts?.length||0)+(l.added?.length||0)>0,'Empty leaf '+i);
    const node={name:l.label+' | Door leaf',children:[],extras:{walkDoor:options(l)}};
    const owner=doc.nodes.push(node)-1;scene.nodes.push(owner);groups.push(node);
    for(const a of l.added||[]){arraySlot(patch.additions||[],a,'addition');assert(!addedOwners.has(a),'shared added part');addedOwners.set(a,owner);}
  }
  const leafCount=groups.length;
  // Move handles and fittings into existing animated leaves without creating another
  // door. Reproduce an inverse TRS chain so world-authored additions retain their pose.
  for(const [i,record] of (patch.attachments||[]).entries()){
    let n=arraySlot(sourceNodes,record.attachTo,'attachment target');
    assert(n.extras?.walkDoor&&typeof n.extras.walkDoor==='object','attachment target has no motion definition');
    const chain=[];for(let j=record.attachTo;j!==undefined;j=parent.get(j))chain.push(sourceNodes[j]);
    let owner=record.attachTo;
    for(const original of chain){
      const pos=new Vector3(),rot=new Quaternion(),scale=new Vector3(1,1,1);
      if(original.matrix)new Matrix4().fromArray(original.matrix).decompose(pos,rot,scale);
      else{
        if(original.translation)pos.fromArray(original.translation);
        if(original.rotation)rot.fromArray(original.rotation);
        if(original.scale)scale.fromArray(original.scale);
      }
      const pieces=[];
      if(scale.x!==1||scale.y!==1||scale.z!==1)pieces.push({scale:scale.toArray().map(x=>1/x)});
      if(rot.x||rot.y||rot.z||rot.w!==1)pieces.push({rotation:rot.conjugate().toArray()});
      if(pos.lengthSq())pieces.push({translation:pos.negate().toArray()});
      for(const trs of pieces){
        const prev=n;n={...trs,children:[]};
        owner=doc.nodes.push(n)-1;(prev.children??=[]).push(owner);
      }
    }
    n.children??=[];groups.push(n);
    for(const a of record.added||[]){arraySlot(patch.additions||[],a,'added attachment');assert(!addedOwners.has(a));addedOwners.set(a,owner);}
  }
  function target(part,owner){
    const n=arraySlot(sourceNodes,part.node,'node'),slot=part.primitive??0;
    const p=arraySlot(sourceMeshes[n.mesh].primitives,slot,'primitive');
    assert.equal(p.mode??4,4,'only triangle solids can become door parts');
    const count=p.indices===undefined?doc.accessors[p.attributes.POSITION].count:doc.accessors[p.indices].count;
    const ranges=part.faces??[[0,count/3]];assert(Array.isArray(ranges)&&ranges.length,'empty face selection');
    if(!targets.has(part.node))targets.set(part.node,new Map());
    const selections=targets.get(part.node);if(!selections.has(slot))selections.set(slot,[]);
    for(const pair of ranges){
      assert(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isInteger)&&pair[0]>=0&&pair[0]<pair[1]&&pair[1]<=count/3,'invalid face range '+JSON.stringify(part));
      selections.get(slot).push([pair[0],pair[1],owner]);
    }
  }
  (patch.leaves||[]).forEach((l,i)=>(l.parts||[]).forEach(p=>target(p,i)));
  (patch.attachments||[]).forEach((l,i)=>(l.parts||[]).forEach(p=>target(p,leafCount+i)));
  (patch.trim||[]).forEach(p=>target(p,-1));
  for(const record of patch.overrides||[]){
    const n=arraySlot(sourceNodes,record.node,'override');assert(record.options===false||record.options&&typeof record.options==='object','invalid door override');
    n.extras??={};n.extras.walkDoor=record.options===false?false:{...n.extras.walkDoor,...record.options};
  }
  for(const record of patch.surfaceOverrides||[]){
    const node=arraySlot(sourceNodes,record.node,'walk surface override');
    assert(node.mesh!==undefined&&!node.extras?.walkDoor,'expected a fixed source mesh');
    assert(typeof record.walkable==='boolean'&&typeof record.walkSurface==='boolean','invalid walk surface flags');
    node.extras={...node.extras,walkable:record.walkable,walkSurface:record.walkSurface};
  }

  // Clone the authored ancestry of moved geometry under an identity motion group. This
  // preserves mirrored transforms and nested, rotated nonuniform scales without shear loss.
  const rooted=new Set(scene.nodes);
  function installMoved(ni,owner,primitives){
    const chain=[];for(let i=ni;i!==undefined;i=parent.get(i))chain.unshift(i);
    assert(rooted.has(chain[0]),'door mesh outside visible scene');
    let node=groups[owner];
    for(const i of chain){
      const src=sourceNodes[i];assert(src.skin===undefined,'skinned door geometry');
      const fresh={name:(src.name||'Door part')+' | Operable',children:[]};
      for(const k of ['translation','rotation','scale','matrix'])if(src[k])fresh[k]=src[k];
      if(src.extras){
        fresh.extras={...src.extras};delete fresh.extras.walkDoor;
      }
      node.children.push(doc.nodes.push(fresh)-1);node=fresh;
    }
    delete node.children;node.mesh=doc.meshes.push({primitives})-1;
    node.extras={...node.extras,walkable:false,walkSurface:false,walkDoor:false};
  }
  let movedTriangles=0,trimmedTriangles=0;
  for(const [ni,selected] of targets){
    const n=sourceNodes[ni],mesh=sourceMeshes[n.mesh],keep=[],moving=new Map();
    mesh.primitives.forEach((p,slot)=>{
      if(!selected.has(slot)){keep.push(p);return;}
      assert(!p.targets&&!p.extensions,'Unsupported morph or compressed door source');
      const ranges=selected.get(slot).sort((a,b)=>a[0]-b[0]);
      const idx=p.indices===undefined?null:e.accessor(p.indices);
      const nIndices=idx?idx.a.count:doc.accessors[p.attributes.POSITION].count;
      assert(nIndices%3===0);let end=0;
      const retained=[],pieces=new Map(),at=i=>idx?idx.read(i,0):i;
      for(const [start,stop,owner] of ranges){
        assert(start>=end,'overlapping triangle claims at node '+ni+' primitive '+slot+' tri '+start);
        for(let i=end*3;i<start*3;i++)retained.push(at(i));
        if(owner===-1)trimmedTriangles+=stop-start;
        else{
          if(!pieces.has(owner))pieces.set(owner,[]);
          const list=pieces.get(owner);for(let i=start*3;i<stop*3;i++)list.push(at(i));
          movedTriangles+=stop-start;
        }
        end=stop;
      }
      for(let i=end*3;i<nIndices;i++)retained.push(at(i));
      if(retained.length)keep.push({...p,indices:e.indexBuffer(retained)});
      for(const [owner,indices] of pieces){
        const lookup=new Map(),vertices=[],localIndices=[];
        for(const v of indices){
          if(!lookup.has(v)){lookup.set(v,vertices.length);vertices.push(v);}
          localIndices.push(lookup.get(v));
        }
        // Walk picking and body clearance use each movable mesh's geometry bounds.
        // Unused vertices from its architectural source batch would be a building-sized hit box.
        const attrs=Object.fromEntries(Object.entries(p.attributes).map(([k,v])=>[k,e.compact(v,vertices)]));
        const result={...p,attributes:attrs,indices:e.indexBuffer(localIndices)};
        if(!moving.has(owner))moving.set(owner,[]);moving.get(owner).push(result);
      }
    });
    if(keep.length)n.mesh=doc.meshes.push({...mesh,primitives:keep})-1;
    else delete n.mesh;
    for(const [owner,primitives]of moving)installMoved(ni,owner,primitives);
  }
  const inlineMaterials=new Map();
  for(const [i,a] of (patch.additions||[]).entries()){
    assert(a.name?.trim()&&a.layer?.trim()&&a.vertices?.length&&a.triangles?.length,'incomplete addition '+i);
    assert(a.vertices.every(v=>finite(v,3)),'nonfinite added geometry');
    let material=a.material;doc.materials??=[];
    if(Number.isInteger(material))arraySlot(doc.materials,material,'material');
    else{
      assert(material&&typeof material==='object','missing added material');
      const key=JSON.stringify(material);
      if(!inlineMaterials.has(key))inlineMaterials.set(key,doc.materials.push(material)-1);
      material=inlineMaterials.get(key);
    }
    const uvSets=textureSets(doc.materials[material]),uvBySet=new Map();
    for(const set of uvSets)uvBySet.set(set,[]);
    const positions=[],normals=[];
    for(const t of a.triangles){
      assert(Array.isArray(t)&&t.length===3,'added face must be triangular');
      const [p,q,r]=t.map(k=>arraySlot(a.vertices,k,'vertex'));
      const v=q.map((f,k)=>f-p[k]),w=r.map((f,k)=>f-p[k]);
      const norm=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]];
      const len=Math.hypot(...norm);assert(len>1e-12,'degenerate added face '+a.name);
      const unit=norm.map(x=>x/len);positions.push(p,q,r);normals.push(unit,unit,unit);
      if(uvBySet.size){
        const normalAxis=unit.map(Math.abs).indexOf(Math.max(...unit.map(Math.abs)));
        // Horizontal faces use the plan axes. Vertical or oblique faces keep
        // height along V. World-metre mapping gives coplanar pieces a shared seam.
        const [u,v]=normalAxis===1?[0,2]:[normalAxis===0?2:0,1];
        for(const [set,list] of uvBySet){
          const uv=a.texCoords?.[set];
          if(uv)assert(uv.length===a.vertices.length,'source UV count differs from added vertices');
          for(const j of t)list.push(uv?uv[j]:[a.vertices[j][u],a.vertices[j][v]]);
        }
      }
    }
    const attributes={POSITION:e.floats(positions,3,true),NORMAL:e.floats(normals,3)};
    for(const [set,list] of uvBySet)attributes['TEXCOORD_'+set]=e.floats(list,2);
    const mesh=doc.meshes.push({name:a.name,primitives:[{attributes,material}]})-1;
    const floor=!addedOwners.has(i)&&a.walkSurface===true;
    const extras={layer:a.layer,walkDoor:false,walkable:floor,walkSurface:floor};
    assert(!addedOwners.has(i)||!a.walkSurface,'moving doors cannot be walkable floors');
    const node=doc.nodes.push({name:a.name,mesh,extras})-1;
    if(addedOwners.has(i))doc.nodes[addedOwners.get(i)].children.push(node);
    else scene.nodes.push(node);
  }
  const result=e.finish();doc.buffers[0].byteLength=result.length;
  return {bytes:pack(doc,result),stats:{leaves:leafCount,attachments:groups.length-leafCount,groups:new Set((patch.leaves||[]).map(l=>l.group)).size,movedTriangles,trimmedTriangles,additions:(patch.additions||[]).length,overrides:(patch.overrides||[]).length}};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [input,manifest,out]=process.argv.slice(2);assert(input&&manifest&&out,'usage: node bake.mjs input.glb.gz doors.json output.glb.gz');
  const {bytes,stats}=bake(readFileSync(input),JSON.parse(readFileSync(manifest)));
  writeFileSync(out+'.partial',out.endsWith('.gz')?gzipSync(bytes,{level:8}):bytes);renameSync(out+'.partial',out);
  console.log(JSON.stringify(stats));
}
