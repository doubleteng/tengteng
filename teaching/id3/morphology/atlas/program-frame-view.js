/* Draw the generated structural centerlines as concept sections. World units are feet. */
(function () {
  'use strict';
  const T = window.ATLAS_THREE;
  // Named widths and depths are drawing conventions for the study.
  const styles = {
    precast:{column:1.6,width:1.25,depth:2,colors:['#758583','#82928d','#a3ada1']},
    timber:{column:1.35,width:.95,depth:1.85,colors:['#855633','#ac7647','#c79863']},
    steel:{column:1.15,width:1.05,depth:1.65,colors:['#425d69','#527687','#82979b']}
  };
  const lamp = new T.Vector3(-.68,-.54,1.12).normalize();

  function mesh() { return {points:[],faces:[],edges:[],shadows:[]}; }
  function color(hex,normal,context) {
    const n=parseInt(hex.slice(1),16);
    const intensity=.64+.12*Math.max(0,normal.z)+.28*Math.max(0,normal.dot(lamp));
    return [n>>16,(n>>8)&255,n&255].map(v=>Math.round(context
      ? 239*.43+v*intensity*.57 : Math.min(255,v*intensity)));
  }

  function prism(mesh,outline,base,top,hex,context=false,outlineEdges=false) {
    const n=outline.length, start=mesh.points.length;
    if (n<3 || (!Array.isArray(top) && top<=base)) return;
    for (const z of [base,top]) outline.forEach(([x,y],i)=>mesh.points.push(new T.Vector3(x,y,Array.isArray(z)?z[i]:z)));
    function face(indices,normal) {
      mesh.faces.push({indices:indices.map(i=>i+start),normal,rgb:color(hex,normal,context)});
    }
    const ring=outline.map((_,i)=>i);
    const roofNormal=mesh.points[start+1].clone().sub(mesh.points[start]).cross(mesh.points[start+2].clone().sub(mesh.points[start])).normalize();
    face(ring.slice().reverse(),roofNormal.clone().negate());
    face(ring.map(i=>i+n),roofNormal);
    for (let i=0;i<n;i++) {
      const j=(i+1)%n,dx=outline[j][0]-outline[i][0],dy=outline[j][1]-outline[i][1];
      if (dx*dx+dy*dy<1e-14) continue;
      face([i,j,j+n,i+n],new T.Vector3(dy,-dx,0).normalize());
      if (outlineEdges) mesh.edges.push([start+i,start+j],[start+n+i,start+n+j],[start+i,start+n+i]);
    }
  }

  function gradeShadow(mesh,outline,base,top) {
    const tops=Array.isArray(top)?top:outline.map(()=>top);
    const bases=Array.isArray(base)?base:outline.map(()=>base);
    if (Math.max(...tops)<=0) return;
    shadowFromPoints(mesh,[bases,tops].flatMap(zs=>outline.map(([x,y],i)=>[x,y,zs[i]])));
  }

  function shadowFromPoints(mesh,vertices) {
    if(!vertices.some(p=>p[2]>0))return;
    const pts=vertices.map(([x,y,height])=>{
      const z=Math.max(0,height);return new T.Vector4(x-z*lamp.x/lamp.z,y-z*lamp.y/lamp.z,0,1);
    });
    pts.sort((a,b)=>a.x-b.x||a.y-b.y);
    function chain(points) {
      const edge=[];
      for(const p of points) {
        while(edge.length>=2) {
          const a=edge[edge.length-2],b=edge[edge.length-1];
          if((b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)>1e-9)break;
          edge.pop();
        }
        edge.push(p);
      }
      edge.pop();return edge;
    }
    const polygon=chain(pts).concat(chain(pts.reverse()));
    if (polygon.length>=3) mesh.shadows.push(polygon);
  }

  // The exporter consumes the same oriented end rings, including the vertical webs.
  function trussMember(result,m,style) {
    const rings=window.ProgramTrusses.rings(m);
    if(!rings)return;
    const start=result.points.length,vertices=rings.flat();
    result.points.push(...vertices.map(p=>new T.Vector3(...p)));
    const web=m.trussPart==='diagonal'||m.trussPart==='vertical',hex=style.colors[web?2:1];
    const quads=[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
    for(const q of quads){
      const indices=q.map(i=>start+i),[p,a,b]=indices.map(i=>result.points[i]);
      const normal=a.clone().sub(p).cross(b.clone().sub(p)).normalize();
      result.faces.push({indices,normal,rgb:color(hex,normal,false)});
    }
    shadowFromPoints(result,vertices);
  }

  function makeFrame(structure) {
    const result=mesh(),orientations=new Map();
    const key=p=>p.slice(0,2).map(q=>Math.round(q*1000)).join('/');
    for (const m of structure.members) if (m.kind==='beam' && m.role!=='secondary') {
      const theta=Math.atan2(m.b[1]-m.a[1],m.b[0]-m.a[0]);
      orientations.set(key(m.a),theta); orientations.set(key(m.b),theta);
    }
    for (const m of structure.members) {
      const s=styles[m.material]||styles.steel, a=m.a,b=m.b;
      if(m.trussPart){trussMember(result,m,s);continue;}
      if (m.kind==='column') {
        const angle=orientations.get(key(a))??((structure.angle||0)*Math.PI/180);
        const x=Math.cos(angle)*s.column/2, y=Math.sin(angle)*s.column/2;
        const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[a[0]+x*i-y*j,a[1]+y*i+x*j]);
        const low=Math.min(a[2],b[2]),high=Math.max(a[2],b[2]);
        const added=m.autoSupport||m.projectedSupport;
        prism(result,outline,low,high,added?'#72583e':s.colors[0]);
        if(added && Math.abs(low)<.05){
          const footing=outline.map(([x,y])=>[a[0]+(x-a[0])*1.65,a[1]+(y-a[1])*1.65]);
          prism(result,footing,low,Math.min(high,low+.32),'#746858');
        }
        gradeShadow(result,outline,low,high);
        continue;
      }
      const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
      if (length<1e-6) continue;
      const secondary=m.role==='secondary',clear=m.role==='clear-span';
      const width=s.width*(secondary?.70:clear?1.18:1),depth=s.depth*(secondary?.70:clear?1.75:1);
      const hex=s.colors[secondary?2:1], top=a[2];
      function outline(w) {
        const tx=-dy/length*w/2,ty=dx/length*w/2;
        return [[a[0]-tx,a[1]-ty],[b[0]-tx,b[1]-ty],[b[0]+tx,b[1]+ty],[a[0]+tx,a[1]+ty]];
      }
      function piece(w,lo,hi) {
        const dz=b[2]-a[2],rise=[0,dz,dz,0];
        prism(result,outline(w),rise.map(d=>lo+d),rise.map(d=>hi+d),hex);
      }
      const ends=[a[2],b[2],b[2],a[2]];gradeShadow(result,outline(width),ends.map(z=>z-depth),ends);
      if (m.material==='steel') {
        const flange=depth*.16;
        piece(width,top-flange,top);
        piece(width*.29,top-depth+flange,top-flange);
        piece(width,top-depth,top-depth+flange);
      } else piece(width,top-depth,top);
    }
    for(const wall of structure.coreWalls||[]){
      const a=wall.a,b=wall.b,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
      if(l<1e-6)continue;
      const nx=-dy/l*wall.thickness/2,ny=dx/l*wall.thickness/2;
      const shell=[[a[0]-nx,a[1]-ny],[b[0]-nx,b[1]-ny],[b[0]+nx,b[1]+ny],[a[0]+nx,a[1]+ny]];
      const start=result.faces.length;
      prism(result,shell,a[2],wall.top,'#48897f');
      for(let i=start;i<result.faces.length;i++) Object.assign(result.faces[i],{core:wall.coreId,edge:[a,b]});
    }
    return result;
  }

  function sceneMesh(forms) {
    const result=mesh();
    for(const {box,geometry} of forms) {
      for(const f of geometry.faces){
        const start=result.points.length;
        result.points.push(...f.vertices);
        result.faces.push({indices:f.vertices.map((_,i)=>start+i),normal:f.normal,
          rgb:color(box.color,f.normal,true),strong:color(box.color,f.normal,false)});
      }
      if(!box.generated) for(const [a,b] of geometry.edges){
        const k=result.points.length;result.points.push(a,b);result.edges.push([k,k+1]);
      }
    }
    return result;
  }

  function detailMesh(parts){
    const result=mesh();
    for(const p of parts){
      const start=result.faces.length;
      prism(result,p.footprint,p.z,p.z+p.height,p.color);
      for(let i=start;i<result.faces.length;i++)Object.assign(result.faces[i],{core:p.id,edge:p.edge,cutOrigin:p.origin,outerWall:p.outerWall});
    }
    return result;
  }

  function proposalMesh(items) {
    const out=mesh();
    function quad(q,colorHex,item,opacity=1) {
      const normal=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize(),at=out.points.length;
      out.points.push(...q);
      out.faces.push({indices:q.map((_,i)=>at+i),normal,rgb:color(colorHex,normal,false),proposal:item.id,opacity,double:true});
    }
    function bar(a,b,d,item) {
      const n=b.clone().sub(a).normalize(),side=new T.Vector3(-n.y,n.x,0);
      if(side.lengthSq()<1e-10)side.set(1,0,0);
      side.normalize().multiplyScalar(d/2);
      const up=n.clone().cross(side).normalize().multiplyScalar(d/2);
      const corners=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>p.clone().addScaledVector(side,u).addScaledVector(up,v));
      const aa=corners(a),bb=corners(b);
      for(let i=0;i<4;i++){const j=(i+1)%4;quad([aa[i],aa[j],bb[j],bb[i]],'#996579',item);}
      quad(aa,'#996579',item);quad(bb,'#996579',item);
    }
    for(const item of items){
      const [a,b,u,v]=[item.a,item.b,item.topA,item.topB].map(p=>new T.Vector3(...p));
      if(item.kind==='brace'){bar(a,v,.53,item);bar(b,u,.53,item);continue;}
      quad([a,b,v,u],'#b38a9a',item,.46);
      for(const [p,q] of [[a,b],[b,v],[v,u],[u,a]])bar(p,q,.33,item);
      for(const f of [.2,.4,.6,.8]) {
        // Diagonal hatching distinguishes a proposed shear panel in elevation.
        bar(a.clone().lerp(b,f),b.clone().lerp(v,1-f),.14,item);
        bar(a.clone().lerp(u,f),u.clone().lerp(v,1-f),.14,item);
      }
    }
    return out;
  }

  function makeContext(boxes,footprint) {
    const result=mesh();
    for (const b of boxes) prism(result,footprint(b),b.z,b.z+b.height,b.color,true,!b.generated);
    return result;
  }

  // Clip polygons in homogeneous camera coordinates before dividing by w.
  function clipNear(vertices) {
    const out=[];
    for (let i=0;i<vertices.length;i++) {
      const a=vertices[i],b=vertices[(i+1)%vertices.length],da=a.z+a.w,db=b.z+b.w;
      if (da>=0) out.push(a);
      if ((da<0)!==(db<0)) out.push(a.clone().lerp(b,da/(da-db)));
    }
    return out;
  }

  function createProgramFrameView() {
    const layer=document.createElement('canvas'),brush=layer.getContext('2d');
    const matrix=new T.Matrix4(), direction=new T.Vector3();
    let pixels,backgroundDepth,frameDepth,w=0,h=0;
    let source=null,proposalSource=null,frame=null,context=null,details=null,proposals=null;
    let coreCenters={},framedCoreIds=new Set();

    function update(structure,boxes,footprint,scene) {
      if(source!==structure) {
        source=structure;frame=structure?makeFrame(structure):null;
        framedCoreIds=new Set((structure?.coreWalls||[]).map(w=>w.coreId));
      }
      if(proposalSource!==structure?.bracing){
        proposalSource=structure?.bracing;
        proposals=proposalSource?.items?.length?proposalMesh(proposalSource.items):null;
      }
      context=scene?.raster?sceneMesh(scene.forms):(structure?makeContext(boxes,footprint):null);
      details=scene?.details?.length?detailMesh(scene.details):null;
      coreCenters=scene?.coreCenters||{};
    }

    function draw(ctx,c,width,height,pixelRatio,combined,program=false,focus=null,bracing=true,bracingFocus=null) {
      if (!frame && !context && !details) return;
      const scale=Math.min(Math.max(1.25,pixelRatio),1.75,1650/width);
      const rw=Math.max(1,Math.round(width*scale)),rh=Math.max(1,Math.round(height*scale));
      if (rw!==w || rh!==h) {
        layer.width=w=rw;layer.height=h=rh;
        pixels=brush.createImageData(w,h);
        backgroundDepth=new Float32Array(w*h);frameDepth=new Float32Array(w*h);
      }
      pixels.data.fill(0);backgroundDepth.fill(-Infinity);frameDepth.fill(-Infinity);
      matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
      c.getWorldDirection(direction);
      const orthographic=c.isOrthographicCamera, data=pixels.data;
      const bias=depth=>orthographic?.18*2/(c.far-c.near):.18*depth*depth;
      function screen(q) {
        return {x:(q.x/q.w+1)*w/2,y:(1-q.y/q.w)*h/2,d:orthographic?-q.z:1/q.w};
      }
      function triangle(a,b,c,rgb,backdrop,opacity=1,core=false) {
        const det=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
        if (Math.abs(det)<1e-8) return;
        const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)-.5));
        const x1=Math.min(w-1,Math.floor(Math.max(a.x,b.x,c.x)-.5));
        const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y)-.5));
        const y1=Math.min(h-1,Math.floor(Math.max(a.y,b.y,c.y)-.5));
        if(x0>x1||y0>y1)return;
        const ubx=(c.y-a.y)/det,uby=(a.x-c.x)/det,vcx=(a.y-b.y)/det,vcy=(b.x-a.x)/det;
        const depths=backdrop?backgroundDepth:frameDepth;
        for (let y=y0;y<=y1;y++) {
          let u=(x0+.5-a.x)*ubx+(y+.5-a.y)*uby,v=(x0+.5-a.x)*vcx+(y+.5-a.y)*vcy;
          for (let x=x0;x<=x1;x++,u+=ubx,v+=vcx) {
            if (u< -1e-7||v< -1e-7||u+v>1.0000001) continue;
            const i=y*w+x, depth=a.d+u*(b.d-a.d)+v*(c.d-a.d);
            if (depth<=depths[i]) continue;
            const insideMass=!backdrop&&!focus&&depth+bias(depth)<backgroundDepth[i];
            if(insideMass&&program&&!core)continue;
            if(opacity===1)depths[i]=depth;
            const k=i*4;
            // A core behind an opaque room keeps a light veil and its full depth
            // ordering against actual steel, walls, flights and lift geometry.
            const veil=insideMass?(core?.17:combined?.40:0):0;
            if(opacity<1){
              const oldAlpha=data[k+3]/255,alpha=opacity+oldAlpha*(1-opacity);
              for(let n=0;n<3;n++)data[k+n]=(rgb[n]*opacity+data[k+n]*oldAlpha*(1-opacity))/alpha;
              data[k+3]=alpha*255;continue;
            }
            data[k]=rgb[0]+(228-rgb[0])*veil;
            data[k+1]=rgb[1]+(231-rgb[1])*veil;
            data[k+2]=rgb[2]+(225-rgb[2])*veil;
            data[k+3]=backdrop&&!program?165:255;
          }
        }
      }
      function paint(mesh,backdrop) {
        const clips=mesh.points.map(p=>new T.Vector4(p.x,p.y,p.z,1).applyMatrix4(matrix));
        const projected=clips.map(q=>q.z>=-q.w?screen(q):null);
        for (const f of mesh.faces) {
          if(focus && (!f.core || (focus.id&&f.core!==focus.id) || (focus.ids&&!focus.ids.includes(f.core))))continue;
          if(f.outerWall&&(!program||focus)&&framedCoreIds.has(f.core))continue;
          // Classify the entire wall plane by its outward normal. Doorway and
          // lintel fragments on the same face must be cut together as we orbit.
          if(f.core&&f.edge){
            const center=f.cutOrigin||coreCenters[f.core]||focus?.centers?.[f.core]||(focus?.id?[focus.x,focus.y]:null);
            if(center){
              const [a,b]=f.edge,nx=b[1]-a[1],ny=a[0]-b[0],outward=Math.sign((a[0]-center[0])*nx+(a[1]-center[1])*ny);
              const vx=orthographic?-direction.x:c.position.x-center[0],vy=orthographic?-direction.y:c.position.y-center[1];
              if(outward*(nx*vx+ny*vy)>.08*Math.hypot(nx,ny)*Math.hypot(vx,vy) && !(orthographic&&Math.abs(direction.z)>.98))continue;
            }
          }
          const facing=orthographic?-f.normal.dot(direction):f.normal.dot(c.position)-f.normal.dot(mesh.points[f.indices[0]]);
          if (!f.double && facing<1e-8) continue;
          let ps=f.indices.map(i=>projected[i]);
          if (ps.some(p=>p===null)) ps=clipNear(f.indices.map(i=>clips[i])).map(screen);
          const rgb=f.proposal&&f.proposal===bracingFocus?[117,55,87]:program&&backdrop?(f.strong||f.rgb):f.rgb;
          for (let j=1;j+1<ps.length;j++) triangle(ps[0],ps[j],ps[j+1],rgb,backdrop,f.opacity,!!f.core);
        }
        if (!backdrop) return;
        for (const [i,j] of mesh.edges) {
          const a=projected[i],b=projected[j];
          if (!a||!b) continue;
          // Limit line sampling to the part inside the actual viewport at high zoom.
          let start=0,end=1;
          for(const [p,d,max] of [[a.x,b.x-a.x,w],[a.y,b.y-a.y,h]]) {
            if (Math.abs(d)<1e-9){if(p<0||p>=max)end=-1;continue;}
            const t0=-p/d,t1=(max-p)/d;
            start=Math.max(start,Math.min(t0,t1));end=Math.min(end,Math.max(t0,t1));
          }
          if(end<start)continue;
          const count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*(end-start)));
          for(let k=0;k<=count;k++) {
            const t=start+(end-start)*k/count,x=Math.floor(a.x+(b.x-a.x)*t),y=Math.floor(a.y+(b.y-a.y)*t);
            if(x<0||x>=w||y<0||y>=h)continue;
            const at=y*w+x,depth=a.d+(b.d-a.d)*t;
            if(depth+bias(depth)<backgroundDepth[at])continue;
            const p=at*4;data[p]=119;data[p+1]=137;data[p+2]=134;data[p+3]=150;
          }
        }
      }
      if (frame && !program && !focus && !orthographic && c.position.z>0) {
        const path=new Path2D();
        for(const polygon of frame.shadows) {
          let q=polygon.map(p=>p.clone().applyMatrix4(matrix));
          if(q.some(p=>p.z< -p.w))q=clipNear(q);
          if(q.length<3)continue;
          q.forEach((p,i)=>{
            const x=(p.x/p.w+1)*width/2,y=(1-p.y/p.w)*height/2;
            if(i)path.lineTo(x,y);else path.moveTo(x,y);
          });
          path.closePath();
        }
        ctx.fillStyle='rgba(56,72,66,.14)';ctx.fill(path);
      }
      if (!focus && (combined||program) && context) paint(context,true);
      if (details) paint(details,false);
      if (frame && (!program||focus)) paint(frame,false);
      if(!program && !focus && bracing && proposals)paint(proposals,false);
      brush.putImageData(pixels,0,0);
      ctx.drawImage(layer,0,0,width,height);
    }
    function dispose() {
      source=proposalSource=frame=context=details=proposals=null;
      pixels=backgroundDepth=frameDepth=null;
      layer.width=layer.height=1;
    }
    return {update,draw,dispose};
  }
  window.createProgramFrameView=createProgramFrameView;
})();
