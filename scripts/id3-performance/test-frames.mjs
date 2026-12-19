import {playFrames,eligible} from '../../teaching/id3/tour-frames.js';
import assert from 'node:assert/strict';
let live=0,queue=new Map(),nextId=0,invalid=false;
globalThis.requestAnimationFrame=fn=>{queue.set(++nextId,fn);return nextId};
globalThis.cancelAnimationFrame=id=>queue.delete(id);
globalThis.document={createElement:()=>({style:{},getContext:()=>({drawImage(){}}),remove(){host.attached=false}})};
const host={attached:false,append(){this.attached=true}};
globalThis.fetch=async()=>new Response(invalid?'x':'a');
globalThis.createImageBitmap=async()=>{live++;return {width:1280,height:900,close(){live--}}};
const frame={size:1,hash:'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb'};
const m={width:1280,height:900,fps:30,frames:Array(30).fill(frame),complete:false,duration:1000,key:'x'};
assert(!eligible(m,'x',1280,900,1000));
m.complete=true;
assert(eligible(m,'x',1280,900,1000));assert(!eligible(m,'x',1920,1080,1000));assert(!eligible(m,'y',1280,900,1000));
const ac=new AbortController(),url='https://example.org/x/';
let seen=[];
await playFrames(host,url,m,ac.signal,i=>seen.push(i),e=>{throw e});
for(let n=0;n<61;n++){
 const list=[...queue.values()];queue.clear();
 list.forEach(fn=>fn(n*1000/60));
}
assert.equal(seen.length,31);assert.equal(seen[30],0);assert(host.attached);
ac.abort();assert.equal(live,0);assert.equal(queue.size,0);assert(!host.attached);
invalid=true;let errors=0;
await playFrames(host,url,m,new AbortController().signal,()=>{},()=>errors++);
assert.equal(errors,1);assert(!host.attached);
console.log('PASS: partial, size, key, ordered replay, abort, disposal, corrupt frame');