(function(){
'use strict';
const ranks={T:'Tertiary',S:'Secondary',PH:'Primary horizontal',PV:'Primary vertical'};
const hierarchyRanks={...ranks,L:'Lateral'};
const colors={T:'#517aa5',S:'#ae692e',PH:'#39735d',PV:'#835877'};
const escape=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const limits=parts=>{
 const lo=[0,1,2].map(k=>Math.min(...parts.map(part=>part.lo[k])));
 const hi=[0,1,2].map(k=>Math.max(...parts.map(part=>part.hi[k])));
 return {center:lo.map((x,k)=>(x+hi[k])/2),dimensions:hi.map((x,k)=>x-lo[k])};
};
const familyKey=part=>part.role+'\0'+part.name;
function equivalentStep(trace,part){
 if(!trace || !part)return null;
 if(trace.lookup.has(part.id)){
  // Two pieces cut from the same source keep its ID. Only the teaching
  // piece has a pathStep; clicking the other surface must stay contextual.
  if(Object.hasOwn(part,'pathStep') && part.pathStep==null)return null;
  return trace.lookup.get(part.id);
 }
 return trace.familySteps?.get(familyKey(part))??null;
}
function trace(geo,project){
 const path=project.hierarchy.path;
 const lookup=new Map(),familySteps=new Map(),parts=[],groups=[];
 for(const [index,step] of path.entries()){
  const members=[];
  for(const original of geo.parts){
   if(!step.matches(original))continue;
   let member=original;
   if(step.clip){
    for(const plane of step.clip){if(member)member=window.AtlasDrawingSection.clipPart(member,plane);}
    if(!member)continue;
    const center=member.lo.map((x,k)=>(x+member.hi[k])/2);
    member={...member,center,sectionEdges:undefined,capFace:undefined,capTriangle:undefined};
   }
   members.push(member);parts.push(member);lookup.set(member.id,index);
   const key=familyKey(original);
   if(!familySteps.has(key))familySteps.set(key,index);
   else if(familySteps.get(key)!==index)familySteps.set(key,null);
  }
  groups.push(members);
 }
 if(groups.some(family=>!family.length))return null;
 const {center,dimensions}=limits(parts);
 // Pin a real surface vertex of a representative member. A truss centroid is often in a void.
 const anchors=groups.map(group=>{
  const mid=limits(group).center;
  const distance=(pt,to)=>Math.hypot(...pt.map((v,i)=>v-to[i]));
  const member=group.reduce((best,m)=>distance(m.center,mid)<distance(best.center,mid)?m:best);
  const point=member.pts.reduce((best,pt)=>distance(pt,mid)<distance(best,mid)?pt:best);
  return {point,name:member.name};
 });
 return {lookup,familySteps,parts,groups,anchors,center,dimensions,radius:Math.max(.5,Math.hypot(...dimensions)*.50)};
}
function context(geo,project,example,stage){
 const parts=geo.parts.filter(p=>window.AtlasGeometry.visibleInStage(project,p,stage));
 const caseId=project.caseId??Object.keys(window.ATLAS||{}).find(id=>window.ATLAS[id]===project);
 const classify=window.ATLAS_GRAVITY_RANKS?.[caseId];
 const rankByPart=new Map(),stepByPart=new Map();
 const groupsByRank=new Map(Object.keys(hierarchyRanks).map(rank=>[rank,[]]));
 for(const part of parts){
  const seed=example?.lookup.get(part.id);
  const rank=seed!==undefined?project.hierarchy.path[seed].rank:
   classify?classify(part):project.hierarchy.path[example?.familySteps?.get(familyKey(part))]?.rank;
  if(seed!==undefined)stepByPart.set(part,seed);
  if(Object.hasOwn(ranks,rank)){
   rankByPart.set(part,rank);
   groupsByRank.get(rank).push(part);
  }
  if(part.lateral){
   groupsByRank.get('L').push(part);
   if(!rankByPart.has(part))rankByPart.set(part,'L');
  }
 }
 const availableRanks=new Set([...groupsByRank].filter(([,members])=>members.length).map(([rank])=>rank));
 const walls=groupsByRank.get('L').filter(p=>p.shearWall);
 const dualWalls=walls.filter(p=>rankByPart.get(p)==='PV');
 return {stage,parts,rankByPart,stepByPart,groupsByRank,availableRanks,walls,dualWalls};
}
function rankStrip(path,currentRank,{lateral=true,availableRanks=new Set(path.map(s=>s.rank))}={}){
 const buttons=Object.entries(hierarchyRanks).map(([rank,label])=>{
  const disabled=rank==='L'&&!lateral;
  const note=disabled?'Unavailable in this view':rank!=='L'&&!availableRanks.has(rank)?'None in this view':'';
  return '<button type="button" data-hierarchy="'+rank+'"'+(disabled?' disabled':'')+
   (currentRank===rank?' aria-current="step"':'')+'><span>'+label+'</span>'+
   (note?'<small>'+note+'</small>':'')+'</button>';
 });
 return '<div class="lp-hierarchy" role="group" aria-label="Structural hierarchy">'+buttons.join('')+'</div>';
}
const roleReading={
 T:'Trace the surface or closely spaced elements to the member that supports them.',
 S:'Follow the span to the primary member that receives its end reactions.',
 PH:'Find the supports at the ends of each main span. Compare bays where the span or bearing changes.',
 PV:'Follow each support down to the next level. Check where an opening, setback or transfer changes its route.'
};
function partReading(part,scope){
 if(!part)return '';
 const rank=scope?.rankByPart.get(part);
 const labels=[];
 if(part.shearWall)labels.push('Shear wall');
 if(ranks[rank])labels.push(ranks[rank]);
 if(part.lateral)labels.push('Lateral');
 if(!labels.length&&part.diagramRole==='slab')labels.push('Slab / structural deck');
 return labels.join(' · ');
}
function wallReading(scope){
 const n=scope.walls.length,both=scope.dualWalls.length;
 if(!n)return '';
 return '<p class="lp-note wall-reading"><strong>Shear wall</strong> · '+n+' modeled wall '+(n===1?'segment':'segments')+
  ' in this view.'+(both?' '+both+' also '+(both===1?'appears':'appear')+' in Primary vertical. Follow gravity down the wall there, then trace in-plane shear here.':'')+'</p>';
}
function start(view,host,project,openDrawing,navHost,{onLateral}={}){
 const stage=view.sequence??0;
 const example=view.loadTrace??trace(view.geo,project);
 const scope=view.rankContext??context(view.geo,project,example,stage);
 const order=Object.keys(ranks);
 const available=order.filter(rank=>scope.availableRanks.has(rank));
 const scopeName=window.AtlasGeometry.structuralStages.find(s=>s.source===stage)?.label??'Current view';
 const lateralAvailable=typeof onLateral==='function';
 const revealed=new Set();
 const names=part=>window.AtlasImperial?.text(part.name)??part.name;
 const countText=n=>n.toLocaleString('en-US')+' '+(n===1?'member':'members');
 const summaries=new Map();
 for(const rank of available){
  const counts=new Map(),members=scope.groupsByRank.get(rank);
  for(const part of members){const name=names(part);counts.set(name,(counts.get(name)||0)+1);}
  const families=[...counts].sort((a,b)=>b[1]-a[1]);
  const local=project.hierarchy.path.find((s,i)=>s.rank===rank&&example?.groups[i]?.some(part=>scope.rankByPart.get(view.geo.parts[part.id])===rank));
  summaries.set(rank,{members,families,local});
 }
 let active=available[0]??'summary',picked=null,message='',disposed=false;
 const position=()=>active==='summary'?available.length:available.indexOf(active);
 const nav=document.createElement('div');nav.className='lp-nav';nav.setAttribute('role','group');nav.setAttribute('aria-label','Load path navigation');
 nav.innerHTML='<div class="lp-position" aria-live="polite" aria-atomic="true"><span data-counter></span><strong data-current></strong><small data-transfer></small></div>'+
  '<div class="lp-nav-buttons"><button type="button" class="lp-button" data-previous>← Previous</button><button type="button" class="lp-button lp-main" data-next>Next →</button></div>'+
  '<div class="lp-hierarchy-slot">'+rankStrip(project.hierarchy.path,active,{lateral:lateralAvailable,availableRanks:scope.availableRanks})+'</div>';
 const body=document.createElement('section');body.className='lp-reader';body.setAttribute('aria-label','Read a load path');
 if(navHost){navHost.replaceChildren(nav);host.replaceChildren(body);}else host.replaceChildren(nav,body);
 const next=nav.querySelector('[data-next]'),previous=nav.querySelector('[data-previous]');
 const counter=nav.querySelector('[data-counter]'),current=nav.querySelector('[data-current]'),transfer=nav.querySelector('[data-transfer]');
 const rankButtons=Array.from(nav.querySelectorAll('[data-hierarchy]'));
 const dataButton=(attr,label)=>'<button type="button" class="lp-button lp-link" '+attr+'>'+escape(label)+'</button>';
 const evidence=typeof openDrawing==='function'?dataButton('data-evidence','Inspect drawings'):'';
 function nextGravity(){return available.find(r=>order.indexOf(r)>order.indexOf(active));}
 function previousGravity(){return active==='summary'?available.at(-1):available.filter(r=>order.indexOf(r)<order.indexOf(active)).at(-1);}
 function display(){
  if(disposed)return;
  const summary=active==='summary',info=summaries.get(active);
  const group=info?.members??[],label=ranks[active];
  const pin=picked??group[Math.floor(group.length/2)];
  view.update({pathState:{trace:example,rank:summary?null:active,index:position(),review:summary,
   anchor:pin?.pts[0],tag:label||'',tagColor:'#c35b1b'}});
  for(const b of rankButtons){
   if(b.dataset.hierarchy===active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  }
  previous.disabled=!previousGravity();
  const upcoming=summary?null:nextGravity();
  next.textContent=upcoming?'Next →':lateralAvailable?'Next · Lateral →':summary?'Restart ↺':'Gravity overview';
  counter.textContent=summary?scopeName+' · Gravity overview':scopeName+' · '+(info?'Step '+(position()+1)+' of '+available.length:'No members at this level');
  current.textContent=summary?'Gravity hierarchy':label;
  transfer.textContent=summary?'All identified gravity members in this view.':info?countText(group.length)+' highlighted in '+scopeName+'.':'No '+label.toLowerCase()+' members are identified in this view.';
  if(summary){
   body.innerHTML='<h3 class="lp-family">Gravity overview</h3><ol class="lp-summary">'+available.map(rank=>
    '<li>'+dataButton('data-jump="'+rank+'"',ranks[rank]+' · '+countText(scope.groupsByRank.get(rank).length))+'</li>').join('')+'</ol>'+evidence;
  }else if(!info){
   const reason=project.hierarchy.absent?.[active]??((active==='T'||active==='S')?project.hierarchy.note:null);
   body.innerHTML='<p class="lp-note">'+escape(transfer.textContent)+'</p>'+(reason?'<p>'+escape(window.AtlasImperial?.text(reason)??reason)+'</p>':'')+dataButton('data-overview','Gravity overview')+evidence;
  }else{
   const choices=Object.entries(ranks).map(([key,r])=>'<button type="button" class="lp-button" data-rank="'+key+'">'+r+'</button>').join('');
   const first=info.families[0],additional=info.families.slice(1);
   const list=additional.length?'<details class="lp-members"><summary>All '+info.families.length+' member families</summary><ul>'+info.families.map(([n,c])=>'<li>'+escape(n)+' <small>× '+c+'</small></li>').join('')+'</ul></details>':'';
   const local=info.local;
   const reading=local?'<p class="lp-note"><strong>Example · '+escape(local.label)+'</strong><br>'+escape(local.why)+'</p>':'';
   const dual=active==='PV'&&scope.dualWalls.length?'<p class="lp-note wall-reading"><strong>Two roles, one wall.</strong> Follow the vertical bearing here. Choose Lateral to trace horizontal forces through the same wall.</p>':'';
   body.innerHTML='<p class="lp-key"><i aria-hidden="true"></i>'+escape(scopeName)+' · '+countText(group.length)+' highlighted</p><h3 class="lp-family">'+escape(first[0])+'</h3>'+list+dual+
    (revealed.has(active)?'<p class="lp-bearing"><strong>'+label+'</strong> · '+escape(roleReading[active])+'</p>'+reading:
     '<p class="lp-question">What role do the orange members play?</p><div class="lp-choices">'+choices+'</div>'+dataButton('data-reveal','Reveal role'))+
    '<div class="lp-actions">'+dataButton('data-overview','Gravity overview')+evidence+'</div>';
  }
  const feedback=document.createElement('p');feedback.className='lp-feedback';feedback.setAttribute('role','status');feedback.textContent=message;body.append(feedback);
  for(const b of body.querySelectorAll('[data-jump]'))b.onclick=()=>goToRank(b.dataset.jump);
  for(const b of body.querySelectorAll('[data-rank]'))b.onclick=()=>{
   if(b.dataset.rank===active){revealed.add(active);message='Role identified.';display();next.focus({preventScroll:true});}
   else{message='Check what bears on these members and what supports them.';feedback.textContent=message;}
  };
  const reveal=body.querySelector('[data-reveal]');if(reveal)reveal.onclick=()=>{revealed.add(active);display();next.focus({preventScroll:true});};
  const all=body.querySelector('[data-overview]');if(all)all.onclick=()=>goToRank('summary');
  const sheet=body.querySelector('[data-evidence]');if(sheet)sheet.onclick=openDrawing;
 }
 function goToRank(rank){
  if(disposed)return;
  if(rank==='L'){if(lateralAvailable)onLateral(position(),active);return;}
  if(rank!=='summary'&&!Object.hasOwn(ranks,rank))return;
  active=rank;picked=null;message='';display();
 }
 function select(part){
  if(disposed||!part)return;
  const original=view.geo.parts[part.id],rank=scope.rankByPart.get(original);
  if(rank==='L'){goToRank('L');return;}
  if(rank){active=rank;picked=original;message='Selected '+names(part)+' · '+partReading(original,scope)+'.';}
  else{picked=null;message='Selected '+names(part)+' · surrounding structure.';}
  display();
 }
 for(const b of rankButtons)b.onclick=()=>goToRank(b.dataset.hierarchy);
 previous.onclick=()=>{const rank=previousGravity();if(rank)goToRank(rank);};
 next.onclick=()=>goToRank((active==='summary'?null:nextGravity())??(lateralAvailable?'L':active==='summary'?available[0]:'summary'));
 const options={cut:null,inkOnly:false,lateralState:null,chapter:1,labels:false,plates:true,clear:true};
 if(view.sequence==null)options.seq=stage;
 view.update(options);display();
 return {select,get rank(){return active;},get position(){return position();},goToRank,
  goTo(index){if(index>=0&&index<=available.length)goToRank(available[index]??'summary');},
  destroy(){if(disposed)return;disposed=true;view.update({pathState:null,clear:true});body.remove();nav.remove();}};
}
window.AtlasLoadPath={start,trace,context,ranks,colors,rankStrip,equivalentStep,wallReading,partReading};
})();
