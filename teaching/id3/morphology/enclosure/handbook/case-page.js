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
  {label:'Façade zones',id:'zones',view:2},
  {label:'Panel joints & layers',id:'panels',view:3},
  {label:'Attachment',id:'attachment',view:5}
];
const detailView=view=>view===3||view===4;
const stepFor=view=>steps.find(s=>s.view===view)||(view===4?steps[3]:steps[0]);
function route(params,suffix=''){
  const value=params.get('view'+suffix);
  if(value==='layers')return {view:4,slot:0};
  if(value==='joints')return {view:3,slot:0};
  const step=steps.find(s=>s.id===value)||steps[0];
  const focus=Number(params.get('focus'+suffix));
  if(step.view===3&&(focus===1||focus===2))return {view:4,slot:focus-1};
  return {view:step.view,slot:0};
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
    <div class="hb-panel-focus" role="group" aria-label="Panel detail scale" hidden>
      <button type="button" class="hb-joint-focus">Joint</button>
      <button type="button" class="hb-unit-focus">Panel 1</button><button type="button" class="hb-unit-focus">Panel 2</button>
    </div>
    <div class="load-controls" hidden>
      <button type="button" class="load-start" aria-pressed="false">Follow the load</button>
      <button type="button" class="load-alt" hidden>Track cover</button>
      <div class="load-guide" role="group" aria-label="Load path" hidden></div>
    </div>
    <div class="hb-screen"><div class="hb-status" role="status">Loading 3D model…</div></div>
    <div class="hb-tools"><label>Camera<select aria-label="Camera"><option value="perspective">Perspective</option><option value="axon">Parallel view</option><option value="plan">Top view</option><option value="elevation">Front view</option></select></label>
    <div class="hb-zoom" role="group" aria-label="Zoom"><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Zoom in">+</button><button type="button">Fit view</button></div>
    <button class="frame-only" type="button" hidden>Hide floors and roof</button>
    <button class="zone-switch" type="button" hidden>All sides</button>
    <button class="wall-switch" type="button" hidden>Wall section</button>
    <div class="study-explode" hidden><button type="button" class="assembled">Together</button><button type="button" class="exploded">Pull apart</button><input aria-label="Space between parts" type="range" min="0" max="100" value="0"></div>
    <div class="study-distance" hidden><button type="button" class="near">Connection</button><button type="button" class="far">Whole building</button></div></div>
    <p class="hb-gesture">Drag to turn · Shift-drag to move · Scroll to zoom</p>
    <details class="hb-layerlist"><summary>Show or hide parts</summary><div class="hb-layerchecks"></div></details></div>
    <aside class="study-rail"><div class="study-reading"><h2></h2><p class="stage-note"></p><p class="try-it"></p></div><div class="family-list"></div>
    <button class="lesson-next" type="button"></button>
    <section class="selected-part" hidden><h3></h3><p class="material"></p><p class="use"></p></section>

    <figure class="hb-reference"><label>Drawing or photograph<select aria-label="Drawing or photograph"></select></label><button type="button" class="hb-image-open" aria-label="Enlarge drawing or photograph"><img alt=""></button><figcaption></figcaption></figure>
    </aside></div><details class="hb-sources"><summary>Drawings, photos and further reading</summary><p>These models explain how buildings work. Some dimensions and hidden connections are simplified for teaching.</p><ul></ul></details>`;
    this.get('h1').textContent=item.title;this.get('.hb-byline').textContent=[item.architect,item.location].filter(Boolean).join(' · ');
    this.stages=steps.map(step=>{const b=button(step.label,()=>this.go(step.view));b.className='hb-stage';this.get('.hb-stages').append(b);return b;});
    this.viewport=new StudyViewport(this.get('.hb-screen'),{
      change:()=>this.change(),pick:r=>this.inspect(r),
      zone:()=>this.go(2),joint:()=>this.go(3),panel:unit=>this.openPanel(unit),
      back:()=>this.go(this.stage===5?this.lastDetail:detailView(this.stage)?2:1)
    });
    this.get('.hb-joint-focus').onclick=()=>this.go(3);
    this.panelButtons=[...root.querySelectorAll('.hb-unit-focus')];
    this.panelButtons.forEach((b,i)=>{b.onclick=()=>this.openPanel(this.joint?.[i]);});
    this.get('select[aria-label=Camera]').onchange=e=>this.viewport.projection(e.target.value);
    const [minus,plus,fit]=this.root.querySelectorAll('.hb-zoom button');minus.onclick=()=>this.viewport.zoom(1/1.32);plus.onclick=()=>this.viewport.zoom(1.32);fit.onclick=()=>this.viewport.fit();
    this.get('.near').onclick=()=>this.viewport.attachmentScale(false);this.get('.far').onclick=()=>this.viewport.attachmentScale(true);
    this.get('.assembled').onclick=()=>this.explode(0);this.get('.exploded').onclick=()=>this.explode(1);this.get('.study-explode input').oninput=e=>this.explode(e.target.value/100);
    for(const [id,label] of Object.entries(layers)){
      const l=el('label'),c=el('input');c.type='checkbox';c.checked=true;l.append(c,' '+label);this.get('.hb-layerchecks').append(l);
      c.onchange=()=>{const reset=this.viewport.loadStep>=0;this.viewport.loadStep=-1;if(c.checked)this.viewport.layerOff.delete(id);else this.viewport.layerOff.add(id);this.viewport.prepare();if(reset){this.viewport.fit();this.save?.();}};
    }
    this.get('.load-start').onclick=()=>this.trace(this.viewport.loadStep<0?0:-1);
    this.get('.frame-only').onclick=()=>{
      const vp=this.viewport,reset=vp.loadStep>=0;vp.loadStep=-1;vp.noDecks=!vp.noDecks;vp.selected=null;vp.prepare();if(reset)vp.fit();this.save?.();
    };
    this.get('.zone-switch').onclick=()=>{
      const vp=this.viewport;vp.zoneMap=!vp.zoneMap;vp.selected=null;
      vp.prepare();vp.fit();this.save?.();
    };
    this.get('.wall-switch').onclick=()=>{
      const vp=this.viewport;vp.wall=!vp.wall;vp.selected=null;vp.prepare();vp.fit();this.explode(1);this.save?.();
    };
    this.get('.lesson-next').onclick=()=>{
      if(this.stage===3)this.openPanel(this.joint?.[0]);
      else this.go(this.stage===5?0:this.stage+1);
      if(this.get('.study-bar').getBoundingClientRect().top<0)this.get('.study-bar').scrollIntoView({block:'start'});
    };
    this.get('.study-variant select').onchange=e=>this.start(this.stage,e.target.value);
    this.get('.hb-reference select').onchange=()=>this.reference();this.get('.hb-image-open').onclick=()=>this.enlarge();
  }
  async start(stage,variant,familyIndex,unit,slot=0,area){
    this.enclosurePose=null;this.zonePose=null;this.lastDetail=3;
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
      if(stage>=2)this.viewport.restoreArea(area);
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
      if(this.pendingStage===4){this.joint=s.pair.slice();this.openPanel(this.joint[slot]||this.joint[0]);}
      else this.go(this.pendingStage);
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
    for(const input of this.root.querySelectorAll('.hb-layerchecks input'))input.checked=true;
    this.viewport.track(path,step);
    this.save?.();
  }
  openPanel(unit){
    if(!unit||!this.joint?.includes(unit))return;
    if(this.stage===3)this.jointPose=this.viewport.currentPose();
    this.viewport.activate(unit.family,unit.id);
    this.go(4);
  }
  go(stage){
    const step=stepFor(stage);
    this.stages.forEach((b,i)=>b.setAttribute('aria-pressed',String(steps[i]===step)));
    if(this.loading||!this.viewport.selection){this.pendingStage=stage;return;}
    const vp=this.viewport,previous=this.stage;
    let pose=null;
    if(vp.ready){
      if(previous===1&&stage>=2)this.enclosurePose=vp.currentPose();
      if(previous===2&&stage>=3)this.zonePose=vp.currentPose();
      if(previous>=2&&stage===1)pose=this.enclosurePose;
      if(previous>=3&&stage===2)pose=this.zonePose;
    }
    if(stage<2){this.zonePose=null;this.lastDetail=3;}
    if(stage<1)this.enclosurePose=null;
    if(detailView(stage))this.lastDetail=stage;
    if(stage===4&&!this.joint?.includes(vp.selection.unit))this.joint=vp.selection.pair.slice();
    if(stage===3){
      if(previous===4&&this.joint){
        const root=this.joint[0];vp.activate(root.family,root.id);pose=this.jointPose;
      }
      this.joint=vp.selection.pair.slice();
    }else if(stage!==4&&stage!==5){this.joint=null;this.jointPose=null;}
    this.stage=stage;
    this.get('.hb-panel-focus').hidden=!detailView(stage);
    this.get('.study-explode').hidden=stage<3;this.get('.study-distance').hidden=stage!==5;
    for(const input of this.root.querySelectorAll('.hb-layerchecks input'))input.checked=true;

    this.get('.selected-part').hidden=true;vp.setStage(stage,pose);
    const refkey=(this.data.initialRefs||this.item.initialRefs)?.[stage],ref=this.evidence.findIndex(e=>e.keys.includes(refkey));
    this.get('.hb-reference select').value=String(Math.max(0,ref));this.reference();this.updateSlider(this.viewport.currentPose().explosion);this.save?.();
  }
  change(){
    const vp=this.viewport,s=vp?.selection;if(!s||vp.stage==null)return;
    const i=vp.stage;
    if(detailView(i)&&this.joint){
      this.get('.hb-joint-focus').setAttribute('aria-pressed',String(i===3));
      this.panelButtons.forEach((button,k)=>{
        const unit=this.joint[k];button.hidden=!unit;
        if(!unit)return;
        button.title=this.lesson.names[unit.family.label]||unit.family.label;
        button.setAttribute('aria-label','Panel '+(k+1)+' · '+button.title);
        button.setAttribute('aria-pressed',String(i===4&&s.unit===unit));
      });
    }
    const toggles=[['.frame-only',i===0,vp.noDecks,'Hide floors and roof','Show floors and roof'],
      ['.zone-switch',i===2,vp.zoneMap,'All sides','Zoom in on the wall'],
      ['.wall-switch',i===4&&(!s.surface||s.rows(4,true).length>1),vp.wall,s.surface?'Show supports':'Wall section','Panel only']];
    for(const [sel,show,on,label,other] of toggles){
      const b=this.get(sel);b.hidden=!show;b.textContent=on?other:label;b.setAttribute('aria-pressed',String(on));
    }
    const ctx=this.get('.study-context'),label=this.lesson.names[s.family.label]||s.family.label;
    const single=i===3&&s.pair.length===1;
    const gesture=this.get('.hb-gesture');
    gesture.textContent=(i===1||vp.zoneMap?'Click a wall to zoom in':i===2?'Click a panel to see its edges':i===3?'Click a panel to look inside':'Drag to turn')+
      (i>=2?' · Scroll out to go back':' · Scroll to zoom')+' · Shift-drag to move';
    ctx.querySelector('strong').textContent='Step '+(steps.indexOf(stepFor(i))+1)+' of 5';
    ctx.querySelector('span').textContent=i===0?'The supporting frame':i===1?'The outside of the building':vp.zoneMap?'The wall in context':i===2?'A closer look':vp.wall?'Wall section':i===3?single?'The edge of one piece':'The joint between two pieces':i===4?label:vp.wide?'Panel on the building frame':label;
    this.get('.study-reading h2').textContent=single?'What shape is the edge?':questions[i];
    this.get('.stage-note').textContent=single?'Turn the piece to see where its face ends. Look for a folded edge or a change in thickness.':
      s.surface&&i>=2?[
        'A façade is the outside face of a building. The faint parts show where this area sits on the building.',
        'A joint is where two pieces meet. Look at the space between the edges. Does one cover the other, or is there a gap?',
        'Turn the piece to see its thickness. The faint outline shows where it sits in the wall.',
        'Find the part that touches the back or edge of this piece. Follow it to the larger frame that carries the weight.'
      ][i-2]:lessonText(this.lesson,s,i,vp.wall);
    this.get('.try-it').textContent=vp.zoneMap?'Turn the building and click any wall to move closer.':s.surface&&i===4?'Scroll out to return to the wall. Choose Attachment to find the supporting frame.':single?'Select the piece for a closer look. Scroll out to return to the wall.':vp.wall?'Slide the layers together to see where their edges meet.':[
      'Select a part to see what it does. Hide the floors and roof to see the frame.',
      'Drag to turn the building. Click a wall or window to look more closely.',
      'Click a panel to see where it meets the next one. Scroll out to return to the whole building.',
      'Choose Pull apart to see both edges. Click a panel to look inside. Scroll out to return to the wall.',
      'Choose Wall section to see the layers behind this piece.',
      'Follow the panel back to its supports. Choose Whole building to find this panel on the frame.'
    ][i];
    const tracking=i===0&&vp.loadStep>=0;
    this.get('.load-controls').hidden=i!==0||!this.paths[0];
    const start=this.get('.load-start'),other=this.get('.load-alt');
    start.textContent=tracking?'Show full frame':'Follow the load';
    start.setAttribute('aria-pressed',String(tracking));
    other.hidden=!this.paths[1];
    const showingRail=tracking&&this.rail;
    other.textContent=showingRail?'Library floor':'Track cover';
    other.onclick=()=>this.trace(0,!showingRail);
    const group=this.get('.load-guide');group.hidden=!tracking;
    if(tracking){
      const n=vp.loadStep,path=this.paths[this.rail?1:0],part=path[n][0];
      for(let j=0;j<group.children.length;j++)group.children[j].setAttribute('aria-pressed',String(n===j));
      ctx.querySelector('span').textContent='Load path · '+(n+1)+' of '+path.length+' · '+part;
      this.get('.study-reading h2').textContent='Where does the weight go?';
      if(this.rail)this.get('.stage-note').textContent='The concrete cover crosses the tracks. Look underneath for narrow ribs. They carry the weight of the cover to the walls on either side of the train.';
      this.get('.try-it').textContent=n===0?'Weight pushes down on the orange part. This push is a load. Follow one route it takes by choosing the next number.':n+1<path.length?'The orange part carries weight from the previous step. The blue-green parts support it. Choose the next number to follow the weight down.':'The orange supports carry weight from above. At the base of a building, the foundations spread that weight into the ground.';
    }
    this.get('.lesson-next').textContent=(single?'Look at this piece':i===2&&s.pair.length===1?'See the edge':nextSteps[i])+' →';
    const nav=this.get('.family-list');nav.replaceChildren();nav.hidden=i<3;
    const regions=vp.zone.regions||[{label:vp.zone.label,from:vp.zone.extent[0],to:vp.zone.extent[1]}];
    if(i===2&&regions.length>1)for(const region of regions){
      const modules=s.families.flatMap(f=>f.modules).filter(m=>{const x=(m.bounds.lo[0]+m.bounds.hi[0])/2;return x>=region.from&&x<region.to;});
      if(!modules.length)continue;
      const choose=modules.reduce((a,b)=>Math.abs(a.bounds.lo[0]-(region.from+region.to)/2)<Math.abs(b.bounds.lo[0]-(region.from+region.to)/2)?a:b);
      nav.hidden=false;const b=button(region.label,()=>{vp.activate(choose.family,choose.id);this.go(2);});
      b.setAttribute('aria-pressed',String(i===2&&s.region===region));nav.append(b);
    }
    if(i>=3){
      const control=(title,items,value,choose)=>{
        const label=el('label','panel-choice',title),select=el('select');
        select.setAttribute('aria-label',title);
        pickOption(select,items);select.value=String(value);select.disabled=items.length<2;
        select.onchange=()=>choose(Number(select.value));
        label.append(select);nav.append(label);
      };
      const center=(unit,d)=>(unit.bounds.lo[d]+unit.bounds.hi[d])*.5;
      const change=(family,unit)=>{
        const wall=vp.wall,wide=vp.wide;
        vp.activate(family,unit?.id,unit?undefined:[0,1,2].map(d=>center(s.unit,d)));
        this.joint=i===4?s.pair.slice():null;this.jointPose=null;
        this.go(i);
        if(wall)this.get('.wall-switch').click();
        if(wide)vp.attachmentScale(true);
      };
      control('Panel type',s.families.map((f,j)=>[this.lesson.names[f.label]||f.label,j]),
        s.families.indexOf(s.family),j=>change(s.families[j]));
      const units=s.family.modules.slice().sort((a,b)=>Math.round(center(b,1)*100)-Math.round(center(a,1)*100)||center(a,0)-center(b,0));
      const heights=new Set(units.map(m=>Math.round(center(m,1)*100)));
      const staggered=heights.size>units.length*.6&&units.length>4;
      if(staggered)units.sort((a,b)=>center(a,0)-center(b,0)||center(b,1)-center(a,1));
      let level=null,row=0,col=0;
      const positions=units.map((m,j)=>{
        const plank=String(m.id).match(/^Copper plank (\d+) (upper|lower)$/);
        if(plank)return ['Strip '+plank[1]+' · '+(plank[2]==='upper'?'Upper piece':'Lower piece'),j];
        if(staggered)return ['Panel '+(j+1)+' of '+units.length,j];
        const h=Math.round(center(m,1)*100);
        if(level!==h){row++;level=h;col=0;}
        col++;
        return [heights.size===1?'Panel '+col+' of '+units.length:'Row '+row+' · Panel '+col,j];
      });
      control('Position on wall',positions,units.indexOf(s.unit),j=>change(s.family,units[j]));
    }
    const canExplode=i>=3&&vp.rows.some(r=>r.delta.some(v=>Math.abs(v)>.00001));
    if(i===4&&vp.wall&&!canExplode)this.get('.try-it').textContent='Turn the model to see the edge. Follow the supports in the next step.';
    this.get('.exploded').disabled=this.get('.study-explode input').disabled=i>=3&&!canExplode;
    const p=vp.byId.get(vp.selected);this.inspect(p);this.get('.near').setAttribute('aria-pressed',String(!vp.wide));this.get('.far').setAttribute('aria-pressed',String(vp.wide));
    const status=this.get('.hb-status');status.hidden=vp.rows.some(r=>!r.context);if(!status.hidden)status.textContent='Open “Show or hide parts” and turn on a layer.';
  }
  explode(n){this.viewport.setExplosion(n);this.updateSlider(n);}
  updateSlider(n){this.get('.study-explode input').value=n*100;this.get('.assembled').setAttribute('aria-pressed',String(n===0));this.get('.exploded').setAttribute('aria-pressed',String(n===1));}
  inspect(row){
    const div=this.get('.selected-part');div.hidden=!row;if(!row)return;
    const info=explain(row.p);
    this.get('.selected-part h3').textContent=info.title;
    this.get('.material').textContent=info.detail===info.title?'':info.detail;
    this.get('.use').textContent=info.use;
    if(this.stage===2)this.save?.();
  }
  reference(){
    const r=this.evidence[Number(this.get('.hb-reference select').value)];if(!r)return;this.ref=r;const img=this.get('.hb-image-open img');
    img.alt=r.title;img.src=caseImage(r.src?new URL(r.src,base):new URL('../'+this.item.slug+'/assets/'+r.file,base));
    const c=this.get('figcaption');c.replaceChildren();if(r.url)c.append(link('Open original',r.url));c.append(el('span','',r.kind));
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
    const origin=detailView(view)?study.joint?.[0]:study.viewport.selection?.unit;
    params.set('view'+suffix,stepFor(view).id);
    if(view===4)params.set('focus'+suffix,study.joint.indexOf(study.viewport.selection.unit)+1);
    else params.delete('focus'+suffix);
    for(const [field,active] of [['map',study.viewport.zoneMap],['wall',study.viewport.wall]]){
      if(active)params.set(field+suffix,'1');else params.delete(field+suffix);
    }
    if(view===0&&study.viewport.loadStep>=0)params.set('load'+suffix,(study.rail?'rail-':'')+(study.viewport.loadStep+1));
    else params.delete('load'+suffix);
    if(study.variant)params.set('unit'+suffix,study.variant);else params.delete('unit'+suffix);
    if(study.viewport.selection?.surface&&view>=2)params.set('area'+suffix,study.viewport.selection.address);
    else params.delete('area'+suffix);
    if(origin&&view>=2){params.set('zone'+suffix,origin.family.index);params.set('panel'+suffix,origin.id);}
    else{params.delete('zone'+suffix);params.delete('panel'+suffix);}
  }
  const save=()=>{
    const u=new URL(location.href);writeView(u.searchParams,page);
    if(other&&other.stage!=null){
      u.searchParams.set('compare',other.item.slug);writeView(u.searchParams,other,'2');
    }else{for(const key of ['compare','area2','view2','unit2','panel2','zone2','focus2','map2','wall2','load2'])u.searchParams.delete(key);}
    history.replaceState(null,'',u);
  };
  function restoreTools(page,suffix=''){
    const part=query.get('load'+suffix)?.match(/^(rail-)?([1-9][0-9]?)$/);
    if(part&&page.stage===0)page.trace(Number(part[2])-1,!!part[1]);
    if(page.stage===2&&query.get('map'+suffix)==='1')page.get('.zone-switch').click();
    if(page.stage===4&&query.get('wall'+suffix)==='1')page.get('.wall-switch').click();
  }
  const page=new CasePage(root,item,save);
  const mainRoute=route(query);
  await page.start(mainRoute.view,query.get('unit'),Number(query.get('zone')??-1),query.get('panel'),mainRoute.slot,query.get('area'));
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
      await other.start(partnerRoute.view,query.get('unit2'),Number(query.get('zone2')??-1),query.get('panel2'),partnerRoute.slot,query.get('area2'));restoreTools(other,'2');
    }
    save();
  }
  pick.onchange=()=>compareCase(pick.value);
  if(u0.searchParams.get('compare')){compare.open=true;pick.value=u0.searchParams.get('compare');await compareCase(pick.value);}
}
