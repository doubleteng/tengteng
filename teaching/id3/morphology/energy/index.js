import {publications,scope,details} from './publication.js?v=cut7';
import {references} from './sources.js?v=cut7';
import {cases,products} from './data.js?v=cut7';
import {gallery} from './gallery.js?v=build6';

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
  const steps=pv?['Building','PV Array + Energy Path','Assembly']:['Building','Aperture','Light Path','Assembly'];
  return `<header class="en-head">
    <nav><a href="#energy">Energy</a> / <a href="#energy/${section(p)}">${category(p)}</a> / ${p.type}</nav>
    <h1>${p.title}</h1><p class="en-intro">${p.architect} · ${p.place}</p></header>
    <div class="en-tabs${pv?' en-pv-tabs':''}">${steps.map((step,i)=>`<button data-stage="${pv&&i===2?3:i}" aria-pressed="${!i}"><span>0${i+1}</span> ${step}</button>`).join('')}</div>
    <div class="en-study">
      <div class="en-view" role="group" aria-label="Rotatable 3D study of ${p.title}"><span class="en-loading" role="status">Loading building…</span></div>
      <aside><div class="en-label">Solar geometry · ${Math.abs(p.lat).toFixed(2)}° ${p.lat<0?'S':'N'}</div>
      <div class="en-reading" aria-live="polite"></div>
      <div class="en-selected"></div><div class="en-key"></div>
      </aside>
    </div>
    <p class="en-caption">Drag to orbit · Scroll to zoom · ${pv?'Select a PV unit in steps 01–02.':'Select a window or skylight in steps 01–03. Assembly opens the selected unit.'} &nbsp; / &nbsp; Drag the sun or choose a date. The slider uses solar time. The clock shows local time.</p>
    <p class="en-caption"><strong>Model scope</strong> &nbsp; ${scope[p.modelId]} ${pv?'Array totals follow the scope of the cited sources. Each load path traces one support route for gravity loads. Connection sizes and foundation conditions are approximate.':'Select a window to inspect its assembly. The cut preserves your selection. Light paths are sampled across the whole building. Beam widths illustrate bundles of rays. Brightness is relative and material properties are approximate.'} </p>
    <div class="hb-sources"><a href="${references[p.slug]}" target="_blank" rel="noopener">Project reference ↗</a>${references[p.slug].split('?')[0]===publications[p.modelId].split('?')[0]?'':' &nbsp; · &nbsp; <a target="_blank" rel="noopener" href="'+publications[p.modelId]+'">Additional reference ↗</a>'} &nbsp; · &nbsp; ${details[p.modelId]?'<a target="_blank" rel="noopener" href="'+details[p.modelId]+'">Technical reference ↗</a> &nbsp; · &nbsp; ':''}<a target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/${p.folder}">Studio references &amp; image credits ↗</a></div>`;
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
    const keys=[['June','Equinox','December'],solar(p)?['Sunlight','DC path']:['Opening cutaway'],solar(p)?['Sunlight','DC path']:['Sunlight','Reflected','Sky'],solar(p)?['Support and fasteners']:['Support','Water path']];
    function reading(i){
      step=i;
      root.classList.toggle('en-array',solar(p)&&i===1);
      tabs.forEach(el=>el.setAttribute('aria-pressed',i===+el.dataset.stage));
      const tab=tabs.find(el=>+el.dataset.stage===i);
      root.querySelector('.en-reading').innerHTML='<h3>'+tab.textContent.slice(3)+'</h3><p>'+p.notes[i]+(i===1&&solar(p)?' '+p.notes[2]:'')+'</p>';
      legend(i);
    }
    function legend(i){
      root.querySelector('.en-key').innerHTML=keys[i].map((label,j)=>`<span style="--key:${[['#d75624','#b67b00','#4786a7'],['#d8840d','#009c85'],['#d8840d','#009c85','#2888db'],['#385753','#1477b1']][i][j]}">${label}</span>`).join('');

    }
    tabs.forEach(el=>el.onclick=()=>scene?scene.show(+el.dataset.stage):reading(+el.dataset.stage));
    reading(0);
    import('./model.js?v=trim8').then(async({study})=>{
      if(closed)return;
      scene=await study(view,p,(unit,i,loadView)=>{
        reading(i);
        const layers=unit.layers||['Opening support','Flashing and frame','Glazing','Caps and fixings'];
        const body=root.querySelector('.en-selected');
        body.innerHTML=i===0?'':`<strong>${unit.title} · ${String(unit.id+1).padStart(2,'0')}</strong>`;
        if(!unit.pv&&i!==3){
          body.setAttribute('aria-live','polite');
          const hint=i===0?'Click a window or roof light to study its opening.':i===2?'Paths show the whole building. Click a window to select its assembly.':'Click a window to select it for Assembly.';
          body.innerHTML+='<p>'+hint+'</p>';
        }
        if(i===3){
          if(unit.secondary){
            const part=unit.layers.length>2?'glass and its connected parts':'glass';
            root.querySelector('.en-reading p').textContent='Pull the '+part+' away from the fixed opening to see how the selected unit fits into its surrounding construction.';
          }
          const names=loadView?unit.loadLabels.filter((label,k,a)=>label!==a[k-1]):layers;
          const heading=loadView?'Gravity load path':'Connection layers';
          body.innerHTML+='<h4>'+heading+'</h4><ol>'+names.map(name=>'<li>'+name+'</li>').join('')+'</ol>';
          root.querySelector('.en-key').textContent=loadView?'Trace the highlighted route to the ground.':'Use Pull apart or drag the slider to separate the layers.';
        }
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
