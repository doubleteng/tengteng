/* Browser-native OpenNURBS export. The runtime is loaded only when a student requests a model. */
(function(){
  'use strict';
  const locationFor=name=>new URL('atlas/vendor/'+name,document.baseURI).href;
  const runtimeVersion='rhino3dm-8.17.0';
  let initialization=null;
  function script(name,ready){
    if(ready())return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=locationFor(name);
      tag.onload=()=>{if(ready())resolve();else{tag.remove();reject(new Error('Could not initialize the Rhino library.'));}};
      tag.onerror=()=>{tag.remove();reject(new Error('The Rhino library could not load. Open the complete site folder and try again.'));};
      document.head.append(tag);
    });
  }
  function runtime(){
    if(!initialization)initialization=Promise.all([
      script(runtimeVersion+'.min.js',()=>typeof window.rhino3dm==='function'),
      script(runtimeVersion+'-wasm.js',()=>typeof window.ID3RhinoWasmBytes==='function')
    ]).then(()=>window.rhino3dm({wasmBinary:window.ID3RhinoWasmBytes()})).catch(err=>{initialization=null;throw err;});
    return initialization;
  }
  const minus=(a,b)=>a.map((x,i)=>x-b[i]);
  const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>a.map(v=>v/Math.hypot(...a));
  function profile(r,pts,plane,height){
    const curve=new r.PolylineCurve([...pts,pts[0]]);
    try{return r.Extrusion.createWithPlane(curve,plane,height,true);}
    finally{curve.delete();}
  }
  function upright(r,g){
    const pts=g.footprint.map(p=>[p[0],p[1],g.base]);
    const plane=r.Plane.worldXY();plane.origin=pts[0];
    return profile(r,pts,plane,g.top-g.base);
  }
  // Swept sections are source solids, including a complete wide-flange profile.
  // For an oblique sweep, shear a planar extrusion to its exact second end section.
  function linearSolid(r,g){
    const n=g.vertices.length/2;
    if(!Number.isInteger(n)||n<3)return null;
    const ring=g.vertices.slice(0,n),end=g.vertices.slice(n),travel=minus(end[0],ring[0]);
    if(end.some((p,i)=>Math.hypot(...minus(minus(p,ring[i]),travel))>1e-7))return null;
    const sum=[0,0,0];
    for(let i=1;i+1<n;i++){
      const v=cross(minus(ring[i],ring[0]),minus(ring[i+1],ring[0]));
      for(let j=0;j<3;j++)sum[j]+=v[j];
    }
    if(Math.hypot(...sum)<1e-10)return null;
    const normal=unit(sum),u=unit(minus(ring[1],ring[0])),height=dot(normal,travel);
    if(height<=1e-8)return null;
    const e=profile(r,ring,{origin:ring[0],xAxis:u,yAxis:cross(normal,u),zAxis:normal},height);
    if(!e)return null;
    const shift=minus(travel,normal.map(v=>v*height));
    if(Math.hypot(...shift)<1e-8)return e;
    let b;
    try{b=e.toBrep(true);}finally{e.delete();}
    if(!b)return null;
    const tr=r.Transform.identity();
    try{
      for(let i=0;i<3;i++){
        for(let j=0;j<3;j++)tr['m'+i+j]=(i===j?1:0)+shift[i]*normal[j]/height;
        tr['m'+i+'3']=-shift[i]*dot(normal,ring[0])/height;
      }
      if(b.transform(tr)&&b.isValid&&b.isSolid)return b;
      b.delete();return null;
    }finally{tr.delete();}
  }
  function closedMesh(r,g){
    const m=new r.Mesh(),vertices=m.vertices(),faces=m.faces(),normals=m.normals();
    try{
      for(const p of g.vertices)vertices.add(...p);
      for(const f of g.faces){
        if(f.length===3)faces.addTriFace(...f);
        else if(f.length===4)faces.addQuadFace(...f);
        else throw new Error('A roof face has an unsupported outline.');
      }
      normals.computeNormals();m.compact();
      if(!m.isClosed||!m.isValid)throw new Error('An exported shell could not be closed.');
      return m;
    }catch(e){m.delete();throw e;}
    finally{vertices.delete();faces.delete();normals.delete();}
  }
  function nativeGeometry(r,g){
    if(g.type==='closed-polyline')return new r.PolylineCurve([...g.points,g.points[0]]);
    if(g.type==='prism')return upright(r,g);
    if(g.type==='polyhedron'){
      const solid=linearSolid(r,g);
      if(solid?.isValid&&solid.isSolid)return solid;
      solid?.delete();
    }
    return closedMesh(r,g);
  }
  function color(hex){
    const n=parseInt(hex.slice(1),16);
    return {r:n>>16,g:n>>8&255,b:n&255,a:255};
  }
  function encodeDocument(r,items,meta){
    const file=new r.File3dm(),options=new r.File3dmWriteOptions();
    const layers=file.layers(),objects=file.objects(),settings=file.settings(),strings=file.strings();
    const tree=new Map(),empty='00000000-0000-0000-0000-000000000000';
    const roots={Programs:'#cc9a56',Circulation:'#418279',Structure:'#586f7b','Lateral recommendations':'#976178'};
    function layerIndex(path,c){
      let parent=empty,full='',entry;
      for(const [index,name] of path.entries()){
        full+= (full?'::':'')+name;entry=tree.get(full);
        if(!entry){
          const layer=new r.Layer();let stored;
          try{
            layer.name=name;layer.parentLayerId=parent;
            layer.color=color(index===path.length-1?c:roots[path[0]]||'#666666');
            const idx=layers.add(layer);
            if(idx<0)throw new Error('Unable to add Rhino layer '+full);
            stored=layers.get(idx);entry={id:stored.id,index:idx};tree.set(full,entry);
          }finally{stored?.delete();layer.delete();}
        }
        parent=entry.id;
      }
      return entry.index;
    }
    try{
      file.applicationName='Integrated Design III';file.startSectionComments='The Public Institute · Program Organization';
      settings.modelUnitSystem=r.UnitSystem.Feet;settings.modelAbsoluteTolerance=.001;
      strings.set('ID3 · Project',meta.title||'The Public Institute');strings.set('ID3 · Frame',meta.material||'');
      for(const item of items){
        const attr=new r.ObjectAttributes();let shape;
        try{
          shape=nativeGeometry(r,item.geometry);
          if(!shape?.isValid)throw new Error('Invalid model geometry.');
          attr.name=item.name;attr.layerIndex=layerIndex(item.path,item.color||'#888888');
          attr.setUserString('ID3 · Object type',item.kind);
          for(const [k,v] of Object.entries(item.attributes||{}))attr.setUserString(k,String(v));
          const id=objects.add(shape,attr);
          if(!id||id===empty)throw new Error('The model object could not be written.');
        }catch(e){throw new Error(item.name+' · '+e.message);}
        finally{shape?.delete();attr.delete();}
      }
      options.version=7;options.saveUserData=true;
      const bytes=file.toByteArrayOptions(options);
      if(!bytes?.length)throw new Error('An empty file was generated.');
      return Uint8Array.from(bytes);
    }finally{
      // Table classes also expose delete(index). Release their Embind handles explicitly.
      for(const h of [strings,objects,layers,settings])r.Layer.prototype.delete.call(h);
      options.delete();file.delete();
    }
  }
  window.ProgramRhinoWriter={async encode(items,meta={}){return encodeDocument(await runtime(),items,meta);}};
})();
