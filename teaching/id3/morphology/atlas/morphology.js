(function(){
  'use strict';
  const groups=[
    {name:'Precast concrete',featured:1},
    {name:'Steel',featured:26},
    {name:'Mass timber',featured:33}
  ];
  const e=value=>String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const route=window.AtlasPages.link;
  const lastPick=new Map(groups.map(g=>[g.name,g.featured]));
  let activeId=26;
  function cover(id){const a=window.ATLAS_ASSETS[id],m=window.ATLAS_MEDIA[id];return (m.find(i=>i.index===a.cover)||m.find(i=>i.image))?.image||'';}
  function mount(host){
    const cases=window.ATLAS;
    const groupHTML=groups.map(({name})=>{
      const list=Object.keys(cases).map(Number).filter(n=>cases[n].material===name),id=lastPick.get(name);
      return '<article class="ml-group" data-material="'+e(name)+'"><button class="ml-groupButton" type="button" aria-label="Show '+e(name)+' model"><img src="'+e(cover(id))+'" alt=""><span><strong>'+e(name)+'</strong><small>'+list.length+' precedents</small></span></button><label><span class="ml-sr">Choose a '+e(name)+' precedent</span><select>'+list.map(n=>'<option value="'+n+'" '+(n===id?'selected':'')+'>'+e(cases[n].name)+'</option>').join('')+'</select></label></article>';
    }).join('');
    host.innerHTML='<header class="ml-header"><div><p class="pw-kicker">Morphology · Integrated Design III</p><h1>Structure</h1></div><div class="ml-intro"><p>Trace a load from the roof or floor to its supports. Use the lectures to identify primary, secondary and tertiary elements, then follow the same load path in a project’s drawings and 3D model.</p><a class="abutton" href="#structure-lectures">Structure lectures</a> <a class="abutton" href="course-files/morphology.pdf" target="_blank" rel="noopener">Morphology brief</a></div></header><div class="ml-directory-title"><h2>Precedent work</h2><a href="#atlas">Browse all 42 projects</a></div><div class="ml-groups" aria-label="Precedent work by material">'+groupHTML+'</div>'+
      '<section class="ml-case" aria-label="Interactive precedent model"><div class="ml-casehead"><div><small data-case-meta></small><h2 data-case-name></h2></div><a data-open-case class="abutton">Full project</a></div><div class="ml-view-controls">'+
      '<div class="ml-stages" role="group" aria-label="Precedent model stage">'+window.AtlasGeometry.structuralStages.map(s=>'<button type="button" data-ml-stage="'+s.source+'">'+e(s.label)+'</button>').join('')+'</div><div class="ml-bay-bar"><button class="abutton" type="button" data-bay-mode aria-controls="morphology-study-guide" aria-expanded="true">Exit load path</button></div></div>'+
      '<div class="loadpath-nav-slot" id="morphology-path-nav" data-load-nav></div><div data-diagram-legend></div><div data-transparency-controls></div><div class="ml-study-pair"><div class="ml-model"><div class="acanvas" data-case-canvas></div><div class="ml-modelbar"><span>Drag to orbit · Shift-drag to pan · Scroll to zoom</span><div><button data-nav="orbit-left" aria-label="Orbit precedent left">↶</button><button data-nav="orbit-right" aria-label="Orbit precedent right">↷</button><button data-nav="zoom-out" aria-label="Zoom precedent out">−</button><button data-nav="zoom-in" aria-label="Zoom precedent in">+</button><button data-fit-case>Fit</button></div></div></div><section class="ml-evidence" data-model-evidence aria-label="Project photographs and drawings"></section><aside class="ainfo" id="morphology-study-guide" data-load-bay></aside></div>'+
      '<p class="ml-selection" data-part aria-live="polite"></p>'+
      '<p class="ml-model-scope" data-model-scope></p><div class="ml-links"><a href="#model-review">Model review</a></div></section>';
    const $=sel=>host.querySelector(sel);
    const cards=[...host.querySelectorAll('[data-material]')];
    let viewer=null,reader=null,evidence=null,stage=0,mode='gravity',lastGravityRank=null;
    const guide=$('[data-load-bay]'),nav=$('[data-load-nav]');
    const lateralMember=part=>part.lateral;
    function showLateral(rank=reader?.rank??lastGravityRank){
      setStudy(stage,'lateral',rank);
      nav.querySelector('[data-hierarchy="L"]').focus({preventScroll:true});
    }
    function openGravity(rank){
      setStudy(stage,'gravity',rank);
      (nav.querySelector('[aria-current="step"]')||nav.querySelector('[data-next]'))?.focus({preventScroll:true});
    }
    function showStudyControls(project){
      const path=project.hierarchy.path;
      const lateral=mode==='lateral';
      const scope=viewer.rankContext;
      const strip=window.AtlasLoadPath.rankStrip(path,lateral?'L':null,{availableRanks:scope.availableRanks});
      let header='';
      if(lateral){
        const record=window.ATLAS_LATERAL[activeId];
        const scopeName=window.AtlasGeometry.structuralStages.find(s=>s.source===stage).label;
        const visible=scope.groupsByRank.get('L').length;
        const elsewhere=stage!==3&&(!visible&&viewer.geo.parts.some(lateralMember)||!scope.walls.length&&viewer.geo.parts.some(p=>p.shearWall));
        let status;
        if(visible)status=visible+' lateral '+(visible===1?'member is':'members are')+' highlighted in this view.';
        else if(elsewhere)status='The documented lateral members lie outside this crop.';
        else if(!record || /unconfirmed|unverified/i.test(record.system))status='The available project documents do not establish the lateral system.';
        else status='The documents identify a lateral system. Its members have not been located in this model.';
        header='<div class="lp-position" aria-live="polite"><span data-counter>Lateral stability · '+e(scopeName)+'</span><strong data-current>'+e(record?.system||'Lateral system unconfirmed')+'</strong><small data-transfer>'+e(status)+'</small></div>'+
          '<div class="lp-nav-buttons"><button type="button" class="lp-button" data-previous>← Previous</button><button type="button" class="lp-button lp-main" data-next>Restart gravity ↺</button></div>';
        guide.innerHTML='<div class="lp-reader">'+(record?.reading?'<p>'+e(record.reading)+'</p>':'')+
          window.AtlasLoadPath.wallReading(scope)+'<div class="lp-actions">'+(elsewhere?'<button type="button" class="lp-button" data-see-building>Show in Morphology</button>':'')+
          '<button type="button" class="lp-button lp-link" data-evidence>Inspect project evidence</button></div></div>';
        guide.querySelector('[data-evidence]').onclick=()=>evidence.openDrawing(record?.evidenceIndex);
        const whole=guide.querySelector('[data-see-building]');
        if(whole)whole.onclick=()=>setStudy(3,'lateral');
      }
      nav.innerHTML='<div class="lp-nav">'+header+'<div class="lp-hierarchy-slot">'+strip+'</div></div>';
      nav.querySelectorAll('[data-hierarchy]').forEach(button=>button.onclick=()=>{
        const rank=button.dataset.hierarchy;
        if(rank==='L'){if(!lateral)showLateral();return;}
        openGravity(rank);
      });
      if(lateral){
        nav.querySelector('[data-previous]').onclick=()=>openGravity(lastGravityRank??'PV');
        nav.querySelector('[data-next]').onclick=()=>openGravity(null);
      }
    }
    function setStudy(nextStage,nextMode=mode,rank=reader?.rank??lastGravityRank){
      reader?.destroy();reader=null;
      stage=nextStage;mode=nextMode;lastGravityRank=rank;
      const project=cases[activeId],gravity=mode==='gravity',lateral=mode==='lateral';
      evidence.setStage(stage);
      guide.hidden=mode==='free';
      if(guide.hidden)guide.replaceChildren();
      const toggle=$('[data-bay-mode]');
      toggle.textContent=gravity?'Exit load path':lateral?'Exit lateral study':'Trace gravity loads';
      toggle.setAttribute('aria-expanded',String(!guide.hidden));
      viewer.update({seq:stage,plates:true,pathState:null,lateralState:lateral?{matches:lateralMember}:null,clear:true});
      if(gravity){
        reader=window.AtlasLoadPath.start(viewer,guide,project,()=>evidence.openDrawing(),nav,{onLateral:(_position,fromRank)=>showLateral(fromRank)});
        if(rank)reader.goToRank(rank);
      }else showStudyControls(project);
      $('[data-diagram-legend]').innerHTML=window.AtlasDiagramUI.legend(gravity);
      $('[data-part]').textContent='';
      host.querySelectorAll('[data-ml-stage]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.mlStage)===stage)));
    }
    function selectMember(part){
      if(reader){reader.select(part);return;}
      if(part&&mode==='free'){
        const rank=viewer.rankContext.rankByPart.get(viewer.geo.parts[part.id]);
        if(rank==='L')showLateral();
        else if(rank){
          setStudy(stage,'gravity',rank);
          reader.select(part);
          return;
        }
      }
      const role=window.AtlasLoadPath.partReading(part,viewer.rankContext);
      $('[data-part]').textContent=part?[window.AtlasImperial.text(part.name),role].filter(Boolean).join(' · '):'';
    }
    function show(id){
      activeId=id;const p=cases[id];lastPick.set(p.material,id);
      evidence?.destroy();evidence=window.ModelEvidence.mount($('[data-model-evidence]'),id);
      for(const card of cards){const group=card.dataset.material;
        const on=group===p.material;card.classList.toggle('is-active',on);card.querySelector('button').setAttribute('aria-pressed',String(on));
        card.querySelector('select').value=String(lastPick.get(group));if(on)card.querySelector('img').src=cover(id);
      }
      const review=window.ATLAS_REVIEWS[id];
      const current=review.round4||review.round3||review.round2||review;
      $('[data-model-scope]').textContent='Model scope · '+current.limits;
      $('[data-case-name]').textContent=p.name;$('[data-case-meta]').textContent=(window.ATLAS_REVIEWS[id].system || p.material)+' · '+p.location;$('[data-open-case]').href=route(id);
      reader?.destroy();reader=null;viewer?.destroy();viewer=window.createAtlasView($('[data-case-canvas]'),p,(type,part)=>{if(type==='part')selectMember(part);});
      window.AtlasDiagramUI.mountTransparency($('[data-transparency-controls]'),viewer);
      setStudy(0,'gravity',null);
    }
    cards.forEach(card=>{
      card.querySelector('button').onclick=()=>show(lastPick.get(card.dataset.material));
      card.querySelector('select').onchange=ev=>show(Number(ev.target.value));
    });
    host.querySelectorAll('[data-ml-stage]').forEach(b=>b.onclick=()=>{
      const next=Number(b.dataset.mlStage);if(next!==stage)setStudy(next);
    });
    host.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>viewer.navigate(b.dataset.nav));
    $('[data-bay-mode]').onclick=()=>setStudy(stage,mode==='free'?'gravity':'free');
    $('[data-fit-case]').onclick=()=>viewer.fit();
    show(activeId);
    document.title='Structure | Morphology · Integrated Design III';
    return {destroy(){reader?.destroy();evidence?.destroy();viewer?.destroy();}};
  }
  function program(host){
    host.innerHTML='<header class="program-heading"><p class="pw-kicker">Morphology · Integrated Design III</p><h1>Program Organization</h1></header><section class="pw" id="programBoxes" aria-label="The Public Institute program workspace"></section>';
    document.title='Program Organization | Morphology · Integrated Design III';
    return window.PublicInstitute.mount(host.querySelector('#programBoxes'));
  }
  window.MorphologyLanding={mount,program};
})();
