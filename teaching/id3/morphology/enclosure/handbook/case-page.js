import {readFittings} from './fitted-interfaces.js';
import {projectRecords} from './project-records.js';
import {StudyViewport} from './study-viewport.js';
import {annotation} from './material-labels.js';
import {BASES,LAYERS} from './integrated-model.js';
const base=new URL('.',import.meta.url),hub='/teaching/id3/enclosure/';
const titles=['Structure','Enclosure','Façade zones','Panel joints','Panel layers','Attachment'];
const ids=['structure','enclosure','zones','joints','layers','attachment'];
const $=(root,s)=>root.querySelector(s);
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function link(label,url){const a=el('a','hb-external',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function button(label,cb){const b=el('button','',label);b.type='button';b.onclick=cb;return b;}
const query=new URLSearchParams(location.search);
function pickOption(sel,items){sel.replaceChildren(...items.map(([label,id])=>new Option(label,id)));}
function titleCase(s){return s.charAt(0).toUpperCase()+s.slice(1);}
class CasePage{
  constructor(root,item,save){
    this.root=root;this.item=item;this.save=save;this.get=s=>$(root,s);
    root.innerHTML=`<header class="study-title"><div><a class="back-index" href="${hub}">Case index</a><h1></h1><p class="hb-byline"></p></div><p class="hb-system"></p></header>
    <div class="study-bar"><div class="hb-stages" role="group" aria-label="Model views"></div><label class="study-variant" hidden>Assembly<select aria-label="Building or assembly"></select></label></div>
    <div class="study-content"><div class="study-main"><div class="study-context" aria-live="polite"><strong></strong><span></span></div>
    <div class="hb-screen"><div class="hb-glyphs"></div><div class="hb-status" role="status">Loading 3D model…</div></div>
    <section class="hb-label-dock" aria-label="Component annotation" hidden></section>
    <div class="hb-tools"><label>Camera<select aria-label="Camera"><option value="perspective">Perspective</option><option value="axon">Axon</option></select></label>
    <div class="hb-zoom" role="group" aria-label="Zoom"><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Zoom in">+</button><button type="button">Fit</button></div>
    <div class="study-explode" hidden><button type="button" class="assembled">Assembled</button><button type="button" class="exploded">Exploded</button><input aria-label="Explosion distance" type="range" min="0" max="100" value="0"></div>
    <div class="study-distance" hidden><button type="button" class="near">Panel</button><button type="button" class="far">Zone</button></div></div>
    <p class="hb-gesture">Drag to orbit · Shift-drag to pan · Scroll to zoom</p>
    <details class="hb-layerlist"><summary>Model layers</summary><div class="hb-layerchecks"></div><label><input class="basischeck" type="checkbox"> Only project-documented dimensions</label></details></div>
    <aside class="study-rail"><div class="study-reading"><h2></h2><p class="stage-note"></p></div><div class="family-list"></div>
    <section class="selected-part" hidden><h3></h3><p class="material"></p><p class="use"></p><p class="size"></p><p class="source"></p></section>
    
    <figure class="hb-reference"><label>Drawing or photograph<select aria-label="Drawing or photograph"></select></label><button type="button" class="hb-image-open" aria-label="Enlarge drawing or photograph"><img alt=""></button><figcaption></figcaption></figure>
    </aside></div><details class="hb-sources"><summary>Project drawings and model scope</summary><p class="audit"></p><p class="limits"></p><ul></ul></details>`;
    this.get('h1').textContent=item.title;this.get('.hb-byline').textContent=[item.architect,item.location].filter(Boolean).join(' · ');
    this.stages=titles.map((t,i)=>{const b=button(t,()=>this.go(i));b.className='hb-stage';this.get('.hb-stages').append(b);return b;});
    this.viewport=new StudyViewport(this.get('.hb-screen'),{change:()=>this.change(),pick:r=>this.inspect(r),zone:({family,unit,point})=>{this.viewport.activate(family,unit?.id,point);this.go(2);}});
    this.get('select[aria-label=Camera]').onchange=e=>this.viewport.projection(e.target.value);
    const [minus,plus,fit]=this.root.querySelectorAll('.hb-zoom button');minus.onclick=()=>this.viewport.zoom(1/1.32);plus.onclick=()=>this.viewport.zoom(1.32);fit.onclick=()=>this.viewport.fit();
    this.get('.near').onclick=()=>this.viewport.attachmentScale(false);this.get('.far').onclick=()=>this.viewport.attachmentScale(true);
    this.get('.assembled').onclick=()=>this.explode(0);this.get('.exploded').onclick=()=>this.explode(1);this.get('.study-explode input').oninput=e=>this.explode(e.target.value/100);
    for(const [id,label] of Object.entries(LAYERS)){
      const l=el('label'),c=el('input');c.type='checkbox';c.checked=true;l.append(c,' '+label);this.get('.hb-layerchecks').append(l);
      c.onchange=()=>{if(c.checked)this.viewport.layerOff.delete(id);else this.viewport.layerOff.add(id);this.viewport.prepare();};
    }
    this.get('.basischeck').onchange=e=>{this.viewport.confirmedOnly=e.target.checked;this.viewport.prepare();};
    this.get('.study-variant select').onchange=e=>this.start(this.stage,e.target.value);
    this.get('.hb-reference select').onchange=()=>this.reference();this.get('.hb-image-open').onclick=()=>this.enlarge();
  }
  async start(stage,variant,familyIndex,unit){
    const id=this.item.slug,ticket=this.ticket=(this.ticket||0)+1;this.loading=true;this.pendingStage=stage;
    try{
      const [cf,zf,sf]=await Promise.all([import('./cases/'+id+'.js'),import('./zones/'+id+'.js'),import('./studies/'+id+'.js')]);
      if(ticket!==this.ticket)return;
      const main=cf.default,variants=(main.variants||[]).filter(v=>v.id!=='developed');
      const v=variants.find(v=>v.id===variant)||variants[0];this.variant=v?.id||'';
      const zone={...zf.default,...zf.default.variants?.[v?.id]},study={...sf.default,...sf.default.variants?.[v?.id]};
      const key=id+(this.variant?'_'+this.variant:'');
      const packed=await import('./joinery/'+key+'.js');
      zone.fittings=await readFittings(packed.default);
      if(ticket!==this.ticket)return;
      this.data={...main,...v};this.study=study;
      this.get('.study-variant').hidden=variants.length<2;const variantSelect=this.get('.study-variant select');
      pickOption(variantSelect,variants.map(v=>[v.title,v.id]));variantSelect.value=this.variant;
      this.get('.hb-system').textContent=this.data.system||this.item.category;
      this.viewport.open(this.data,zone,study);const s=this.viewport.selection;
      const f=s.families.find(f=>f.index===familyIndex)||s.families.find(f=>f.modules.some(m=>m.id===unit));
      if(f)this.viewport.activate(f,unit);
      this.get('.audit').textContent=study.audit?.findings||'';this.get('.limits').textContent=[study.audit?.limits,'Modeled bearing faces, copes and fastener clearances illustrate how components meet. Their fabrication tolerances are unconfirmed.'].filter(Boolean).join(' ');
      const links=new Map(this.data.sources.map(s=>[s.url,s.label]));
      if(study.audit?.source)links.set(study.audit.source,'Structural drawing or engineering record');
      for(const [label,url] of study.audit?.records||[])links.set(url,label);
      if(projectRecords[id]){const [label,url]=projectRecords[id];links.set(url,label);}
      links.set(zone.source,'Façade detail or project record');links.set(this.item.folder,'Course drawings and photographs');
      for(const p of this.viewport.building.zoneParts)if(p.spec.source&&!links.has(p.spec.source))links.set(p.spec.source,p.assembly);
      const ul=this.get('.hb-sources ul');ul.replaceChildren();for(const [url,n] of links)if(url){const li=el('li');li.append(link(n,url));ul.append(li);}
      this.evidence=[...(this.data.additionalEvidence||[]),...(this.data.evidence||this.item.evidence)];pickOption(this.get('.hb-reference select'),this.evidence.map((e,i)=>[e.title,i]));
      this.loading=false;this.go(this.pendingStage);
    }catch(e){if(ticket!==this.ticket)return;this.loading=false;this.get('.hb-status').hidden=false;this.get('.hb-status').textContent='Model could not load. '+e.message;console.error(id,e);}
  }
  go(stage){
    if(this.loading||!this.viewport.selection){this.pendingStage=stage;this.stages.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));return;}this.stage=stage;this.stages.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));
    this.get('.study-explode').hidden=stage<3;this.get('.study-distance').hidden=stage!==5;
    this.get('.selected-part').hidden=true;this.viewport.setStage(stage);
    const refkey=(this.data.initialRefs||this.item.initialRefs)?.[stage],ref=this.evidence.findIndex(e=>e.key===refkey);
    this.get('.hb-reference select').value=String(Math.max(0,ref));this.reference();this.explode(this.viewport.explosion);this.save?.();
  }
  change(){
    const vp=this.viewport,s=vp?.selection;if(!s||vp.stage==null)return;
    const i=vp.stage,scope=i>=2?s.scope(i,vp.wide):null;
    const ctx=this.get('.study-context');ctx.querySelector('strong').textContent=i<2?titles[i]:i===2?s.region.label:s.family.material;
    ctx.querySelector('span').textContent=i===0?'Whole building':i===1?'Principal elevation':i===2?'Selected panel · '+s.family.material:i===3?s.pair.map(m=>m.id).join('  /  '):i===4?s.unit.id:vp.wide?s.region.label+' · zone attachment':s.unit.id+' · panel attachment';
    const rail=this.get('.study-reading h2');rail.textContent=i===0?'Structural system':i===1?'Choose a façade zone':i===2?'Façade zone':s.family.label;
    const learn=this.data.views?.[i]?.note||'',captions=vp.zone.captions||{},familyNotes=s.family.captions||{};
    const text=i===0?this.study.audit?.findings||learn:i===1?'Select a full-color study area on the elevation, or choose its name below.':i===2?'Select a panel within this area to inspect its joint, layers and attachment.':i===4&&vp.rows.length&&!vp.rows.some(r=>r.delta.some(v=>Math.abs(v)>.00001))?'This unit is one physical piece. Rotate it to see its edges and thickness. Its attachments appear in the next view.':familyNotes[i]||(s.family===s.families[0]?captions[i]:null)||(i===3?'Separate the adjacent units to read their mating edges and the support behind the seam.':i===4?'Bring the components together to follow the assembly of this unit. Select a component to trace its material and function.':'Zoom out to see the receiving structure and the supports for the entire cluster.');
    this.get('.stage-note').textContent=text;
    const nav=this.get('.family-list');nav.replaceChildren();nav.hidden=i!==1&&i!==2;
    const regions=vp.zone.regions||[{label:vp.zone.label,from:vp.zone.extent[0],to:vp.zone.extent[1]}];
    if(i===1||i===2&&regions.length>1)for(const region of regions){
      const modules=s.families.flatMap(f=>f.modules).filter(m=>{const x=(m.bounds.lo[0]+m.bounds.hi[0])/2;return x>=region.from&&x<region.to;});
      if(!modules.length)continue;
      const choose=modules.reduce((a,b)=>Math.abs(a.bounds.lo[0]-(region.from+region.to)/2)<Math.abs(b.bounds.lo[0]-(region.from+region.to)/2)?a:b);
      const b=button(region.label,()=>{vp.activate(choose.family,choose.id);this.go(2);});
      b.setAttribute('aria-pressed',String(i===2&&s.region===region));nav.append(b);
    }
    if(i===2)for(const f of s.families){
      const near=i===2?f.modules.filter(m=>s.inRegion(m.bounds)):f.modules;
      if(!near.length)continue;
      const b=button(f.label+' · '+f.material,()=>{vp.activate(f,i===2?near[0].id:undefined);this.go(2);});
      b.setAttribute('aria-pressed',String(i===2&&s.family===f));nav.append(b);
    }
    const canExplode=i>=3&&vp.rows.some(r=>r.delta.some(v=>Math.abs(v)>.00001));
    this.get('.exploded').disabled=this.get('.study-explode input').disabled=i>=3&&!canExplode;
    const p=vp.byId.get(vp.selected);this.inspect(p);this.get('.near').setAttribute('aria-pressed',String(!vp.wide));this.get('.far').setAttribute('aria-pressed',String(vp.wide));
    const status=this.get('.hb-status');status.hidden=vp.rows.length>0;if(!status.hidden)status.textContent='No components match the selected layers and dimension sources.';
  }
  explode(n){this.viewport.setExplosion(n);this.get('.study-explode input').value=n*100;this.get('.assembled').setAttribute('aria-pressed',String(n===0));this.get('.exploded').setAttribute('aria-pressed',String(n===1));}
  inspect(row){
    const div=this.get('.selected-part');div.hidden=!row;if(!row)return;
    const p=row.p,a=row.info||annotation(p,this.viewport.selection.family);this.get('.selected-part h3').textContent=p.name;
    this.get('.material').textContent=a.material;this.get('.use').textContent=a.job;this.get('.size').textContent=p.spec?.size||'';
    const source=this.get('.source');source.replaceChildren();if(p.spec)source.append(link(p.spec.basis==='drawing'&&!p.verified?'Project record · some dimensions indicative':BASES[p.spec.basis],p.spec.source));
    if(this.stage===2)this.save?.();
  }
  reference(){
    const r=this.evidence[Number(this.get('.hb-reference select').value)];if(!r)return;this.ref=r;const img=this.get('.hb-image-open img');
    img.alt=r.title;img.src=r.src?new URL(r.src,base):new URL('../'+this.item.slug+'/assets/'+r.file,base);
    const c=this.get('figcaption');c.replaceChildren();if(r.url)c.append(link('Open original',r.url));c.append(el('span','',r.kind));
  }
  enlarge(){const d=el('dialog','hb-dialog');const h=el('div','hb-dialogtop');h.append(el('strong','',this.ref.title),button('Close',()=>d.close()));const i=el('img');i.src=this.get('.hb-image-open img').src;i.alt=this.ref.title;d.append(h,i,el('p','',this.ref.credit));document.body.append(d);d.onclose=()=>d.remove();d.showModal();}
}
export async function startCase(root,slug){
  const catalog=await (await fetch(new URL('catalog.json',base))).json();const item=catalog.find(c=>c.slug===slug);if(!item)throw Error('Unknown case');
  const u0=new URL(location.href);let other=null;
  const save=()=>{
    const u=new URL(location.href),s=page.viewport.selection;u.searchParams.set('view',ids[page.stage]);
    if(page.variant)u.searchParams.set('unit',page.variant);else u.searchParams.delete('unit');
    if(s&&page.stage>=2){u.searchParams.set('zone',s.family.index);u.searchParams.set('panel',s.unit.id);}else{u.searchParams.delete('zone');u.searchParams.delete('panel');}
    if(other&&other.stage!=null){
      u.searchParams.set('compare',other.item.slug);u.searchParams.set('view2',ids[other.stage]);
      if(other.variant)u.searchParams.set('unit2',other.variant);else u.searchParams.delete('unit2');
      if(other.stage>=2){u.searchParams.set('panel2',other.viewport.selection.unit.id);u.searchParams.set('zone2',other.viewport.selection.family.index);}
    }else{for(const key of ['compare','view2','unit2','panel2','zone2'])u.searchParams.delete(key);}
    history.replaceState(null,'',u);
  };
  const page=new CasePage(root,item,save);
  await page.start(Math.max(0,ids.indexOf(query.get('view'))),query.get('unit'),Number(query.get('zone')??-1),query.get('panel'));
  const compare=el('details','case-compare'),title=el('summary','','Compare cases'),label=el('label','','Second building '),pick=el('select');
  pickOption(pick,[['Choose a building',''],...catalog.filter(c=>c.slug!==slug).map(c=>[c.title,c.slug])]);label.append(pick);compare.append(title,label);root.after(compare);
  async function compareCase(id){
    if(other){other.viewport.destroy();other.root.remove();other=null;}root.parentElement.classList.remove('two-cases');
    const partner=catalog.find(c=>c.slug===id&&id!==slug);
    if(partner){
      const secondary=el('article','case-second');root.after(secondary);root.parentElement.classList.add('two-cases');
      other=new CasePage(secondary,partner,save);
      await other.start(Math.max(0,ids.indexOf(query.get('view2'))),query.get('unit2'),Number(query.get('zone2')??-1),query.get('panel2'));
    }
    save();
  }
  pick.onchange=()=>compareCase(pick.value);
  if(u0.searchParams.get('compare')){compare.open=true;pick.value=u0.searchParams.get('compare');await compareCase(pick.value);}
}
