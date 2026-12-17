'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const h = value => String(value??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const icon = () => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 18 6 M10 6h8v8"/></svg>';
const navNames={about:'About Studio',morphology:'Morphology',enclosure:'Enclosure',energy:'Energy',programsite:'Program/Site',synthesis:'Final Synthesis & Analysis',work:'Student Work'};
function enclosurePrecedents(groups) {
  const categories = groups.map(group => {
    const cards = group.cases.map(project => `
      <a class="casecard projectcard" href="${h(project.url)}">
        <img src="${h(project.cover)}" alt="" loading="lazy">
        <div class="casebody"><strong>${h(project.title)}</strong><br><small>${h(project.location)}</small></div>
      </a>`).join('');
    return `<section><h3>${h(group.category)}</h3><div class="casegrid">${cards}</div></section>`;
  }).join('');
  return `<section class="below" aria-labelledby="enclosure-precedent-title">
    <div class="ml-directory-title"><h2 id="enclosure-precedent-title">Precedent work</h2></div>
    ${categories}
  </section>`;
}
function courseScreen(k){
 const c=window.COURSE[k];const notes=k==='work'?'<section class="below"><div class="sectionhead"><h2>Student projects and cases</h2></div><div class="casegrid">'+window.COURSE.projects.map(p=>'<article class="casecard projectcard"><a href="'+h(p.url)+'" target="_blank" rel="noopener"><img src="'+h(p.image)+'" alt="'+h(p.alt)+'" loading="lazy"></a><div class="casebody"><small>'+h(p.status)+'</small><h3>'+h(p.name)+'</h3><strong>'+h(p.author)+'</strong><p>'+h(p.description)+'</p><div class="reviewlinks"><a href="'+h(p.url)+'" target="_blank" rel="noopener">Open model</a>'+(p.film?'<a href="'+h(p.film)+'" target="_blank" rel="noopener">Film studio</a>':'')+'</div></div></article>').join('')+'</div></section>':'';
 $('#coursePage').innerHTML='<section class="courseintro"><p class="crumb">ARC 3114 <span>/</span> Integrated Design III</p><h1>'+h(k==='synthesis'?navNames.synthesis:c.title)+'</h1><p class="lede">'+h(c.intro)+'</p></section><div class="coursebody '+(!c.image?'noimg':'')+'"><div><p>'+h(c.body)+'</p><div class="courseactions">'+(k==='about'?'<a class="outline" href="#morphology">Open Morphology</a>':'')+c.links.map(a=>'<a class="outline" href="'+h(a.url)+'" target="_blank" rel="noopener">'+h(a.label)+' '+icon('external')+'</a>').join('')+'</div></div>'+(c.image?'<img src="'+h(c.image)+'" alt="'+h(c.alt)+'">':'')+'</div>'+notes;
 if(c.precedentGroups){
  $('#coursePage .courseintro').insertAdjacentHTML('afterend', enclosurePrecedents(c.precedentGroups));
 }
 if(k==='enclosure'){
  const host=$('#coursePage');
  import('./enclosure/atlas/directory-3f2dbd1c7b.js').then(module=>{if(location.hash==='#enclosure')module.mount(host,c)}).catch(()=>{});
 }
 if(k==='programsite'){
  const site=document.createElement('iframe');
  site.id='districtStudy';
  site.title='Kerrytown site analysis';
  site.src='site-analysis.html?v=2eda13ced7';
  site.style.cssText='display:block;width:100%;height:620px;border:0;margin:24px 0';
  $('#coursePage .courseintro').after(site);
 }
}
const morphMenu=$('#morphMenu'),morphTrigger=$('#morphTrigger'),morphOptions=$('#morphOptions');
let openedByHover=false;
function showMorphMenu(open){
 morphOptions.hidden=!open;
 morphTrigger.setAttribute('aria-expanded',String(open));
 if(!open)openedByHover=false;
}
morphMenu.addEventListener('pointerenter',event=>{
 if(event.pointerType==='mouse' && morphOptions.hidden){showMorphMenu(true);openedByHover=true;}
});
morphMenu.addEventListener('pointerleave',event=>{
 if(event.pointerType==='mouse' && !morphOptions.contains(document.activeElement))showMorphMenu(false);
});
morphTrigger.addEventListener('click',()=>{
 if(openedByHover){openedByHover=false;return;}
 showMorphMenu(morphOptions.hidden);
});
morphTrigger.addEventListener('keydown',event=>{
 if(event.key==='ArrowDown'){
  event.preventDefault();openedByHover=false;showMorphMenu(true);morphOptions.querySelector('a').focus();
 }
});
morphMenu.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
  event.preventDefault();showMorphMenu(false);morphTrigger.focus();
 }
});
morphMenu.addEventListener('focusout',event=>{
 if(!morphMenu.contains(event.relatedTarget))showMorphMenu(false);
});
document.addEventListener('pointerdown',event=>{
 if(!morphMenu.contains(event.target))showMorphMenu(false);
});
morphOptions.addEventListener('click',event=>{
 if(event.target.closest('a')){showMorphMenu(false);morphTrigger.focus({preventScroll:true});}
});
$('.skip').addEventListener('click',event=>{
 event.preventDefault();const main=$('#main-content');main.focus();main.scrollIntoView({block:'start'});
});
const topLink=$('.site-footer a');
if(topLink){
 topLink.href='#top';
 topLink.textContent='Back to top';
 topLink.removeAttribute('target');
 topLink.onclick=event=>{
  event.preventDefault();
  $('.skip')?.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
 };
}
function route() {
 const physical = Number(document.documentElement.dataset.precedent || 0);
 const raw = location.hash.slice(1) || (physical ? 'precedent-' + String(physical).padStart(2,'0') : 'about');
 if (raw === 'work') { location.replace('/teaching/id3/#collection'); return; }
 const match = /^precedent-(0?[1-9]|[1-3][0-9]|4[0-2])(?:-(path|review|lateral|cut(?:-[0-9]+)?))?$/.exec(raw);
 const retired = ['studies', 'guide', 'records', 'load-paths', 'precedents'];
 const hash = retired.includes(raw) ? (raw === 'precedents' ? 'atlas' : 'structure') : raw;
 if (match && physical !== Number(match[1])) {
  location.replace(new URL(AtlasPages.link(Number(match[1]),match[2]),document.baseURI));
  return;
 }
 if (physical && !match) {
  location.replace(new URL('index.html#'+hash,document.baseURI));
  return;
 }
 const key = Object.hasOwn(navNames,hash) ? hash : 'morphology';
 const program = hash==='program-organization' || hash==='program-boxes';
 const section = key==='morphology' ? (program?'program-organization':'structure') : key;
 $$('#mainNav a').forEach(a => {
  if (a.hash==='#'+section) a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 morphMenu.classList.toggle('is-current',key==='morphology');
 showMorphMenu(false);
 $('#atlasPage').hidden=key!=='morphology';
 $('#coursePage').hidden=key==='morphology';
 if (key==='morphology') {
  $('#districtStudy')?.remove();
  const known=['structure','morphology','structure-lectures','program-organization','program-boxes','atlas','model-review'];
  window.AtlasUI.show(match||known.includes(hash)?hash:'structure');
 } else {
  window.AtlasUI.leave();
  courseScreen(key);
  document.title=navNames[key]+' | Integrated Design III';
 }
 window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',route);
route();
