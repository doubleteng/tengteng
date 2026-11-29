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
    if (n<3 || top<=base) return;
    for (const z of [base,top]) for (const [x,y] of outline) mesh.points.push(new T.Vector3(x,y,z));
    function face(indices,normal) {
      mesh.faces.push({indices:indices.map(i=>i+start),normal,rgb:color(hex,normal,context)});
    }
    const ring=outline.map((_,i)=>i);
    face(ring.slice().reverse(),new T.Vector3(0,0,-1));
    face(ring.map(i=>i+n),new T.Vector3(0,0,1));
    for (let i=0;i<n;i++) {
      const j=(i+1)%n,dx=outline[j][0]-outline[i][0],dy=outline[j][1]-outline[i][1];
      if (dx*dx+dy*dy<1e-14) continue;
      face([i,j,j+n,i+n],new T.Vector3(dy,-dx,0).normalize());
      if (outlineEdges) mesh.edges.push([start+i,start+j],[start+n+i,start+n+j],[start+i,start+n+i]);
    }
  }

  function gradeShadow(mesh,outline,base,top) {
    if (top<=0) return;
    const pts=[Math.max(0,base),top].flatMap(z=>outline.map(([x,y])=>
      new T.Vector4(x-z*lamp.x/lamp.z,y-z*lamp.y/lamp.z,0,1)));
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

  function makeFrame(structure) {
    const result=mesh(),orientations=new Map();
    const key=p=>p.slice(0,2).map(q=>Math.round(q*1000)).join('/');
    for (const m of structure.members) if (m.kind==='beam' && m.role!=='secondary') {
      const theta=Math.atan2(m.b[1]-m.a[1],m.b[0]-m.a[0]);
      orientations.set(key(m.a),theta); orientations.set(key(m.b),theta);
    }
    for (const m of structure.members) {
      const s=styles[m.material]||styles.steel, a=m.a,b=m.b;
      if (m.kind==='column') {
        const angle=orientations.get(key(a))??((structure.angle||0)*Math.PI/180);
        const x=Math.cos(angle)*s.column/2, y=Math.sin(angle)*s.column/2;
        const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[a[0]+x*i-y*j,a[1]+y*i+x*j]);
        const low=Math.min(a[2],b[2]),high=Math.max(a[2],b[2]);
        prism(result,outline,low,high,s.colors[0]);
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
      function piece(w,lo,hi) { prism(result,outline(w),lo,hi,hex); }
      gradeShadow(result,outline(width),top-depth,top);
      if (m.material==='steel') {
        const flange=depth*.16;
        piece(width,top-flange,top);
        piece(width*.29,top-depth+flange,top-flange);
        piece(width,top-depth,top-depth+flange);
      } else piece(width,top-depth,top);
    }
    return result;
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
    let source=null,frame=null,context=null;

    function update(structure,boxes,footprint) {
      if(source!==structure) {source=structure;frame=structure?makeFrame(structure):null;}
      context=structure?makeContext(boxes,footprint):null;
    }

    function draw(ctx,c,width,height,pixelRatio,combined) {
      if (!frame) return;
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
      function triangle(a,b,c,rgb,backdrop) {
        const det=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
        if (Math.abs(det)<1e-8) return;
        const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)-.5));
        const x1=Math.min(w-1,Math.floor(Math.max(a.x,b.x,c.x)-.5));
        const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y)-.5));
        const y1=Math.min(h-1,Math.floor(Math.max(a.y,b.y,c.y)-.5));
        const ubx=(c.y-a.y)/det,uby=(a.x-c.x)/det,vcx=(a.y-b.y)/det,vcy=(b.x-a.x)/det;
        const depths=backdrop?backgroundDepth:frameDepth;
        for (let y=y0;y<=y1;y++) {
          let u=(x0+.5-a.x)*ubx+(y+.5-a.y)*uby,v=(x0+.5-a.x)*vcx+(y+.5-a.y)*vcy;
          for (let x=x0;x<=x1;x++,u+=ubx,v+=vcx) {
            if (u< -1e-7||v< -1e-7||u+v>1.0000001) continue;
            const i=y*w+x, depth=a.d+u*(b.d-a.d)+v*(c.d-a.d);
            if (depth<=depths[i]) continue;
            depths[i]=depth;
            const k=i*4;
            const veil=!backdrop&&combined&&depth+bias(depth)<backgroundDepth[i] ? .40 : 0;
            data[k]=rgb[0]+(228-rgb[0])*veil;
            data[k+1]=rgb[1]+(231-rgb[1])*veil;
            data[k+2]=rgb[2]+(225-rgb[2])*veil;
            data[k+3]=backdrop?165:255;
          }
        }
      }
      function paint(mesh,backdrop) {
        const clips=mesh.points.map(p=>new T.Vector4(p.x,p.y,p.z,1).applyMatrix4(matrix));
        const projected=clips.map(q=>q.z>=-q.w?screen(q):null);
        for (const f of mesh.faces) {
          const facing=orthographic?-f.normal.dot(direction):f.normal.dot(c.position)-f.normal.dot(mesh.points[f.indices[0]]);
          if (facing<1e-8) continue;
          let ps=f.indices.map(i=>projected[i]);
          if (ps.some(p=>p===null)) ps=clipNear(f.indices.map(i=>clips[i])).map(screen);
          for (let j=1;j+1<ps.length;j++) triangle(ps[0],ps[j],ps[j+1],f.rgb,backdrop);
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
      if (!orthographic && c.position.z>0) {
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
      if (combined) paint(context,true);
      paint(frame,false);
      brush.putImageData(pixels,0,0);
      ctx.drawImage(layer,0,0,width,height);
    }
    return {update,draw};
  }
  window.createProgramFrameView=createProgramFrameView;
})();
