// Cut the teaching mesh in its native, Z-up coordinates so a drawing can be
// compared with the members behind its cutting plane in either renderer.
(function(root) {
  'use strict';
  const axes = {Top: {axis: 2, sign: -1}, Front: {axis: 1, sign: 1}, Right: {axis: 0, sign: -1}};
  const tolerance = 1e-7;
  const ink = '#382f2c';
  function clipPart(part, preset) {
    const axis=axes[preset.view].axis;
    const sign=axes[preset.view].sign*(preset.reverse?-1:1);
    const cut = preset.cut;
    const inward = p => sign * (p[axis] - cut);
    const ends = [inward(part.lo), inward(part.hi)];
    if (Math.min(...ends) >= -tolerance) return part;
    if (Math.max(...ends) <= tolerance) return null;

    const pts = [], faces = [], tris = [], sectionEdges = [], edge = new Set(), indices = new Map();
    function vertex(point) {
      const key = point.map(v => Math.round(v / tolerance)).join(',');
      if (!indices.has(key)) {
        const i = pts.push(point) - 1;
        indices.set(key, i);
        if (Math.abs(inward(point)) < tolerance) edge.add(i);
      }
      return indices.get(key);
    }
    function addFace(ids) {
      const face = ids.filter((id,i) => id !== ids[(i + ids.length - 1) % ids.length]);
      if (face.length < 3) return;
      const triangles = [];
      for (let i=1; i<face.length-1; i++) {
        const a=pts[face[0]], b=pts[face[i]], c=pts[face[i+1]];
        const normal=root.AtlasGeometry.cross(root.AtlasGeometry.sub(b,a),root.AtlasGeometry.sub(c,a));
        if (root.AtlasGeometry.length(normal)>1e-12) triangles.push([face[0],face[i],face[i+1]]);
      }
      if (triangles.length) {faces.push(face); tris.push(...triangles);return true;}
      return false;
    }
    // Single-face plates may have concave outlines. Clip their existing
    // triangles; beam and column solids retain their planar polygon faces.
    const solid = part.convexSolid && !part.closedMesh;
    const rim = new Map();
    for (const face of solid ? part.faces : part.tris) {
      const polygon = [];
      for (let i=0; i<face.length; i++) {
        const a = part.pts[face[i]], b = part.pts[face[(i+1)%face.length]];
        const da = inward(a), db = inward(b);
        if (da >= -tolerance) polygon.push(vertex(a));
        if ((da < -tolerance && db > tolerance) || (db < -tolerance && da > tolerance)) {
          const t = da / (da-db);
          polygon.push(vertex(a.map((v,k) => k === axis ? cut : v+t*(b[k]-v))));
        }
      }
      const hasArea=addFace(polygon);
      if (!solid && (!part.closedMesh || hasArea)) {
        for(let j=0;j<polygon.length;j++){
          const a=polygon[j], b=polygon[(j+1)%polygon.length];
          if(a===b || !edge.has(a) || !edge.has(b))continue;
          if(!part.closedMesh){sectionEdges.push([a,b]);continue;}
          const key=Math.min(a,b)+','+Math.max(a,b);
          if(rim.has(key))rim.delete(key);else rim.set(key,[a,b]);
        }
      }
    }
    const capTriangle = tris.length, capFace = faces.length;
    if (solid && edge.size >= 3) {
      const ids = [...edge], u=(axis+1)%3, v=(axis+2)%3;
      const cu=ids.reduce((s,i)=>s+pts[i][u],0)/ids.length, cv=ids.reduce((s,i)=>s+pts[i][v],0)/ids.length;
      const angle=i=>Math.atan2(pts[i][v]-cv,pts[i][u]-cu);
      ids.sort((a,b)=>-sign*(angle(a)-angle(b)));
      addFace(ids);
    }
    if(part.closedMesh && rim.size){
      // Sweep the actual cut boundaries. Even–odd intervals keep the space
      // between rolled flanges, tube interiors and disjoint islands empty.
      const u=(axis+1)%3, v=(axis+2)%3;
      const segments=[...rim.values()];
      sectionEdges.push(...segments);
      const stops=[...new Set(segments.flatMap(line=>line.map(i=>pts[i][u])).sort((a,b)=>a-b))];
      for(let i=1;i<stops.length;i++){
        const x0=stops[i-1],x1=stops[i];
        if(x1-x0<tolerance)continue;
        const middle=(x0+x1)/2;
        const crossings=[];
        for(const [ia,ib] of segments){
          const a=pts[ia],b=pts[ib],dx=b[u]-a[u];
          if(middle<=Math.min(a[u],b[u])||middle>=Math.max(a[u],b[u]))continue;
          const slope=(b[v]-a[v])/dx;
          const y0=a[v]+(x0-a[u])*slope,y1=a[v]+(x1-a[u])*slope;
          crossings.push({y0,y1,mid:(y0+y1)/2});
        }
        crossings.sort((a,b)=>a.mid-b.mid);
        for(let j=1;j<crossings.length;j+=2){
          const bottom=crossings[j-1],top=crossings[j];
          if(top.mid-bottom.mid<tolerance)continue;
          const corners=[[x0,bottom.y0],[x1,bottom.y1],[x1,top.y1],[x0,top.y0]];
          if(sign>0)corners.reverse();
          addFace(corners.map(([x,y])=>{
            const p=[0,0,0];p[axis]=cut;p[u]=x;p[v]=y;return vertex(p);
          }));
        }
      }
    }
    if (!tris.length) return null;
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const p of pts)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);}
    return {...part, pts, faces, tris, sectionEdges, capFace, capTriangle,lo,hi};
  }
  function backgroundColor(color,member,cut,extent) {
    const axis=axes[cut.view].axis;
    const distance=Math.max(0,member.lo[axis]-cut.cut,cut.cut-member.hi[axis]);
    const fade=.38+.53*Math.min(1,distance/Math.max(.01,extent[axis]*.55));
    const rgb=[1,3,5].map((i,k)=>Math.round(parseInt(color.slice(i,i+2),16)*(1-fade)+[243,244,237][k]*fade));
    return '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  root.AtlasDrawingSection={clipPart,backgroundColor,ink};
})(window);
