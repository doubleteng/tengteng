/* Photographs and drawings alongside the live precedent model. */
(function () {
  'use strict';

  const names = { photo: 'Photograph', drawing: 'Drawing' };
  const stages = {
    0: {
      photo: /\b(?:bearings?|connections?|joints?|columns?|truss(?:es)?|unclad|soffit|underside|erection|exposed|assembly)\b/i,
      drawing: /\b(?:detail|joint|bearing|cross.section|transverse|section|bay)\b/i
    },
    1: {
      photo: /\b(?:interior|hall|frames?|bays?|rhythm|aisle|courts?|rows?|gallery|colonnade)\b/i,
      drawing: /\b(?:grid|framing plan|floor plan|ground floor|ground.floor|structural plan|repeat|layout|roof plan)\b/i
    },
    3: {
      photo: /\b(?:exterior|completed|approach|corner|facade|façade|street|waterfront|campus|building|frontage)\b/i,
      drawing: /\b(?:longitudinal|site plan|elevation|building section|ground floor|ground.floor)\b/i
    }
  };
  // Local catalogue indices, checked against the visible portion of each model.
  const stagePlates = {
    2: {0:{photo:1621,drawing:21}, 1:{photo:17,drawing:1101}},
    3: {0:{photo:908,drawing:1801}, 1:{photo:915,drawing:26}, 3:{photo:914,drawing:1801}},
    4: {0:{photo:16,drawing:906}, 1:{photo:8,drawing:905}, 3:{photo:17,drawing:1101}},
    5: {0:{photo:962,drawing:1801}, 1:{photo:965,drawing:971}},
    6: {0:{photo:35,drawing:9}, 1:{photo:901,drawing:906}},
    7: {0:{photo:903,drawing:908}, 1:{photo:1801,drawing:907}},
    9: {0:{photo:12,drawing:4}, 1:{photo:17,drawing:5}},
    10: {0:{photo:2,drawing:17}, 1:{photo:1,drawing:7}, 3:{photo:14,drawing:23}},
    14: {0:{photo:1901,drawing:931}, 1:{photo:1187,drawing:933}, 3:{photo:1188,drawing:1903}},
    15: {0:{photo:1103,drawing:1101}},
    19: {0:{photo:5,drawing:1801}, 1:{photo:902,drawing:1802}, 3:{photo:1102,drawing:903}},
    20: {0:{photo:1601,drawing:902}, 1:{photo:903,drawing:801}, 3:{photo:903,drawing:1801}},
    21: {0:{photo:1601,drawing:1602}, 1:{photo:903,drawing:904}},
    22: {0:{photo:13,drawing:25}, 1:{photo:1601,drawing:20}},
    23: {0:{photo:19,drawing:11}, 1:{photo:24,drawing:8}},
    24: {0:{photo:15,drawing:4}, 1:{photo:902,drawing:8}},
    26: {0:{photo:902,drawing:1}, 1:{photo:7,drawing:1201}, 3:{photo:1101,drawing:901}},
    30: {0:{photo:904,drawing:1611}, 1:{photo:27,drawing:1102}},
    31: {0:{photo:1611,drawing:1202}, 1:{photo:18,drawing:1201}},
    32: {0:{photo:1611,drawing:901}, 1:{photo:10,drawing:14}},
    33: {3:{photo:1102,drawing:1851}},
    34: {3:{photo:902,drawing:1851}},
    35: {0:{photo:24,drawing:1601}, 1:{photo:1602,drawing:1601}, 3:{photo:905,drawing:1851}},
    38: {0:{photo:901,drawing:1103}, 1:{photo:906,drawing:23}},
    40: {0:{photo:1107,drawing:1201}, 1:{photo:904,drawing:5}},
    42: {0:{photo:913,drawing:1101}, 1:{photo:903,drawing:21}},
  };
  const plateCaptions = {
    2: {8:"Science wing · column beneath the floor beams", 21:"Science wing · exploded axonometric of the precast frame", 17:"Erection of the science-wing facade columns"},
    3: {908:"Precast assembly during construction", 915:"Atelier beneath the double tees", 914:"Completed building at the street corner", 26:"First-floor plan · stepped south wall and open north stair", 1801:"Two stabilizing ends · compare the wall panels in axonometric and plan"},
    4: {16:"Precast erection at Westhaven Park Station", 8:"Panel and opening rhythm on the apartment tower"},
    6: {35:"Precast columns during erection · the concrete gussets are permanent and the diagonal props are temporary", 3:"Roof axonometric · follow the long beams through the widened column heads",9:"Archive section through the gallery double tees, roof and raised rooflight"},
    9: {12:"Transverse beam meeting the inclined concrete frame", 4:"Transverse sections through decks and foundations", 17:"Changing diagonal intersections along the elevation", 5:"Elevations of the concrete lattice"},
    14: {1901:"Reinforcing cage in the forked concrete blade before casting", 1902:"Detail 5 · structural slab and concrete wall at the garage", 1903:"Lift bank beside the stair at Levels 4 and 5"},
    10: {2:"Courtyard edge · separate access slabs rest on the projecting stems",17:"Exploded kit · read the floor flange across the ribs and the ribs along the apartment span",7:"Precast floor and bearing arrangement",1:"Erection of the repeated frame"},
    19: {5:"Steel erection · follow the projecting floor beams back from the free edge", 1801:"Lower plan detail · four plaza-side column symbols are circled. The dashed line marks the gallery overhead.", 902:"Plaza elevation during erection · floor-edge steelwork below the six roof teeth", 1802:"Longitudinal section · the gallery floor projects beyond the recessed lower storey"},
    20: {11:"Gallery floor framing during erection", 1801:"Fourth to fifth floor · steel plate shear bay interval in section"},
    22: {13:"Solid-web steel beams and suspended lighting above the children’s collection", 1:"Roof trusses and beams before enclosure", 25:"Section along the library", 12:"Exposed roof framing above the library", 20:"Second-floor plan"},
    23: {19:"Glazing and steel framing at the south wall", 11:"Wall section at the skylight and canopy", 24:"South facade at dusk", 8:"South elevation"},
    24: {15:"V-shaped steel framing at the exterior stair", 4:"Perspective section through the stepped factory", 8:"South and east elevations"},
    26: {7:"Successive roof trusses above the crane aisle"},
    30: {27:"Glulam ribs and the fitted edge of the reading room"},
    31: {30:"Gravity framing at the edge of the atrium", 18:"Repeated timber diagrid along the atrium"},
    32: {10:"Roof framing during construction", 14:"Exploded axonometric of the roof assembly"},
    35: {24:"Zipper truss · underside of the steel node and the converging rods and struts"},
    38: {23:"Longitudinal section through the swimming hall"},
    40: {4:"Transverse section across the two lattice elevations", 5:"Longitudinal section along the frame"},
    42: {21:"Longitudinal section A–A′ through the main hall"},
  };

  function node(tag, className, text) {
    const out = document.createElement(tag);
    if (className) out.className = className;
    if (text) out.textContent = text;
    return out;
  }
  function button(label, text, className) {
    const out = node('button', className, text);
    out.type = 'button';
    out.setAttribute('aria-label', label);
    out.title = label;
    return out;
  }
  function category(record, curated, id) {
    if (curated) return /drawing/i.test(curated.kind) ? 'drawing' : /photograph/i.test(curated.kind) ? 'photo' : null;
    const kind = record.kind || '';
    const title = record.title || '';
    if ((id===23 && record.index===2) || (id===25 && record.index===15) || (id===36 && record.index===31)) return 'photo';
    if (id===16 && [1,44].includes(record.index)) return null;
    if (id===16 && [19,20,21,22,23,24,25,38,40].includes(record.index)) return 'drawing';
    if (id===16 && record.index===41) return 'photo';
    if (/\b(?:render(?:ing)?|visuali[sz]ation|scale model|study model|physical model|model photo|screenshot)\b/i.test(title)) return null;
    if (/drawing|published plan|section detail|survey map|architect.s sketch/i.test(kind)) return 'drawing';
    if (record.index<800 && kind==='Photograph' && !/\b(?:interior|exterior|construction photograph|building photograph)\b/i.test(title.replace(/_/g,' '))) return null;
    if (/photograph|^construction$/i.test(kind) && !/\b(?:diagram|axonometric|sketch)\b/i.test(title)) return 'photo';
    return null;
  }
  function tidy(record) {
    return window.AtlasImperial.text(record.title.replace(/\.(?:png|jpe?g|webp|gif|tiff?|pdf)$/i, '').replace(/_/g,' '));
  }
  function catalog(id) {
    const curated = new Map((window.ProjectReading?.platesFor(id) || []).map(plate => [plate.index,plate]));
    const review = window.ATLAS_REVIEWS?.[id];
    const reviewed = new Set([review?.round2,review?.round3,review?.round4].map(r => r?.compare?.plate));
    const pairedKinds = new Map();
    for (const pair of Object.values(stagePlates[id] || {})) {
      pairedKinds.set(pair.photo, 'photo');
      pairedKinds.set(pair.drawing, 'drawing');
    }
    const result = {photo:[],drawing:[]};
    for (const plate of window.ATLAS_MEDIA?.[id] || []) {
      if (!plate.image) continue;
      const teaching = curated.get(plate.index);
      const type = pairedKinds.get(plate.index) || category(plate,teaching,id);
      if (!type) continue;
      result[type].push({
        index:plate.index, image:plate.image, title:plateCaptions[id]?.[plate.index] || teaching?.title || tidy(plate),
        kind:type, curated:Boolean(teaching), reviewed:reviewed.has(plate.index) || Boolean(plate.compare),
        published:plate.index>=800,
        order:curated.has(plate.index) ? [...curated.keys()].indexOf(plate.index) : 1000 + plate.index
      });
    }
    for (const list of Object.values(result)) list.sort((a,b) => Number(b.curated)-Number(a.curated) || Number(b.published)-Number(a.published) || a.order-b.order);
    return result;
  }
  function recommendation(list,kind,stage,id) {
    const preferred = stagePlates[id]?.[stage]?.[kind];
    if (preferred !== undefined) {
      const match = list.find(plate => plate.index === preferred);
      if (match) return match;
    }
    const scale = stages[stage] || stages[0];
    const score = p => (scale[kind].test(p.title)?8:0)+(p.curated?6:0)+(p.reviewed?3:0)+(p.published?2:0);
    return list.reduce((best,p) => !best||score(p)>score(best)?p:best,null);
  }

  function mount(host,caseId) {
    const id=Number(caseId), media=catalog(id);
    const panel=node('section','me-panel');
    panel.setAttribute('aria-label','Precedent photographs and drawings');
    const shelf=node('div','me-shelf');
    panel.append(shelf);
    const views={}, memory=new Map();
    let stage=null, dialog=null;

    function select(kind,index) {
      const vm=views[kind], list=media[kind], item=list.find(plate => plate.index===index);
      if (!item) return;
      vm.active=item;
      vm.img.src=item.image;
      vm.img.alt=item.title;
      if (vm.frame) vm.frame.scrollTo(0,0);
      vm.picker.value=String(index);
      const rank=list.indexOf(item)+1;
      vm.count.textContent=rank+' / '+list.length;
      vm.open.setAttribute('aria-label','Enlarge '+names[kind].toLowerCase()+', '+item.title);
      vm.picker.title=item.title;
      vm.status.textContent=names[kind]+' '+rank+' of '+list.length+'. '+item.title;
    }
    function step(kind,delta) {
      const list=media[kind], current=list.indexOf(views[kind].active);
      if (!list.length) return;
      choose(kind,list[(current+delta+list.length)%list.length].index);
    }
    function choose(kind,index) {
      memory.set(stage+':'+kind,index);
      select(kind,index);
      if (dialog?.kind===kind) drawDialog();
    }
    function drawDialog() {
      const d=dialog, item=d.item || views[d.kind].active;
      d.img.src=item.image;
      d.img.alt=item.title;
      d.title.textContent=item.title;
      d.counter.textContent=d.item ? d.item.kind : views[d.kind].count.textContent;
      d.zoom.setAttribute('aria-pressed','false');
      d.zoom.textContent='Actual size';
      d.frame.classList.remove('me-original');
      d.frame.scrollTo(0,0);
      d.units.replaceChildren();
      if (d.kind==='drawing') window.DrawingUnits?.mount(d.units,id,item.index);
    }
    function enlarge(kind,opener,item=null) {
      if ((!item && !views[kind]?.active) || dialog) return;
      const label=(item?.kind || names[kind]).toLowerCase();
      const modal=node('dialog','me-dialog');
      modal.setAttribute('aria-label','Enlarged '+label);
      const bar=node('header','me-dialog-bar'), title=node('h2');
      const close=button('Close enlarged '+label,'Close');
      bar.append(title,close);
      const frame=node('div','me-frame'), img=node('img');
      frame.tabIndex=0;
      frame.setAttribute('aria-label','Enlarged image');
      frame.append(img);
      const tools=node('div','me-dialog-tools');
      const prev=button('Previous '+label,'←'), next=button('Next '+label,'→');
      const counter=node('span','me-count'),zoom=button('Toggle actual image size','Actual size');
      prev.disabled=next.disabled=Boolean(item) || media[kind].length<2;
      if (item) tools.append(counter,zoom);
      else tools.append(prev,counter,next,zoom);
      const units=node('div','me-units');
      modal.append(bar,frame,tools,units);
      document.body.append(modal);
      dialog={modal,kind,img,title,zoom,frame,counter,units,item};
      drawDialog();
      prev.onclick=()=>step(kind,-1);
      next.onclick=()=>step(kind,1);
      function dismiss() {
        if (dialog?.modal!==modal) return;
        dialog=null;
        if (modal.open) modal.close();
        modal.remove();
        if (opener?.isConnected) opener.focus({preventScroll:true});
      }
      close.onclick=dismiss;
      zoom.onclick=()=>{
        const on=frame.classList.toggle('me-original');
        zoom.setAttribute('aria-pressed',String(on));
        zoom.textContent=on?'Fit image':'Actual size';
      };
      modal.addEventListener('click',ev=>{if(ev.target===modal)dismiss();});
      modal.addEventListener('cancel',ev=>{ev.preventDefault();dismiss();});
      modal.addEventListener('close',dismiss,{once:true});
      modal.showModal();
      close.focus({preventScroll:true});
    }
    for (const kind of Object.keys(names)) {
      const label=names[kind], list=media[kind];
      const card=node('section','me-card me-'+kind), head=node('header','me-head'), title=node('h3',null,label);
      const count=node('span','me-count');
      head.append(title,count);card.append(head);shelf.append(card);
      views[kind]={card,count};
      if (!list.length) {
        card.append(node('p','me-empty','No '+label.toLowerCase()+' is available for this project.'));
        continue;
      }
      const focus=button('Focus '+label.toLowerCase()+' beside the model','Focus','me-focus-toggle');
      focus.setAttribute('aria-pressed','false');head.insertBefore(focus,count);
      const frame=node('div','me-inline-frame'), open=button('Enlarge '+label.toLowerCase(),null,'me-open'), img=node('img');
      img.decoding='async';img.draggable=false;
      const icon=node('span','me-expand','↗');icon.setAttribute('aria-hidden','true');
      const natural=node('button','me-window','↗');natural.type='button';
      natural.setAttribute('aria-label','View '+label.toLowerCase()+' in a separate enlarged view');
      natural.onclick=()=>enlarge(kind,natural);
      let dragging=null, suppressClick=false;
      function toggle(on) {
        card.classList.toggle('me-focused',on);
        focus.textContent=on?'Fit':'Focus';
        focus.setAttribute('aria-label',(on?'Fit ':'Focus ')+label.toLowerCase()+' beside the model');
        focus.title=focus.getAttribute('aria-label');
        focus.setAttribute('aria-pressed',String(on));
        frame.tabIndex=on?0:-1;
        open.tabIndex=on?-1:0;
        frame.scrollTo(0,0);
      }
      focus.onclick=()=>{
        const on=!card.classList.contains('me-focused');
        if(on) for(const other of Object.values(views)) if(other.card!==card) other.toggle?.(false);
        toggle(on);
      };
      frame.addEventListener('pointerdown',event=>{
        if (!card.classList.contains('me-focused') || event.pointerType==='touch' || event.button!==0) return;
        dragging={x:event.clientX,y:event.clientY,left:frame.scrollLeft,top:frame.scrollTop};
        suppressClick=false;
      });
      frame.addEventListener('pointermove',event=>{
        if (!dragging) return;
        if (!event.buttons) {dragging=null;return;}
        const dx=event.clientX-dragging.x,dy=event.clientY-dragging.y;
        if (Math.abs(dx)+Math.abs(dy)<4 && !suppressClick) return;
        suppressClick=true;
        frame.setPointerCapture(event.pointerId);
        frame.scrollLeft=dragging.left-dx;frame.scrollTop=dragging.top-dy;
      });
      frame.addEventListener('pointerup',()=>{dragging=null;});
      frame.addEventListener('pointercancel',()=>{dragging=null;});
      frame.setAttribute('aria-label',label+' detail. Scroll or drag to pan.');
      open.append(img,icon);open.onclick=()=>{
        if (!suppressClick && !card.classList.contains('me-focused')) enlarge(kind,open);
        suppressClick=false;
      };
      frame.append(open);
      const wrap=node('div','me-inline-wrap');
      const panHelp=node('span','me-pan-help','Drag or scroll to pan');
      wrap.append(frame,natural,panHelp);card.append(wrap);
      const controls=node('div','me-controls'), picker=node('select','me-picker');
      picker.setAttribute('aria-label','Choose '+label.toLowerCase());
      for(const p of list)picker.add(new Option(p.title,String(p.index)));
      picker.onchange=()=>choose(kind,Number(picker.value));
      const prev=button('Previous '+label.toLowerCase(),'←'), next=button('Next '+label.toLowerCase(),'→');
      prev.disabled=next.disabled=list.length<2;
      prev.onclick=()=>step(kind,-1);next.onclick=()=>step(kind,1);
      controls.append(prev,picker,next);
      const status=node('span','me-sr');status.setAttribute('role','status');
      card.append(controls,status);
      Object.assign(views[kind],{img,open,picker,status,frame,toggle});
    }
    function setStage(source) {
      const next=Number(source);
      if (stage===next) return;
      stage=next;
      for(const [kind,list] of Object.entries(media)) {
        const saved=memory.get(stage+':'+kind);
        const index=saved ?? recommendation(list,kind,stage,id)?.index;
        if (index!==undefined) select(kind,index);
      }
      if (dialog) drawDialog();
    }
    setStage(0);
    host.replaceChildren(panel);
    return {setStage,openDrawing(index){
      const opener=document.activeElement;
      if (Number.isInteger(index)) {
        const kind=Object.keys(media).find(key=>media[key].some(plate=>plate.index===index));
        if (kind) {
          choose(kind,index);
          enlarge(kind,opener);
          return;
        }
        const item=window.ATLAS_MEDIA?.[id]?.find(plate=>plate.index===index && plate.image);
        if (item) {
          enlarge(null,opener,item);
          return;
        }
      }
      enlarge(views.drawing.active?'drawing':'photo',opener);
    },destroy(){
      if (dialog) {const modal=dialog.modal;dialog=null;modal.close();modal.remove();}
      panel.remove();
    }};
  }
  window.ModelEvidence=Object.freeze({mount});
})();
