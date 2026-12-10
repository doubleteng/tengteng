const entries = await fetch(new URL('./catalog.json', import.meta.url)).then(response => {
  if (!response.ok) throw Error('The enclosure directory could not be loaded.');
  return response.json();
});
const families = [...new Set(entries.map(entry => entry.category))];
const remembered = new Map();
let activeUrl = 'enclosure/taubman/';
function node(tag, name = '', label = '') {
  const element = document.createElement(tag);
  element.className = name;
  if (label) element.textContent = label;
  return element;
}
function link(label, href, name) {
  const a = node('a', name, label); a.href = href; return a;
}
export function mount(host, course) {
  if (location.hash !== '#enclosure') return;
  const header = node('header', 'ml-header');
  const heading = node('div'); heading.append(node('p','pw-kicker','Integrated Design III · Handbook'),node('h1','','Enclosure'));
  const intro = node('div','ml-intro'); intro.append(node('p','','Follow a wall from its façade zones to a transportable unit, through the assembly and back to the primary structure.'));
  for (const ref of course.links) intro.append(link(ref.label,ref.url,'abutton'),document.createTextNode(' '));
  header.append(heading,intro);
  const directoryHead=node('div','ml-directory-title'), browse=link('Browse all '+entries.length+' projects','#enclosure','');
  directoryHead.append(node('h2','','Precedent work'),browse);
  const groups=node('div','ml-groups');groups.setAttribute('aria-label','Precedents by enclosure system');
  const section=node('section','ml-case');
  const caseHead=node('div','ml-casehead'), headingBox=node('div'), meta=node('small'),title=node('h2');
  const full=link('Full project','#enclosure','abutton'); headingBox.append(meta,title);caseHead.append(headingBox,full);
  const mountPoint=node('div','enc-frame');section.append(caseHead,mountPoint);
  const all=node('section','enc-all');all.hidden=true;
  const results=node('div','acards'), controls=node('div','aFilters'), search=node('input'), select=node('select'), none=node('p','aNoResult','No projects match this search.');
  search.type='search';search.placeholder='Project, architect or location';search.setAttribute('aria-label','Search enclosure projects');
  select.setAttribute('aria-label','Enclosure system');
  for(const label of ['All enclosure systems',...families])select.add(new Option(label,label));
  controls.append(select,search);all.append(node('h2','','All enclosure precedents'),controls,results);
  const cards=new Map();
  function display(item){
    activeUrl=item.url;remembered.set(item.category,item.url);full.href=item.url;meta.textContent=item.architect+' · '+item.location;title.textContent=item.title;
    for(const [key,{button,group,image,selector}] of cards){
      const active=item.category===key;button.setAttribute('aria-pressed',String(active));group.classList.toggle('is-active',active);
      if(active){image.src=item.cover;selector.value=item.url;}
    }
    const frame=node('iframe');frame.title=item.title+' · interactive enclosure model, four stages and project evidence';frame.allowFullscreen=true;
    frame.style.cssText='display:block;width:100%;height:900px;border:0';frame.src=item.url;mountPoint.replaceChildren(frame);
    // Reuse the project page in the handbook. Its links, real geometry and evidence
    // stay available in both locations, while the host supplies the heading here.
    frame.addEventListener('load',()=>{
      const doc=frame.contentDocument;if(!doc||!frame.isConnected)return;
      const css=doc.createElement('style');css.textContent='.mast,.project-head{display:none!important}.width{width:100%!important;max-width:none!important;margin:0 auto!important}main.width{padding:0!important}.stages{margin-top:0!important}.evidence{margin-bottom:0!important}body{overflow-x:hidden}';doc.head.append(css);
      const fit=()=>{if(frame.isConnected)frame.style.height=Math.ceil(doc.querySelector('main').getBoundingClientRect().height+12)+'px'};
      const observer=new ResizeObserver(fit);observer.observe(doc.querySelector('main'));fit();
      frame.contentWindow.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
    },{once:true});
  }
  for(const category of families){
    const members=entries.filter(rec=>rec.category===category),picked=members.find(rec=>rec.url===remembered.get(category))||members[0];
    const group=node('article','ml-group');group.dataset.material=category;
    const papers=['var(--sun)','#f3d9cc','#dce5d8','#d7e4e5','#e5dfcf','#e9d8d0','#dce2ed'];
    group.style.setProperty('--card-paper',papers[families.indexOf(category)%papers.length]);
    const button=node('button','ml-groupButton');button.type='button';const image=node('img');image.src=picked.cover;image.alt='';
    const body=node('span');body.append(node('strong','',category),node('small','',members.length+(members.length===1?' precedent':' precedents')));button.append(image,body);
    const lbl=node('label'),selector=node('select');lbl.append(node('span','ml-sr','Choose a '+category+' precedent'),selector);
    for(const item of members) selector.add(new Option(item.title,item.url,false,item===picked));
    function choose(){display(entries.find(e=>e.url===selector.value));}
    button.onclick=choose;selector.onchange=choose;group.append(button,lbl);groups.append(group);cards.set(category,{button,group,image,selector});
  }
  function filter(){
    results.replaceChildren();
    for(const category of families){
      const matches=entries.filter(e=>e.category===category && (select.selectedIndex===0||e.category===select.value) && [e.title,e.architect,e.location,e.system].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()));
      if(!matches.length)continue;
      const group=node('section','ml-directory-group'),grid=node('div','acards'); group.style.setProperty('--card-paper',cards.get(category).group.style.getPropertyValue('--card-paper')); group.append(node('h2','',category+' · '+matches.length),grid);
      for(const item of matches){const a=link('',item.url,'acard');const img=node('img');img.src=item.cover;img.loading='lazy';img.alt='';a.append(img,node('small','',item.location),node('h2','',item.title),node('p','',item.system));grid.append(a);}
      results.append(group);
    }
    if(!results.children.length)results.append(none);
  }
  function showAll(ev){ev.preventDefault();all.hidden=false;filter();all.scrollIntoView({block:'start'});search.focus({preventScroll:true});}
  browse.onclick=showAll;search.oninput=filter;select.onchange=filter;
  host.replaceChildren(header,directoryHead,groups,section,all);
  display(entries.find(e=>e.url===activeUrl)||entries[0]);
  function leave(){if(location.hash!=='#enclosure'){mountPoint.replaceChildren();window.removeEventListener('hashchange',leave)}}
  window.addEventListener('hashchange',leave);
}
