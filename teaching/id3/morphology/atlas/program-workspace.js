(function () {
  'use strict';
  const key = 'id3.public-institution.massing.v1';
  const defaultStories=[161,168,175];
  let stories=defaultStories.slice();
  const brief = 'course-files/program-organization.pdf';
  // Dimensions and level heights shown initially are starting proportions for a movable kit.
  // The exhibition program diagram assigns apricot to large event, coral to small event, and sun to covered exterior.
  const schedule = [
    ['large', 'Large event', 4600, 80, 42, '#f9a66c', 'One zone for the large event program. The three-story envelope represents its main event space.'],
    ['small', 'Small event', 1800, 45, 28, '#f17a7e', 'One zone for the small event program. The two-story envelope represents its main event space.'],
    ['public', 'General public', 3000, 60, 14, '#ffe6a5', 'Public access at grade. Choose a height that suits your proposal.'],
    ['education', 'Educational suite', 2100, 50, 14, '#f7b8ba', 'Typically on an upper floor. You may choose a single- or double-height volume.'],
    ['admin', 'Administrative suite', 2100, 50, 14, '#b98c73', 'Controlled access, typically on an upper floor. Set its height independently.'],
    ['support', 'General support', 5800, 80, 14, '#778d8c', 'Typically below grade with a connection to grade. Negative base elevations are available.'],
    ['architectural', 'Architectural spaces', 2100, 42, 14, '#dfcdbd', 'Reserve space for the architectural volumes and voids you will develop.'],
    ['outside', 'Roof-covered exterior', 16200, 135, 14, '#ffc94b', 'Covered, unconditioned outdoor program connected at grade. Height represents the space beneath the roof.']
  ];
  const circulationAllowance=4000;
  const defaultGapLimit=24;
  const minimumGap=4;
  let finished=false, gapLimit=defaultGapLimit;
  const yaw=degrees=>((degrees%360)+360)%360;
  const gridMaterials={
    precast:{name:'Precast concrete',nominal:20},
    timber:{name:'Mass timber',nominal:30},
    steel:{name:'Steel',nominal:40}
  };
  function copyOffsets(input){
    if(!input||typeof input!=='object')return {};
    const result={};
    for(const [id,axes] of Object.entries(input)){
      if(!id||['__proto__','constructor','prototype'].includes(id)||!axes||typeof axes!=='object')continue;
      const values={};
      for(const axis of ['x','y']){
        const lines=axes[axis];
        if(!lines||typeof lines!=='object')continue;
        const entries=Object.entries(lines).filter(([i,v])=>/^[1-9][0-9]*$/.test(i)&&Number.isFinite(v)&&v!==0);
        if(entries.length)values[axis]=Object.fromEntries(entries);
      }
      if(Object.keys(values).length)result[id]=values;
    }
    return result;
  }
  function gridSettings(raw={}){
    const positive=value=>Number.isFinite(value)&&value>0?value:null;
    return {material:Object.hasOwn(gridMaterials,raw.material)?raw.material:null,
      spanX:positive(raw.spanX),spanY:positive(raw.spanY),angle:Number.isFinite(raw.angle)?yaw(raw.angle):null,
      lineOffsets:copyOffsets(raw.lineOffsets),view:['combined','frame','program'].includes(raw.view)?raw.view:'combined'};
  }
  let grid=gridSettings();
  const byId = new Map(schedule.map(row => [row[0], row]));
  const identity = row => ({id:row[0],name:row[1],area:row[2],length:row[3],height:row[4],color:row[5],heightLocked:row[0]==='large'||row[0]==='small',x:0,y:0,z:0,rotation:0,parent:null});
  const clone = boxes => boxes.map(b => ({...b}));
  const fixed = new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
  const f = n => fixed.format(n);
  const fieldValue = n => String(Math.round(n * 10000) / 10000);
  function seed() {
    const boxes = schedule.map(identity);
    const by = new Map(boxes.map(b => [b.id,b]));
    const rows = [['outside','support','architectural'],['large','small'],['public','education','admin']];
    let y = 0;
    for (const row of rows) {
      const length = row.reduce((a,id)=>a+by.get(id).length,0)+(row.length-1)*10;
      const depth = Math.max(...row.map(id => by.get(id).area / by.get(id).length));
      let x = -length/2;
      for (const id of row) {
        const b = by.get(id);
        b.x = x + b.length / 2; b.y = y + depth / 2;
        x += b.length + 10;
      }
      y += depth + 12;
    }
    boxes.forEach(b=>b.y-=(y-12)/2);
    return boxes;
  }
  function descendants(boxes,id) {
    const visited = new Set([id]), queue = [id];
    for (let i=0;i<queue.length;i++) for (const b of boxes)
      if (b.parent===queue[i] && !visited.has(b.id)) { visited.add(b.id);queue.push(b.id); }
    return visited;
  }
  function relocate(boxes,b,x,y,z,parent) {
    const dx=x-b.x, dy=y-b.y, dz=z-b.z;
    const family=descendants(boxes,b.id);
    b.parent=parent;
    for (const q of boxes) if (family.has(q.id)) {q.x+=dx; q.y+=dy; q.z+=dz;}
  }
  function turnStack(boxes,b,degrees){
    const angle=yaw(degrees),delta=angle-b.rotation;
    if(Math.abs(delta)<1e-9)return false;
    const radians=delta*Math.PI/180,cos=Math.cos(radians),sin=Math.sin(radians);
    for(const id of descendants(boxes,b.id)){
      const child=boxes.find(q=>q.id===id);
      if(child===b)continue;
      const dx=child.x-b.x,dy=child.y-b.y;
      child.x=b.x+dx*cos-dy*sin; child.y=b.y+dx*sin+dy*cos;
      child.rotation=yaw(child.rotation+delta);
    }
    b.rotation=angle;
    return true;
  }
  function eventHeight(id){return (id==='large'?stories[0]+stories[1]+stories[2]:stories[1]+stories[2])/12;}
  function shiftChildren(b,delta){
    if(!delta)return;
    const family=descendants(draft,b.id);
    for(const child of draft)if(child.id!==b.id&&family.has(child.id))child.z+=delta;
  }
  function setHeight(b,n){const delta=n-b.height;b.height=n;shiftChildren(b,delta);}
  function snapshotOfDraft(){return {boxes:clone(draft),stories:stories.slice(),finished,gapLimit,grid:gridSettings(grid)};}
  function readDraft() {
    const fresh=seed();
    fresh.filter(b=>b.heightLocked).forEach(b=>b.height=eventHeight(b.id));
    try {
      const raw=JSON.parse(localStorage.getItem(key));
      if(!Array.isArray(raw?.boxes))return fresh;
      finished=raw.finished===true;
      if(raw.grid&&typeof raw.grid==='object')grid=gridSettings(raw.grid);
      if(Number.isFinite(raw.gapLimit)&&raw.gapLimit>=minimumGap)gapLimit=raw.gapLimit;
      if(Array.isArray(raw.stories)&&raw.stories.length===3&&raw.stories.every(n=>Number.isInteger(n)&&n>=133&&n<=189&&n%7===0)&&new Set(raw.stories).size>1)stories=raw.stories.slice();
      for(const b of fresh){
        const s=raw.boxes.find(q=>q?.id===b.id);
        if(b.heightLocked)b.height=eventHeight(b.id);
        if(!s||!['length','x','y','z'].every(k=>Number.isFinite(s[k]))||s.length<0.01||b.area/s.length<0.01)continue;
        for(const k of ['length','x','y','z'])b[k]=s[k];
        b.height=b.heightLocked?eventHeight(b.id):(Number.isFinite(s.height)&&s.height>=.01?s.height:b.height);
        b.rotation=Number.isFinite(s.rotation)?yaw(s.rotation):0;
        b.parent=byId.has(s.parent)&&s.parent!==b.id?s.parent:null;
      }
      for (const b of fresh) {
        const chain=new Set([b.id]);let p=b;
        while(p.parent){if(chain.has(p.parent)){b.parent=null;break;}chain.add(p.parent);p=fresh.find(i=>i.id===p.parent);}
      }
    }catch{}
    return fresh;
  }
  let draft=readDraft(),selected='public',mode='move',past=[],future=[];
  function withWidths(){return draft.map(b=>({...b,width:b.area/b.length}));}
  function deriveCirculation(){return finished?window.generateProgramCirculation(withWidths(),gapLimit):null;}
  let circulation=deriveCirculation();
  function arrangedBoxes(){return withWidths().concat(circulation?.cells||[]);}
  function deriveStructure(){return finished&&grid.material?window.generateProgramBays(arrangedBoxes(),grid):null;}
  let structure=deriveStructure();
  function rebuildLayout(){circulation=deriveCirculation();structure=deriveStructure();}
  function persist() {
    try {localStorage.setItem(key,JSON.stringify({stories,finished,gapLimit,grid,boxes:draft.map(({id,x,y,z,length,height,rotation,parent})=>({id,x,y,z,length,height,rotation,parent}))}));return true;}
    catch{return false;}
  }
  const gridPanel='<section class="pw-structure" data-grid-stage aria-label="Repeated structural bays" hidden><h3>Repeated structural bays</h3>'+
    '<p>Choose a material to fit a beam-and-column frame to your layout. Member sizes are schematic.</p>'+
    '<label>Structural material<select data-grid-material><option value="" disabled>Choose a material</option>'+
    Object.entries(gridMaterials).map(([id,m])=>'<option value="'+id+'">'+m.name+' · '+m.nominal+' ft reference span</option>').join('')+'</select></label>'+
    '<div class="pw-grid-controls" data-grid-options hidden><label>Viewport layers<select data-grid-view>'+
    '<option value="combined">Program + frame</option><option value="frame">Frame only</option><option value="program">Program only</option></select></label>'+
    '<div class="pw-grid-readout" data-grid-readout aria-live="polite"></div>'+
    '<div class="pw-grid-fields"><label>X spacing (ft)<input type="number" step="any" data-grid-span-x></label><label>Y spacing (ft)<input type="number" step="any" data-grid-span-y></label>'+
    '<label>Grid angle (°)<input type="number" step="any" data-grid-angle></label></div>'+
    '<p>Set X and Y along the grid axes. Clearing a field restores its automatic value.</p>'+
    '<button type="button" data-grid-reset>Restore automatic grid</button><p data-grid-error role="status" hidden></p>'+
    '<div data-grid-lines></div><ul class="pw-grid-notices" data-grid-notices hidden></ul></div></section>';
  function mount(host) {
    host.innerHTML='<header class="pw-head"><div><p class="pw-kicker">Program massing</p><h2>The Public Institute</h2><p>Move, rotate and stack the program boxes. Each footprint keeps its assigned area as you reshape it.</p></div><a class="abutton" href="'+brief+'" target="_blank" rel="noopener">Program brief ↗</a></header>'+
      '<div class="pw-layout"><div class="pw-drawing"><div class="pw-bar"><div role="group" aria-label="Manipulation mode"><button data-mode="move">Move &amp; reshape</button><button data-mode="rotate">Rotate</button><button data-mode="stack">Stack</button></div><select aria-label="Program viewport" data-view><option>Perspective</option><option>Top</option><option>Front</option></select><button type="button" data-snap aria-pressed="true" title="Toggle automatic face and elevation snapping">Snap</button><button data-fit>Fit</button></div>'+
      '<div class="pw-viewport" data-canvas></div><div class="pw-foot"><span data-help></span><span><button aria-label="Undo edit" title="Undo edit" data-undo>Undo</button><button aria-label="Redo edit" title="Redo edit" data-redo>Redo</button></span></div>'+
      '<div class="pw-finish"><div class="pw-finish-controls"><button type="button" class="abutton" data-finish>Finish layout</button><label>Max gap (ft)<input type="number" data-gap-limit min="4" step="any" value="24"></label></div><p>Finish to generate circulation and choose a structural material. Horizontal gaps between facing programs must be at least 4 ft clear and within your maximum.</p><div class="pw-circulation-result" data-circulation-result role="status" hidden></div></div></div>'+
      '<aside class="pw-panel">'+gridPanel+'<details class="pw-program-properties" data-program-properties open><summary data-program-summary hidden>Program properties</summary><div class="pw-program-fields"><label>Selected program<select data-select></select></label><p class="pw-area"><span class="pw-swatch"></span><strong data-area></strong><span>Assigned footprint</span></p>'+
      '<div class="pw-dims"><label>Length (ft)<input data-size="length" type="number" min="0.01" step="any"></label><label>Width (ft)<input data-size="width" type="number" min="0.01" step="any"></label><label>Height (ft)<input data-size="height" type="number" min="0.01" step="any"></label></div><p class="pw-equation" data-equation></p><p class="pw-guidance" data-note></p>'+
      '<details class="pw-levels" data-levels><summary>Event story heights</summary><p>The large event zone spans three reference stories. The small event zone spans the upper two. Adjust the floor-to-floor intervals in 7-inch increments.</p><div>'+['Lower','Middle','Upper'].map((name,i)=>'<label>'+name+' (in)<select data-story="'+i+'">'+[133,140,147,154,161,168,175,182,189].map(h=>'<option>'+h+'</option>').join('')+'</select></label>').join('')+'</div></details><div class="pw-pos"><label>X (ft)<input type="number" step="any" data-pos="x"></label><label>Y (ft)<input type="number" step="any" data-pos="y"></label><label>Base Z (ft)<input type="number" step="any" data-pos="z"></label><label>Rotation (°)<input type="number" step="any" data-rotation></label></div>'+
      '<label>Place on<select data-target aria-label="Choose supporting box"></select></label><button class="abutton" data-place>Place selected box</button><p class="pw-status" data-status role="status"></p></div></details></aside></div>'+
      '<details class="pw-sched"><summary>Program areas and modeling assumptions</summary><p>The August 24 studio brief assigns 25,500 ft² to interior program, including approximately 4,000 ft² of circulation. Seven movable interior boxes account for 21,500 ft². The eighth box represents 16,200 ft² of roof-covered exterior. Finish the layout to measure the circulation your arrangement produces. Event footprints are counted once. Their tall envelopes show the principal event-space requirement across each undivided zone. Other blocks start at an editable 14 ft. All boxes start at grade for rearrangement.</p><div data-schedule></div><p>Architectural space and covered exterior use the nominal values of their approximate allowances. Circulation measures the horizontal infill on each level. Stairs, elevators and egress routes need a separate design study.</p></details>';
    const $=s=>host.querySelector(s);
    const options=(arr)=>arr.map(b=>'<option value="'+b.id+'">'+b.name+' · '+f(b.area)+' ft²</option>').join('');
    $('[data-select]').innerHTML=options(draft);
    $('[data-schedule]').innerHTML='<table><thead><tr><th>Program block</th><th>Area (ft²)</th></tr></thead><tbody>'+schedule.map(r=>'<tr><td>'+r[1]+'</td><td>'+f(r[2])+'</td></tr>').join('')+'<tr><td>Circulation · approximate allowance</td><td>'+f(circulationAllowance)+'</td></tr></tbody></table>';
    let view=null,snapshot=null,changed=false,status='',alive=true,desiredTarget=null,snapEnabled=true,gridError='',gridLineGuide=null,wasFrameStudy=false;
    function updateView(){
      view?.update({boxes:arrangedBoxes(),selected,mode,snap:snapEnabled,structure,structureView:structure?grid.view:'program',gridLineGuide});
    }
    const lineEditor=window.mountProgramGridLines?.($('[data-grid-lines]'),
      offsets=>updateGrid({lineOffsets:copyOffsets(offsets)}),
      guide=>{gridLineGuide=guide;updateView();});
    function current(){return draft.find(b=>b.id===selected);}
    function remember(old){past.push(old);if(past.length>45)past.shift();future=[];}
    function begin(){if(!snapshot){snapshot=snapshotOfDraft();changed=false;}}
    function end(){if(!snapshot)return;if(changed){remember(snapshot);if(!persist())status='Changes are available for this session.';}snapshot=null;changed=false;sync();}
    function change(fn){
      const single=!snapshot;
      if(single)begin();
      if(fn()){finished=false;circulation=null;structure=null;if(Object.keys(grid.lineOffsets).length)grid={...grid,lineOffsets:{}};changed=true;status='';gridError='';}
      if(single)end();else sync();
    }
    function circulationSummary(){
      if(!circulation)return '';
      const {area,narrow,levels}=circulation;
      const difference=area-circulationAllowance;
      const measured=area>0?f(area)+' ft² generated on '+levels.length+' '+(levels.length===1?'level':'levels')+'. ':'No qualifying gaps. ';
      const comparison=Math.abs(difference)<0.005?'Matches the approximate 4,000 ft² allowance.':f(Math.abs(difference))+' ft² '+(difference>0?'above':'below')+' the approximate 4,000 ft² allowance.';
      const detail=levels.length>1?' '+levels.map(level=>f(level.area)+' ft² at Z '+f(level.z)+' ft').join(' · ')+'.':'';
      return measured+comparison+detail+(narrow?' Clearances under 4 ft were left open.':'');
    }
    function range(values){
      if(!values.length)return '—';
      const first=f(Math.min(...values)),last=f(Math.max(...values));
      return first===last?first:first+'–'+last;
    }
    function syncGrid(){
      $('[data-grid-stage]').hidden=!finished;
      $('[data-grid-material]').value=grid.material||'';
      $('[data-grid-options]').hidden=!structure;
      const frameStudy=!!structure&&grid.view!=='program';
      $('[data-program-summary]').hidden=!frameStudy;
      if(frameStudy!==wasFrameStudy){$('[data-program-properties]').open=!frameStudy;wasFrameStudy=frameStudy;}
      lineEditor?.update(structure,grid.lineOffsets);
      if(!structure)return;
      $('[data-grid-view]').value=grid.view;
      const controls=[['[data-grid-span-x]','spanX',structure.spanX],['[data-grid-span-y]','spanY',structure.spanY],['[data-grid-angle]','angle',structure.angle]];
      for(const [selector,property,fitted] of controls){
        const el=$(selector);
        if(document.activeElement!==el)el.value=grid[property]===null?'':fieldValue(grid[property]);
        el.placeholder='Auto '+fieldValue(fitted);
      }
      $('[data-grid-reset]').disabled=grid.spanX===null&&grid.spanY===null&&grid.angle===null&&!Object.keys(grid.lineOffsets).length;
      $('[data-grid-error]').hidden=!gridError;
      $('[data-grid-error]').textContent=gridError;
      const rows=structure.components;
      const readout=$('[data-grid-readout]');
      const commonX=range(rows.map(c=>c.spacingX)),commonY=range(rows.map(c=>c.spacingY));
      const spacings=rows.length?'Fitted spacing in X '+commonX+' ft and Y '+commonY+' ft. Grid angle '+f(structure.angle)+'°.':'';
      function edgeIntervals(stations){
        if(!stations||stations.length<2)return [];
        return [stations[1]-stations[0],stations[stations.length-1]-stations[stations.length-2]];
      }
      const edgeX=rows.flatMap(c=>edgeIntervals(c.gridX)),edgeY=rows.flatMap(c=>edgeIntervals(c.gridY));
      let boundary='';
      if(Object.keys(grid.lineOffsets).length && rows.length){
        const intervals=stations=>stations.slice(1).map((v,i)=>v-stations[i]);
        const x=rows.flatMap(c=>intervals(c.gridX)),y=rows.flatMap(c=>intervals(c.gridY));
        boundary='After line edits, bays in X span '+range(x)+' ft and in Y '+range(y)+' ft. ';
      }else if(edgeX.length&&edgeY.length&&(range(edgeX)!==commonX||range(edgeY)!==commonY)){
        boundary='End bays in X '+range(edgeX)+' ft and Y '+range(edgeY)+' ft. ';
      }
      const members=structure.columnCount+' '+(structure.columnCount===1?'column':'columns')+' · '+structure.beamCount+' '+(structure.beamCount===1?'beam':'beams');
      readout.textContent=(spacings?spacings+' ':'')+boundary+members+'.';
      const notices=$('[data-grid-notices]');
      const items=structure.notices.map(note=>{const li=document.createElement('li');li.textContent=note;return li;});
      notices.replaceChildren(...items);notices.hidden=!items.length;
    }
    function sync(){
      if(!alive)return;
      const b=current();
      $('[data-select]').value=b.id;
      $('[data-area]').textContent=f(b.area)+' ft²';
      $('.pw-swatch').style.background=b.color;
      const width=b.area/b.length;
      for(const [k,n] of Object.entries({length:b.length,width,height:b.height,x:b.x,y:b.y,z:b.z})){
        const field=$('[data-'+(['length','width','height'].includes(k)?'size':'pos')+'="'+k+'"]');
        if(document.activeElement!==field)field.value=fieldValue(n);
      }
      const rotationField=$('[data-rotation]'),gapField=$('[data-gap-limit]');
      if(document.activeElement!==rotationField)rotationField.value=fieldValue(b.rotation);
      if(document.activeElement!==gapField)gapField.value=fieldValue(gapLimit);
      $('[data-snap]').setAttribute('aria-pressed',String(snapEnabled));
      $('[data-finish]').textContent=finished?'Edit layout':'Finish layout';
      const result=$('[data-circulation-result]');
      result.hidden=!finished;result.textContent=circulationSummary();
      $('[data-size="height"]').disabled=b.heightLocked;
      $('[data-levels]').hidden=!b.heightLocked;
      host.querySelectorAll('[data-story]').forEach(el=>el.value=String(stories[Number(el.dataset.story)]));
      $('[data-equation]').textContent=f(b.length)+' ft × '+f(width)+' ft · '+f(b.area)+' ft² locked';
      $('[data-note]').textContent=byId.get(b.id)[6];
      host.querySelectorAll('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode)));
      $('[data-help]').textContent=mode==='move'?'Drag to move. L / W resize. H sets height, Z aligns elevations, R rotates in plan. Hold Alt or switch off Snap for free placement. Drag empty space to orbit.':mode==='rotate'?'Drag a box to rotate around its center. Hold Alt for free rotation, or enter an exact angle in degrees.':'Drag one box onto another to stack. Drop on empty ground to return it to grade. Offset stacks keep their placement.';
      const excluded=descendants(draft,b.id);
      const target=$('[data-target]'),eligible=draft.filter(i=>!excluded.has(i.id));
      const targetKey=b.id+'|'+eligible.map(i=>i.id).join(',');
      if(target.dataset.key!==targetKey){target.innerHTML='<option value="">Grade · 0 ft</option>'+options(eligible);target.dataset.key=targetKey;}
      target.value=desiredTarget!==null&&eligible.some(i=>i.id===desiredTarget)?desiredTarget:(desiredTarget===''?'':b.parent||'');
      $('[data-undo]').disabled=!past.length;$('[data-redo]').disabled=!future.length;
      $('[data-status]').textContent=status||(b.parent?'Stacked on '+draft.find(i=>i.id===b.parent).name+'.':'');
      syncGrid();
      const frameOnly=structure&&grid.view==='frame';
      if(frameOnly)$('[data-help]').textContent='Drag to orbit the frame. Scroll to zoom. Choose Top or Front to study alignment.';
      updateView();
    }
    const api={
      begin,end,
      select(id){if(!byId.has(id))return;selected=id;desiredTarget=null;status='';sync();},
      move(id,x,y,z){if(!Number.isFinite(x)||!Number.isFinite(y)||(z!==undefined&&!Number.isFinite(z)))return;change(()=>{const b=draft.find(i=>i.id===id);if(!b)return false;const nextZ=z??b.z;if(b.x===x&&b.y===y&&b.z===nextZ)return false;relocate(draft,b,x,y,nextZ,null);desiredTarget=null;return true;});},
      rotate(id,degrees){if(!Number.isFinite(degrees))return;change(()=>{const b=draft.find(i=>i.id===id);return b?turnStack(draft,b,degrees):false;});},
      elevate(id,z){if(!Number.isFinite(z))return;change(()=>{const b=draft.find(i=>i.id===id);if(!b||b.z===z)return false;relocate(draft,b,b.x,b.y,z,null);desiredTarget=null;return true;});},
      resize(id,axis,value){if(!['length','width','height'].includes(axis)||!Number.isFinite(value)||value<.01)return;change(()=>{const b=draft.find(i=>i.id===id);if(!b)return false;if(axis==='height'){if(b.heightLocked||value===b.height)return false;setHeight(b,value);return true;}const length=axis==='length'?value:b.area/value;if(!Number.isFinite(length)||length<.01||b.area/length<.01||length===b.length)return false;b.length=length;return true;});},
      stack(id,target,placement){const b=draft.find(q=>q.id===id),onto=draft.find(q=>q.id===target);if(!b)return;if(onto&&descendants(draft,id).has(target)){status='Choose a box outside this stack.';sync();return;}
        change(()=>{const x=Number.isFinite(placement?.x)?placement.x:(onto?onto.x:b.x),y=Number.isFinite(placement?.y)?placement.y:(onto?onto.y:b.y),z=onto?onto.z+onto.height:0,parent=onto?.id||null;if(b.x===x&&b.y===y&&b.z===z&&b.parent===parent)return false;relocate(draft,b,x,y,z,parent);desiredTarget=null;return true;});}
    };
    view=window.createMassingView($('[data-canvas]'),api);
    $('[data-select]').onchange=ev=>api.select(ev.target.value);
    $('[data-target]').onchange=ev=>{desiredTarget=ev.target.value;};
    $('[data-place]').onclick=()=>api.stack(selected,$('[data-target]').value||null);
    $('[data-snap]').onclick=()=>{snapEnabled=!snapEnabled;sync();};
    $('[data-finish]').onclick=()=>{
      end();remember(snapshotOfDraft());
      finished=!finished;gridError='';rebuildLayout();
      status=persist()?'':'Changes are available for this session.';
      sync();
      if(finished&&!grid.material){
        const select=$('[data-grid-material]'),rect=select.getBoundingClientRect();
        if(window.matchMedia('(max-width: 800px)').matches&&(rect.top<0||rect.bottom>window.innerHeight))
          select.scrollIntoView({block:'nearest'});
        select.focus({preventScroll:true});
      }
    };
    function updateGrid(changes,regenerate=true){
      if(!finished||Object.entries(changes).every(([k,value])=>value===grid[k]))return;
      end();remember(snapshotOfDraft());grid={...grid,...changes};gridError='';
      if(regenerate)structure=deriveStructure();
      status=persist()?'':'Changes are available for this session.';
      sync();
    }
    $('[data-grid-material]').onchange=ev=>{
      const material=ev.target.value;
      if(Object.hasOwn(gridMaterials,material)&&material!==grid.material)
        updateGrid({material,spanX:null,spanY:null,angle:null,view:'combined',lineOffsets:{}});
    };
    $('[data-grid-view]').onchange=ev=>updateGrid({view:ev.target.value},false);
    $('[data-grid-reset]').onclick=()=>updateGrid({spanX:null,spanY:null,angle:null,lineOffsets:{}});
    for(const [selector,property] of [['[data-grid-span-x]','spanX'],['[data-grid-span-y]','spanY'],['[data-grid-angle]','angle']]){
      const el=$(selector);
      el.onchange=()=>{
        const v=el.value.trim()===''?null:Number(el.value);
        if(el.validity.badInput || (v!==null&&(!Number.isFinite(v)||(property!=='angle'&&v<=0)))){
          gridError=property==='angle'?'Enter an angle in degrees.':'Enter a span greater than 0 ft.';
          el.value=grid[property]===null?'':fieldValue(grid[property]);sync();return;
        }
        const value=property==='angle'&&v!==null?yaw(v):v;
        gridError='';if(value!==grid[property])updateGrid({[property]:value,lineOffsets:{}});el.value=value===null?'':fieldValue(value);
        sync();
      };
      el.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();el.blur();}};
    }
    const threshold=$('[data-gap-limit]');
    threshold.onchange=()=>{
      if(!threshold.value.trim()||!Number.isFinite(Number(threshold.value))||Number(threshold.value)<minimumGap){
        status='Enter a maximum gap of at least 4 ft.';threshold.value=fieldValue(gapLimit);sync();return;
      }
      change(()=>{const next=Number(threshold.value);if(next===gapLimit)return false;gapLimit=next;return true;});
    };
    for(const el of host.querySelectorAll('input[data-size], input[data-pos], input[data-rotation]')){
      const axis=el.dataset.size||el.dataset.pos||'rotation';
      let lastEntry=null;
      const applyValue=()=>{
        if(el.value===lastEntry)return;
        lastEntry=el.value;
        if(!el.value.trim())return;
        const value=Number(el.value),b=current();
        if(!Number.isFinite(value))return;
        if(axis==='rotation')api.rotate(selected,value);
        else if(el.dataset.size)api.resize(selected,axis,value);
        else if(axis==='z')api.elevate(selected,value);
        else api.move(selected,axis==='x'?value:b.x,axis==='y'?value:b.y);
      };
      el.addEventListener('focus',()=>{lastEntry=el.value;begin();});
      el.addEventListener('input',applyValue);
      el.addEventListener('change',applyValue);
      el.addEventListener('blur',()=>{
        applyValue();
        end();
        const b=current();
        el.value=fieldValue(axis==='width'?b.area/b.length:b[axis]);
      });
      el.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();el.blur();}});
    }
    for(const el of host.querySelectorAll('[data-story]'))el.onchange=()=>{
      const next=stories.slice();next[Number(el.dataset.story)]=Number(el.value);
      if(new Set(next).size<2){status='The brief allows at most two equal floor-to-floor heights.';sync();return;}
      change(()=>{stories=next;for(const b of draft)if(b.heightLocked)setHeight(b,eventHeight(b.id));return true;});
    };
    for(const el of host.querySelectorAll('[data-mode]'))el.onclick=()=>{mode=el.dataset.mode;status='';sync();};
    $('[data-fit]').onclick=()=>view.fit();
    $('[data-view]').onchange=ev=>view.setView(ev.target.value);
    function restore(from,to){if(!from.length)return;to.push(snapshotOfDraft());const restored=from.pop();draft=restored.boxes;stories=restored.stories;finished=restored.finished;gapLimit=restored.gapLimit;grid=gridSettings(restored.grid);gridError='';rebuildLayout();desiredTarget=null;status='';persist();sync();}
    $('[data-undo]').onclick=()=>restore(past,future);
    $('[data-redo]').onclick=()=>restore(future,past);
    sync();view.fit();
    return {destroy(){end();alive=false;view.destroy();}};
  }
  window.PublicInstitute={mount};
})();
