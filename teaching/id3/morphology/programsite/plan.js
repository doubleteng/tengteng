import {places} from './places.js?v=a2';
const exits={
 0:'The primary stair and lift sit between the library and smaller rooms. A second stair is at the far end.',
 1:'The lobby stair beside the lift and the rear stair each reach the function floor.',
 3:'Stairs on different sides of the auditorium serve the upper library. Backstage access is separate from the audience approach.',
 4:'The youth wing has its own southwest entrance. A grade change separates the lower approach from the common lobby.',
 6:'The drawing identifies an egress stair along the support corridor and a separate open stair in the public hall.',
 7:'Doors at the hall edges connect to adjoining buildings. The glazed perimeter includes fixed panels.',
 16:'Olzinelles is the main entrance. Altafulla is a loading access. The two street edges have different functions.',
 17:'Two stair positions at diagonally opposite corners connect to the upper circulation ring.',
 18:'Smaller end stairs flank the central social stair. The auditorium occupies the uppermost level.',
 19:'The street and plaza meet the building at separate levels. The street serves the hall and the plaza serves reception.',
 20:'The auditorium and library open separately onto the court. Exterior stairs connect to the upper bridge.',
 21:'A main stair at the courtyard and a perimeter stair serve the upper floor.',
 22:'Distributed stairs serve the upper clusters. Ground rooms open toward the courtyard and garden.',
 23:'The main building has a stair in each side wing. The street and garden lie on opposite sides of the hall.',
 24:'A stair at each end of the upper gallery connects to the ground-floor circulation strip.'
};
const colors={P:'#ffc94b',L:'#faa970',S:'#ec8985',C:'#70b7c2',O:'#a3c884',V:'#b2abc9'};
const categories={P:'Public',L:'Activity',S:'Support',C:'Access',O:'Outdoor',V:'Void'};
const ns='http://www.w3.org/2000/svg';
function parse(value){
 return (value||'').split('|').filter(Boolean).map(t=>{
  const [name,p]=t.split(':'),a=p.trim().split(/ +/).map(Number);
  const [x,z,u,v]=a;
  return {label:name.slice(2),kind:name[0],points:a.length===4?[x,z,u,z,u,v,x,v]:a};
 });
}
export function viewer(root,c,g,plates){
 const q=s=>root.querySelector(s),stage=q('.ps-stage'),bar=q('.ps-bar'),list=q('.ps-list'),read=q('.ps-read');
 const entry=[1,3,4,7,11,23].includes(c.id)?1:0;
 const levels=g?c.levels:[{name:'Site · Urban context',sheet:c.site},...c.levels];
 let level=0,step=-1,svg,box,original,selected=-1,filter='',active,drag,moved=false,areas=[],explicit=false;
 const frames=new Map();
 const titles=g?['Uses by level','Rooms and thresholds','Internal connections','Stairs and discharge']:['Urban context','Orientation and edges','Indoor and outdoor rooms','Approach and level changes'];
 const abort=new AbortController(),on=(el,k,f,opts={})=>el.addEventListener(k,f,{signal:abort.signal,...opts});
 stage.replaceChildren();stage.classList.add('ps-sheet');
 bar.innerHTML='<select aria-label="Drawing">'+levels.map((l,i)=>'<option value="'+i+'">'+l.name.split(' · ')[0]+'</option>').join('')+'</select><button data-out aria-label="Zoom out">−</button><button data-in aria-label="Zoom in">+</button><button data-reset>Fit</button>';
 const pick=bar.querySelector('select');
 const paint=()=>svg.setAttribute('viewBox',box.join(' '));
 function local(x,y){return new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse());}
 function zoom(k,p){
  const [x,y,w,h]=box;
  const t=Math.max(.045,Math.min(1.5,w*k/original[2]))*original[2]/w;
  box=[p.x+(x-p.x)*t,p.y+(y-p.y)*t,w*t,h*t];paint();
 }
 function clear(){
  active?.classList.remove('picked');active=null;
 }
 function select(i){
  clear();selected=selected===i?-1:i;filter='';style();
 }
 function style(){
  const connections=step===3||g&&step===2;
  svg.dataset.theme=step===3?'access':connections?'connections':step===1?'rooms':'public';
  areas.forEach(({node,kind},i)=>{
   node.style.fill=colors[kind];
   node.style.fillOpacity=selected===i?.72:selected>=0?.05:filter?filter===kind?.6:.04:connections?(kind==='C'?.77:.1):step===1?(g?.12:kind==='P'?.66:.06):!g&&step===2&&kind==='O'?.67:.38;
   node.classList.toggle('picked',i===selected);
   node.setAttribute('aria-pressed',i===selected);
  });
  const marked=areas[selected];
  if(g&&step===3){
   list.querySelectorAll('[data-space]').forEach((b,i)=>b.classList.toggle('access-row',areas[i].kind==='C'));
  }else list.querySelectorAll('[data-space]').forEach(b=>b.classList.remove('access-row'));
  list.querySelectorAll('[data-space]').forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
  list.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',filter===b.dataset.kind));
  read.textContent=marked?categories[marked.kind]+' · '+marked.label+' — '+levels[level].name.split(' · ')[0]:levels[level].name;
  q('aside h2').textContent=titles[step];
  q('.ps-lead').textContent=g&&step===3?exits[c.id]:g&&step===2?
   (areas.filter(a=>a.kind==='C').map(a=>a.label).join(' · ')||'Circulation is shown within the plan linework.') :
   step===1&&g?levels[level].name:c.note;
  q('.ps-limit').textContent=(connections?'Blue marks documented connections. Exit capacity, fire separation and travel distances are unverified. ':'')+'Select a zone or an enclosed outline. Colored zones are interpretive. Linework follows the published sheet and is unsuitable for measurement.';
 }
 function show(n){
  if(svg)frames.set(level,{box,selected});
  level=n;pick.value=n;clear();filter='';
  const l=levels[n],saved=frames.get(n);
  stage.innerHTML=plates[l.sheet];svg=stage.querySelector('svg');
  svg.setAttribute('aria-label',c.title+' · '+l.name);svg.setAttribute('role','group');
  original=svg.getAttribute('viewBox').split(' ').map(Number);box=saved?.box||original.slice();selected=saved?.selected??-1;
  const scale=original[2]/200;
  const layer=document.createElementNS(ns,'g');
  layer.setAttribute('transform','scale('+scale+')');
  svg.insertBefore(layer,svg.firstChild);
  areas=parse(places[c.id][l.sheet]);
  areas.forEach((a,i)=>{
   const el=a.node=document.createElementNS(ns,'polygon');
   el.setAttribute('points',a.points.join(' '));el.classList.add('zone');el.dataset.zone=i;
   el.setAttribute('aria-label',a.label);el.setAttribute('role','button');el.setAttribute('tabindex',0);layer.append(el);
   el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i);}};
  });
  // The extracted room boundaries sit beneath the drafted lines and above zone fills.
  svg.querySelectorAll('.area').forEach(el=>{el.setAttribute('vector-effect','non-scaling-stroke');});
  const kinds=[...new Set(areas.map(a=>a.kind))];
  list.innerHTML='<div class="ps-keys">'+kinds.map(k=>'<button data-kind="'+k+'" style="--tone:'+colors[k]+'">'+categories[k]+'</button>').join('')+'</div>'+
    areas.map((a,i)=>'<button class="ps-row" data-space="'+i+'" style="--tone:'+colors[a.kind]+'">'+a.label+'</button>').join('')+
    '<div class="ps-levels">'+levels.map((a,i)=>'<button data-floor="'+i+'" aria-pressed="'+(i===n)+'">'+a.name.split(' · ')[0]+'</button>').join('')+'</div>';
  paint();style();
 }
 on(list,'click',e=>{
  const d=e.target.dataset;
  if(d.space!=null)select(+d.space);
  if(d.kind){clear();selected=-1;filter=filter===d.kind?'':d.kind;style();}
  if(d.floor!=null){explicit=true;show(+d.floor);}
 });
 on(pick,'change',()=>{explicit=true;show(+pick.value);});
 on(bar,'click',e=>{
  const b=e.target.dataset;
  if(b.reset!=null){box=original.slice();clear();selected=-1;filter='';style();paint();}
  if(b.in!=null||b.out!=null)zoom(b.in!=null?.7:1.43,{x:box[0]+box[2]/2,y:box[1]+box[3]/2});
 });
 on(stage,'wheel',e=>{e.preventDefault();zoom(Math.exp(Math.sign(e.deltaY)*.14),local(e.clientX,e.clientY));},{passive:false});
 on(stage,'pointerdown',e=>{drag=[e.clientX,e.clientY,box.slice(),svg.getScreenCTM().a,e.target];moved=false;stage.setPointerCapture(e.pointerId);});
 on(stage,'pointermove',e=>{
  if(!drag)return;
  const [x,y,b,s]=drag,dx=e.clientX-x,dy=e.clientY-y;
  if(Math.abs(dx)+Math.abs(dy)>4)moved=true;
  if(moved){box=[b[0]-dx/s,b[1]-dy/s,b[2],b[3]];paint();}
 });
 on(stage,'pointercancel',()=>drag=null);
 on(stage,'pointerup',e=>{
  if(!drag)return;
  const target=drag[4];drag=null;if(moved)return;
  const zone=document.elementsFromPoint(e.clientX,e.clientY).find(el=>el.dataset?.zone!=null);
  select(zone?+zone.dataset.zone:-1);
  if(target.classList.contains('area')){active=target;active.classList.add('picked');if(!zone)read.textContent='Selected drawing outline · '+levels[level].name;}
 });
 return {set(i){
  step=i;
  const next=explicit?level:g?level:i<2?0:entry+1;
  if(!svg||next!==level)show(next);else style();
 },destroy(){abort.abort();}};
}
