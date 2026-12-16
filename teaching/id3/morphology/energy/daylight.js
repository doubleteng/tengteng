import {site,solarDay} from './sites.js?v=build6';
import {directExposure} from './exposure.js?v=build6';
import * as T from '../../lib/three.module.min.js';
import {inventory} from './inventory.js?v=build6';
import {v} from './fabric.js?v=build6';
const D=Math.PI/180;
export function sunVector(lat,dec,hour){
 const l=lat*D,d=dec*D,h=(hour-12)*15*D,c=Math.cos(d)*Math.cos(h);
 return v(-Math.cos(d)*Math.sin(h),Math.sin(l)*Math.sin(d)+Math.cos(l)*c,Math.sin(l)*c-Math.cos(l)*Math.sin(d));
}
export function response(cos){
 const c=Math.min(1,Math.max(0,cos));
 const iam=c?Math.max(0,1-.05*(1/c-1)):0;
 return {iam,output:c*iam};
}
// Watts per physical module. A scene patch can represent multiple modules.
// Derived fleet averages are identified separately from nameplate ratings.
export function moduleRating(id,title){
 if(id===29)return {watts:360,eff:.221};
 if(id===38)return {watts:320};
 if(id===33&&title==='Terrace PV glazing')return {watts:291,eff:291/(2057*1.117),gross:true};
 const watts=({24:521000/1600,30:120260/2403,33:379000/1066,34:52319/360,35:281000/704,36:276360/2352})[id];
 const eff=({30:120260/2403/(2230*.18),34:52319/365000,36:276360/3301000})[id];
 return watts?{watts,mean:true,eff,gross:true}:{};
}
export function controls(container,p,f,solar,paint,switchView){
 const {lat,lon,zone,yaw,orientation}=site(p.modelId);
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',timeZoneName:'short'});
 const exposure=directExposure(f);
 const root=container.closest('.en-study'),side=root.querySelector('aside');
 const panel=document.createElement('div'),view=document.createElement('div');
 panel.className='en-sun';view.className='en-projection';
 view.innerHTML='<button aria-pressed="true">Perspective</button><button aria-pressed="false">Axon</button>';
 container.append(view);
 view.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  for(const btn of view.children)btn.setAttribute('aria-pressed',btn===b);
  switchView(i===1);
 });
 side.querySelector('.en-label').textContent='Solar geometry · '+Math.abs(lat).toFixed(2)+(lat<0?'° S':'° N')+' · '+Math.abs(lon).toFixed(2)+(lon<0?'° W':'° E');
 const year=new Date().getFullYear(),dates=['06-21','03-20','12-21'].map(d=>year+'-'+d);
 const up=v(0,1,0);
 const annual=[23.44,0,-23.44];
 const active=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x96600e,depthTest:false,transparent:true,opacity:.8}));
 active.frustumCulled=false;solar.add(active);
 panel.innerHTML=`<div class="seasons"><button>Jun 21</button><button>Equinox</button><button>Dec 21</button></div>
 <svg viewBox="0 0 260 72" role="img" aria-label="Drag along the solar altitude curve"></svg><label>Solar time <output></output><input type="range" step="1" aria-label="Apparent solar time in minutes"></label>
 <div class="en-day"><input type="date" aria-label="Study date"><span></span></div>
 <div class="solarvals"></div><small class="en-north"></small>`;
 side.querySelector('.en-reading').before(panel);
 const stats=document.createElement('div');stats.className='en-stats';side.querySelector('.en-selected').after(stats);
 panel.querySelector('.en-north').textContent=orientation;
 const date=panel.querySelector('input[type=date]');
 const chart=panel.querySelector('svg');
 function chartTime(e){
  const b=chart.getBoundingClientRect(),r=Math.min(1,Math.max(0,(e.clientX-b.left)/b.width));
  input.value=+input.min+r*(input.max-input.min);refresh();paint();
 }
 chart.onpointerdown=e=>{chart.setPointerCapture(e.pointerId);chartTime(e)};
 chart.onpointermove=e=>{if(chart.hasPointerCapture(e.pointerId))chartTime(e)};
 const input=panel.querySelector('input'),months=[...panel.querySelectorAll('button')];
 const center=f.bounds.getCenter(v()),sz=f.bounds.getSize(v()),R=Math.max(Math.hypot(sz.x,sz.z)*.62,sz.y*1.24);
 center.y=0;
 const ball=new T.Mesh(new T.SphereGeometry(R*.029,24,16),new T.MeshBasicMaterial({color:0xffac00,depthTest:false}));
 ball.renderOrder=9;solar.add(ball);
 const pos=v(),line=new T.Line(new T.BufferGeometry().setFromPoints([center,center]),new T.LineDashedMaterial({color:0xb07b24,dashSize:R*.025,gapSize:R*.014}));
 line.frustumCulled=false;solar.add(line);
 let dec=0,step=0,u=f.defaultUnit,transit,custom=false;
 const light={fraction:1,sample:null};
 const rows=arr=>arr.map(([key,val])=>'<div><span>'+key+'</span><b>'+(val||'Unverified')+'</b></div>').join('');
 function refresh(){
  const t=+input.value;
  const trueSun=sunVector(lat,dec,t/60);
  pos.copy(trueSun).applyAxisAngle(up,yaw);
  panel.querySelector('.en-day span').textContent=clock.format(transit+(t-720)*60000);
  panel.querySelector('.en-day span').title='Local clock time · '+zone;
  chart.hidden=step===0;chart.style.display=step===0?'none':'block';
  const lo=+input.min,span=input.max-lo;
  const curve=t=>[260*(t-lo)/span,64-60*Math.asin(sunVector(lat,dec,t/60).y)/(90*D)];
  const [cx,cy]=curve(t);
  chart.innerHTML='<path stroke="#9da8a4" d="M0 64H260" /><polyline fill="none" stroke="#b86a16" stroke-width="1.7" points="'+Array.from({length:91},(_,i)=>curve(lo+span*i/90)).join(' ')+'"/><path stroke="#bd842c" stroke-dasharray="3 3" d="M'+cx+' 64V'+cy+'"/><circle r="5" fill="#ed990c" cx="'+cx+'" cy="'+cy+'"/>';
  ball.position.copy(center).addScaledVector(pos,R);
  line.geometry.attributes.position.setXYZ(1,...ball.position);line.geometry.attributes.position.needsUpdate=true;line.computeLineDistances();
  panel.querySelector('output').value=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  panel.querySelector('.solarvals').innerHTML=rows([['Altitude',(Math.asin(pos.y)/D).toFixed(1)+'°'],['Azimuth',((Math.atan2(trueSun.x,-trueSun.z)/D+360)%360).toFixed(1)+'°']]);
  input.setAttribute('aria-valuetext',panel.querySelector('output').value);
  panel.hidden=step===3;
  const expanded=!!stats.querySelector('details[open]');
  stats.innerHTML='';
  if(u.pv&&step===1){
   const [n,type,kw,annual,scope,links,note]=inventory[p.modelId-22];
   stats.innerHTML='<h4>Array data</h4>'+rows([['Count',n],['System',type],['Capacity',kw],['Generation',annual]])+(note?'<p class="en-tech">'+note+'</p>':'')+'<small>'+scope+' · '+links.map((url,i)=>'<a target="_blank" rel="noopener" href="'+url+'">Source '+(i+1)+' ↗</a>').join(' ')+'</small>';
  }
  if(step===1&&u.pv){
   const c=T.MathUtils.clamp(pos.dot(u.normal),-1,1),{iam,output}=response(c);
   Object.assign(light,exposure(u,pos));
   const dc=output*light.fraction;
   const pct=x=>(100*x).toFixed(1)+'%';
   const data=[['Incidence',(Math.acos(c)/D).toFixed(1)+'°'],['Optical factor',pct(iam)],['Sunlit area',pct(light.fraction)],['Relative DC',pct(dc)]];
   const {watts,eff,mean,gross}=moduleRating(p.modelId,u.title);
   if(eff)data.push([gross?'Area estimate¹':'Lit-area efficiency¹',c>0&&light.fraction?pct(eff*iam):'—']);
   if(watts)data.push([mean?'DC / avg. module':'DC / module',(watts*dc).toFixed(1)+' W']);
   const base=watts?(mean?'Mean rating from capacity ÷ count':'Rated power')+' '+watts.toFixed(mean?1:0)+' W at STC. ':'';
   const inventoryTable=stats.innerHTML;
   stats.innerHTML='<h4>Energy path</h4>'+rows(data)+'<meter min="0" max="1" value="'+dc+'"></meter>'+inventoryTable+'<details'+(expanded?' open':'')+'><summary>Calculation method</summary><small>'+base+'Direct sun at 1,000 W/m² DNI · 25 °C cells. Relative DC = cosine × optical factor × sunlit fraction (49 samples). '+(eff?'¹ '+(gross?'Gross area estimate':'Module efficiency')+' at this angle = '+pct(eff)+' × optical factor. ':'')+'ASHRAE glass model, b₀ = 0.05. Diffuse light, rear collection, mismatch and inverter losses excluded.</small></details>';

   const k=side.querySelector('.en-key');k.textContent=c<=0?'Sun behind this face':!light.fraction?'Direct beam blocked':'Sunlight → DC';
  }
 }
 function setSeason(i){
  custom=i===-1;
  if(!custom)date.value=dates[i];
  months.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
  const day=solarDay(date.value,lon);
  transit=day.transit;dec=custom?day.dec:annual[i];
  const half=Math.floor(Math.acos(-Math.tan(lat*D)*Math.tan(dec*D))/D*4);
  input.min=720-half;input.max=720+half;
  active.visible=custom;
  if(custom){
   active.geometry.dispose();
   active.geometry=new T.BufferGeometry().setFromPoints(Array.from({length:101},(_,k)=>sunVector(lat,dec,(720-half+2*half*k/100)/60).applyAxisAngle(up,yaw).multiplyScalar(R).add(center)));
  }
 }
 date.onchange=()=>{if(date.value){setSeason(-1);refresh();paint()}};
 months.forEach((b,i)=>b.onclick=()=>{setSeason(i);refresh();paint()});
 input.oninput=()=>{refresh();paint()};
 setSeason(1);
 // Orient the initial solar hour toward the studied aperture, including rotated models.
 const first=u.normal.clone().applyAxisAngle(up,-yaw);
 input.value=first.x<-.45?885:first.x>.45?555:690;
 refresh();
 function pick(camera,x,y,start){
  const rect=container.getBoundingClientRect();
  let best=Infinity,min,idx;
  for(let i=custom?-1:0;i<3;i++){
   const d=i===-1?dec:annual[i];if(!start&&d!==dec)continue;
   for(let t=0;t<=1440;t+=2){
    const a=sunVector(lat,d,t/60);if(a.y<0)continue;
    a.applyAxisAngle(up,yaw).multiplyScalar(R).add(center).project(camera);
    const dist=Math.hypot(x-rect.left-(1+a.x)*rect.width/2,y-rect.top-(1-a.y)*rect.height/2);
    if(dist<best){best=dist;min=t;idx=i}
   }
  }
  if(start&&best>15)return false;
  if(start)setSeason(idx);input.value=min;refresh();paint();return true;
 }
 return {pos,pick,light,show(i,unit){step=i;u=unit;refresh()}};
}
