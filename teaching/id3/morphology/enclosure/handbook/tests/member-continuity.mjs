// Run with Node 24 or later: node path/to/tests/member-continuity.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {BuildingModel,local} from '../integrated-model.js';
import {readFittings} from '../fitted-interfaces.js';
import {memberContinuity} from '../member-continuity.js';
import {floorSections} from '../floor-sections.js';
const catalog=JSON.parse(await readFile(new URL('../catalog.json',import.meta.url)));
const round=n=>Math.round(n*1e5);

// These end faces belong to separate units. Keep their identities and their visible joint.
function designedJoint(slug,a,b){
  if(slug==='arizona-hsib'&&a.name==='Hollow split-jamb extrusion')return a.unit!==b.unit;
  if(slug==='calgary-library'&&a.name==='Hollow aluminum jamb chamber')return a.unit!==b.unit;
  if(slug==='crac'&&/^(Horizontal counter-batten|Vertical timber batten)$/.test(a.name))
    return a.unit.split(' • ')[0]!==b.unit.split(' • ')[0];
  return slug==='pavillon-le-corbusier'&&a.name==='Module upright'&&a.scope==='structure';
}

function checkEnds(model,slug){
  const ends=new Map(),found=new Set();
  for(const p of model.parts){
    if(p.floorDetail||p.scope==='enclosure'||!['primary','secondary','support','panel','joint'].includes(p.layer))continue;
    if(!/stud|mullion|transom|batten|joist|rail|girt|flange|web|track|channel|jamb|chord|purlin|girder|beam|post|column|brace|stile|profile|extrusion|strut|upright/i.test(p.name))continue;
    const positions=model.geometry.batches.get(p.key).pos;
    for(const [frame,box] of [['world',p.bb],['elevation',p.localBounds]]){
      const dims=box.hi.map((n,i)=>n-box.lo[i]),axis=dims.indexOf(Math.max(...dims)),other=[0,1,2].filter(i=>i!==axis);
      if(dims[axis]<.07||dims[axis]<1.8*Math.max(...other.map(i=>dims[i])))continue;
      const areas=[0,0];
      for(let k=p.start;k<p.end;k+=9){
        const t=[0,3,6].map(j=>positions.slice(k+j,k+j+3)).map(q=>frame==='world'?q:local(model.zone,q));
        for(const [side,level] of [box.lo[axis],box.hi[axis]].entries()){
          if(!t.every(q=>Math.abs(q[axis]-level)<1e-6))continue;
          const [u,v]=other,[a,b,c]=t;
          areas[side]+=Math.abs((b[u]-a[u])*(c[v]-a[v])-(c[u]-a[u])*(b[v]-a[v]))*.5;
        }
      }
      for(const [side,area] of areas.entries()){
        if(area<1e-7)continue;
        const key=[p.scope,p.color,p.name,frame,axis,...other.flatMap(i=>[box.lo[i],box.hi[i]]).map(round),round((side?box.hi:box.lo)[axis]),round(area)].join('|');
        if(!ends.has(key))ends.set(key,[[],[]]);
        ends.get(key)[side].push(p);
      }
    }
  }
  for(const [lower,upper] of ends.values())for(const a of lower)for(const b of upper){
    if(a===b)continue;
    const pair=[a.uid,b.uid].sort().join('|');if(found.has(pair))continue;
    found.add(pair);
    assert(designedJoint(slug,a,b),slug+' has an unreviewed joint between '+a.uid+' and '+b.uid);
  }
}
let variants=0;
for(const {slug} of catalog){
  const data=(await import('../cases/'+slug+'.js')).default,base=(await import('../zones/'+slug+'.js')).default;
  for(const v of data.variants?.filter(v=>v.id!=='developed')||[{}]){
    const zone={...base,...base.variants?.[v.id]},key=slug+(v.id?'_'+v.id:'');
    zone.fittings=await readFittings((await import('../joinery/'+key+'.js')).default);
    if(floorSections[key])zone.floorSections=await readFittings(floorSections[key]);
    if(memberContinuity[key])zone.memberContinuity=await readFittings(memberContinuity[key]);
    const model=new BuildingModel({...data,...v},zone);
    if(zone.memberContinuity){
      const byId=new Map(model.parts.map(p=>[p.uid,p]));
      for(const [uid,[target]] of Object.entries(zone.memberContinuity[2]))
        assert(!byId.has(uid)&&byId.has(target),key+' lost a registered member: '+uid);
    }
    checkEnds(model,slug);variants++;
  }
}
console.log(catalog.length+' cases, '+variants+' model variants passed member continuity checks.');
