import {publications} from './publications.js?v=p1';
import {cases} from './catalog.js?v=p1';
import {gallery} from '../energy/gallery.js?v=build6';
const names=['Site','Program','Canopy'];
const keys=['site','program','canopy'];
const steps=[
 ['Urban Context','Building Placement','Public Space','Access & Grade'],
 ['Program Distribution','Room Layout','Circulation','Egress'],
 ['Site Integration','Circulation & Coverage','Structural System','Tectonics']
];
const url=id=>'https://lh3.googleusercontent.com/d/'+id+'=w800';
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const number=n=>String(n+1).padStart(2,'0');
export function mount(host,hash){
 const [,key,slug]=hash.replace('/covered-market','/canopy').split('/'),g=Math.max(0,keys.indexOf(key));
 const list=cases.filter(p=>p.groups.includes(g)),index=list.findIndex(p=>p.slug===slug);
 const base='#programsite/'+keys[g],item=list[index];
 const root=document.createElement('section');root.className='hb ps';host.replaceChildren(root);
 const crumb='<div class="ps-over">Program &amp; Site &nbsp; / &nbsp; <a href="'+base+'">'+names[g]+'</a></div>';
 if(!item){
  document.title=names[g]+' | Integrated Design III';
  root.innerHTML='<div class="ps-over">Program &amp; Site</div><h1>'+names[g]+'</h1><div class="ps-grid">'+list.map((p,i)=>
   '<a class="ps-card" href="'+base+'/'+p.slug+'"><img alt="" referrerpolicy="no-referrer" loading="'+(i<4?'eager':'lazy')+'" src="'+url(p.cover)+'"><div><small>'+number(i)+'</small><strong>'+esc(p.title)+'</strong><span>'+esc(p.info)+'</span></div></a>').join('')+'</div>'+
   (g===0?'<h2>Kerrytown</h2><iframe id="districtStudy" loading="lazy" title="Kerrytown site analysis" src="site-analysis.html?v=2eda13ced7"></iframe>':'');
  return ()=>root.remove();
 }
 const abort=new AbortController();let model;
 root.innerHTML=crumb+'<h1>'+esc(item.title)+'</h1><p class="ps-info">'+esc(item.info)+'</p><p role="status">Loading drawings…</p>';
 async function open(){
  const response=await fetch(new URL('./'+item.id+'.json?v=sheets5',import.meta.url),{signal:abort.signal});
  if(!response.ok)throw Error(response.status);
  const c=Object.assign(await response.json(),item);
  c.source ||= publications[c.id];
  if(abort.signal.aborted)return;
  document.title=item.title+' | '+names[g];
  const prev=list[(index+list.length-1)%list.length],next=list[(index+1)%list.length];
  const buttons=(a,attr)=>a.map((name,i)=>'<button type="button" data-'+attr+'="'+i+'">'+(attr==='step'?'<small>'+number(i)+'</small> ':'')+name+'</button>').join('');
  root.querySelector('[role=status]').remove();
  root.insertAdjacentHTML('beforeend','<div class="ps-steps">'+buttons(steps[g],'step')+'</div>'+
   '<div class="ps-layout"><div class="ps-view"><div class="ps-bar"></div><div class="ps-stage" aria-label="'+esc(c.title)+'"><span class="ps-tag">Loading drawing…</span></div></div>'+
   '<aside><h2></h2><p class="ps-lead"></p><div class="ps-list"></div><div class="ps-read" aria-live="polite"></div></aside></div>'+
   '<div class="ps-limit"></div>'+
   '<div class="hb-sources">'+(c.id===7?'<a href="https://cdn.archilovers.com/projects/523e2654-1088-4628-816c-60866798ec92.pdf#page=7" target="_blank" rel="noopener">Helen &amp; Hard · Sections and rib details ↗</a>':'')+(c.source?'<a target="_blank" rel="noopener" href="'+esc(c.source)+'">Project publication ↗</a>':'')+'<a target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/'+c.folder+'">Drawing archive ↗</a></div>'+
   '<nav class="ps-next"><a href="'+base+'/'+prev.slug+'">← '+esc(prev.title)+'</a><a href="'+base+'/'+next.slug+'">'+esc(next.title)+' →</a></nav>');
  gallery(root,c);
  let current=0;
  function set(i){
   current=i;
   root.querySelectorAll('[data-step]').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
   model?.set(i);
  }
  root.querySelectorAll('[data-step]').forEach((b,i)=>b.onclick=()=>set(i));
  set(0);
  try{
   const [module,data]=await Promise.all([g===2?import('./canopy.js?v=sheets5'):import('./plan.js?v=sheets5'),
    g!==2?null:fetch(new URL('./plates/'+item.id+'.bin',import.meta.url),{signal:abort.signal}).then(r=>{
     if(!r.ok)throw Error('Drawing '+r.status);
     return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
    })]);
   if(abort.signal.aborted)return;
   model=module.viewer(root,c,g,data);model.set(current);
  }catch(err){
   if(!abort.signal.aborted){console.error(err);root.querySelector('.ps-stage').innerHTML='<p>Viewer unavailable. Original drawings appear below.</p>';}
  }
 }
 open().catch(err=>{if(!abort.signal.aborted){console.error(err);root.querySelector('[role=status]')?.replaceChildren('Unable to load drawings. Reload to try again.');}});
 return ()=>{abort.abort();model?.destroy();root.remove();};
}
