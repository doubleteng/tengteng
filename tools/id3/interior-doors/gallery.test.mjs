// Check what both the gallery and the film editor load, including optional door details.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {withDoorDetails} from '../../../teaching/id3/door-details.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';

const site=new URL('../../../teaching/id3/',import.meta.url);
const catalog=JSON.parse(readFileSync(new URL('models/catalog.json',site)));
const expected=new Map(Object.entries({
  'ava-barbat':73, 'evan-bergsma':20, 'caleigh-bovensiep':31, 'hannah-brown':40,
  'bryce-butler':29, 'amelia-day':54, 'ayden-key':45, 'eva-kola':51,
  'james-skinner':52, 'madison-pounall':5, 'madi-vue':38, 'donovan-yousif':40
}));
const hash=b=>createHash('sha256').update(b).digest('hex');
function unpack(url){
  const file=readFileSync(url);
  assert.equal(hash(file).slice(0,10),url.searchParams.get('v'),url.pathname);
  const bytes=gunzipSync(file);
  return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
}
// No rasterization is needed for picking and animation checks.
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
for(const p of catalog.projects){
  if(!expected.has(p.key))continue;
  const model=new URL(p.url,site), detail=p.doorDetails;
  const base=unpack(model);
  if(detail)assert.equal(detail.version,model.searchParams.get('v'));
  const bytes=detail?withDoorDetails(base,unpack(new URL(detail.file,model))):base;
  const {scene}=await new GLTFLoader().parseAsync(bytes,'');
  scene.traverse(o=>{if(o.userData.initialHidden)o.visible=false});
  const doors=new WalkDoors(scene);
  assert.equal(doors.entries.length,expected.get(p.key),p.key);
  const saved=p.viewpoints.find(v=>v.id==='interior-door');
  assert(saved && doors.entries.some(d=>d.group===saved.doorGroup),p.key+' saved door');
  for(const d of doors.entries){
    const initial=d.value;
    for(const state of [1-initial,initial]){
      assert(doors.toggle(d));
      for(let i=0;i<7;i++)doors.update(.06);
      assert.equal(d.value,state,p.key+' '+d.group);
    }
  }
  expected.delete(p.key);
}
assert.equal(expected.size,0,'Missing projects: '+[...expected.keys()].join(', '));
