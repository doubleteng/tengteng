/* Interactive Z-up, foot-based study model. Only the owning editor mutates program data. */
(function () {
  'use strict';

  const T = window.ATLAS_THREE;
  const axisNames = ['X', 'Y', 'Z'];
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const point = (x, y, z) => new T.Vector3(x, y, z);
  const worldAxes = [point(1, 0, 0), point(0, 1, 0), point(0, 0, 1)];
  const initialYaw = -0.96;
  const initialPitch = 0.57;
  const fov = 37;
  const tanFov = Math.tan(fov * Math.PI / 360);
  // World-space studio light. Samples across its disk soften cast edges as
  // the distance between the caster and the receiving surface increases.
  const keyLight = [-.68, -.54, 1.12];
  const lightSamples = [keyLight];
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    lightSamples.push([keyLight[0] + .038*Math.cos(angle), keyLight[1] + .038*Math.sin(angle), keyLight[2]]);
  }
  const keyLength = Math.hypot(...keyLight);
  const gradeInk = '#426663';
  const handleStyles = [
    { key: 'length', label: 'L', color: '#a14c34' },
    { key: 'width', label: 'W', color: '#37725c' },
    { key: 'z', label: 'Z', color: '#466b9b' },
    { key: 'height', label: 'H', color: '#865e8d' }
  ];

  function boxAxes(box) {
    const angle = (box.rotation || 0) * Math.PI / 180;
    return [point(Math.cos(angle),Math.sin(angle),0),point(-Math.sin(angle),Math.cos(angle),0),worldAxes[2]];
  }

  function boxFootprint(box) {
    if (box.footprint) return box.footprint;
    const [u,v] = boxAxes(box);
    return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) => [
      box.x + i * box.length/2*u.x + j * box.width/2*v.x,
      box.y + i * box.length/2*u.y + j * box.width/2*v.y
    ]);
  }

  function boxCorners(box) {
    const footprint = boxFootprint(box);
    const order = box.footprint ? footprint : [footprint[0],footprint[1],footprint[3],footprint[2]];
    return [box.z, box.z+box.height].flatMap(z => order.map(([x,y]) => point(x,y,z)));
  }

  function extents(box) { return new T.Box3().setFromPoints(boxCorners(box)); }

  // Intersect the drawn convex prism, including its actual rotated side planes.
  function rayPrism(ray,box,out) {
    let enter = -Infinity, exit = Infinity;
    function clip(start,velocity) {
      if (Math.abs(velocity)<1e-12) return start<=1e-7;
      const t = -start/velocity;
      if (velocity<0) enter=Math.max(enter,t); else exit=Math.min(exit,t);
      return enter<=exit+1e-8;
    }
    const {origin:o,direction:d}=ray;
    if (!clip(box.z-o.z,-d.z) || !clip(o.z-box.z-box.height,d.z)) return null;
    const poly=boxFootprint(box);
    for (let i=0;i<poly.length;i++) {
      const a=poly[i], b=poly[(i+1)%poly.length], nx=b[1]-a[1], ny=a[0]-b[0];
      if (!clip((o.x-a[0])*nx+(o.y-a[1])*ny,d.x*nx+d.y*ny)) return null;
    }
    if (exit<0) return null;
    return ray.at(enter<0?exit:enter,out);
  }

  function spanAlong(box,direction) {
    if (direction.z) return [box.z,box.z+box.height];
    const [u,v] = boxAxes(box);
    const reach = Math.abs(u.dot(direction))*box.length/2 + Math.abs(v.dot(direction))*box.width/2;
    const center = box.x*direction.x + box.y*direction.y;
    return [center-reach,center+reach];
  }

  function intervalOverlap(a,b) { return Math.min(a[1],b[1])-Math.max(a[0],b[0]); }

  function footprintsMeet(a,b,tolerance=0) {
    return [...boxAxes(a).slice(0,2),...boxAxes(b).slice(0,2)].every(n =>
      intervalOverlap(spanAlong(a,n),spanAlong(b,n)) >= -tolerance-1e-7);
  }

  // Acquire from the raw drag position. The wider release band stabilizes
  // face alignment. The editor separately resolves physical contact for every edit.
  function nearestFace(axis, moving, targets, tolerances, previous, movingSides) {
    const axes = boxAxes(moving), n = axes[axis], span = spanAlong(moving,n);
    if (tolerances[axis] <= 0) return null;
    let best = null, retained = null;
    function consider(target, side, targetSide, plane) {
      const delta = plane - span[side==='min' ? 0 : 1];
      const distance = Math.abs(delta);
      const key = [target?.box.id ?? 'grade',side,targetSide].join('/');
      const held = key === previous?.key;
      if (distance > tolerances[axis] * (held ? 1.65 : 1)) return;
      const contact = !target || side!==targetSide;
      const candidate = {axis,key,side,plane,target,delta,distance,contact,normal:n};
      if (held) retained=candidate;
      if (!best || distance<best.distance-1e-8 ||
          (Math.abs(distance-best.distance)<1e-8 && contact && !best.contact)) best=candidate;
    }
    if (axis===2) consider(null,movingSides.includes('min')?'min':'max','grade',0);
    for (const target of targets) {
      const other=target.box;
      if (axis===2) {
        if (!footprintsMeet(moving,other)) continue;
      } else {
        if (!boxAxes(other).slice(0,2).some(a=>Math.abs(a.dot(n))>1-1e-10)) continue;
        const tangent=axes[1-axis];
        if (intervalOverlap(spanAlong(moving,tangent),spanAlong(other,tangent)) < -tolerances[1-axis]-1e-7 ||
            intervalOverlap(spanAlong(moving,axes[2]),spanAlong(other,axes[2])) < -tolerances[2]-1e-7) continue;
      }
      const targetSpan=spanAlong(other,n);
      for (const side of movingSides) {
        consider(target,side,'min',targetSpan[0]);
        consider(target,side,'max',targetSpan[1]);
      }
    }
    return retained||best;
  }

  function shaded(hex, factor) {
    const n = /^#[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.slice(1), 16) : 0x91a99e;
    return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255]
      .map(x => Math.round(Math.min(255, x * factor))).join(',') + ')';
  }

  const geometryCache = new WeakMap();
  const shadowLights = lightSamples.map(l => point(...l));
  const geometryEpsilon = 1e-7;

  function canopyParts(box,boxes) {
    const roofs=window.ProgramRoofs;
    const outline=boxFootprint(box), local=boxAxes(box), plate=Math.min(.55,box.height/3);
    const shape=roofs?.profiled(box);
    const roof=shape?{...box,canopySkin:plate,roofSource:box}:
      {...box,z:box.z+box.height-plate,height:plate};
    const pieces=[roof];
    const size=Math.min(1.05,box.length*.08,box.width*.08);
    for (const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      const x=box.x+i*(box.length-size)/2*local[0].x+j*(box.width-size)/2*local[1].x;
      const y=box.y+i*(box.length-size)/2*local[0].y+j*(box.width-size)/2*local[1].y;
      const top=box.z+(shape?roofs.heightAt(box,x,y):box.height)-plate;
      let z=box.z;
      for (const other of boxes) {
        if(other===box || other.generated || other.id==='outside' || other.z>=top)continue;
        const [u,v]=boxAxes(other),dx=x-other.x,dy=y-other.y;
        if(Math.abs(dx*u.x+dy*u.y)<=other.length/2 && Math.abs(dx*v.x+dy*v.y)<=other.width/2)
          z=Math.max(z,other.z+(roofs?.profiled(other)?roofs.heightAt(other,x,y):other.height));
      }
      if(top-z>.02)pieces.push({id:box.id,name:box.name,color:'#a68243',rotation:box.rotation,
        x,y,z,length:size,width:size,height:top-z,canopyPost:true});
    }
    return pieces;
  }

  function physicalParts(box,boxes,hasCores) {
    if(box.id==='outside')return canopyParts(box,boxes);
    if(box.generated && hasCores)return [{...box,height:Math.min(.40,box.height)}];
    return [box];
  }

  function exactRay(ray,geo,out) {
    const scratch=new T.Vector3();let nearest=Infinity;
    for(const face of geo.faces) {
      const ps=face.vertices;
      for(let i=1;i+1<ps.length;i++){
        if(!ray.intersectTriangle(ps[0],ps[i],ps[i+1],false,scratch))continue;
        const d=scratch.distanceToSquared(ray.origin);
        if(d<nearest){nearest=d;out.copy(scratch);}
      }
    }
    return Number.isFinite(nearest)?out:null;
  }

  function coreCenter(core) {
    const poly=core.footprint,n=poly.length;
    return [poly.reduce((sum,p)=>sum+p[0],0)/n,poly.reduce((sum,p)=>sum+p[1],0)/n];
  }
  function coreBox(core){
    const [x,y]=coreCenter(core);
    return {...core,x,y,height:core.top-core.z};
  }
  function makeCoreParts(cores) {
    const parts=[];
    function plate(core,outline,base,top,color,edge=null,section=null,outerWall=false) {
      if(!Array.isArray(outline)||outline.length<3||!(top>base))return;
      const origin=section?.length ? section.reduce((q,v)=>[q[0]+v[0]/section.length,q[1]+v[1]/section.length],[0,0]) : null;
      parts.push({id:core.id,footprint:outline,z:base,height:top-base,color,edge,origin,outerWall});
    }
    function strip(a,b,width) {
      const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
      if(l<1e-8)return null;
      const x=-dy/l*width/2,y=dx/l*width/2;
      return [[a[0]-x,a[1]-y],[b[0]-x,b[1]-y],[b[0]+x,b[1]+y],[a[0]+x,a[1]+y]];
    }
    function perimeterSegment(a,b,footprint) {
      return footprint.some((p,i)=>{
        const q=footprint[(i+1)%footprint.length],dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);
        if(len<1e-8)return false;
        return [a,b].every(v=>Math.abs((v[0]-p[0])*dy-(v[1]-p[1])*dx)/len<1e-5&&
          (v[0]-p[0])*(v[0]-q[0])+(v[1]-p[1])*(v[1]-q[1])<=1e-5);
      });
    }
    function partition(core,zone,hex,enclose,outerShell) {
      const ring=zone?.footprint;
      if(!ring?.length)return;
      for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length];
        const [d0,d1]=zone.entrance||[],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
        if(l<1e-8 || (outerShell&&perimeterSegment(a,b,core.footprint)))continue;
        const coordinate=p=>((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(l*l);
        const cross=p=>Math.abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)/l;
        const part=(x,y,lo,hi)=>plate(core,strip(x,y,.33),lo,hi,hex,[a,b],ring);
        if(d0&&d1&&cross(d0)<.02&&cross(d1)<.02){
          const [t0,t1]=[coordinate(d0),coordinate(d1)].sort((x,y)=>x-y);
          const lo=[a[0]+dx*t0,a[1]+dy*t0],hi=[a[0]+dx*t1,a[1]+dy*t1];
          part(a,lo,core.z,core.top);part(hi,b,core.z,core.top);
          let head=core.z;
          for(const landing of (core.landings||[]).slice().sort((x,y)=>x.z-y.z)) {
            part(lo,hi,head,landing.z);head=Math.max(head,landing.z+7);
          }
          part(lo,hi,head,core.top);
        }else if(enclose)part(a,b,core.z,core.top);
      }
    }
    for(const core of cores) {
      const shell=window.programCoreWallPanels?.(core)||[];
      for(const w of shell){
        plate(core,strip(w.a,w.b,w.thickness),w.a[2],w.top,core.pending?'#98774e':'#52877f',
          [w.a,w.b],core.footprint,true);
      }
      partition(core,core.elevator,'#53867e',true,!!shell.length);
      partition(core,core.stair,'#a6977e',false,!!shell.length);
      if(core.elevator?.footprint?.length){
        const cabin=core.elevator.carFootprint;
        if(cabin?.length) {
          const landing=core.z,head=Math.min(core.top,landing+7.5);
          plate(core,cabin,landing,landing+.35,'#284e55');
          plate(core,cabin,head-.23,head,'#426f75');
          for(const v of cabin)plate(core,[[v[0]-.09,v[1]-.09],[v[0]+.09,v[1]-.09],[v[0]+.09,v[1]+.09],[v[0]-.09,v[1]+.09]],landing,head,'#426f75');
        }
      }
      for(const landing of [...(core.stair?.landings||[]),...(core.landings||[])])
        plate(core,landing.footprint,landing.z-.32,landing.z,'#a86f45');
      for(const landing of core.landings||[])plate(core,core.lobbyFootprint,landing.z-.32,landing.z,'#bda47f');
      for(const f of core.stair?.flights||[]) {
        const n=Math.max(1,Math.round(f.risers)),a=f.a,b=f.b;
        if(!a||!b||!Number.isFinite(n))continue;
        const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
        const treads=Math.max(1,n-1);
        for(let i=0;i<treads;i++){
          const p=[a[0]+dx*i/treads,a[1]+dy*i/treads],q=[a[0]+dx*(i+1)/treads,a[1]+dy*(i+1)/treads];
          const z=a[2]+dz*(i+1)/n;
          plate(core,strip(p,q,f.width),z-Math.abs(dz/n)-.15,z,i%2?'#c8955f':'#d5a775');
        }
      }
    }
    return parts;
  }

  function prismGeometry(box) {
    if (geometryCache.has(box)) return geometryCache.get(box);
    const source=box.roofSource||box,roof=window.ProgramRoofs;
    const shaped=roof?.profiled(source)?roof.mesh(source):null;
    const outline = boxFootprint(box);
    const top=shaped?shaped.rim.map(p=>point(...p)):outline.map(([x,y])=>point(x,y,box.z+box.height));
    const bottom=top.map(p=>point(p.x,p.y,box.canopySkin?p.z-box.canopySkin:box.z));
    const edges = [], faces = [];
    function addFace(vertices, normal, outline=true) {
      // These perpendicular in-plane normals identify actual outlines after BSP clipping.
      const border = outline ? vertices.map((a,i) => {
        const b = vertices[(i+1)%vertices.length];
        const inward = b.clone().sub(a).cross(normal).normalize();
        return {inward, offset:inward.dot(a)};
      }) : [];
      faces.push({vertices, normal, plane:normal.dot(vertices[0]), border});
    }
    if(shaped){
      for(const triangle of shaped.triangles){
        const ps=triangle.map(v=>point(...v));
        const normal=ps[1].clone().sub(ps[0]).cross(ps[2].clone().sub(ps[0])).normalize();
        if(normal.z<=0)continue;
        addFace(ps,normal,false);
        if(box.canopySkin)addFace(ps.map(p=>point(p.x,p.y,p.z-box.canopySkin)).reverse(),normal.clone().negate(),false);
      }
    }else addFace(top,worldAxes[2]);
    if(!box.canopySkin)addFace(outline.map(([x,y])=>point(x,y,box.z)).reverse(),point(0,0,-1));
    for (let i=0;i<top.length;i++) {
      const j = (i+1)%top.length;
      const normal = point(bottom[j].y-bottom[i].y,bottom[i].x-bottom[j].x,0).normalize();
      if (normal.lengthSq() < .5) continue;
      addFace([bottom[i],bottom[j],top[j],top[i]],normal);
      edges.push([bottom[i],bottom[j]], [top[i],top[j]], [bottom[i],top[i]]);
    }
    const geometry = {box, bottom, top, vertices:bottom.concat(top), edges, faces};
    geometryCache.set(box,geometry);
    return geometry;
  }

  function clipPolygon(vertices, distances) {
    const result = [];
    for (let i=0;i<vertices.length;i++) {
      const j = (i+1)%vertices.length;
      let a = distances[i], b = distances[j];
      if (Math.abs(a)<geometryEpsilon) a=0;
      if (Math.abs(b)<geometryEpsilon) b=0;
      if (a>=0) result.push(vertices[i]);
      if (a*b<0) result.push(vertices[i].clone().lerp(vertices[j],a/(a-b)));
    }
    return result;
  }

  // Split actual face polygons in world space. Rectangular and oblique masses
  // can intersect without inventing boundaries along the sorting planes.
  function orderedFaces(faces, eye, draw) {
    if (!faces.length) return;
    const cut = faces[0];
    const below = [], above = [], on = [cut];
    for (let i=1;i<faces.length;i++) {
      const face = faces[i];
      const d = face.vertices.map(p => cut.normal.dot(p)-cut.plane);
      const low = Math.min(...d), high = Math.max(...d);
      if (low>=-geometryEpsilon && high<=geometryEpsilon) on.push(face);
      else if (high<=geometryEpsilon) below.push(face);
      else if (low>=-geometryEpsilon) above.push(face);
      else {
        below.push({...face,vertices:clipPolygon(face.vertices,d.map(v=>-v))});
        above.push({...face,vertices:clipPolygon(face.vertices,d)});
      }
    }
    const eyeAbove = cut.normal.dot(eye) >= cut.plane;
    orderedFaces(eyeAbove?below:above,eye,draw);
    on.forEach(draw);
    orderedFaces(eyeAbove?above:below,eye,draw);
  }

  // Project the sunward part of a convex prism onto a receiver. The planar hull
  // includes vertices introduced where the receiver cuts an intersecting caster.
  function castFootprint(geometry, normal, plane, u, v, light) {
    const rate = normal.dot(light);
    if (rate<=1e-6) return null;
    const distances = geometry.vertices.map(p=>normal.dot(p)-plane);
    if (Math.max(...distances)<=geometryEpsilon) return null;
    const pts = [];
    function add(p, distance) {
      const w = p.clone().addScaledVector(light,-distance/rate);
      pts.push({x:w.dot(u),y:w.dot(v),w});
    }
    geometry.vertices.forEach((p,i) => { if (distances[i]>=0) add(p,distances[i]); });
    for (const [a,b] of geometry.edges) {
      const da=normal.dot(a)-plane, db=normal.dot(b)-plane;
      if (da*db<0) add(a.clone().lerp(b,da/(da-db)),0);
    }
    pts.sort((a,b)=>a.x-b.x||a.y-b.y);
    function chain(list) {
      const result=[];
      for (const p of list) {
        while(result.length>1) {
          const a=result[result.length-2], b=result[result.length-1];
          if ((b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)>geometryEpsilon) break;
          result.pop();
        }
        result.push(p);
      }
      result.pop();
      return result;
    }
    const hull=chain(pts).concat(chain(pts.reverse()));
    return hull.length>=3?hull.map(p=>p.w):null;
  }

  function createMassingView(holder, api) {
    const canvas = document.createElement('canvas');
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', 'Interactive Public Institute 3D program boxes. Ground is Z = 0 ft. Drag a box to move it, or drag its L or W handle to reshape the footprint, H to change the height, and Z to raise the whole box, and R to rotate its footprint. On an exposed roof, drag a C grip to change one corner. Drag an E grip at its midpoint to move the entire roof edge vertically. Nearby faces snap on X, Y and Z. Hold Alt or disable Snap to release magnetic alignment. Boxes stop at contact, including during rotation and reshaping. Drag empty space to orbit. Shift-drag to pan. Use the wheel or plus and minus to zoom. Click a core label to inspect its stair and elevator. Drag a selected core or its XY grip to move it in plan, or drag R to rotate. Home fits all boxes.');
    Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%', touchAction: 'none', userSelect: 'none', cursor: 'grab' });
    holder.replaceChildren(canvas);
    const ctx = canvas.getContext('2d', { alpha: false });
    const frameLayer = window.createProgramFrameView?.();
    const raycaster = new T.Raycaster();
    const target = point(0, 0, 0);
    let state = { boxes: [], selected: null, mode: 'move' };
    let solids = [], forms=[], coreParts=[], focusedCore=null, hoverRoofEdge=null, handles = [], pointer = null, gesture = null, ghost = null;
    let displayedCores=[],coreHits=[],bothCores=false;
    const shadowPlanes = new Map();
    let width = 1, height = 1, pixelRatio = 1, frame = 0, disposed = false, fitted = false;
    let yaw = initialYaw, pitch = initialPitch, view = 'Perspective';
    let distance = 220, orthoHeight = 130, zoom = 1;
    const touches = new Map();

    function eyeDirection() {
      if (view === 'Top') return point(0, 0, 1);
      if (view === 'Front') return point(0, -1, 0);
      return point(Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch));
    }

    function camera() {
      const aspect = width / height;
      const far = Math.max(100000, distance * 150);
      const ortho = view !== 'Perspective';
      const h = orthoHeight / zoom;
      const c = ortho ? new T.OrthographicCamera(-h * aspect, h * aspect, h, -h, .02, far)
                      : new T.PerspectiveCamera(fov, aspect, .02, far);
      c.position.copy(target).addScaledVector(eyeDirection(), ortho ? far * .4 : distance / zoom);
      c.up.copy(view === 'Top' ? worldAxes[1] : worldAxes[2]);
      c.lookAt(target);
      c.updateMatrixWorld();
      return c;
    }

    function focusOn(core,both=false) {
      const previous=bothCores?'all':focusedCore?.id||null;
      bothCores=both;focusedCore=core||null;
      const selected=bothCores?'all':focusedCore?.id||null;
      if(previous!==selected)api.onCoreFocusChange?.(selected);
    }

    function fit(coreId=null,bracingId=null) {
      if ((!solids.length&&!displayedCores.length) || width < 4 || height < 4) return;
      focusOn(displayedCores.find(core=>core.id===coreId),coreId==='all'&&displayedCores.length>0);
      const bounds=new T.Box3();
      let points;
      const brace=!state.basementView && bracingId && state.structure?.bracing?.items?.find(item=>item.id===bracingId);
      if(brace) {
        points=[brace.a,brace.b,brace.topA,brace.topB].map(a=>point(...a));
        bounds.setFromPoints(points);
      }else if(focusedCore||bothCores){
        points=(focusedCore?[focusedCore]:displayedCores).flatMap(core=>
          [core.z,core.top].flatMap(z=>core.footprint.map(([x,y])=>point(x,y,z))));
        bounds.setFromPoints(points);
      }else{
        solids.forEach(solid=>bounds.union(solid.bounds));
        points=solids.flatMap(s=>s.fitPoints||boxCorners(s.box));
        if(state.structureView!=='program'&&!state.basementView){
          for(const m of state.structure?.members||[])if(m.trussPart)for(const v of [m.a,m.b]){
            const p=point(...v);points.push(p);bounds.expandByPoint(p);
          }
        }
        for(const core of displayedCores){
          const shaft=[core.z,core.top].flatMap(z=>core.footprint.map(([x,y])=>point(x,y,z)));
          const landings=(core.landings||[]).flatMap(p=>p.footprint.map(([x,y])=>point(x,y,p.z)));
          for(const p of [...shaft,...landings]){points.push(p);bounds.expandByPoint(p);}
        }
      }
      bounds.getCenter(target);
      const c = camera(), eye = eyeDirection();
      const right = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 0);
      const up = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 1);
      const aspect = width / height;
      let needDistance = 18, needHeight = 10;
      for (const p of points) {
        const offset = p.clone().sub(target);
        const extent = Math.max(Math.abs(offset.dot(right)) / aspect, Math.abs(offset.dot(up)));
        needDistance = Math.max(needDistance, offset.dot(eye) + extent / tanFov);
        needHeight = Math.max(needHeight, extent);
      }
      distance = needDistance * 1.27;
      orthoHeight = needHeight * 1.25;
      zoom = 1;
      fitted = true;
      schedule();
    }

    function syncSize() {
      const box = canvas.getBoundingClientRect();
      const w = Math.round(box.width), h = Math.round(box.height);
      if (w < 4 || h < 4) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (w !== width || h !== height || dpr !== pixelRatio) {
        width = w; height = h; pixelRatio = dpr;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      }
      return true;
    }

    function project(p, c) {
      const q = p.clone().project(c);
      return { x: (q.x + 1) * width / 2, y: (1 - q.y) * height / 2, z: q.z };
    }

    function rayAt(p, c) {
      raycaster.setFromCamera(new T.Vector2(2 * p.x / width - 1, 1 - 2 * p.y / height), c);
      return raycaster.ray;
    }

    function frameOnly() { return !state.basementView && !!state.structure && state.structureView==='frame'; }

    function pick(p, c, omit) {
      if(frameOnly()||focusedCore||bothCores)return null;
      const ray = rayAt(p, c), hit = new T.Vector3();
      let nearest = Infinity, best = null;
      for (const solid of solids) {
        if (solid.box.generated || omit?.has(solid.box.id) || !hitProgram(ray,solid.box,hit)) continue;
        const d = hit.distanceToSquared(ray.origin);
        if (d < nearest - 1e-5 || (Math.abs(d - nearest) < 1e-5 && solid.box.id === state.selected)) {
          nearest = d; best = solid.box;
        }
      }
      return best;
    }

    function pickCore(p,c,program){
      // Selecting a room or shaft explicitly keeps it editable through an overlapping projection.
      if(program&&state.selected===program.id&&!state.selectedCoreId)return null;
      const ray=rayAt(p,c),hit=new T.Vector3();
      let best=null,nearest=Infinity;
      if(program&&hitProgram(ray,program,hit))nearest=hit.distanceToSquared(ray.origin)+1e-5;
      for(const core of focusedCore?[focusedCore]:displayedCores){
        const b=coreBox(core);
        if(!rayPrism(ray,b,hit))continue;
        if(core.id===state.selectedCoreId)return b;
        const d=hit.distanceToSquared(ray.origin);
        if(d<nearest){nearest=d;best=b;}
      }
      return best;
    }
    function hitProgram(ray,box,out) {
      if(box.id!=='outside' && !window.ProgramRoofs?.profiled(box))return rayPrism(ray,box,out);
      let nearest=Infinity;const sample=new T.Vector3();
      for(const f of forms)if(f.owner===box && exactRay(ray,prismGeometry(f.box),sample)){
        const d=sample.distanceToSquared(ray.origin);if(d<nearest){nearest=d;out.copy(sample);}
      }
      return Number.isFinite(nearest)?out:null;
    }

    function xyOnLevel(p, z, c) {
      const ray = rayAt(p, c);
      if (Math.abs(ray.direction.z) < 1e-5) return null;
      const t = (z - ray.origin.z) / ray.direction.z;
      return t > 0 ? ray.at(t, new T.Vector3()) : null;
    }

    function worldPerPixel(c, at) {
      if (view !== 'Perspective') return 2 * orthoHeight / (height * zoom);
      return 2 * Math.max(1, at.clone().sub(c.position).dot(c.getWorldDirection(new T.Vector3()))) * tanFov / height;
    }

    function surfaceFaces(c) {
      const faces = [];
      const direction = eyeDirection();
      for (const {box} of forms) for (const surface of prismGeometry(box).faces) {
        const normal=surface.normal;
        const visible = view==='Perspective' ? normal.dot(c.position)-surface.plane : normal.dot(direction);
        if (visible<=geometryEpsilon) continue;
        const direct = normal.dot(shadowLights[0])/keyLength;
        const sky = normal.z>0?.83:normal.z<0?.61:.73;
        faces.push({...surface,box,sunlit:direct>0,tint:sky+.25*Math.max(0,direct)});
      }
      faces.sort((a,b)=>Number(a.box.id===state.selected)-Number(b.box.id===state.selected));
      return faces;
    }

    function poly(ps, close = false) {
      ctx.beginPath();
      ctx.moveTo(ps[0].x, ps[0].y);
      for (let i = 1; i < ps.length; i++) ctx.lineTo(ps[i].x, ps[i].y);
      if (close) ctx.closePath();
    }

    function visiblePolygon(vertices,c) {
      const forward = c.getWorldDirection(new T.Vector3());
      const near = c.position.dot(forward)+c.near;
      const distances = vertices.map(p=>p.dot(forward)-near);
      return distances.every(d=>d>=0)?vertices:clipPolygon(vertices,distances);
    }

    function shadows(c, normal, plane) {
      const id = [normal.x,normal.y,normal.z,plane].map(v=>Math.round(v*1e7)).join('/');
      if (!shadowPlanes.has(id)) {
        const u = Math.abs(normal.z)>.9 ? worldAxes[0] : point(-normal.y,normal.x,0);
        const v = new T.Vector3().crossVectors(normal,u);
        const geometries=forms.map(s=>prismGeometry(s.box));
        const casts=shadowLights.map(light=>geometries.map(g=>castFootprint(g,normal,plane,u,v,light)).filter(Boolean));
        const contacts=[];
        if (normal.z>.999) for (const g of geometries) {
          const gap=g.box.z-plane;
          const reach=clamp(Math.min(g.box.length,g.box.width)*.075,.3,4.5);
          if (gap< -geometryEpsilon || gap>=reach) continue;
          // Dilation is aligned to each footprint edge and follows the true corner bisectors.
          const base=g.bottom;
          for (const spread of [1,.5,.2]) {
            const pad=spread*reach;
            const vertices=base.map((p,i)=>{
              const before=base[(i+base.length-1)%base.length], after=base[(i+1)%base.length];
              const a=point(p.y-before.y,before.x-p.x,0).normalize();
              const b=point(after.y-p.y,p.x-after.x,0).normalize();
              const offset=a.add(b).normalize();
              return point(p.x,p.y,plane).addScaledVector(offset,pad/Math.max(.45,offset.dot(b)));
            });
            contacts.push({alpha:.052*(1-gap/reach),vertices});
          }
        }
        shadowPlanes.set(id,{casts,contacts});
      }
      const shadow=shadowPlanes.get(id);
      if (shadow.camera!==c) {
        const add=(path,vertices)=>{
          const visible=visiblePolygon(vertices,c);
          if (visible.length<3) return;
          visible.forEach((vertex,i)=>{
            const p=project(vertex,c);
            if(i===0) path.moveTo(p.x,p.y); else path.lineTo(p.x,p.y);
          });
          path.closePath();
        };
        shadow.contactPaths=shadow.contacts.map(({vertices,alpha})=>{
          const path=new Path2D(); add(path,vertices);
          return {path,alpha};
        });
        shadow.castPaths=shadow.casts.map(polys=>{
          const path=new Path2D(); polys.forEach(poly=>add(path,poly)); return path;
        });
        shadow.camera=c;
      }
      for (const {alpha,path} of shadow.contactPaths) {ctx.fillStyle='rgba(39,51,55,'+alpha+')';ctx.fill(path);}
      ctx.fillStyle='rgba(41,55,66,.037)';
      for (const path of shadow.castPaths) ctx.fill(path);
    }

    function face(face,c) {
      const vertices=visiblePolygon(face.vertices,c);
      if (vertices.length<3) return;
      const ps=vertices.map(p=>project(p,c));
      if (ps.every(p=>p.z>1) || ps.every(p=>p.z< -1)) return;
      const selected=face.box.id===state.selected;
      const destination=ghost && ghost.target===face.box.id;
      const fill=shaded(face.box.color,face.tint);
      poly(ps,true);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=fill;ctx.lineWidth=.55;ctx.stroke();
      if (face.sunlit) {ctx.save();ctx.clip();shadows(c,face.normal,face.plane);ctx.restore();}
      ctx.strokeStyle=destination?'#a04c2f':selected?'#263c3e':'rgba(38,60,62,.56)';
      ctx.lineWidth=destination||selected?1.8:.85;
      if (!face.box.generated) for (let i=0;i<vertices.length;i++) {
        const j=(i+1)%vertices.length;
        if (face.border.some(({inward,offset})=>Math.abs(inward.dot(vertices[i])-offset)<1e-5 &&
            Math.abs(inward.dot(vertices[j])-offset)<1e-5)) {poly([ps[i],ps[j]]);ctx.stroke();}
      }
      if (Math.abs(face.normal.z)<.01 && face.box.z<0 && face.box.z+face.box.height>0) {
        const grade=[];
        for (let i=0;i<vertices.length && grade.length<2;i++) {
          const a=vertices[i], b=vertices[(i+1)%vertices.length];
          if(Math.abs(a.z)<geometryEpsilon) grade.push(a);
          else if(a.z*b.z<0) grade.push(a.clone().lerp(b,a.z/(a.z-b.z)));
        }
        if(grade.length===2) {
          poly(grade.map(p=>project(p,c)));ctx.save();ctx.setLineDash([5,3]);ctx.strokeStyle=gradeInk;ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
        }
      }
    }

    function ground(c) {
      const span = view === 'Perspective' ? distance / zoom : orthoHeight / zoom * 2;
      const step = span > 900 ? 50 : span < 85 ? 5 : 10;
      const radius = Math.min(1800, Math.max(100, span * 1.2));
      const minX = Math.floor((target.x - radius) / step), maxX = Math.ceil((target.x + radius) / step);
      const minY = Math.floor((target.y - radius) / step), maxY = Math.ceil((target.y + radius) / step);
      function line(a, b, index) {
        // Clip grid lines at the camera near plane before projection.
        if (view === 'Perspective') {
          const forward = c.getWorldDirection(new T.Vector3());
          const da = a.clone().sub(c.position).dot(forward), db = b.clone().sub(c.position).dot(forward);
          const near = Math.max(.05, distance / zoom * .08);
          if (da < near && db < near) return;
          if (da < near) a.lerp(b, (near-da)/(db-da));
          else if (db < near) b.lerp(a, (near-db)/(da-db));
        }
        poly([project(a,c),project(b,c)]);
        ctx.strokeStyle = index === 0 ? '#96a5a2' : index % 5 === 0 ? '#b9c3bf' : '#cdd2cb';
        ctx.lineWidth = index === 0 ? 1.15 : .7;
        ctx.stroke();
      }
      if (view !== 'Front') {
        for (let x = minX; x <= maxX; x++) line(point(x*step,minY*step,0),point(x*step,maxY*step,0),x);
        for (let y = minY; y <= maxY; y++) line(point(minX*step,y*step,0),point(maxX*step,y*step,0),y);
      } else {
        const y = project(point(target.x,target.y,0),c).y;
        const edge = clamp(y,0,height);
        ctx.fillStyle='rgba(79,100,91,.07)'; ctx.fillRect(0,edge,width,height-edge);
        poly([{x:0,y},{x:width,y}]); ctx.lineWidth=1.6; ctx.strokeStyle=gradeInk; ctx.stroke();
      }
      return {step,minX:minX*step,maxX:maxX*step,minY:minY*step,maxY:maxY*step};
    }

    function pill(text, x, y, background, color, font, padding = 6) {
      ctx.font = font;
      const w = ctx.measureText(text).width + padding * 2;
      const left = clamp(x - w/2, 3, Math.max(3,width - w - 3)), top = clamp(y - 10, 4, height - 23);
      ctx.fillStyle = background; ctx.beginPath(); ctx.roundRect(left,top,w,19,4);ctx.fill();
      ctx.fillStyle = color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,left+w/2,top+9.8);
    }

    function gradeLabel(c, grid) {
      const text = 'Ground · 0 ft', font = '600 11px Chivo, Arial, sans-serif';
      function label(text,x,y) { pill(text,x,y,'rgba(249,250,244,.97)',gradeInk,font); }
      const eyeAtGrade = view === 'Perspective' && Math.abs(c.position.z) < 1e-6 * Math.max(1,distance/zoom);
      if (view === 'Front' || eyeAtGrade) {
        let at = point(target.x,target.y,0);
        if (eyeAtGrade) {
          const forward = c.getWorldDirection(new T.Vector3());
          at = point(c.position.x+forward.x, c.position.y+forward.y, 0);
        }
        const y = project(at,c).y;
        if (y >= 0 && y <= height) {
          const labelY = clamp(y-13,15,height-22);
          if (eyeAtGrade) {
            poly([{x:0,y},{x:width,y}]); ctx.lineWidth=1.3; ctx.strokeStyle=gradeInk; ctx.stroke();
          }
          poly([{x:11,y:labelY},{x:11,y},{x:29,y}]);
          ctx.strokeStyle=gradeInk; ctx.lineWidth=1.5; ctx.stroke();
          label(text,57,labelY);
        } else label(text + (y < 0 ? ' · above view' : ' · below view'),85,y < 0 ? 16 : height-66);
        return;
      }
      let overModel = false;
      const hit = new T.Vector3();
      const positions = [[.2,.74],[.77,.74],[.18,.26],[.78,.26],[.48,.82],[.45,.17],[.1,.5],[.90,.5]];
      for (const [fx,fy] of positions) {
        const groundPoint = xyOnLevel({x:width*fx,y:height*fy},0,c);
        if (!groundPoint) continue;
        groundPoint.x = Math.round(groundPoint.x/grid.step)*grid.step;
        groundPoint.y = Math.round(groundPoint.y/grid.step)*grid.step;
        if (groundPoint.x < grid.minX || groundPoint.x > grid.maxX || groundPoint.y < grid.minY || groundPoint.y > grid.maxY) continue;
        const p = project(groundPoint,c);
        if (p.z < -1 || p.z > 1 || p.x < 12 || p.x > width-12 || p.y < 26 || p.y > height-48) continue;
        const ray = rayAt(p,c), distanceToGrade = groundPoint.distanceTo(ray.origin);
        if (!frameOnly() && solids.some(s => hitProgram(ray,s.box,hit) && hit.distanceTo(ray.origin) <= distanceToGrade+1e-5)) {
          overModel = true;
          continue;
        }
        // The leader lands on an actual visible grid intersection at Z=0.
        const dx = p.x < width/2 ? -1 : 1;
        const x = clamp(p.x+dx*54,48,width-48), y = p.y-14;
        if (handles.some(h=>Math.abs(h.x-x)<57 && Math.abs(h.y-y)<25)) continue;
        ctx.strokeStyle=gradeInk; ctx.lineWidth=1.2;
        poly([{x:p.x-3,y:p.y},{x:p.x+3,y:p.y}]); ctx.stroke();
        poly([{x:p.x,y:p.y+3},{x:p.x,y:p.y-3},{x:p.x+dx*9,y},{x,y}]); ctx.stroke();
        label(text,x,y);
        return;
      }
      const above = target.z < 0;
      const message = overModel ? ' · behind model' : above ? ' · above view' : ' · below view';
      label(text+message,91,above || overModel ? 16 : height-66);
    }

    function labels(c) {
      const used = [];
      const inOrder = solids.filter(s => !s.box.generated).sort((a,b) =>
        Number(b.box.id === state.selected) - Number(a.box.id === state.selected));
      for (const {box} of inOrder) {
        const at = project(point(box.x,box.y,box.z+box.height),c);
        if (at.z < -1 || at.z > 1 || at.x < 28 || at.y < 19 || at.x > width-28 || at.y > height-25) continue;
        const current = box.id === state.selected;
        if (!current && (pick(at,c)?.id !== box.id || width < 540)) continue;
        const base=Math.round(box.z*100)/100;
        const label = state.basementView&&current?box.name+' · base '+base+' ft':box.name; ctx.font='600 11px Chivo, Arial, sans-serif';
        const w = ctx.measureText(label).width + 12;
        if (!current && used.some(p => Math.abs(at.x-p.x) < (p.w+w)/2+5 && Math.abs(at.y-p.y)<23)) continue;
        used.push({x:at.x,y:at.y,w});
        pill(label,at.x,at.y,current?'#263c3e':'rgba(249,250,244,.94)',current?'#fff':'#263c3e',ctx.font);
      }
      return used;
    }

    // Keep the full-height core reservation legible behind rooms and framing.
    // Clip individual edges at the near plane and viewport before projecting a label.
    function coreEdge(a,b,c) {
      const direction=c.getWorldDirection(new T.Vector3());
      const da=a.clone().sub(c.position).dot(direction)-c.near;
      const db=b.clone().sub(c.position).dot(direction)-c.near;
      if(da<0&&db<0)return null;
      if(da<0)a=a.clone().lerp(b,da/(da-db));
      else if(db<0)b=b.clone().lerp(a,db/(db-da));
      const p=project(a,c),q=project(b,c);
      let lo=0,hi=1;
      for(const [v,d,max] of [[p.x,q.x-p.x,width],[p.y,q.y-p.y,height]]){
        if(Math.abs(d)<1e-7){if(v<0||v>max)return null;continue;}
        const x=-v/d,y=(max-v)/d;
        lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
        if(lo>hi)return null;
      }
      const screen=t=>({x:p.x+t*(q.x-p.x),y:p.y+t*(q.y-p.y)});
      return [screen(lo),screen(hi)];
    }

    function coreAnchors(c) {
      const anchors=[];
      for(const core of displayedCores){
        if(focusedCore&&(!core.pending||focusedCore.id!==core.id))continue;
        const top=core.footprint.map(([x,y])=>point(x,y,core.top));
        const base=core.footprint.map(([x,y])=>point(x,y,core.z));
        const rim=[],uprights=[],foot=[];
        for(let i=0;i<top.length;i++){
          const j=(i+1)%top.length;
          for(const [list,a,b] of [[rim,top[i],top[j]],[uprights,top[i],base[i]],[foot,base[i],base[j]]]){
            const line=coreEdge(a,b,c);if(line)list.push(line);
          }
        }
        const offscreen=!rim.length&&!uprights.length&&!foot.length;
        if(offscreen&&focusedCore)continue;
        const center=top.reduce((sum,p)=>sum.add(p),new T.Vector3()).divideScalar(top.length);
        let screen=project(center,c);
        if(offscreen){
          let vx=screen.x-width/2,vy=screen.y-height/2;
          if(screen.z>1){vx=-vx;vy=-vy;}
          const t=Math.min((width/2-44)/Math.max(1,Math.abs(vx)),(height/2-25)/Math.max(1,Math.abs(vy)));
          screen={x:clamp(width/2+vx*t,42,width-42),y:clamp(height/2+vy*t,20,height-20)};
        }else if(screen.z< -1||screen.z>1||screen.x<0||screen.x>width||screen.y<0||screen.y>height){
          // At close range the roof can be off-screen while the shaft still fills the view.
          const line=rim[0]||uprights[0]||foot[0];
          screen={x:(line[0].x+line[1].x)/2,y:(line[0].y+line[1].y)/2};
        }
        anchors.push({core,top,rim,uprights,foot,screen,offscreen});
      }
      return anchors;
    }

    function drawCoreOutlines(c,anchors) {
      ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
      function drawLines(lines,stroke,width,dash) {
        ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dash);
        ctx.beginPath();
        for(const [a,b] of lines){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}
        ctx.stroke();
      }
      for(const {core,top,rim,uprights,foot,offscreen} of anchors){
        if(offscreen)continue;
        const pending=!!core.pending,ink=pending?'#98602a':'#276a64';
        const roof=visiblePolygon(top,c);
        if(roof.length>2){
          poly(roof.map(p=>project(p,c)),true);
          ctx.fillStyle=pending?'rgba(189,127,54,.14)':'rgba(44,130,120,.14)';ctx.fill();
        }
        drawLines(foot.concat(uprights),'rgba(251,249,240,.64)',2.7,[]);
        drawLines(foot.concat(uprights),pending?'rgba(133,83,33,.87)':'rgba(31,97,90,.82)',1.35,[4,4]);
        drawLines(rim,'rgba(252,251,243,.84)',3.7,[]);
        drawLines(rim,ink,2,pending?[7,4]:[]);
      }
      ctx.restore();
    }

    function coreMarkers(anchors,roomLabels) {
      coreHits=[];
      if(focusedCore)return;
      const occupied=roomLabels.map(p=>({x:p.x,y:p.y,w:p.w+4,h:23}));
      for(const h of handles)occupied.push({x:h.x,y:h.y,w:29,h:29});
      const preview=!!state.corePreview;
      for(const {core,screen:at,offscreen} of anchors){
        const detail=offscreen?'Off screen':core.pending?'Reserved':preview?'preview':'',ink=core.pending?'#855122':'#275e59';
        ctx.save();ctx.font='600 11px Chivo, Arial, sans-serif';
        const w=Math.max(ctx.measureText(core.name).width,ctx.measureText(detail).width)+17,h=detail?30:22;
        const directions=[[-.7,-1],[.7,-1],[-1,-.15],[1,-.15],[-.6,1],[.6,1],[0,-1],[0,1]];
        let best,score=Infinity;
        for(const offset of [24,39,60,86,115])for(const [dx,dy] of directions){
          const x=clamp(at.x+dx*offset,w/2+4,width-w/2-4),y=clamp(at.y+dy*offset,h/2+5,height-h/2-7);
          let overlap=0;
          for(const r of occupied){
            const ix=(w+r.w)/2+4-Math.abs(x-r.x),iy=(h+r.h)/2+4-Math.abs(y-r.y);
            if(ix>0&&iy>0)overlap+=ix*iy;
          }
          const value=100*overlap+Math.hypot(x-at.x,y-at.y);
          if(value<score){score=value;best={x,y};}
        }
        const {x,y}=best,rect={x,y,w,h};
        occupied.push(rect);coreHits.push({...rect,id:core.id});
        const where={x:clamp(at.x,x-w/2,x+w/2),y:clamp(at.y,y-h/2,y+h/2)};
        ctx.strokeStyle=ink;ctx.lineWidth=1.4;poly([at,where]);ctx.stroke();
        ctx.fillStyle='white';ctx.beginPath();ctx.arc(at.x,at.y,2.8,0,2*Math.PI);ctx.fill();ctx.stroke();
        ctx.fillStyle=ink;ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,4);ctx.fill();
        ctx.lineWidth=1.2;ctx.strokeStyle='#fbf9f0';ctx.stroke();
        ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(core.name,x,y+(detail?-5:0));
        if(detail){ctx.font='10px Chivo, Arial, sans-serif';ctx.fillText(detail,x,y+6);}
        ctx.restore();
      }
    }

    function hitCoreLabel(p) {
      return coreHits.find(h=>Math.abs(p.x-h.x)<=h.w/2&&Math.abs(p.y-h.y)<=h.h/2);
    }

    function roofHandles(c,box) {
      const roofs=window.ProgramRoofs;
      if(!roofs || state.finished || state.mode!=='move' || !roofs.exposed(box,state.boxes))return;
      const outline=boxFootprint(box),levels=roofs.heights(box);
      const active=pointer?.h?.key==='roof'?pointer.h.index:(hoverRoofEdge??state.roofActiveIndex);
      if(Number.isInteger(active) && active%2===1) {
        const rim=roofs.mesh(box).rim,count=rim.length/4,start=Math.floor(active/2)*count;
        const edge=rim.slice(start,start+count).concat([rim[(start+count)%rim.length]]);
        const path=edge.map(p=>project(point(...p),c));
        if(path.every(p=>p.z>=-1&&p.z<=1)){
          ctx.save();ctx.lineCap='round';ctx.lineJoin='round';poly(path);
          ctx.lineWidth=5;ctx.strokeStyle='#4b3d24';ctx.stroke();ctx.lineWidth=2.8;ctx.strokeStyle='#ffc94b';ctx.stroke();ctx.restore();
        }
      }
      const center=project(point(box.x,box.y,box.z+box.height),c);
      for(let i=0;i<8;i++) {
        const index=Math.floor(i/2),a=outline[index],b=outline[(index+1)%4];
        const wx=i%2?(a[0]+b[0])/2:a[0],wy=i%2?(a[1]+b[1])/2:a[1];
        const vertex=point(wx,wy,box.z+levels[i]),anchor=project(vertex,c);
        if(anchor.z < -1 || anchor.z>1 || anchor.x<0 || anchor.x>width || anchor.y<0 || anchor.y>height)continue;
        const along=project(vertex.clone().addScaledVector(worldAxes[2],8),c);
        const delta=Math.hypot(along.x-anchor.x,along.y-anchor.y);
        const dx=delta>.8?(along.x-anchor.x)/delta:0,dy=delta>.8?(along.y-anchor.y)/delta:-1;
        const ang=Math.atan2(anchor.y-center.y,anchor.x-center.x);
        const candidates=[{x:anchor.x,y:anchor.y}];
        for(const dist of [18,31,46,62]) for(const da of [0,.65,-.65,1.3,-1.3,Math.PI]){
          const x=clamp(anchor.x+Math.cos(ang+da)*dist,15,width-15);
          const y=clamp(anchor.y+Math.sin(ang+da)*dist,14,height-14);
          candidates.push({x,y});
        }
        const grip=candidates.find(q=>handles.every(h=>Math.hypot(h.x-q.x,h.y-q.y)>25))||candidates[0];
        const {x,y}=grip,label=(i%2?'E':'C')+(index+1);
        ctx.save();ctx.strokeStyle='#496967';ctx.lineWidth=1;poly([anchor,grip]);ctx.stroke();
        ctx.beginPath();ctx.arc(anchor.x,anchor.y,2.3,0,Math.PI*2);ctx.fillStyle='#385b58';ctx.fill();
        ctx.beginPath();ctx.roundRect(x-9.5,y-7.3,19,14.6,i%2?5:2);ctx.fillStyle=i===active && i%2?'#77591e':i%2?'#477774':'#2f5b58';
        ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#f9faf4';ctx.stroke();
        ctx.font='bold 9px Chivo, Arial, sans-serif';ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x,y+.2);ctx.restore();
        handles.push({key:'roof',index:i,x,y,axis:2,direction:worldAxes[2],center:vertex,dx,dy,axial:view==='Top'||delta<.8});
      }
    }

    function drawHandles(c) {
      handles = [];
      const active=displayedCores.find(core=>core.id===state.selectedCoreId);
      if(active && (!focusedCore||focusedCore.id===active.id)){
        const b=coreBox(active),center=project(point(b.x,b.y,active.top),c);
        if(center.z< -1||center.z>1||center.x<0||center.x>width||center.y<0||center.y>height)return;
        const corner=b.footprint.map(([x,y])=>project(point(x,y,active.top),c)).sort((a,b)=>b.x-a.x)[0];
        const knobs=[
          {key:'coreMove',label:'XY',x:center.x,y:center.y},
          {key:'coreRotate',label:'R',x:clamp(corner.x+24,15,width-15),y:clamp(corner.y-12,15,height-15)}
        ];
        ctx.save();ctx.strokeStyle='#245751';ctx.lineWidth=1.6;ctx.setLineDash([3,3]);poly([center,knobs[1]]);ctx.stroke();ctx.setLineDash([]);
        for(const h of knobs){
          ctx.fillStyle='#255e59';ctx.beginPath();ctx.arc(h.x,h.y,11.5,0,Math.PI*2);ctx.fill();
          ctx.strokeStyle='#fff';ctx.lineWidth=1.8;ctx.stroke();ctx.font='bold 10px Chivo, Arial, sans-serif';
          ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(h.label,h.x,h.y+.3);
          handles.push({...h,core:active.id});
        }
        ctx.restore();return;
      }
      if (state.mode === 'stack' || frameOnly() || focusedCore || bothCores) return;
      const box = state.boxes.find(item => item.id === state.selected);
      if (!box || box.generated || (state.basementView && box.z>=-1e-6)) return;
      const center = point(box.x, box.y, box.z + box.height);
      const base = project(center,c);
      const leftBase = boxCorners(box).slice(0,4).sort((a,b) => {
        const p=project(a,c),q=project(b,c);return Math.abs(p.x-q.x)>.1?p.x-q.x:q.y-p.y;
      })[0];
      const axes=boxAxes(box);
      const edges = [center.clone().addScaledVector(axes[0],box.length/2),
                     center.clone().addScaledVector(axes[1],box.width/2),leftBase,center];
      for (let i=0; state.mode!=='rotate' && i<handleStyles.length; i++) {
        const info=handleStyles[i];
        const axis=Math.min(2,i);
        if((state.basementView && axis===2)||(info.key==='height' && box.heightLocked))continue;
        const anchor = project(edges[i],c);
        const along = project(edges[i].clone().addScaledVector(axes[axis],Math.max(8,distance*.035)),c);
        let dx = along.x-anchor.x, dy = along.y-anchor.y;
        const len = Math.hypot(dx,dy), axial = len < .8 || (view === 'Top' && axis === 2);
        if (axial) { dx=0;dy=axis===1?1:-1; }
        else { dx/=len;dy/=len; }
        const fromCenter = Math.hypot(anchor.x-base.x,anchor.y-base.y);
        const lead = Math.max(axis===2?43:23,57-fromCenter);
        let x=clamp(anchor.x+dx*lead,17,width-17),y=clamp(anchor.y+dy*lead,16,height-16);
        // Elevation moves the entire box. Its grip sits outside the left base corner;
        // the height grip stays above the roof and changes only that upper face.
        if(info.key==='z'){x=clamp(anchor.x-27,17,width-17);y=clamp(anchor.y-18,16,height-16);}
        if(handles.some(h=>Math.hypot(x-h.x,y-h.y)<31)){
          const candidates=[[0,-34],[-34,0],[34,0],[0,34],[-40,-24],[40,-24]];
          const clear=candidates.map(([ox,oy])=>({x:clamp(x+ox,17,width-17),y:clamp(y+oy,16,height-16)}))
            .find(p=>handles.every(h=>Math.hypot(p.x-h.x,p.y-h.y)>31));
          if(clear){x=clear.x;y=clear.y;}
        }
        poly([anchor,{x,y}]);ctx.strokeStyle=info.color;ctx.lineWidth=1.7;ctx.stroke();
        ctx.fillStyle=info.color;ctx.strokeStyle='#f9faf4';ctx.lineWidth=2.3;ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.fillStyle='white';ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='bold 11px Chivo, Arial, sans-serif';ctx.fillText(info.label,x,y+.2);
        handles.push({axis,key:info.key,x,y,dx,dy,axial,direction:axes[axis],center:edges[i]});
      }
      // Put the yaw grip outside a roof corner, clear of the dimension handles.
      const roof=boxCorners(box).slice(4).map(p=>project(p,c));
      const choices=roof.map((anchor,index)=>{
        let dx=anchor.x-base.x,dy=anchor.y-base.y;
        const d=Math.hypot(dx,dy)||1;
        const x=clamp(anchor.x+28*dx/d,17,width-17),y=clamp(anchor.y+28*dy/d,16,height-16);
        const clearance=Math.min(...handles.map(h=>Math.hypot(h.x-x,h.y-y)));
        return {x,y,anchor,index,clearance};
      }).sort((a,b)=>Math.min(66,b.clearance)-Math.min(66,a.clearance) || b.x-a.x);
      const {x,y,anchor,index}=choices.find(q=>q.index===pointer?.h?.corner) || choices[0];
      ctx.save();ctx.strokeStyle='#315d68';ctx.lineWidth=1.6;ctx.setLineDash([3,2]);
      poly([anchor,{x,y}]);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#315d68';ctx.strokeStyle='#f9faf4';ctx.lineWidth=2.3;
      ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='white';ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='bold 11px Chivo, Arial, sans-serif';
      ctx.fillText('R',x,y+.2);ctx.restore();handles.push({key:'rotate',corner:index,x,y});
      if(!state.basementView)roofHandles(c,box);

    }

    function ghostOutline(c) {
      if (!ghost) return;
      const box = { ...ghost.box, x:ghost.x, y:ghost.y, z:ghost.z };
      const ps = boxCorners(box).map(p=>project(p,c));
      const ink=ghost.blocked?'#962f32':'#385d51';
      ctx.save();ctx.setLineDash(ghost.blocked?[3,4]:[6,4]);ctx.lineWidth=2;ctx.strokeStyle=ink;
      for(let n=0;n<8;n++) for(const b of [1,2,4]) if((n&b)===0){poly([ps[n],ps[n|b]]);ctx.stroke();}
      if(ghost.blocked){
        ctx.setLineDash([]);poly([ps[4],ps[7]]);ctx.stroke();poly([ps[5],ps[6]]);ctx.stroke();
      }
      ctx.restore();
      const at=project(point(box.x,box.y,box.z+box.height),c);
      pill(ghost.label,at.x,at.y-16,ink,'white','600 12px Chivo, Arial, sans-serif');
    }

    function contactPatch(box,lock) {
      const {axis,normal,plane}=lock, other=lock.target?.box;
      if (axis===2) {
        let patch=boxFootprint(box).map(([x,y])=>point(x,y,plane));
        if (other) for (const n of boxAxes(other).slice(0,2)) {
          const [min,max]=spanAlong(other,n);
          patch=clipPolygon(patch,patch.map(p=>n.dot(p)-min));
          patch=clipPolygon(patch,patch.map(p=>max-n.dot(p)));
        }
        return patch;
      }
      const tangent=boxAxes(box)[1-axis];
      function overlap(n) {
        const a=spanAlong(box,n), b=other?spanAlong(other,n):a;
        return [Math.max(a[0],b[0]),Math.min(a[1],b[1])];
      }
      const u=overlap(tangent),v=overlap(worldAxes[2]);
      if (u[0]>u[1]+1e-6||v[0]>v[1]+1e-6) return [];
      return [[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>
        normal.clone().multiplyScalar(plane).addScaledVector(tangent,u[i]).addScaledVector(worldAxes[2],v[j]));
    }

    function drawSnapGuides(c) {
      if (!pointer?.moved || ghost?.blocked) return;
      if (pointer.blocked) {
        pill('Contact limit',12,19,'#7c3f36','#fff','600 11px Chivo, Arial, sans-serif');
        return;
      }
      if (pointer.kind==='rotate') {
        const box=state.boxes.find(b=>b.id===pointer.b.id);
        if (box) pill('Rotation · '+Number((box.rotation||0).toFixed(1))+'°',12,19,
          '#263c3e','#fff','600 11px Chivo, Arial, sans-serif');
        return;
      }
      const locks=pointer.locks?.filter(Boolean);
      if (!locks?.length) return;
      const box=ghost?{...ghost.box,x:ghost.x,y:ghost.y,z:ghost.z}:
        state.boxes.find(b=>b.id===pointer.b.id);
      if (!box) return;
      for (const lock of locks) {
        const ps=contactPatch(box,lock).map(q=>project(q,c));
        if (ps.length<2) continue;
        ctx.save();poly(ps,true);
        ctx.fillStyle='rgba(255,201,75,.22)';ctx.fill();
        ctx.strokeStyle='#5e3825';ctx.lineWidth=3;ctx.stroke();
        ctx.strokeStyle='#ffc94b';ctx.lineWidth=1.5;ctx.setLineDash([5,3]);ctx.stroke();ctx.restore();
      }
      const names=locks.map(lock=>['end','side','Z'][lock.axis]).join(' + ');
      pill('Face snap · '+names,12,19,'#263c3e','#fff','600 11px Chivo, Arial, sans-serif');
    }

    function orientation(c, step) {
      const origin = {x:39,y:height-35}, ref=project(target,c);
      const sample=worldPerPixel(c,target)*32;
      for(let k=0;k<3;k++){
        const q=project(target.clone().addScaledVector(worldAxes[k],sample),c);
        const dx=q.x-ref.x,dy=q.y-ref.y;
        if(Math.hypot(dx,dy)<3)continue;
        const s=22/Math.max(32,Math.hypot(dx,dy));
        const tip={x:origin.x+dx*s,y:origin.y+dy*s};
        ctx.strokeStyle=handleStyles[k].color;ctx.lineWidth=1.6;poly([origin,tip]);ctx.stroke();
        ctx.fillStyle=handleStyles[k].color;ctx.font='600 9px Chivo, Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(k===1?'Y / N':axisNames[k],origin.x+dx*s*1.46,origin.y+dy*s*1.46);
      }
      ctx.fillStyle='#4a6163';ctx.font='11px Chivo, Arial, sans-serif';ctx.textAlign='right';ctx.textBaseline='bottom';ctx.fillText(view+(view==='Front'?'':' · '+step+' ft grid'), width-11,height-8);
    }

    function aboveGradeOutlines(c) {
      // A dashed plan footprint locates the floor above without intercepting clicks.
      ctx.save();ctx.lineJoin='round';ctx.setLineDash([6,5]);
      for(const b of state.boxes){
        if(b.generated || b.z < -1e-6)continue;
        const ring=visiblePolygon(boxFootprint(b).map(([x,y])=>point(x,y,0)),c);
        if(ring.length<3)continue;
        poly(ring.map(p=>project(p,c)),true);
        ctx.strokeStyle='#f9faf4';ctx.lineWidth=3.3;ctx.stroke();
        ctx.strokeStyle='#334f51';ctx.lineWidth=1.6;ctx.stroke();
      }
      ctx.restore();
    }

    function dragPlane(box) { return state.basementView ? box.z+box.height : box.z; }

    function draw() {
      frame=0;
      if(disposed||!syncSize()||!ctx)return;
      if(!fitted&&solids.length)fit();
      ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      const wash = ctx.createLinearGradient(0,0,0,height);
      wash.addColorStop(0,'#eceee8'); wash.addColorStop(1,'#dce0d9');
      ctx.fillStyle=wash;ctx.fillRect(0,0,width,height);
      const c=camera(),grid=ground(c);
      const studying=!state.basementView && frameLayer && state.structure && state.structureView!=='program';
      const detailed=frameLayer && (coreParts.length || focusedCore || bothCores || solids.some(s=>s.shaped));
      if (studying || detailed) {
        const combined=!!studying&&!frameOnly();
        let focus=bothCores?{allCores:true,centers:Object.fromEntries(displayedCores.map(core=>[core.id,coreCenter(core)]))}:null;
        if(focusedCore){
          const p=focusedCore.footprint,n=p.length;
          focus={id:focusedCore.id,x:p.reduce((a,b)=>a+b[0],0)/n,y:p.reduce((a,b)=>a+b[1],0)/n};
        }
        if(!studying && !focus && !state.basementView && view==='Perspective' && c.position.z>0)shadows(c,worldAxes[2],0);
        frameLayer.draw(ctx,c,width,height,pixelRatio,combined,!studying,focus,state.showBracing!==false,state.bracingFocus);
        if (!focus&&state.gridLineGuide) window.drawProgramGridLineGuide?.(ctx,state.gridLineGuide,
          xyz=>project(point(...xyz),c));

        if(bothCores)pill('Core A and Core B · stairs and elevators',12,19,'#385b58','#fff','600 11px Chivo, Arial, sans-serif');
        if(focusedCore){
          const status=focusedCore.stairUnresolved?' · reserved · check stair heights':focusedCore.pending?' · reserved · check floor access':' · stair and elevator';
          pill(focusedCore.name+status,12,19,focusedCore.pending?'#855122':'#385b58','#fff','600 11px Chivo, Arial, sans-serif');
          for(const [title,poly] of [[focusedCore.stairUnresolved?'Stair zone':'Stair',focusedCore.stair?.footprint],['Elevator',focusedCore.elevator?.footprint]]){
            if(!poly?.length)continue;
            const n=poly.length,at=project(point(poly.reduce((s,p)=>s+p[0],0)/n,poly.reduce((s,p)=>s+p[1],0)/n,focusedCore.top),c);
            pill(title,at.x,at.y-15,'rgba(249,250,244,.96)','#345957','600 10px Chivo, Arial, sans-serif');
          }
        }
      } else {
        if (!state.basementView && view !== 'Front' && c.position.z > 0) shadows(c,worldAxes[2],0);
        orderedFaces(surfaceFaces(c),c.position,f=>face(f,c));
      }
      if(state.basementView)aboveGradeOutlines(c);
      const anchors=coreAnchors(c);
      drawCoreOutlines(c,anchors);
      const roomLabels=focusedCore||bothCores||frameOnly()?[]:labels(c);
      drawHandles(c);ghostOutline(c);orientation(c,grid.step);gradeLabel(c,grid);drawSnapGuides(c);
      coreMarkers(anchors,roomLabels);
      if(state.basementView)pill('Basement view · grade Z = 0 ft',width/2,15,'#385b58','#fff','600 11px Chivo, Arial, sans-serif');
    }

    function schedule() { if(!disposed&&!frame)frame=requestAnimationFrame(draw); }
    function local(e){const rect=canvas.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top};}
    function hitHandle(p, isTouch) {
      return handles.filter(h=>Math.hypot(p.x-h.x,p.y-h.y)<(isTouch?21:15))
        .sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0];
    }

    function coordinateOnAxis(p, h, c) {
      const ray=rayAt(p,c),axis=h.direction,a=axis.dot(ray.direction),denom=1-a*a;
      if(denom<.0005||h.axial)return null;
      const w=ray.origin.clone().sub(h.center);
      return (w.dot(axis)-a*w.dot(ray.direction))/denom;
    }

    function pan(dx,dy,c) {
      const factor=worldPerPixel(c,target);
      const right=new T.Vector3().setFromMatrixColumn(c.matrixWorld,0);
      const up=new T.Vector3().setFromMatrixColumn(c.matrixWorld,1);
      target.addScaledVector(right,-dx*factor).addScaledVector(up,dy*factor);
    }

    function rotate(dx,dy) {
      yaw-=dx*.008;
      pitch=clamp(pitch+dy*.007,-1.27,1.45);
    }

    function snapBox(g,raw,requested,e,resizeAxis,support) {
      const box={...raw};
      if (e.altKey || state.snap===false) {g.locks=[];return box;}
      const local=boxAxes(raw);
      const center=point(raw.x,raw.y,raw.z+raw.height/2), screen=project(center,g.c);
      const front=view==='Front' && !resizeAxis && requested.includes(0);
      const axes=front ? [0,1,...requested.filter(i=>i===2)] : requested;
      function capture(direction) {
        const q=project(center.clone().add(direction),g.c);
        const pixels=Math.hypot(q.x-screen.x,q.y-screen.y);
        const units=pixels>.15?1/pixels:worldPerPixel(g.c,center);
        return Math.min(2.5,(e.pointerType==='touch'?10:7)*units);
      }
      const tolerances=local.map((normal,i) => !axes.includes(i) ? 0 :
        front&&i<2 ? Math.abs(normal.x)*capture(worldAxes[0]) : capture(normal));
      const targets=solids.filter(s=>!s.box.generated&&!g.exclude.has(s.box.id));
      const previous=g.locks;g.locks=[];
      const candidates=[];
      for (const axis of axes) {
        if (tolerances[axis]<1e-6) continue;
        const lock=nearestFace(axis,raw,targets,tolerances,previous?.[axis],resizeAxis?['max']:['min','max']);
        if (lock) candidates.push(lock);
      }
      if (front) {
        const planar=candidates.filter(l=>l.axis<2);
        planar.sort((a,b)=>Number(previous?.[b.axis]?.key===b.key)-Number(previous?.[a.axis]?.key===a.key) ||
          a.distance/Math.abs(a.normal.x)-b.distance/Math.abs(b.normal.x));
        if (planar.length>1) candidates.splice(candidates.indexOf(planar[1]),1);
      }
      for (const lock of candidates) {
        const {axis,normal,delta}=lock;
        if (resizeAxis) {
          const value=raw[resizeAxis]+delta*(axis===2?1:2);
          if (value<.01) continue;
          box[resizeAxis]=value;
        } else if (axis===2) box.z+=delta;
        else {
          const x=box.x+(front?delta/normal.x:normal.x*delta);
          const y=box.y+(front?0:normal.y*delta);
          if (support && !footprintsMeet({...box,x,y},support,-1e-5)) continue;
          box.x=x;box.y=y;
        }
        g.locks[axis]=lock;
      }
      return box;
    }

    function bearing(p,g) {
      const z=g.b.z+g.b.height;
      const onRoof=xyOnLevel(p,z,g.c);
      if (onRoof) return Math.atan2(onRoof.y-g.b.y,onRoof.x-g.b.x)*180/Math.PI;
      const center=project(point(g.b.x,g.b.y,z),g.c);
      return Math.atan2(center.y-p.y,p.x-center.x)*180/Math.PI;
    }

    function dragRotation(p,g,e) {
      const nextBearing=bearing(p,g);
      // atan2 jumps from +180 to -180. Accumulate each signed pointer motion
      // so the collision sweep always follows the path taken by the student.
      const step=g.slideRotate?(p.x-g.priorRotateX)*.7:
        ((nextBearing-g.priorBearing+540)%360)-180;
      g.priorBearing=nextBearing;g.priorRotateX=p.x;
      g.freeAngle+=step;
      let angle=g.freeAngle;
      if (!e.altKey && state.snap!==false) {
        const references=[0,...solids.filter(s=>!s.box.generated&&!g.exclude.has(s.box.id)).map(s=>s.box.rotation||0)];
        const candidates=references.map(a=>a+90*Math.round((angle-a)/90));
        candidates.sort((a,b)=>Math.abs(a-angle)-Math.abs(b-angle));
        const nearest=candidates[0];
        if (g.angleLock!=null && Math.abs(g.angleLock-angle)<=5) angle=g.angleLock;
        else if (Math.abs(nearest-angle)<=3) angle=g.angleLock=nearest;
        else g.angleLock=null;
      } else g.angleLock=null;
      const accepted=g.core?api.rotateCore?.(g.b.id,angle):api.rotate(g.b.id,angle,{turn:angle-g.appliedAngle});
      g.appliedAngle=angle;
      contactResult(g,p,accepted);
    }

    function contactResult(g,p,accepted) {
      g.blocked=accepted===false;
      if (!g.blocked) return;
      // Reanchor after clipping: reversing or dragging along the obstacle
      // immediately moves the accepted box, even after a long pointer jump.
      const core=g.core&&displayedCores.find(c=>c.id===g.b.id);
      const current=core?coreBox(core):state.boxes.find(b=>b.id===g.b.id);
      if (!current) return;
      g.b={...current};g.start=p;g.locks=[];
      if (g.kind==='move') g.initialXY=xyOnLevel(p,g.core?current.top:dragPlane(current),g.c);
      if (g.kind==='handle') {
        g.initialAxis=coordinateOnAxis(p,g.h,g.c);
        if(g.h.key==='roof')g.roofStartHeight=window.ProgramRoofs.heights(current)[g.h.index];
      }
      if (g.kind==='rotate') {
        g.freeAngle=g.appliedAngle=current.rotation||0;
        g.angleLock=null;
      }
    }

    function movingFamily(id) {
      const family = new Set([id]);
      // Relocating a stacked parent also moves all of its descendants.
      for (const member of family) for (const {box} of solids) {
        if (box.parent === member) family.add(box.id);
      }
      return family;
    }

    function finishTransaction() {
      if(pointer?.transaction){pointer.transaction=false;api.end?.();}
    }

    function beginBoxInteraction(g) {
      if(!g.b)return;
      if(g.core)api.selectCore?.(g.b.id);
      else if(['rotate','move','stack'].includes(g.kind))api.select(g.b.id);
    }

    function start(e) {
      if(disposed||e.button>2)return;
      canvas.focus({preventScroll:true});e.preventDefault();
      const p=local(e);
      try{canvas.setPointerCapture(e.pointerId);}catch{}
      if(e.pointerType==='touch')touches.set(e.pointerId,p);
      if(touches.size===2){
        finishTransaction();pointer=null;ghost=null;
        const [a,b]=[...touches.values()];
        gesture={distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
        schedule();return;
      }
      if(pointer||gesture)return;
      const c=camera(),h=hitHandle(p,e.pointerType==='touch'),hit=pick(p,c);
      const marker=e.button===0&&!e.shiftKey&&!h?hitCoreLabel(p):null;
      const core=h?.core?displayedCores.find(item=>item.id===h.core):
        (!h&&!marker&&api.selectCore?pickCore(p,c,hit):null);
      const nav=e.button!==0||e.shiftKey||(!h&&!hit&&!core);
      const camKind=e.shiftKey||e.button===1||view!=='Perspective'?'pan':'orbit';
      const kind=nav?camKind:core?((h?.key==='coreRotate'||!h&&state.mode==='rotate')?'rotate':'move'):
        h?(h.key==='rotate'?'rotate':'handle'):state.mode;
      const b=(!nav&&core)?coreBox(core):(!nav&&h)?state.boxes.find(x=>x.id===state.selected):hit;
      pointer={id:e.pointerId,start:p,last:p,kind,b:b?{...b}:null,core:!!core&&!nav,h,c,marker,moved:false,transaction:false};
      if(b)pointer.exclude=movingFamily(b.id);
      if(kind==='handle'){
        pointer.initialAxis=coordinateOnAxis(p,h,c);
        if(h.key==='roof')pointer.roofStartHeight=window.ProgramRoofs.heights(b)[h.index];
      }
      if(kind==='rotate'){
        const center=project(point(b.x,b.y,b.z+b.height),c);
        const middle=project(point(b.x,b.y,b.z+b.height/2),c);
        pointer.slideRotate=view==='Front'||[center,middle].some(q=>Math.hypot(q.x-p.x,q.y-p.y)<14);
        pointer.priorBearing=bearing(p,pointer);pointer.priorRotateX=p.x;
        pointer.freeAngle=pointer.appliedAngle=b.rotation||0;
      }
      if((kind==='move'||kind==='stack')&&b){
        pointer.initialXY=xyOnLevel(p,pointer.core?b.top:dragPlane(b),c);
        if (kind === 'stack') pointer.anchor = hitProgram(rayAt(p,c),b,new T.Vector3());
      }
      if(!marker)beginBoxInteraction(pointer);
      canvas.style.cursor=marker?'pointer':kind==='orbit'||kind==='move'?'grabbing':kind==='pan'?'move':'crosshair';
    }

    function hover(p,isTouch) {
      if(isTouch)return;
      const h=hitHandle(p,false),edge=h?.key==='roof'&&h.index%2?h.index:null;
      if(hoverRoofEdge!==edge){hoverRoofEdge=edge;schedule();}
      canvas.style.cursor=h?(h.axis===2?'ns-resize':'crosshair'):hitCoreLabel(p)?'pointer':pick(p,camera())?(state.mode==='move'?'grab':'crosshair'):'grab';
    }

    function move(e) {
      const p=local(e);
      if(touches.has(e.pointerId))touches.set(e.pointerId,p);
      if(gesture&&touches.size===2){
        const [a,b]=[...touches.values()],d=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
        pan(m.x-gesture.mid.x,m.y-gesture.mid.y,camera());zoom=clamp(zoom*d/gesture.distance,.12,15);gesture={distance:d,mid:m};schedule();return;
      }
      const g=pointer;
      if(!g||g.id!==e.pointerId){hover(p,e.pointerType==='touch');return;}
      const dx=p.x-g.last.x,dy=p.y-g.last.y;
      if(!g.moved&&Math.hypot(p.x-g.start.x,p.y-g.start.y)<3)return;
      if(g.marker&&!g.moved)beginBoxInteraction(g);
      g.moved=true;g.last=p;
      if(!g.transaction&&['handle','move','stack','rotate'].includes(g.kind)){api.begin?.('drag');g.transaction=true;}
      if(g.kind==='orbit')rotate(dx,dy);
      if(g.kind==='pan')pan(dx,dy,camera());
      if(g.kind==='rotate')dragRotation(p,g,e);
      if(g.kind==='handle'){
        const h=g.h;const now=coordinateOnAxis(p,h,g.c);
        const delta=now!==null&&g.initialAxis!==null?now-g.initialAxis:
          ((p.x-g.start.x)*h.dx+(p.y-g.start.y)*h.dy)*worldPerPixel(g.c,h.center);
        if(h.key==='roof'){
          contactResult(g,p,api.roof(g.b.id,h.index,Math.max(.1,g.roofStartHeight+delta)));
        } else if (h.key === 'z') {
          const next = snapBox(g,{...g.b,z:g.b.z+delta},[2],e);
          contactResult(g,p,api.elevate(g.b.id,next.z));
        } else {
          const value = Math.max(.1,g.b[h.key]+delta*(h.key === 'height' ? 1 : 2));
          const raw = {...g.b,[h.key]:value};
          if (h.key === 'length') raw.width = raw.area / value;
          if (h.key === 'width') raw.length = raw.area / value;
          const next = snapBox(g,raw,[h.axis],e,h.key);
          contactResult(g,p,api.resize(g.b.id,h.key,next[h.key]));
        }
      }
      if(g.kind==='move'||g.kind==='stack'){
        const found=xyOnLevel(p,g.core?g.b.top:dragPlane(g.b),g.c), units=worldPerPixel(g.c,target);
        const x=found&&g.initialXY?g.b.x+found.x-g.initialXY.x:g.b.x+(p.x-g.start.x)*units;
        const y=found&&g.initialXY?g.b.y+found.y-g.initialXY.y:g.b.y;
        if(g.core){
          contactResult(g,p,api.moveCore?.(g.b.id,x,y));
        }else if(g.kind==='move'){
          const front = view === 'Front';
          const z = front&&!state.basementView ? g.b.z-(p.y-g.start.y)*units : g.b.z;
          const axes=front?(state.basementView?[0]:[0,2]):[0,1];
          const next = snapBox(g,{...g.b,x,y,z},axes,e);
          contactResult(g,p,api.move(g.b.id,next.x,next.y,next.z));
        } else {
          const dest = pick(p,g.c,g.exclude);
          const z = dest ? dest.z+dest.height : 0;
          const hit = dest ? hitProgram(rayAt(p,g.c),dest,new T.Vector3()) : xyOnLevel(p,z,g.c);
          const raw = {...g.b,x,y,z};
          if (hit && g.anchor) {
            raw.x = hit.x + g.b.x-g.anchor.x;
            raw.y = hit.y + g.b.y-g.anchor.y;
          }
          if (dest && !footprintsMeet(raw,dest,-1e-5)) {
            // Both picked points can be on opposed vertical faces. In Stack
            // mode move that edge-only contact one screen pixel onto the roof.
            const dx=dest.x-raw.x,dy=dest.y-raw.y;
            const travel=Math.min(1,units/Math.max(Math.hypot(dx,dy),1e-8));
            raw.x+=dx*travel;raw.y+=dy*travel;
          }
          const next = snapBox(g,raw,view === 'Front' ? [0] : [0,1],e,null,dest);
          const target=dest?.id??null;
          const blocked=api.canStack?.(g.b.id,target,{x:next.x,y:next.y})===false;
          ghost = {box:g.b,x:next.x,y:next.y,z,target,blocked,
            label:blocked?'Blocked · occupied space':dest?'Stack on '+dest.name:'Place at grade'};
        }
      }
      schedule();
    }

    function release(e) {
      touches.delete(e.pointerId);
      if(gesture) {
        if(touches.size===0)gesture=null;
        schedule();return;
      }
      const g=pointer;if(!g||e.pointerId!==g.id)return;
      const complete=e.type==='pointerup';
      const inspect=complete&&!g.moved&&g.marker&&hitCoreLabel(local(e))?.id===g.marker.id;
      if(complete&&g.kind==='stack'&&g.moved&&ghost) {
        api.stack(g.b.id,ghost.target,{x:ghost.x,y:ghost.y});
      }
      finishTransaction();pointer=null;ghost=null;
      if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);
      if(inspect){
        if(api.onCoreInspectRequest)api.onCoreInspectRequest(g.marker.id);
        else fit(g.marker.id);
      }
      canvas.style.cursor='grab';schedule();
    }

    function navigate(action) {
      if(action==='zoom-in')zoom=clamp(zoom*1.22,.12,15);
      else if(action==='zoom-out')zoom=clamp(zoom/1.22,.12,15);
      else if(action==='orbit-left'||action==='orbit-right'){
        if(view!=='Perspective')setView('Perspective');
        rotate(action==='orbit-left'?-34:34,0);
      }
      schedule();
    }

    function setView(name){
      if(!['Perspective','Top','Front'].includes(name))return;
      view=name;syncSize();fit(bothCores?'all':focusedCore?.id);schedule();
    }

    function key(e) {
      if(e.key==='Home'||e.key.toLowerCase()==='f')fit();
      else if(e.key==='+'||e.key==='=')navigate('zoom-in');
      else if(e.key==='-')navigate('zoom-out');
      else if(e.key.startsWith('Arrow')){
        const dx=e.key==='ArrowLeft'?-20:e.key==='ArrowRight'?20:0,dy=e.key==='ArrowUp'?-16:e.key==='ArrowDown'?16:0;
        if(e.shiftKey||view!=='Perspective')pan(dx,dy,camera());else rotate(dx,dy);
      }else return;
      e.preventDefault();schedule();
    }

    function wheel(e) {
      e.preventDefault();
      zoom=clamp(zoom*Math.exp(-e.deltaY*(e.deltaMode===1?.042:.00165)),.12,15);
      schedule();
    }

    const events=[['pointerdown',start],['pointermove',move],['pointerup',release],
      ['pointerleave',()=>{if(hoverRoofEdge!==null){hoverRoofEdge=null;schedule();}}],['pointercancel',release],['lostpointercapture',release],['wheel',wheel,{passive:false}],
      ['contextmenu',e=>e.preventDefault()],['keydown',key]];
    events.forEach(([n,f,o])=>canvas.addEventListener(n,f,o));
    const observer=new ResizeObserver(schedule);observer.observe(holder);
    return {
      update(next) {
        // Restoring or revising a layout can reuse core IDs at new locations.
        const cutChanged=!!next.basementView!==!!state.basementView;
        // Core pose edits update the derived layout on every drag frame. Keep the
        // camera fixed while editing so the model follows the pointer in world space.
        const coreEdit=!!(next.selectedCoreId&&next.selectedCoreId===state.selectedCoreId);
        const exitFocus=!!(focusedCore||bothCores) && (cutChanged || (!coreEdit&&(
          next.coreLayout!==state.coreLayout || next.corePreview!==state.corePreview ||
          next.selected!==state.selected || next.boxes.some((b,i)=>{const prev=state.boxes[i];return !prev||['id','x','y','z','length','width','height','rotation'].some(k=>prev[k]!==b[k]);}))));
        if(next.selected!==state.selected)hoverRoofEdge=null;
        state=next;
        const layout=state.coreLayout;
        const cores=[...(layout?.cores||[])];
        for(const core of layout?.reservations||[])if(!cores.some(other=>other.id===core.id))cores.push(core);
        displayedCores=state.basementView?cores.filter(core=>core.z < -1e-6).map(core=>({...core,top:Math.min(core.top,0)})):cores;
        if(focusedCore)focusOn(exitFocus?null:displayedCores.find(core=>core.id===focusedCore.id));
        const allCoreParts=makeCoreParts(cores);
        coreParts=state.basementView?allCoreParts.filter(p=>p.z < -1e-6).map(p=>({...p,height:Math.min(p.height,-p.z)})):allCoreParts;
        const boxes=state.basementView?state.boxes.filter(b=>b.z < -1e-6):state.boxes;
        if(frameOnly()||focusedCore)handles=[];
        solids=boxes.map(box=>{
          const shaped=!!window.ProgramRoofs?.profiled(box);
          const fitPoints=shaped?window.ProgramRoofs.mesh(box).triangles.flat().map(p=>point(...p)).concat(boxCorners(box).slice(0,4)):null;
          return {box,shaped,fitPoints,bounds:fitPoints?new T.Box3().setFromPoints(fitPoints):extents(box)};
        });
        forms=boxes.flatMap(owner=>physicalParts(owner,boxes,!!coreParts.length).map(box=>({box,owner,geometry:prismGeometry(box)})));
        const structure=state.basementView?null:state.structure;
        const raster=!!structure || !!coreParts.length || solids.some(s=>s.shaped);
        frameLayer?.update(structure,boxes,boxFootprint,{forms,raster,details:coreParts,coreCenters:Object.fromEntries(displayedCores.map(core=>[core.id,coreCenter(core)]))});
        shadowPlanes.clear();
        if(cutChanged||exitFocus){syncSize();fit();}
        schedule();
      },
      fit(){syncSize();fit();},focusCores(){syncSize();fit('all');},focusCore(id){syncSize();fit(id);},focusBracing(id){syncSize();fit(null,id);},setView,navigate,
      destroy(){finishTransaction();disposed=true;observer.disconnect();cancelAnimationFrame(frame);frameLayer?.dispose();
        shadowPlanes.clear();solids=[];forms=[];coreParts=[];canvas.width=canvas.height=1;
        events.forEach(([n,f,o])=>canvas.removeEventListener(n,f,o));holder.replaceChildren();}
    };
  }
  window.createMassingView=createMassingView;
})();
