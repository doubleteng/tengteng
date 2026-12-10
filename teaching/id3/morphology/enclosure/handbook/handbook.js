import {Viewport} from './viewport.js';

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
  root.innerHTML=`<header class="hb-heading"><div><p class="hb-course">Integrated Design III <span>/</span> Design handbook</p><h1>Enclosure</h1><p class="hb-intro">Explore how a façade breaks into panels, how the layers meet, and where the assembly connects to the structure.</p></div><button type="button" class="hb-compare" aria-pressed="false">Compare cases</button></header>
    <div class="hb-workspace"></div>
    <section class="hb-index"><div class="hb-indexhead"><div><p class="hb-caption">Case studies</p><h2>Building index</h2></div><div class="hb-filters"><label>Find a building<input type="search" placeholder="Name, architect or location"></label><label>Façade family<select><option value="">All systems</option></select></label></div></div><p class="hb-count" aria-live="polite"></p><div class="hb-cards"></div></section>`;
  let catalog;
  try{catalog=await catalogTask;}catch(e){root.append(el('p','hb-error',e.message));return;}
  if(disposed)return;
  const bySlug=new Map(catalog.map(x=>[x.slug,x]));
  const stageFrom=id=>STAGE_ID.indexOf(id);
  const query=new URL(location.href).searchParams;
  const initial=bySlug.has(query.get('facade'))?query.get('facade'):'spiez';
  const compareSlug=query.get('compare');
  const workspace=$(root,'.hb-workspace'),compareButton=$(root,'.hb-compare');
  function updateLocation(){
    const u=new URL(location.href);
    if(!controls[0] || u.hash!=='#enclosure')return;
    u.searchParams.set('facade',controls[0].slug);u.searchParams.set('view',STAGE_ID[controls[0].stage]);
    for(const [idx,key] of [[0,'unit'],[1,'unit2']]){const id=controls[idx]?.variant;if(id)u.searchParams.set(key,id);else u.searchParams.delete(key);}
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
    controls.push(p);p.load(slug,stage,query.get(controls.length===1?'unit':'unit2'));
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

class Panel {
  constructor(parent,catalog,onChange,focus){
    this.catalog=catalog;this.onChange=onChange;this.root=el('article','hb-panel');this.token=0;this.stage=1;
    this.root.innerHTML=`<header class="hb-project"><div class="hb-project-id"><label class="hb-caption">Building<select class="hb-picker" aria-label="Choose a building"></select></label><p class="hb-byline"></p><label class="hb-variant" hidden><span>Assembly</span> <select aria-label="Select a building or assembly type"></select></label></div><span class="hb-system"></span></header>
    <div class="hb-stages" role="group" aria-label="Model views"></div>
    <div class="hb-inspect">
      <div class="hb-modelcol"><div class="hb-screen"><div class="hb-status" role="status">Loading model…</div><div class="hb-part" aria-live="polite" hidden></div></div>
      <div class="hb-tools"><label>Camera<select class="hb-camera"><option value="iso">Axonometric</option><option value="front">Front</option><option value="back">Back</option><option value="left">Left</option><option value="right">Right</option><option value="top">Plan</option></select></label>
      <div class="hb-zoom" role="group" aria-label="Zoom"><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Zoom in">+</button><button type="button">Fit</button></div>
      <label class="hb-frame"><input type="checkbox">Reveal structure</label><label class="hb-cut">Section cut<input aria-label="Section cut" type="range" min="1" max="100" value="100"></label></div>
      <div class="hb-zones" hidden aria-label="Façade zone colours"></div><div class="hb-legend" hidden><label>Identify a zone or component<select aria-label="Identify a zone or component"></select></label><button class="hb-isolate" type="button" disabled>Isolate part</button></div><p class="hb-gesture">Drag to orbit · Shift-drag to pan · Scroll to zoom · Select a component to identify it</p></div>
      <aside class="hb-reading"><p class="hb-caption">Model notes</p><h3></h3><p class="hb-note"></p><div class="hb-viewsource"></div>
      <figure class="hb-reference"><label>Drawing or photograph<select class="hb-refselect"></select></label><button class="hb-image-open" type="button" aria-label="Enlarge reference"><img alt=""></button><figcaption></figcaption></figure></aside>
    </div><details class="hb-sources"><summary>Project sources</summary><ul></ul></details>`;
    this.root.addEventListener('focusin',focus);this.root.addEventListener('pointerdown',focus);
    parent.append(this.root);this.find=sel=>$(this.root,sel);
    this.status=this.find('.hb-status');this.picker=this.find('.hb-picker');this.camera=this.find('.hb-camera');
    for(const c of [...catalog].sort((a,b)=>a.title.localeCompare(b.title)))this.picker.add(new Option(c.title,c.slug));
    this.picker.onchange=()=>this.load(this.picker.value,this.stage);
    this.find('.hb-variant select').onchange=e=>{this.variant=e.target.value;this.load(this.slug,this.stage);};
    this.find('.hb-isolate').onclick=()=>{this.find('.hb-cut input').value=100;this.viewport?.clip(100);this.viewport?.isolate();this.find('.hb-isolate').textContent=this.viewport?.isolated?'Show whole model':'Isolate part';};
    this.stageButtons=STAGES.map((s,i)=>{const b=button(s,()=>this.load(this.slug,i),'hb-stage');this.find('.hb-stages').append(b);return b;});
    this.find('.hb-cut input').oninput=e=>this.viewport?.clip(Number(e.target.value));
    const [minus,plus,fit]=this.root.querySelectorAll('.hb-zoom button');
    minus.onclick=()=>this.viewport?.zoom(1/1.22);plus.onclick=()=>this.viewport?.zoom(1.22);fit.onclick=()=>this.refit();
    this.camera.onchange=()=>this.refit();
    this.find('.hb-frame input').onchange=()=>{this.draw();this.refit();};
    this.find('.hb-legend select').onchange=e=>this.viewport?.select(e.target.value===''?null:Number(e.target.value));
    this.find('.hb-refselect').onchange=()=>this.updateRef();
    this.find('.hb-image-open').onclick=()=>this.expand();
  }
  async load(slug,stage,variant){
    const ticket=++this.token;
    if(this.slug!==slug)this.variant=variant||null;
    this.slug=slug;this.stage=stage;this.picker.value=slug;
    this.record=this.catalog.find(c=>c.slug===slug);
    this.find('.hb-byline').textContent=[this.record.architect,this.record.location].join('  ·  ');
    this.stageButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));
    this.status.hidden=false;this.status.textContent='Loading model…';this.find('.hb-part').hidden=true;
    this.onChange();
    try{
      const main=(await import('./cases/'+slug+'.js')).default;
      if(ticket!==this.token)return;
      const variants=main.variants||[], selected=variants.find(v=>v.id===this.variant)||variants[0];
      this.variant=selected?.id||null;this.onChange();
      this.find('.hb-variant span').textContent=slug==='artists-ateliers'?'Building':slug==='calgary-library'?'Model scope':'Assembly';
      const data=selected?{...main,...selected}:main;
      const sub=this.find('.hb-variant select');sub.replaceChildren();this.find('.hb-variant').hidden=!variants.length;
      for(const v of variants)sub.add(new Option(v.title,v.id));if(selected)sub.value=selected.id;
      this.data=data;this.camera.value='iso';this.find('.hb-frame').hidden=data.frameOverlay===false||(stage!==1&&stage!==2);this.find('.hb-frame input').checked=false;this.find('.hb-cut input').value=100;
      this.find('.hb-system').textContent=data.system;
      const view=data.views[stage];
      this.find('.hb-reading h3').textContent=view.title;
      this.find('.hb-note').textContent=view.note;
      const src=data.sources[view.source??0],source=this.find('.hb-viewsource');source.replaceChildren();
      if(src?.url)source.append(external(src.label,src.url));
      const sourceList=this.find('.hb-sources ul');sourceList.replaceChildren();
      for(const s of data.sources){const li=el('li');li.append(external(s.label,s.url));sourceList.append(li);}
      const folder=el('li');folder.append(external('Course drawings and photographs',this.record.folder));sourceList.append(folder);
      const pick=this.find('.hb-refselect');pick.replaceChildren();
      this.evidence=data.evidence||this.record.evidence;
      for(const [index,ref] of this.evidence.entries())pick.add(new Option(ref.title,index));
      const refIndex=this.evidence.findIndex(x=>x.key===(data.initialRefs||this.record.initialRefs)[stage]);pick.value=String(Math.max(0,refIndex));
      this.updateRef();
      if(!this.viewport){
        this.viewport=new Viewport(this.find('.hb-screen'),p=>{const label=this.find('.hb-part');for(const b of this.find('.hb-zones').children)b.setAttribute('aria-pressed','false');label.hidden=!p;label.textContent=p?.name||'';this.find('.hb-isolate').disabled=!p;this.find('.hb-isolate').textContent='Isolate part';});
      }
      this.draw();
      this.status.hidden=true;
    }catch(error){
      if(ticket!==this.token)return;
      this.viewport?.clear();this.status.hidden=false;this.status.textContent='3D model unavailable. '+error.message;console.error(slug,STAGES[stage],error);
    }
  }
  draw(){
    if(!this.viewport||!this.data)return;
    const frame=this.find('.hb-frame input').checked;
    this.viewport.setModel(this.data,this.stage,frame);
    this.viewport.clip(Number(this.find('.hb-cut input').value));
    const zones=this.find('.hb-zones');zones.replaceChildren();zones.hidden=this.stage!==2;
    if(this.stage===2){
      const colors=new Map();
      for(const part of this.viewport.builder.parts){
        if(part.role==='structure')continue;
        if(!colors.has(part.color))colors.set(part.color,new Map());
        const names=colors.get(part.color);names.set(part.name,(names.get(part.name)||0)+1);
      }
      for(const [color,names] of colors){
        const sorted=[...names].sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
        const label=sorted[0].split(' · ')[0];
        const b=button(label,()=>{this.viewport.zone(color);for(const item of zones.children)item.setAttribute('aria-pressed',String(item.dataset.color===this.viewport.selectedZone));},'hb-zone');
        b.style.setProperty('--swatch',color);b.dataset.color=color;b.title=sorted.join(' · ');b.setAttribute('aria-pressed','false');zones.append(b);
      }
    }
    const legend=this.find('.hb-legend'),pick=legend.querySelector('select');
    legend.hidden=false;pick.replaceChildren(new Option('Select in the model or choose a part',''));
    const names=new Map();
    this.viewport.builder.parts.forEach((p,i)=>{ if(!names.has(p.name))names.set(p.name,i); });
    for(const [name,id] of names)pick.add(new Option(name,id));
  }
  refit(){
    const dir={front:[0,0,1],back:[0,0,-1],left:[-1,0,0],right:[1,0,0],top:[0,1,0]};
    this.viewport?.fit(dir[this.camera.value] || this.viewport?.modelDirection);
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
  destroy(){this.token++;this.viewport?.destroy();this.root.remove();}
}
