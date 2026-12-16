import {publications} from './publications.js?v=p1';
import {cases} from './catalog.js?v=p1';
import {gallery} from '../energy/gallery.js?v=build6';
const names=['Site','Program','Covered Market'];
const keys=['site','program','covered-market'];
const steps=[
 ['Urban Context','Building Placement','Public Space','Access & Grade'],
 ['Program Distribution','Room Layout','Circulation','Egress'],
 ['Site','Roof & Structure','Occupation','Access & Service']
];
const notes=[
 ['Site plan and surrounding blocks','Footprint and upper volumes','Open ground and shared spaces','Approach at the entrance level'],
 ['Floor uses and vertical order','Partitions and floor openings','Entrance and internal connections','Return to the public edge'],
 ['Setting and adjacent paths','Roof geometry and supporting elements','Ground beneath the canopy','Approach and service edges']
];
const url=id=>'https://lh3.googleusercontent.com/d/'+id+'=w800';
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const number=n=>String(n+1).padStart(2,'0');
export function mount(host,hash){
 const [,key,slug]=hash.split('/'),g=Math.max(0,keys.indexOf(key));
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
  const response=await fetch(new URL('./'+item.id+'.json?v=p1',import.meta.url),{signal:abort.signal});
  if(!response.ok)throw Error(response.status);
  const c=Object.assign(await response.json(),item);
  c.source ||= publications[c.id];
  if(abort.signal.aborted)return;
  document.title=item.title+' | '+names[g];
  const prev=list[(index+list.length-1)%list.length],next=list[(index+1)%list.length];
  const buttons=(a,attr)=>a.map((name,i)=>'<button type="button" data-'+attr+'="'+i+'">'+(attr==='step'?'<small>'+number(i)+'</small> ':'')+name+'</button>').join('');
  root.querySelector('[role=status]').remove();
  root.insertAdjacentHTML('beforeend','<div class="ps-steps">'+buttons(steps[g],'step')+'</div>'+
   '<div class="ps-layout"><div class="ps-view"><div class="ps-bar">'+buttons(['Perspective','Axon','Plan'],'view')+
   '<select aria-label="Visible level"><option value="-1">Auto · by step</option><option value="-2">Whole building</option>'+c.levels.map((l,i)=>'<option value="'+i+'">'+esc(l.name.split(' · ')[0])+'</option>').join('')+'</select><button data-roof>Hide roof</button></div>'+
   '<div class="ps-stage"><canvas aria-label="'+esc(c.title)+' interactive building model"></canvas><span class="ps-tag"></span></div></div>'+
   '<aside><h2></h2><p>'+esc(c.note)+'</p><ol>'+c.levels.map((l,i)=>'<li><button type="button" data-level="'+i+'">'+esc(l.name)+'</button></li>').join('')+'</ol><figure><img referrerpolicy="no-referrer" alt=""><figcaption></figcaption></figure></aside></div>'+
   '<p class="ps-limit">Drawing-based study · '+((c.images[3].length||c.id===7)?'Floor heights, roof profiles and assemblies are approximate.':'No section in this set. Heights and roof geometry are inferred.')+' '+(g===1?'Route diagrams indicate spatial relationships only. They do not establish safe egress.':g===0?'Site alignment and approach are schematic.':'Support spacing and access are schematic.')+'</p>'+
   '<div class="hb-sources">'+(c.id===7?'<a href="https://cdn.archilovers.com/projects/523e2654-1088-4628-816c-60866798ec92.pdf#page=7" target="_blank" rel="noopener">Helen &amp; Hard · Sections and rib details ↗</a>':'')+(c.source?'<a target="_blank" rel="noopener" href="'+esc(c.source)+'">Project publication ↗</a>':'')+'<a target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/'+c.folder+'">Drawing archive ↗</a></div>'+
   '<nav class="ps-next"><a href="'+base+'/'+prev.slug+'">← '+esc(prev.title)+'</a><a href="'+base+'/'+next.slug+'">'+esc(next.title)+' →</a></nav>');
  gallery(root,c);
  const section=c.images[3][0]?.split('|')[0],entry=[1,3,4,7,11,23].includes(c.id)?1:0;
  let current=0;
  function reference(){
   const level=c.levels[+root.querySelector('select').value]||c.levels[entry];
   const id=(g===0&&current===0||g===2&&current===0?c.context:current===1&&g===2?section:current===3&&g===0?section:level.drawing)||c.images[4].at(-1).split('|')[0];
   const caption=c.images.flat().find(v=>v.startsWith(id+'|'))?.split('|')[1]||'Plan';
   root.querySelector('figcaption').textContent=caption;
   const img=root.querySelector('figure img');img.src=url(id);img.alt=caption;
  }
  function set(i){
   current=i;
   root.querySelectorAll('[data-step]').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
   root.querySelector('aside h2').textContent=notes[g][i];reference();model?.set(i);
  }
  root.querySelectorAll('[data-step]').forEach((b,i)=>b.onclick=()=>set(i));
  const select=root.querySelector('select');
  select.addEventListener('change',reference);
  root.querySelectorAll('[data-level]').forEach((b,i)=>b.onclick=()=>{
   select.value=+select.value===i?'-1':String(i);select.dispatchEvent(new Event('change'));
  });
  set(0);
  try{
   const {viewer}=await import('./model.js?v=p1');
   if(abort.signal.aborted)return;
   model=viewer(root,c,g);model.set(current);
  }catch(err){
   console.error(err);root.querySelector('.ps-stage').innerHTML='<p>3D unavailable. The original drawings are shown below.</p>';
  }
 }
 open().catch(err=>{if(!abort.signal.aborted){console.error(err);root.querySelector('[role=status]')?.replaceChildren('Unable to load drawings. Reload to try again.');}});
 return ()=>{abort.abort();model?.destroy();root.remove();};
}
