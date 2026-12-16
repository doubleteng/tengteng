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
const path=rings=>{
 const p=new Path2D();
 for(const ring of rings){
  p.moveTo(ring[0],ring[1]);
  for(let j=2;j<ring.length;j+=2)p.lineTo(ring[j],ring[j+1]);
  p.closePath();
 }
 return p;
};
const label=(v)=>v.slice(1).replace(/([a-z])([A-Z])/g,'$1 $2');
const tones={b:'#ffdb70',lot:'#ffab7b',walk:'#86ffde',road:'#8cdfff',land:'#adf197'};
const legends={b:'Buildings',lot:'Parcels',walk:'Walking & cycling',road:'Streets',land:'Open space & water'};
export function viewer(root,c,g){
 const q=s=>root.querySelector(s),stage=q('.ps-stage'),bar=q('.ps-bar'),list=q('.ps-list'),read=q('.ps-read'),view=q('.ps-view');
 const levels=c.levels,entry=[1,3,4,7,11,23].includes(c.id)?1:0;
 const abort=new AbortController(),on=(el,k,f,opts={})=>el.addEventListener(k,f,{signal:abort.signal,...opts});
 const cache=new Map(),tiles=new Map(),saved=new Map();
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),badge=document.createElement('span');
 stage.classList.add('ps-sheet');badge.className='ps-tag';stage.replaceChildren(canvas,badge);
 const check=(key,name)=>'<button data-'+key+'>'+name+'</button>';
 const opts=(g?'':'<option value="-1">Aerial + GIS</option>')+levels.map((l,i)=>'<option value="'+i+'">'+l.name.split(' · ')[0]+'</option>').join('');
 bar.innerHTML='<select aria-label="Drawing">'+opts+'</select>'+check('out','−')+check('in','+')+check('reset','Fit')+check('sheet','Full sheet')+check('native','1:1')+check('full','Full screen');
 const picker=q('.ps-bar select');
 let step=0,level,geo,geoError=false,drawing,areas=[],selected=-1,filter='',down,hover=-1,pending,fade=.92;
 const enabled=new Set(['walk','road']),pointers=new Map();
 let cam,W,H,D;
 const mapMode=()=>level===-1;
 function request(){if(!pending&&!abort.signal.aborted)pending=requestAnimationFrame(render);}
 function load(j){
  if(cache.has(j))return cache.get(j);
  const k=j-Number(c.id>=16||c.id===0&&j>=2||c.id===1&&j>=3||c.id===2&&j>=4);
  const id=c.images[4][k].split('|')[0],im=new Image();
  im.fetchPriority='high';im.referrerPolicy='no-referrer';im.onload=()=>{if(im===drawing){details();request();}};
  let retry=0;
  im.onerror=()=>{if(!retry++)im.src='https://lh3.googleusercontent.com/d/'+id+'=w8192';else request();};
  im.src='https://lh3.googleusercontent.com/d/'+id+'=s0';
  cache.set(j,im);return im;
 }
 function fit(whole=false){
  if(mapMode()){
   const [x,y]=geo?.focus||[240,240];
   cam={x,y,k:Math.min(W,H)/(geo?.transform?285:445)};return;
  }
  if(!drawing.naturalWidth){cam=null;return;}
  const height=200*drawing.naturalHeight/drawing.naturalWidth;
  let x=100,y=height/2,w=200,h=height;
  if(!whole&&c.id!==11){
   const xs=[],ys=[];
   for(const [tag,rings] of c.rooms[levels[level].sheet]){
    if(tag[0]==='O'&&c.id!==9)continue;
    rings[0].forEach((v,i)=>(i%2?ys:xs).push(v));
   }
   if(xs.length){
    x=(Math.min(...xs)+Math.max(...xs))/2;y=(Math.min(...ys)+Math.max(...ys))/2;
    w=Math.max(...xs)-Math.min(...xs)+6;h=Math.max(...ys)-Math.min(...ys)+6;
   }
  }
  if(!whole&&c.id===11){x=level?143:31;y=level?99:56;w=level?92:52;h=level?190:94;}
  cam={x,y,k:.985*Math.min(W/w,H/h)};
 }
 const local=(x,y)=>[(x-W/2)/cam.k+cam.x,(y-H/2)/cam.k+cam.y];
 function zoom(t,x=W/2,y=H/2){
  if(!cam)return;
  const [u,v]=local(x,y);
  cam.k=Math.max(.3,Math.min(mapMode()?45:160,cam.k*t));
  cam.x=u-(x-W/2)/cam.k;cam.y=v-(y-H/2)/cam.k;request();
 }
 function tile(x,y,z){
  const key=z+'/'+y+'/'+x;
  if(!tiles.has(key)){
   const im=new Image();let failed=false;
   im.onload=request;
   im.onerror=()=>{if(!failed){failed=true;im.src='https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'+key;}else request();};
   im.src='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'+key;
   tiles.set(key,im);
   if(tiles.size>180)tiles.delete(tiles.keys().next().value);
  }
  return tiles.get(key);
 }
 function urban(){
  if(!geo){badge.textContent=geoError?'GIS unavailable':'Loading GIS…';return;}
  const [a,b,z]=geo.grid;
  const delta=Math.max(-4,Math.min(0,Math.ceil(Math.log2(cam.k*120*D/256))));
  const scale=2**delta,side=120/scale;
  const [u,v]=local(0,0),[r,s]=local(W,H);
  let missing=0,loading=0;
  for(let x=Math.floor((a+u/120)*scale);x<(a+r/120)*scale;x++)
   for(let y=Math.floor((b+v/120)*scale);y<(b+s/120)*scale;y++){
    const im=tile(x,y,z+delta);
    if(im.naturalWidth)ctx.drawImage(im,x*side-a*120,y*side-b*120,side+.24/cam.k,side+.24/cam.k);
    else if(im.complete)missing++;else loading++;
   }
  ctx.save();ctx.fillStyle='rgba(15,39,42,.17)';ctx.fillRect(u,v,r-u,s-v);
  for(const [kind,,name,p] of geo.layers){
   if(!enabled.has(kind))continue;
   ctx.beginPath();ctx.moveTo(p[0],p[1]);
   for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);
   ctx.lineWidth=(kind==='walk'?2:kind==='road'?1.7:1.1)/cam.k;ctx.strokeStyle=tones[kind];
   ctx.setLineDash(kind==='walk'?[4/cam.k,3/cam.k]:[]);ctx.stroke();
   if((kind==='b'||kind==='land')&&p[0]===p.at(-2)&&p[1]===p.at(-1)){
    ctx.fillStyle=tones[kind]+'36';ctx.fill();
   }
  }
  ctx.restore();
  if(geo.transform&&drawing.naturalWidth&&fade){
   ctx.save();ctx.transform(...geo.transform);ctx.globalAlpha=fade;
   const clip=path(geo.mask);ctx.clip(clip);ctx.drawImage(drawing,0,0,200,200*drawing.naturalHeight/drawing.naturalWidth);
   ctx.strokeStyle='#ffbd23';ctx.lineWidth=3/cam.k/Math.hypot(...geo.transform.slice(0,2));ctx.stroke(clip);ctx.restore();
  }
  const lat=Math.atan(Math.sinh(Math.PI*(1-2*(b+cam.y/120)/2**z)));
  const m=40075016.686*Math.cos(lat)/2**z/120/cam.k;
  const length=[1,2,5,10,20,50,100,200,500,1000].filter(a=>a/m<100).pop()||1;
  badge.textContent='↑ N   '+length+' m';
  badge.style.minWidth=length/m+'px';badge.style.borderBottom='3px solid #ffcb52';
  if(missing)badge.textContent+=' · Some tiles unavailable';
  else if(loading)badge.textContent+=' · Loading imagery…';
  else if(!drawing.naturalWidth&&geo.transform)badge.textContent+=drawing.complete?' · Drawing unavailable':' · Loading plan…';
 }
 function render(){
  pending=0;ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);
  if(!W||!H)return;
  if(!cam)fit();
  if(!cam){badge.textContent=drawing.complete?'Drawing unavailable':'Loading original…';return;}
  ctx.translate(W/2,H/2);ctx.scale(cam.k,cam.k);ctx.translate(-cam.x,-cam.y);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(mapMode()){urban();return;}
  badge.style.cssText='';
  if(!drawing.naturalWidth){badge.textContent='Loading original…';return;}
  const w=drawing.naturalWidth,h=drawing.naturalHeight;
  ctx.drawImage(drawing,0,0,200,200*h/w);
  badge.textContent=w+' × '+h+' px  ·  '+Math.round(cam.k*200*D/w*100)+'%';
  ctx.globalCompositeOperation='multiply';
  areas.forEach(({p,kind},i)=>{
   const active=selected===i||hover===i;
   if(!active&&(selected>=0||!(filter?kind===filter:step>=2&&kind==='C')))return;
   ctx.fillStyle=colors[kind]+(selected===i?'ad':active?'72':'55');ctx.fill(p,'evenodd');
   if(active){ctx.strokeStyle='#264043';ctx.lineWidth=1.15/cam.k;ctx.stroke(p);}
  });
  ctx.globalCompositeOperation='source-over';
 }
 function details(){
  const map=mapMode(),a=areas[selected];
  q('aside h2').textContent=(g?['Uses by level','Rooms and thresholds','Internal connections','Stairs and discharge']:['Urban context','Orientation and edges','Indoor and outdoor rooms','Approach and level changes'])[step];
  q('.ps-lead').textContent=map?geo?.note||c.note:g&&step===3?exits[c.id]:g&&step===1?levels[level].name:c.note;
  if(map){
   if(!geo)return;
   const [x,y,z]=geo.grid,lat=Math.atan(Math.sinh(Math.PI*(1-2*(y+geo.focus[1]/120)/2**z)))*180/Math.PI,lon=(x+geo.focus[0]/120)*360/2**z-180;
   q('.ps-limit').textContent='Esri World Imagery · '+(geo.credit||'Esri and imagery partners')+'  /  '+(geo.agency?geo.agency+'  /  ':'')+'© OpenStreetMap contributors · ODbL. Imagery and map features may have different survey dates.';
   read.textContent=geo.transform?geo.controls.length+' control points · '+geo.error.toFixed(2)+' m fit residual. Approximate alignment, independent survey accuracy unknown.':'Regional reference only · no confirmed footprint';
   const agencyURL={0:'https://geoservices.ign.fr/bdtopo',3:'https://geoservices.ign.fr/bdtopo',10:'https://geoservices.ign.fr/bdtopo',2:'https://maps.brla.gov/gis/rest/services/Cadastral/Building_Footprint/MapServer',4:'https://kartta.hel.fi/',5:'https://ocgis4.ocfl.net/arcgis/rest/services/InfoMap_Public_Layers/MapServer/160'}[c.id];
   if(agencyURL){
    const a=document.createElement('a');a.href=agencyURL;a.textContent=' '+geo.agency+' ↗';a.target='_blank';q('.ps-limit').append(a);
   }
   const roadNames=[...new Set(geo.layers.filter(l=>l[0]==='road'&&l[2]).map(l=>l[2]))].slice(0,5);
   const names=document.createElement('p');names.textContent=roadNames.join(' · ');read.append(names);
   const link=document.createElement('a');link.href='https://www.openstreetmap.org/#map=19/'+lat+'/'+lon;link.textContent='OpenStreetMap ↗';link.target='_blank';read.append(link);
   return;
  }
  q('.ps-limit').textContent='Original drawing · Select a space or a use to highlight it. Room boundaries are approximate.'+(step===3&&g?' Egress capacity and travel distances are unverified.':'');
  read.textContent=a?a.title+' · '+levels[level].name:levels[level].name;
  list.querySelectorAll('[data-space]').forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
  list.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===filter));
 }
 function show(n){
  if(cam&&level!=null)saved.set(level,{cam,selected,filter});
  level=n;picker.value=n;selected=-1;filter='';hover=-1;
  const map=mapMode();q('[data-native]').disabled=map;q('[data-sheet]').disabled=map;
  drawing=load(map?geo?.sheet??levels[entry].sheet:levels[n].sheet);
  const old=saved.get(n);cam=old?.cam;
  if(old){selected=old.selected;filter=old.filter;}
  areas=[];
  if(map){
   list.innerHTML='';
   if(geo){
    const kinds=Object.keys(legends).filter(k=>geo.layers.some(l=>l[0]===k));
    list.innerHTML=(geo.transform?'<label class="ps-opacity">Ground plan <input aria-label="Ground plan opacity" type="range" min="0" max="100" value="'+Math.round(fade*100)+'"></label>':'')+
     kinds.map(k=>'<button class="ps-row" data-geo="'+k+'" style="--tone:'+tones[k]+'" aria-pressed="'+enabled.has(k)+'">'+legends[k]+'</button>').join('')+
     '<button class="ps-row" data-floor="'+entry+'">Open original plan</button>';
    stage.querySelector('.ps-inset')?.remove();
    if(!geo.transform){const im=drawing.cloneNode();im.className='ps-inset';im.alt='Unregistered ground plan';stage.append(im);}
   }
  }else{
   stage.querySelector('.ps-inset')?.remove();
   const rooms=c.rooms[levels[n].sheet];
   const count={};
   areas=rooms.map(([tag,rings])=>{
    const j=count[tag]=(count[tag]||0)+1;
    const axis=n=>rings[0].filter((v,i)=>i%2===n);
    const mid=n=>(Math.min(...axis(n))+Math.max(...axis(n)))/2;
    return {x:mid(0),y:mid(1),kind:tag[0],p:path(rings),title:label(tag)+(rooms.filter(r=>r[0]===tag).length>1?' '+j:'')};
   });
   list.innerHTML='<div class="ps-keys">'+[...new Set(areas.map(a=>a.kind))].map(k=>'<button data-kind="'+k+'" style="--tone:'+colors[k]+'">'+categories[k]+'</button>').join('')+'</div>'+
     '<div class="ps-levels">'+levels.map((l,i)=>'<button data-floor="'+i+'" aria-pressed="'+(n===i)+'">'+l.name.split(' · ')[0]+'</button>').join('')+'</div><div class="ps-spaces">'+
     areas.map((a,i)=>'<button class="ps-row" data-space="'+i+'" style="--tone:'+colors[a.kind]+'">'+a.title+'</button>').join('')+'</div>';
  }
  details();request();
 }
 function select(i){filter='';selected=i===selected?-1:i;hover=-1;details();request();}
 on(list,'click',e=>{
  const d=e.target.closest('button')?.dataset;if(!d)return;
  if(d.floor!=null)show(+d.floor);
  if(d.space!=null){select(+d.space);if(selected>=0&&cam){const a=areas[selected];cam.x=a.x;cam.y=a.y;request();}}
  if(d.kind){selected=-1;filter=filter===d.kind?'':d.kind;details();request();}
  if(d.geo){if(enabled.has(d.geo))enabled.delete(d.geo);else enabled.add(d.geo);e.target.setAttribute('aria-pressed',enabled.has(d.geo));request();}
 });
 on(list,'input',e=>{fade=e.target.value/100;request();});
 on(picker,'change',()=>show(+picker.value));
 on(bar,'click',e=>{
  const d=e.target.dataset;
  if(d.in!=null||d.out!=null)zoom(d.in!=null?1.4:1/1.4);
  if(d.native!=null){
   const native=()=>{if(cam&&drawing.naturalWidth)zoom(drawing.naturalWidth/(200*D*cam.k));};
   if(cam)native();else{const source=drawing;source.decode().then(()=>{if(drawing===source){fit();native();}}).catch(()=>{});}
  }
  if(d.sheet!=null){fit(true);select(-1);request();}
  if(d.reset!=null){fit();if(!mapMode())select(-1);request();}
  if(d.full!=null){
   if(document.fullscreenElement)document.exitFullscreen();
   else if(view.requestFullscreen)view.requestFullscreen().catch(()=>view.classList.toggle('ps-expand'));
   else view.classList.toggle('ps-expand');
  }
 });
 on(document,'fullscreenchange',()=>q('[data-full]').textContent=document.fullscreenElement?'Exit':'Full screen');
 on(canvas,'pointerenter',()=>{canvas.title=mapMode()?'Drag to pan · Scroll to zoom':'Click to select · Drag to pan · Scroll to zoom';});
 const point=e=>{const b=canvas.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top];};
 function hit(x,y){
  if(!cam||mapMode())return -1;
  const [u,v]=local(x,y);ctx.save();ctx.resetTransform();
  const i=areas.findIndex(a=>ctx.isPointInPath(a.p,u,v,'evenodd'));ctx.restore();return i;
 }
 on(canvas,'wheel',e=>{e.preventDefault();zoom(Math.exp(-Math.sign(e.deltaY)*.16),...point(e));},{passive:false});
 on(canvas,'dblclick',e=>zoom(1.8,...point(e)));
 on(canvas,'pointerdown',e=>{
  if(!cam)return;canvas.setPointerCapture(e.pointerId);
  const [x,y]=point(e);pointers.set(e.pointerId,[x,y]);
  down={x,y,c:{...cam},moved:pointers.size>1};
 });
 const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1]);};
 on(canvas,'pointermove',e=>{
  const [x,y]=point(e);
  if(pointers.size===2){const d=distance();pointers.set(e.pointerId,[x,y]);if(d)zoom(distance()/d,x,y);return;}
  if(!down){const i=hit(x,y);if(hover!==i){hover=i;canvas.title=areas[i]?.title||'';canvas.style.cursor=i>=0?'pointer':'';request();}return;}
  pointers.set(e.pointerId,[x,y]);
  if(Math.abs(x-down.x)+Math.abs(y-down.y)>4)down.moved=true;
  if(down.moved){cam.x=down.c.x-(x-down.x)/cam.k;cam.y=down.c.y-(y-down.y)/cam.k;hover=-1;request();}
 });
 on(canvas,'pointercancel',()=>{down=null;pointers.clear();hover=-1;request();});
 on(canvas,'pointerleave',()=>{hover=-1;request();});
 on(canvas,'lostpointercapture',e=>{pointers.delete(e.pointerId);down=null;});
 on(canvas,'pointerup',e=>{
  if(down&&!down.moved&&!mapMode())select(hit(...point(e)));
  pointers.delete(e.pointerId);down=null;
 });
 const observer=new ResizeObserver(()=>{
  W=stage.clientWidth;H=stage.clientHeight;D=window.devicePixelRatio||1;
  canvas.width=W*D;canvas.height=H*D;
  if(W&&H){if(!cam)fit();request();}
 });
 observer.observe(stage);
 if(!g)fetch(new URL('./geo/'+c.id+'.json?v=sheets5',import.meta.url),{signal:abort.signal}).then(r=>r.json()).then(data=>{
  geo=data;if(mapMode()){cam=null;show(-1);}
 }).catch(()=>{geoError=true;request();});
 return {set(i){
  step=i;
  if(g){if(level==null)show(entry);else{filter='';details();request();}}
  else{
   if(i===1)enabled.add('b');if(i===0)enabled.delete('b');
   show(i<2?-1:level>=0?level:entry);
  }
 },destroy(){abort.abort();observer.disconnect();cancelAnimationFrame(pending);}};
}
