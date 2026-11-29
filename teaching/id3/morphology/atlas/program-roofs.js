/* Program roof controls use feet above the floor. World geometry is Z-up. */
(function () {
  'use strict';
  const eps=1e-6;
  const controlUV=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]];
  const limit=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function valid(values){return Array.isArray(values)&&values.length===8&&values.every(v=>Number.isFinite(v)&&v>=.01);}
  function heights(b){return valid(b.roofHeights)?b.roofHeights.slice():Array(8).fill(b.height);}
  function gripWeights(index){
    const corners=index%2?[(index+7)%8,(index+1)%8]:[index];
    const shifted=i=>corners.includes(i)?1:0;
    // Full weight translates the selected edge or corner. Half weight keeps
    // adjoining midpoints aligned with a corner-only displacement.
    return controlUV.map((_,i)=>i%2?(shifted(i-1)+shifted((i+1)%8))/2:shifted(i));
  }
  function minimumGripHeight(b,index,floor=b.heightLocked?b.height:.01){
    const current=heights(b),weights=gripWeights(index);
    // Rebuilt neighboring edges take their heights from the new corners,
    // so their former midpoints do not constrain a whole-edge translation.
    const limits=weights.map((w,i)=>w&&(index%2===0||w===1)?(floor-current[i])/w:-Infinity);
    return Math.max(floor,current[index]+Math.max(...limits));
  }
  function withGripHeight(b,index,h){
    const current=heights(b),delta=h-current[index];
    if(delta===0)return current;
    const floor=b.heightLocked?b.height:.01;
    const next=gripWeights(index).map((w,i)=>{
      const value=i===index?h:current[i]+w*delta;
      // Avoid a nominal .01 ft boundary becoming .0099999999999998 ft
      // on subtraction. Invalid requests still reach the controller's check.
      const roundoff=Number.EPSILON*8*Math.max(1,Math.abs(current[i]),Math.abs(delta));
      return w&&value<floor&&floor-value<=roundoff?floor:value;
    });
    if(index%2){
      // Translating an edge establishes straight slopes on both returns,
      // including on roofs saved with curved returns by an earlier editor.
      for(const mid of [(index+6)%8,(index+2)%8])next[mid]=(next[mid-1]+next[(mid+1)%8])/2;
    }
    return next;
  }
  function peak(b){return valid(b.roofHeights)?Math.max(...b.roofHeights):b.height;}
  function profiled(b){return valid(b.roofHeights)&&b.roofHeights.some(n=>Math.abs(n-b.height)>eps);}
  function world(b,u,v){
    const a=(b.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    const x=(u-.5)*b.length,y=(v-.5)*(b.width??b.area/b.length);
    return [b.x+x*c-y*s,b.y+x*s+y*c];
  }
  function uv(b,p){
    const a=(b.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=p[0]-b.x,dy=p[1]-b.y;
    return [.5+(dx*c+dy*s)/b.length,.5+(-dx*s+dy*c)/(b.width??b.area/b.length)];
  }
  function overlapsPlan(a,b){
    const A=controlUV.filter((_,i)=>i%2===0).map(([u,v])=>world(a,u,v));
    const B=controlUV.filter((_,i)=>i%2===0).map(([u,v])=>world(b,u,v));
    for(const p of [A,B])for(let i=0;i<2;i++){
      const dx=p[i+1][0]-p[i][0],dy=p[i+1][1]-p[i][1],d=Math.hypot(dx,dy);
      const project=q=>q.map(t=>(t[0]*dy-t[1]*dx)/d);
      const x=project(A),y=project(B);
      if(Math.min(Math.max(...x),Math.max(...y))-Math.max(Math.min(...x),Math.min(...y))<=eps)return false;
    }
    return true;
  }
  function exposed(b,boxes){
    if(!b||b.generated)return false;
    return !boxes.some(q=>q.id!==b.id&&!q.generated&&overlapsPlan(b,q)&&
      (q.parent===b.id||q.z>=b.z+peak(b)-eps||
       ((q.id==='outside'||b.id==='outside')&&q.z+peak(q)>b.z+peak(b)+eps)));
  }
  // Monotone cubic Hermite interpolation through each end and midpoint.
  // The bounds of each interval are its two handles, including at a valley or crest.
  function curve(a,b,c,t){
    const d=b-a,e=c-b;
    const tangent=(m,d0)=>m*d0<=0?0:Math.sign(m)*Math.min(Math.abs(m),3*Math.abs(d0));
    const middle=d*e>0?2*d*e/(d+e):0;
    let v0=a,v1=b,s0=tangent((3*d-e)/2,d),s1=middle,f=limit(t,0,1)*2;
    if(f>1){f--;v0=b;v1=c;s0=middle;s1=tangent((3*e-d)/2,e);}
    return v0+(v1-v0)*(3-2*f)*f*f+f*(1-f)*(s0*(1-f)-s1*f);
  }
  function sample(h,u,v){
    const center=(h[1]+h[3]+h[5]+h[7])/4;
    return curve(curve(h[0],h[1],h[2],u),curve(h[7],center,h[3],u),curve(h[6],h[5],h[4],u),v);
  }
  function heightAt(b,x,y){return profiled(b)?sample(b.roofHeights,...uv(b,[x,y])):b.height;}
  function mesh(b){
    const h=heights(b),n=profiled(b)?8:2,triangles=[],rim=[];
    const grid=Array.from({length:n+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
      const u=i/n,v=j/n;return [...world(b,u,v),b.z+sample(h,u,v)];
    }));
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const a=grid[y][x],c=grid[y+1][x+1];
      triangles.push([a,grid[y][x+1],c],[a,c,grid[y+1][x]]);
    }
    for(let i=0;i<n;i++)rim.push(grid[0][i]);
    for(let j=0;j<n;j++)rim.push(grid[j][n]);
    for(let i=n;i>0;i--)rim.push(grid[n][i]);
    for(let j=n;j>0;j--)rim.push(grid[j][0]);
    return {triangles,rim};
  }
  function conformFrame(frame,boxes){
    const roofs=boxes.filter(b=>!b.generated&&profiled(b));
    if(!roofs.length)return;
    function localRoof(b,p){const q=uv(b,p);return q.every(n=>n>=-eps&&n<=1+eps);}
    const key=p=>p.map(v=>Math.round(v*1e5)).join('/');
    const isAtRoof=(b,p)=>Math.abs(b.z+b.height-p[2])<eps&&localRoof(b,p);
    const pinned=new Set();
    for(const b of boxes.filter(b=>!b.generated&&!profiled(b))){
      for(const m of frame.members)for(const p of [m.a,m.b]){
        if((Math.abs(p[2]-b.z)<eps||Math.abs(p[2]-b.z-b.height)<eps)&&localRoof(b,p))pinned.add(key(p));
      }
    }
    const attachments=frame.coreWalls||[];
    function elevation(p){
      if(pinned.has(key(p)))return p[2];
      for(const w of attachments){
        const dx=w.b[0]-w.a[0],dy=w.b[1]-w.a[1],l2=dx*dx+dy*dy;
        if(l2<eps||p[2]<w.a[2]-eps||p[2]>w.top+eps)continue;
        const t=limit(((p[0]-w.a[0])*dx+(p[1]-w.a[1])*dy)/l2,0,1);
        if(Math.hypot(p[0]-w.a[0]-t*dx,p[1]-w.a[1]-t*dy)<.02)return p[2];
      }
      const roof=roofs.find(b=>isAtRoof(b,p));
      return roof?roof.z+heightAt(roof,p[0],p[1]):p[2];
    }
    const out=[];
    for(const m of frame.members){
      const a=m.a,b=m.b,h0=elevation(a),h1=elevation(b);
      const roof=m.kind==='beam'&&roofs.find(box=>isAtRoof(box,a)&&isAtRoof(box,b));
      // Subdivide curving beams so the schematic frame follows the roof between its supports.
      const n=roof?Math.max(1,Math.min(12,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8))):1;
      let prev=[a[0],a[1],h0];
      for(let i=1;i<=n;i++){
        const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
        const z=roof&&i<n?roof.z+heightAt(roof,x,y):h1;
        const next=[x,y,z];out.push({...m,a:prev,b:next});prev=next;
      }
    }
    frame.members=out;
  }
  window.ProgramRoofs={valid,heights,withGripHeight,minimumGripHeight,profiled,peak,heightAt,exposed,mesh,conformFrame};
})();
