import {middle,mergeBoxes} from './study-selection.js';

// A single source member may be cut into several watertight solids by the
// floors, openings or an adjoining frame. Reunite those solids before using
// the fabrication sequence or the dimensions of the glazing grid.
const indices=new WeakMap();
const extent=(b,i)=>b.hi[i]-b.lo[i];
const pointGap=(b,v)=>Math.hypot(...v.map((x,i)=>Math.max(0,b.lo[i]-x,x-b.hi[i])));
const gap=(a,b)=>Math.hypot(...a.lo.map((v,i)=>Math.max(0,v-b.hi[i],b.lo[i]-a.hi[i])));
const area=p=>Math.hypot(extent(p.bb,0),extent(p.bb,2))*extent(p.bb,1);
const number=p=>+p.uid.split('/').at(-1);
const pattern=/^(.*) · (glass|mullion|transom)$/;
const faces=/^(?:Sill panel|Head panel|Limestone|Expanded metal|Polished concrete panel|Court screen|Rear wall|Metal panel|Gym wall|Copper band|Travertine|Gable wall|Street cladding|Precast concrete|Terracotta|Glazed spine|Enamel infill|Glass infill|Copper rainscreen|Spruce boarding|Spruce screen|Window head board|Concrete panel|Insulated metal|Stainless steel|Solar panel|Metal return|Cooling screen|Mesh on escape stair|Steel canopy plate|Rooflight|Roof light|Canopy fascia|Plinth|Service doors|Entrance glass|High roof end|Rear steel return|Archive end|Theatre limestone|Atrium glazing|North light|Roof light cap)$/;
const infill=/^(Vision glass|Opaque insert|Fritted glass)$/;
const boxOf=parts=>mergeBoxes(parts.map(p=>p.bb));
const glassName=name=>name.endsWith(' · glass');
const unique=arr=>[...new Set(arr)];
function collect(model){
  const source=new Map(),groups=new Map(),pending=[],names=new Set();
  for(const p of model.parts){
    if(p.scope!=='enclosure')continue;
    if(!source.has(p.uid))source.set(p.uid,{name:p.name,uid:p.uid,parts:[]});
    source.get(p.uid).parts.push(p);names.add(p.name);
  }
  const members=[...source.values()];
  for(const a of members){a.bb=boxOf(a.parts);a.c=middle(a.bb);}
  function add(id,label,a,anchor=true){
    if(!groups.has(id))groups.set(id,{label,body:[],trim:[],faces:[],tags:new Set()});
    const g=groups.get(id);
    g.body.push(...a.parts);
    if(anchor)g.faces.push(...a.parts);
    g.tags.add(a.name);
    return g;
  }
  const crac=names.has('Metal faced cassette');
  let station=0,story=0,start=-1,grc=null,fin=null,bay=0,track=null;
  for(const [i,a] of members.entries()){
    const n=a.name,j=number(a),prev=members[i-1],next=members[i+1];
    // A panel with a fabrication id already has an explicit parts list.
    // Keep its folded returns and edge fixings with their parent sheet.
    const product=a.parts[0];
    // Each of the four lantern faces has eight lites per glazing plane.
    if(model.project.yale&&n==='Roof light cap'){add(a.uid,'Skylight dome',a);continue;}
    if(model.project.yale&&product.unit?.startsWith("ax/")){
      if(!product.unit.includes('/Mount '))add(product.unit,product.unit.endsWith(' window')?'Gallery window':'Stainless steel panel',a,n==='Pewter finish outside face'||n==='Glass lite');
      continue;
    }
    if(model.project.vanBuren&&product.unit?.startsWith("ax/")){
      if(n.startsWith("Anodised"))add(product.unit,"Aluminium plate",a);
      if(n==="Flush patterned glazing")add(product.unit,"Patterned glazing strip",a);
      continue;
    }
    if(model.project.tortosa&&product.unit?.startsWith('ax/')){
      if(n==='Fluted GRC front shell'||n==='Splayed GRC window reveal')add(product.unit,n==='Fluted GRC front shell'?'Fluted concrete panel':'Angled concrete surround',a);
      if(/^(FE.01|Window transom or sill|Exterior laminated lite|Interior laminated lite|3 mm aluminium opening trim|Recessed concrete sill band|Window head behind GRC|Flat window)/.test(n))
        add('opening/'+product.unit,'Recessed window',a,n.includes('lite'));
      continue;
    }
    if(model.project.barnes&&product.unit?.startsWith('ax/')){
      if(product.unit.includes('/super-panel-')&&/^(Ramon Gray|Stainless|Panel cross tube|Steel hanging|Hanging connector)/.test(n))
        add(product.unit,'Prefabricated limestone super-panel',a,n==='Ramon Gray stone');
      if(n==='Pavilion glazing')add(product.unit,'Timber-framed opening',a);
      continue;
    }
    if(model.project.taubman&&(n==='Glass fibre shroud'||n==='Moulded joint flange')){
      add('orb/'+(n==='Glass fibre shroud'?j:Math.floor(j/2)),'Moulded stair enclosure',a,n==='Glass fibre shroud');
      continue;
    }
    if(model.project.taubman&&product.unit?.startsWith('ax/')){
      const u=product.unit;
      const family=u.includes('/IMP ')?'Horizontal insulated metal panel':u.includes('/ETFE ')?'Tensioned ETFE screen panel':u.includes('/Clerestory ')?'Clerestory light':null;
      if(family&&product.layer!=='fixing')add(u,family,a,product.layer==='finish'||n==='Clerestory glass lite');
      continue;
    }
    if(model.project.mountain&&(n==='Daylight monitor · glass'||n==='Monitor outer lite')){
      const bay=n==='Monitor outer lite'?Math.floor(j/16)*8+j%8:j;
      add('lantern/'+bay,'Triple-glazed lantern panel',a);
      continue;
    }
    if(model.project.mountain&&product.unit?.startsWith('ax/')){
      if(product.layer==='panel')add(product.unit,n==='Folded copper plank'?'Folded copper panel':'Glazed bay',a,n==='Folded copper plank'||n==='Facade glazing');
      continue;
    }
    if(model.project.osu&&product.unit?.startsWith('side/')){
      if(['panel','finish'].includes(product.layer)){
        const blade=product.unit.includes('optical fin');
        add(product.unit,blade?'Laminated dichroic glass fin':'Notched precast enclosure unit',a,product.layer==='panel');
      }
      continue;
    }
    if(model.project.pavillon&&product.unit){
      const glass=product.unit.includes('/glass-');
      if((glass||product.unit.includes('/enamel-'))&&n!=='Carrier-to-frame screw at edge')
        add(product.unit,glass?'Insulating-glass infill':'Opaque enamelled cassette',a,n==='Glass lite'||n==='Enamelled pan');
      continue;
    }
    if(model.project.napf&&product.unit){
      if(/^[ENS]-/.test(product.unit))add(product.unit,'Moulded repository precast unit',a,product.layer==='panel');
      continue;
    }
    if(model.project.jumex&&product.unit?.includes('/stone-course-')){
      add(product.unit,'Travertine plate',a,product.layer==='panel');continue;
    }
    if(model.project.hsib&&product.unit?.startsWith('Bay ')){
      add(product.unit.split(/ · (?:length|ceramic fittings) /)[0],'Five-foot curtain-wall module',a,product.layer==='panel'||product.layer==='finish');continue;
    }
    if(model.project.evergreen&&n==='Wood sun fin'){add(a.uid,'Douglas fir fin',a);continue;}
    if(product.unit?.startsWith('od/')){
      add(product.unit,product.assembly,a,product.layer==='panel'||product.layer==='finish');continue;
    }
    if(product.unit?.startsWith('ax/')){
      // Trim and through-wall components share the fabrication address.
      // Keep their support path distinct from the detachable screen.
      const g=add(product.unit,product.assembly,a,['panel','finish'].includes(product.layer));
      if(['support','backing','fixing'].includes(product.layer)&&/steel wall panel|folded steel|steel sunshade|screen at|warehouse cornice/i.test(product.assembly)){
        g.body.splice(-a.parts.length);
        g.trim.push(...a.parts);
      }
      continue;
    }
    // The Calgary ornament crosses panel boundaries. A cassette stops at
    // the next mullion and the next storey rail, never at a polygon seam.
    if(n==='Sill rail'){station++;pending.push(a);continue;}
    if(infill.test(n)){
      const band=[12,16.6,21.2].filter(y=>a.c[1]>y).length;
      add('curtain/'+station+'/'+band,'Curtain wall panel',a);continue;
    }
    // Factory wall elements include their pre-fitted windows.
    if(n==='Pine wall element'||n==='Metal faced cassette'){
      if(start<0){start=0;story++;}
      const width=crac?3:4;
      station='element/'+story+'/'+Math.floor(start++/width);
    }
    if(start>=0){
      const end=n==='End panel'||n==='Wall end';
      if(end||/^(Pine wall element|Metal faced cassette|Sill panel|Head panel|Yellow visor|(?:Inset window|Window) · )/.test(n)){
        add(station,'Wall panel with windows',a,!/mullion|transom|visor/.test(n));if(end)start=-1;continue;
      }
      start=-1;
    }
    if(/^(?:Head panel|Sill panel)$/.test(n)){
      const first=members[i+1+(next?.name==='Head panel'?1:0)];
      if(first?.name.includes(' · ')){pending.push(a);continue;}
    }
    if(n==='Folding leaf'){add('shutter/'+Math.floor(j/2),'Pair of folding shutters',a);continue;}
    if(n==='Copper panel'||n==='Copper fold'){
      add('copper/'+(n==='Copper fold'?Math.floor(j/2):j),'Folded copper panel',a,n==='Copper panel');continue;
    }
    if(n==='Copper facing'||n==='Folded copper return'){
      add('plank/'+(n==='Copper facing'?j:Math.floor(j/2)),'Folded copper panel',a,n==='Copper facing');continue;
    }
    if(n==='Precast backup'||n==='Dark cladding'){add('plate/'+j,'Cladding and precast backing',a,n==='Dark cladding');continue;}
    if(n==='Monolithic precast unit with cast relief'){
      track=a.uid;add(track,'Precast wall panel',a);continue;
    }
    if(track&&/^(Panel support at floor|Anodised trim at inside return)$/.test(n)){add(track,'Precast wall panel',a,false);continue;}
    if(n==='Precast support rail'||n==='Concrete cladding'){
      add('precast/'+j,'Precast panel',a,n==='Concrete cladding');continue;
    }
    if(n==='Glass fin channel'||n==='Dichroic glass blade'||n==='Fin bracket'){
      if(n==='Glass fin channel'||n==='Fin bracket'&&prev?.name!=='Fin bracket')fin=n==='Glass fin channel'?j:Math.floor(j/2);
      add('fin/'+fin,'Glass fin and channel',a,n==='Dichroic glass blade');continue;
    }
    if(n==='ETFE screen'||n==='Screen rail'||n==='Screen bracket'){
      add('foil/'+(n==='Screen bracket'?Math.floor(j/2):j),'Stretched foil panel',a,n==='ETFE screen');continue;
    }
    if(n==='Spandrel panel'||n==='Screen window sill'||n==='GRC screen back'||n==='GRC screen fin'||n==='Screen support rail'){
      if(n==='Spandrel panel')grc=a.uid;
      if(grc)add(grc,'Concrete screen panel',a,n!=='Screen support rail');continue;
    }
    if(n==='Fluted GRC front shell')grc='shell/'+j;
    if(n==='Fluted GRC front shell'||/^GRC (jamb|end) return|^Rear attachment tab|^Stainless-steel support from panel|^Waterproof mortar|^Continuous exterior thermal/.test(n)){
      if(grc)add(grc,'Fluted concrete panel',a,n==='Fluted GRC front shell');continue;
    }
    if(n==='Splayed GRC window reveal'||n==='Stainless-steel support behind splayed GRC unit'){
      if(n==='Splayed GRC window reveal')station='reveal/'+j;
      add(station,'Angled concrete surround',a,n==='Splayed GRC window reveal');continue;
    }
    if(/^(FE.01|Window transom or sill|Exterior laminated lite|Interior laminated lite|3 mm aluminium opening trim|Recessed concrete sill band|Window head behind GRC)/.test(n)){
      add('opening/'+grc,'Recessed window',a,n.includes('lite'));continue;
    }
    if(/^(Natural Brite aluminium|Black-finished aluminium)$/.test(n)){
      add(a.uid,'Aluminium wall panel',a);continue;
    }
    if(glassName(n)){add(a.uid,n.slice(0,-8)+' panel',a);continue;}
    if(n==='Roof light'||n==='Roof light cap'){add('rooflight/'+(n==='Roof light'?Math.floor(j/4):j),'Roof light',a,n==='Roof light');continue;}
    if(faces.test(n)){add(a.uid,n,a);continue;}
    pending.push(a);
  }
  const panels=[],byName=new Map(),owners=new Map();
  function bind(p,g){
    if(!owners.has(p.id))owners.set(p.id,[]);
    owners.get(p.id).push(g);
  }
  for(const g of groups.values()){
    if(!g.faces.length){pending.push(...unique(g.body.map(p=>source.get(p.uid))));continue;}
    g.seed=g.faces.reduce((a,b)=>area(a)>=area(b)?a:b);
    g.bb=boxOf(g.faces);g.c=middle(g.bb);panels.push(g);
    for(const p of g.body)bind(p,g);
    for(const p of g.trim)bind(p,g);
    for(const name of g.tags){
      if(!byName.has(name))byName.set(name,[]);
      byName.get(name).push(g);
    }
  }
  // A transom can run past several panes. Register ALL adjoining panels.
  // Resolve the actual interval with the ray intersection, not the centroid
  // of the full-length metal extrusion.
  const links=[
    [/^(Sill panel|Head panel)$/, [...names].filter(glassName),.16],
    [/^Curtain wall (mullion|transom)$|^Sill rail$|^Coping$/,['Vision glass','Fritted glass','Opaque insert'],.19],
    [/^(?:Wall backing|Panel rail|Rail web|Outer rock-wool insulation course|Inner rock-wool insulation course)$/,['Natural Brite aluminium','Black-finished aluminium'],.24],
    [/^(?:CMU backing|Continuous moisture-control layer|Continuous rigid insulation|Steel hanging strut behind stone assembly|Hanging connector to back of limestone|Stone support bracket)$/,['Limestone'],.45],
    [/^(?:Hooked rear clasp|Wall holder blade|Hanger rail|Vertical aluminium carrier|Interior plasterboard lining|Plywood substrate to gallery lining)$/,['Travertine'],.52],
    [/^(?:Horizontal furring channel|Cassette edge return|Cold-formed steel stud|Clip through insulation|Glass-mat gypsum sheathing|Air and water barrier|Mineral wool)$/,['Copper rainscreen','Window · glass'],.35],
    [/^(?:Timber cassette stud|Horizontal counter-batten|Vertical timber batten|Mineral wool between studs|Polyethylene vapour-control layer|Fibre-cement sheathing)$/,['Metal faced cassette','End panel'],.37],
    [/^(?:Concealed receiver leg|Aluminium perimeter extrusion)$/,['Dark cladding'],.15],
    [/^(?:Opaque wall construction envelope|Projecting vertical blade|Continuous support rail|Bracket web reaching rail)$/,['Expanded metal'],.45],
    [/^(?:Timber wall stud|Vertical counterbatten|Horizontal board support|Exterior gypsum board|Insulation between timber studs|Air and vapour control layer|Interior gypsum)$/,['Pine wall element','Wall end'],.28],
    [/^Batten$|^Slat rail$/,['Spruce screen'],.19],
    [/^(?:Wall insulation|Vertical ventilation batten|Horizontal counter-batten behind boards|Airtight taped OSB|Interior three-ply lining|Vapour-open fibreboard|Wind paper continuous at cladding joints)$/,['Spruce boarding','Window head board'],.43],
    [/^Insulated wall$/,['Copper facing'],.19],
    [/^Shutter track$/,['Folding leaf'],.18],
    [/^Sloped screen frame$/,['Horizontal screen strip'],.32],
    [/^Wood window cheek$|^Wood sun fin$|^Solar shade$/,['Window · glass','Classroom glass · glass'],.32],
    [/^Window post$/,['Copper panel','Office window · glass'],.15],
    [/^Stone reveal$/,['Travertine'],.12],
    [/^Screen edge$/,['Court screen'],.24],
    [/^Screen carrier$|^Bracket$/,['Concrete cladding','Cooling screen'],.27],
    [/^Slab bracket$|^Cassette seat$/,['Metal faced cassette'],.48],
    [/^Metal coping$/,['Insulated metal','Clerestory · glass'],.18],
    [/^Rooflight curb$/,['Rooflight'],.16]
  ];
  for(const a of pending){
    const match=pattern.exec(a.name),rule=links.find(([re])=>re.test(a.name));
    if(!match&&!rule)continue;
    const targets=match?[match[1]+' · glass']:rule[1],radius=match?.16:rule[2];
    const possible=unique(targets.flatMap(name=>byName.get(name)||[]));
    for(const p of a.parts)for(const g of possible){
      if(Math.max(g.bb.lo[1]-p.bb.hi[1],p.bb.lo[1]-g.bb.hi[1],g.bb.lo[0]-p.bb.hi[0],p.bb.lo[0]-g.bb.hi[0])>radius||gap(g.bb,p.bb)>radius)continue;
      if(!g.trim.includes(p)){bind(p,g);g.trim.push(p);}
    }
    if(/^(?:Head panel|Sill panel)$/.test(a.name)&&!a.parts.some(p=>owners.has(p.id))){
      const g={label:a.name,seed:a.parts[0],faces:a.parts,body:a.parts,trim:[],bb:a.bb,c:a.c};
      panels.push(g);for(const p of a.parts)bind(p,g);
    }
  }
  return {panels,owners};
}
export function panelIndex(model){
  if(!indices.has(model))indices.set(model,collect(model));
  return indices.get(model);
}
export function panelAt(model,p,point=middle(p.bb)){
  if(p.scope!=='enclosure')return null;
  const choices=panelIndex(model).owners.get(p.id);
  if(!choices)return null;
  let best=Infinity,chosen=null;
  for(const g of choices){
    const distance=pointGap(g.bb,point)+.0001*Math.hypot(...g.c.map((x,i)=>x-point[i]));
    if(distance<best){best=distance;chosen=g;}
  }
  return chosen;
}
