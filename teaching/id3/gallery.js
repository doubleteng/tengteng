import {bindSectionControls} from './section-controls.js?v=d3dbcc92e1';
import {bindSunlight} from './sun-controls.js?v=cc5100ed77';
import {hasRenderReferences,showRenderReferences} from './render-references.js?v=2c2ca1ea77-drive1';
const originalCity='./models/ann-arbor.glb';
const overview={key:'site',title:'Ann Arbor Farmers Market',type:'Urban context',overview:true,cover:'https://lh3.googleusercontent.com/d/1jVrDAQ823HOowmu9uacQybTdlEOh_2Hv=s0'};
const $=id=>document.getElementById(id);
const totalStudentSlots=14;
const placeholders=[];
let boardProjects=[];
const defaults=['Structure','Enclosure','Site','Interior'];
const colorSet={'Design site':'#c6815c',Structure:'#b67249',Enclosure:'#7d897b',Site:'#9fa581',Interior:'#b1a185','Urban context':'#b7b9af'};
let cases=[],caseHidden=null;
let actual=[],cityRecord=null,items=[],current,viewer,version=0,expanded=false;
let activeLoad, walkthrough, walkthroughRequest=0;
const playButton=$('walkthrough-play');
const fullscreenPlay=$('walkthrough-fullscreen'), screen=$('model-screen'), tourToggle=$('tour-toggle');
let tourStarted=false,tourLauncher=playButton,wasNativeFullscreen=false;
let focusAfterNativeExit;
const nativeFullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement;
const screenExpanded=()=>screen.classList.contains('is-fullscreen');
function syncTourControls(){
 const full=screenExpanded();
 fullscreenPlay.hidden=playButton.hidden;
 fullscreenPlay.disabled=playButton.disabled;
 $('tour-bar').hidden=!tourStarted&&!(full&&!playButton.hidden&&!playButton.disabled);
 $('tour-enlarge').hidden=!tourStarted||full;
 tourToggle.textContent=tourStarted?'Stop walkthrough':'Play walkthrough';
 const label=full?'Exit fullscreen':'Expand viewer';
 $('full').title=label;
 $('full').setAttribute('aria-label',label);
}
function setExpanded(full){
 screen.classList.toggle('is-fullscreen',full);
 document.documentElement.classList.toggle('model-fullscreen',full);
 syncTourControls();
}
function exitNativeFullscreen(){
 if(nativeFullscreen()!==screen)return;
 const exit=document.exitFullscreen||document.webkitExitFullscreen;
 if(exit)Promise.resolve(exit.call(document)).catch(()=>{});
}
function expandScreen(){
 if(screenExpanded())return;
 focusAfterNativeExit=null;
 setExpanded(true);
 const request=screen.requestFullscreen||screen.webkitRequestFullscreen;
 // Keep the viewport-sized layout when native fullscreen is unavailable.
 if(request)try{Promise.resolve(request.call(screen)).catch(()=>{});}catch{}
}
function collapseScreen(){
 if(screenExpanded())setExpanded(false);
 exitNativeFullscreen();
}
function fullscreenChanged(){
 if(nativeFullscreen()===screen){
  wasNativeFullscreen=true;
  if(!screenExpanded())exitNativeFullscreen();
 }else if(wasNativeFullscreen){
  wasNativeFullscreen=false;
  if(screenExpanded()){
   if(tourStarted)stopTour();
   else{setExpanded(false);$('full').focus({preventScroll:true});}
  }
  if(focusAfterNativeExit){
   requestAnimationFrame(focusAfterNativeExit);
   focusAfterNativeExit=null;
  }
 }
}
document.addEventListener('fullscreenchange',fullscreenChanged);
document.addEventListener('webkitfullscreenchange',fullscreenChanged);
function unlockWalkthrough(){
 document.removeEventListener('keydown',stopWalkthroughOnEscape,true);
 walkthrough=null;
 tourStarted=false;
 $('viewport').inert=false;
 document.querySelector('#gallery .inspector').inert=false;
 playButton.textContent='Play walkthrough';
 if(current?.url)playButton.disabled=false;
 collapseScreen();
 syncTourControls();
}
function leaveWalkthrough(){
 walkthroughRequest++;
 walkthrough?.cancel();
 unlockWalkthrough();
}
function stopWalkthroughOnEscape(event){
 if(event.key!=='Escape')return;
 event.preventDefault();
 event.stopImmediatePropagation();
 stopTour();
}
function stopTour(){
 leaveWalkthrough();
 returnTourFocus();
}
function returnTourFocus(){
 const requested=walkthroughRequest,button=tourLauncher;
 const focus=()=>{
  if(requested===walkthroughRequest&&!tourStarted&&!screenExpanded()&&nativeFullscreen()!==screen)
   button.focus({preventScroll:true});
 };
 // Browsers may keep focus inside the fullscreen top layer until its exit event.
 focusAfterNativeExit=focus;
 focus();
 requestAnimationFrame(focus);
}
document.addEventListener('keydown',event=>{
 if(event.key!=='Tab'||!screenExpanded())return;
 const focusable=[...screen.querySelectorAll('button,input,select,a[href],[tabindex]')].filter(el=>
  el.tabIndex>=0&&!el.disabled&&!el.closest('[inert],[hidden]')&&el.getClientRects().length
 );
 const first=focusable[0],last=focusable.at(-1),currentFocus=document.activeElement;
 if(first&&(!focusable.includes(currentFocus)||currentFocus===(event.shiftKey?first:last))){
  event.preventDefault();
  (event.shiftKey?last:first).focus({preventScroll:true});
 }
},true);
async function startTour(launcher){
 if(tourStarted||playButton.disabled)return;
 focusAfterNativeExit=null;
 tourStarted=true;
 tourLauncher=launcher===fullscreenPlay?fullscreenPlay:playButton;
 const requested=++walkthroughRequest,project=current;
 playButton.disabled=true;
 document.addEventListener('keydown',stopWalkthroughOnEscape,true);
 if(launcher===fullscreenPlay)expandScreen();
 syncTourControls();
 try{
  const {hasWalkthrough,playWalkthrough}=await import('./model-walkthrough.js?v=300c2986e8');
  if(requested!==walkthroughRequest||current!==project)return;
  if(!hasWalkthrough(project.key))throw Error('No walkthrough for this project');
  status('');
  $('viewport').inert=true;
  document.querySelector('#gallery .inspector').inert=true;
  playButton.textContent='Looping walkthrough · Esc to stop';
  if(screenExpanded())tourToggle.focus({preventScroll:true});
  walkthrough=playWalkthrough(viewer,project.key,{
   recording:project.tourVersion,
   revision:new URL(project.url,document.baseURI).searchParams.get('v'),
   onEnd:()=>{
   if(requested!==walkthroughRequest)return;
   unlockWalkthrough();
   returnTourFocus();
  }});
  if(!walkthrough)throw Error('The selected model has no camera route');
 }catch(error){
  if(requested===walkthroughRequest){unlockWalkthrough();status('The walkthrough could not start. Select Play walkthrough to retry.');}
  console.error(error);
 }
}
playButton.onclick=()=>startTour(playButton);
fullscreenPlay.onclick=()=>startTour(fullscreenPlay);
$('tour-enlarge').onclick=()=>{expandScreen();tourToggle.focus({preventScroll:true});};
tourToggle.onclick=()=>{if(tourStarted)stopTour();else startTour(tourToggle);};
$('show-render').onclick=()=>showRenderReferences(current.key,$('info'),$('info-content'));
const sectionControls=bindSectionControls(()=>viewer,closeLens);
const dollyButton=$('dolly-toggle'),dollyPanel=$('dolly-panel'),lens=$('dolly-lens');
function closeLens(){
 dollyPanel.hidden=true;dollyButton.setAttribute('aria-expanded','false');
}
function syncLens(){
 const value=viewer?.project?viewer.getDollyZoom():null;
 dollyButton.disabled=value==null;
 if(value==null){closeLens();return;}
 lens.value=value;$('lens-value').textContent=Math.round(value)+'°';
 lens.setAttribute('aria-valuetext',Math.round(value)+' degree field of view');
}
dollyButton.onclick=()=>{
 sectionControls.close();
 dollyPanel.hidden=!dollyPanel.hidden;
 dollyButton.setAttribute('aria-expanded',String(!dollyPanel.hidden));
 if(!dollyPanel.hidden){syncLens();lens.focus({preventScroll:true});}
};
lens.oninput=()=>{if(viewer?.project){viewer.setDollyZoom(Number(lens.value));syncLens();}};
document.addEventListener('pointerdown',e=>{if(!dollyPanel.hidden&&!dollyPanel.contains(e.target)&&!dollyButton.contains(e.target))closeLens();});
dollyPanel.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();closeLens();dollyButton.focus();}};
const status=(s)=>{const el=$('viewer-message');el.textContent=s;el.hidden=!s;};
let viewerReady;
function getViewer(){
 if(!viewerReady){
  viewerReady=Promise.all([import('./viewer.js?v=f87bc6e43a-drive1'),import('./annotations.js?v=3ded1c6517')]).then(([{AtlasViewer},{SiteAnnotations}])=>{
   viewer=new AtlasViewer($('canvas-box'));
   viewer.sunControls=sunControls;
   viewer.annotations=new SiteAnnotations(viewer,layerRow);
   return viewer;
  }).catch(error=>{viewerReady=null;throw error;});
 }
 return viewerReady;
}
function txt(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;}
function tab(which){
 for(const [t,id] of [['layers','layer-panel'],['annotations','annotations-panel']]){
  $('tab-'+t).setAttribute('aria-selected',String(t===which));$(id).hidden=t!==which;
 }
}
$('tab-layers').onclick=()=>tab('layers');
$('tab-annotations').onclick=()=>{tab('annotations');viewer?.activate();};
$('district-plan').onclick=()=>withModel(v=>{$('camera').value='district';v.view('district');syncLens();saveViewLink();});
$('annotation-sources').onclick=()=>info('sources');
function drawCards(){
 const container=$('cards');container.replaceChildren();
 for(const x of items){
  const link=txt('a','','card');link.href='#model-'+x.key;
  if(!x.caseStudy)link.dataset.student='';
  const art=txt('span','','card-art');
  if(x.cover){const image=new Image();image.loading='lazy';image.decoding='async';image.alt='';image.src=x.cover;art.append(image);}
  const label=x.caseStudy?'Teaching case':x.author;
  link.append(art,txt('span',x.title,'card-title'),txt('span',[label,x.material].filter(Boolean).join(' · '),'card-meta'));
  container.append(link);
 }
 const slots=$('project-slots');slots.replaceChildren();
 for(const x of placeholders){
  const link=txt('a','','ex-slot');link.href='#model-'+x.key;
  link.append(txt('strong',x.title),txt('span','View shared site'));
  slots.append(link);
 }
 for(const project of boardProjects){
  const item=txt('details','','board-statement');
  const entry=txt('summary','');
  entry.append(txt('strong',project.title),txt('span',project.author+' · Design statement'));
  item.append(entry,...project.statement.map(text=>txt('p',text)));
  slots.prepend(item);
 }
 $('pending-projects').hidden=!placeholders.length&&!boardProjects.length;
 const count=(n,label)=>n+' '+label+(n===1?'':'s');
 $('count').textContent=count(actual.length,'student model')+' online · '+count(cases.length,'teaching case');
}
function grouped(paths, customGroups=current?.layerGroups||[]){
 const groups=new Map();
 for(const path of paths){
  const normalized=path.split(/\s*(?:\/|::|·)\s*/);
  const custom=customGroups.find(({prefix})=>prefix.every((word,i)=>normalized[i]===word));
  let g=normalized[0];
  if(custom)g=custom.label;
  else if(viewer?.structuralPaths?.has(path)&&!/^(?:Energy|Environmental)$/.test(g))g='Structure';
  else if(/struct|framing|column|beam|truss|结构/i.test(g))g='Structure';
  else if(/enclos|envelop|facad|cladd|curtain|roof|围护/i.test(g))g='Enclosure';
  else if(/site|landscap|terrain|pav|场地/i.test(g))g='Site';
  else if(/interior|furn|program|室内/i.test(g))g='Interior';
  if(!groups.has(g))groups.set(g,[]);groups.get(g).push(path);
 }
 return new Map([...groups].sort(([a],[b])=>(defaults.includes(a)?defaults.indexOf(a):20)-(defaults.includes(b)?defaults.indexOf(b):20)||a.localeCompare(b)));
}
function layerRow(name,checked,color,change,sub=false,mixed=false){
 const l=txt('label','','layer-row'+(sub?' sub':'')),s=txt('span',''),c=txt('i','','swatch');
 c.style.background=color;s.append(c,document.createTextNode(name));const input=document.createElement('input');input.type='checkbox';input.checked=checked;input.indeterminate=mixed;input.setAttribute('aria-label',name);input.onchange=()=>change(input.checked);l.append(s,input);return l;
}
function fillLayers(){
 const box=$('layer-list');box.replaceChildren();
 const paths=viewer?.project&&viewer.paths?[...viewer.paths.keys()]:defaults;
 for(const [group,members] of grouped(paths)){
  const enabled=members.filter(p=>!viewer?.hidden.has(p)).length;
  box.append(layerRow(group,enabled>0,colorSet[group]||'#8d927e',async yes=>{await activeLoad;if(viewer?.project){viewer.setPaths(members,yes);fillLayers();}},false,enabled>0&&enabled<members.length));
  if(expanded)for(const path of members)box.append(layerRow(path.split(/\s*(?:\/|::)\s*/).at(-1),!viewer?.hidden.has(path),colorSet[group]||'#8d927e',yes=>{viewer.setPaths([path],yes);fillLayers();},true));
 }
 if(current&&!current.overview&&current.url){
  box.append(layerRow('Project edges',viewer?.projectEdges!==false,'#49443e',yes=>withModel(v=>v.setProjectEdges(yes))));
 }
 if(current){
  box.append(layerRow('Urban context',viewer?.cityVisible!==false,colorSet['Urban context'],async yes=>{await activeLoad;if(viewer?.project){viewer.setCity(yes);fillLayers();}}));
  if(viewer?.cityVisible&&viewer.activity)box.append(layerRow('Street activity',viewer.activityChoice!==false,'#58777a',yes=>{
   viewer.activityChoice=yes;viewer.activity.setEnabled(yes);viewer.draw();
  },true));
  if(viewer?.cityVisible)box.append(layerRow('Context edges',viewer.contextEdges,'#665f56',yes=>viewer.setContextEdges(yes),true));
  if(viewer?.cityVisible&&viewer.cityURL===originalCity)box.append(layerRow('Context building colors',viewer.buildingColors,'#a37861',yes=>viewer.setBuildingColors(yes),true));
  if(expanded&&viewer?.cityVisible)for(const path of viewer.cityPaths)box.append(layerRow(path,!viewer.hiddenCity.has(path),colorSet['Urban context'],yes=>{viewer.activate();if(yes)viewer.hiddenCity.delete(path);else viewer.hiddenCity.add(path);viewer.applyModes();fillLayers();},true));
 }
 $('details-btn').textContent=expanded?'Collapse':'Expand';
}
function setProjectViews(project){
 const group=$('project-cameras');
 group.replaceChildren();
 for(const {id,label} of project.viewpoints||[])group.append(new Option(label,id));
 group.label=project.title;
 group.hidden=group.disabled=!group.childElementCount;
}
function frameLabel(project){
 return project?.frameLabel||'Isolate timber frame';
}
function saveViewLink(){
 const camera=$('camera').value;
 const preset=camera==='perspective'?'':'?view='+encodeURIComponent(camera);
 history.replaceState(null,'','#model-'+current.key+preset);
}
async function selectModel(x,initialView='perspective'){
 leaveWalkthrough();
 sectionControls.reset();$('street-start').disabled=true;const seq=++version;current=x;caseHidden=null;closeLens();dollyButton.disabled=true;
 const filmEligible=actual.some(p=>p.key===x.key && p.url);
 $('case-actions').hidden=!(filmEligible||x.caseStudy||x.frameLabel||x.statement?.length);$('student-statement').hidden=!x.statement?.length;$('student-studies').hidden=!x.studies?.length;$('case-notes').hidden=!x.caseStudy;
 $('student-statement').textContent=x.statementLabel||'Design statement';
 $('film-link').hidden=!filmEligible;
 playButton.hidden=!filmEligible;playButton.disabled=true;
 syncTourControls();
 $('show-render').hidden=!hasRenderReferences(x.key);
 $('case-frame').hidden=!(x.caseStudy||x.frameLabel);$('case-frame').setAttribute('aria-pressed','false');$('case-frame').textContent=frameLabel(x);
 setProjectViews(x);
 $('case-cameras').disabled=$('case-cameras').hidden=!x.caseStudy;expanded=false;status('Loading 3D model…');
 $('model-title').textContent=x.title;$('model-kind').textContent=x.overview?'SHARED URBAN MODEL':x.caseStudy?'ID3 TEACHING CASE':x.demo?'DEMONSTRATION MODEL':['STUDIO PROJECT '+(x.number||x.key),x.status].filter(Boolean).join(' · ');
 $('model-author').textContent=x.overview?'Kerrytown / Ann Arbor, Michigan':x.caseStudy?x.material+' · Market and public institution':x.demo?x.material+' / '+x.type:x.author+' · '+x.material;
 const cover=$('model-loading-cover');
 if(x.cover)cover.src=x.cover;
 cover.hidden=!x.cover;
 $('camera').disabled=true;$('camera').value='perspective';$('viewport').setAttribute('aria-busy','true');
 const city=cityRecord?.url || originalCity;
 $('context-cameras').disabled=$('context-cameras').hidden=city!==originalCity;
 try{
  activeLoad=getViewer().then(view=>seq===version?view.show(x,city):null);
  fillLayers();const result=await activeLoad;if(!result||seq!==version)return;
  const view=viewer;
  if(x.overview){
   view.cityVisible=true;view.hiddenCity.clear();view.mode='material';view.contextEdges=true;view.buildingColors=true;view.applyModes();
  }
  $('material-mode').value=view.mode;$('material-references').hidden=city!==originalCity;fillLayers();
  sunControls.apply(false);updateTones();updateReceivers();
  const option=Array.from($('camera').options).find(o=>o.value===initialView);
  if(option&&initialView!=='perspective'&&!option.parentElement.disabled){
   $('camera').value=initialView;view.view(initialView,false);
  }
  syncLens();
  // Show the requested camera's first completed frame, including the worker path.
  view.draw();await new Promise(requestAnimationFrame);await view.renderer.wait?.();
  if(seq===version){playButton.disabled=!filmEligible;syncTourControls();$('street-start').disabled=false;sectionControls.ready();}
  if(seq===version)status(result.cityError?'The urban model could not load. Reload to try again.':'');
 }catch(e){if(seq===version)status('Interactive view unavailable. '+(e.message?.includes('WebGL')?'Enable WebGL in your browser to orbit the model.':'Reload to try again.'));}
 finally{if(seq===version){$('camera').disabled=false;$('viewport').setAttribute('aria-busy','false');}}
}
$('details-btn').onclick=()=>{expanded=!expanded;fillLayers();};
async function withModel(fn){try{await activeLoad;if(viewer?.project)fn(viewer);}catch{status('The interactive model is unavailable.');}}
$('camera').onchange=()=>withModel(v=>{v.view($('camera').value);syncLens();saveViewLink();});
function fitProject(v){
 const camera=$('camera');
 if(v.caseStudy||current?.viewpoints?.length)camera.value='perspective';
 v.view(camera.value);syncLens();saveViewLink();
}
$('fit').onclick=()=>withModel(fitProject);
$('zin').onclick=()=>withModel(v=>v.changeZoom(1.22));$('zout').onclick=()=>withModel(v=>v.changeZoom(1/1.22));
$('material-mode').onchange=()=>withModel(v=>v.setMode($('material-mode').value));
const sunControls=bindSunlight((azimuth,altitude,interactive)=>viewer?.setSun(azimuth,altitude,interactive));
function updateTones(){
 const light=Number($('shadow-light').value),dark=Number($('shadow-dark').value);
 $('light-value').textContent=light;$('dark-value').textContent=dark;
 viewer?.setShadowTones(light,dark);
}
$('shadow-light').oninput=$('shadow-dark').oninput=updateTones;
function updateReceivers(){
 const enabled=$('shadows').checked;
 $('shade-faces').disabled=$('shade-ground').disabled=!enabled;
 viewer?.setShadowReceivers($('shade-faces').checked,$('shade-ground').checked);
}
$('shade-faces').onchange=$('shade-ground').onchange=updateReceivers;
$('site-view').onclick=()=>{location.hash='model-site';};
$('shadows').onchange=()=>withModel(v=>{v.setShadows($('shadows').checked);updateReceivers();});
$('full').onclick=()=>{if(screenExpanded())collapseScreen();else expandScreen();};
$('viewport').onkeydown=e=>{if(e.target!==$('viewport')||viewer?.walkMode?.active)return;
 const actions={ArrowLeft:v=>v.orbit(-.1,0),ArrowRight:v=>v.orbit(.1,0),ArrowUp:v=>v.orbit(0,-.08),ArrowDown:v=>v.orbit(0,.08),'+':v=>v.changeZoom(1.2),'=':v=>v.changeZoom(1.2),'-':v=>v.changeZoom(1/1.2),'0':fitProject};
 if(actions[e.key]){e.preventDefault();withModel(actions[e.key]);}
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&screenExpanded()&&!tourStarted&&!viewer?.walkMode?.active){
  collapseScreen();$('full').focus({preventScroll:true});
 }
});
$('viewport').addEventListener('pointerdown',e=>{if(!e.target.closest('button,select')&&!viewer?.project)status('Loading the 3D model…');});
$('material-references').onclick=async()=>{
 const body=$('info-content');body.innerHTML='<p class="kicker"><i></i> URBAN CONTEXT</p><h2>Building materials</h2><p>Kerrytown District photographs document the street-facing windows, storefronts, porches and masonry shown below. The city’s 2026 aerial imagery locates the visible roof features. Open a building’s references to compare its model with the photographs.</p>';
 $('info').showModal();
 try{
  const response=await fetch('./models/building-materials.json?v=42e896fb85');if(!response.ok)throw Error();
  const refs=await response.json();
  if(!$('info').open||!body.querySelector('h2')?.textContent.includes('Building materials'))return;
  const list=txt('div','','material-list');
  for(const f of refs){
   const item=txt('div','','material-item'),sw=txt('i','','material-chip');sw.style.background=f.wallColor;
   const col=txt('div','');col.append(txt('strong',f.name),txt('span',f.material));
   for(const part of f.components||[]){
    const row=txt('span','', 'component-material');
    const chip=txt('i','','material-chip');chip.style.background=part.color||part.wallColor;
    row.append(chip,document.createTextNode(part.name+' · '+part.material));
    if(part.capMaterial)row.append(document.createTextNode(', '+part.capMaterial));
    col.append(row);
   }
   const links=txt('div','','material-links');
   for(const [label,url] of [['Reference',f.source],['Street View',f.streetView],...(f.links||[])]){
    if(!url||!/^https:\/\//.test(url)||(label==='Reference'&&url===f.streetView))continue;
    const a=txt('a',label);a.href=url;a.target='_blank';a.rel='noopener';links.append(a);
   }
   col.append(links);item.append(sw,col);list.append(item);
  }
  body.append(list);
 }catch{body.append(txt('p','Reference list could not load. Reopen to try again.'));}
};
const guides={
 sources:'<p class="kicker"><i></i> KERRYTOWN</p><h2>Map sources</h2><p>The 1,640 × 1,640 ft district is registered to the studio Rhino model using surrounding building outlines. The original model defines the design-site boundary. Municipal footprint and average-height records supply the additional building masses.</p><p>Street trees use municipal inventory locations. Tree crowns are schematic. The original Rhino surfaces define the streets, curbs and planting beds around the market. Municipal pavement edges and city orthophotos supply the ground surfaces farther out. Road direction and total lane count come from individual municipal road segments.</p><p>TheRide stops and routes reflect the November 15, 2026 – January 23, 2027 schedule. Parking outlines show public facilities outside the studio site. County lot boundaries follow the 2026 city aerial, and access hours follow the county facility records. The Fourth &amp; Catherine lot was redeveloped as Dunbar Tower. The curbside layer shows angled parking on Detroit Street and parallel parking on North Fourth Avenue. Bike rack dots follow individual DDA inventory points on Fourth, Fifth and Detroit. Select a bicycle symbol for the number of racks and spaces at that address.</p><div class="map-source-links"><a target="_blank" rel="noopener" href="https://a2maps.a2gov.org/a2arcgis/rest/services/OSI/BuildingFootprints/MapServer/0">Building footprints · Woolpert and City of Ann Arbor</a><a target="_blank" rel="noopener" href="https://a2maps.a2gov.org/a2arcgis/rest/services/CachedBasemaps/BaseMap/MapServer/13">Road centerlines · City of Ann Arbor</a><a target="_blank" rel="noopener" href="https://a2maps.a2gov.org/a2arcgis/rest/services/CachedBasemaps/BaseMap/MapServer/15">Pavement edges · City of Ann Arbor</a><a target="_blank" rel="noopener" href="https://data.a2gov.org/city-of-ann-arbor/street-trees">Street tree inventory · City of Ann Arbor</a><a target="_blank" rel="noopener" href="https://a2maps.a2gov.org/a2arcgis/rest/services/CachedAerials/2026Color/MapServer">2026 orthophoto · City of Ann Arbor</a><a target="_blank" rel="noopener" href="https://kerrytowndistrict.org/photo-gallery">Exterior photographs · Kerrytown District Association</a><a target="_blank" rel="noopener" href="https://www.a2dda.org/parking-map/">Public parking · Ann Arbor DDA</a><a target="_blank" rel="noopener" href="https://a2-mi.maps.arcgis.com/apps/instant/sidebar/index.html?appid=5fc85727c32b4fad997fd8cc42fa7d40">Bicycle parking inventory · Ann Arbor DDA</a><a target="_blank" rel="noopener" href="https://kerrytown.com/visit/">Market-day parking access · Kerrytown</a><a target="_blank" rel="noopener" href="https://www.a2gov.org/parks-and-recreation/parks-and-places/ann-arbor-farmers-market/">Getting to the market · City of Ann Arbor</a><a target="_blank" rel="noopener" href="https://content.civicplus.com/api/assets/69dbdba8-a300-4ecc-8b24-b57276bc9fed">County parking hours · Washtenaw County</a><a target="_blank" rel="noopener" href="https://www.theride.org/business/software-developers">Stops and routes · TheRide</a><a target="_blank" rel="noopener" href="https://www.google.com/maps/@42.2841888,-83.7468859,417m/data=!3m1!1e3">Site location · Google Maps</a></div><p class="annotation-credit">Transit scheduling, geographic, and real-time data provided by permission of AAATA/TheRide</p>',
 guide:'<p class="kicker"><i></i> RHINO SUBMISSION</p><h2>Model guide</h2><h3>Third-person street exploration</h3><p>Select GTA6 mode to follow a character through the district at sunset. From first-person Walk, press G or select GTA mode to switch to third person at your current position and facing direction. Use WASD to move, Shift to run, and the mouse or Q/E to turn. Approach a low rail to vault, or face it and tap Space. At a wall, press Space and hold W to climb. The character pulls onto a clear ledge or roof. Release W and Space to drop. Shift + Space gives a longer jump. F operates doors. On touchscreens, drag to look and use the movement pad. In Walk or GTA6 mode, press T or tap Sunlight. Drag the two dials or use the left and right arrows for direction and the up and down arrows for height. Press T again or tap the scene to resume looking around. Esc closes the dials first, then exits the walk.</p><h3>One city, fourteen projects</h3><p>The surrounding 1,640 × 1,640 ft district stays in view across camera settings and student projects. Each student submits one Rhino file containing their building and designed site. Keep the studio template’s origin, north direction and site elevation. Keep the file’s document units defined. The viewer displays lengths in feet and inches.</p><h3>Organize the Rhino layers</h3><p>Use parent layers such as Structure, Enclosure, Site and Interior. Keep specific elements on sublayers, for example Structure::Glulam beams and Enclosure::Glazing. Assign render materials and embed image textures.</p><h3>Prepare the display geometry</h3><p>Open a Shaded viewport and save the .3dm with render meshes. Inspect curved members, panel edges and thin connections before submitting. Avoid “Save small,” which omits the cached meshes. For features the importer cannot reproduce, export a self-contained GLB with materials and layer groups.</p><h3>Explore the model</h3><p>Drag to orbit, right-drag to pan and scroll to zoom. Double-click a floor, ramp, roof panel, skylight or PV module with clear headroom to enter Walk mode at eye level. Move with W/A/S/D, turn with Q/E, or look around with the mouse. Hold Shift to run. Press Space to jump. Hold Shift and press Space for a forward super jump. Steer with W/A/S/D to clear railings or land on a roof. On touchscreens, hold Run and tap Jump. Face an operable door and press F to open or close it. Esc returns to your previous orbit view. On a touchscreen, drag with one finger or pinch with two. Dolly zoom varies the lens and camera distance together. Open Section and choose a horizontal or vertical clipping plane. The cut applies to the design site and its project. Surrounding buildings, streets, and trees stay whole. Drag the slider or enter a distance in feet. Horizontal cuts use the model elevation datum. Vertical cuts measure from the model center along X or Z. The heavier line marks the actual cut through visible geometry. A solid earth tone fills the cut through modeled site volumes, following the terrain, steps and excavations. Project edges toggles thin outlines independently. Flip cut side reveals the opposite half. Sunlight and cast shadows follow the visible geometry. Walking and GTA mode show the complete model. Returning to orbit restores your cut. Choose Off to restore the complete view. Select Expand under Layers for individual Rhino sublayers. Drag the sun around the compass to change its direction. Drag the sun along the arc to raise or lower it. Open Sunlight above the compass to use an Ann Arbor date and local time. The site center is approximate. The highlighted footprint traces the opening in the Rhino model. True north is estimated from the municipal building footprints at 2.25° west of Rhino +Y. Use Annotations to inspect transit, parking and street segments, or District plan to see the surrounding blocks.</p>'
};
function info(which){
 const content=$('info-content');
 content.innerHTML=guides[which];
 if(which==='guide'&&current?.sitePlacementNote){
  content.prepend(txt('h3','This project’s site placement'),txt('p',current.sitePlacementNote));
 }
 $('info').showModal();
}
$('guideBtn').onclick=()=>info('guide');
$('film-link').onclick=()=>{location.href='./film/?project='+encodeURIComponent(current.key)};
$('student-statement').onclick=()=>{
 if(!current?.statement?.length)return;
 $('info-content').replaceChildren(txt('p',current.statementCredit||current.author,'kicker'),txt('h2',current.statementLabel||'Design statement'),...current.statement.map(p=>txt('p',p)));
 if(current.modelNote)$('info-content').append(txt('h3','Model note'),txt('p',current.modelNote));
 $('info').showModal();
};
$('student-studies').onclick=()=>{
 if(!current?.studies?.length)return;
 const content=txt('article','','case-story study-drawings');
 content.append(txt('p',current.title,'kicker'),txt('h2','Study drawings'));
 for(const study of current.studies){
  const figure=document.createElement('figure');
  const link=document.createElement('a');
  link.href=study.src;link.target='_blank';link.rel='noopener';
  const image=new Image();image.alt=study.alt;image.src=study.src;image.decoding='async';
  link.append(image);figure.append(link,txt('figcaption',study.label));content.append(figure);
 }
 $('info-content').replaceChildren(content);
 $('info').showModal();
};
$('case-notes').onclick=()=>{
 if(!current?.caseStudy)return;
 $('info-content').replaceChildren($('market-switchback-notes').content.cloneNode(true));$('info').showModal();
};
$('case-frame').onclick=()=>withModel(v=>{
 if(!(current?.caseStudy||current?.frameLabel))return;
 if(caseHidden){v.hidden=caseHidden;caseHidden=null;}
 else{
  caseHidden=new Set(v.hidden);
  const keep=new Set(current.caseStudy?[]:v.structuralPaths);
  for(const [group,paths] of grouped(v.paths.keys())){
   if(group==='Structure'||(!current.caseStudy&&group==='Site')){
    for(const path of paths){
     if(current.caseStudy&&/CLT.*roof|cross laminated roof panels|lower-ground slab|public ground floor|eastern plinth|studios and bridges|forum and terraces/i.test(path))continue;
     keep.add(path);
    }
   }
  }
  v.hidden=new Set([...v.paths.keys()].filter(path=>!keep.has(path)));
 }
 v.applyModes();fillLayers();
 $('case-frame').setAttribute('aria-pressed',String(!!caseHidden));
 $('case-frame').textContent=caseHidden?'Restore layers':frameLabel(current);
});
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});
const infoDialog = $('info');
infoDialog.addEventListener('click', event => { if (event.target === infoDialog) infoDialog.close(); });

async function refresh() {
  const response = await fetch('./models/catalog.json', {cache: 'no-cache'});
  if (!response.ok) throw new Error('The exhibition catalog could not be loaded.');
  const catalog = await response.json();
  cityRecord = catalog.city || null;
  boardProjects = catalog.boardProjects || [];
  actual = catalog.projects.slice().sort((a, b) => a.key.localeCompare(b.key));
  cases = (catalog.cases || []).map(x=>({...x,caseStudy:true}));
  items = [...actual,...cases];
}
function setLayout(item){
 const detail=item!==overview;
 const frame=$('gallery'),mount=$(detail?'project-stage':'site-stage');
 const inspector=frame.querySelector('.inspector');
 if(frame.parentElement!==mount){
  viewer?.walkMode?.exit();mount.append(frame);
 }
 frame.classList.toggle('site-only',!!item.overview);
 inspector.hidden=!!item.overview;
 frame.querySelector('#annotation-map').style.display=item.overview?'none':'';
 for(const id of ['home-intro','collection','studio'])$(id).hidden=detail;
 $('project-view').hidden=!detail;
 $('project-view-title').textContent=item.placeholder?item.title+' · Shared site':item.title;
 $('site-view').hidden=!!item.overview;
}
function readRoute(){
 const [key,query]=location.hash.startsWith('#model-')?location.hash.slice(7).split('?'):[];
 const slot=/^student-(\d+)$/.exec(key||'');
 const item=items.find(x=>x.key===key)||
  (slot&&actual.find(x=>Number(x.number)===Number(slot[1])))||
  placeholders.find(x=>x.key===key)||overview;
 return {item,view:new URLSearchParams(query).get('view')||'perspective',modelLink:!!key};
}
async function route(scroll=true){
 const {item,view,modelLink}=readRoute();
 setLayout(item);
 if(scroll){
  if(item!==overview){
   window.scrollTo(0,0);$('project-view-title').focus({preventScroll:true});
  }else if(location.hash==='#collection'||location.hash==='#studio'||location.hash==='#gallery'){
   $(location.hash.slice(1)).scrollIntoView({block:'start'});
  }else if(modelLink){
   $('model-site').scrollIntoView({block:'nearest'});
  }else if(location.hash==='#top')window.scrollTo(0,0);
 }
 if(current!==item)await selectModel(item,view);
 else if(!walkthrough&&modelLink&&viewer?.project&&$('camera').value!==view){
  const option=[...$('camera').options].find(o=>o.value===view&&!o.parentElement.disabled);
  if(option){$('camera').value=view;viewer.view(view,false);syncLens();}
 }
}
async function init(){
 let failed=false;
 try{await refresh();}catch{failed=true;}
 const occupied=new Set([...actual,...boardProjects].map(project=>Number(project.number)));
 for(let n=1;n<=totalStudentSlots;n++){
  if(occupied.has(n))continue;
  const number=String(n).padStart(2,'0');
  placeholders.push({...overview,key:'student-'+number,title:'Student project '+number,placeholder:true});
 }
 drawCards();
 window.addEventListener('hashchange',()=>route());
 await route(!!location.hash);
 if(failed)status('The project catalog could not load. Reload to see student work.');
}
init();
