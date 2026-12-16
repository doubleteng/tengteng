import {gallery} from './case-gallery.js';
import {paths} from './load-paths.js';
import {imageList,readingTip} from './reading-images.js';
import {lessons,questions,nextSteps,layers,lessonText,explain} from './learn.js';
import {caseImage} from './case-media.js?v=7a7c49e38d';
import {readFittings} from './fitted-interfaces.js';
import {projectRecords} from './project-records.js';
import {StudyViewport} from './study-viewport.js';

const base=new URL('.',import.meta.url),hub='/teaching/id3/enclosure/';
// The two detail scales share one teaching step and one bookmarked joint.
const steps=[
  {label:'Structure',id:'structure',view:0},
  {label:'Enclosure',id:'enclosure',view:1},
  {label:'Panel joints & layers',id:'panels',view:3},
  {label:'Attachment',id:'attachment',view:5}
];
const detailView=view=>view===3||view===4;
const stepFor=view=>steps.find(s=>s.view===view)||(view===4?steps[2]:steps[0]);
function route(params,suffix=''){
  const value=params.get('view'+suffix);
  if(value==='zones')return {view:1,slot:0};
  if(value==='layers')return {view:4,slot:0};
  if(value==='joints')return {view:3,slot:0};
  const step=steps.find(s=>s.id===value)||steps[0];
  const focus=Number(params.get('focus'+suffix));
  if(step.view===3&&(focus===1||focus===2))return {view:4,slot:focus-1};
  if(step.view===5)return {view:5,slot:focus===2?1:0};
  return {view:step.view,slot:step.view===3&&params.get('active'+suffix)==='2'?1:0};
}
const $=(root,s)=>root.querySelector(s);
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function link(label,url){const a=el('a','hb-external',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function button(label,cb){const b=el('button','',label);b.type='button';b.onclick=cb;return b;}
const query=new URLSearchParams(location.search);
function pickOption(sel,items){sel.replaceChildren(...items.map(([label,id])=>new Option(label,id)));}
function titleCase(s){return s.charAt(0).toUpperCase()+s.slice(1);}
class CasePage{
  constructor(root,item,save){
    this.root=root;this.item=item;this.save=save;this.get=s=>$(root,s);
    root.innerHTML=`<header class="study-title"><div><a class="back-index" href="${hub}">Case index</a><h1></h1><p class="hb-byline"></p></div><p class="hb-system"></p></header>
    <div class="study-bar"><div class="hb-stages" role="group" aria-label="Model views"></div><label class="study-variant" hidden>Building<select aria-label="Building or assembly"></select></label></div>
    <div class="study-content"><div class="study-main"><div class="study-context" aria-live="polite"><strong></strong><span></span></div>
    <div class="load-controls" hidden>
      <button type="button" class="load-start" aria-pressed="false">Follow the load</button>
      <button type="button" class="load-alt" hidden>Track cover</button>
      <div class="load-guide" role="group" aria-label="Load path" hidden></div>
    </div>
    <div class="hb-screen">    <div class="hb-panel-focus" role="group" aria-label="Panel detail scale" hidden>
      <button type="button" class="hb-joint-focus">Joint</button>
      <button type="button" class="hb-unit-focus">Panel 1</button><button type="button" class="hb-unit-focus">Panel 2</button>
    </div>
<div class="hb-status" role="status">Loading 3D model…</div></div>
    <div class="hb-tools"><label>Camera<select aria-label="Camera"><option value="perspective">Perspective</option><option value="axon">Parallel view</option><option value="plan">Top view</option><option value="elevation">Front view</option></select></label>
    <div class="hb-zoom" role="group" aria-label="Zoom"><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Zoom in">+</button><button type="button">Fit view</button></div>
    <button class="frame-only" type="button" hidden>Hide floors and roof</button>
    <div class="study-explode" hidden><button type="button" class="assembled">Together</button><button type="button" class="exploded">Pull apart</button><input aria-label="Space between parts" type="range" min="0" max="100" value="0"></div>
    <div class="study-distance" hidden><button type="button" class="near">Connection</button><button type="button" class="far">Whole building</button></div></div>
    <p class="hb-gesture">Drag to turn · Shift-drag to move · Scroll to zoom</p>
    <details class="hb-layerlist"><summary>Show or hide parts</summary><div class="hb-layerchecks"></div></details></div>
    <aside class="study-rail"><div class="study-reading"><h2></h2><p class="stage-note"></p><p class="try-it"></p></div>
    <button class="lesson-next" type="button"></button>
    <section class="hb-depth" hidden aria-label="Parts of the wall"><h3>Outside to inside</h3><div class="hb-depth-list"></div></section>
    <section class="selected-part" hidden><h3></h3><p class="material"></p><p class="use"></p></section>

    <figure class="hb-reference"><label>Drawing or photograph<select aria-label="Drawing or photograph"></select></label><button type="button" class="hb-image-open" aria-label="Enlarge drawing or photograph"><img alt=""></button><figcaption></figcaption></figure>
    </aside></div><details class="hb-sources"><summary>Sources and further reading</summary><p>Where drawings leave a gap, these teaching models show one possible way to build the wall or support it. Check the project drawings for exact dimensions.</p><ul></ul></details>`;
    gallery(root,item);
    this.get('h1').textContent=item.title;this.get('.hb-byline').textContent=[item.architect,item.location].filter(Boolean).join(' · ');
    this.stages=steps.map(step=>{const b=button(step.label,()=>this.go(step.view===3&&this.stage===5?this.lastDetail:step.view));b.className='hb-stage';this.get('.hb-stages').append(b);return b;});
    this.viewport=new StudyViewport(this.get('.hb-screen'),{
      change:()=>this.change(),pick:r=>this.inspect(r),explosion:n=>this.updateSlider(n),
      joint:()=>this.go(3),panel:unit=>this.openPanel(unit)
    });
    this.get('.hb-joint-focus').onclick=()=>this.go(3);
    this.panelButtons=[...root.querySelectorAll('.hb-unit-focus')];
    this.panelButtons.forEach((b,i)=>{b.onclick=()=>this.openPanel(this.joint?.[i],this.stage===5?5:4);});
    this.get('select[aria-label=Camera]').onchange=e=>this.viewport.projection(e.target.value);
    const [minus,plus,fit]=this.root.querySelectorAll('.hb-zoom button');minus.onclick=()=>this.viewport.zoom(1/1.32);plus.onclick=()=>this.viewport.zoom(1.32);fit.onclick=()=>this.viewport.fit();
    this.get('.near').onclick=()=>this.viewport.attachmentScale(false);this.get('.far').onclick=()=>this.viewport.attachmentScale(true);
    this.get('.assembled').onclick=()=>this.viewport.animateExplosion(0);this.get('.exploded').onclick=()=>this.viewport.animateExplosion(1);this.get('.study-explode input').oninput=e=>this.explode(e.target.value/100);
    const site=el('label'),ground=el('input');
    ground.type='checkbox';ground.checked=true;ground.className='ground-visibility';
    ground.onchange=()=>this.viewport.showGround(ground.checked);
    site.append(ground,' Ground');this.get('.hb-layerchecks').append(site);
    for(const [id,label] of Object.entries(layers)){
      const l=el('label'),c=el('input');c.type='checkbox';c.checked=true;l.append(c,' '+label);this.get('.hb-layerchecks').append(l);
      c.onchange=()=>{const reset=this.viewport.loadStep>=0;this.viewport.loadStep=-1;if(c.checked)this.viewport.layerOff.delete(id);else this.viewport.layerOff.add(id);this.viewport.prepare();if(reset){this.viewport.fit();this.save?.();}};
    }
    this.get('.load-start').onclick=()=>this.trace(this.viewport.loadStep<0?0:-1);
    this.get('.frame-only').onclick=()=>{
      const vp=this.viewport,reset=vp.loadStep>=0;vp.loadStep=-1;vp.noDecks=!vp.noDecks;vp.selected=null;vp.prepare();if(reset)vp.fit();this.save?.();
    };
    this.get('.lesson-next').onclick=()=>{
      if(this.stage===3)this.openPanel(this.joint?.[this.slot]);
      else this.go(this.stage===5?0:this.stage===1?3:this.stage+1);
      if(this.get('.study-bar').getBoundingClientRect().top<0)this.get('.study-bar').scrollIntoView({block:'start'});
    };
    this.get('.study-variant select').onchange=e=>this.start(this.stage,e.target.value);
    this.get('.hb-reference select').onchange=()=>this.reference();this.get('.hb-image-open').onclick=()=>this.enlarge();
  }
  async start(stage,variant,familyIndex,unit,slot=0,area){
    this.stage=null;this.slot=0;this.structurePose=null;this.enclosurePose=null;this.panelPose=null;this.lastDetail=3;
    const id=this.item.slug,ticket=this.ticket=(this.ticket||0)+1;this.loading=true;this.pendingStage=stage;this.joint=null;this.jointPose=null;
    try{
      const [cf,zf,sf]=await Promise.all([import('./cases/'+id+'.js'),import('./zones/'+id+'.js'),import('./studies/'+id+'.js')]);
      if(ticket!==this.ticket)return;
      const main=cf.default,variants=(main.variants||[]).filter(v=>v.id!=='developed');
      const v=variants.find(v=>v.id===variant)||variants[0];this.variant=v?.id||'';
      const zone={...zf.default,...zf.default.variants?.[v?.id]},study={...sf.default,...sf.default.variants?.[v?.id]};
      const key=id+(this.variant?'_'+this.variant:'');
      const packed=await import('./installed/'+key+'.js');
      const installed=await readFittings(packed.default);
      if(ticket!==this.ticket)return;
      this.data={...main,...v};this.study=study;this.paths=[paths[key],paths[key+'_rail']];
      this.get('.study-variant').hidden=variants.length<2;const variantSelect=this.get('.study-variant select');
      pickOption(variantSelect,variants.map(v=>[v.title,v.id]));variantSelect.value=this.variant;
      this.lesson=lessons[id];this.get('.hb-system').textContent=this.lesson.title;
      this.viewport.open(this.data,zone,study,installed);
      if(stage>=3)this.viewport.restoreArea(area);
      const s=this.viewport.selection;
      const f=s.families.find(f=>f.index===familyIndex)||s.families.find(f=>f.modules.some(m=>m.id===unit));
      if(f)this.viewport.activate(f,unit);
      const ul=this.get('.hb-sources ul');ul.replaceChildren();
      const links=new Map(this.lesson.sources.map(([title,url])=>[url,title]));
      const add=(url,label)=>{if(url&&!links.has(url))links.set(url,label);};
      add(this.item.folder,'Project drawings and photographs');
      add(zone.source,'Wall detail');
      if(projectRecords[id])add(projectRecords[id][1],projectRecords[id][0]);
      for(const entry of this.data.sources||[])add(entry.url,entry.label);
      for(const [url,title] of links){const li=el('li');li.append(link(title,url));ul.append(li);}
      this.evidence=imageList(id,[...(this.data.additionalEvidence||[]),...(this.data.evidence||this.item.evidence)]);pickOption(this.get('.hb-reference select'),this.evidence.map((e,i)=>[e.title,i]));
      this.loading=false;
      if(this.pendingStage>=3){
        this.joint=s.pair.slice();this.slot=this.joint[slot]?slot:0;
        if(this.pendingStage===5)this.lastDetail=4;
      }
      this.go(this.pendingStage);
    }catch(e){if(ticket!==this.ticket)return;this.loading=false;this.get('.hb-status').hidden=false;this.get('.hb-status').textContent='The model could not load. Refresh the page to try again.';console.error(id,e);}
  }
  trace(step,rail=false){
    const path=this.paths[rail?1:0];
    if(!path||step>=path.length)return;
    const group=this.get('.load-guide');
    if(group.hidden||this.rail!==rail){
      group.replaceChildren(...path.map(([label],j)=>button((j+1)+'  '+label,()=>this.trace(j,rail))));
    }
    this.rail=rail;this.get('.selected-part').hidden=true;
    for(const input of this.root.querySelectorAll('.hb-layerchecks input:not(.ground-visibility)'))input.checked=true;
    this.viewport.track(path,step);
    this.save?.();
  }
  openPanel(unit,stage=4){
    if(!unit||!this.joint?.includes(unit))return;
    this.slot=this.joint.indexOf(unit);
    if(stage===5)this.lastDetail=4;
    this.go(stage);
  }
  go(stage){
    const step=stepFor(stage);
    const bar=this.get('.hb-stages'),index=steps.indexOf(step);
    if(this.stage!=null)bar.classList.add('can-slide');
    bar.style.setProperty('--current-step',index);
    bar.style.setProperty('--step-column',index%2);
    bar.style.setProperty('--step-row',Math.floor(index/2));
    this.stages.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    if(this.loading||!this.viewport.selection){this.pendingStage=stage;return;}
    const vp=this.viewport,previous=this.stage;
    let pose=null;
    if(vp.ready){
      if(previous===3&&stage!==3)this.jointPose=vp.currentPose();
      if(previous===4&&stage===5)this.panelPose={unit:vp.selection.unit,pose:vp.currentPose()};
      // Reverse navigation returns to the visitor's actual shot, even
      // after they turned the building or zoomed to a different bay.
      if(previous===0&&stage!==0)this.structurePose=vp.loadStep<0?vp.currentPose():null;
      if(previous===1&&stage!==1)this.enclosurePose=vp.currentPose();
      if(previous!==stage&&stage===0)pose=this.structurePose;
      if(previous!==stage&&stage===1)pose=this.enclosurePose;
    }
    if(stage<3){
      this.panelPose=null;this.lastDetail=3;this.joint=null;this.jointPose=null;this.slot=0;
    }
    if(detailView(stage))this.lastDetail=stage;
    if(stage>=3){
      // The joint defines the numbering. Changing the active panel may
      // compute another nearest neighbour, but never renumber this pair.
      if(!this.joint?.includes(vp.selection.unit)){this.joint=vp.selection.pair.slice();this.slot=0;}
      const target=this.joint[stage===3?0:this.slot];
      if(vp.selection.unit!==target)vp.activate(target.family,target.id);
      if(previous===5&&stage===4&&this.panelPose?.unit===target)pose=this.panelPose.pose;
      if(stage===3&&(previous===4||previous===5))pose=this.jointPose;
    }
    this.stage=stage;
    this.get('.hb-panel-focus').hidden=stage<3;
    this.get('.hb-joint-focus').hidden=stage===5;
    this.get('.study-explode').hidden=stage<3;this.get('.study-distance').hidden=stage!==5;
    for(const input of this.root.querySelectorAll('.hb-layerchecks input:not(.ground-visibility)'))input.checked=true;

    this.get('.selected-part').hidden=true;vp.setStage(stage,pose);
    const refkey=(this.data.initialRefs||this.item.initialRefs)?.[stage],ref=this.evidence.findIndex(e=>e.keys.includes(refkey));
    this.get('.hb-reference select').value=String(Math.max(0,ref));this.reference();this.updateSlider(this.viewport.currentPose().explosion);this.save?.();
  }
  change(){
    const vp=this.viewport,s=vp?.selection;if(!s||vp.stage==null)return;
    const i=vp.stage;
    if(i>=3&&this.joint){
      this.get('.hb-joint-focus').setAttribute('aria-pressed',String(i===3));
      this.panelButtons.forEach((button,k)=>{
        const unit=this.joint[k];button.hidden=!unit;
        if(!unit)return;
        button.title=this.lesson.names[unit.family.label]||unit.family.label;
        button.setAttribute('aria-label','Panel '+(k+1)+' · '+button.title);
        button.setAttribute('aria-pressed',String(i>=4&&s.unit===unit));
      });
    }
    const toggles=[['.frame-only',i===0,vp.noDecks,'Hide floors and roof','Show floors and roof']];
    for(const [sel,show,on,label,other] of toggles){
      const b=this.get(sel);b.hidden=!show;b.textContent=on?other:label;b.setAttribute('aria-pressed',String(on));
    }
    const ctx=this.get('.study-context'),label=this.lesson.names[s.family.label]||s.family.label;
    const single=i===3&&s.pair.length===1;
    const gesture=this.get('.hb-gesture');
    gesture.textContent=(i===1?'Click a panel to see its joints':i===3?'Click a panel to look inside':'Drag to turn')+
      ' · Scroll to zoom · Shift-drag to move';
    ctx.querySelector('strong').textContent='Step '+(steps.indexOf(stepFor(i))+1)+' of '+steps.length;
    ctx.querySelector('span').textContent=i===0?'The supporting frame':i===1?'Click any panel to see how it meets its neighbor':i===3?single?'The edge of the selected panel':'The joint between two panels':
      'Panel '+(this.slot+1)+' · '+label+(i===5&&vp.wide?' · Whole building':'');
    this.get('.study-reading h2').textContent=single?'What shape is the edge?':questions[i];
    const reading=i>=3&&(s.surface||['artists-ateliers','springsteen','calgary-library'].includes(this.item.slug))&&this.study.reading?.(s,i);
    this.get('.stage-note').textContent=reading||(single?'Look along the edge of this panel. Where does its outer face turn back toward the wall?':
      s.surface&&i>=3?[
        'A joint is where two panels meet. Look at their edges. Do they overlap, or is there a gap?',
        'Look along the edge from the outer surface toward the room. Drag to turn the panel. The faint outline shows where it fits in the building.',
        'Find the part that touches the back or edge of the panel. Follow it to the frame that carries the weight.'
      ][i-3]:lessonText(this.lesson,s,i));
    this.get('.try-it').textContent=single?'Click the panel to look inside. Choose Enclosure to see the building again.':[
      'Select a part to see what it does. Hide the floors and roof to see the frame.',
      'A panel is one unit of the wall. Click its face or frame to see the whole panel up close.',
      null,
      'Choose Panel 1 or Panel 2 to look inside. Attachment shows what holds the chosen panel in place.',
      'Follow the layers from outside to inside. Move the slider to close the gaps, then choose Attachment to see what holds the panel up.',
      'Choose Pull apart to move the whole panel away from the building. Follow its supports back to the frame. Choose Whole building to see where the panel sits.'
    ][i];
    if(detailView(i)&&vp.rows.some(r=>r.guide)){
      this.get('.try-it').textContent=(i===3?'Choose Panel 1 or Panel 2 to look inside. ':'')+
        'Use the slider to move the layers. Follow each dashed line from a fastener to its hole.';
    }
    const tracking=i===0&&vp.loadStep>=0;
    this.get('.load-controls').hidden=i!==0||!this.paths[0];
    const start=this.get('.load-start'),other=this.get('.load-alt');
    start.textContent=tracking?'Show full frame':'Follow the load';
    start.setAttribute('aria-pressed',String(tracking));
    other.hidden=!this.paths[1];
    const showingRail=tracking&&this.rail;
    const olver=this.item.slug==='olver';
    const alexander=this.item.slug==='90-100';
    const ateliers=this.item.slug==='artists-ateliers';
    const music=this.item.slug==='springsteen';
    other.textContent=this.item.slug==='tortosa'?(showingRail?'Waffle roof':'Street opening'):this.item.slug==='barnes'?(showingRail?'Light canopy':'Gallery'):this.item.slug==='taubman'?(showingRail?'Bridge':'Lab floor'):this.item.slug==='south-mountain'?(showingRail?'Roof lanterns':'Porch overhang'):this.item.slug==='osu-chiller'?(showingRail?'Cooling towers':'Screen frame'):this.item.slug==='pavillon-le-corbusier'?(showingRail?'Steel canopy':'Gallery floor'):this.item.slug==='national-archives'?(showingRail?'Repository':'Office wing'):this.item.slug==='museo-jumex'?(showingRail?'Event floor':'Sawtooth roof'):this.item.slug==='arizona-hsib'?(showingRail?'Loft girders':'Porch V-columns'):this.item.slug==='evergreen'?(showingRail?'Gym transfer':'Hung mezzanine'):this.item.slug==='calgary-library'?(showingRail?'Entrance truss':'Track cover'):music?(showingRail?'Gallery timber':'Theater steel'):ateliers?(showingRail?'Core walls':'Six columns'):alexander?(showingRail?'New building':'Brick warehouse'):olver?(showingRail?'Roof garden':'West overhang'):(showingRail?'Library floor':'Track cover');
    other.onclick=()=>this.trace(0,!showingRail);
    const group=this.get('.load-guide');group.hidden=!tracking;
    if(tracking){
      const n=vp.loadStep,path=this.paths[this.rail?1:0],part=path[n][0];
      for(let j=0;j<group.children.length;j++)group.children[j].setAttribute('aria-pressed',String(n===j));
      ctx.querySelector('span').textContent='Load path · '+(n+1)+' of '+path.length+' · '+part;
      this.get('.study-reading h2').textContent='Where does the weight go?';
      if(this.item.slug==='calgary-library')this.get('.stage-note').textContent=this.rail?
        'Two concrete stems below each flange deliver the cover load to walls on opposite sides of the 12 m rail corridor.':
        'The 30 m truss meets the curved 55 m truss at a panel point. Follow this reaction to the supports below the entrance truss. The five truss lines are reconstructed.';
      else if(this.item.slug==='tortosa')this.get('.stage-note').textContent=this.rail?
        'Above the street glazing, the concrete beam spans between jambs. Follow the two end reactions through the street slab to the basement. Support positions are inferred.':
        'The ribs distribute weight in two directions. This example follows one strip through the solid edge, staggered concrete piers and lower walls. The GRC carries its own weight.';
      else if(this.item.slug==='barnes')this.get('.stage-note').textContent=this.rail?
        'The gallery deck spans to steel beams. Headers turn the load around the salon and garden openings. Edge girders carry it to columns.':
        'Deep steel trusses carry the light box over the court and terrace. The web pattern, bearings and footings show an illustrative load path.';
      else if(this.item.slug==='taubman')this.get('.stage-note').textContent=this.rail?
        'At the lab floor the steel projects beyond the ground floor. Trace the edge reaction back along a transverse beam to an inset column.':
        'Cross beams deliver floor loads to longitudinal steel over the walkway. Each pair of inclined legs shares a footing. Support positions and member depths are schematic.';
      else if(this.item.slug==='south-mountain')this.get('.stage-note').textContent=this.rail?
        'The floor projects past the recessed entrance. Follow the floor beams to the inset porch columns. The beam layout and footings are inferred.':
        'Each glazed lantern has a roof carried by short posts. The curb transfers their weight to roof steel around the light well. The middle rooftop room houses equipment.';
      else if(this.item.slug==='osu-chiller')this.get('.stage-note').textContent=this.rail?
        'Follow the top steel supporting the open screen. Short ties connect it to posts aligned with perimeter columns. The steel sections and connections are schematic.':
        'Each tower bears at four corners. The rails span across beams on the column grid. The plan locates the bearings, and the distribution steel is inferred.';
      else if(this.item.slug==='pavillon-le-corbusier')this.get('.stage-note').textContent=this.rail?
        'The gallery cassettes bear on the bolted steel frame. Follow its posts down to the concrete basement. The glass and enamel panels fill the openings.':
        'The two steel roofs share a narrow link. Three round columns and six hollow steel piers carry the canopy independently of the gallery frame.';
      else if(this.item.slug==='national-archives')this.get('.stage-note').textContent=this.rail?
        'Follow the office roof to the steel beams, posts and ground floor. The framing of the north bays is inferred.':
        'Each illustrated concrete girder bears on five columns. The storage floors and the precast wall have separate gravity paths.';
      else if(this.item.slug==='museo-jumex')this.get('.stage-note').textContent=this.rail?
        'Follow the roof steel down to the concrete gallery walls. The deep edge beams bridge the terrace openings above the fourteen round plaza columns.':
        'The ribs span between the perimeter and the framed shaft openings. This example follows the perimeter load through the round columns to the first basement shown in section A–A.';
      else if(this.item.slug==='arizona-hsib')this.get('.stage-note').textContent=this.rail?
        'Follow the front of the porch down through the transfer level to five pairs of tapered V legs. The elevator core also carries the porch.':
        'The deep composite deck spans 25 ft directly between plate girders. The girders span 90 ft across the Forum and bear on concrete at both ends. Seat details are illustrative.';
      else if(this.item.slug==='evergreen')this.get('.stage-note').textContent=this.rail?
        'Follow the inner edge of the mezzanine up the steel hangers to the girders above. The outer ends also bear on columns. Hanger spacing is illustrative.':
        'The concrete topping and acoustic mat rest on five-ply CLT. Longitudinal joists deliver gravity loads to transverse girders spanning the gym. The perimeter columns continue through the gallery level.';
      else if(music)this.get('.stage-note').textContent=this.rail?
        'The composite roof bears on steel beams spanning 70 ft over the auditorium. Edge girders transfer the reactions to masonry walls.':
        'The three-ply CLT roof spans between closely spaced beams. Each pair of girders delivers its load to posts. The bearing pieces at the posts are schematic.';
      else if(ateliers)this.get('.stage-note').textContent=this.rail?
        'Six concrete columns carry floor reactions outside the central core. Follow the 250 × 600 mm sections from one slab to the next.':
        'The concrete walls around the stairs, lift and services carry the floors together with six columns. This view follows the core to the ground slab.';
      else if(alexander)this.get('.stage-note').textContent=this.rail?
        'Find the square wood posts inside the brick warehouse. The floor planks rest on beams. The beams carry the weight to the posts and outer brick walls.':
        n===4?'The leaning column pushes sideways as well as down. The model shows one possible restraint at the floor and a tie at the base.':
        n>4?'The pedestal and spread footing illustrate one possible foundation. The published drawings do not establish how the column is supported below grade.':
        'The apartments sit above an open passage. A deep concrete beam under the floor carries the weight across that gap to the columns.';
      else if(olver)this.get('.stage-note').textContent=this.rail?
        'The upper floor projects beyond the glass entrance. A steel beam reaches back over the columns. The timber floor rests on wood seats fixed to its sides.':n===3?
        'Under the garden, find a steel joint where eight pieces meet. Four wood struts push on it and four steel rods pull on it. They help the beams span the open hall.':
        'One end of each wood beam rests on a column. Follow the other end into the long steel truss. It carries the weight to the two ends of the hall, keeping the middle open.';
      else if(this.rail)this.get('.stage-note').textContent='The concrete cover crosses the tracks. Look underneath for narrow ribs. They carry the weight of the cover to the walls on either side of the train.';
      this.get('.try-it').textContent=n===0?'Weight pushes down on the orange part. This push is a load. Follow one route it takes by choosing the next number.':n+1<path.length?'The orange part carries weight from the previous step. The blue-green parts support it. Choose the next number to follow the weight down.':'The orange supports carry weight from above. At the base of a building, the foundations spread that weight into the ground.';
    }
    this.get('.lesson-next').textContent=(single?'Look inside this panel':i===3?'Look inside Panel '+(this.slot+1):nextSteps[i])+' →';
    const canExplode=i>=3&&vp.rows.some(r=>r.delta.some(v=>Math.abs(v)>.00001));
    if(i===4&&!canExplode)this.get('.try-it').textContent='Turn the model to see the edge. Follow the supports in the next step.';
    this.get('.exploded').disabled=this.get('.study-explode input').disabled=i>=3&&!canExplode;
    this.showDepth(vp);
    const p=vp.byId.get(vp.selected);this.inspect(p);this.get('.near').setAttribute('aria-pressed',String(!vp.wide));this.get('.far').setAttribute('aria-pressed',String(vp.wide));
    const status=this.get('.hb-status');status.hidden=vp.rows.some(r=>!r.context);if(!status.hidden)status.textContent='Open “Show or hide parts” and turn on a layer.';
  }
  explode(n){this.viewport.setExplosion(n);this.updateSlider(n);}
  updateSlider(n){this.get('.study-explode input').value=n*100;this.get('.assembled').setAttribute('aria-pressed',String(n===0));this.get('.exploded').setAttribute('aria-pressed',String(n===1));}
  showDepth(vp){
    const section=this.get('.hb-depth'),list=this.get('.hb-depth-list');
    const rows=vp.stage<3?[]:vp.rows.filter(r=>!r.context&&(!r.frameContext||r.receiver));
    const entries=new Map(),name=p=>p.name.replace(/ · (?!mullion|transom|glass).*/,'')
      .replace(/^(Ramon Gray stone) [0-9]+/,'$1').replace(/^(?:Indicative|Illustrative|Estimated|Representative) /,'')
      .replace(/^./,c=>c.toUpperCase());
    for(const r of rows){
      if(vp.stage===3&&r.owner&&r.owner!==vp.selection.unit)continue;
      const key=name(r.p);
      const b=r.localBox;
      if(!b)continue;
      const score=(r.owner?1e4:0)+Math.max(0,b.hi[0]-b.lo[0])*Math.max(0,b.hi[1]-b.lo[1]);
      if(!entries.has(key)||entries.get(key).score<score)entries.set(key,{key,score,r});
    }
    section.hidden=!entries.size;list.replaceChildren();this.partButtons=new Map();
    const rank=r=>r.p.frame?-Infinity:this.data.installedDepth?this.data.installedDepth(r):vp.stage===5?(r.localBox.lo[2]+r.localBox.hi[2])/2:r.plane;
    const ordered=[...entries.values()].sort((a,b)=>rank(b.r)-rank(a.r));
    for(const {key,r} of ordered){
      const b=button('',()=>{
        vp.selected=r.p.id;vp.mark(r);this.inspect(r);
      });
      const tint=el('span','depth-swatch');tint.style.backgroundColor=r.p.color;
      b.append(tint,el('span','',key));b.setAttribute('aria-pressed','false');
      this.partButtons.set(key,b);list.append(b);
    }
    this.partName=name;
  }
  inspect(row){
    const active=row&&this.partName?.(row.p);
    for(const [key,b] of this.partButtons||[])b.setAttribute('aria-pressed',String(active===key));
    const div=this.get('.selected-part');div.hidden=!row;if(!row)return;
    const info=this.data.explainMember?.(row.p)||explain(row.p);
    this.get('.selected-part h3').textContent=info.title;
    this.get('.material').textContent=info.detail===info.title?'':info.detail;
    this.get('.use').textContent=info.use;
  }
  reference(){
    const r=this.evidence[Number(this.get('.hb-reference select').value)];if(!r)return;this.ref=r;const img=this.get('.hb-image-open img');
    img.alt=r.title;img.src=caseImage(r.src?new URL(r.src,base):new URL('../'+this.item.slug+'/assets/'+r.file,base));
    const c=this.get('figcaption');c.replaceChildren();c.append(button('Enlarge image',()=>this.enlarge()));c.append(el('span','',r.kind));
  }
  enlarge(){const d=el('dialog','hb-dialog');const h=el('div','hb-dialogtop');h.append(el('strong','',this.ref.title),button('Close',()=>d.close()));const i=el('img');i.src=this.get('.hb-image-open img').src;i.alt=this.ref.title;
    const tip=readingTip(this.ref);d.append(h,i);
    if(tip)d.append(el('p','',tip));
    if(this.ref.credit)d.append(el('p','',this.ref.credit));
    d.setAttribute('aria-label',this.ref.title);document.body.append(d);d.onclose=()=>d.remove();d.showModal();}
}
export async function startCase(root,slug){
  const catalog=await (await fetch(new URL('catalog.json',base))).json();const item=catalog.find(c=>c.slug===slug);if(!item)throw Error('Unknown case');
  const u0=new URL(location.href);let other=null;
  function writeView(params,study,suffix=''){
    const view=study.stage;
    const origin=study.joint?.[0]||study.viewport.selection?.unit;
    params.set('view'+suffix,stepFor(view).id);
    if(view===4||view===5)params.set('focus'+suffix,study.slot+1);
    else params.delete('focus'+suffix);
    if(view===3&&study.slot===1)params.set('active'+suffix,'2');
    else params.delete('active'+suffix);
    params.delete('map'+suffix);
    params.delete('wall'+suffix);
    if(view===0&&study.viewport.loadStep>=0)params.set('load'+suffix,(study.rail?'rail-':'')+(study.viewport.loadStep+1));
    else params.delete('load'+suffix);
    if(study.variant)params.set('unit'+suffix,study.variant);else params.delete('unit'+suffix);
    if(study.viewport.selection?.surface&&view>=3)params.set('area'+suffix,study.viewport.selection.address);
    else params.delete('area'+suffix);
    params.delete('zone'+suffix);
    if(origin&&view>=3){params.set('family'+suffix,origin.family.index);params.set('panel'+suffix,origin.id);}
    else{params.delete('family'+suffix);params.delete('panel'+suffix);}
  }
  const save=()=>{
    const u=new URL(location.href);writeView(u.searchParams,page);
    if(other&&other.stage!=null){
      u.searchParams.set('compare',other.item.slug);writeView(u.searchParams,other,'2');
    }else{for(const key of ['compare','area2','view2','unit2','panel2','zone2','family2','focus2','active2','map2','wall2','load2'])u.searchParams.delete(key);}
    history.replaceState(null,'',u);
  };
  function restoreTools(page,suffix=''){
    const part=query.get('load'+suffix)?.match(/^(rail-)?([1-9][0-9]?)$/);
    if(part&&page.stage===0)page.trace(Number(part[2])-1,!!part[1]);

  }
  const page=new CasePage(root,item,save);
  const mainRoute=route(query);
  await page.start(mainRoute.view,query.get('unit'),Number(query.get('family')??query.get('zone')??-1),query.get('panel'),mainRoute.slot,query.get('area'));
  restoreTools(page);
  const compare=el('details','case-compare'),title=el('summary','','Compare cases'),label=el('label','','Second building '),pick=el('select');
  pickOption(pick,[['Choose a building',''],...catalog.filter(c=>c.slug!==slug).map(c=>[c.title,c.slug])]);label.append(pick);compare.append(title,label);root.after(compare);
  async function compareCase(id){
    if(other){other.viewport.destroy();other.root.remove();other=null;}root.parentElement.classList.remove('two-cases');
    const partner=catalog.find(c=>c.slug===id&&id!==slug);
    if(partner){
      const secondary=el('article','case-second');root.after(secondary);root.parentElement.classList.add('two-cases');
      other=new CasePage(secondary,partner,save);
      const partnerRoute=route(query,'2');
      await other.start(partnerRoute.view,query.get('unit2'),Number(query.get('family2')??query.get('zone2')??-1),query.get('panel2'),partnerRoute.slot,query.get('area2'));restoreTools(other,'2');
    }
    save();
  }
  pick.onchange=()=>compareCase(pick.value);
  if(u0.searchParams.get('compare')){compare.open=true;pick.value=u0.searchParams.get('compare');await compareCase(pick.value);}
}
