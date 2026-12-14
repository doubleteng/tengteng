import {Matrix4,Vector3} from '../../../lib/three.module.min.js';

// Depth-buffer renderer for orthographic and perspective views in classrooms where WebGL is disabled.
// It reads the same triangle meshes and section plane used by the GPU viewport.
export class SoftwareRenderer {
  constructor(){
    this.domElement=document.createElement('canvas');
    this.ctx=this.domElement.getContext('2d',{alpha:true});
    if(!this.ctx)throw Error('Your browser could not initialize its drawing surface.');
    this.projection=new Matrix4();this.viewDir=new Vector3();
  }
  setPixelRatio() {}
  setSize(width,height){
    const ratio=Math.min(1.2,1024/Math.max(width,height));
    const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
    if(this.w===w&&this.h===h)return;
    this.w=this.domElement.width=w;this.h=this.domElement.height=h;
    this.image=this.ctx.createImageData(w,h);this.pixels=new Uint32Array(this.image.data.buffer);
    this.edgeMask=new Uint8Array(w*h);this.depth=new Float32Array(w*h);this.ghostDepth=new Float32Array(w*h);this.ghost=new Uint32Array(w*h);
  }
  dispose(){this.edgeMask=null;this.depth=null;this.pixels=null;this.image=null;this.ghost=null;this.ghostDepth=null;}
  forceContextLoss(){}
  shade(rgb,nx,ny,nz){
    const facing=nx*this.viewDir.x+ny*this.viewDir.y+nz*this.viewDir.z>0?-1:1;
    const l=.72+.31*Math.max(0,(.42*nx+.78*ny+.45*nz)*facing);
    const r=Math.min(255,((rgb>>16)&255)*l),g=Math.min(255,((rgb>>8)&255)*l),b=Math.min(255,(rgb&255)*l);
    return (0xff000000|((b|0)<<16)|((g|0)<<8)|(r|0))>>>0;
  }
  render(scene,camera){
    if(!this.image)return;
    const w=this.w,h=this.h;this.depth.fill(Infinity);this.pixels.fill(0);
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);camera.getWorldDirection(this.viewDir);
    this.projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const matrix=obj=>{
      const m=new Matrix4().multiplyMatrices(this.projection,obj.matrixWorld).elements;
      return [(m[0]+m[3])*w/2,(m[4]+m[7])*w/2,(m[8]+m[11])*w/2,(m[12]+m[15])*w/2,
        (m[3]-m[1])*h/2,(m[7]-m[5])*h/2,(m[11]-m[9])*h/2,(m[15]-m[13])*h/2,
        m[2],m[6],m[10],m[14],m[3],m[7],m[11],m[15]];
    };
    const solid=[],ghost=[],edges=[];
    scene.traverseVisible(obj=>{
      if(!obj.visible||!obj.geometry)return;
      if(obj.isMesh)(obj.material.transparent?ghost:solid).push(obj);
      if(obj.isLineSegments)edges.push(obj);
    });
    for(const obj of solid)this.drawMesh(obj,matrix(obj),false);
    if(ghost.length){
      this.ghostDepth.fill(Infinity);this.ghost.fill(0);
      for(const obj of ghost)this.drawMesh(obj,matrix(obj),true);
      for(let i=0;i<this.ghost.length;i++){
        if(!this.ghost[i])continue;
        const p=this.pixels[i],q=this.ghost[i];
        const a=(q>>>24)/255,back=1-a;
        if(!p)this.pixels[i]=q;
        else this.pixels[i]=0xff000000|
          (((p&255)*back+(q&255)*a)|0)|
          (((((p>>8)&255)*back+((q>>8)&255)*a)|0)<<8)|
          (((((p>>16)&255)*back+((q>>16)&255)*a)|0)<<16);
      }
    }
    // Bias by projected depth resolution so small axonometric parts do
    // not show all hidden edges through their front faces.
    this.lineBias=camera.isOrthographicCamera?Math.max(1e-7,(camera.top-camera.bottom)/camera.zoom/(camera.far-camera.near)*1.3/h):.000009;
    // Outlines shared by two pieces must not darken each time a face is drawn.
    this.edgeMask.fill(0);
    for(const obj of edges)this.drawEdges(obj,matrix(obj));
    this.ctx.putImageData(this.image,0,0);
  }
  drawMesh(obj,m,ghost){
    const w=this.w,h=this.h, a=obj.geometry.attributes.position.array,n=obj.geometry.attributes.normal?.array;
    const color=obj.material.color.getHex(),plane=obj.material.clippingPlanes?.[0];
    const ids=obj.geometry.index?.array,count=Math.min(obj.geometry.drawRange.count,ids?ids.length:a.length/3);
    const distance=(x,y,z)=>plane?plane.normal.x*x+plane.normal.y*y+plane.normal.z*z+plane.constant:1;
    const depth=ghost?this.ghostDepth:this.depth, pix=ghost?this.ghost:this.pixels;
    // Highlight meshes share their source triangles and sit very slightly in front.
    const bias=obj.material.polygonOffsetFactor<0?-.00012:0;
    for(let k=0;k<count;k+=3){
      const i=(ids?ids[k]:k)*3,j=(ids?ids[k+1]:k+1)*3,t=(ids?ids[k+2]:k+2)*3;
      const x=a[i],y=a[i+1],z=a[i+2], bx=a[j],by=a[j+1],bz=a[j+2],cx=a[t],cy=a[t+1],cz=a[t+2];
      const qa=distance(x,y,z),qb=distance(bx,by,bz),qc=distance(cx,cy,cz);
      if(qa<0&&qb<0&&qc<0)continue;
      const W=(x,y,z)=>m[12]*x+m[13]*y+m[14]*z+m[15];
      const wa=W(x,y,z),wb=W(bx,by,bz),wc=W(cx,cy,cz);if(Math.min(wa,wb,wc)<=.0001)continue;
      const u=(m[0]*x+m[1]*y+m[2]*z+m[3])/wa,v=(m[4]*x+m[5]*y+m[6]*z+m[7])/wa,d=(m[8]*x+m[9]*y+m[10]*z+m[11])/wa+bias;
      const ub=(m[0]*bx+m[1]*by+m[2]*bz+m[3])/wb,vb=(m[4]*bx+m[5]*by+m[6]*bz+m[7])/wb,db=(m[8]*bx+m[9]*by+m[10]*bz+m[11])/wb+bias;
      const uc=(m[0]*cx+m[1]*cy+m[2]*cz+m[3])/wc,vc=(m[4]*cx+m[5]*cy+m[6]*cz+m[7])/wc,dc=(m[8]*cx+m[9]*cy+m[10]*cz+m[11])/wc+bias;
      const denom=(ub-u)*(vc-v)-(uc-u)*(vb-v);
      if(Math.abs(denom)<.01)continue;
      const minX=Math.max(0,Math.floor(Math.min(u,ub,uc))),maxX=Math.min(w-1,Math.ceil(Math.max(u,ub,uc)));
      const minY=Math.max(0,Math.floor(Math.min(v,vb,vc))),maxY=Math.min(h-1,Math.ceil(Math.max(v,vb,vc)));
      const du1=(vc-v)/denom,dv1=(u-uc)/denom,du2=(v-vb)/denom,dv2=(ub-u)/denom;
      const t1=(minX+.5-u)*du1+(minY+.5-v)*dv1,t2=(minX+.5-u)*du2+(minY+.5-v)*dv2;
      const shade=n?this.shade(color,n[i],n[i+1],n[i+2]):this.shade(color,0,1,0);
      for(let py=minY;py<=maxY;py++){
        let s=t1+(py-minY)*dv1,t=t2+(py-minY)*dv2;
        for(let px=minX,k=py*w+px;px<=maxX;px++,k++,s+=du1,t+=du2){
          if(s<-.000001||t<-.000001||s+t>1.000001)continue;
          const here=d+s*(db-d)+t*(dc-d);
          if(here>=depth[k]||(ghost&&here>=this.depth[k])||(plane&&qa+s*(qb-qa)+t*(qc-qa)<0))continue;
          depth[k]=here;pix[k]=ghost?(shade&0xffffff)|(Math.max(1,Math.round(obj.material.opacity*255))<<24):shade;
        }
      }
    }
  }
  drawEdges(obj,m){
    const a=obj.geometry.attributes.position.array,w=this.w,h=this.h;
    const plane=obj.material.clippingPlanes?.[0], faint=obj.material.opacity<.2, top=obj.material.depthTest===false;
    const ids=obj.geometry.index?.array,count=Math.min(obj.geometry.drawRange.count,ids?ids.length:a.length/3);
    const color=obj.material.color.getHex(),r0=color>>16,g0=(color>>8)&255,b0=color&255;
    for(let k=0;k<count;k+=2){
      const i=(ids?ids[k]:k)*3,j=(ids?ids[k+1]:k+1)*3;
      const x=a[i],y=a[i+1],z=a[i+2],X=a[j],Y=a[j+1],Z=a[j+2];
      const qa=plane?plane.normal.x*x+plane.normal.y*y+plane.normal.z*z+plane.constant:1;
      const qb=plane?plane.normal.x*X+plane.normal.y*Y+plane.normal.z*Z+plane.constant:1;
      if(qa<0&&qb<0)continue;
      const wa=m[12]*x+m[13]*y+m[14]*z+m[15],wb=m[12]*X+m[13]*Y+m[14]*Z+m[15];if(wa<=.0001||wb<=.0001)continue;
      const u=(m[0]*x+m[1]*y+m[2]*z+m[3])/wa,v=(m[4]*x+m[5]*y+m[6]*z+m[7])/wa,d=(m[8]*x+m[9]*y+m[10]*z+m[11])/wa;
      const du=(m[0]*X+m[1]*Y+m[2]*Z+m[3])/wb-u,dv=(m[4]*X+m[5]*Y+m[6]*Z+m[7])/wb-v,dd=(m[8]*X+m[9]*Y+m[10]*Z+m[11])/wb-d;
      const steps=Math.ceil(Math.max(Math.abs(du),Math.abs(dv)));
      if(!steps||Math.max(u,u+du)<0||Math.max(v,v+dv)<0||Math.min(u,u+du)>=w||Math.min(v,v+dv)>=h)continue;
      const opacity=top?.98:Math.min(.85,obj.material.opacity??.5);
      for(let j=0;j<=steps;j++){
        const t=j/steps,px=Math.floor(u+t*du),py=Math.floor(v+t*dv);
        if(px<0||px>=w||py<0||py>=h||(plane&&qa+t*(qb-qa)<0))continue;
        const k=py*w+px;if(!top&&(d+t*dd>this.depth[k]+this.lineBias ||(faint&&d+t*dd>this.ghostDepth[k]+this.lineBias)))continue;
        const priority=top?3:faint?1:2;
        if(this.edgeMask[k]>=priority)continue;
        this.edgeMask[k]=priority;
        const p=this.pixels[k];if(!p){this.pixels[k]=((top?0xff000000:faint?0x23000000:0x53000000)|(b0<<16)|(g0<<8)|r0)>>>0;continue;}
        const r=((p&255)*(1-opacity)+r0*opacity)|0,g=(((p>>8)&255)*(1-opacity)+g0*opacity)|0,b=(((p>>16)&255)*(1-opacity)+b0*opacity)|0;
        this.pixels[k]=(p&0xff000000)|(b<<16)|(g<<8)|r;
      }
    }
  }
}
