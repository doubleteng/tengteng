// Fast depth pass for cameras in motion in the 2D canvas fallback. Use
// the same triangles, normals and profile edges as the full-size image.
export function ranges(rows,line){
  const blocks=new Float32Array(5*rows.length);
  let end=0,k=0;
  for(const {p,clipped,base} of rows){
    const {lo,hi}=base;
    end+=line?(clipped?.lines||p.lines).length:(clipped?clipped.pos.length:p.end-p.start);
    blocks[k++]=end;
    blocks[k++]=(lo[0]+hi[0])*.5;blocks[k++]=(lo[1]+hi[1])*.5;blocks[k++]=(lo[2]+hi[2])*.5;
    blocks[k++]=Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])*.5;
  }
  return blocks;
}
function culled(m,blocks,k,w,h,scale,limit,small){
  const x=blocks[k+1],y=blocks[k+2],z=blocks[k+3],r=blocks[k+4];
  const q=m[12]*x+m[13]*y+m[14]*z+m[15];
  if(q+r<=0||q-r>limit||r*scale<q*small)return true;
  const u=m[0]*x+m[1]*y+m[2]*z+m[3],v=m[4]*x+m[5]*y+m[6]*z+m[7],pad=r*scale;
  return u< -pad||u>q*w+pad||v< -pad||v>q*h+pad;
}
export function movingFaces(renderer,o,m,glass){
  const {w,h}=renderer,verts=o.geometry.attributes.position.array,n=o.geometry.attributes.normal?.array;
  const threshold=renderer.moving?.17:.01;
  const blocks=o.userData.blocks,pixels=glass?renderer.ghost:renderer.pixels;
  const depth=glass?renderer.ghostDepth:renderer.depth;
  const hex=o.material.color.getHex(),cr=(hex>>16)&255,cg=(hex>>8)&255,cb=hex&255;
  const alpha=Math.round(255*o.material.opacity)<<24;
  const scale=Math.max(Math.hypot(m[0],m[1],m[2]),Math.hypot(m[4],m[5],m[6]))*1.01;
  for(let k=0,start=0;k<blocks.length;start=blocks[k],k+=5){
    if(culled(m,blocks,k,w,h,scale,Infinity,.6))continue;
    const end=blocks[k];
    for(let i=start;i<end;i+=9){
      const x=verts[i],y=verts[i+1],z=verts[i+2];
      const X=verts[i+3],Y=verts[i+4],Z=verts[i+5],xx=verts[i+6],yy=verts[i+7],zz=verts[i+8];
      const a=m[12]*x+m[13]*y+m[14]*z+m[15],b=m[12]*X+m[13]*Y+m[14]*Z+m[15],c=m[12]*xx+m[13]*yy+m[14]*zz+m[15];
      if(a<=0||b<=0||c<=0)continue;
      const u=(m[0]*x+m[1]*y+m[2]*z+m[3])/a,v=(m[4]*x+m[5]*y+m[6]*z+m[7])/a;
      const U=(m[0]*X+m[1]*Y+m[2]*Z+m[3])/b,V=(m[4]*X+m[5]*Y+m[6]*Z+m[7])/b;
      const l=(m[0]*xx+m[1]*yy+m[2]*zz+m[3])/c,r=(m[4]*xx+m[5]*yy+m[6]*zz+m[7])/c;
      const area=(U-u)*(r-v)-(l-u)*(V-v);
      if(area> -threshold)continue;
      const bottom=Math.min(h-1,Math.floor(Math.max(v,V,r)-.5)),top=Math.max(0,Math.ceil(Math.min(v,V,r)-.5));
      if(bottom<top||Math.max(u,U,l)<0||Math.min(u,U,l)>w)continue;
      const d=(m[8]*x+m[9]*y+m[10]*z+m[11])/a,D=(m[8]*X+m[9]*Y+m[10]*Z+m[11])/b;
      const e=(m[8]*xx+m[9]*yy+m[10]*zz+m[11])/c;
      const dx=((D-d)*(r-v)-(e-d)*(V-v))/area,dy=((e-d)*(U-u)-(D-d)*(l-u))/area;
      const light=n?.72+.31*Math.max(0,.42*n[i]+.78*n[i+1]+.45*n[i+2]):.9618;
      const color=alpha|(Math.min(255,cr*light)|0)|(Math.min(255,cg*light)<<8)|(Math.min(255,cb*light)<<16);
      const s0=(U-u)/(V-v),s1=(l-U)/(r-V),s2=(u-l)/(v-r);
      for(let py=top;py<=bottom;py++){
        const y=py+.5;
        let left=Infinity,right=-Infinity;
        if((v>y)!==(V>y)){left=right=u+(y-v)*s0;}
        if((V>y)!==(r>y)){const q=U+(y-V)*s1;left=Math.min(left,q);right=Math.max(right,q);}
        if((r>y)!==(v>y)){const q=l+(y-r)*s2;left=Math.min(left,q);right=Math.max(right,q);}
        const min=Math.max(0,Math.ceil(left-.500001)),max=Math.min(w-1,Math.floor(right-.499999));
        let z0=d+dy*(y-v)+dx*(min+.5-u);
        for(let t=py*w+min,last=py*w+max;t<=last;t++,z0+=dx){
          if(z0>=depth[t]||z0< -1||z0>1||glass&&z0>=renderer.depth[t])continue;
          depth[t]=z0;pixels[t]=color;
        }
      }
    }
  }
}

// A profile samples a subpixel location, while the face depth comes
// from the pixel centre. On an uninterrupted plane the neighbouring
// depths give its exact screen-space slope. Test the profile at its own
// location so a biased edge behind a thin pane cannot show through.
// At silhouettes and creases retain the normal edge tolerance.
export function behindPlane(depth,i,w,x,y,z){
  const d=depth[i];
  if(!Number.isFinite(d))return false;
  const left=depth[i-1],right=depth[i+1],up=depth[i-w],down=depth[i+w];
  if(!(Math.abs(left+right-2*d)<1e-7&&Math.abs(up+down-2*d)<1e-7))return false;
  return z>d+(right-left)*.5*x+(down-up)*.5*y+2e-7;
}

export function movingProfiles(renderer,o,m){
  const {w,h,depth,pixels,edgeMask}=renderer;
  const a=o.geometry.attributes.position.array,blocks=o.userData.blocks,faint=o.userData.context;
  const scale=Math.max(Math.hypot(m[0],m[1],m[2]),Math.hypot(m[4],m[5],m[6]))*1.01;
  const overview=a.length>300000;
  const cap=faint?renderer.contextDistance:Infinity,threshold=faint?(overview?12:7):overview?9:3;
  const hex=o.material.color.getHex(),red=hex>>16,green=(hex>>8)&255,blue=hex&255;
  const strength=faint?23:Math.round(o.material.opacity*195),weight=256-strength;
  const color=(strength<<24)|(blue<<16)|(green<<8)|red;
  for(let k=0,start=0;k<blocks.length;start=blocks[k],k+=5){
    if(culled(m,blocks,k,w,h,scale,cap,threshold*.6))continue;
    const end=blocks[k];
    for(let i=start;i<end;i+=6){
      const x=a[i],y=a[i+1],z=a[i+2],X=a[i+3],Y=a[i+4],Z=a[i+5];
      const A=m[12]*x+m[13]*y+m[14]*z+m[15],B=m[12]*X+m[13]*Y+m[14]*Z+m[15];
      if(A<=0||B<=0)continue;
      const u=(m[0]*x+m[1]*y+m[2]*z+m[3])/A,v=(m[4]*x+m[5]*y+m[6]*z+m[7])/A;
      const l=(m[0]*X+m[1]*Y+m[2]*Z+m[3])/B,r=(m[4]*X+m[5]*Y+m[6]*Z+m[7])/B;
      if(Math.max(l,u)<0||Math.min(l,u)>=w||Math.max(r,v)<0||Math.min(r,v)>=h)continue;
      const count=Math.ceil(Math.max(Math.abs(l-u),Math.abs(r-v)));
      if(count<threshold)continue;
      const dx=(l-u)/count,dy=(r-v)/count;
      const d=(m[8]*x+m[9]*y+m[10]*z+m[11])/A,dz=((m[8]*X+m[9]*Y+m[10]*Z+m[11])/B-d)/count;
      const from=Math.max(0,Math.ceil(dx>0?-u/dx:dx<0?(w-u)/dx:0),Math.ceil(dy>0?-v/dy:dy<0?(h-v)/dy:0));
      const until=Math.min(count,from+Math.max(w,h)+1);
      for(let j=from;j<=until;j++){
        const px=u+j*dx,py=v+j*dy;if(px<0||px>=w||py<0||py>=h)continue;
        const index=(py|0)*w+(px|0);
        const z0=d+j*dz;
        if(edgeMask[index]||z0< -1||z0>1||z0>depth[index]+renderer.lineBias*2)continue;
        if(behindPlane(depth,index,w,px-(px|0)-.5,py-(py|0)-.5,z0))continue;
        edgeMask[index]=faint?1:2;
        const p=pixels[index];
        if(!p)pixels[index]=color;
        else pixels[index]=(p&0xff000000)|(((p&255)*weight+red*strength)>>8)|
          ((((p>>8)&255)*weight+green*strength)&0xff00)|(((((p>>16)&255)*weight+blue*strength)&0xff00)<<8);
      }
    }
  }
}
