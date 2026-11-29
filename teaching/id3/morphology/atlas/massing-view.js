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

  function extents(box) {
    return new T.Box3(
      point(box.x - box.length / 2, box.y - box.width / 2, box.z),
      point(box.x + box.length / 2, box.y + box.width / 2, box.z + box.height)
    );
  }

  function corners(b) {
    const p = [];
    for (const z of [b.min.z, b.max.z])
      for (const y of [b.min.y, b.max.y])
        for (const x of [b.min.x, b.max.x]) p.push(point(x, y, z));
    return p;
  }

  function shaded(hex, factor) {
    const n = /^#[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.slice(1), 16) : 0x91a99e;
    return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255]
      .map(x => Math.round(Math.min(255, x * factor))).join(',') + ')';
  }

  // A cuboid's shadow on an axis-aligned plane is the hull of its eight
  // projected corners. Clip the caster to the sunward half-space first.
  function castFootprint(bounds, axis, level, light) {
    const lo = bounds.min.toArray(), hi = bounds.max.toArray();
    if (light[axis] > 0) lo[axis] = Math.max(lo[axis], level);
    else hi[axis] = Math.min(hi[axis], level);
    if (hi[axis] - lo[axis] < 1e-6) return null;
    const u = (axis + 1) % 3, v = (axis + 2) % 3;
    const ps = [];
    for (const a of [lo[axis], hi[axis]]) {
      const travel = (a - level) / light[axis];
      for (const x of [lo[u], hi[u]]) for (const y of [lo[v], hi[v]])
        ps.push([x - travel * light[u], y - travel * light[v]]);
    }
    ps.sort((a,b) => a[0] - b[0] || a[1] - b[1]);
    function chain(list) {
      const out = [];
      for (const p of list) {
        while (out.length >= 2) {
          const a = out[out.length - 2], b = out[out.length - 1];
          if ((b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0]) > 0) break;
          out.pop();
        }
        out.push(p);
      }
      out.pop();
      return out;
    }
    return chain(ps).concat(chain(ps.reverse()));
  }

  /* Rectangular face fragments are split at other boxes' face planes before painting.
     This keeps a near, small mass visible against the wide face of a distant mass. */
  function orderedFaces(faces, eye, draw) {
    if (!faces.length) return;
    const cut = faces[0];
    const axis = cut.axis;
    const plane = cut.lo[axis];
    const below = [], above = [], on = [];
    for (const face of faces) {
      const low = face.lo[axis] - plane, high = face.hi[axis] - plane;
      if (Math.abs(low) < 1e-6 && Math.abs(high) < 1e-6) on.push(face);
      else if (high < 1e-6) below.push(face);
      else if (low > -1e-6) above.push(face);
      else {
        const hi = face.hi.slice(), lo = face.lo.slice();
        hi[axis] = plane;
        lo[axis] = plane;
        below.push({ ...face, hi });
        above.push({ ...face, lo });
      }
    }
    const upperEye = eye[axis] >= plane;
    orderedFaces(upperEye ? below : above, eye, draw);
    on.forEach(draw);
    orderedFaces(upperEye ? above : below, eye, draw);
  }

  function createMassingView(holder, api) {
    const canvas = document.createElement('canvas');
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', 'Interactive Public Institute 3D program boxes. Ground is Z = 0 ft. Drag a box to move it, or drag its L or W handle to reshape the footprint, H to change the height, and Z to raise the whole box. Drag empty space to orbit. Shift-drag to pan. Use the wheel or plus and minus to zoom. Home fits all boxes.');
    Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%', touchAction: 'none', userSelect: 'none', cursor: 'grab' });
    holder.replaceChildren(canvas);
    const ctx = canvas.getContext('2d', { alpha: false });
    const raycaster = new T.Raycaster();
    const target = point(0, 0, 0);
    let state = { boxes: [], selected: null, mode: 'move' };
    let solids = [], handles = [], pointer = null, gesture = null, ghost = null;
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

    function fit() {
      if (!solids.length || width < 4 || height < 4) return;
      const bounds = new T.Box3();
      solids.forEach(solid => bounds.union(solid.bounds));
      bounds.getCenter(target);
      const c = camera(), eye = eyeDirection();
      const right = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 0);
      const up = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 1);
      const aspect = width / height;
      let needDistance = 18, needHeight = 10;
      for (const solid of solids) for (const p of corners(solid.bounds)) {
        const offset = p.sub(target);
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

    function pick(p, c, omit) {
      const ray = rayAt(p, c), hit = new T.Vector3();
      let nearest = Infinity, best = null;
      for (const solid of solids) {
        if (solid.box.id === omit || !ray.intersectBox(solid.bounds, hit)) continue;
        const d = hit.distanceToSquared(ray.origin);
        if (d < nearest - 1e-5 || (Math.abs(d - nearest) < 1e-5 && solid.box.id === state.selected)) {
          nearest = d; best = solid.box;
        }
      }
      return best;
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
      const eye = c.position.toArray();
      const dir = eyeDirection().toArray();
      for (const solid of solids) {
        const min = solid.bounds.min.toArray(), max = solid.bounds.max.toArray();
        for (let axis = 0; axis < 3; axis++) for (const positive of [false, true]) {
          const at = positive ? max[axis] : min[axis];
          const side = view === 'Perspective' ? eye[axis] - at : dir[axis];
          if ((positive ? side : -side) <= 1e-7) continue;
          const lo = min.slice(), hi = max.slice();
          lo[axis] = at; hi[axis] = at;
          const direct = (positive ? 1 : -1) * keyLight[axis] / keyLength;
          const sky = axis === 2 ? (positive ? .83 : .61) : .73;
          faces.push({ box: solid.box, axis, lo, hi, outerLo: lo, outerHi: hi,
            sunlit: direct > 0, tint: sky + .25 * Math.max(0, direct) });
        }
      }
      faces.sort((a, b) => Number(a.box.id === state.selected) - Number(b.box.id === state.selected));
      return faces;
    }

    function poly(ps, close = false) {
      ctx.beginPath();
      ctx.moveTo(ps[0].x, ps[0].y);
      for (let i = 1; i < ps.length; i++) ctx.lineTo(ps[i].x, ps[i].y);
      if (close) ctx.closePath();
    }

    function shadows(c, axis, level) {
      const id = axis + '/' + level;
      if (!shadowPlanes.has(id)) {
        const casts = lightSamples.map(light => solids
          .map(s => castFootprint(s.bounds, axis, level, light)).filter(Boolean));
        const contacts = [];
        if (axis === 2) for (const {bounds, box} of solids) {
          const gap = bounds.min.z - level;
          const reach = clamp(Math.min(box.length, box.width) * .075, .3, 4.5);
          if (gap < -1e-5 || gap >= reach) continue;
          for (const spread of [1, .5, .2]) {
            const pad = spread * reach;
            const x = bounds.min.x-pad, y = bounds.min.y-pad;
            const X = bounds.max.x+pad, Y = bounds.max.y+pad;
            contacts.push({alpha: .052*(1-gap/reach), pts: [[x,y],[X,y],[X,Y],[x,Y]]});
          }
        }
        shadowPlanes.set(id, {casts, contacts});
      }
      const {casts, contacts} = shadowPlanes.get(id);
      const u = (axis + 1) % 3, v = (axis + 2) % 3;
      const forward = c.getWorldDirection(new T.Vector3());
      const near = c.position.dot(forward) + c.near;
      function path(pts) {
        const world = pts.map(([x,y]) => {
          const p = point(0,0,0);
          p.setComponent(axis,level); p.setComponent(u,x); p.setComponent(v,y);
          return p;
        });
        // A shadow may extend closer to the eye than its caster at high zoom.
        const visible = [];
        for (let i = 0; i < world.length; i++) {
          const a = world[i], b = world[(i+1)%world.length];
          const da = a.dot(forward)-near, db = b.dot(forward)-near;
          if (da >= 0) visible.push(a);
          if ((da < 0) !== (db < 0)) visible.push(a.clone().lerp(b, da/(da-db)));
        }
        if (visible.length < 3) return;
        visible.forEach((worldPoint, i) => {
          const p = project(worldPoint, c);
          if (i === 0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y);
        });
        ctx.closePath();
      }
      for (const {pts, alpha} of contacts) {
        ctx.fillStyle = 'rgba(39,51,55,' + alpha + ')';
        ctx.beginPath(); path(pts); ctx.fill();
      }
      ctx.fillStyle = 'rgba(41,55,66,.037)';
      // One fill per light sample prevents adjacent casters from doubling
      // the shadow intensity where their silhouettes overlap.
      for (const footprints of casts) {
        ctx.beginPath(); footprints.forEach(path); ctx.fill();
      }
    }

    function face(face, c) {
      const u = (face.axis + 1) % 3, v = (face.axis + 2) % 3;
      const ax = [[0,0],[1,0],[1,1],[0,1]];
      const ps = ax.map(([a,b]) => {
        const q = face.lo.slice();
        q[u] = a ? face.hi[u] : face.lo[u];
        q[v] = b ? face.hi[v] : face.lo[v];
        return project(point(...q), c);
      });
      if (ps.every(p => p.z > 1) || ps.every(p => p.z < -1)) return;
      const selected = face.box.id === state.selected;
      const destination = ghost && ghost.target === face.box.id;
      const fill = shaded(face.box.color, face.tint);
      poly(ps, true); ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = fill; ctx.lineWidth = .55; ctx.stroke();
      if (face.sunlit) {
        ctx.save(); ctx.clip();
        shadows(c, face.axis, face.lo[face.axis]);
        ctx.restore();
      }
      const real = [
        face.lo[v] === face.outerLo[v], face.hi[u] === face.outerHi[u],
        face.hi[v] === face.outerHi[v], face.lo[u] === face.outerLo[u]
      ];
      ctx.strokeStyle = destination ? '#a04c2f' : selected ? '#263c3e' : 'rgba(38,60,62,.56)';
      ctx.lineWidth = destination || selected ? 1.8 : .85;
      for (let i = 0; i < 4; i++) if (real[i]) {
        poly([ps[i], ps[(i + 1) % 4]]); ctx.stroke();
      }
      if (face.axis !== 2 && face.outerLo[2] < 0 && face.outerHi[2] > 0 && face.lo[2] <= 0 && face.hi[2] > 0) {
        // Mark the grade intersection on an exposed face of a partly buried mass.
        const a = face.lo.slice(), b = face.hi.slice();
        a[2] = b[2] = 0;
        poly([project(point(...a),c), project(point(...b),c)]);
        ctx.save(); ctx.setLineDash([5,3]); ctx.strokeStyle=gradeInk; ctx.lineWidth=1.4; ctx.stroke(); ctx.restore();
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
        if (solids.some(s => ray.intersectBox(s.bounds,hit) && hit.distanceTo(ray.origin) <= distanceToGrade+1e-5)) {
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
      const inOrder = solids.slice().sort((a,b) =>
        Number(b.box.id === state.selected) - Number(a.box.id === state.selected));
      for (const {box} of inOrder) {
        const at = project(point(box.x,box.y,box.z+box.height),c);
        if (at.z < -1 || at.z > 1 || at.x < 28 || at.y < 19 || at.x > width-28 || at.y > height-25) continue;
        const current = box.id === state.selected;
        if (!current && (pick(at,c)?.id !== box.id || width < 540)) continue;
        const label = box.name; ctx.font='600 11px Chivo, Arial, sans-serif';
        const w = ctx.measureText(label).width + 12;
        if (!current && used.some(p => Math.abs(at.x-p.x) < (p.w+w)/2+5 && Math.abs(at.y-p.y)<23)) continue;
        used.push({x:at.x,y:at.y,w});
        pill(label,at.x,at.y,current?'#263c3e':'rgba(249,250,244,.94)',current?'#fff':'#263c3e',ctx.font);
      }
    }

    function drawHandles(c) {
      handles = [];
      if (state.mode === 'stack') return;
      const box = state.boxes.find(item => item.id === state.selected);
      if (!box) return;
      const center = point(box.x, box.y, box.z + box.height);
      const base = project(center,c);
      const leftBase = corners(extents(box)).slice(0,4).sort((a,b) => {
        const p=project(a,c),q=project(b,c);return Math.abs(p.x-q.x)>.1?p.x-q.x:q.y-p.y;
      })[0];
      const edges = [center.clone().addScaledVector(worldAxes[0],box.length/2),
                     center.clone().addScaledVector(worldAxes[1],box.width/2),leftBase,center];
      for (let i=0; i<handleStyles.length; i++) {
        const info=handleStyles[i];
        const axis=Math.min(2,i);
        if(info.key==='height' && box.heightLocked)continue;
        const anchor = project(edges[i],c);
        const along = project(edges[i].clone().addScaledVector(worldAxes[axis],Math.max(8,distance*.035)),c);
        let dx = along.x-anchor.x, dy = along.y-anchor.y;
        const len = Math.hypot(dx,dy), axial = len < .8 || (view === 'Top' && axis === 2) || (view === 'Front' && axis === 1);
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
        handles.push({axis,key:info.key,x,y,dx,dy,axial,center:edges[i]});
      }
    }

    function ghostOutline(c) {
      if (!ghost) return;
      const box = { ...ghost.box, x:ghost.x, y:ghost.y, z:ghost.z };
      const ps = corners(extents(box)).map(p=>project(p,c));
      ctx.save();ctx.setLineDash([6,4]);ctx.lineWidth=2;ctx.strokeStyle='#953f25';
      for(let n=0;n<8;n++) for(const b of [1,2,4]) if((n&b)===0){poly([ps[n],ps[n|b]]);ctx.stroke();}
      ctx.restore();
      const at=project(point(box.x,box.y,box.z+box.height),c);
      pill(ghost.label,at.x,at.y-16,'#873f29','white','600 12px Chivo, Arial, sans-serif');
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

    function draw() {
      frame=0;
      if(disposed||!syncSize()||!ctx)return;
      if(!fitted&&solids.length)fit();
      ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      const wash = ctx.createLinearGradient(0,0,0,height);
      wash.addColorStop(0,'#eceee8'); wash.addColorStop(1,'#dce0d9');
      ctx.fillStyle=wash;ctx.fillRect(0,0,width,height);
      const c=camera(),grid=ground(c);
      if (view !== 'Front' && c.position.z > 0) shadows(c,2,0);
      orderedFaces(surfaceFaces(c),c.position.toArray(),f=>face(f,c));
      labels(c);drawHandles(c);ghostOutline(c);orientation(c,grid.step);gradeLabel(c,grid);
    }

    function schedule() { if(!disposed&&!frame)frame=requestAnimationFrame(draw); }
    function local(e){const rect=canvas.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top};}
    function hitHandle(p, isTouch) {
      return handles.filter(h=>Math.hypot(p.x-h.x,p.y-h.y)<(isTouch?21:15))
        .sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0];
    }

    function coordinateOnAxis(p, h, c) {
      const ray=rayAt(p,c),axis=worldAxes[h.axis],a=axis.dot(ray.direction),denom=1-a*a;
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

    function finishTransaction() {
      if(pointer?.transaction){pointer.transaction=false;api.end?.();}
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
      const nav=e.button!==0||e.shiftKey||(!h&&!hit);
      const camKind=e.shiftKey||e.button===1||view!=='Perspective'?'pan':'orbit';
      const kind=nav?camKind:h?'handle':state.mode==='stack'?'stack':'move';
      const b=kind==='handle'?state.boxes.find(x=>x.id===state.selected):hit;
      pointer={id:e.pointerId,start:p,last:p,kind,b:b?{...b}:null,h,c,moved:false,transaction:false};
      if(kind==='handle')pointer.initialAxis=coordinateOnAxis(p,h,c);
      if((kind==='move'||kind==='stack')&&b){
        pointer.initialXY=xyOnLevel(p,b.z,c);
        api.select(b.id);
      }
      canvas.style.cursor=kind==='orbit'||kind==='move'?'grabbing':kind==='pan'?'move':'crosshair';
    }

    function hover(p,isTouch) {
      if(isTouch)return;
      const h=hitHandle(p,false);
      canvas.style.cursor=h?(h.axis===2?'ns-resize':'crosshair'):pick(p,camera())?(state.mode==='stack'?'crosshair':'grab'):'grab';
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
      g.moved=true;g.last=p;
      if(!g.transaction&&['handle','move','stack'].includes(g.kind)){api.begin?.();g.transaction=true;}
      if(g.kind==='orbit')rotate(dx,dy);
      if(g.kind==='pan')pan(dx,dy,camera());
      if(g.kind==='handle'){
        const h=g.h;const now=coordinateOnAxis(p,h,g.c);
        const delta=now!==null&&g.initialAxis!==null?now-g.initialAxis:
          ((p.x-g.start.x)*h.dx+(p.y-g.start.y)*h.dy)*worldPerPixel(g.c,h.center);
        if(h.key==='z')api.elevate(g.b.id,g.b.z+delta);
        else if(h.key==='height')api.resize(g.b.id,'height',Math.max(.1,g.b.height+delta));
        else api.resize(g.b.id,h.key,Math.max(.1,g.b[h.key]+2*delta));
      }
      if(g.kind==='move'||g.kind==='stack'){
        const found=xyOnLevel(p,g.b.z,g.c);
        // A front elevation only resolves X; elevation changes use the Z handle.
        const x=found&&g.initialXY?g.b.x+found.x-g.initialXY.x:g.b.x+(p.x-g.start.x)*worldPerPixel(g.c,target);
        const y=found&&g.initialXY?g.b.y+found.y-g.initialXY.y:g.b.y;
        if(g.kind==='move')api.move(g.b.id,x,y);
        else{
          const dest=pick(p,g.c,g.b.id);
          ghost={box:g.b,x:dest?dest.x:x,y:dest?dest.y:y,z:dest?dest.z+dest.height:0,target:dest?.id??null,label:dest?'Stack on '+dest.name:'Place at grade'};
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
      if(complete&&g.kind==='stack'&&g.moved&&ghost) {
        if(ghost.target===null)api.move(g.b.id,ghost.x,ghost.y);
        api.stack(g.b.id,ghost.target);
      }
      finishTransaction();pointer=null;ghost=null;
      if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);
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
      view=name;syncSize();fit();schedule();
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
      ['pointercancel',release],['lostpointercapture',release],['wheel',wheel,{passive:false}],
      ['contextmenu',e=>e.preventDefault()],['keydown',key]];
    events.forEach(([n,f,o])=>canvas.addEventListener(n,f,o));
    const observer=new ResizeObserver(schedule);observer.observe(holder);
    return {
      update(next) {
        state=next;
        solids=state.boxes.map(box=>({box,bounds:extents(box)}));
        shadowPlanes.clear();
        schedule();
      },
      fit(){syncSize();fit();},setView,navigate,
      destroy(){finishTransaction();disposed=true;observer.disconnect();cancelAnimationFrame(frame);
        events.forEach(([n,f,o])=>canvas.removeEventListener(n,f,o));holder.replaceChildren();}
    };
  }
  window.createMassingView=createMassingView;
})();
