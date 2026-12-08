// Rebuild the gallery from the registered Rhino exports preceding the drawing-based door pass.
// Usage: node tools/id3/interior-doors/rhino-walls.mjs BASELINE_DIRECTORY OUTPUT_DIRECTORY
// Extract *.glb.gz from teaching/id3/models at 5540df88231802c2dc4580a76b18bd158760894a.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {bake} from './bake.mjs';

const [from,to]=process.argv.slice(2);
assert(from && to,'Supply registered baseline directory and output directory');
mkdirSync(to,{recursive:true});
const policies={
 // A site excavation keeps the original basement clear of site fill.
 'bryce-butler': {retain: a=>a.layer.startsWith('Site / '),trim:()=>true},
 // Restore the continuous facade and keep the four previously registered entries.
 'eva-kola': {},
 // Preserve the seven authored storefront leaves, their frames, and existing hardware.
 'evan-bergsma': {},
 // A workshop pair fits the existing basement opening. The mechanical door cut solid concrete.
 'hannah-brown': {retain: (a,i)=> (i>=5 && i<15) || i>=16,trim: (_,i)=>i!==0},
 'madi-vue': {},
 'madison-pounall': {}
};
for(const [key,policy] of Object.entries(policies)){
 const file=key+'.glb.gz',src=readFileSync(join(from,file));
 const patch=JSON.parse(readFileSync(new URL('./mappings/'+key+'.json',import.meta.url)));
 assert.equal(createHash('sha256').update(src).digest('hex'),patch.modelSha256,key);
 const ids=new Map(), additions=[];
 for(const [i,a] of (patch.additions||[]).entries())if(policy.retain?.(a,i)){
  ids.set(i,additions.length);additions.push(a);
 }
 const leaves=patch.leaves.filter(l=>l.parts?.length || l.added?.length && l.added.every(i=>ids.has(i)));
 for (const leaf of leaves)if(leaf.added)leaf.added=leaf.added.map(i=>ids.get(i));
 const trim=(patch.trim||[]).filter((t,i)=>policy.trim?.(t,i));
 const adjusted={...patch,leaves,trim,additions};
 const edited=[leaves,trim,additions,patch.overrides,patch.attachments,patch.surfaceOverrides].some(x=>x?.length);
 const dst=edited?gzipSync(bake(src,adjusted).bytes,{level:8}):src;
 if(key==='evan-bergsma'){
  // Same triangle positions and materials. Only the draw groups, picking and animation change.
  const a=gunzipSync(src),b=gunzipSync(dst);
  const common=a.subarray(28+a.readUInt32LE(12)),split=28+b.readUInt32LE(12);
  assert(b.subarray(split,split+common.length).equals(common));
  const sizes=Buffer.alloc(8);sizes.writeUInt32LE(split);sizes.writeUInt32LE(common.length,4);
  const details=Buffer.concat([sizes,b.subarray(0,split),b.subarray(split+common.length)]);
  writeFileSync(join(to,key+'.doors.gz'),gzipSync(details,{level:8}));
  writeFileSync(join(to,file),src);
 }else writeFileSync(join(to,file),dst);
 console.log(key,JSON.stringify({retainedLeaves:leaves.length,removedLeaves:patch.leaves.length-leaves.length,retainedComponents:ids.size,retainedTrims:trim.length,bytes:dst.length}));
}
