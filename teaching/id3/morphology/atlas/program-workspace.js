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
      horizontalSystem:raw.material!=='precast'&&raw.horizontalSystem==='truss'?'truss':'beam',
      mergeDistance:Number.isFinite(raw.mergeDistance)&&raw.mergeDistance>=0?raw.mergeDistance:null,
      spanX:positive(raw.spanX),spanY:positive(raw.spanY),angle:Number.isFinite(raw.angle)?yaw(raw.angle):null,
      cantileverRatio:positive(raw.cantileverRatio)??1/3,keepLongCantilevers:raw.keepLongCantilevers===true,
      bracingMode:['brace','wall'].includes(raw.bracingMode)?raw.bracingMode:'auto',showBracing:raw.showBracing!==false,
      lineOffsets:copyOffsets(raw.lineOffsets),view:['combined','frame','program'].includes(raw.view)?raw.view:'combined'};
  }
  let grid=gridSettings();
  const byId = new Map(schedule.map(row => [row[0], row]));
  const identity = row => ({id:row[0],name:row[1],area:row[2],length:row[3],height:row[4],color:row[5],heightLocked:row[0]==='large'||row[0]==='small',x:0,y:0,z:0,rotation:0,parent:null});
  const roof=window.ProgramRoofs;
  const clone=boxes=>boxes.map(b=>b.roofHeights?{...b,roofHeights:b.roofHeights.slice()}:{...b});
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
    for(const b of boxes){
      b.y-=(y-12)/2;
      if(b.heightLocked)b.height=eventHeight(b.id,defaultStories);
    }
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
  function eventHeight(id,levels=stories){return (id==='large'?levels[0]+levels[1]+levels[2]:levels[1]+levels[2])/12;}
  function setHeight(boxes,b,n){
    const delta=n-b.height;
    if(!delta)return;
    if(roof.valid(b.roofHeights))b.roofHeights=b.roofHeights.map(h=>Math.max(b.heightLocked?n:.01,h+delta));
    b.height=n;
    const family=descendants(boxes,b.id);
    for(const child of boxes)if(child.id!==b.id&&family.has(child.id))child.z+=delta;
  }
  const coreIds=['core-1','core-2'];
  function copyPoses(input={}){
    const poses={};
    for(const id of coreIds){
      const p=input?.[id];
      if(p&&[p.x,p.y,p.rotation].every(Number.isFinite))
        poses[id]={x:p.x,y:p.y,rotation:yaw(p.rotation),hand:p.hand===-1?-1:1};
    }
    return poses;
  }
  let corePoses={},corePreferences={},selectedCoreId=null;
  function snapshotOfDraft(){return {boxes:clone(draft),stories:stories.slice(),finished,gapLimit,grid:gridSettings(grid),corePoses:copyPoses(corePoses),corePreferences:copyPoses(corePreferences)};}
  let savedBasementProgram=null;
  function readDraft() {
    const fresh=seed();
    try {
      const raw=JSON.parse(localStorage.getItem(key));
      if(!Array.isArray(raw?.boxes))return fresh;
      finished=raw.finished===true;corePoses=copyPoses(raw.corePoses);corePreferences=copyPoses(raw.corePreferences);
      selectedCoreId=coreIds.includes(raw.selectedCoreId)?raw.selectedCoreId:null;
      if(raw.grid&&typeof raw.grid==='object')grid=gridSettings(raw.grid);
      if(Number.isFinite(raw.gapLimit)&&raw.gapLimit>=minimumGap)gapLimit=raw.gapLimit;
      if(Array.isArray(raw.stories)&&raw.stories.length===3&&raw.stories.every(n=>Number.isInteger(n)&&n>=133&&n<=189&&n%7===0)&&new Set(raw.stories).size>1)stories=raw.stories.slice();
      for(const b of fresh){
        const s=raw.boxes.find(q=>q?.id===b.id);
        if(b.heightLocked)b.height=eventHeight(b.id);
        if(!s||!['length','x','y','z'].every(k=>Number.isFinite(s[k]))||s.length<0.01||b.area/s.length<0.01)continue;
        for(const k of ['length','x','y','z'])b[k]=s[k];
        b.height=b.heightLocked?eventHeight(b.id):(Number.isFinite(s.height)&&s.height>=.01?s.height:b.height);
        if(roof.valid(s.roofHeights))b.roofHeights=s.roofHeights.map(h=>Math.max(b.heightLocked?b.height:.01,h));
        b.rotation=Number.isFinite(s.rotation)?yaw(s.rotation):0;
        b.parent=byId.has(s.parent)&&s.parent!==b.id?s.parent:null;
      }
      if(fresh.some(b=>b.id===raw.basementProgram&&b.z<0))savedBasementProgram=raw.basementProgram;
      for (const b of fresh) {
        const chain=new Set([b.id]);let p=b;
        while(p.parent){if(chain.has(p.parent)){b.parent=null;break;}chain.add(p.parent);p=fresh.find(i=>i.id===p.parent);}
      }
    }catch{}
    return fresh;
  }
  let draft=readDraft(),selected=savedBasementProgram||'public',mode='move',past=[],future=[];
  let basementView=!!savedBasementProgram;
  const collisions=window.ProgramCollisions;
  let conflicts=collisions.overlaps(draft);
  if(conflicts.length)finished=false;
  function withWidths(){return draft.map(b=>({...b,width:b.area/b.length}));}
  let circulation=null,coreLayout=null,structure=null,coreStudyKey=null;
  function arrangedBoxes(){
    const boxes=withWidths();
    return finished?boxes.concat(coreLayout?.horizontalCells||[]):boxes;
  }
  function modeledCores(){return (coreLayout?.cores||[]).concat(coreLayout?.reservations||[]);}
  function deriveStructure(){
    if(!finished||!grid.material)return null;
    const boxes=arrangedBoxes(),cores=modeledCores();
    const frame=window.generateProgramBays(boxes,{...grid,cores});
    if(frame&&window.ProgramBracing)frame.bracing=window.ProgramBracing.analyze(frame,boxes,cores,grid.bracingMode);
    return frame;
  }
  function solveCores(indoor,poses=corePoses,preferred=corePreferences){
    return window.generateProgramCores(indoor,circulation,{poses,preferred,suppressAccess:conflicts.length>0});
  }
  function rebuildLayout(){
    const needsSeparation=conflicts.length>0;
    if(needsSeparation)finished=false;
    const indoor=withWidths().filter(b=>b.id!=='outside');
    const nextKey=JSON.stringify([needsSeparation,gapLimit,indoor.map(b=>[b.id,b.x,b.y,b.z,b.length,b.height,b.rotation])]);
    if(nextKey!==coreStudyKey){
      // The preview and finished plan share a solver. Only Finish displays the corridor cells.
      circulation=needsSeparation?{cells:[],area:0,levels:[],narrow:0}:window.generateProgramCirculation(indoor,gapLimit);
      coreStudyKey=nextKey;
    }
    coreLayout=solveCores(indoor);
    if(coreLayout?.poseConflicts?.length)finished=false;
    structure=deriveStructure();
  }
  function persist() {
    try {localStorage.setItem(key,JSON.stringify({stories,finished,gapLimit,grid,corePoses,corePreferences,selectedCoreId,basementProgram:basementView?selected:null,boxes:draft.map(({id,x,y,z,length,height,rotation,parent,roofHeights})=>({id,x,y,z,length,height,rotation,parent,roofHeights}))}));return true;}
    catch{return false;}
  }
  const roofLabels=['C1 · Corner 1','E1 · Edge 1–2','C2 · Corner 2','E2 · Edge 2–3','C3 · Corner 3','E3 · Edge 3–4','C4 · Corner 4','E4 · Edge 4–1'];
  const roofPanel='<section class="pw-roof" data-roof-panel hidden><h3>Roof profile</h3><p>Drag C1–C4 to adjust one corner. Drag E1–E4 to raise or lower a whole edge. Each adjoining edge becomes a straight line between its new corner heights. Heights are measured from the program floor.</p><div class="pw-roof-fields"><label>Roof control<select data-roof-point>'+roofLabels.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select></label><label>Height at grip (ft above base)<input type="number" step="any" min="0.01" data-roof-height></label></div><button type="button" data-roof-straighten hidden>Straighten edge</button> <button type="button" data-roof-reset>Restore flat roof</button></section>';
  const cantileverPanel='<section class="pw-cantilevers" data-cantilevers><h4>Overhang supports</h4><p data-cantilever-summary></p><details><summary>Projection and backspan</summary><label>Default maximum projection (% of backspan)<input type="number" min="0.1" step="any" data-cantilever-ratio></label><label class="pw-layer-toggle"><input type="checkbox" data-cantilever-keep>Keep longer cantilevers for review</label><div data-cantilever-cases></div></details></section>';
  const lateralPanel='<section class="pw-bracing" data-bracing-panel><h4>Lateral stability</h4><p data-bracing-summary></p><p>You can propose other bracing locations or systems and discuss them with your instructor.</p><label class="pw-layer-toggle"><input type="checkbox" data-bracing-show>Show recommended bays in 3D</label><details><summary>Inspect lateral recommendations</summary><label>Proposed system<select data-bracing-mode><option value="auto">By frame material</option><option value="wall">Shear walls</option><option value="brace">Cross bracing</option></select></label><label data-bracing-bay-label>Recommended bay<select data-bracing-bay></select></label><p data-bracing-reason></p><button type="button" data-bracing-focus>Focus this bay</button><details data-bracing-axes><summary>Check both frame directions</summary><div data-bracing-groups></div></details><div data-bracing-notices></div></details></section>';
  const gridPanel='<section class="pw-structure" data-grid-stage aria-label="Repeated structural bays" hidden><h3>Repeated structural bays</h3>'+
    '<p>Select a material to generate a frame for your layout. Member sizes are schematic.</p>'+
    '<p><strong>This tool recommends a conventional approach to framing and bracing.</strong> You may propose a different structural system. Discuss your choice with your instructor.</p>'+
    '<label>Structural material<select data-grid-material><option value="" disabled>Choose a material</option>'+
    Object.entries(gridMaterials).map(([id,m])=>'<option value="'+id+'">'+m.name+' · '+m.nominal+' ft reference span</option>').join('')+'</select></label>'+
    '<label data-horizontal-control hidden>Primary horizontal members<select data-horizontal-system><option value="beam">Beams</option><option value="truss">Trusses</option></select></label><p data-horizontal-note hidden></p>'+
    '<div class="pw-rhino"><button type="button" class="abutton" data-rhino-export disabled>Download Rhino model (.3dm)</button><p data-rhino-status role="status" aria-live="polite">Choose a material to include its structural frame.</p></div>'+
    '<div class="pw-grid-controls" data-grid-options hidden><label>Viewport layers<select data-grid-view>'+
    '<option value="combined">Program + frame</option><option value="frame">Frame only</option><option value="program">Program only</option></select></label>'+
    '<div class="pw-grid-readout" data-grid-readout aria-live="polite"></div>'+
    '<div class="pw-grid-fields"><label>X spacing (ft)<input type="number" step="any" data-grid-span-x></label><label>Y spacing (ft)<input type="number" step="any" data-grid-span-y></label>'+
    '<label>Grid angle (°)<input type="number" step="any" data-grid-angle></label></div>'+
    '<p>Set X and Y along the grid axes. Clearing a field restores its automatic value.</p>'+
    '<label>Column merge distance (ft)<input type="number" min="0" step="any" data-merge-distance></label><p data-merge-summary></p>'+
    '<button type="button" data-grid-reset>Restore automatic grid</button><p data-grid-error role="status" hidden></p>'+
    '<div data-grid-lines></div><ul class="pw-grid-notices" data-grid-notices hidden></ul>'+cantileverPanel+lateralPanel+'</div></section>';
  function mount(host) {
    rebuildLayout();
    host.innerHTML='<header class="pw-head"><div><p class="pw-kicker">Program massing</p><h2>The Public Institute</h2><p>Move, rotate and stack the program boxes. Boxes can touch faces and stack. Each footprint keeps its assigned area as you reshape it.</p></div><a class="abutton" href="'+brief+'" target="_blank" rel="noopener">Program brief ↗</a></header>'+
      '<div class="pw-layout"><div class="pw-drawing"><div class="pw-model-tools" data-model-toolbar>'+
      '<div class="pw-program-tools"><label>Selected object<select data-select></select></label><button type="button" class="pw-basement-action" data-basement-place aria-keyshortcuts="B">Place in basement <kbd>B</kbd></button><button type="button" data-basement-view aria-pressed="false" title="Look below grade to select and edit basement programs">Basement view</button></div>'+
      '<div class="pw-core-tools"><strong>Stair &amp; elevator cores</strong><div class="pw-core-actions" data-core-actions></div><button type="button" data-core-overview aria-pressed="false">Cores only</button><span data-core-status role="status"></span></div></div>'+
      '<div class="pw-bar"><div role="group" aria-label="Manipulation mode"><button data-mode="move">Move &amp; reshape</button><button data-mode="rotate">Rotate</button><button data-mode="stack">Stack</button></div><select aria-label="Program viewport" data-view><option>Perspective</option><option>Top</option><option>Front</option></select><button type="button" data-snap aria-pressed="true" title="Toggle automatic face and elevation snapping">Snap</button><button data-fit title="Return to the whole layout">Fit</button></div>'+
      '<div class="pw-viewport-wrap"><div class="pw-viewport" data-canvas></div><p class="pw-contact" data-contact role="status" hidden></p></div><div class="pw-foot"><span data-help></span><span><button aria-label="Undo edit" title="Undo edit" data-undo>Undo</button><button aria-label="Redo edit" title="Redo edit" data-redo>Redo</button> <button type="button" data-reset-massing title="Restore all eight program boxes to the starting layout">Reset massing</button></span></div>'+
      '<div class="pw-overlap-warning" data-overlap-warning hidden><p data-overlap-list></p><button type="button" data-repair-overlaps>Separate overlapping boxes</button></div><div class="pw-finish"><div class="pw-finish-controls"><button type="button" class="abutton" data-finish>Finish layout</button><label>Max gap (ft)<input type="number" data-gap-limit min="4" step="any" value="24"></label></div><p>Core A and Core B show possible stair and elevator locations as you arrange the boxes. Finish the layout to add corridors and choose a structural material. Horizontal gaps between facing programs must be at least 4 ft clear and within your maximum.</p><div class="pw-circulation-result" data-circulation-result role="status" hidden></div>'+
      '<section class="pw-core-result" data-core-result><h3 data-core-heading>Core reservations · preview</h3><p data-core-count></p><p data-core-notices></p>'+
      '<details class="pw-core-dimensions"><summary>Stair and elevator dimensions</summary><p>Each core contains a switchback stair with 48 in clear flights, 54 in landings and 11 in treads. Equal risers are calculated for each rise, from 4 to 7 in. Flights rise at most 12 ft.</p>'+
      '<p>The classroom lift reserves a 9 × 10 ft shaft, an 84 × 96 in clear car and a 42 in door. Confirm shaft clearances, pit, overrun and equipment with the selected manufacturer.</p><p>Use the 2021 Michigan Building Code, including IBC Chapters 10 and 30, and ADA 407.4.1 to review occupant load, exit capacity, separation, fire protection, accessible egress and discharge.</p></details></section></div></div>'+
      '<aside class="pw-panel"><section class="pw-core-editor" data-core-editor hidden><h3 data-core-title></h3><p>Drag the core in Move mode or turn it in Rotate mode. Its footprint may overlap a program.</p><div class="pw-grid-fields"><label>Center X (ft)<input type="number" step="any" data-core-pose="x"></label><label>Center Y (ft)<input type="number" step="any" data-core-pose="y"></label><label>Rotation (°)<input type="number" step="any" data-core-pose="rotation"></label></div><p data-core-height></p><div data-core-access></div><details class="pw-core-schedule"><summary>Stair flights, landings and lift</summary><ol data-core-flights></ol><p data-core-landing></p><p data-core-lift></p></details><button type="button" data-core-auto>Restore automatic position</button></section>'+gridPanel+'<details class="pw-program-properties" data-program-properties open><summary data-program-summary hidden>Program properties</summary><div class="pw-program-fields"><p class="pw-area"><span class="pw-swatch"></span><strong data-area></strong><span>Assigned footprint</span></p>'+
      '<div class="pw-dims"><label>Length (ft)<input data-size="length" type="number" min="0.01" step="any"></label><label>Width (ft)<input data-size="width" type="number" min="0.01" step="any"></label><label>Height (ft)<input data-size="height" type="number" min="0.01" step="any"></label></div><p class="pw-equation" data-equation></p><p class="pw-guidance" data-note></p>'+
      roofPanel+'<details class="pw-levels" data-levels><summary>Event story heights</summary><p>The large event zone spans three reference stories. The small event zone spans the upper two. Adjust the floor-to-floor intervals in 7-inch increments.</p><div>'+['Lower','Middle','Upper'].map((name,i)=>'<label>'+name+' (in)<select data-story="'+i+'">'+[133,140,147,154,161,168,175,182,189].map(h=>'<option>'+h+'</option>').join('')+'</select></label>').join('')+'</div></details><div class="pw-pos"><label>X (ft)<input type="number" step="any" data-pos="x"></label><label>Y (ft)<input type="number" step="any" data-pos="y"></label><label>Base Z (ft)<input type="number" step="any" data-pos="z"></label><label>Rotation (°)<input type="number" step="any" data-rotation></label></div>'+
      '<div class="pw-basement"><p class="pw-guidance" data-basement-note></p></div>'+
      '<label>Place on<select data-target aria-label="Choose supporting box"></select></label><button class="abutton" data-place>Place selected box</button><p class="pw-status" data-status role="status"></p></div></details></aside></div>'+
      '<details class="pw-sched"><summary>Program areas and modeling assumptions</summary><p>The August 24 studio brief assigns 25,500 ft² to interior program, including approximately 4,000 ft² of circulation. Seven movable interior boxes account for 21,500 ft². The eighth box represents 16,200 ft² of roof-covered exterior. Finish the layout to measure the circulation your arrangement produces. Event footprints are counted once. Their tall envelopes show the principal event-space requirement across each undivided zone. Other blocks start at an editable 14 ft. All boxes start at grade for rearrangement.</p><div data-schedule></div><p>Architectural space and covered exterior use the nominal values of their approximate allowances. Circulation measures the horizontal infill on each level. Each placed vertical core includes a stair, an elevator and a shared lobby. The study measures their footprint once on each served program floor.</p></details>';
    const $=s=>host.querySelector(s);
    const options=(arr)=>arr.map(b=>'<option value="'+b.id+'">'+b.name+' · '+f(b.area)+' ft²</option>').join('');
    $('[data-select]').innerHTML='<optgroup label="Programs">'+options(draft)+'</optgroup><optgroup label="Vertical circulation"><option value="core-1">Core A · stair + elevator</option><option value="core-2">Core B · stair + elevator</option></optgroup>';
    $('[data-schedule]').innerHTML='<table><thead><tr><th>Program block</th><th>Area (ft²)</th></tr></thead><tbody>'+schedule.map(r=>'<tr><td>'+r[1]+'</td><td>'+f(r[2])+'</td></tr>').join('')+'<tr><td>Circulation · approximate allowance</td><td>'+f(circulationAllowance)+'</td></tr></tbody></table>';
    let view=null,snapshot=null,changed=false,status='',alive=true,desiredTarget=null,snapEnabled=true,gridError='',gridLineGuide=null,wasFrameStudy=false,dragging=false,contact='';
    let bracingFocus=null,lastFrame=null,exporting=false,exportedFrame=null,exportMessage='';
    let movingShaft=false;
    function updateView(){
      const visibleFrame=movingShaft?null:structure;
      view?.update({boxes:arrangedBoxes(),selected,selectedCoreId,mode,snap:snapEnabled,structure:visibleFrame,structureView:visibleFrame?grid.view:'program',coreLayout,corePreview:!finished,basementView,
        roofActiveIndex:!finished&&document.activeElement?.matches?.('[data-roof-point],[data-roof-height]')?Number($('[data-roof-point]').value):null,gridLineGuide,showBracing:grid.showBracing,bracingFocus,finished});
    }
    const lineEditor=window.mountProgramGridLines?.($('[data-grid-lines]'),
      offsets=>updateGrid({lineOffsets:copyOffsets(offsets)}),
      guide=>{gridLineGuide=guide;updateView();});
    function current(){return draft.find(b=>b.id===selected);}
    function remember(old){past.push(old);if(past.length>45)past.shift();future=[];}
    function begin(source){if(!snapshot){snapshot=snapshotOfDraft();changed=false;dragging=source==='drag';}}
    function end(){if(!snapshot)return;if(changed){rebuildLayout();remember(snapshot);if(!persist())status='Changes are available for this session.';}snapshot=null;changed=false;dragging=false;movingShaft=false;sync();}
    function change(fn,contactMessage=''){
      const single=!snapshot;
      if(single)begin();
      if(fn()){finished=false;structure=null;if(Object.keys(grid.lineOffsets).length)grid={...grid,lineOffsets:{}};changed=true;status='';contact=contactMessage;gridError='';}
      if(single)end();else sync();
    }
    function pairNames(pair){
      return [pair.a,pair.b].map(id=>byId.get(id)?.[1]||id).join(' and ');
    }
    function overlappingPairs(next){
      const overlaps=collisions.overlaps(next);
      const changed=overlaps.filter(p=>{
        const old=conflicts.find(c=>(c.a===p.a&&c.b===p.b)||(c.a===p.b&&c.b===p.a));
        return !old||p.volume>old.volume;
      });
      return changed.length?changed:overlaps;
    }
    function blocked(hits,drag){
      const names=hits?.length?pairNames(hits[0]):'Program boxes';
      return drag?names+' reached contact.':names+' would overlap. Choose a different placement or dimension.';
    }
    function reject(message){contact=message;sync();return false;}

    // Build every proposed edit on a copy. Only the checked geometry enters the draft or history.
    function submitGeometry(sample,{kind='translate',turns,exact=false,slide,after}={}){
      const before=draft,goal=sample(1);
      if(!goal)return false;
      const fields=['x','y','z','length','height','rotation','parent'];
      const differs=boxes=>boxes.some((b,i)=>fields.some(k=>b[k]!==before[i][k]));
      if(!differs(goal)&&!after&&!(dragging&&kind==='rotate'&&Math.abs(turns)>1e-9))return true;
      let next=goal,hit=false,message='';
      if(dragging&&!exact){
        const move=collisions.sweep(before,sample,{kind,turns});
        if(move.blocked){
          message=blocked(move.hits,true);hit=true;
          next=move.t<=1e-10?before:sample(move.t);
          if(slide)next=slide(next,move.hits);
        }
      }
      if(!collisions.allowed(before,next))return reject(blocked(overlappingPairs(next),dragging&&!exact));
      if(!differs(next)&&!after)return hit?reject(message):true;
      change(()=>{
        draft=next;conflicts=collisions.overlaps(next);desiredTarget=null;
        if(after)after();return true;
      },message);
      return !hit;
    }
    function relocateTo(id,x,y,z,parent,exact=false){
      const b=draft.find(q=>q.id===id);
      if(!b)return false;
      const start=draft,dx=x-b.x,dy=y-b.y,dz=z-b.z;
      function along(boxesAtStart,v,t){
        const boxes=clone(boxesAtStart),item=boxes.find(q=>q.id===id);
        relocate(boxes,item,item.x+v[0]*t,item.y+v[1]*t,item.z+v[2]*t,parent);
        return boxes;
      }
      const delta=[dx,dy,dz];
      function slide(at,hits){
        const family=descendants(start,id),planes=[];
        // Remove motion into each contact plane while keeping the axes of the
        // gesture. A second sweep tests the remaining motion from that contact.
        for(let i=0;i<3;i++){
          const block=at.find(q=>q.id===id),v=[x-block.x,y-block.y,z-block.z];
          for(const {a,b,normal} of hits){
            if(!normal||family.has(a)===family.has(b))continue;
            const sign=family.has(a)?1:-1;
            const n=normal.map((n,k)=>Math.abs(delta[k])>1e-10?sign*n:0);
            const length=Math.hypot(...n);
            if(length>1e-8)planes.push(n.map(a=>a/length));
          }
          if(!planes.length)break;
          for(const n of planes){
            const into=v.reduce((total,d,k)=>total+d*n[k],0);
            if(into<0)for(let k=0;k<3;k++)v[k]-=into*n[k];
          }
          if(Math.hypot(...v)<1e-8)break;
          const from=at,path=t=>along(from,v,t),result=collisions.sweep(from,path,{kind:'translate'});
          if(result.t>1e-10)at=path(result.t);
          if(!result.blocked)break;
          hits=result.hits;
        }
        return at;
      }
      return submitGeometry(t=>along(start,delta,t),{exact,slide});
    }
    function stackPlacement(id,target,placement){
      const b=draft.find(q=>q.id===id),onto=draft.find(q=>q.id===target);
      if(!b||(target&&!onto)||(onto&&descendants(draft,id).has(target))||(onto&&roof.profiled(onto)))return null;
      return {x:Number.isFinite(placement?.x)?placement.x:(onto?onto.x:b.x),
        y:Number.isFinite(placement?.y)?placement.y:(onto?onto.y:b.y),z:onto?onto.z+onto.height:0,parent:onto?.id||null};
    }
    function circulationSummary(){
      if(!finished||!circulation)return '';
      const {area,narrow,levels}=circulation;
      const total=coreLayout?.totalArea??area, difference=total-circulationAllowance;
      const measured=area>0?f(area)+' ft² of horizontal gaps across '+levels.length+' '+(levels.length===1?'level':'levels')+'. ':'No qualifying horizontal gaps. ';
      const reserved=coreLayout?.reservedFloorArea||0;
      const ledger=modeledCores().length?f(coreLayout.horizontalArea)+' ft² clear horizontal circulation + '+f(coreLayout.floorArea)+' ft² connected cores'+(reserved?' + '+f(reserved)+' ft² reserved cores':'')+' = '+f(total)+' ft². ':'';
      const comparison=Math.abs(difference)<.005?'Matches the approximate 4,000 ft² allowance.':f(Math.abs(difference))+' ft² '+(difference>0?'above':'below')+' the approximate 4,000 ft² allowance.';
      const embedded=coreLayout?.embeddedFloorArea||0;
      const overlap=embedded>.005?' The cores occupy '+f(embedded)+' ft² within the assigned program footprints.':'';
      return measured+ledger+comparison+overlap+(narrow?' Clearances under 4 ft were left open.':'');
    }
    let shownCores,shownFinished,inspectedCore=null;
    function setInspectedCore(id){
      inspectedCore=id||null;
      $('[data-core-overview]').setAttribute('aria-pressed',String(inspectedCore==='all'));
      for(const b of host.querySelectorAll('[data-core-focus]'))b.setAttribute('aria-pressed',String(b.dataset.coreFocus===inspectedCore));
    }
    function inspectCore(id){
      if(inspectedCore===id){view?.fit();return;}
      if(basementView){basementView=false;sync();persist();}
      if(id==='all')view?.focusCores?.();
      else {selectCore(id);view?.focusCore(id);}
    }
    function syncCores(){
      $('[data-core-result]').hidden=false;
      if(shownCores===coreLayout&&shownFinished===finished)return;
      shownCores=coreLayout;shownFinished=finished;
      $('[data-core-heading]').textContent=finished?'Vertical circulation':'Core reservations · preview';
      const summary=$('[data-core-status]');
      if(!coreLayout){
        summary.textContent='Separate overlapping programs to locate the cores.';
        $('[data-core-count]').textContent='Separate the overlapping indoor programs to locate Core A and Core B.';
        $('[data-core-notices]').hidden=true;
        $('[data-core-actions]').replaceChildren();
        return;
      }
      const {cores,levels,notices,top,reservations=[]}=coreLayout;
      const available=modeledCores();
      $('[data-core-overview]').disabled=!available.length;
      for(const id of coreIds)$('[data-select] option[value="'+id+'"]').disabled=!available.some(c=>c.id===id);
      const missingLevels=[...new Set(reservations.flatMap(c=>c.unservedLevels||[]))].sort((a,b)=>a-b);
      const issue=[missingLevels.length?'access pending at Z '+missingLevels.map(z=>f(z)+' ft').join(', '):'',
        reservations.some(c=>c.stairUnresolved)?'check stair rise':''].filter(Boolean).join(' · ');
      summary.textContent=reservations.length?reservations.length+' reserved'+(issue?' · '+issue:''):
        cores.length===2?(finished?'Both have floor access':'Both located'):(cores.length+' of 2 located');
      const floorText=levels.map(z=>f(z)+' ft').join(', ');
      const coverage=cores.length?' Entrances at Z '+floorText+'. The stair reaches the schematic roof landing at Z '+f(top)+' ft.':'';
      $('[data-core-count]').textContent=cores.length+(finished?' of 2 full-height cores placed.':' of 2 core locations available in this layout.')+coverage;
      if(reservations.length)$('[data-core-count]').textContent=cores.length+' of 2 cores have floor access on every occupied floor. '+reservations.map(c=>c.name+' is reserved. '+(c.pendingReason||'Check floor access.')).join(' ');
      if(coreLayout.poseConflicts?.length)summary.textContent='The two core footprints overlap. Move a core before finishing.';
      const messages=conflicts.length?['Separate overlapping indoor programs to check the core entrances.',...notices]:notices;
      const note=$('[data-core-notices]');note.textContent=messages.join(' ');note.hidden=!messages.length;
      const buttons=available.map(core=>{
        const btn=document.createElement('button');btn.type='button';btn.dataset.coreFocus=core.id;
        btn.textContent=core.name;btn.dataset.pending=String(!!core.pending);
        btn.title='Inspect '+core.name+' · stair and elevator'+(core.pending?' · '+(core.pendingReason||'Floor access pending'):'');
        btn.setAttribute('aria-label',btn.title);
        btn.onclick=()=>inspectCore(core.id);return btn;
      });
      $('[data-core-actions]').replaceChildren(...buttons);
      setInspectedCore(inspectedCore);
    }
    function range(values){
      if(!values.length)return '—';
      const first=f(Math.min(...values)),last=f(Math.max(...values));
      return first===last?first:first+'–'+last;
    }
    function syncStudies(){
      const options=structure.bracing,focus=$('[data-bracing-bay]'),items=options?.items||[];
      if(lastFrame!==structure){
        if(!items.some(item=>item.id===bracingFocus))bracingFocus=null;
        const blank=new Option('Select a bay','');
        focus.replaceChildren(blank,...items.map((item,i)=>new Option((item.kind==='wall'?'Shear wall':'Cross braces')+' '+(i+1)+' · '+item.axis+' · base '+f(item.a[2])+' ft',item.id)));
        const cases=$('[data-cantilever-cases]');
        const seen=new Set(),samples=[];
        for(const c of structure.cantilevers||[]){
          if(!(c.backspan>0))continue;
          const key=[c.action,f(c.projection),f(c.backspan)].join('|');
          if(seen.has(key))continue;seen.add(key);
          const el=document.createElement('p');
          const action={post:'support below',review:'retain for review',cantilever:'clear below'}[c.action]||'check bearing';
          el.textContent=f(c.projection)+' ft projection / '+f(c.backspan)+' ft backspan = '+f(100*c.ratio)+'% · '+action+'.';samples.push(el);
        }
        cases.replaceChildren(...samples);
        const rows=(options?.groups||[]).map(group=>{
          const section=document.createElement('section'),name=document.createElement('strong');
          name.textContent=group.name;section.append(name);
          for(const a of group.axes){
            const p=document.createElement('p');p.textContent=a.axis+' · '+a.reason;section.append(p);
          }
          return section;
        });
        $('[data-bracing-groups]').replaceChildren(...rows);$('[data-bracing-axes]').hidden=!rows.length;
        const notes=$('[data-bracing-notices]');
        notes.replaceChildren(...(options?.notices||[]).map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
        lastFrame=structure;
      }
      const n=structure.overhangSupportCount||0;
      $('[data-cantilever-summary]').textContent=n?n+' added support'+(n===1?'':'s')+' under projecting framing.':'No additional overhang posts in this layout.';
      const ratio=$('[data-cantilever-ratio]');
      if(document.activeElement!==ratio)ratio.value=fieldValue(grid.cantileverRatio*100);
      $('[data-cantilever-keep]').checked=grid.keepLongCantilevers;
      $('[data-bracing-panel]').hidden=!options;
      $('[data-bracing-summary]').textContent=options?.summary||'';
      $('[data-bracing-mode]').value=grid.bracingMode;
      $('[data-bracing-show]').checked=grid.showBracing;
      $('[data-bracing-bay-label]').hidden=!items.length;
      focus.value=bracingFocus||'';
      const selectedItem=items.find(i=>i.id===bracingFocus),reason=$('[data-bracing-reason]');
      reason.textContent=selectedItem?selectedItem.reason+' Bay ends at ('+f(selectedItem.a[0])+', '+f(selectedItem.a[1])+') and ('+f(selectedItem.b[0])+', '+f(selectedItem.b[1])+') ft.':'';
      reason.hidden=!selectedItem;$('[data-bracing-focus]').hidden=!selectedItem;
    }
    function syncGrid(){
      $('[data-grid-stage]').hidden=!finished;
      $('[data-grid-material]').value=grid.material||'';
      const canTruss=grid.material==='steel'||grid.material==='timber';
      $('[data-horizontal-control]').hidden=!canTruss;
      $('[data-horizontal-system]').value=canTruss?grid.horizontalSystem:'beam';
      $('[data-horizontal-note]').hidden=!canTruss;
      if(canTruss){
        const target=window.ProgramTrusses.defaults(grid.material,grid.horizontalSystem);
        $('[data-horizontal-note]').textContent=(grid.horizontalSystem==='truss'?'Trusses':'Beams')+' start at '+f(target.y)+' ft along grid Y, with '+f(target.x)+' ft across grid X. You can change either spacing below.';
      }
      $('[data-grid-options]').hidden=!structure;
      const exportReady=!!structure?.members?.length;
      $('[data-rhino-export]').disabled=!exportReady||exporting;
      $('[data-rhino-status]').textContent=exporting?'Preparing your Rhino file…':
        (exportedFrame===structure&&exportMessage?exportMessage:exportReady?
        'Includes the full model in feet, with separate layers for programs, circulation, structure and proposed lateral systems.':
        'Generate a structural frame to include it in the Rhino file.');
      const frameStudy=!!structure&&grid.view!=='program';
      $('[data-program-summary]').hidden=!frameStudy;
      if(frameStudy!==wasFrameStudy){$('[data-program-properties]').open=!frameStudy;wasFrameStudy=frameStudy;}
      lineEditor?.update(structure,grid.lineOffsets);
      if(!structure)return;
      syncStudies();
      const merge=$('[data-merge-distance]'),maximum=Math.min(structure.spanX,structure.spanY)/2;
      merge.max=fieldValue(maximum);merge.placeholder='Auto '+f(structure.mergeDistance??0);
      if(document.activeElement!==merge)merge.value=grid.mergeDistance===null?'':fieldValue(grid.mergeDistance);
      $('[data-merge-summary]').textContent='Column axes within '+f(structure.mergeDistance??0)+' ft share a support where the frame can connect. Enter 0 to keep independent axes.';
      $('[data-grid-view]').value=grid.view;
      const controls=[['[data-grid-span-x]','spanX',structure.spanX],['[data-grid-span-y]','spanY',structure.spanY],['[data-grid-angle]','angle',structure.angle]];
      for(const [selector,property,fitted] of controls){
        const el=$(selector);
        if(document.activeElement!==el)el.value=grid[property]===null?'':fieldValue(grid[property]);
        el.placeholder='Auto '+fieldValue(fitted);
      }
      $('[data-grid-reset]').disabled=grid.spanX===null&&grid.spanY===null&&grid.angle===null&&grid.mergeDistance===null&&!Object.keys(grid.lineOffsets).length;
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
      const columnLines=structure.columnLineCount??structure.columnCount;
      const members=columnLines+' '+(columnLines===1?'column line':'column lines')+' · '+structure.beamCount+' '+(structure.beamCount===1?'beam':'beams');
      const truss=structure.trussCount?' · '+structure.trussCount+' trusses, spanning '+range(structure.trusses.map(t=>t.span))+' ft':'';
      readout.textContent=(spacings?spacings+' ':'')+boundary+members+truss+'.';
      const notices=$('[data-grid-notices]');
      const items=structure.notices.map(note=>{const li=document.createElement('li');li.textContent=note;return li;});
      notices.replaceChildren(...items);notices.hidden=!items.length;
    }
    function currentCore(id=selectedCoreId){return modeledCores().find(c=>c.id===id);}
    function poseOf(c){
      const center=c.center||c.footprint.reduce(([x,y],p)=>[x+p[0]/c.footprint.length,y+p[1]/c.footprint.length],[0,0]);
      const axes=c.axes,hand=c.hand??(axes.u[0]*axes.v[1]-axes.u[1]*axes.v[0]<0?-1:1);
      return {x:center[0],y:center[1],rotation:yaw(c.rotation||0),hand};
    }
    function selectCore(id){
      if(!currentCore(id))return;
      selectedCoreId=id;if(mode==='stack')mode='move';
      desiredTarget=null;contact='';status='';sync();
    }
    function setCorePose(id,values){
      const core=currentCore(id);if(!core)return false;
      const base=poseOf(core),pose=values?{...base,...values}:null;
      if(pose&&![pose.x,pose.y,pose.rotation].every(Number.isFinite))return false;
      if(pose)pose.rotation=yaw(pose.rotation);
      if(pose&&['x','y','rotation'].every(k=>Math.abs(base[k]-pose[k])<1e-8))return true;
      if(!pose&&!corePoses[id])return true;
      const next={...corePoses},preferred={};
      if(pose)next[id]=pose;else delete next[id];
      if(Object.keys(next).length)for(const c of modeledCores())if(c.id!==id&&!next[c.id])preferred[c.id]=poseOf(c);
      const indoor=withWidths().filter(b=>b.id!=='outside'),trial=solveCores(indoor,next,preferred);
      if(trial.poseConflicts?.length)return reject('The two core footprints overlap. Move the selected core clear of the other shaft.');
      const single=!snapshot;if(single)begin();
      corePoses=next;corePreferences=preferred;coreLayout=trial;selectedCoreId=id;
      changed=true;contact='';status='';movingShaft=dragging&&finished;
      if(single)end();else sync();
      return true;
    }
    let stairScheduleKey;
    function syncCoreEditor(core){
      $('[data-core-editor]').hidden=!core;$('[data-program-properties]').hidden=!!core;
      if(!core)return;
      const pose=poseOf(core);
      $('[data-core-title]').textContent=core.name+' · '+(core.manual?'Student position':'Automatic position');
      for(const el of host.querySelectorAll('[data-core-pose]')){
        if(el!==document.activeElement)el.value=fieldValue(pose[el.dataset.corePose]);
      }
      const flights=core.stair?.flights||[];
      const rises=[...new Set(flights.map(t=>f(t.riser*12)))];
      $('[data-core-height]').textContent='Base '+f(core.z)+' ft · top '+f(core.top)+' ft. '+(flights.length?flights.length+' flights · '+rises.join(' / ')+' in risers · '+f(flights[0].tread*12)+' in treads.':'Review the available height for the stair.');
      const scheduleKey=JSON.stringify([core.id,core.z,core.top,core.levels,flights.length]);
      if(stairScheduleKey!==scheduleKey){
        stairScheduleKey=scheduleKey;
        const rows=flights.map(flight=>{
          const li=document.createElement('li');
          const run=Math.hypot(flight.b[0]-flight.a[0],flight.b[1]-flight.a[1]);
          li.textContent=f(flight.a[2])+' to '+f(flight.b[2])+' ft · '+flight.risers+' risers at '+f(flight.riser*12)+' in · '+f(flight.tread*12)+' in tread · '+f(run)+' ft run.';
          return li;
        });
        $('[data-core-flights]').replaceChildren(...rows);
        const stair=core.stair,lift=core.elevator;
        $('[data-core-landing]').textContent=stair?'Clear stair width '+f(stair.clearWidth*12)+' in · landing depth '+f(stair.landingDepth*12)+' in.':'';
        $('[data-core-lift]').textContent=lift?'Lift shaft '+f(lift.shaftLength)+' × '+f(lift.shaftWidth)+' ft · clear car '+f(lift.clearWidth*12)+' × '+f(lift.clearDepth*12)+' in · clear door '+f(lift.doorWidth*12)+' in.':'';
      }
      const entries=core.entries||[],missing=core.unservedLevels||[];
      const sources={program:'program floor',circulation:'corridor',mixed:'program floor + corridor'};
      $('[data-core-access]').textContent=[entries.length?'Floor access at '+entries.map(e=>f(e.z)+' ft ('+(sources[e.source]||'landing')+')').join(', ')+'.':'',missing.length?'Connection pending at '+missing.map(z=>f(z)+' ft').join(', ')+'.':'',core.stairUnresolved?core.pendingReason:''].filter(Boolean).join(' ');
      $('[data-core-auto]').disabled=!corePoses[core.id];
    }
    function sync(){
      if(!alive)return;
      const b=current();
      const core=currentCore();
      if(!core)selectedCoreId=null;
      $('[data-select]').value=selectedCoreId||b.id;
      syncCoreEditor(core);
      $('[data-area]').textContent=f(b.area)+' ft²';
      $('.pw-swatch').style.background=b.color;
      const width=b.area/b.length;
      for(const [k,n] of Object.entries({length:b.length,width,height:b.height,x:b.x,y:b.y,z:b.z})){
        const field=$('[data-'+(['length','width','height'].includes(k)?'size':'pos')+'="'+k+'"]');
        if(document.activeElement!==field)field.value=fieldValue(n);
      }
      const roofIndex=Number($('[data-roof-point]').value);
      $('[data-roof-panel]').hidden=finished||!roof.exposed(b,draft);
      const roofHeight=$('[data-roof-height]');
      const hs=roof.heights(b),floor=b.heightLocked?b.height:.01;
      roofHeight.min=fieldValue(roof.minimumGripHeight(b,roofIndex,floor));
      const straight=$('[data-roof-straighten]');
      straight.hidden=roofIndex%2===0;
      if(!straight.hidden){
        straight.textContent='Straighten E'+((roofIndex+1)/2);
        straight.disabled=Math.abs(hs[roofIndex]-(hs[roofIndex-1]+hs[(roofIndex+1)%8])/2)<1e-7;
        straight.title='Put the midpoint on the straight line between its two existing corners.';
      }
      if(document.activeElement!==roofHeight)roofHeight.value=fieldValue(roof.heights(b)[roofIndex]);
      $('[data-roof-reset]').disabled=!roof.profiled(b);
      const below=draft.some(q=>q.z<-.000001);
      if(!below)basementView=false;
      const basementAction=$('[data-basement-place]');
      basementAction.disabled=!!core||b.id==='outside';
      basementAction.title=core?'The shaft follows the building floor elevations.':basementAction.disabled?'Roof-covered exterior is an above-grade program.':
        'Move '+b.name+' below grade with its top at 0 ft'+(finished?' and return to layout editing.':'.');
      basementAction.setAttribute('aria-label','Place '+b.name+' in basement (B)');
      $('[data-basement-view]').disabled=!below;
      $('[data-basement-view]').setAttribute('aria-pressed',String(basementView));
      const basementNotes={
        outside:'The brief locates roof-covered exterior space at grade.',
        public:'The brief locates General public at grade. A basement study changes that arrangement.',
        large:'The brief permits a below-grade event floor. B places the entire triple-height volume below grade.',
        small:'The brief places Small event at grade or on the second floor.',
        education:'The brief typically places the Educational suite on an upper floor.',
        admin:'The brief typically places the Administrative suite on an upper floor.',
        architectural:'The brief calls for the open-to-sky portion above grade.',
        support:'The brief typically places General support below grade.'
      };
      $('[data-basement-note]').textContent=basementNotes[b.id]+(b.id!=='outside'&&roof.profiled(b)&&new Set(roof.heights(b)).size>1?' This move levels the roof at grade. Undo restores the profile.':'');
      const rotationField=$('[data-rotation]'),gapField=$('[data-gap-limit]');
      if(document.activeElement!==rotationField)rotationField.value=fieldValue(b.rotation);
      if(document.activeElement!==gapField)gapField.value=fieldValue(gapLimit);
      $('[data-snap]').setAttribute('aria-pressed',String(snapEnabled));
      $('[data-finish]').textContent=finished?'Edit layout':'Finish layout';
      $('[data-finish]').disabled=conflicts.length>0||!!coreLayout?.poseConflicts?.length;
      $('[data-contact]').hidden=!contact;$('[data-contact]').textContent=contact;
      $('[data-overlap-warning]').hidden=!conflicts.length;
      if(conflicts.length)$('[data-overlap-list]').textContent='Overlapping programs include '+conflicts.map(pairNames).join(' / ')+'. Move them apart before finishing, or separate the overlapping boxes automatically.';
      const result=$('[data-circulation-result]');
      result.hidden=!finished;result.textContent=circulationSummary();syncCores();
      $('[data-size="height"]').disabled=b.heightLocked;
      $('[data-levels]').hidden=!b.heightLocked;
      host.querySelectorAll('[data-story]').forEach(el=>el.value=String(stories[Number(el.dataset.story)]));
      $('[data-equation]').textContent=f(b.length)+' ft × '+f(width)+' ft · '+f(b.area)+' ft² locked';
      $('[data-note]').textContent=byId.get(b.id)[6];
      host.querySelectorAll('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode)));
      $('[data-help]').textContent=mode==='move'?'Drag to move. L / W resize. H sets height, Z aligns elevations, R rotates in plan. Alt or Snap off bypasses face snapping. Boxes stop at contact. Drag empty space to orbit.':mode==='rotate'?'Drag a box to rotate around its center. Hold Alt for unsnapped angles. Rotation stops at contact.':'Drag one box onto another to stack. Drop on empty ground to return it to grade. Offset stacks keep their placement.';
      const excluded=descendants(draft,b.id);
      const target=$('[data-target]'),eligible=draft.filter(i=>!excluded.has(i.id));
      const targetKey=b.id+'|'+eligible.map(i=>i.id).join(',');
      if(target.dataset.key!==targetKey){target.innerHTML='<option value="">Grade · 0 ft</option>'+options(eligible);target.dataset.key=targetKey;}
      target.value=desiredTarget!==null&&eligible.some(i=>i.id===desiredTarget)?desiredTarget:(desiredTarget===''?'':b.parent||'');
      $('[data-undo]').disabled=!past.length;$('[data-redo]').disabled=!future.length;
      $('[data-status]').setAttribute('aria-live',contact?'off':'polite');
      $('[data-status]').textContent=contact||status||(b.parent?'Stacked on '+draft.find(i=>i.id===b.parent).name+'.':'');
      syncGrid();
      const frameOnly=structure&&grid.view==='frame';
      if(frameOnly)$('[data-help]').textContent='Drag to orbit the frame. Scroll to zoom. Choose Top or Front to study alignment.';
      if(basementView&&!frameOnly)$('[data-help]').textContent='Basement view · dashed outlines mark grade at Z = 0 ft. Drag to move in plan. L and W reshape the footprint at its current elevation.';
      $('[data-mode="stack"]').disabled=!!core;
      if(core)$('[data-help]').textContent='Drag '+core.name+' in plan or choose Rotate. The shaft and stair follow the floor elevations.';
      updateView();
    }
    const api={
      begin,end,onCoreFocusChange:setInspectedCore,onCoreInspectRequest:inspectCore,selectCore,
      moveCore(id,x,y){return setCorePose(id,{x,y});},
      rotateCore(id,rotation){return setCorePose(id,{rotation});},
      roof(id,index,h){
        const original=draft.find(b=>b.id===id);
        if(!original||finished||!Number.isInteger(index)||index<0||index>7||!Number.isFinite(h)||!roof.exposed(original,draft))return false;
        if(Math.abs(roof.heights(original)[index]-h)<1e-8)return true;
        const values=roof.withGripHeight(original,index,h);
        if(Math.min(...values)<(original.heightLocked?original.height:.01))
          return reject(original.heightLocked?'Keep the entire event roof above its required clear height.':'Keep the entire roof above the program floor.');
        const next=draft.map(b=>b.id===id?{...b,roofHeights:values}:b);
        if(!collisions.allowed(draft,next))return reject(blocked(overlappingPairs(next),false));
        $('[data-roof-point]').value=String(index);
        change(()=>{draft=next;conflicts=collisions.overlaps(next);return true;});return true;
      },
      select(id){if(coreIds.includes(id))return selectCore(id);if(!byId.has(id))return;selectedCoreId=null;if(inspectedCore)view?.fit();selected=id;if(current().z>=0)basementView=false;desiredTarget=null;status='';contact='';sync();},
      move(id,x,y,z){
        const b=draft.find(q=>q.id===id);
        if(!b||!Number.isFinite(x)||!Number.isFinite(y)||(z!==undefined&&!Number.isFinite(z)))return false;
        if(b.x===x&&b.y===y&&b.z===(z??b.z))return true;
        return relocateTo(id,x,y,z??b.z,null);
      },
      elevate(id,z){
        const b=draft.find(q=>q.id===id);
        if(!b||!Number.isFinite(z))return false;
        return b.z===z||relocateTo(id,b.x,b.y,z,null);
      },
      rotate(id,degrees,options){
        const b=draft.find(q=>q.id===id);
        if(!b||!Number.isFinite(degrees))return false;
        const start=draft,angle=b.rotation;
        const turns=Number.isFinite(options?.turn)?options.turn:((yaw(degrees)-angle+540)%360)-180;
        return submitGeometry(t=>{
          const boxes=clone(start);
          turnStack(boxes,boxes.find(q=>q.id===id),t===1?degrees:angle+turns*t);
          return boxes;
        },{kind:'rotate',turns});
      },
      resize(id,axis,value){
        const b=draft.find(q=>q.id===id);
        if(!b||!['length','width','height'].includes(axis)||!Number.isFinite(value)||value<.01)return false;
        if(axis==='height'&&b.heightLocked)return false;
        const start=draft,initial=axis==='width'?b.area/b.length:b[axis];
        const length=axis==='width'?b.area/value:(axis==='length'?value:b.length);
        if(!Number.isFinite(length)||length<.01||b.area/length<.01)return false;
        return submitGeometry(t=>{
          const boxes=clone(start),item=boxes.find(q=>q.id===id);
          const n=t===1?value:initial+(value-initial)*t;
          if(axis==='height')setHeight(boxes,item,n);
          else item.length=axis==='width'?item.area/n:n;
          return boxes;
        },{kind:'resize'});
      },
      canStack(id,target,placement){
        const at=stackPlacement(id,target,placement);
        if(!at)return false;
        const boxes=clone(draft);
        relocate(boxes,boxes.find(q=>q.id===id),at.x,at.y,at.z,at.parent);
        return collisions.allowed(draft,boxes);
      },
      stack(id,target,placement){
        const at=stackPlacement(id,target,placement);
        if(!at)return reject(roof.profiled(draft.find(q=>q.id===target)||{})?'Restore the supporting roof to flat before stacking a program on it.':'Choose a supporting program outside the selected stack.');
        return relocateTo(id,at.x,at.y,at.z,at.parent,true);
      }
    };
    for(const el of host.querySelectorAll('[data-roof-point],[data-roof-height]')){
      el.addEventListener('focus',updateView);
      el.addEventListener('blur',updateView);
    }
    $('[data-roof-point]').onchange=()=>sync();
    $('[data-roof-height]').onchange=e=>{
      const i=Number($('[data-roof-point]').value);
      api.roof(selected,i,e.target.valueAsNumber);e.target.value=fieldValue(roof.heights(current())[i]);
    };
    $('[data-roof-straighten]').onclick=()=>{
      const b=current(),i=Number($('[data-roof-point]').value);
      if(finished||i%2!==1||!roof.exposed(b,draft))return;
      const hs=roof.heights(b),mid=(hs[i-1]+hs[(i+1)%8])/2;
      if(Math.abs(mid-hs[i])<1e-7)return;
      hs[i]=mid;
      const next=draft.map(q=>q.id===b.id?{...b,roofHeights:hs}:q);
      if(!collisions.allowed(draft,next))return reject(blocked(overlappingPairs(next),false));
      change(()=>{draft=next;conflicts=collisions.overlaps(next);return true;});
    };
    $('[data-roof-reset]').onclick=()=>{
      const b=current();if(!roof.exposed(b,draft)||finished||!roof.profiled(b))return;
      const next=draft.map(q=>{if(q!==b)return q;const flat={...q};delete flat.roofHeights;return flat;});
      if(!collisions.allowed(draft,next))return reject(blocked(overlappingPairs(next),false));
      change(()=>{draft=next;conflicts=collisions.overlaps(next);return true;});
    };
    view=window.createMassingView($('[data-canvas]'),api);
    $('[data-select]').onchange=ev=>{
      const id=ev.target.value;
      if(inspectedCore&&!coreIds.includes(id))view.fit();
      else if(inspectedCore&&inspectedCore!=='all'&&inspectedCore!==id){inspectCore(id);return;}
      api.select(id);
    };
    $('[data-core-overview]').onclick=()=>inspectCore('all');
    $('[data-core-auto]').onclick=()=>setCorePose(selectedCoreId,null);
    for(const el of host.querySelectorAll('[data-core-pose]')){
      const key=el.dataset.corePose;
      el.onchange=()=>{
        const c=currentCore();if(!c)return;
        if(el.value.trim()&&Number.isFinite(el.valueAsNumber))setCorePose(c.id,{[key]:el.valueAsNumber});
        el.value=fieldValue(poseOf(currentCore(c.id)||c)[key]);
      };
      el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();el.blur();}};
    }
    $('[data-target]').onchange=ev=>{desiredTarget=ev.target.value;};
    $('[data-place]').onclick=()=>api.stack(selected,$('[data-target]').value||null);
    $('[data-snap]').onclick=()=>{snapEnabled=!snapEnabled;sync();};
    $('[data-repair-overlaps]').onclick=()=>{
      if(!conflicts.length)return;
      end();
      const repair=collisions.repair(clone(draft));
      if(!repair.ok||collisions.overlaps(repair.boxes).length){reject('Move the overlapping programs apart to finish this layout.');return;}
      if(submitGeometry(()=>repair.boxes,{exact:true})){
        status='Overlapping programs separated. Undo restores your previous layout.';sync();view.fit();
      }
    };
    $('[data-finish]').onclick=()=>{
      if(conflicts.length||coreLayout?.poseConflicts?.length)return;
      end();remember(snapshotOfDraft());
      finished=!finished;gridError='';contact='';rebuildLayout();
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
    $('[data-rhino-export]').onclick=async()=>{
      if(exporting||!finished||!structure?.members?.length)return;
      const frame=structure,material=grid.material;
      const state={boxes:arrangedBoxes(),structure:frame,coreLayout,finished:true};
      exporting=true;exportMessage='';syncGrid();
      try{
        const items=window.ProgramRhinoModel.collect(state);
        if(!items.length)throw new Error('No exportable objects were found.');
        const bytes=await window.ProgramRhinoWriter.encode(items,{title:'The Public Institute',material,units:'Feet'});
        if(!alive)return;
        const url=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
        const link=document.createElement('a');
        link.href=url;link.download='ID3-Public-Institute-'+material+'.3dm';
        document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
        exportMessage='Rhino file ready · '+f(items.length)+' model objects.';
      }catch(error){
        exportMessage='Download could not be prepared. '+(error?.message||'Try again.');
      }finally{
        exporting=false;exportedFrame=frame;if(alive)syncGrid();
      }
    };
    $('[data-grid-material]').onchange=ev=>{
      const material=ev.target.value;
      if(Object.hasOwn(gridMaterials,material)&&material!==grid.material)
        updateGrid({material,horizontalSystem:material==='precast'?'beam':grid.horizontalSystem,spanX:null,spanY:null,angle:null,view:'combined',lineOffsets:{}});
    };
    $('[data-horizontal-system]').onchange=e=>{
      if(!['steel','timber'].includes(grid.material))return;
      updateGrid({horizontalSystem:e.target.value==='truss'?'truss':'beam'});
    };
    $('[data-merge-distance]').onchange=e=>{
      const field=e.target,value=field.value.trim()===''?null:field.valueAsNumber;
      if(value!==null&&(!Number.isFinite(value)||value<0||value>Number(field.max))){
        gridError='Use a column merge distance from 0 to '+field.max+' ft.';field.value=grid.mergeDistance??'';sync();return;
      }
      updateGrid({mergeDistance:value});
    };
    $('[data-cantilever-ratio]').onchange=e=>{
      const pct=e.target.valueAsNumber;
      if(pct>0&&Number.isFinite(pct))updateGrid({cantileverRatio:pct/100});
      e.target.value=fieldValue(grid.cantileverRatio*100);
    };
    $('[data-cantilever-keep]').onchange=e=>updateGrid({keepLongCantilevers:e.target.checked});
    $('[data-bracing-mode]').onchange=e=>updateGrid({bracingMode:e.target.value});
    $('[data-bracing-show]').onchange=e=>updateGrid({showBracing:e.target.checked},false);
    $('[data-bracing-bay]').onchange=e=>{bracingFocus=e.target.value||null;sync();};
    $('[data-bracing-focus]').onclick=()=>{if(!grid.showBracing||grid.view==='program')updateGrid({showBracing:true,view:grid.view==='program'?'combined':grid.view},false);view.focusBracing?.(bracingFocus);};
    $('[data-grid-view]').onchange=ev=>updateGrid({view:ev.target.value},false);
    $('[data-grid-reset]').onclick=()=>updateGrid({spanX:null,spanY:null,angle:null,mergeDistance:null,lineOffsets:{}});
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
        let accepted;
        if(axis==='rotation')accepted=api.rotate(selected,value);
        else if(el.dataset.size)accepted=api.resize(selected,axis,value);
        else if(axis==='z')accepted=api.elevate(selected,value);
        else accepted=api.move(selected,axis==='x'?value:b.x,axis==='y'?value:b.y);
        if(accepted===false){
          const unchanged=current();
          el.value=fieldValue(axis==='width'?unchanged.area/unchanged.length:unchanged[axis]);
          lastEntry=el.value;
        }
      };
      el.addEventListener('focus',()=>{lastEntry=el.value;begin();});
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
      if(next.every((value,i)=>value===stories[i]))return;
      const start=draft;
      submitGeometry(()=>{
        const boxes=clone(start);
        for(const b of boxes)if(b.heightLocked)setHeight(boxes,b,eventHeight(b.id,next));
        return boxes;
      },{exact:true,after:()=>{stories=next;}});

    };
    for(const el of host.querySelectorAll('[data-mode]'))el.onclick=()=>{mode=el.dataset.mode;status='';contact='';sync();};
    function placeInBasement(){
      const b=current();
      if(selectedCoreId||b.id==='outside')return;
      end();
      const before=snapshotOfDraft(),boxes=clone(draft),item=boxes.find(q=>q.id===b.id);
      const heights=roof.heights(b),isFlat=heights.every(h=>Math.abs(h-heights[0])<1e-8);
      if(!isFlat)delete item.roofHeights;
      item.z=-(isFlat?heights[0]:item.height);
      item.parent=null;
      for(const child of boxes)if(child.parent===b.id)child.parent=null;
      if(!collisions.allowed(draft,boxes))return reject(blocked(overlappingPairs(boxes),false));
      const same=JSON.stringify(before.boxes)===JSON.stringify(boxes);
      const previousEditor=editorState();
      if(same&&basementView&&mode==='move')return;
      remember({...before,editor:previousEditor});
      const next={...before,boxes,finished:false,grid:{...grid,lineOffsets:same?grid.lineOffsets:{}},
        editor:{...previousEditor,basementView:true,mode:'move'}};
      applyLayout(next,b.name+' placed below grade. Top Z = 0 ft. Drag in plan or use L and W to reshape.');
    }
    $('[data-basement-place]').onclick=placeInBasement;
    $('[data-basement-view]').onclick=()=>{
      basementView=!basementView;
      if(basementView&&current().z>=0&&!selectedCoreId)selected=draft.find(b=>b.z<0).id;
      if(basementView)mode='move';
      status='';contact='';sync();persist();view.fit();
    };
    function basementKey(e){
      if(e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.key.toLowerCase()!=='b')return;
      if(e.target.closest?.('input,select,textarea,[contenteditable]:not([contenteditable="false"]),dialog'))return;
      if(e.target!==document.body&&e.target!==document&&!host.contains(e.target))return;
      if(!selectedCoreId&&current().id!=='outside'){e.preventDefault();placeInBasement();}
    }
    document.addEventListener('keydown',basementKey);
    $('[data-fit]').onclick=()=>view.fit();
    $('[data-view]').onchange=ev=>view.setView(ev.target.value);
    function editorState(){
      return {selected,selectedCoreId,mode,snapEnabled,basementView,view:$('[data-view]').value,roofPoint:$('[data-roof-point]').value};
    }
    function applyLayout(layout,message=''){
      draft=layout.boxes;stories=layout.stories;finished=layout.finished;
      gapLimit=layout.gapLimit;grid=gridSettings(layout.grid);corePoses=copyPoses(layout.corePoses);corePreferences=copyPoses(layout.corePreferences);
      conflicts=collisions.overlaps(draft);contact='';gridError='';desiredTarget=null;
      gridLineGuide=null;bracingFocus=null;
      if(layout.editor){
        ({selected,mode,snapEnabled}=layout.editor);selectedCoreId=layout.editor.selectedCoreId||null;basementView=!!layout.editor.basementView;
        $('[data-view]').value=layout.editor.view;
        $('[data-roof-point]').value=layout.editor.roofPoint;
      }
      rebuildLayout();status=persist()?message:'Changes are available for this session.';sync();
      if(layout.editor)view.setView(layout.editor.view);
    }
    $('[data-reset-massing]').onclick=()=>{
      end();
      const before=snapshotOfDraft();
      const initial={boxes:seed(),stories:defaultStories.slice(),finished:false,gapLimit:defaultGapLimit,grid:gridSettings(),corePoses:{},corePreferences:{}};
      // A second click on the starting layout should leave the previous design one undo away.
      if(JSON.stringify(before)!==JSON.stringify(initial))remember({...before,editor:editorState()});
      initial.editor={selected:'public',mode:'move',snapEnabled:true,basementView:false,view:'Perspective',roofPoint:'0'};
      applyLayout(initial,'Massing reset to the starting layout.');
    };
    function restore(from,to){
      if(!from.length)return;
      const restored=from.pop(),current=snapshotOfDraft();
      if(restored.editor)current.editor=editorState();
      to.push(current);applyLayout(restored);
    }
    $('[data-undo]').onclick=()=>restore(past,future);
    $('[data-redo]').onclick=()=>restore(future,past);
    sync();view.fit();
    return {destroy(){document.removeEventListener('keydown',basementKey);end();alive=false;view.destroy();}};
  }
  window.PublicInstitute={mount};
})();
