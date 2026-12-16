import * as T from '../../lib/three.module.min.js';
import {OrbitControls} from '../../lib/controls/OrbitControls.js';
import {construct} from './frames.js?v=unified6';
const examples=[
 {sheet:3,width:570,center:[257,203],span:262,unit:'Transverse frame',count:7,focus:3,
  paths:[[[484,214],[390,214],[235,214],[126,214]],[[209,316],[209,232],[209,167],[209,96]]],
  notes:['The west half of Plaça de Catalunya shelters a market beside an open esplanade. An underground car park sets the support grid.',
   'The north mezzanine leaves the central market floor open. Eight south-facing rows carry 62 modules each. Rain falls toward the maintenance gutters.',
   'The inclined panels load longitudinal rails over repeated V-shaped struts. The lattice truss crosses a central aisle of over 22 m and two 4.5 m side aisles. Four cruciform columns transfer the reactions to the garage deck.',
   'Separate the module, rail, recessed gutter and V support. The slatted perimeter hangs outside the frame. Foundations below the garage are outside the drawing set.'],
  layers:['Parking deck interface','Cruciform columns','Truss chords and V webs','Rails and gutters','PV modules','Screen and mezzanine'],
  pv:'496 panels · 90 kW installed · approximately 120,000 kWh/year reported by the city. Published panel size 1.20 × 1.90 m. Manufacturer and string layout unverified.',
  caveat:'Two courses per row and panel gaps are reconstructed. Garage bearings, fasteners and the clearances between rails remain indicative.',
  links:[['Public Space · section and spans','https://www.publicspace.org/en/works/-/project/g043-photovoltaic-canopy'],['Municipal generation record','https://www.figueres.cat/temes/medi-ambient/energia-i-canvi-climatic/instal-lacions-denergies-renovables'],['Project drawings','https://mascontext.com/issues/energy/case-study-3-photovoltaic-canopy']]},
 {sheet:3,width:550,center:[253,202],span:382,unit:'Flower',count:10,focus:3,
  paths:[[[123,169],[144,207],[202,223],[266,217],[362,203],[434,172]],[[241,358],[260,298],[270,230],[294,194],[313,143],[335,114]]],
  notes:['Ten steel flower structures weave through the botanical garden. The open centers preserve planted ground inside the exhibition canopy.',
   'Garden paths pass between the hollow cores. Rain reaches the gardens through the open hexagons. Wood soffits filter light below metal and polycarbonate panels.',
   'Each flower has six outer hexagons gathered around one open core. The two chord grids transfer the cantilevers to a flared frame and a hexagonal ring over six tubular columns.',
   'Four-inch branches rise from a ring on six-inch columns. Timber slats wrap the flare and line the underside of the steel lattice.'],
  layers:['Foot of trunk','Braced steel core','Hexagonal truss chords','Roof rails and inner gutter','Roof panels','Timber lining'],
  caveat:'Trunk positions follow the occupied plan. Panel distribution, connection plates, drainage bends and below-grade work are unverified.',
  links:[['MAS Context · construction drawing','https://hidra.design/wp-content/uploads/2018/01/hidradesign_MAS_Context_Issue15_VISIBILITY.pdf#page=31'],['Design team · module and materials','https://agendarquitectura.com/eng/orquideorama-2/']]},
 {sheet:1,width:570,center:[317,400],span:101,unit:'Continuous plate',count:1,focus:0,
  paths:[[[268,371],[286.65,370.83],[306,379],[321,391],[342.99,394.42],[368,396]],[[308,463],[307.89,445.55],[310,426],[321,391]]],
  notes:['The plaza occupies the campus space beside the sports grounds. A perimeter wall carries an uninterrupted outdoor room.',
   'The roof has 59 open apertures. Sunlight and rain reach the dished floor directly. The plaza has three entrances.',
   'The 12 mm suspended steel plate works in tension. Its edge transfers force into the compression perimeter and ribbed steel walls. The perimeter ground beam distributes the reactions to 83 cast-in-place piles and 54 vertical ground anchors.',
   'Follow the plate edge through its movable connection and the perimeter assembly. The floor and roof both dip toward the interior.'],
  layers:['Foundation beam, piles and anchors','Perimeter sandwich walls','Compression perimeter','Moving edge connection','12 mm suspended roof'],
  caveat:'Opening outlines were traced individually. The dished profile, openings through the perimeter and moving joints are approximate. Pile and anchor counts follow the engineer’s account. The model distributes them schematically. Anchor depth and individual locations are unverified. This is a tension surface study, not a force analysis.',
  links:[['Steel Design · engineer interview and foundation section','https://www.jisf.or.jp/business/tech/steeldesign/documents/steeldesign38.pdf#page=3'],['Structural engineering paper','https://www.tandfonline.com/doi/abs/10.1080/10168664.2024.2446444'],['University project record','https://en.kait.jp/facilities/kait-plaza.html']]},
 {sheet:2,width:550,center:[274,175],span:385,unit:'Truss bay',count:5,focus:2,
  paths:[[[147,15],[147,93],[200,93],[207,157],[225,176],[360,93],[399,87]],[[166,30],[166,91],[213,175],[226,220],[410,108]]],
  notes:['The diagonal canopy completes the courtyard between the existing market wings and the street. A retained turret anchors the corner.',
   'The north and west approaches meet at the courtyard. Stall rows run along the skewed roof grid and leave cross passages between displays.',
   'Five bays of steel trusses span the diagonal hall. Inclined legs meet in pairs at the market floor. The open metal screen wraps the truss edges.',
   'Glass sheds rain above a triangular metal lattice that filters sunlight. Chords and diagonals collect the roof loads over paired inclined legs.'],
  layers:['Bearing at market floor','V supports','Steel trusses','Roof and edge lattice','Glass and glazing bars'],
  caveat:'Bay divisions follow the published elevations. The bearing plates, lattice pattern, leg sections and interfaces with the retained buildings are indicative.',
  links:[['Municipal submission','https://www.ihru.pt/documents/20126/374696/Paineis_Mercado%2BMunicipal%2BVila%2BNova%2BFamalicao_compressed.pdf/0b2f11c1-4fca-4124-25ea-cb116d2c87f5'],['Architectural Record','https://www.architecturalrecord.com/articles/15473-snapshot-the-famalic%C3%A3o-municipal-market-by-rui-mendes-ribeiro']]},
 {sheet:1,width:540,center:[267,171],span:454,unit:'Roof',count:5,focus:1,
  paths:[[[318,26],[318,96],[294,108],[288,148],[301,196],[301,306]],[[24,202],[133,202],[236,201],[290,183],[368,183],[415,169],[415,279]]],
  notes:['The court and garden occupy the north side. The market faces the south edge. Four sales volumes and service rooms form the market.',
   'The stall bars step along the street. Passages between them open onto the garden. The court retains an independent approach.',
   'Inverted roofs collect the market loads over the sales and service bars. Four shallow gables clear the court. Trussed roof beams bear on braced perimeter frames above concrete footings.',
   'Select a market valley or the independent court frame. The stall partitions carry sloping rafters and a cane lining. The open seams between adjacent ridges bring daylight to the aisles.'],
  layers:['Ground bearing','Walls and verticals','Principal roof framing','Secondary members','Roof covering'],
  caveat:'The east bar combines stalls and services. Court web spacing and the lining pattern are schematic. Member sizes, roof seams and footings are interpretive.',
  links:[['Estudio MMX · project and sections','https://www.archdaily.cl/cl/1004551/plaza-mercado-de-chicxulub-estudio-mmx'],['Plans and photographs','https://archidiaries.com/projects/chicxulub-market-plaza-estudio-mmx/']]}
];
const labels=['Site Integration','Circulation & Coverage','Structural System','Tectonics'];
function base(scene,svg,width,draw,id){
 const [, ,w,h]=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
 const img=new Image(),canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const context=canvas.getContext('2d');context.fillStyle='#f1f1e8';context.fillRect(0,0,w,h);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const floor=new T.Mesh(new T.PlaneGeometry(width,width*h/w),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
 floor.rotation.x=-Math.PI/2;floor.position.set(width/2,-.13,width*h/w/2);scene.add(floor);
 const data=svg.split('<path class="area"')[0].replace('</svg>','').replace('<svg ','<svg width="'+w+'" height="'+h+'" ').replace('class="fine"','fill="#8e9e96"').replace('class="cut"','fill="#526964"')+'</svg>';
 const url=URL.createObjectURL(new Blob([data],{type:'image/svg+xml'}));
 img.onload=()=>{context.drawImage(img,0,0);
  if(id===27){
   context.globalCompositeOperation='destination-out';
   context.beginPath();
   for(const [x,z] of [[289,445],[286,352],[345,363],[338,447]])context.lineTo(x*w/width,z*w/width);
   context.closePath();context.fill();floor.material.alphaTest=.4;floor.material.needsUpdate=true;
  }
  texture.needsUpdate=true;draw();URL.revokeObjectURL(url);};img.src=url;
 return {floor,dispose(){img.onload=null;URL.revokeObjectURL(url);texture.dispose();}};
}
function routes(scene,d){
 const group=new T.Group();scene.add(group);
 d.paths.forEach((path,i)=>{
  const mat=new T.MeshBasicMaterial({color:i?0xc96739:0x0e7272,depthTest:false,transparent:true});
  for(let n=1;n<path.length;n++){
   const p=([x,z])=>{
    let y=d.span*.008;
    if(d===examples[2]){
     const X=50+(447-z)/.9,Z=14+(x-289)/.9;
     let u=.5,v=.5;
     for(let i=0;i<8;i++){
      u=(X-52.7+2.9*v)/(103.5-9.7*v);
      v=(Z-14.4+3.8*u)/(54.9+11.3*u);
     }
     if(u>0&&v>0&&u<1&&v<1)y-=2.35*Math.sin(u*Math.PI)*Math.sin(v*Math.PI);
    }
    return new T.Vector3(x,y,z);
   };
   const a=p(path[n-1]),b=p(path[n]),dir=b.clone().sub(a),r=d.span*.003;
   for(const tip of [false,true]){
    const m=new T.Mesh(tip?new T.ConeGeometry(r*3.4,r*7,10):new T.CylinderGeometry(r,r,dir.length(),8),mat);
    m.position.copy(a).lerp(b,tip?.72:.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());m.renderOrder=18;
    group.add(m);
   }
  }
 });
 return group;
}
export function viewer(root,c,g,plates){
 const q=s=>root.querySelector(s),stage=q('.ps-stage'),bar=q('.ps-bar'),list=q('.ps-list'),read=q('.ps-read');
 const d=examples[c.id-25],scene=new T.Scene(),building=new T.Group();
 scene.add(building);
 construct(building,c.id);
 const canvas=document.createElement('canvas');stage.replaceChildren(canvas);
 canvas.setAttribute('aria-label',c.title+' canopy');canvas.dataset.model=c.id;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(1.75,devicePixelRatio));
 const sun=new T.DirectionalLight(0xfff5e0,1.99);sun.position.set(-40,90,66);
 scene.add(new T.HemisphereLight(0xffffff,0xd1dacd,1.68),sun);
 const perspective=new T.PerspectiveCamera(34,1,1.1,2200),ortho=new T.OrthographicCamera(-1,1,1,-1,1.1,2200);
 let cam,control,mode=0,frame=0,dead=false,step=0,selected=d.focus,layer=-1,spread=0,alpha=.2,down,clicked='';
 const draw=()=>{if(!dead&&!frame)frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,cam);});};
 const ground=base(scene,plates[d.sheet],d.width,draw,c.id),lines=routes(scene,d);
 const links=q('.hb-sources');
 d.links.forEach(([name,url])=>{const a=document.createElement('a');a.textContent=name+' ↗';a.href=url;a.target='_blank';a.rel='noopener';links.appendChild(a);});
 let span=d.span;
 function resize(){
  const w=stage.clientWidth||640,h=stage.clientHeight||480,aspect=w/h;
  renderer.setSize(w,h,false);perspective.aspect=aspect;perspective.updateProjectionMatrix();
  const r=span*.73/Math.min(1,aspect);
  Object.assign(ortho,{left:-r*aspect,right:r*aspect,top:r,bottom:-r});ortho.updateProjectionMatrix();draw();
 }
 function fitAssembly(){
  const box=new T.Box3();
  for(const m of building.children)if(m.visible)box.expandByObject(m);
  if(box.isEmpty())return;
  const next=box.getCenter(new T.Vector3());
  cam.position.add(next.clone().sub(control.target));control.target.copy(next);
  const extent=Math.max(...box.getSize(new T.Vector3()).toArray())*1.12;
  if(extent!==span){
   cam.position.sub(next).multiplyScalar(extent/span).add(next);
   span=extent;resize();
  }
  control.update();draw();
 }
 function view(n){
  mode=n;control?.dispose();cam=n?ortho:perspective;cam.zoom=1;
  const center=new T.Vector3(d.center[0],.048*d.span,d.center[1]);span=d.span;
  if(step===3){
   const bbox=new T.Box3();
   for(const m of building.children)if(m.visible)bbox.expandByObject(m);
   if(!bbox.isEmpty()){bbox.getCenter(center);span=Math.max(...bbox.getSize(new T.Vector3()).toArray())*1.12;}
  }
  resize();
  const direction=(n===2?new T.Vector3(0,1,.00001):step===3?new T.Vector3(.84,.58,1):new T.Vector3(.54,.94,1)).normalize();
  cam.position.copy(center).addScaledVector(direction,span*2.05/Math.min(1,perspective.aspect));
  control=new OrbitControls(cam,canvas);control.target.copy(center);control.enableRotate=n!==2;
  control.maxPolarAngle=step>1?Math.PI*.78:Math.PI*.4999;
  control.addEventListener('change',draw);control.update();
  bar.querySelectorAll('[data-camera]').forEach((b,i)=>b.setAttribute('aria-pressed',n===i));draw();
 }
 function update(){
  lines.visible=step===1;ground.floor.visible=step<3;
  const mat=ground.floor.material;
  mat.transparent=step===2;mat.opacity=step===2?.19:1;mat.depthWrite=step!==2;
  if(c.id===27)mat.alphaTest=step===2?.08:.4;
  for(const m of building.children){
   const {bay,layer:l,color}=m.userData;
   const focused=selected===bay||bay===-1&&l===0;
   const layerIndex=l===5?(c.id===26?1.5:1):l;
   m.visible=step<2?!(l===0&&c.id===27):step===2?l!==6:focused&&l<6&&(l!==5||c.id===26||c.id===25);

   m.position.y=step===3?spread*[7,8,3,6,selected===4?9:5][c.id-25]*layerIndex:0;
   const mat=m.material;
   mat.color.set(color);
   let opacity=l===6?.47:l===4&&c.id===28?.42:1;
   if(step===1&&l>=2&&l<=5&&!(l===5&&c.id!==26&&c.id!==25))opacity=alpha;
   if(step===2||step===3){
    if(!focused)opacity=.10;
    else if(layer>=0) {
     if(l===layer)mat.color.set(0xe58d29);else opacity=.19;
    }else if(step===2&&l<=4)mat.color.set([0x6e8176,0x31606b,0xb7633d,0xe29943,0xf3c868][l]);
    if(step===2&&l===5&&c.id!==26&&layer!==5)opacity=.1;
   }
   mat.transparent=opacity<1;mat.opacity=opacity;mat.depthWrite=!mat.transparent;
   m.renderOrder=l===4?3:1;
  }
  read.textContent=clicked||((step===1?'Teal and orange show two possible approaches. ':'')+(step<2?(d.pv||'No installed PV array identified in the published drawings.'):layer===-1?'Select a component to highlight its position within the support sequence.':d.layers[layer]));
  list.querySelectorAll('[data-load]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.load===layer));
  draw();
 }
 const unit=i=>c.id===29?['West sales','Middle sales','East sales','Sales and services','Court'][i]:d.unit+' '+String(i+1).padStart(2,'0');
 function toolbar(){
  bar.innerHTML=['Perspective','Axon','Plan'].map((s,i)=>'<button data-camera="'+i+'" aria-pressed="'+(i===mode)+'">'+s+'</button>').join('')+
   (step>=2?'<select aria-label="Structural unit">'+Array.from({length:d.count},(_,i)=>'<option value="'+i+'">'+unit(i)+'</option>').join('')+'</select>':'')+
   (step===1||step===3?'<label>'+(step===1?'Roof opacity':'Pull apart')+'<input type="range" min="0" max="100" value="'+Math.round(100*(step===1?alpha:spread))+'"></label>':'');
  bar.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>view(i));
  const sel=bar.querySelector('select'),slider=bar.querySelector('input');
  if(sel){sel.value=selected;sel.onchange=()=>{selected=+sel.value;layer=-1;clicked='';update();if(step===3)view(mode);};}
  if(slider)slider.oninput=()=>{if(step===1)alpha=+slider.value/100;else spread=+slider.value/100;update();if(step===3)fitAssembly();};
 }
 function set(n){
  const prior=step;step=n;clicked='';layer=-1;
  toolbar();
  q('aside h2').textContent=labels[n];q('.ps-lead').textContent=d.notes[n];
  list.innerHTML=step<2?'':'<strong>Gravity load path</strong>'+d.layers.map((name,i)=>({name,i})).reverse().map(({name,i})=>'<button class="ps-row" data-load="'+i+'" style="--tone:'+['#6e8176','#31606b','#b7633d','#e29943','#f3c868','#91683f'][i]+'">'+name+'</button>').join('');
  if(step>=2&&(c.id===26||c.id===25)){
   const finish=list.querySelector('[data-load="5"]');
   if(c.id===26)finish.textContent='Soffit · suspended finish';list.append(finish);
  }
  list.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>{clicked='';layer=layer===+b.dataset.load?-1:+b.dataset.load;update();});
  q('.ps-limit').textContent=d.caveat+' Paths are diagrammatic. Layer order illustrates gravity transfer, without a structural calculation.';
  update();if(!cam||prior===3||step===3)view(mode);
 }
 const ray=new T.Raycaster();
 canvas.onpointerdown=e=>down=[e.clientX,e.clientY];
 canvas.onpointerup=e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return;
  const r=canvas.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},cam);
  const hit=ray.intersectObjects(building.children.filter(m=>m.visible&&m.userData.bay>=0),false)[0];
  if(!hit)return;
  const {bay,layer:l}=hit.object.userData;selected=bay;
  if(step>=2)layer=l<d.layers.length?l:-1;
  const sel=bar.querySelector('select');if(sel)sel.value=bay;
  clicked=unit(bay)+' · '+(d.layers[l]||'Occupied level');
  if(c.id===25&&l===4){
   const row=Math.max(1,Math.min(8,Math.floor((hit.point.z-108)/5.26/4.5)+1));
   const col=Math.max(1,Math.min(31,Math.floor(((hit.point.x-137.5)/5.22-4.4)/1.2)+1));
   const course=(hit.point.z-108)/5.26%4.5<2.24?1:2;
   clicked+=' · Row '+row+' / course '+course+' / panel '+col+' · '+d.pv;
  }
  update();
 };
 const observer=new ResizeObserver(resize);observer.observe(stage);set(0);
 return {set,destroy(){dead=true;cancelAnimationFrame(frame);observer.disconnect();control.dispose();ground.dispose();
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose();});renderer.dispose();renderer.forceContextLoss();}};
}
