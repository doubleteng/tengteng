import {bearingPath} from '../../teaching/id3/morphology/enclosure/handbook/assembly-contact.js'
import {panelIndex} from '../../teaching/id3/morphology/enclosure/handbook/panel-index.js'
import {SurfaceSelection} from '../../teaching/id3/morphology/enclosure/handbook/surface-selection.js'
import {paths,loadGroups} from '../../teaching/id3/morphology/enclosure/handbook/load-paths.js'
import {InstalledModel} from '../../teaching/id3/morphology/enclosure/handbook/installed-model.js'
import {StudySelection} from '../../teaching/id3/morphology/enclosure/handbook/study-selection.js'
import {studyParts,wallParts} from '../../teaching/id3/morphology/enclosure/handbook/display-parts.js'
import {sectionRows} from '../../teaching/id3/morphology/enclosure/handbook/wall-depth.js'
import {readFittings} from '../../teaching/id3/morphology/enclosure/handbook/fitted-interfaces.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
function checkPanel(model,unit,piece,a,key){
  const mounted=new Map(a.filter(r=>r.owner).map(r=>[r.p.id,r]));
  assert.equal(piece.length,mounted.size,key+' changed panel size');
  const rigid=mounted.get(piece[0].p.id).delta;
  for(const r of piece){
    const match=mounted.get(r.p.id);
    assert(match?.owner===unit&&match.p===r.p&&match.base===r.base&&match.clipped===r.clipped,key+' changed panel member '+r.p.uid);
    assert.deepEqual(match.delta,rigid,key+' moved one layer separately');
  }
  const supports=a.filter(r=>!r.owner&&!r.context&&(!r.p.frame||r.receiver));
  assert(bearingPath(model,piece,supports),key+' missing physical contact with the frame at '+unit.id);
}
function checkMount(s){
  const visible=sectionRows(s,5).filter(r=>!r.context&&!r.frameContext);
  const frame=visible.find(r=>r.p.name==='Split aluminum perimeter frame');
  assert(frame,s.unit.id);
  const group=s.model.project.mountGroup(frame.p);
  for(const name of ['Suspension cheek','Adjustable hanger seat','Slab edge angle','Sliding wind tongue','Lateral restraint guide','Slab edge anchor']){
    const parts=visible.filter(r=>r.p.name===name);
    assert.equal(parts.length,name==='Slab edge anchor'?4:2,group+' '+name);
    assert(parts.every(r=>r.p.unit===group),group+' wrong support');
  }
}
function checkPrecast(s){
  const rows=sectionRows(s,5),model=s.model;
  const selected=rows.filter(r=>r.owner);
  const key=selected[0].p.unit.split(' / lite ')[0];
  const mounts=model.parts.filter(p=>p.unit==='Mount/'+key);
  assert(rows.every(r=>r.receiver||r.p.unit===key||r.p.unit.split(' / lite ')[0]===key||
    mounts.includes(r.p)),key+' unrelated attachment');
  assert(mounts.every(p=>rows.some(r=>r.p===p)),key+' incomplete attachment');
  assert(bearingPath(model,selected,rows.filter(r=>!r.owner)),key+' lost contact with steel');
  const seats=mounts.filter(p=>p.name.endsWith('bearing pad'));
  assert.equal(seats.length,2);
  for(const p of seats){
    // End this contact test at the underlying panel, which is a skin in the full graph.
    const below=rows.filter(r=>r.receiver&&r.p.bb.hi[1]<=p.bb.lo[1]+.00001);
    assert(bearingPath(model,rows.filter(r=>r.p===p),below.map(r=>({...r,p:{...r.p,frame:true}}))),key+' gap below bearing');
  }
}
function checkRetrofit(s){
  const rows=sectionRows(s,5),panel=rows.filter(r=>r.owner);
  const key=panel[0].p.unit.split(' • ')[0];
  const fittings=s.model.parts.filter(p=>p.unit==='Mount/'+key);
  const ids=new Set(rows.map(r=>r.p.id));
  assert(rows.every(r=>r.p.frame?r.receiver:
    r.p.unit.split(' • ')[0]===key||r.p.unit==='Mount/'+key),key+' unrelated member');
  assert(fittings.every(p=>ids.has(p.id)),key+' missing mounting group');
  assert(bearingPath(s.model,panel,rows.filter(r=>!r.owner)),key+' broken local support');
  if(!fittings.length)return;
  const seats=fittings.filter(p=>p.name==='Sill bearing shelf');
  assert(seats.length>=2&&seats.length===fittings.filter(p=>p.name==='Head restraint clip').length);
  for(const p of fittings){
    const q=s.model.parts[p.next];
    assert(ids.has(q.id),key+' missing receiver '+q.name);
    if(q.frame){
      const a=rows.find(r=>r.p===p),b=rows.find(r=>r.p===q);
      assert(bearingPath(s.model,[a],[b]),key+' cropped away contact '+p.name);
      assert(b.localBox.hi[1]-b.localBox.lo[1]<3.1,key+' intact storeys in local view');
    }
  }
}
const args=process.argv.slice(2);
for(let item of JSON.parse(fs.readFileSync('hb/catalog.json')).sort((a,b)=>a.slug.localeCompare(b.slug))){
let id=item.slug;if(args.length&&!args.includes(id))continue;
try{
let [cf,zf,sf]=await Promise.all(['cases','zones','studies'].map(name=>import('../../teaching/id3/morphology/enclosure/handbook/'+name+'/'+id+'.js')))
let main=cf.default
for(let v of main.variants?.filter(v=>v.id!=='developed')||[{}]){
const zone={...zf.default,...zf.default.variants?.[v.id]},study={...sf.default,...sf.default.variants?.[v.id]},key=id+(v.id?'_'+v.id:'');
let model=new InstalledModel({...main,...v},zone,await readFittings((await import('../../teaching/id3/morphology/enclosure/handbook/installed/'+key+'.js')).default)),s=new StudySelection(model,study)
const all=studyParts(s,1)
assert.equal(all.length,model.parts.length);
assert(all.every((r,i)=>r.p===model.parts[i]&&!r.clipped));
if(key==='springsteen'){
  const knives=model.frame.filter(p=>p.name==='Steel knife plate');
  assert.equal(knives.length,21);
  for(const p of knives)assert(p.bb.lo[1]===0&&p.bb.hi[1]>8);
  for(const p of model.parts){
    if(p.name==='Weathering steel sheet'){
      let q=p;
      for(const name of ['Sheet fixing','Course rail','Rail cleat']){
        q=model.parts[q.next];assert.equal(q.name,name);
      }
    }
    if(p.name==='Acoustic glass leaf')assert.equal(model.parts[p.next].name,'Stage glazing carrier');
  }
}
if(main.stackedPrecast)for(const p of model.parts){
  if(p.name==='Glass lite')assert(/^Window (mullion|transom)$/.test(model.parts[p.next].name));
  if(p.name.endsWith('bearing pad')){
    const below=p.near.map(i=>model.parts[i]).filter(q=>q.bb.hi[1]<=p.bb.lo[1]+.00001);
    assert(below.some(q=>['Polished architectural concrete panel','Foundation wall'].includes(q.name)));
  }
}
const counts=s.families.map(f=>[f.label,f.modules.length]);
if(main.compiled&&key==='90-100')assert.deepEqual(counts,[['Folded steel wall panel',20]]);
else if(process.env.OUT)assert.deepEqual(counts,JSON.parse(fs.readFileSync(process.env.OUT+'/'+key+'.json')).families);
let max=0,total=0;
for(let path of [paths[key],paths[key+'_rail']].filter(Boolean)){
 const groups=loadGroups(model.parts,path)
 assert.equal(groups.size,path.flatMap(x=>x[1]).length)
}
for(const f of s.families){

 for(const u of f.modules){
  s.activate(f,u.id);total++
  if(main.stackedPrecast)checkPrecast(s);
  if(main.pavillon){
    const rows=sectionRows(s,5),n=name=>rows.filter(r=>r.p.name===name).length;
    assert.equal(n("Carrier-to-frame screw at edge"),4,u.id);
    assert(n("Module upright")>=4,u.id);
    if(n("Enamelled pan"))assert.equal(n("Pan-to-carrier screw"),4,u.id);
  }
  if(main.napf&&f.label==="Moulded repository precast unit"){
    const rows=sectionRows(s,5);
    for(const name of ["Bearing pad at the precast foot","Panel restraint into cast-in insert","Vertical fixing to deck edge"])
      assert.equal(rows.filter(r=>r.p.name===name).length,2,u.id+" "+name);
  }
  if(main.jumex){
    const rows=sectionRows(s,5),count=n=>rows.filter(r=>r.p.name===n).length;
    assert.equal(count("Hooked rear clasp"),4,u.id);
    assert.equal(count("Rear undercut stud and expansion head"),4,u.id);
    assert(count("Horizontal hanger profile")>=2,u.id);
    assert(count("Anchor to structural concrete")>=4,u.id);
  }
  if(main.hsib){
    const rows=sectionRows(s,5),panel=rows.filter(r=>r.owner);
    assert(bearingPath(s.model,panel,rows.filter(r=>!r.owner)),u.id+" missing support");
    const count=n=>rows.filter(r=>r.p.name===n).length;
    assert.equal(count("Unit jamb bracket"),2,u.id);
    assert.equal(count("Cast-in anchor"),4,u.id);
    const tiles=panel.filter(r=>r.p.name.startsWith("Hollow P2")).length;
    assert.equal(count("Ceramic bearing clip"),tiles,u.id);
    assert.equal(count("Ceramic head restraint"),tiles,u.id);
  }
  if(main.evergreen){
    const rows=sectionRows(s,5),selected=rows.filter(r=>r.owner);
    assert(bearingPath(s.model,selected,rows.filter(r=>!r.owner)),u.id+" incomplete attachment");
    const count=n=>rows.filter(r=>r.p.name===n).length;
    if(u.id.endsWith("sunshade")){assert.equal(count("Projecting hood arm"),3);assert.equal(count("Hood jamb anchor"),3);}
    else if(u.id.startsWith("Window"))assert.equal(count("Window jamb clip"),4);
    else assert(count("Slotted glass-fibre Z girt")>=2,u.id+" missing girt");
  }
  if(main.retrofit)checkRetrofit(s);
  if(main.mountGroup&&f===s.families[0])checkMount(s);
  if(main.atelier && u.id.endsWith('course 1 / sheet 4')){
    const names=sectionRows(s,4).filter(r=>!r.context).map(r=>r.p.name);
    for(const part of ['Exterior aluminium skin','Rear aluminium skin','Bonded composite core',
      'Steel rivet shank','Vertical aluminium T rail','Outer rock-wool insulation course',
      'Inner rock-wool insulation course','Ground concrete block'])assert(names.includes(part),key+' lost '+part);
  }
  if(key==='90-100'&&u.id==='end-3-3'){
    const expected=['Folded metal strip','Steel stiffening clip','Steel through channel',
      'Exterior air and water barrier','Exterior mineral wool','Sheathing board','Interior gypsum lining'];
    for(const stage of [3,4,5]){
      const rows=sectionRows(s,stage).filter(r=>!r.context&&!r.frameContext&&r.localBox);
      const names=[...new Set(rows.sort((a,b)=>main.installedDepth(b)-main.installedDepth(a)).map(r=>r.p.name))];
      assert.deepEqual(names.filter(name=>expected.includes(name)),expected,'installed wall order at stage '+stage);
    }
  }
  if(key==='olver'&&u.id==='sheet-W2-bay8-2'){
    for(const stage of [3,4,5]){
      const visible=sectionRows(s,stage).filter(r=>!r.context&&!r.frameContext);
      assert(visible.some(r=>r.p.name==='Mineral wool'),'missing exterior insulation');
      assert(!visible.some(r=>/roof insulation/i.test(r.p.name)),'roof slice in west wall section');
    }
  }
  const joint=studyParts(s,3),piece=studyParts(s,4),cut=wallParts(s),a=studyParts(s,5),set=new Set(a.map(r=>r.p.id))
  for(const rows of [joint,piece,cut]){
    assert(rows.length&&new Set(rows.map(r=>r.p.id)).size===rows.length);
    assert(rows.every(r=>r.delta.every(Number.isFinite)&&r.base.hi.every(Number.isFinite)&&!r.p.frame))
    assert(rows.every(r=>!r.owner||(!r.clipped&&model.parts[r.p.id]===r.p)))
  }
  assert(piece.every(r=>set.has(r.p.id)));
  if(s.panels.includes(u))checkPanel(model,u,piece,a,key);
  assert.equal(set.size,a.length);
  assert(model.frame.every(p=>set.has(p.id)));
  assert(a.every(r=>!r.clipped&&r.delta.every(Number.isFinite)));
  for(let p of u.pieces){
    let k=0;
    while(!p.frame){assert(set.has(p.id));p=model.parts[p.next];assert(++k<model.parts.length);}
  }
  assert(s.pair.length===2&&s.pair[0]!==s.pair[1]);
  assert(joint.every(r=>r.p.scope==='zone'));
  max=Math.max(max,a.length-model.frame.length);
 }
}
// Include every selectable location from the building-scale enclosure.
// Run with ALL_PANELS=1 to include all repeated and corner conditions.
if(process.env.ALL_PANELS==='1'){
 const {panels:groups,owners}=panelIndex(model);
 const sampled=new Set();
 if(key==='90-100'||key==='springsteen'){
  for(const p of model.parts){
   if(p.scope==='enclosure'&&['panel','finish'].includes(p.layer))
    assert(owners.has(p.id),'no pick for '+p.uid);
  }
 }
 for(const g of groups){
  const face=new SurfaceSelection(model,g,[.54,.44,.72]);
  if((key==='90-100'||key==='springsteen'||main.atelier)&&!sampled.has(g.label)){
   // Exercise the same wall cut and projection as the live viewport.
   // Include a sample of each flat, sloping and vertical assembly.
   sampled.add(g.label);
   const visible=i=>sectionRows(face,i).filter(r=>!r.context&&!r.frameContext);
   const layers=visible(4),attachment=new Set(visible(5).map(r=>r.p.id));
   assert(layers.length&&layers.every(r=>!r.owner||attachment.has(r.p.id)),g.label+' lost on attachment');
   const n=face.basis[2];
   for(const r of layers){
    const distance=Math.hypot(...r.delta);
    assert(r.delta.every((d,i)=>Math.abs(d-n[i]*distance)<1e-6),g.label+' moved off axis');
   }
   if(key==='springsteen'&&g.label==='Stage acoustic glass'){
     const panes=layers.filter(r=>r.owner&&r.p.name==='Acoustic glass leaf');
     assert.equal(panes.length,2);
     const lo=Math.min(...panes.map(r=>r.p.bb.lo[0])),hi=Math.max(...panes.map(r=>r.p.bb.hi[0]));
     assert(Math.abs(hi-lo-.060325)<1e-6);
     assert(panes.every(r=>Math.abs(r.p.bb.hi[1]-r.p.bb.lo[1]-26*.3048)<1e-6));
    }
    if(/folded steel/i.test(g.label)){
    for(const name of ['Folded metal strip','Steel stiffening clip','Steel through channel',
      'Channel screw','Exterior air and water barrier','Exterior mineral wool','Sheathing board',
      'Steel wall stud','Insulated stud cavity','Interior gypsum lining']){
     assert(layers.some(r=>r.p.name===name),g.label+' lost '+name);
    }
    assert(layers.some(r=>r.guide),'missing guide to screw hole');
   }
  }
  const piece=face.rows(4,false),mounted=face.rows(5,false);
  assert.equal(new Set(mounted.map(r=>r.p.id)).size,mounted.length);
  checkPanel(model,face.unit,piece,mounted,key);
  if(main.retrofit)checkRetrofit(face);
  if(main.mountGroup&&piece.some(r=>r.p.name==='Split aluminum perimeter frame'))checkMount(face);
  const neighbor=face.pair[1];
  if(neighbor){
   // A curved wall can turn between two adjacent units. A direct pick
   // and Panel 2 must resolve to the same plies and outward direction.
   face.activatePanel(neighbor.family,neighbor.id);
   const fromJoint=face.rows(4,false);
   const direct=new SurfaceSelection(model,neighbor.group,[.54,.44,.72]).rows(4,false);
   assert.equal(fromJoint.length,direct.length,key+' missing layer on '+neighbor.id);
   assert(fromJoint.every((r,i)=>r.p.id===direct[i].p.id&&
     r.delta.every((x,j)=>Math.abs(x-direct[i].delta[j])<1e-6)),key+' direction changed on '+neighbor.id);
   checkPanel(model,neighbor,fromJoint,face.rows(5,false),key);
  }
 }
 console.log('panels',key,s.panels.length,groups.length);
}
console.log(key,model.parts.length,model.frame.length,counts.length,total,max);
}
}catch(e){console.error(id,e);process.exitCode=1}}
