import * as T from '../../../lib/three.module.min.js';

// The registered drawings use y = 0 for the entrance floor, including the
// school podium over the railway. The site is independent of the foundation.
export function siteGround(model){
  const {lo,hi}=model.bounds,change=model.zone?.gradeChange;
  const pad=Math.min(16,Math.max(3.2,Math.hypot(hi[0]-lo[0],hi[2]-lo[2])*.11));
  const left=lo[0]-pad,right=hi[0]+pad,back=lo[2]-pad,front=hi[2]+pad;
  const width=right-left,depth=front-back,grade=-.025;
  const scale=256/Math.max(width,depth),w=Math.ceil(width*scale),h=Math.ceil(depth*scale);
  // A soft contact shadow from the installed ground storey, including
  // its open courts. Nothing here adds a floor or alters an elevation.
  const mask=new Float32Array(w*h),tmp=new Float32Array(w*h);
  for(const p of model.parts){
    if(p.bb.lo[1]>4.5||p.bb.hi[1]<(change?.west||0)-.01)continue;
    const pos=model.geometry.batches.get(p.key).pos;
    for(let k=p.start;k<p.end;k+=9){
      const a=Math.max(0,pos[k+1]),b=Math.max(0,pos[k+4]),c=Math.max(0,pos[k+7]);
      if(Math.min(a,b,c)>4.5)continue;
      const x=(pos[k]-left-.34*Math.min(4.5,a))*w/width,y=(front-pos[k+2]+.19*Math.min(4.5,a))*h/depth;
      const u=(pos[k+3]-left-.34*Math.min(4.5,b))*w/width,v=(front-pos[k+5]+.19*Math.min(4.5,b))*h/depth;
      const s=(pos[k+6]-left-.34*Math.min(4.5,c))*w/width,t=(front-pos[k+8]+.19*Math.min(4.5,c))*h/depth;
      const d=(u-x)*(t-y)-(v-y)*(s-x);
      if(Math.abs(d)<.008)continue;
      for(let j=Math.max(0,Math.floor(Math.min(y,v,t)));j<=Math.min(h-1,Math.max(y,v,t));j++){
        for(let i=Math.max(0,Math.floor(Math.min(x,u,s)));i<=Math.min(w-1,Math.max(x,u,s));i++){
          const r=((i+.5-x)*(t-y)-(j+.5-y)*(s-x))/d;
          const l=((j+.5-y)*(u-x)-(i+.5-x)*(v-y))/d;
          if(r>=0&&l>=0&&r+l<=1)mask[j*w+i]=1;
        }
      }
    }
  }
  for(let n=0;n<4;n++){
    for(let i=1;i<mask.length-1;i++)tmp[i]=(mask[i-1]+2*mask[i]+mask[i+1])*.25;
    for(let i=w;i<mask.length-w;i++)mask[i]=(tmp[i-w]+2*tmp[i]+tmp[i+w])*.25;
  }
  const texels=new Uint8Array(w*h*4);
  for(let i=0;i<mask.length;i++){
    const value=mask[i];
    texels[4*i]=222-value*47;texels[4*i+1]=224-value*42;texels[4*i+2]=214-value*36;texels[4*i+3]=255;
  }
  const map=new T.DataTexture(texels,w,h,T.RGBAFormat);
  map.colorSpace=T.SRGBColorSpace;map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const g=new T.PlaneGeometry(width,depth,change?3:1,change?3:1);
  g.rotateX(-Math.PI/2);g.translate((left+right)/2,grade,(front+back)/2);
  // Both renderers use the same two level approaches and two ramps.
  // Their diagonal ridge lies under the entrance court.
  if(change){
    const {x0,x1,z0,z1,west}=change,attr=g.attributes;
    const xs=[left,x0,x1,right],zs=[back,z0,z1,front];
    const faces=[];
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=xs[i],z=zs[j],k=i+4*j;
      attr.position.setXYZ(k,x,grade+(Math.max(i,j)<=1?west:0),z);
      attr.uv.setXY(k,(x-left)/width,(front-z)/depth);
      if(i<3&&j<3)faces.push(k,k+4,k+5,k,k+5,k+1);
    }
    g.setIndex(faces);g.computeBoundingSphere();
  }
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
  mesh.renderOrder=-5;
  mesh.userData.site={left,right,front,back,grade,change,w,h,colors:new Uint32Array(texels.buffer)};
  mesh.raycast=()=>{};
  return mesh;
}
export function groundAlpha(stage){
  return stage===0?.61:stage===1?.98:stage===5?.72:.27;
}

// Intersect each scanline with the same world plane used by WebGL. Unlike
// projecting its corners, this also works when zoomed in over the site.
export function paintSite(renderer,mesh,inverse){
  const {w,h,depth,pixels}=renderer;
  const {left,right,front,back,grade,w:tw,h:th,colors}=mesh.userData.site;
  const m=inverse.elements,k=m[9]-grade*m[11];
  if(Math.abs(k)<1e-10)return;
  const alpha=mesh.material.opacity,keep=1-alpha,byte=Math.round(alpha*255)<<24;
  const slope=mesh.userData.site.change;
  if(slope){
    // Solve (Y - aX - bZ - cW) = 0 in homogeneous coordinates.
    // Each patch owns its lower bound and excludes the upper one.
    const {west,x0,x1,z0,z1}=slope;
    const ax=-west/(x1-x0),az=-west/(z1-z0);
    const planes=[[0,0,grade+west],[ax,0,grade-ax*x1],[0,az,grade-az*z1],[0,0,grade]];
    for(const [idx,[a,b,c]] of planes.entries()){
      const L=i=>m[i+1]-a*m[i]-b*m[i+2]-c*m[i+3];
      const k=L(8);if(Math.abs(k)<1e-10)continue;
      const step=2/w,dd=-step*L(0)/k;
      for(let j=0;j<h;j++){
        const v=1-(2*j+1)/h,u=1/w-1;
        let d=-(L(0)*u+L(4)*v+L(12))/k;
        const at=n=>m[n]*u+m[4+n]*v+m[8+n]*d+m[12+n];
        let X=at(0),Z=at(2),W=at(3);
        const dx=m[0]*step+m[8]*dd,dz=m[2]*step+m[10]*dd,dw=m[3]*step+m[11]*dd;
        for(let i=j*w,end=i+w;i<end;i++,X+=dx,Z+=dz,W+=dw,d+=dd){
          if(W<=0||d< -1||d>1||depth[i]<=d)continue;
          const x=X/W,z=Z/W;if(x<left||x>=right||z<=back||z>front)continue;
          const A=(x-x0)/(x1-x0),B=(z-z0)/(z1-z0);
          if((Math.max(A,B)>=1?3:Math.max(A,B)<0?0:A>=B?1:2)!==idx)continue;
          const col=colors[Math.floor((front-z)/(front-back)*th)*tw+Math.floor((x-left)/(right-left)*tw)],old=pixels[i];
          pixels[i]=old?0xff000000|((old&255)*keep+(col&255)*alpha)|
            ((((old>>8)&255)*keep+((col>>8)&255)*alpha)<<8)|((((old>>16)&255)*keep+((col>>16)&255)*alpha)<<16):byte|(col&0xffffff);
          if(alpha>.9)depth[i]=d;
        }
      }
    }
    return;
  }
  for(let j=0;j<h;j++){
    const y=1-(2*j+1)/h;
    const d=((grade*m[7]-m[5])*y+grade*m[15]-m[13])/k;
    if(d< -1||d>1)continue;
    const q=m[7]*y+m[11]*d+m[15];if(q<=0)continue;
    const dx=2*m[0]/(q*w),dz=2*m[2]/(q*w);
    let x=(m[0]*(1/w-1)+m[4]*y+m[8]*d+m[12])/q;
    let z=(m[2]*(1/w-1)+m[6]*y+m[10]*d+m[14])/q;
    for(let i=j*w,end=i+w;i<end;i++,x+=dx,z+=dz){
      if(x<left||x>=right||z<=back||z>front||depth[i]<=d)continue;
      const color=colors[Math.floor((front-z)/(front-back)*th)*tw+Math.floor((x-left)/(right-left)*tw)];
      const old=pixels[i];
      if(!old)pixels[i]=byte|(color&0xffffff);
      else pixels[i]=0xff000000|((old&255)*keep+(color&255)*alpha)|
        ((((old>>8)&255)*keep+((color>>8)&255)*alpha)<<8)|
        ((((old>>16)&255)*keep+((color>>16)&255)*alpha)<<16);
      if(alpha>.9)depth[i]=d;
    }
  }
}
