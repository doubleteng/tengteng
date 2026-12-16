import {P as marketPoint,approaches} from './famalicao.js?v=fam9';
import {boundary,doorstep,walk,routeHeight,world,height} from './kait.js?v=kait8';
import * as T from '../../lib/three.module.min.js';
import {OrbitControls} from '../../lib/controls/OrbitControls.js';
import {construct} from './frames.js?v=chic10';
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
 {sheet:1,width:570,center:[316,400],span:116,unit:'Continuous plate',count:1,focus:0,
  paths:[[[275,371],walk(...doorstep[0]),walk(72,9),walk(68,23),walk(68,36),walk(74,46),walk(...doorstep[2]),[358,366]],[[330,462],walk(...doorstep[3]),walk(10,40),walk(23,34),walk(38,32),walk(53,30),walk(68,23)]],
  notes:['The permeable floor falls to GL −2.167 m off center. A suspended steel sheet follows the changing grade above it. From inside, the low ceiling hides the perimeter beyond the rise of the floor.',
   'Three doors cut through the sloping perimeter. The 23 fixed windows frame the lawns. Daylight and rain enter directly through 59 unglazed roof openings.',
   'The 12 mm steel sheet works in tension. Pins at its stiffened edges deliver thrust to 250 mm sandwich walls. The walls transfer shear and overturning moment to a perimeter foundation beam.',
   'Follow the ribs to the pin line, then the wall base and its anchors. A 1.4 m deep beam connects 83 concrete piles and 54 ground anchors. Lift the 30 mm porous asphalt finish to expose the steel sheet.'],
  layers:['RC beam, piles and ground anchors','Sandwich walls and base plates','Wall head','Edge ribs and Ø60 mm pins','12 mm suspended roof','30 mm porous asphalt'],
  pv:'Interior view · Sun patches show direct light through the openings at one illustrative sun position.',
  caveat:'Surface profiles interpolate the published contours and section. The roof edge build-up over the ribs is schematic. Window heights, connection spacing, ground grades and embedment depths are approximate. Pile centers follow the foundation drawing. Temperature-dependent movement is not simulated.',
  links:[['Iwan Baan · interior and landscape','https://iwan.com/portfolio/kait-plaza-junya-ishigami/#42145'],['Architects · drawings and photographs','https://www.archdaily.com/954785/plaza-of-kanagawa-institute-of-technology-junya-ishigami-plus-associates'],['Steel Design · engineer interview and foundation section','https://www.jisf.or.jp/business/tech/steeldesign/documents/steeldesign38.pdf#page=3'],['Structural engineering paper','https://www.tandfonline.com/doi/abs/10.1080/10168664.2024.2446444'],['University project record','https://en.kait.jp/facilities/kait-plaza.html']]},
 {sheet:2,width:550,center:[272,184],span:363,unit:'Truss bay',count:5,focus:2,
  paths:approaches,
  notes:['The tiled shop wings and corner tower frame a courtyard above the lower market. The canopy follows the diagonal street edge. Its triangular screen echoes the open brickwork in the tower.',
   'The stair descends to the courtyard aisle. Three gabled rows face the open tables across a cross aisle. The perimeter legs leave the center clear for shoppers and vendors.',
   'Five V frames line each long edge. Transverse trusses span the hall. The short elevation shows four divisions across the roof. Crossed tubes brace the sides behind the screen.',
   'The triangular lattice filters light beneath the glazing. Point fittings support the glass, with runoff collected at the perimeter. Pull the fascia outward to see the crossed tubes and bolted splices.'],
  layers:['Market floor and foot plates','Paired tubular legs','Trusses and crossed braces','Triangular screens','Point-fixed glazing and gutters'],
  caveat:'The market plans, sections and photographs locate the frames and stalls. Member sizes, joints, glazing divisions, slopes and screen spacing are approximate. The model stops at the floor bearing. Below-grade foundations are undocumented here.',
  links:[['Rui Mendes Ribeiro · plans, sections and photographs','https://www.archdaily.com/pt/968456/projeto-de-reabilitacao-do-mercado-municipal-de-vila-nova-de-famalicao-rui-mendes-ribeiro'],['Municipal submission','https://www.ihru.pt/documents/20126/374696/Paineis_Mercado%2BMunicipal%2BVila%2BNova%2BFamalicao_compressed.pdf/0b2f11c1-4fca-4124-25ea-cb116d2c87f5'],['Architectural Record','https://www.architecturalrecord.com/articles/15473-snapshot-the-famalic%C3%A3o-municipal-market-by-rui-mendes-ribeiro']]},
 {sheet:1,width:540,center:[267,171],span:454,unit:'Roof',count:5,focus:1,
  paths:[[[301,304],[301,193],[281,172],[277,122],[257,88]],[[24,204],[223,204],[269,183],[360,183],[417,177],[480,177]]],
  notes:['Four staggered butterfly roofs face the street. The longest also shelters service rooms and a passage beside the garden. A separate steel canopy spans the court.',
   'Walk between the stalls under a narrow rooflight, or follow the edge of the court across the garden and through the east bar.',
   'Sloping rafters cantilever beyond transverse walls. The low beam follows the back of each pair of stalls. Select Court to trace the independent steel frame.',
   'The roof falls inward to a trough. Short ties connect the high edges above each shared aisle. Round lining strips run parallel to the valley beneath the sheet covering.'],
  layers:['Slab and strip bearing','Cross walls and piers','Valley beam and rafters','Roof rails and lining','Roof sheets and drainage'],
  caveat:'Plan and sections CL-01, CL-02 and CT-01 guide placement. Member profiles, concealed seats, footing depths, lining spacing and rooflight build-up are schematic.',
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
   for(const [x,z] of boundary)context.lineTo(x*w/width,z*w/width);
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
   const p=([x,z,y])=>new T.Vector3(x,y??(d===examples[2]?routeHeight(x,z):d.span*.008),z);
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
 const renderer=new T.WebGLRenderer({canvas,antialias:c.id!==29,alpha:true});
 renderer.setPixelRatio(c.id===29?1.75:Math.min(1.75,devicePixelRatio));
 const sun=new T.DirectionalLight(0xfff5e0,1.99);sun.position.set(-40,90,66);
 const kait=c.id===27,market=c.id===28,chic=c.id===29;
 const componentNames=()=>chic&&selected===4?['Shared pad and pedestal','Paired posts and bracing','Valley beams and end frames','Rafters and purlins','Sheet roof and gutters']:d.layers;
 if(kait){
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  sun.castShadow=true;sun.position.set(345,106,465);sun.intensity=3.4;
  sun.target.position.set(316,0,400);scene.add(sun.target);
  Object.assign(sun.shadow.camera,{left:-63,right:63,top:65,bottom:-65,near:20,far:220});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.000025;sun.shadow.normalBias=.009;
  for(const m of building.children){
   const l=m.userData.layer;
   m.castShadow=l>=1&&l<=4&&m.userData.color!==0xb4d9df;m.receiveShadow=l===7||l===6;
  }
 }
 if(market||chic){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  sun.position.set(366,252,285);sun.target.position.set(336,0,184);scene.add(sun.target);
  Object.assign(sun.shadow.camera,{left:-142,right:142,top:142,bottom:-142,near:50,far:500});
  if(chic){
   sun.position.set(388,367,362);sun.target.position.set(267,0,171);
   Object.assign(sun.shadow.camera,{left:-282,right:282,top:264,bottom:-264,far:780});
  }
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00004;sun.shadow.normalBias=.025;
  for(const m of building.children){
   m.castShadow=chic?m.userData.color!==0xb6d9df&&m.userData.layer!==3:m.userData.layer!==4;
   m.receiveShadow=m.userData.layer===6||chic&&m.userData.layer===1;
  }
 }
 scene.add(new T.HemisphereLight(0xffffff,kait?0xbac9df:0xd1dacd,kait?1.36:1.68),sun);
 const perspective=new T.PerspectiveCamera(34,1,1.1,2200),ortho=new T.OrthographicCamera(-1,1,1,-1,1.1,2200);
 let cam,control,mode=0,frame=0,dead=false,step=0,selected=d.focus,layer=-1,spread=0,alpha=.2,down,clicked='';
 const draw=()=>{if(!dead&&!frame)frame=requestAnimationFrame(()=>{frame=0;
  if(chic&&cam===perspective&&mode!==3){
   cam.near=Math.max(.3,cam.position.distanceTo(control.target)-span*.8);
   cam.far=cam.near+span*3;cam.updateProjectionMatrix();
  }
  renderer.render(scene,cam);});};
 const ground=base(scene,plates[d.sheet],d.width,draw,c.id),lines=routes(scene,d);
 if(market||chic){
  const previous=ground.floor.material;
  ground.floor.material=new T.MeshStandardMaterial({map:ground.floor.material.map,side:T.DoubleSide,roughness:.96});
  previous.dispose();ground.floor.receiveShadow=true;
 }
 const links=q('.hb-sources');
 d.links.forEach(([name,url])=>{const a=document.createElement('a');a.textContent=name+' ↗';a.href=url;a.target='_blank';a.rel='noopener';links.appendChild(a);});
 let span=d.span;
 function resize(){
  const w=stage.clientWidth||640,h=stage.clientHeight||480,aspect=w/h;
  renderer.setSize(w,h,false);perspective.aspect=aspect;perspective.updateProjectionMatrix();
  const r=chic&&step===3?span*.715/Math.min(1,aspect):span*((market||chic)&&step===3?.53:market||chic?.58:.73)/Math.min(1,aspect);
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
  const inside=(kait||market||chic)&&n===3;
  mode=n;control?.dispose();cam=n&&!inside?ortho:perspective;cam.zoom=1;
  perspective.far=2200;perspective.fov=inside?61:34;perspective.near=inside?(chic?.38:.025):chic?10:1.1;
  if(kait||market||chic){
   scene.background=inside?new T.Color(0xf9fdff):null;
   scene.fog=inside&&kait?new T.FogExp2(0xc3d3e7,.009):null;
  }
  const center=new T.Vector3(d.center[0],.048*d.span,d.center[1]);span=d.span;
  if(market&&step===2){center.set(338,16,184);span=259;}
  if(step===3){
   const bbox=new T.Box3();
   for(const m of building.children)if(m.visible)bbox.expandByObject(m);
   if(!bbox.isEmpty()){bbox.getCenter(center);span=Math.max(...bbox.getSize(new T.Vector3()).toArray())*1.12;}
  }
  resize();
  const direction=(n===2?new T.Vector3(0,1,.00001):step===3?market?new T.Vector3(-.07,.52,1):new T.Vector3(.84,.58,1):market?new T.Vector3(-.22,.67,-1):new T.Vector3(.54,.94,1)).normalize();
  cam.position.copy(center).addScaledVector(direction,span*(chic&&step===3?2.14:kait?1.83:market||chic?(step===3?1.65:1.79):2.05)/Math.min(1,perspective.aspect));
  if(inside&&chic){
   cam.position.set(301.15,8,277);center.set(301.15,8.007,276.98);
  }else if(inside&&market){
   const [x,z,h]=marketPoint(44.6,5.4,1.58);
   cam.position.set(x,h,z);center.set(x-.018,h+.002,z+.008);
  }else if(inside){
   const [x,z,h]=world(24,32,height(24,32)+1.45);
   cam.position.set(x,h,z);center.set(x-.003,h-.0012,z-.018);
  }
  control=new OrbitControls(cam,canvas);control.target.copy(center);control.enableRotate=n!==2;
  if(inside){control.enableZoom=false;control.enablePan=false;control.rotateSpeed=-.45;}

  control.maxPolarAngle=inside?Math.PI:step>1?Math.PI*.78:Math.PI*.4999;
  control.addEventListener('change',draw);control.update();
  bar.querySelectorAll('[data-camera]').forEach((b,i)=>b.setAttribute('aria-pressed',n===i));draw();
 }
 function update(){
  if(market||chic){sun.castShadow=step===0;sun.intensity=chic?1.48:step===0?2.25:1.96;}
  if(kait){sun.castShadow=step<2;sun.intensity=step<2?3.4:1.65;}
  lines.visible=step===1;ground.floor.visible=step<3;
  const mat=ground.floor.material;
  mat.transparent=step===2;mat.opacity=step===2?.19:1;mat.depthWrite=step!==2;
  if(c.id===27)mat.alphaTest=step===2?.08:.4;
  for(const m of building.children){
   const {bay,layer:l,color}=m.userData;
   const focused=selected===bay||bay===-1&&l===0;
   const layerIndex=kait&&l===5?5:kait&&l===3?4:kait&&l===4?3:l===5?(c.id===26?1.5:1):l;
   m.visible=step<2?!(kait&&(l===0||l===3)):step===2?l!==6:focused&&l<6&&(l!==5||c.id===26||c.id===25||kait);

   m.position.y=step===3?spread*[7,8,3,6,selected===4?9:5][c.id-25]*layerIndex:0;
   if(chic&&step===3)m.position.y=spread*(selected===4?[0,10,22,38,54]:[0,6,13,25,37])[l]||0;
   if(market&&step===3)m.position.y=spread*[0,6,12,27,42][l]||0;
   if(market&&m.userData.normal){
    const [x,y,h]=m.userData.normal;
    const shift=step===3?spread*(l===4?9:19):0;
    m.position.set(shift*x,step===3?spread*(h?27:12):0,shift*y);
   }
   const mat=m.material;
   mat.color.set(color);
   let opacity=l===6?(kait||market||chic?1:.47):market&&color===0xb6d9df?.16:1;
   if(step===1&&l>=2&&l<=5&&!(l===5&&c.id!==26&&c.id!==25&&!kait))opacity=alpha;
   if(step===2||step===3){
    if(!focused)opacity=market?.05:.10;
    else if(layer>=0) {
     if(l===layer){mat.color.set(0xe58d29);if(market&&color===0xb6d9df)opacity=.53;}else opacity=.19;
    }else if(step===2&&l<=4)mat.color.set([0x6e8176,0x31606b,0xb7633d,0xe29943,0xf3c868][l]);
    if(market&&step===2&&layer===-1){
    if(l===3)opacity=focused?.13:.02;
    if(l===4)opacity=.03;
    if(l<3&&!focused)opacity=.23;
   }
   if(market&&step===3&&layer===-1){
    if(l===2)mat.color.set(0x819395);
    if(l===1)mat.color.set(0x58757a);
    if(l===3)mat.color.set(0xbcb7a9);
    if(color===0xb6d9df)opacity=.33;
   }
    if(step===2&&l===5&&c.id!==26&&layer!==5)opacity=.1;
   }
   if(market&&l===4&&color===0xb6d9df&&step===1)opacity=alpha*.26;
   if(kait&&l===5&&step===2&&layer!==5)opacity=.08;
   if(kait&&l===7&&step===2)opacity=.12;
   if(kait&&l===5&&step===1)opacity=alpha;
   if(kait&&color===0xb4d9df)opacity=.19;
   if(chic&&step===2&&layer===-1&&l>=3)opacity=focused?(l===4?.06:.32):.02;
   if(chic&&color===0xb6d9df)opacity*=.45;
   mat.transparent=opacity<1;mat.opacity=opacity;mat.depthWrite=!mat.transparent;
   m.renderOrder=kait&&l===5?4:l===4?3:1;
  }
  if(chic&&step>=2){
   const court=selected===4;
   q('.ps-lead').textContent=court?(step===2?'Four gables span between five valley lines. The long beams carry reactions to paired posts at the sidelines, leaving the playing surface clear.':'The roof ends at the inner posts. The outer frame remains open. Each braced pair shares a pedestal and footing. Diagonal ties stabilize the long sides.'):d.notes[step];
   list.querySelectorAll('[data-load]').forEach(b=>b.textContent=componentNames()[+b.dataset.load]);
  }
  read.textContent=clicked||((step===1?'Teal and orange show two possible approaches. ':'')+(step<2?(d.pv||'No installed PV array identified in the published drawings.'):layer===-1?'Select a component to highlight its position within the support sequence.':componentNames()[layer]));
  list.querySelectorAll('[data-load]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.load===layer));
  draw();
 }
 const unit=i=>kait?'KAIT Plaza':c.id===29?['West sales','Middle sales','East sales','Sales and services','Court'][i]:d.unit+' '+String(i+1).padStart(2,'0');
 function toolbar(){
  bar.innerHTML=['Perspective','Axon','Plan',...((kait||market||chic)&&step===0?['Interior']:[])].map((s,i)=>'<button data-camera="'+i+'" aria-pressed="'+(i===mode)+'">'+s+'</button>').join('')+
   (step>=2&&!kait?'<select aria-label="Structural unit">'+Array.from({length:d.count},(_,i)=>'<option value="'+i+'">'+unit(i)+'</option>').join('')+'</select>':'')+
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
  update();if(mode===3)view(0);else if(!cam||prior===3||step===3||market&&(step===2||prior===2))view(mode);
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
  clicked=unit(bay)+' · '+(componentNames()[l]||'Occupied level');
  if(c.id===25&&l===4){
   const row=Math.max(1,Math.min(8,Math.floor((hit.point.z-108)/5.26/4.5)+1));
   const col=Math.max(1,Math.min(31,Math.floor(((hit.point.x-137.5)/5.22-4.4)/1.2)+1));
   const course=(hit.point.z-108)/5.26%4.5<2.24?1:2;
   clicked+=' · Row '+row+' / course '+course+' / panel '+col+' · '+d.pv;
  }
  update();
 };
 const observer=new ResizeObserver(resize);observer.observe(stage);set(0);
 return {set,destroy(){dead=true;cancelAnimationFrame(frame);observer.disconnect();control.dispose();ground.dispose();sun.shadow.dispose();
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose();});renderer.dispose();renderer.forceContextLoss();}};
}
