import {ModelViewport} from './model-viewport.js';
import {contacts} from './component-contact.js';
import {BuildingLocator} from './building-locator.js';
import {LAYERS,BASES,STAGE_TITLES} from './integrated-model.js';

const base=new URL('.',import.meta.url);
const STAGES=['Structure','Enclosure','Façade zones','Panel joints','Panel layers','Attachment'];
const STAGE_ID=['structure','enclosure','zones','joints','layers','attachment'];
const $=(parent,sel)=>parent.querySelector(sel);
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
const fmt=s=>String(s||'').replace(/[_]+/g,' ');
function button(label,fn,cls='hb-button') {const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
function external(label,url) {
  const a=el('a','hb-external',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
const catalogTask=fetch(new URL('catalog.json',base)).then(r=>{if(!r.ok)throw Error('The case index could not be loaded.');return r.json();});

export async function mount(host) {
  host.enclosureCleanup?.();host.replaceChildren();
  const root=el('section','hb');host.append(root);
  const controls=[];let disposed=false, current=0,compare=false;
  const close=()=>{if(disposed)return;disposed=true;for(const p of controls)p.destroy();window.removeEventListener('hashchange',leave);observer.disconnect();if(host.enclosureCleanup===close)delete host.enclosureCleanup;};
  const leave=()=>{if(location.hash!=='#enclosure')close();};
  const observer=new MutationObserver(()=>{if(!root.isConnected)close();});observer.observe(host,{childList:true});
  window.addEventListener('hashchange',leave);host.enclosureCleanup=close;
  root.innerHTML=`<header class="hb-heading"><div><p class="hb-course">Integrated Design III <span>/</span> Design handbook</p><h1>Enclosure</h1><p class="hb-intro">Follow one façade zone from the building frame to the joint between two installed units.</p></div><button type="button" class="hb-compare" aria-pressed="false">Compare cases</button></header>
    <div class="hb-workspace"></div>
    <section class="hb-index"><div class="hb-indexhead"><div><p class="hb-caption">Case studies</p><h2>Building index</h2></div><div class="hb-filters"><label>Find a building<input type="search" placeholder="Name, architect or location"></label><label>Façade family<select><option value="">All systems</option></select></label></div></div><p class="hb-count" aria-live="polite"></p><div class="hb-cards"></div></section>`;
  let catalog;
  try{catalog=await catalogTask;}catch(e){root.append(el('p','hb-error',e.message));return;}
  if(disposed)return;
  const bySlug=new Map(catalog.map(x=>[x.slug,x]));
  const stageFrom=id=>STAGE_ID.indexOf(id);
  const query=new URL(location.href).searchParams;
  const initial=bySlug.has(query.get('facade'))?query.get('facade'):'taubman';
  const compareSlug=query.get('compare');
  const workspace=$(root,'.hb-workspace'),compareButton=$(root,'.hb-compare');
  function updateLocation(){
    const u=new URL(location.href);
    if(!controls[0] || u.hash!=='#enclosure')return;
    u.searchParams.set('facade',controls[0].slug);u.searchParams.set('view',STAGE_ID[controls[0].stage]);
    for(const [idx,key] of [[0,'unit'],[1,'unit2']]){const id=controls[idx]?.variant;if(id)u.searchParams.set(key,id);else u.searchParams.delete(key);}
    for(const [idx,key] of [[0,'panel'],[1,'panel2']]){
      const vp=controls[idx]?.viewport;if(vp?.pinned)u.searchParams.set(key,vp.unit);else u.searchParams.delete(key);
    }
    if(compare&&controls[1]){u.searchParams.set('compare',controls[1].slug);u.searchParams.set('view2',STAGE_ID[controls[1].stage]);}
    else{u.searchParams.delete('compare');u.searchParams.delete('view2');}
    history.replaceState(null,'',u);
  }
  function highlightCards(){
    root.querySelectorAll('.hb-case').forEach(b=>{const active=controls.some(p=>p.slug===b.dataset.slug);b.classList.toggle('is-open',active);});
  }
  function enableCompare(enable,slug,stage){
    compare=enable;root.classList.toggle('is-comparing',enable);compareButton.setAttribute('aria-pressed',String(enable));compareButton.textContent=enable?'Close comparison':'Compare cases';
    if(enable){
      const first=controls[0];const other=slug||(['spiez','mjostarnet'].find(x=>x!==first.slug));
      addPanel(other,stage??first.stage);
    }else if(controls[1]){controls.pop().destroy();current=0;}
    controls.forEach(p=>p.refit());updateLocation();highlightCards();
  }
  function addPanel(slug,stage){
    const p=new Panel(workspace,catalog,()=>{updateLocation();highlightCards();},()=>{current=controls.indexOf(p);});
    controls.push(p);p.initialUnit=query.get(controls.length===1?'panel':'panel2');p.load(slug,stage,query.get(controls.length===1?'unit':'unit2'));
    return p;
  }
  addPanel(initial,stageFrom(query.get('view')) < 0 ? 1 :stageFrom(query.get('view')));
  if(bySlug.has(compareSlug)) enableCompare(true,compareSlug,stageFrom(query.get('view2'))<0?1:stageFrom(query.get('view2')));
  compareButton.onclick=()=>enableCompare(!compare);
  const search=$(root,'input[type=search]'), family=$(root,'.hb-filters select'),cards=$(root,'.hb-cards');
  for(const c of [...new Set(catalog.map(x=>x.category))])family.add(new Option(c,c));
  function renderCards(){
    cards.replaceChildren();let count=0;
    const text=search.value.toLocaleLowerCase().trim();
    for(const c of catalog){
      if((family.value&&family.value!==c.category)||!([c.title,c.location,c.architect,c.category].join(' ').toLocaleLowerCase().includes(text)))continue;
      count++;
      const b=button('',()=>{const p=controls[current]||controls[0];p.load(c.slug,p.stage);p.root.scrollIntoView({block:'start'});},'hb-case');
      b.dataset.slug=c.slug;
      const img=el('img');img.src=new URL('../../'+c.cover,base);img.alt='';img.loading='lazy';img.decoding='async';
      b.append(img,el('strong','',c.title),el('span','',c.location));cards.append(b);
    }
    $(root,'.hb-count').textContent=count+' of '+catalog.length+' buildings';
    if(!count)cards.append(el('p','','No buildings match this search.'));
    highlightCards();
  }
  search.oninput=renderCards;family.onchange=renderCards;renderCards();
}

const LECTURE='https://docs.google.com/presentation/d/12ihulG1PcitKvUKEhiUHJx_r8_Yt2UwI/edit';
const TEACHING=[
 'The highlighted outline locates the detailed zone on the frame.',
 'The highlighted outline follows the same installed zone into the next view.',
 'Follow the edge of this zone to its floor, corner or structural bay. The locator shows where it belongs on the building.',
 'Select a physical unit to follow its edge into the neighboring unit. Each unit stays at its installed location.',
 'The stepped cut exposes materials at their modeled thicknesses. Turn off Cut away layers to see the installed assembly.',
 'The exterior cut exposes the receiving structure behind the panels. Select a support or fixing to inspect its source.'
];
const TAUBMAN=[
 'Columns and girders establish 27 ft bays. Secondary beams land at 9 ft intervals; the girts halve that spacing to 4 ft 6 in.',
 'Metal panels and clerestory glazing close the wall. The ETFE screen stands on a separate line of outriggers outside it.',
 'Two adjoining 27 ft bays reveal how the 3 ft panel course meets the 9 ft clerestory and the roof-edge course.',
 'A 9 × 3 ft metal panel bears on a girt at each end and again halfway across. Only the two ends are vertical panel joints.',
 'Each metal panel carries a bonded outer face, insulating core and inner liner. The section exposes them together with neighboring panels and the support behind them.',
 'Trace the panel clip to the vertical girt and from its connection to the main steel. The outboard ETFE screen has its own outriggers at 9 ft intervals.'
];
function dim(m){return m<1?(m*1000).toLocaleString('en-US',{maximumFractionDigits:1})+' mm':m.toLocaleString('en-US',{maximumFractionDigits:2})+' m';}
class Panel{
  constructor(parent,catalog,onChange,focus){
    this.catalog=catalog;this.onChange=onChange;this.root=el('article','hb-panel');this.token=0;this.stage=1;this.lastDetail=2;
    this.root.innerHTML=`<header class="hb-project"><div class="hb-project-id"><label class="hb-caption">Building<select class="hb-picker" aria-label="Choose a building"></select></label><p class="hb-byline"></p><label class="hb-variant" hidden><span>Assembly</span><select aria-label="Select a building or assembly type"></select></label></div><span class="hb-system"></span></header>
      <div class="hb-stages" role="group" aria-label="Model views"></div>
      <div class="hb-inspect"><div class="hb-modelcol">
      <div class="hb-zonebar"><span>Façade zone</span><strong></strong><button type="button" class="hb-zone-map" hidden>Whole building zoning</button></div>
      <div class="hb-screen"><button type="button" class="hb-locator" aria-label="Locate zone on whole building"><span></span></button><span class="hb-scale" aria-hidden="true"></span><div class="hb-status" role="status">Loading building model…</div><div class="hb-part" aria-live="polite" hidden></div></div>
      <div class="hb-tools"><label>Camera<select class="hb-camera"><option value="iso">Axonometric</option><option value="elevation">Zone elevation</option><option value="edge">Wall section</option><option value="top">Plan</option><option value="inside">Interior</option></select></label>
      <div class="hb-zoom" role="group" aria-label="Zoom"><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Zoom in">+</button><button type="button">Fit</button></div>
      <label class="hb-cut">Section cut<input aria-label="Section cut" type="range" min="0" max="100" value="100"></label>
      <label class="hb-peel"><input type="checkbox">Cut away layers</label><label class="hb-context"><input type="checkbox">Building context</label></div>
      <div class="hb-assemblypick"><label>Installed unit<select aria-label="Follow an installed unit"></select></label><label>Component<select aria-label="Identify a zone or component"></select></label><button type="button" class="hb-isolate" disabled>Isolate part</button></div>
      <details class="hb-layerlist"><summary>Model layers</summary><div class="hb-layerchecks"></div><label class="hb-basischeck"><input type="checkbox">Only project-documented dimensions</label></details>
      <p class="hb-gesture">Drag to orbit · Shift-drag to pan · Scroll to zoom</p></div>
      <aside class="hb-reading"><p class="hb-caption">Reading the model</p><h3></h3><p class="hb-note"></p><div class="hb-viewsource"></div>
      <div class="hb-inspector" hidden><span class="hb-caption">Selected component</span><strong></strong><p class="hb-membership"></p><p class="hb-size"></p><p class="hb-evidence"></p><details class="hb-contacts" hidden><summary>Touching components</summary><p>Surfaces within 1 mm in this model.</p><select aria-label="Inspect a touching component"></select></details></div>
      <figure class="hb-reference"><label>Drawing or photograph<select class="hb-refselect"></select></label><button class="hb-image-open" type="button" aria-label="Enlarge reference"><img alt=""></button><figcaption></figcaption></figure></aside>
      </div><details class="hb-sources"><summary>Project drawings and model scope</summary><p class="hb-scope"></p><ul></ul></details>`;
    parent.append(this.root);this.find=sel=>$(this.root,sel);
    this.root.addEventListener('focusin',focus);this.root.addEventListener('pointerdown',focus);
    this.status=this.find('.hb-status');this.picker=this.find('.hb-picker');this.camera=this.find('.hb-camera');
    for(const c of [...catalog].sort((a,b)=>a.title.localeCompare(b.title)))this.picker.add(new Option(c.title,c.slug));
    this.picker.onchange=()=>this.load(this.picker.value,this.stage);
    this.find('.hb-variant select').onchange=e=>this.load(this.slug,this.stage,e.target.value);
    this.stageButtons=STAGES.map((s,i)=>{const b=button(s,()=>this.load(this.slug,i),'hb-stage');this.find('.hb-stages').append(b);return b;});
    const vp=()=>this.viewport;
    this.find('.hb-cut input').oninput=e=>{if(!vp())return;vp().section=Number(e.target.value);vp().refresh();this.listParts();};
    this.find('.hb-peel input').onchange=e=>{vp().sectioned=e.target.checked;vp().refresh();this.listParts();};
    this.find('.hb-context input').onchange=e=>{vp().showContext=e.target.checked;vp().refresh();this.listParts();};
    this.find('.hb-basischeck input').onchange=e=>{vp().confirmedOnly=e.target.checked;vp().refresh();this.listParts();};
    for(const [key,label] of Object.entries(LAYERS)){
      const l=el('label'),input=el('input');input.type='checkbox';input.checked=true;input.value=key;
      input.onchange=()=>{if(!vp())return;if(input.checked)vp().layerOff.delete(key);else vp().layerOff.add(key);vp().refresh();this.listParts();};
      l.append(input,' '+label);this.find('.hb-layerchecks').append(l);
    }
    this.find('.hb-isolate').onclick=()=>{vp()?.isolate();this.find('.hb-isolate').textContent=vp()?.isolated?'Return to assembly':'Isolate part';};
    this.find('.hb-assemblypick select').onchange=e=>{vp()?.focusUnit(e.target.value);if(this.stage<3)this.load(this.slug,3);else{this.listParts();this.onChange();}};
    this.find('select[aria-label="Identify a zone or component"]').onchange=e=>vp()?.select(e.target.value===''?null:Number(e.target.value));
    this.find('.hb-zone-map').onclick=()=>{
      const v=vp();v.globalMap=!v.globalMap;v.refresh();v.fit(null,true);this.find('.hb-zone-map').textContent=v.globalMap?'Zoom to detailed zone':'Whole building zoning';
      this.find('.hb-note').textContent=v.globalMap?this.data.views[2].note:(this.slug==='taubman'?TAUBMAN[2]:this.zone.note);this.listParts();
    };
    this.find('.hb-locator').onclick=()=>this.load(this.slug,this.stage<2?this.lastDetail:1);
    const [minus,plus,fit]=this.root.querySelectorAll('.hb-zoom button');
    minus.onclick=()=>vp()?.zoom(1/1.22);plus.onclick=()=>vp()?.zoom(1.22);fit.onclick=()=>this.refit();this.camera.onchange=()=>this.refit();
    this.find('.hb-refselect').onchange=()=>this.updateRef();this.find('.hb-image-open').onclick=()=>this.expand();
    this.find('.hb-contacts').ontoggle=e=>{if(e.currentTarget.open)this.loadContacts();};
    this.find('.hb-contacts select').onchange=async e=>{
      if(e.target.value==='')return;
      const vp=this.viewport,id=Number(e.target.value),p=vp.building.parts[id];
      if(!vp.visibleIds.has(id)&&this.stage===0)await this.load(this.slug,5);
      if(!vp.visibleIds.has(id)){vp.sectioned=false;vp.section=100;this.find('.hb-peel input').checked=false;this.find('.hb-cut input').value=100;vp.layerOff.delete(p.layer);this.root.querySelector('.hb-layerchecks input[value="'+p.layer+'"]').checked=true;vp.refresh();this.listParts();}
      vp.select(id);
    };
  }
  async load(slug,stage,requestedVariant){
    const ticket=++this.token,same=this.slug===slug;
    if(!same)this.variant=null;
    if(requestedVariant!=null)this.variant=requestedVariant;
    this.slug=slug;this.stage=stage;if(stage>=2)this.lastDetail=stage;
    this.picker.value=slug;this.record=this.catalog.find(c=>c.slug===slug);
    this.find('.hb-byline').textContent=[this.record.architect,this.record.location].join('  ·  ');
    this.stageButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));
    if(!same){this.status.hidden=false;this.status.textContent='Loading building model…';}
    try{
      const [caseFile,zoneFile]=await Promise.all([import('./cases/'+slug+'.js'),import('./zones/'+slug+'.js')]);
      if(ticket!==this.token)return;
      const main=caseFile.default,zoneBase=zoneFile.default;
      const variants=(main.variants||[]).filter(v=>v.id!=='developed');
      const selected=variants.find(v=>v.id===this.variant)||variants[0];this.variant=selected?.id||null;
      const data=selected?{...main,...selected}:main;
      const zone={...zoneBase,...(zoneBase.variants?.[this.variant]||{})};
      this.find('.hb-variant span').textContent=slug==='artists-ateliers'?'Building':'Assembly';
      const sub=this.find('.hb-variant select');sub.replaceChildren();this.find('.hb-variant').hidden=variants.length<2;
      for(const v of variants)sub.add(new Option(v.title,v.id));if(selected)sub.value=selected.id;
      if(!this.viewport){this.viewport=new ModelViewport(this.find('.hb-screen'),p=>{this.inspect(p);this.onChange();});this.locator=new BuildingLocator(this.find('.hb-locator'));}
      const changed=this.viewport.open(data,zone,slug+'~'+(this.variant||''));
      if(changed&&this.initialUnit&&this.viewport.building.panelUnits.includes(this.initialUnit)){this.viewport.unit=this.initialUnit;this.viewport.pinned=true;}
      this.initialUnit=null;this.data=data;this.zone=zone;
      this.find('.hb-system').textContent=data.system;this.find('.hb-zonebar strong').textContent=zone.label;
      this.viewport.setStage(stage,!changed);this.find('.hb-zone-map').hidden=stage!==2;this.find('.hb-zone-map').textContent='Whole building zoning';this.camera.value='iso';this.find('.hb-cut input').value=100;
      this.find('.hb-context input').checked=this.viewport.showContext;this.find('.hb-context').hidden=stage===0;
      this.find('.hb-peel input').checked=this.viewport.sectioned;this.find('.hb-peel').hidden=stage<3;
      this.find('.hb-basischeck input').checked=this.viewport.confirmedOnly;
      this.find('.hb-locator span').textContent=stage<2?'Open façade zone':'Building / selected unit';
      this.find('.hb-locator').setAttribute('aria-label',stage<2?'Open registered façade zone':'Locate zone on whole building');
      this.find('.hb-reading h3').textContent=stage===2?zone.label:STAGE_TITLES[stage];
      const view=data.views[stage];
      const text=slug==='taubman'?TAUBMAN[stage]:(zone.captions?.[stage]||(stage<2?view.note+' '+TEACHING[stage]:stage===2?zone.note:TEACHING[stage]));
      this.find('.hb-note').textContent=text;
      const source=this.find('.hb-viewsource');source.replaceChildren();
      if(slug==='taubman')source.append(external('Course lecture · slides 17–35',LECTURE));
      else if(stage<2){const src=data.sources[view.source??0];if(src?.url)source.append(external(src.label,src.url));}
      else if(zone.source)source.append(external('Zone drawing or project record',zone.source));
      if(changed){
        this.locator.draw(this.viewport);this.find('.hb-scope').textContent=zone.note;
        for(const input of this.root.querySelectorAll('.hb-layerchecks input'))input.checked=true;
        const sourceList=this.find('.hb-sources ul');sourceList.replaceChildren();const links=new Map(data.sources.map(s=>[s.url,s.label]));
        links.set(zone.source,links.get(zone.source)||'Detailed zone source');
        for(const p of this.viewport.building.zoneParts){if(p.spec.source&&!links.has(p.spec.source))links.set(p.spec.source,'Component reference · '+p.assembly);}
        links.set(this.record.folder,'Course drawings and photographs');
        for(const [url,label] of links){if(!url)continue;const li=el('li');li.append(external(label,url));sourceList.append(li);}
        this.evidence=data.evidence||this.record.evidence;const ref=this.find('.hb-refselect');ref.replaceChildren();
        this.evidence.forEach((r,i)=>ref.add(new Option(r.title,i)));
        const unitPick=this.find('.hb-assemblypick select');unitPick.replaceChildren();
        for(const id of this.viewport.building.panelUnits)unitPick.add(new Option(id,id));
      }
      const unitPick=this.find('.hb-assemblypick select');unitPick.value=this.viewport.unit;
      const keys=slug==='taubman'?['girts','facade','field-elevation','panels','layer','clip']:(data.initialRefs||this.record.initialRefs);
      const refIndex=this.evidence.findIndex(r=>r.key===keys[stage]);
      this.find('.hb-refselect').value=String(Math.max(0,refIndex));this.updateRef();this.listParts();this.locator.draw(this.viewport);
      this.status.hidden=this.viewport.visibleIds.size>0;this.onChange();
    }catch(e){if(ticket===this.token){this.status.hidden=false;this.status.textContent='Model could not load. '+e.message;console.error(slug,e);}}
  }
  listParts(){
    const vp=this.viewport,pick=this.find('select[aria-label="Identify a zone or component"]');pick.replaceChildren(new Option('Select in model or choose a component',''));
    const available=vp.building.parts.filter(p=>vp.visibleIds.has(p.id));
    this.status.hidden=available.length>0;if(!available.length)this.status.textContent='No components match these layers and dimension sources. Adjust Model layers below.';
    const list=available.filter(p=>p.scope==='zone').sort((a,b)=>Number(b.unit===vp.unit)-Number(a.unit===vp.unit)||a.id-b.id);
    const seen=new Set();
    for(const p of [...list,...available.filter(p=>p.scope!=='zone')]){
      const label=p.unit?p.unit+' · '+p.name:p.name,key=p.scope+' '+label;if(seen.has(key))continue;seen.add(key);pick.add(new Option(label,p.id));
    }
    const part=vp.selected==null?null:vp.building.parts[vp.selected];this.inspect(part&&vp.visibleIds.has(part.id)?part:null);
  }
  inspect(p){
    const box=this.find('.hb-inspector'),label=this.find('.hb-part'),pick=this.find('select[aria-label="Identify a zone or component"]');
    this.find('.hb-isolate').disabled=!p;this.find('.hb-isolate').textContent=this.viewport?.isolated?'Return to assembly':'Isolate part';
    box.hidden=!p&&this.stage<2;label.hidden=!p;
    this.find('.hb-inspector .hb-caption').textContent=p?'Selected component':'Installed unit';
    this.find('.hb-contacts').hidden=!p||p.scope!=='zone';
    this.find('.hb-contacts').open=false;
    if(this.viewport?.unit){this.find('.hb-assemblypick select').value=this.viewport.unit;this.locator?.drawUnit(this.viewport);}
    if(!p){
      pick.value='';if(box.hidden)return;
      const b=this.viewport.building.unitBounds(this.viewport.unit);
      this.find('.hb-inspector strong').textContent=this.viewport.unit;
      this.find('.hb-membership').textContent='In '+this.zone.label;
      this.find('.hb-size').textContent='Modeled width '+dim(b.hi[0]-b.lo[0])+', height '+dim(b.hi[1]-b.lo[1])+'.';
      this.find('.hb-evidence').textContent='Select a component to inspect its material dimensions and source.';
      return;
    }
    if(!Array.from(pick.options).some(o=>o.value===String(p.id)))pick.add(new Option((p.unit?p.unit+' · ':'')+p.name,p.id));
    pick.value=String(p.id);label.textContent=p.name;this.find('.hb-inspector strong').textContent=p.name;
    this.find('.hb-membership').textContent=[p.unit,LAYERS[p.layer]].filter(Boolean).join('  ·  ');
    this.find('.hb-size').textContent=p.spec?.size||'Whole-building geometry. Read the project drawings for dimensions and member sizes.';
    const evidence=this.find('.hb-evidence');evidence.replaceChildren();
    if(p.spec){evidence.append(p.spec.basis==='drawing'&&!p.verified?'Project record · some dimensions indicative':BASES[p.spec.basis]);if(p.spec.source)evidence.append(' · ',external('Source',p.spec.source));}
  }
  loadContacts(){
    const vp=this.viewport,part=vp?.building?.parts[vp.selected];if(!part)return;
    const list=contacts(vp.building,part).filter(q=>!vp.confirmedOnly||q.verified);
    const select=this.find('.hb-contacts select');select.replaceChildren(new Option(list.length?'Choose a neighboring component':'No contact within tolerance',''));
    for(const q of list)select.add(new Option(q.unit+' · '+q.name,q.id));
  }
  refit(){
    if(!this.viewport||!this.zone)return;
    const z=this.zone,dir={elevation:[z.outward[0],0,z.outward[1]],edge:[z.along[0],.035,z.along[1]],inside:[-z.outward[0],.14,-z.outward[1]],top:[0,1,0]};
    this.viewport.fit(dir[this.camera.value]||null);
  }
  updateRef(){
    const ref=this.evidence[Number(this.find('.hb-refselect').value)];if(!ref)return;
    this.ref=ref;const img=this.find('.hb-reference img');img.alt=ref.title;img.src=ref.src?new URL(ref.src,base):new URL('../'+this.slug+'/assets/'+ref.file,base);
    const cap=this.find('figcaption');cap.replaceChildren();
    if(ref.url)cap.append(external('Open original',ref.url));
    cap.append(el('span','',fmt(ref.kind)));
  }
  expand(){
    const dlg=el('dialog','hb-dialog');const top=el('div','hb-dialogtop');top.append(el('strong','',this.ref.title),button('Close',()=>dlg.close()));
    const img=el('img');img.src=this.find('.hb-reference img').src;img.alt=this.ref.title;
    const foot=el('p','',fmt(this.ref.credit));if(this.ref.url)foot.append('  ',external('Open original',this.ref.url));
    dlg.append(top,img,foot);document.body.append(dlg);dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});dlg.showModal();
  }
  destroy(){this.token++;this.locator?.destroy();this.viewport?.destroy();this.root.remove();}
}
