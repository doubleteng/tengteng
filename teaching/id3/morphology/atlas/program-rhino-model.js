/* Native-model geometry in world feet. Layers and object data are consumed by the Rhino writer. */
(function () {
  'use strict';
  const EPS=1e-8;
  const sections={
    steel:{name:'Steel',column:1.15,width:1.05,depth:1.65,colors:['#425d69','#527687','#82979b']},
    timber:{name:'Timber',column:1.35,width:.95,depth:1.85,colors:['#855633','#ac7647','#c79863']},
    precast:{name:'Precast concrete',column:1.6,width:1.25,depth:2,colors:['#758583','#82928d','#a3ada1']}
  };
  const roles={primary:'Primary beams',secondary:'Secondary beams',edge:'Edge beams','clear-span':'Clear-span girders'};
  const symbol=n=>String(n).padStart(3,'0');
  const hexColor='#90aaa3';
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const length2=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const signedArea=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0];},0)/2;
  const key=p=>p.map(v=>Math.round(v*1e8)).join('/');
  const levelName=z=>'Z '+Number(z.toFixed(3))+' ft';

  function outline(raw) {
    const points=[];
    for (const p of raw||[]) if (!points.length||length2(points.at(-1),p)>EPS) points.push([p[0],p[1]]);
    if(points.length>1 && length2(points[0],points.at(-1))<=EPS)points.pop();
    // Coplanar split vertices on a straight edge are harmless in plan but make
    // poor extrusion profiles. Reserve them on sculpted rims for the adjoining mesh.
    let changed=true;
    while(changed && points.length>3){
      changed=false;
      for(let i=0;i<points.length;i++){
        const a=points[(i+points.length-1)%points.length],b=points[i],c=points[(i+1)%points.length];
        if(Math.abs(cross2(a,b,c))<=EPS*Math.max(1,length2(a,c))){
          points.splice(i,1);changed=true;break;
        }
      }
    }
    if(points.length<3 || Math.abs(signedArea(points))<EPS)return [];
    if(signedArea(points)<0)points.reverse();
    return points;
  }
  function prism(raw,base,top) {
    const footprint=outline(raw);
    return footprint.length && top-base>EPS ? {type:'prism',footprint,base,top}:null;
  }
  function band(a,b,width) {
    const len=length2(a,b);
    if(len<EPS)return [];
    const x=-(b[1]-a[1])*width/(2*len),y=(b[0]-a[0])*width/(2*len);
    return [[a[0]-x,a[1]-y],[b[0]-x,b[1]-y],[b[0]+x,b[1]+y],[a[0]+x,a[1]+y]];
  }
  function footprint(box){
    return box.footprint || window.ProgramPlanPolygons.footprint(box);
  }
  function perimeterContains(segment,poly){
    return poly.some((a,i)=>{
      const b=poly[(i+1)%poly.length],l=length2(a,b);
      return l>EPS&&segment.every(p=>Math.abs(cross2(a,b,p))/l<1e-5 &&
        (p[0]-a[0])*(p[0]-b[0])+(p[1]-a[1])*(p[1]-b[1])<=1e-5);
    });
  }

  // End profiles may be concave (including an entire wide-flange section).
  // Their triangulated caps share vertices with all side faces.
  function capFaces(poly) {
    if(poly.length<=4)return [poly.map((_,i)=>i)];
    const remaining=poly.map((_,i)=>i),triangles=[];
    while(remaining.length>3){
      let ear=-1;
      for(let i=0;i<remaining.length;i++){
        const a=remaining[(i+remaining.length-1)%remaining.length],b=remaining[i],c=remaining[(i+1)%remaining.length];
        if(cross2(poly[a],poly[b],poly[c])<EPS)continue;
        const contains=remaining.some(j=>j!==a&&j!==b&&j!==c&&
          cross2(poly[a],poly[b],poly[j])>=-EPS&&cross2(poly[b],poly[c],poly[j])>=-EPS&&cross2(poly[c],poly[a],poly[j])>=-EPS);
        if(!contains){triangles.push([a,b,c]);ear=i;break;}
      }
      if(ear<0)throw new Error('Invalid structural member end section.');
      remaining.splice(ear,1);
    }
    triangles.push(remaining);
    return triangles;
  }
  function sweptProfile(section,front,back) {
    const n=section.length,caps=capFaces(section);
    const faces=caps.map(f=>f.slice().reverse()).concat(caps.map(f=>f.map(i=>i+n)));
    for(let i=0;i<n;i++){
      const j=(i+1)%n;faces.push([i,j,j+n,i+n]);
    }
    return {type:'polyhedron',vertices:front.concat(back),faces};
  }
  function beamSolid(a,b,width,depth,steel) {
    const run=length2(a,b);
    if(run<EPS)return null;
    if(!steel&&Math.abs(a[2]-b[2])<EPS)return prism(band(a,b,width),a[2]-depth,a[2]);
    const r=width/2,w=r*.29,f=depth*.16;
    const rect=[[-r,-depth],[r,-depth],[r,0],[-r,0]];
    const wideFlange=[[-r,-depth],[r,-depth],[r,-depth+f],[w,-depth+f],[w,-f],[r,-f],
      [r,0],[-r,0],[-r,-f],[-w,-f],[-w,-depth+f],[-r,-depth+f]];
    const profile=steel?wideFlange:rect;
    const ux=-(b[1]-a[1])/run,uy=(b[0]-a[0])/run;
    const ring=end=>profile.map(([x,z])=>[end[0]+ux*x,end[1]+uy*x,end[2]+z]);
    return sweptProfile(profile,ring(a),ring(b));
  }
  function diagonal(a,b,width) {
    const d=b.map((v,i)=>v-a[i]),length=Math.hypot(...d),plan=length2(a,b);
    if(length<EPS)return null;
    const u=plan>EPS?[-d[1]/plan,d[0]/plan,0]:[1,0,0];
    const n=d.map(v=>v/length);
    const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
    const section=[[-1,-1],[1,-1],[1,1],[-1,1]],r=width/2;
    const ring=p=>section.map(([i,j])=>p.map((x,k)=>x+r*(u[k]*i+v[k]*j)));
    return sweptProfile(section,ring(a),ring(b));
  }

  function sculpted(box,skin) {
    const roof=window.ProgramRoofs.mesh(box),points=[],topFaces=[],index=new Map();
    function add(p){
      const k=key(p);
      if(!index.has(k)){index.set(k,points.length);points.push(p.slice());}
      return index.get(k);
    }
    for(const triangle of roof.triangles)topFaces.push(triangle.map(add));
    const rim=roof.rim.map(add),n=points.length;
    const lower=points.map(([x,y,z])=>[x,y,skin?z-skin:box.z]);
    const faces=topFaces.concat(topFaces.map(f=>f.slice().reverse().map(i=>i+n)));
    for(let i=0;i<rim.length;i++){
      const a=rim[i],b=rim[(i+1)%rim.length];
      faces.push([a+n,b+n,b,a]);
    }
    return {type:'mesh',vertices:points.concat(lower),faces};
  }

  function collect(state) {
    if(!Array.isArray(state?.boxes))throw new Error('Missing program geometry.');
    const objects=[];
    function put(path,name,kind,color,geometry,attributes={}){
      if(geometry)objects.push({path,name,kind,color,geometry,attributes});
    }
    const boxes=state.boxes.filter(b=>!b.generated),frame=state.structure;
    const layout=state.coreLayout;
    const cores=state.finished===false?[]:[...new Map([...(layout?.reservations||[]),...(layout?.cores||[])].map(c=>[c.id,c])).values()];
    for(const b of boxes){
      const exterior=b.id==='outside',skin=exterior?Math.min(.55,b.height/3):0;
      const shaped=window.ProgramRoofs?.profiled(b);
      const form=shaped?sculpted(b,skin):prism(footprint(b),exterior?b.z+b.height-skin:b.z,b.z+b.height);
      const name=b.name||b.id;
      const notes={ProgramId:b.id,AreaFt2:b.area??b.length*b.width,FloorZFt:b.z,NominalHeightFt:b.height,LengthFt:b.length,
        WidthFt:b.width??b.area/b.length,RotationDeg:b.rotation||0,Parent:b.parent||'',Roof:shaped?'Sculpted':'Level'};
      if(shaped)notes.RoofControlsFt=window.ProgramRoofs.heights(b).join(', ');
      if(exterior)notes.RoofSkinFt=skin;
      put(['Programs',name],name+(exterior?' — canopy roof':''),exterior?'canopy-roof':'program-mass',b.color||'#cebda7',form,notes);
    }
    if(state.finished!==false){
      const floors=state.coreLayout?.horizontalCells || state.boxes.filter(b=>b.generated);
      for(const [i,b] of floors.entries()){
        const h=cores.length?Math.min(.4,b.height):b.height;
        put(['Circulation','Horizontal paths',levelName(b.z)],'Circulation '+symbol(i+1),'horizontal-circulation',b.color||hexColor,
          prism(footprint(b),b.z,b.z+h),{CellId:b.id,FloorZFt:b.z,ReservedHeightFt:b.height,AreaFt2:b.area});
      }
    }
    for(const core of cores)collectCore(core,frame,put);
    if(frame)collectStructure(frame,cores,put);
    return objects;
  }

  function coreLayer(c) {
    return (c.name||c.id)+(c.pending?' – reservation':'');
  }
  function accessData(c) {
    const entries=c.landings||[],mixedAccess=entries.some(l=>l.source&&l.source!=='circulation');
    return {
      CoreId:c.id,CoreStatus:c.pending?'Reservation for review':mixedAccess?'Placed with floor access':'Placed with circulation access',
      Placement:c.manual?'Student positioned':'Automatic',CoreRotationDeg:c.rotation||0,
      ...(c.center?{CoreCenterXYFt:c.center.join(', ')}:{}),CoreBaseZFt:c.z,CoreTopZFt:c.top,
      CoreLevelsZFt:(c.levels||[]).join(', '),
      ApproachFloorZFt:entries.map(l=>l.z).join(', '),ApproachSources:entries.map(l=>levelName(l.z)+' · '+(l.source||'circulation')).join(', '),
      UnservedFloorZFt:(c.unservedLevels||[]).join(', '),
      ...(c.pending?{ReviewNote:c.pendingReason||'Check floor access.',StairGeometry:c.stair?.flights?.length?'Schematic flights':'Space reservation only'}:{})
    };
  }
  function collectCore(c,frame,put) {
    const root=['Circulation',coreLayer(c)],wallShell=frame?.coreWalls?.some(w=>w.coreId===c.id);
    const access=accessData(c);
    if(c.pending){
      const ring=outline(c.footprint);
      if(ring.length)put(root.concat('Reserved footprint'),c.name+' reserved footprint','core-reservation-footprint','#ac763c',
        {type:'closed-polyline',points:ring.map(([x,y])=>[x,y,c.z])},{...access,FloorZFt:c.z,TopZFt:c.top});
    }
    function piece(branch,name,kind,poly,z,top,color,extra) {
      put(root.concat(branch),name,kind,color,prism(poly,z,top),{...access,FloorZFt:z,TopZFt:top,...extra});
    }
    function partition(zone,title,allSides,color){
      const ring=zone?.footprint;
      if(!ring)return;
      for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],len=length2(a,b);
        if(len<EPS || (wallShell&&perimeterContains([a,b],c.footprint)))continue;
        const [d0,d1]=zone.entrance||[];
        function part(p,q,z,top){
          piece([title,'Enclosure'],title+' wall '+(i+1)+' · '+levelName(z),title==='Stair'?'stair-partition':'elevator-shaft',
            band(p,q,.33),z,top,color,{ThicknessFt:.33});
        }
        if(d0 && d1 && perimeterContains([d0,d1],[a,b])){
          const fraction=p=>((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(len*len);
          const [start,end]=[fraction(d0),fraction(d1)].sort((x,y)=>x-y);
          const lo=lerp(a,b,start),hi=lerp(a,b,end);
          part(a,lo,c.z,c.top);part(hi,b,c.z,c.top);
          let head=c.z;
          for(const floor of (c.landings||[]).slice().sort((x,y)=>x.z-y.z)){
            part(lo,hi,head,floor.z);head=Math.max(head,floor.z+7);
          }
          part(lo,hi,head,c.top);
        }else if(allSides)part(a,b,c.z,c.top);
      }
    }
    partition(c.stair,'Stair',false,'#a6977e');
    partition(c.elevator,'Elevator',true,'#628781');
    for(const [i,f] of (c.stair?.flights||[]).entries()){
      const risers=f.risers,count=Math.max(1,risers-1),rise=(f.b[2]-f.a[2])/risers;
      for(let j=0;j<count;j++){
        const a=lerp(f.a,f.b,j/count),b=lerp(f.a,f.b,(j+1)/count),z=f.a[2]+(j+1)*rise;
        piece(['Stair','Flights'],'Flight '+(i+1)+' · tread '+symbol(j+1),'stair-tread',band(a,b,f.width),
          z-Math.abs(rise)-.15,z,'#c8955f',{Flight:i+1,Tread:j+1,RiserCount:risers,RiseFt:rise,WidthFt:f.width,RunFt:length2(f.a,f.b)});
      }
    }
    for(const [i,l] of (c.stair?.landings||[]).entries())
      piece(['Stair','Landings'],'Stair landing '+symbol(i+1),'stair-landing',l.footprint,l.z-.32,l.z,'#a86f45');
    for(const [i,l] of (c.landings||[]).entries()){
      piece(['Lobby','Approach landings'],'Approach landing '+symbol(i+1),'core-approach',l.footprint,l.z-.32,l.z,'#bda47f');
      piece(['Lobby','Floor plates'],'Lobby · '+levelName(l.z),'core-lobby',c.lobbyFootprint,l.z-.32,l.z,'#bda47f');
    }
    const car=c.elevator?.carFootprint;
    if(car?.length && c.top-c.z>=7.5-EPS){
      const floor=c.z,top=Math.min(c.top,floor+7.5);
      piece(['Elevator','Car'],'Car floor','elevator-car-floor',car,floor,floor+.35,'#284e55');
      piece(['Elevator','Car'],'Car roof','elevator-car-roof',car,top-.23,top,'#426f75');
      const yaw=(c.rotation||0)*Math.PI/180,cs=Math.cos(yaw),sn=Math.sin(yaw);
      for(const [i,p] of car.entries()){
        const post=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[p[0]+.09*(u*cs-v*sn),p[1]+.09*(u*sn+v*cs)]);
        piece(['Elevator','Car'],'Car post '+(i+1),'elevator-car-post',post,floor+.35,top-.23,'#426f75');
      }
    }
  }

  function collectStructure(frame,cores,put) {
    const orientations=new Map(),trusses=new Map((frame.trusses||[]).map(t=>[t.id,t]));
    const trussLayers={'top-chord':'Top chord','bottom-chord':'Bottom chord',diagonal:'Diagonals',vertical:'Verticals'};
    for(const m of frame.members)if(m.kind==='beam'&&m.role!=='secondary'){
      const theta=Math.atan2(m.b[1]-m.a[1],m.b[0]-m.a[0]);
      orientations.set(key(m.a.slice(0,2)),theta);orientations.set(key(m.b.slice(0,2)),theta);
    }
    for(const [i,m] of frame.members.entries()){
      const a=m.a,b=m.b,s=sections[m.material]||sections[frame.material]||sections.steel;
      const root=['Structure',s.name],extra={Member:i+1,Material:m.material||frame.material,Role:m.role,
        StartFt:a.join(', '),EndFt:b.join(', '),SectionBasis:'Concept study'};
      if(m.trussPart){
        const rings=window.ProgramTrusses.rings(m);
        if(!rings)continue;
        const truss=trusses.get(m.trussId),part=trussLayers[m.trussPart],web=m.trussPart==='diagonal'||m.trussPart==='vertical';
        const geometry=sweptProfile([[-1,-1],[1,-1],[1,1],[-1,1]],rings[0],rings[1]);
        put(root.concat('Trusses',m.trussId,part),m.trussId+' · '+m.trussPart+' '+symbol(i+1),'truss-'+m.trussPart,
          s.colors[web?2:1],geometry,{...extra,TrussId:m.trussId,TrussPart:m.trussPart,TrussSpanFt:truss?.span,
            TrussDepthFt:truss?.depth,PanelCount:truss?.panels,SectionWidthFt:m.width,SectionDepthFt:m.depth});
        continue;
      }
      if(m.kind==='column'){
        const low=Math.min(a[2],b[2]),top=Math.max(a[2],b[2]),added=!!(m.autoSupport||m.projectedSupport);
        const angle=orientations.get(key(a.slice(0,2)))??(frame.angle||0)*Math.PI/180;
        const cs=Math.cos(angle),sn=Math.sin(angle);
        const square=size=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[a[0]+(cs*x-sn*y)*size/2,a[1]+(sn*x+cs*y)*size/2]);
        const foot=added&&Math.abs(low)<.05?Math.min(top,low+.32):low;
        if(foot>low)put(root.concat(['Supplemental supports','Base plates']),'Support base '+symbol(i+1),'support-base','#746858',
          prism(square(s.column*1.65),low,foot),extra);
        put(root.concat(added?'Supplemental supports':'Columns'),(added?'Supplemental post ':'Column ')+symbol(i+1),'column',
          added?'#72583e':s.colors[0],prism(square(s.column),foot,top),{...extra,Supplemental:added,SectionWidthFt:s.column});
        continue;
      }
      const secondary=m.role==='secondary',clear=m.role==='clear-span',steel=(m.material||frame.material)==='steel';
      const width=s.width*(secondary?.70:clear?1.18:1),depth=s.depth*(secondary?.70:clear?1.75:1);
      put(root.concat(roles[m.role]||'Beams'),(roles[m.role]||'Beam')+' '+symbol(i+1),'beam',s.colors[secondary?2:1],
        beamSolid(a,b,width,depth,steel),{...extra,SectionWidthFt:width,SectionDepthFt:depth,Section:steel?'Wide flange':'Rectangular'});
    }
    for(const [i,w] of (frame.coreWalls||[]).entries()){
      const core=cores.find(c=>c.id===w.coreId),name=core?.name||w.coreId;
      put(['Structure','Concrete','Core walls',core?coreLayer(core):name],name+' wall '+symbol(i+1),'core-wall',core?.pending?'#978c6d':'#48897f',
        prism(band(w.a,w.b,w.thickness),w.a[2],w.top),{...(core?accessData(core):{CoreId:w.coreId}),Material:'Concrete',ThicknessFt:w.thickness});
    }
    for(const [i,r] of (frame.bracing?.items||[]).entries()){
      const brace=r.kind==='brace',group=brace?'Cross bracing':'Shear panels';
      const branch=['Lateral recommendations',group,'Axis '+r.axis];
      const meta={Recommendation:r.id,Component:r.componentId,Material:r.material,Axis:r.axis,Status:'Proposed',Reason:r.reason};
      if(brace){
        for(const [j,[a,b]] of [[r.a,r.topB],[r.b,r.topA]].entries())
          put(branch,'Cross-braced bay '+symbol(i+1)+' · diagonal '+(j+1),'proposed-brace','#996579',diagonal(a,b,.53),meta);
      }else{
        const path=r.topPath?.length>1?r.topPath:[r.topA,r.topB],width=.40;
        for(let j=1;j<path.length;j++){
          const u=path[j-1],v=path[j],plan=band(u,v,width);
          if(plan.length!==4)continue;
          const base=r.a[2],heights=[u[2],v[2],v[2],u[2]];
          const geometry=Math.abs(u[2]-v[2])<EPS?prism(plan,base,u[2]):
            sweptProfile(plan,plan.map(p=>[...p,base]),plan.map((p,k)=>[...p,heights[k]]));
          put(branch,'Shear panel '+symbol(i+1)+(path.length>2?' · segment '+j:''),'proposed-shear-wall','#b38a9a',geometry,
            {...meta,IllustrativeThicknessFt:width});
        }
      }
    }
  }
  window.ProgramRhinoModel={collect};
})();
