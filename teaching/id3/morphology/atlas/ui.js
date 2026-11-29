(function(){
'use strict';
const data=window.ATLAS,assets=window.ATLAS_ASSETS,media=window.ATLAS_MEDIA;
const stages=window.AtlasGeometry.structuralStages;
const chapters=[null,'Material, members & supports','Structural bay & types','Grid & continuity','Bay to building form','Prefabrication & assembly'];
const num=n=>String(n).padStart(2,'0'),e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),link=(text,url)=>'<a href="'+e(url)+'" target="_blank" rel="noopener">'+e(text)+' ↗</a>',btn=(text,attr,cls='aaction')=>'<button type="button" class="'+cls+'" '+attr+'>'+text+'</button>';
const pane=()=>document.getElementById('atlasPage'),q=id=>pane().querySelector(id),indexKeys=Object.keys(data).map(Number).sort((a,b)=>a-b),route=window.AtlasPages.link,materialList=['Precast concrete','Steel','Mass timber'];
let filter='All',family='All',search='',project=null,id=0,model=null,seq=0,chapter=2,scale='building',projection='Perspective',plates=true,pins=true,stage=4,explode=0,reveal=100,selectedCall=null,part=null,kind='All',shown=18,modal=null,lightItem=null;
function sourceImg(i){return i?.image||'';}
function srcTag(url,alt='',lazy=true){return url?'<img '+(lazy?'loading="lazy" ':'')+'src="'+e(url)+'" alt="'+e(alt)+'">':'';}
let callouts=[],quiz=null,workspace=null,drawingCut=false,inkOnly=false;
let lateral=false,beforeLateral=null,lastGravityRank=null,caseEvidence=null;
function stopModes(){
 if(quiz){quiz.destroy();quiz=null;}
 lateral=false;
}
function leave(){stopModes();caseEvidence?.destroy();caseEvidence=null;if(workspace){workspace.destroy?.();workspace=null;}if(model){model.destroy();model=null;}if(modal){modal.close();modal.remove();modal=null;} }
function crumb(t){return '<div class="abread"><a href="#structure">Structure</a><span>/</span>'+(t?'<a href="#atlas">Precedent atlas</a><span>/</span><span>'+e(t)+'</span>':'<span>Precedent atlas</span>')+'</div>';}
function card(n){const p=data[n],a=assets[n],pictures=media[n],im=pictures.find(x=>x.index===a.cover)||pictures.find(x=>x.image);
 return '<a class="acard" href="'+route(n)+'"><figure>'+srcTag(sourceImg(im),p.name)+'</figure><small>'+e(window.ATLAS_REVIEWS[n].system || p.material)+'</small><h2>'+e(p.name)+'</h2><p>'+e(p.location)+'</p></a>';}
function index(){document.title='Precedent atlas | Integrated Design III';pane().innerHTML=crumb('')+'<header class="aheading"><div><h1>Precedent atlas.</h1><p>Open a project to examine one structural bay, follow its connections to adjacent bays, and see where the frame changes across the building.</p></div></header><a class="abutton" href="#model-review">Model review</a><div class="aFilters">'+['All',...materialList].map(m=>btn(e(m)+' <small>'+indexKeys.filter(n=>m==='All'||data[n].material===m).length+'</small>','data-filter="'+e(m)+'" aria-pressed="'+(m===filter)+'"','apill')).join('')+'<select id="afamily" aria-label="Construction or formal relationship"><option value="All">All structural relationships</option>'+Object.keys(window.ATLAS_FAMILIES).map(f=>'<option '+(family===f?'selected':'')+'>'+e(f)+'</option>').join('')+'</select><input type="search" id="asearch"  aria-label="Search projects" placeholder="Project, architect or location" value="'+e(search)+'"></div><div class="acards" id="acards"></div>';
 function results(){let s=search.toLowerCase();const ns=indexKeys.filter(n=>(filter==='All'||data[n].material===filter)&&(family==='All'||window.ATLAS_FAMILIES[family].includes(n))&&[data[n].name,data[n].architect,data[n].location,data[n].summary,data[n].material].join(' ').toLowerCase().includes(s));q('#acards').innerHTML=ns.length?materialList.map(m=>{const group=ns.filter(n=>data[n].material===m);return group.length?'<section class="ml-directory-group" data-material="'+e(m)+'"><h2>'+e(m)+' · '+group.length+'</h2><div class="acards">'+group.map(card).join('')+'</div></section>':'';}).join(''):'<p class="aNoResult">No matching projects. Try another material or search term.</p>';}
 pane().querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;pane().querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.filter===filter));results();});
 q('#afamily').onchange=ev=>{family=ev.target.value;results();};q('#asearch').oninput=ev=>{search=ev.target.value;results();};results();}
function projectChecks(n){
 const record=window.ATLAS_REVIEWS[n];
 return [record.round4,record.round3,record.round2].filter(Boolean);
}
function reviewIndex(){
 document.title='Model review | Integrated Design III';
 const sections=materialList.map(material=>{
  const ids=indexKeys.filter(n=>data[n].material===material);
  const rows=ids.map(n=>'<tr><th scope="row"><a href="'+route(n,'review')+'">'+e(data[n].name)+'</a></th><td>'+e(projectChecks(n)[0].revision)+'</td><td>'+e(projectChecks(n)[0].limits)+'</td></tr>').join('');
  return '<section class="asect"><h2>'+e(material)+'</h2><div class="review-scroll"><table class="review-index"><thead><tr><th>Precedent</th><th>Model revision</th><th>Scope and limits</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>';
 });
 pane().innerHTML='<div class="abread"><a href="#structure">Structure</a> / <a href="#atlas">Precedent atlas</a></div><header class="aheading"><div><h1>Model review</h1><p>Compare the structural reconstruction with the project drawings. Open a project to inspect the evidence for its bay, supports and building form.</p></div></header>'+sections.join('');
}
function reviewPanel(n){
 const review=window.ATLAS_REVIEWS[n];
 const checks=projectChecks(n);
 const pictures=reviewedDrawings().filter((item,i)=>i<checks.length || /photograph|construction/i.test(item.kind)).slice(0,checks.length+3);
 const plates=pictures.map(item=>'<button class="review-plate" data-light="'+item.index+'">'+srcTag(sourceImg(item),'')+'<span>'+e(item.title)+'</span></button>').join('');
 const latest=checks[0];
 const cutLink=preset=>{
  const item=media[n].find(plate=>plate.index===preset.plate);
  return '<a class="abutton" data-drawing-link="'+preset.plate+'" href="'+route(n,'cut-'+preset.plate)+'">'+e(item.title)+'</a>';
 };
 const principal=checks.map(study=>study.compare);
 const selected=new Set(principal.map(preset=>preset.plate));
 const extra=drawingPresets().filter(preset=>!selected.has(preset.plate)).sort((a,b)=>b.plate-a.plate);
 const cutButtons=principal.map(cutLink).join('');
 const additional=extra.length?'<details class="previous-review"><summary>More matched drawings ('+extra.length+')</summary><div class="cut-shortcuts">'+extra.map(cutLink).join('')+'</div></details>':'';
 const previous=checks.length>1?'<details class="previous-review"><summary>Earlier model checks</summary>'+checks.slice(1).map(study=>'<p>'+e(study.revision)+'</p><p>'+e(study.limits)+'</p>').join('')+'</details>':'';
 return '<section class="asect model-review" id="modelReview"><div class="asecHead"><h2>Model and drawing comparison</h2><a href="#model-review">Review all 42 projects</a></div>'+
 '<div class="review-columns"><div>'+(review.system?'<p><strong>Built system</strong> '+e(review.system)+'</p>':'')+
 '<h3>What to look for</h3><p>'+e(latest.basis)+'</p><h3>Model revision</h3><p>'+e(latest.revision)+'</p><h3>Scope and limits</h3><p>'+e(latest.limits)+'</p>'+previous+
 '</div><div><h3>Compare a drawing cut</h3><div class="cut-shortcuts">'+cutButtons+'</div>'+additional+'<div class="review-plates">'+plates+'</div></div></div></section>';
}
function projectMedia(){
 const group=n=>n>=1100?2:n>=900?1:0;
 return [...media[id]].sort((a,b)=>group(b.index)-group(a.index));
}
function matchEvidence(index){const source=project.chapters[index].source||'';const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');const hay=norm(source);
 return media[id].filter(item=>{const original=item.sourceTitle||item.title;const base=original.replace(/\.[^.]+$/,'').trim(),n=norm(base);return n.length>=4&&hay.includes(n)||source.toLowerCase().includes(original.toLowerCase());});}
function matchChapters(item){return project.chapters.flatMap((c,i)=>chapters[i] && matchEvidence(i).some(x=>x.id===item.id)?[i]:[]);}
function mbutton(item){return btn(e(item.title),'data-light="'+item.index+'"');}
function interactions(){pane().querySelectorAll('[data-light]').forEach(b=>b.onclick=()=>light(Number(b.dataset.light)));pane().querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>setChapter(Number(b.dataset.study),true));}
function light(x){const items=projectMedia(),i=items.findIndex(z=>z.index===x),item=items[i];if(!item)return;lightItem=i;
 if(!modal){modal=document.createElement('dialog');modal.className='alight';document.body.append(modal);modal.addEventListener('click',ev=>{if(ev.target===modal)modal.close();});}
 const related=matchChapters(item);
 const picture=item.image?'<div class="plate-window">'+srcTag(sourceImg(item),item.title,false)+'</div>':'';
 const viewControl=item.image?btn('Actual size','data-zoom aria-pressed="false"'):link('Open course file',item.url);
 const compareControl=item.image?btn('Compare with model','data-compare-image'):'';
 modal.innerHTML='<header><h3>'+e(item.title)+'</h3>'+btn('Close ×','data-close')+'</header>'+picture+'<div data-drawing-units></div>'+
 (related.length?'<div class="aEvidenceLinks">Linked studies '+related.map(k=>btn(e(chapters[k]),'data-return="'+k+'"')).join('')+'</div>':'')+
 '<footer>'+btn('← Previous','data-prev '+(i===0?'disabled':''))+viewControl+compareControl+btn('Next →','data-next '+(i===items.length-1?'disabled':''))+'</footer>';
 if(window.DrawingUnits.applies(item))window.DrawingUnits.mount(modal.querySelector('[data-drawing-units]'),id,item.index);
 const compareImage=modal.querySelector('[data-compare-image]');
 if(compareImage)compareImage.onclick=()=>{
  modal.close();
  const preset=drawingPresets().find(cut=>cut.plate===item.index);
  if(preset)matchCut(item.index);
  else{
   const select=q('#acompare select');
   if(![...select.options].some(option=>Number(option.value)===item.index))select.add(new Option(item.title,String(item.index)));
   select.value=String(item.index);showComparison(true);
  }
  q('#abench').scrollIntoView({block:'center'});
 };
 const zoom=modal.querySelector('[data-zoom]');
 if(zoom)zoom.onclick=()=>{
  const frame=modal.querySelector('.plate-window'),full=frame.classList.toggle('full-size');
  zoom.textContent=full?'Fit image':'Actual size';zoom.setAttribute('aria-pressed',String(full));
 };
 modal.querySelector('[data-close]').onclick=()=>modal.close();modal.querySelector('[data-prev]').onclick=()=>light(items[i-1]?.index);modal.querySelector('[data-next]').onclick=()=>light(items[i+1]?.index);modal.querySelectorAll('[data-return]').forEach(b=>b.onclick=()=>{modal.close();setChapter(Number(b.dataset.return),true);});if(!modal.open)modal.showModal();}
function gallery(){const values=['All',...new Set(media[id].map(x=>x.kind))],items=projectMedia().filter(x=>kind==='All'||x.kind===kind);q('#agallery').innerHTML='<div class="asecHead"><div><h2>Drawings &amp; photographs</h2></div><div class="aSourceControls"><label>File type <select id="akind">'+values.map(x=>'<option '+(x===kind?'selected ':'')+'value="'+e(x)+'">'+e(x)+'</option>').join('')+'</select></label></div></div><div class="aSourceGrid">'+items.slice(0,shown).map(x=>'<figure><button data-light="'+x.index+'">'+(x.image?srcTag(sourceImg(x),''): '<span class="noPreview">'+e(x.kind)+'</span>')+'<figcaption>'+e(x.title)+'</figcaption></button></figure>').join('')+'</div>'+(items.length>shown?btn('Show more files ('+(items.length-shown)+')','id="amore"'):'')+' <small>'+Math.min(shown,items.length)+' / '+items.length+'</small>';
 q('#akind').onchange=ev=>{kind=ev.target.value;shown=18;gallery();};if(q('#amore'))q('#amore').onclick=()=>{shown+=24;gallery();};interactions();}
function breadcrumbStudios(){return '<a class="abutton" href="#atlas">All projects</a>'+(id>indexKeys[0]?'<a class="abutton" aria-label="Previous project" href="'+route(id-1)+'">←</a>':'')+(id<indexKeys.at(-1)?'<a class="abutton" aria-label="Next project" href="'+route(id+1)+'">→</a>':'');}
function topStrip(){
 const strip=q('#awalk');
 strip.innerHTML=stages.map((step,i)=>btn(srcTag(assets[id].stages[step.source],'',false)+'<b><span>'+num(i+1)+'</span>'+step.label+'</b>','data-step="'+i+'" aria-pressed="'+(seq===i)+'"')).join('');
 strip.querySelectorAll('button').forEach(button=>button.onclick=()=>{
  const next=Number(button.dataset.step);
  if(next===seq)return;
  if(lateral)setLateralStage(next);
  else setSeq(next);
 });
}
function historyNote(k){try{return localStorage.getItem('id3.atlas.observe.'+id+'.'+k)||'';}catch{return '';}}
function studyPanel(){
 const div=q('#ainfo'),current=seq===null?chapter:stages[seq].chapter,ch=project.chapters[current],evs=matchEvidence(current),selected=selectedCall==null?null:callouts[selectedCall];
 q('#achapters').innerHTML=chapters.map((s,i)=>s?btn(e(s),'data-study="'+i+'" aria-pressed="'+(seq===null&&chapter===i)+'"'):'').join('');
 const lateralRecord=window.ATLAS_LATERAL[id];
 const bayButton=q('#bayMode');
 bayButton.hidden=seq===null||lateral;
 bayButton.textContent=quiz?'Exit load path':'Trace gravity loads';
 bayButton.setAttribute('aria-expanded',String(Boolean(quiz)));
 const lateralButton=q('#lateralMode');
 lateralButton.setAttribute('aria-pressed',String(lateral));
 q('#bay-guide').hidden=!quiz;
 const nav=q('#bay-path-nav');
 nav.classList.toggle('case-role-nav',!quiz);
 nav.hidden=!quiz&&seq===null;
 q('#adiagram-key').innerHTML=window.AtlasDiagramUI.legend(Boolean(quiz));
 if(!quiz&&seq!==null){
  nav.innerHTML=window.AtlasLoadPath.rankStrip(project.hierarchy.path,lateral?'L':null,{availableRanks:model.rankContext.availableRanks});
  for(const button of nav.querySelectorAll('[data-hierarchy]'))button.onclick=()=>{
   const rank=button.dataset.hierarchy;
   if(rank==='L'){if(!lateral)showLateral();return;}
   setSeq(seq,true,rank);
  };
 }
 div.hidden=Boolean(quiz);
 if(lateral){
  const scope=stages[seq].source;
  const all=model.geo.parts.filter(p=>p.lateral);
  const visible=model.rankContext.groupsByRank.get('L').length;
  const status=visible?visible+' lateral '+(visible===1?'member is':'members are')+' highlighted in this view.':
   all.length?'The identified lateral members are outside this cut.':'The available information does not identify a lateral member in this model.';
  div.innerHTML='<small>'+e(stages[seq].label)+' · Lateral</small><h2>'+e(lateralRecord.system)+'</h2><p>'+e(lateralRecord.reading)+'</p>'+(Number.isInteger(lateralRecord.evidenceIndex)?btn('Inspect project evidence','data-lateral-evidence'):'')+
   '<p class="lp-note" role="status">'+e(status)+'</p>'+window.AtlasLoadPath.wallReading(model.rankContext)+'<div class="lateral-steps">'+
   (scope!==3&&((!visible&&all.length)||(!model.rankContext.walls.length&&all.some(p=>p.shearWall)))?btn('Show in Morphology','data-lateral-whole'):'')+
   btn('← Previous','data-gravity-prev')+btn('Restart gravity path ↺','data-gravity-restart')+'</div><div id="apart"></div>';
  if(q('[data-lateral-evidence]'))q('[data-lateral-evidence]').onclick=()=>caseEvidence.openDrawing(lateralRecord.evidenceIndex);
  if(q('[data-lateral-whole]'))q('[data-lateral-whole]').onclick=()=>setLateralStage(stages.length-1);
  q('[data-gravity-prev]').onclick=()=>setSeq(seq,true,beforeLateral.rank??'PV');
  q('[data-gravity-restart]').onclick=()=>setSeq(seq,true,null);
 }else if(seq!==null){
 div.innerHTML='<small>Bay to morphology · '+(seq+1)+' / '+stages.length+'</small><h2>'+stages[seq].label+'</h2><p class="aprompt">'+stages[seq].question+'</p><details id="areading"><summary>Compare with the precedent</summary><p>'+e(project.sequence.stages[stages[seq].source].body)+'</p>'+(evs.length?'<div class="aEvidenceLinks">'+evs.slice(0,3).map(mbutton).join('')+'</div>':'')+'</details><details><summary>Record my observation</summary><textarea id="aobserve" aria-label="Your observation" rows="3" style="width:100%;margin-top:6px">'+e(historyNote(stages[seq].source))+'</textarea><small>Saved on this device</small></details><div id="apart"></div><div class="areturn">'+btn('Study '+e(chapters[current]).toLowerCase()+' →','data-study="'+current+'"')+'</div>'+(seq+1<stages.length?'<div class="areturn">'+btn('Next · '+stages[seq+1].label+' →','id="anextstage"')+'</div>':'');
 if(q('#anextstage'))q('#anextstage').onclick=()=>setSeq(seq+1);q('#aobserve').oninput=ev=>{try{localStorage.setItem('id3.atlas.observe.'+id+'.'+stages[seq].source,ev.target.value);}catch{}};
 }else{
 const chapterControls=chapter===5?'<label class="aRange">Assembly layer · <output id="astageval">'+stage+' / 4</output><input id="astage" aria-label="Assembly layer" type="range" min="1" max="4" value="'+stage+'"></label><label class="aRange">Vertical separation<input id="aexplode" type="range" min="0" max="100" value="'+explode+'"></label>':chapter===4?'<label class="aRange">Reveal frames along the long axis<input id="areveal" type="range" min="5" max="100" value="'+reveal+'"></label>':'';
 div.innerHTML='<small>'+e(chapters[chapter])+'</small><h2>'+e(ch.title)+'</h2><p>'+e(ch.body)+'</p><p class="aprompt">'+e(ch.look)+'</p>'+chapterControls+(selected?'<p class="acheck"><strong>'+e(selected.title)+'</strong><br>'+e(selected.body)+'</p>':'')+'<div id="apart"></div>'+(evs.length?'<details '+(selected?'':'open')+'><summary>Drawings and photographs</summary><div class="aEvidenceLinks">'+evs.slice(0,5).map(mbutton).join('')+'</div></details>':'')+'<details><summary>Located callouts ('+callouts.length+')</summary><div class="acallgroups">'+callouts.map((a,i)=>btn('<b>'+(i+1)+'</b> '+e(a.title),'data-call="'+i+'"','acall')).join('')+'</div></details>';
 const action=(selector,event,cb)=>{const x=q(selector);if(x)x.addEventListener(event,cb);};action('#astage','input',ev=>{stage=+ev.target.value;q('#astageval').textContent=stage+' / 4';model.update({stage});});action('#aexplode','input',ev=>{explode=+ev.target.value;model.update({explode});});action('#areveal','input',ev=>{reveal=+ev.target.value;model.update({reveal});});q('#ainfo').querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>callout(+b.dataset.call));
 }
 interactions();partLabel();toolbar();}
function partLabel(){const d=q('#apart');if(d)d.textContent=part?[window.AtlasImperial.text(part.name),window.AtlasLoadPath.partReading(part,model.rankContext),window.AtlasGeometry.memberMaterial(part)].filter(Boolean).join(' · '):'';}
function reviewedDrawings(){
 const r=window.ATLAS_REVIEWS[id], chosen=[...drawingPresets().map(c=>c.plate),...projectMedia().filter(item=>item.index>=900).map(item=>item.index),...r.plates,...media[id].filter(item=>item.credit).map(item=>item.index)];
 return [...new Set(chosen)].map(n=>media[id].find(item=>item.index===Number(n)&&item.image)).filter(Boolean);
}
function drawingPresets(){
 const presets=[...projectChecks(id).map(check=>check.compare),...media[id].map(item=>item.compare)].filter(Boolean);
 const seen=new Set();
 return presets.filter(preset=>{if(seen.has(preset.plate))return false;seen.add(preset.plate);return true;});
}
function syncCutControl(){
 const selected=Number(q('#acompare select').value);
 const has=drawingPresets().some(preset=>preset.plate===selected);
 const b=q('#acompare [data-cut]');
 b.hidden=!has;b.setAttribute('aria-pressed',String(drawingCut));
 b.textContent=drawingCut?'Remove cut':'Match drawing cut';
 const ink=q('#acompare [data-ink]');
 ink.hidden=!drawingCut;ink.setAttribute('aria-pressed',String(inkOnly));
}
function clearCut(){
 if(!drawingCut)return;
 drawingCut=false;inkOnly=false;model.update({cut:null,inkOnly:false});syncCutControl();
}
function showComparison(on){
 const panel=q('#acompare');
 panel.hidden=!on;
 q('#case-evidence').hidden=on;
 q('#abench').classList.toggle('drawing-comparison',on);
 q('#acompare-layout').classList.toggle('with-drawing',on);
 const toggle=q('#acompare-toggle');
 if(toggle){toggle.setAttribute('aria-pressed',String(on));toggle.textContent=on?'Return to drawing & photo':'Compare another sheet';}
 if(on)panel.querySelector('select').onchange();
 else clearCut();
}
function matchCut(index){
 const preset=index===undefined?drawingPresets()[0]:drawingPresets().find(p=>p.plate===Number(index));
 if(!preset)return;
 if(q('#acompare').hidden)showComparison(true);
 setSeq(stages.length-1,false);
 const select=q('#acompare select');
 select.value=String(preset.plate);select.onchange();
 drawingCut=true;inkOnly=preset.inkOnly===true;projection=preset.reverse?({Front:'Back',Right:'Left'}[preset.view]):preset.view;
 model.update({view:projection,cut:preset,inkOnly,clear:true});
 syncCutControl();toolbar();
}
function setupComparison(){
 const panel=q('#acompare'), choices=reviewedDrawings();
 if(!choices.length)return;
 const select=panel.querySelector('select'), image=panel.querySelector('img'), open=panel.querySelector('[data-enlarge]');
 const units=document.createElement('div');units.className='drawing-units';panel.append(units);
 select.innerHTML=choices.map(item=>'<option value="'+item.index+'">'+e(item.title)+'</option>').join('');
 select.onchange=()=>{
  const item=media[id].find(candidate=>String(candidate.index)===select.value);
  if(!item)return;
  clearCut();image.src=sourceImg(item);image.alt=item.title;
  if(window.DrawingUnits.applies(item))window.DrawingUnits.mount(units,id,item.index);else units.replaceChildren();
  syncCutControl();
  open.onclick=()=>light(item.index);
 };
 panel.querySelector('[data-cut]').onclick=()=>{if(drawingCut)clearCut();else matchCut(select.value);};
 panel.querySelector('[data-ink]').onclick=()=>{inkOnly=!inkOnly;model.update({inkOnly});syncCutControl();};
 for(const link of pane().querySelectorAll('[data-drawing-link]')){
  link.onclick=event=>{
   if(link.hash!==location.hash||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   matchCut(link.dataset.drawingLink);
   q('#abench').scrollIntoView({block:'start'});
  };
 }
 syncCutControl();
}
function toggleComparison(){showComparison(q('#acompare').hidden);}
function toolbar(){q('#atools').innerHTML='<select id="aprojection" aria-label="Viewport">'+['Perspective','Top','Front','Right','Back','Left','Four views'].map(x=>'<option '+(projection===x?'selected':'')+'>'+x+'</option>').join('')+'</select>'+btn('Fit','id="afit"')+(reviewedDrawings().length?btn(q('#acompare').hidden?'Compare another sheet':'Return to drawing &amp; photo','id="acompare-toggle" aria-pressed="'+!q('#acompare').hidden+'"'):'')+(seq===null&&!quiz?'<select id="ascale" aria-label="Model scale">'+['building','bay','joint'].map(x=>'<option value="'+x+'" '+(scale===x?'selected':'')+'>'+x[0].toUpperCase()+x.slice(1)+'</option>').join('')+'</select>'+btn('Callouts','id="apins" aria-pressed="'+pins+'"'):'')+(quiz?'':btn('Plates','id="aplanes" aria-pressed="'+plates+'"'))+['orbit-left','orbit-right','zoom-out','zoom-in'].map((op,i)=>btn(['↶','↷','−','+'][i],'data-case-nav="'+op+'" aria-label="'+op.replace('-',' ')+'"')).join('')+'<details><summary>Mouse &amp; keys</summary><p>Drag to orbit. Click a member to select it. Shift-drag or middle-drag to pan. Wheel or Ctrl + right-drag to zoom. Right-drag pans in ortho views. Double-click a viewport title to change layout. Arrow keys navigate. Home or Z then E fits the model.</p></details>';
 q('#atools').querySelectorAll('[data-case-nav]').forEach(b=>b.onclick=()=>model.navigate(b.dataset.caseNav));q('#afit').onclick=()=>model.fit();if(q('#acompare-toggle'))q('#acompare-toggle').onclick=toggleComparison;q('#aprojection').onchange=ev=>{projection=ev.target.value;model.update({view:projection});};if(q('#ascale'))q('#ascale').onchange=ev=>{scale=ev.target.value;selectedCall=null;part=null;model.update({scale,clear:true});studyPanel();};if(q('#apins'))q('#apins').onclick=b=>{pins=!pins;b.currentTarget.setAttribute('aria-pressed',pins);model.update({labels:pins});};if(q('#aplanes'))q('#aplanes').onclick=b=>{plates=!plates;b.currentTarget.setAttribute('aria-pressed',plates);model.update({plates});};}
function setSeq(i,trace=Boolean(quiz),rank=quiz?.rank??lastGravityRank){
 lastGravityRank=rank;
 clearCut();stopModes();seq=i;selectedCall=null;part=null;scale='building';plates=true;
 model.update({seq:stages[i].source,pathState:null,lateralState:null,plates,clear:true});
 caseEvidence.setStage(stages[i].source);
 if(trace){
  const host=q('#bay-guide'),nav=q('#bay-path-nav');
  host.hidden=false;nav.hidden=false;
  quiz=window.AtlasLoadPath.start(model,host,project,()=>q('#acompare').hidden?caseEvidence.openDrawing():q('#acompare [data-enlarge]').click(),nav,{onLateral:(_position,fromRank)=>showLateral(fromRank)});
  if(rank)quiz.goToRank(rank);
 }
 topStrip();studyPanel();
}
function showLateral(rank=quiz?.rank??lastGravityRank){
 beforeLateral={trace:Boolean(quiz),rank};
 const index=seq??stages.length-1;
 clearCut();stopModes();lateral=true;
 setLateralStage(index);
}
function setLateralStage(index){
 seq=index;selectedCall=null;part=null;plates=true;scale='building';
 model.update({seq:stages[index].source,plates,pathState:null,lateralState:{matches:o=>o.lateral},clear:true});
 caseEvidence.setStage(stages[index].source);
 topStrip();studyPanel();
}
function setChapter(k,scroll=false){clearCut();stopModes();model.update({pathState:null,lateralState:null});seq=null;chapter=k;caseEvidence.setStage(k===3?1:k===4?3:0);part=null;selectedCall=null;scale='building';model.update({seq:null,chapter:k,clear:true,scale,stage,explode,reveal,labels:pins,plates});topStrip();studyPanel();if(scroll)q('#abench').scrollIntoView({block:'nearest'});}
function callout(i){clearCut();stopModes();model.update({pathState:null,lateralState:null});const a=callouts[i];if(!a)return;seq=null;selectedCall=i;part=null;chapter=a.chapter;scale='joint';caseEvidence.setStage(0);model.update({seq:null,chapter,at:a.at,r:Math.max(project.focus.joint[3],project.focus.bay[3]*.24),clear:true});topStrip();studyPanel();}
function casePage(n){lastGravityRank=null;drawingCut=false;inkOnly=false;id=n;project=data[n];callouts=window.AtlasGeometry.structuralCallouts(project);seq=0;chapter=2;scale='building';projection='Perspective';stage=4;explode=0;reveal=100;plates=true;pins=true;selectedCall=null;part=null;kind='All';shown=18;
 const p=project;document.title=p.name+' | Precedent atlas';pane().innerHTML=crumb(p.name)+'<div class="caseMeta"><header class="caseTitle"><h1>'+e(p.name)+'</h1><p class="caseByline">'+[p.architect,p.location,p.material+' collection'].map(e).join(' · ')+'</p><p class="introline">'+e(p.summary)+'</p></header><div class="caseTopLinks"><button class="abutton" data-go-model>Explore the 3D bay ↓</button>'+breadcrumbStudios()+'</div></div><section id="projectIntroduction" aria-label="Project photographs, drawings and interpretation"></section><section id="structural-model" aria-label="Structural model"><div class="model-heading"><h2>Structural model</h2><div class="model-mode-buttons"><button type="button" class="abutton" id="bayMode" aria-controls="bay-path-nav" aria-expanded="true">Exit load path</button><button type="button" class="abutton" id="lateralMode" aria-pressed="false">Lateral stability</button></div></div><div id="projectDimensions"></div><div class="awalk" id="awalk"></div><div id="bay-path-nav" class="loadpath-nav-slot" hidden></div><div class="abench case-study-pair" id="abench"><div class="aviewcol"><div id="adiagram-key"></div><div data-transparency-controls></div><div class="acompare-layout" id="acompare-layout"><div class="acanvas" id="acanvas"></div><figure id="acompare" hidden><div><label>Reference drawing<select aria-label="Reference drawing"></select></label><button class="aaction" type="button" data-enlarge>Enlarge</button></div><img alt=""><div class="drawing-cut-bar"><button class="aaction" type="button" data-cut>Match drawing cut</button><button class="aaction" type="button" data-ink hidden>Cut only</button></div></figure></div><div class="atools" id="atools"></div></div><section id="case-evidence" aria-label="Related project drawing and photograph"></section><aside class="ainfo"><div id="bay-guide"></div><div id="ainfo"></div></aside></div></section>'+reviewPanel(n)+'<section class="asect"><h2>Structural studies</h2><div class="achapterTabs" id="achapters"></div></section><section class="asect aevidence" id="agallery"></section><section class="asect apair"><div><h2>Model scale</h2><p>'+e(p.scaleNote)+'</p>'+btn('Download 3D model (.glb)','id="amodel"','abutton')+'</div><div><h3>Compare another project</h3><div class="across" id="arelated"></div></div></section>';
 window.ProjectReading.mount(q('#projectIntroduction'),id,index=>light(Number(index)));
 window.DrawingUnits.project(q('#projectDimensions'), id, light);
 caseEvidence=window.ModelEvidence.mount(q('#case-evidence'),id);
 q('[data-go-model]').onclick=()=>q('#structural-model').scrollIntoView();
 q('#bayMode').onclick=()=>setSeq(seq,!quiz);
 q('#lateralMode').onclick=()=>lateral?setSeq(seq,beforeLateral.trace,beforeLateral.rank):showLateral();
 model=window.createAtlasView(q('#acanvas'),p,(type,x)=>{if(type==='callout')callout(x);if(type==='part'){if(quiz){quiz.select(x);return;}
  if(x&&seq!==null&&!lateral){
   const rank=model.rankContext.rankByPart.get(model.geo.parts[x.id]);
   if(rank==='L'){showLateral();return;}
   if(rank){setSeq(seq,true,rank);quiz.select(x);return;}
  }
  part=x;partLabel();}if(type==='layout'){projection=x;toolbar();}});
 window.AtlasDiagramUI.mountTransparency(q('[data-transparency-controls]'),model);
 setupComparison();setSeq(0,true);gallery();
 const families=Object.entries(window.ATLAS_FAMILIES).filter(([family,ns])=>ns.includes(id));
 const comparisons=families.map(([family,ns])=>{let others=ns.filter(n=>n!==id),other=others[(id+family.length)%others.length];return '<div><strong>'+e(family)+'</strong><br><a href="'+route(other)+'">'+e(data[other].name)+' →</a></div>';});
 q('#arelated').innerHTML=comparisons.join('');
 q('#amodel').onclick=()=>{const b=new Blob([window.AtlasModelFile(project)],{type:'model/gltf-binary'}),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download='ID3-'+num(id)+'-'+project.name.normalize('NFKD').replace(/[^A-Za-z0-9_-]+/g,'-')+(project.sequence.unit==='diagram'?'-unscaled-study':'')+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);};
}
window.AtlasUI={leave,show(hash){
 leave();
 if(hash==='structure'||hash==='morphology')workspace=window.MorphologyLanding.mount(pane());
 else if(hash==='program-organization'||hash==='program-boxes')workspace=window.MorphologyLanding.program(pane());
 else if(hash==='structure-lectures')workspace=window.StructureLectures.mount(pane());
 else if(hash==='atlas')index();
 else if(hash==='model-review')reviewIndex();
 else{
  const [,caseNumber,study,plateNumber]=hash.split('-');
  casePage(Number(caseNumber));
  if(study==='path'||study==='lateral')requestAnimationFrame(()=>{if(study==='lateral')showLateral();q('#structural-model').scrollIntoView();});
  if(study==='cut')requestAnimationFrame(()=>{
   const plate=drawingPresets().find(item=>item.plate===Number(plateNumber));
   matchCut(plate?.plate);
   q('#abench')?.scrollIntoView({block:'start'});
  });
  if(study==='review')requestAnimationFrame(()=>q('#modelReview')?.scrollIntoView({block:'start'}));
 }
}};
})();
