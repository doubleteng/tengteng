// A small depth buffer for the offline Canvas viewer and the stage thumbnails.
// Projected z increases away from the camera. Only physical glazing blends.
(function(root){
'use strict';
function rgba(rgb){
 return (0xff000000 | (rgb&255)<<16 | (rgb&0xff00) | rgb>>>16)>>>0;
}
class DepthRaster {
 constructor(width,height,background,trackHits=false){
  this.width=width;this.height=height;
  this.bytes=new Uint8ClampedArray(width*height*4);
  this.pixels=new Uint32Array(this.bytes.buffer);
  this.depth=new Float64Array(width*height);
  this.hits=trackHits?new Int32Array(width*height):null;
  this.hitDepth=trackHits?new Float64Array(width*height):null;
  this.clear(background);
 }
 clear(background){
  this.pixels.fill(rgba(background));this.depth.fill(Infinity);
  if(this.hits){this.hits.fill(-1);this.hitDepth.fill(Infinity);}
 }
 triangle(a,b,c,rgb,alpha,id){
  const width=this.width,height=this.height;
  const left=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5));
  const right=Math.min(width-1,Math.floor(Math.max(a[0],b[0],c[0])-.5));
  const top=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5));
  const bottom=Math.min(height-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));
  if(left>right||top>bottom)return;
  const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1];
  const area=bx*cy-by*cx;
  if(Math.abs(area)<1e-10)return;
  const ux=cy/area,uy=-cx/area,vx=-by/area,vy=bx/area;
  const u0=(left+.5-a[0])*ux+(top+.5-a[1])*uy;
  const v0=(left+.5-a[0])*vx+(top+.5-a[1])*vy;
  const bz=b[2]-a[2],cz=c[2]-a[2];
  const packed=rgba(rgb),solid=alpha===1;
  const red=rgb>>>16,green=(rgb>>>8)&255,blue=rgb&255;
  for(let y=top;y<=bottom;y++){
   const dy=y-top;let u=u0+dy*uy,v=v0+dy*vy;
   let pixel=y*width+left;
   for(let x=left;x<=right;x++,pixel++,u+=ux,v+=vx){
    if(u < -1e-10 || v < -1e-10 || u+v > 1+1e-10)continue;
    const z=a[2]+u*bz+v*cz;
    if(z < -1||z > 1||z>=this.depth[pixel])continue;
    if(solid){
     this.depth[pixel]=z;this.pixels[pixel]=packed;
    }else{
     const i=4*pixel;
     this.bytes[i]+=(red-this.bytes[i])*alpha;
     this.bytes[i+1]+=(green-this.bytes[i+1])*alpha;
     this.bytes[i+2]+=(blue-this.bytes[i+2])*alpha;
    }
    if(this.hits&&z<this.hitDepth[pixel]){this.hits[pixel]=id;this.hitDepth[pixel]=z;}
   }
  }
 }
 line(a,b,rgb){
  // Section-cut ink shares the surface depth; other members can occlude it.
  const dx=b[0]-a[0],dy=b[1]-a[1],steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)));
  if(!steps)return;
  const packed=rgba(rgb),slope=Math.abs(b[2]-a[2])/steps;
  let t0=0,t1=1;
  for(const [v,d,max] of [[a[0],dx,this.width],[a[1],dy,this.height]]){
   if(d===0){if(v<0||v>max)return;continue;}
   const lo=-v/d,hi=(max-v)/d;
   t0=Math.max(t0,Math.min(lo,hi));t1=Math.min(t1,Math.max(lo,hi));
  }
  for(let i=Math.ceil(t0*steps);i<=Math.floor(t1*steps);i++){
   const t=i/steps,x=Math.floor(a[0]+dx*t),y=Math.floor(a[1]+dy*t);
   if(x<0||x>=this.width||y<0||y>=this.height)continue;
   const p=y*this.width+x,z=a[2]+(b[2]-a[2])*t;
   if(z>=-1&&z<=1&&z<=this.depth[p]+2*slope+1e-7)this.pixels[p]=packed;
  }
 }
}
root.AtlasDepthRaster=DepthRaster;
})(typeof window!=='undefined'?window:globalThis);
