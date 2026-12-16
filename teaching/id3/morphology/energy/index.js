import {publications} from './publication.js';
import {references} from './sources.js';
import {cases,products} from './data.js?v=light4';
import {gallery} from './gallery.js';

const solar=p=>p.type==='Photovoltaics';
const category=p=>solar(p)?'Solar Energy':'Daylighting';
const section=p=>solar(p)?'solar-energy':'daylighting';
const route=p=>'#energy/'+section(p)+'/'+p.slug;
function preview(id,label){
  return `<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="${label}" src="https://lh3.googleusercontent.com/d/${id}=w800">`;
}
function card(p){
  return `<a class="en-card" href="${route(p)}">
    <div>${preview(p.images[0][0],p.title)}</div>
    <h3>${p.title}</h3><p>${p.architect}</p><p>${p.place}</p>
  </a>`;
}
function catalogue(hash){
  const daylight=cases.filter(p=>!solar(p));
  const dayPage=hash==='#energy/daylighting',solarPage=hash==='#energy/solar-energy';
  const name=dayPage?'Daylighting':solarPage?'Solar Energy':'Energy';
  document.title=name+' | Integrated Design III';
  const header=dayPage||solarPage?`<header class="en-head"><nav><a href="#energy">Energy</a> / ${name}</nav><h1>${name}</h1></header>`:
    `<header class="en-head"><p class="en-label">ARC 3114 &nbsp; / &nbsp; Integrated Design III</p>
    <h1>Energy</h1>
    <nav><a href="#energy/daylighting">01 &nbsp; Daylighting</a><a href="#energy/solar-energy">02 &nbsp; Solar Energy</a></nav></header>
`;
  const day=solarPage?'':`<section id="daylighting">${dayPage?'':'<h2>Daylighting</h2>'}
    <p class="en-intro">How do openings and shading shape the light that reaches a room?</p>
    ${[...new Set(daylight.map(p=>p.type))].map(type=>`<h3 class="en-sub">${type}</h3><div class="en-grid">${daylight.filter(p=>p.type===type).map(card).join('')}</div>`).join('')}</section>`;
  const solarSection=dayPage?'':`<section id="solar-energy">${solarPage?'':'<h2>Solar Energy</h2>'}
    <p class="en-intro">How do orientation, surface inclination and shade affect the placement of photovoltaic modules?</p>
    <h3 class="en-sub">Solar Geometry &amp; Photovoltaics</h3>
    <div class="en-grid">${cases.filter(solar).map(card).join('')}</div>
    <h3 class="en-sub">PV Product Library</h3>
    <p>Module ratings and nominal dimensions from the studio’s product sheets.</p>
    <div class="en-grid">${products.map(([name,w,size,id])=>`<a class="en-card en-product" href="https://drive.google.com/file/d/${id}/view" target="_blank" rel="noopener">
      <div>${preview(id,name+' product sheet')}</div><h3>${name} ↗</h3><p>${w} W &nbsp; · &nbsp; ${size} in</p></a>`).join('')}</div></section>`;
  return header+day+solarSection;
}
function detail(p){
  const pv=solar(p);
  const steps=['Building',pv?'PV Array':'Aperture',pv?'Energy Path':'Light Path','Assembly'];
  return `<header class="en-head">
    <nav><a href="#energy">Energy</a> / <a href="#energy/${section(p)}">${category(p)}</a> / ${p.type}</nav>
    <h1>${p.title}</h1><p class="en-intro">${p.architect} · ${p.place}</p></header>
    <div class="en-tabs">${steps.map((step,i)=>`<button aria-pressed="${!i}"><span>0${i+1}</span> ${step}</button>`).join('')}</div>
    <div class="en-study">
      <div class="en-view" role="group" aria-label="Rotatable 3D study of ${p.title}"><span class="en-loading" role="status">Loading building…</span></div>
      <aside><div class="en-label">Solar geometry · ${Math.abs(p.lat).toFixed(2)}° ${p.lat<0?'S':'N'}</div>
      <p class="en-angles">${[23.44,0,-23.44].map((d,i)=>`<span>${['Jun','Equinox','Dec'][i]}<b>${(90-Math.abs(p.lat-d)).toFixed(1)}°</b>${p.lat>d?'South':'North'}</span>`).join('')}</p>
      <small>Altitude and direction at solar noon</small>
      <div class="en-reading" aria-live="polite"></div>
      <div class="en-selected"></div><div class="en-key"></div>
      </aside>
    </div>
    <p class="en-caption">Drag to orbit · Scroll to zoom · Select a glazed or PV unit in steps 01–02. &nbsp; / &nbsp; Interpretive reconstruction. Sun arcs use local latitude and a reference north. Drag a colored arc or move solar time. ${pv?'Array statistics follow the cited project scope. Modeled groups may represent multiple modules.':'Section paths project 3D rays onto the cut. Glass and surface properties are approximate. Brightness is relative.'} Unpublished dimensions and fittings are approximate.</p>
    <div class="hb-sources"><a href="${references[p.slug]}" target="_blank" rel="noopener">Project reference ↗</a>${references[p.slug].split('?')[0]===publications[p.modelId].split('?')[0]?'':' &nbsp; · &nbsp; <a target="_blank" rel="noopener" href="'+publications[p.modelId]+'">Additional reference ↗</a>'} &nbsp; · &nbsp; <a target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/${p.folder}">Studio references &amp; image credits ↗</a></div>`;
}
export function mount(host,hash){
  const p=cases.find(x=>route(x)===hash);
  const root=document.createElement('div');
  root.className='energy hb';
  host.replaceChildren(root);
  root.innerHTML=p?detail(p):catalogue(hash);
  let stop,closed=false;
  if(!p){
    root.querySelectorAll('img').forEach(img=>img.onerror=()=>{
      img.onerror=null;
      img.src=img.src.replace('w800','w200');
    });
  }else{
    document.title=p.title+' | Energy · Integrated Design III';
    gallery(root,p);
    const view=root.querySelector('.en-view');
    let scene,step=0;
    const tabs=[...root.querySelectorAll('.en-tabs button')];
    const keys=[['June','Equinox','December'],solar(p)?['PV surface','Support']:['Opening cutaway'],['Sunlight',solar(p)?'DC path':'Sky and reflected rays'],['Support','Water path']];
    function reading(i){
      step=i;
      tabs.forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
      root.querySelector('.en-reading').innerHTML='<h3>'+tabs[i].textContent.slice(3)+'</h3><p>'+p.notes[i]+'</p>';
      legend(i);
    }
    function legend(i){
      root.querySelector('.en-key').innerHTML=keys[i].map((label,j)=>`<span style="--key:${[['#d75624','#b67b00','#4786a7'],['#d8840d','#385753'],['#d8840d','#07857d'],['#385753','#1477b1']][i][j]}">${label}</span>`).join('');

    }
    tabs.forEach((el,i)=>el.onclick=()=>scene?scene.show(i):reading(i));
    reading(0);
    import('./model.js?v=light4').then(async({study})=>{
      if(closed)return;
      scene=await study(view,p,(unit,i,assembled)=>{
        reading(i);
        const layers=unit.layers||['Opening support','Flashing and frame','Glazing','Caps and fixings'];
        root.querySelector('.en-selected').innerHTML=i===0?'':`<strong>${unit.title} · ${String(unit.id+1).padStart(2,'0')}</strong>${i===3?'<p>'+layers.join(' → ')+'</p><small>'+(assembled?'Installed · Select Assembly to separate layers.':'Exploded · Select Assembly to refit layers.')+'</small>':''}`;
        if(i===3&&assembled)root.querySelector('.en-key').textContent='Installed position';
      });
      if(closed||!scene){scene?.dispose();return}
      stop=scene.dispose;
      scene.show(step);
    }).catch(error=>{
      console.error(error);
      view.textContent='3D view unavailable. Enable WebGL to view the model.';
    });
  }
  return ()=>{closed=true;stop?.();document.querySelector('.case-viewer[open]')?.close();root.remove()};
}
