import * as T from '../../lib/three.module.min.js';
import {inventory} from './inventory.js';
import {v} from './fabric.js?v=light4';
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
export function controls(container,p,f,solar,paint,switchView){
 const root=container.closest('.en-study'),side=root.querySelector('aside');
 const panel=document.createElement('div'),view=document.createElement('div');
 panel.className='en-sun';view.className='en-projection';
 view.innerHTML='<button aria-pressed="true">Perspective</button><button aria-pressed="false">Axon</button>';
 container.append(view);
 view.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  for(const btn of view.children)btn.setAttribute('aria-pressed',btn===b);
  switchView(i===1);
 });
 side.querySelector('.en-angles').remove();side.querySelector('small').remove();
 panel.innerHTML=`<div class="seasons"><button>Jun</button><button>Equinox</button><button>Dec</button></div>
 <svg viewBox="0 0 260 72" role="img" aria-label="Drag along the solar altitude curve"></svg><label>Solar time <output></output><input type="range" step="1" aria-label="Apparent solar time in minutes"></label>
 <div class="solarvals"></div>`;
 side.querySelector('.en-reading').before(panel);
 const stats=document.createElement('div');stats.className='en-stats';side.querySelector('.en-selected').after(stats);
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
 let dec=0,step=0,u=f.defaultUnit;
 const rows=arr=>arr.map(([key,val])=>'<div><span>'+key+'</span><b>'+(val||'Unverified')+'</b></div>').join('');
 function refresh(){
  const t=+input.value;
  pos.copy(sunVector(p.lat,dec,t/60));
  chart.hidden=step===0;chart.style.display=step===0?'none':'block';
  const lo=+input.min,span=input.max-lo;
  const curve=t=>[260*(t-lo)/span,64-60*Math.asin(sunVector(p.lat,dec,t/60).y)/(90*D)];
  const [cx,cy]=curve(t);
  chart.innerHTML='<path stroke="#9da8a4" d="M0 64H260" /><polyline fill="none" stroke="#b86a16" stroke-width="1.7" points="'+Array.from({length:91},(_,i)=>curve(lo+span*i/90)).join(' ')+'"/><path stroke="#bd842c" stroke-dasharray="3 3" d="M'+cx+' 64V'+cy+'"/><circle r="5" fill="#ed990c" cx="'+cx+'" cy="'+cy+'"/>';
  ball.position.copy(center).addScaledVector(pos,R);
  line.geometry.attributes.position.setXYZ(1,...ball.position);line.geometry.attributes.position.needsUpdate=true;line.computeLineDistances();
  panel.querySelector('output').value=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  panel.querySelector('.solarvals').innerHTML=rows([['Altitude',(Math.asin(pos.y)/D).toFixed(1)+'°'],['Azimuth',((Math.atan2(pos.x,-pos.z)/D+360)%360).toFixed(1)+'°']]);
  input.setAttribute('aria-valuetext',panel.querySelector('output').value);
  panel.hidden=step===3;
  stats.innerHTML='';
  if(u.pv&&step===1){
   const [n,type,kw,annual,scope,links]=inventory[p.modelId-22];
   stats.innerHTML=rows([['Count',n],['System',type],['Capacity',kw],['Generation',annual]])+'<small>'+scope+' · '+links.map((url,i)=>'<a target="_blank" rel="noopener" href="'+url+'">Source '+(i+1)+' ↗</a>').join(' ')+'</small>';
  }
  if(step===2&&u.pv){
   const c=T.MathUtils.clamp(pos.dot(u.normal),-1,1),{iam,output}=response(c);
   stats.innerHTML=rows([['Incidence',(Math.acos(c)/D).toFixed(1)+'°'],['Optical factor',(100*iam).toFixed(1)+'%'],['Relative DC',(output*100).toFixed(1)+'%']])+'<meter min="0" max="1" value="'+output+'"></meter><small>Direct beam at constant irradiance and temperature. Relative to normal incidence, using cos θ × ASHRAE IAM (b₀ = 0.05). Excludes shade, diffuse light and system losses.</small>';
   const k=side.querySelector('.en-key');k.textContent=c<=0?'Sun behind the selected face':'Sunlight → DC';
  }
 }
 function setSeason(i){
  months.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
  dec=[23.44,0,-23.44][i];
  const half=Math.floor(Math.acos(-Math.tan(p.lat*D)*Math.tan(dec*D))/D*4);
  input.min=720-half;input.max=720+half;
 }
 months.forEach((b,i)=>b.onclick=()=>{setSeason(i);refresh();paint()});
 input.oninput=()=>{refresh();paint()};
 setSeason(1);input.value=p.modelId<8?870:690;refresh();
 function pick(camera,x,y,start){
  const rect=container.getBoundingClientRect();
  let best=Infinity,min,idx;
  for(let i=0;i<3;i++){
   const d=[23.44,0,-23.44][i];if(!start&&d!==dec)continue;
   for(let t=0;t<=1440;t+=2){
    const a=sunVector(p.lat,d,t/60);if(a.y<0)continue;
    a.multiplyScalar(R).add(center).project(camera);
    const dist=Math.hypot(x-rect.left-(1+a.x)*rect.width/2,y-rect.top-(1-a.y)*rect.height/2);
    if(dist<best){best=dist;min=t;idx=i}
   }
  }
  if(start&&best>15)return false;
  setSeason(idx);input.value=min;refresh();paint();return true;
 }
 return {pos,pick,show(i,unit){step=i;u=unit;refresh()}};
}
