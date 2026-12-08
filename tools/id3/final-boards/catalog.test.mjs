import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';

const base=new URL('../../../teaching/id3/',import.meta.url);
const catalog=JSON.parse(readFileSync(new URL('models/catalog.json',base)));
const sources=JSON.parse(readFileSync(new URL('sources.json',import.meta.url)));
const hash=b=>createHash('sha256').update(b).digest('hex');
const ids=new Set(catalog.projects.map(p=>Number(p.number)));
for(const p of catalog.boardProjects){
  assert(!ids.has(Number(p.number)) && !p.url && p.statement.length);
  ids.add(Number(p.number));
}
for(const [key,source] of Object.entries(sources)){
  const p=catalog.projects.find(p=>p.key===key);
  assert(p.title && p.statement.length && p.statementCredit.includes(key==='james-skinner'?'Student design statement':'final boards'),key);
  if(key==='madi-vue'){
    for(const [name,sha] of Object.entries(source)){
      assert.equal(hash(readFileSync(new URL('models/'+name,base))),sha,name);
    }
    continue;
  }
  const read=field=>{
    const url=new URL(p[field],base),bytes=readFileSync(url);
    assert.equal(url.searchParams.get('v'),hash(bytes).slice(0,10),key+' '+field);
    return bytes;
  };
  const model=read('url'),glb=gunzipSync(model);
  const doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  assert.equal(doc.extras.sourceSHA256,source,key);
  assert.equal(doc.extras.projectTitle,p.title,key);
  assert.equal(JSON.parse(gunzipSync(read('floorFinish'))).sourceSHA256,hash(model),key);
  assert.equal(gunzipSync(read('lightVolume')).subarray(28,60).toString('hex'),hash(model),key);
  read('cover');
}
