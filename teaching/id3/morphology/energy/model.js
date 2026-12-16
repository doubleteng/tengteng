import * as T from '../../lib/three.module.min.js';
import {OrbitControls} from '../../lib/controls/OrbitControls.js';
import {mergeGeometries} from '../../lib/utils/BufferGeometryUtils.js';

const v=(...a)=>new T.Vector3(...a);
const paper=0xf3f1df, concrete=0xd3cebd, steel=0x385753, timber=0xc89760,
  sun=0xe39613, water=0x1477b1, light=0x00897e, sky=0xa3d2d7, cell=0x385574;
const rad=Math.PI/180;
function release(group){
  group.traverse(o=>{
    o.geometry?.dispose();
    o.material?.map?.dispose();
    o.material?.dispose();
  });
  group.clear();
}
function draw(p,step){
  const root=new T.Group(),batches=new Map(),edges=[];
  const kind=p.form,[nx,nz,levels]=p.dimensions,pv=p.type==='Photovoltaics';
  const is=(...forms)=>forms.includes(kind);
  const cut=step>=2,detail=step===3,focus=step===1;
  const glass=focus&&!pv?sun:sky,panel=focus?sun:cell;
  function add(g,c,x,y,z,angle=0,outline=true){
    g.rotateZ(angle);g.translate(x,y,z);
    if(outline)edges.push(new T.EdgesGeometry(g,28));
    if(!batches.has(c))batches.set(c,[]);
    batches.get(c).push(g.index?g.toNonIndexed():g);
    if(g.index)g.dispose();
  }
  function box(x,y,z,w,h,d,c=paper,a=0,edge=true){
    if(Math.min(w,h,d)>0)add(new T.BoxGeometry(w,h,d),c,x,y,z,a,edge);
  }
  function slope(x,y,X,Y,z,t,d,c){
    if(Math.hypot(X-x,Y-y)<.0001)return;
    box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y),t,d,c,Math.atan2(Y-y,X-x));
  }
  function path(points,color,r=.025,arrow=true){
    const pts=points.map(a=>v(...a));
    const chain=new T.CurvePath();
    for(let i=1;i<pts.length;i++)chain.add(new T.LineCurve3(pts[i-1],pts[i]));
    const mat=new T.MeshBasicMaterial({color});
    root.add(new T.Mesh(new T.TubeGeometry(chain,Math.max(24,pts.length*3),r,6,false),mat));
    if(arrow){
      const last=pts.at(-1),dir=last.clone().sub(pts.at(-2)).normalize();
      const tip=new T.Mesh(new T.ConeGeometry(3.2*r,8*r,12),mat);
      tip.quaternion.setFromUnitVectors(v(0,1,0),dir);
      tip.position.copy(last).addScaledVector(dir,-2*r);
      root.add(tip);
    }
  }
  function label(txt,x,y,z,size){
    const cn=document.createElement('canvas');cn.width=cn.height=100;
    const ctx=cn.getContext('2d');ctx.font='bold 74px sans-serif';ctx.fillStyle='#253e42';
    ctx.textAlign='center';ctx.fillText(txt,50,77);
    const o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cn),depthTest:false}));
    o.position.set(x,y,z);o.scale.setScalar(size);o.renderOrder=5;root.add(o);
  }
  function globe(){
    const bounds=new T.Box3().setFromObject(root),sz=bounds.getSize(v()),center=bounds.getCenter(v());
    const R=Math.max(Math.hypot(sz.x,sz.z)*.62,sz.y*1.24);
    const pos=(x,y,z)=>[center.x+x*R,y*R,center.z+z*R];
    path(Array.from({length:121},(_,j)=>pos(Math.sin(j*Math.PI/60),0,Math.cos(j*Math.PI/60))),steel,R*.002,false);
    for(const [letter,x,z] of [['N',0,-1],['E',1,0],['S',0,1],['W',-1,0]]){
      label(letter,...pos(x*1.08,0,z*1.08),R*.098);
    }
    const f=p.lat*rad;
    for(const [dec,c] of [[23.44,0xd75624],[0,0xb67b00],[-23.44,0x4786a7]]){
      const d=dec*rad,limit=Math.acos(-Math.tan(f)*Math.tan(d));
      const arc=Array.from({length:97},(_,i)=>{
        const h=limit*(i/48-1),a=Math.cos(d)*Math.cos(h);
        return pos(-Math.cos(d)*Math.sin(h),Math.sin(f)*Math.sin(d)+Math.cos(f)*a,Math.sin(f)*a-Math.cos(f)*Math.sin(d));
      });
      path(arc,c,R*.004,false);add(new T.SphereGeometry(R*.024,16,10),c,...arc[48],0,false);
    }
  }
  // Coordinates are proportional study units. Every section is built from the same bay profile as the whole.
  const side=is('reveal','block','plenum','lens','wave','eave','slot','hall');
  const W=cut?4:nx*4,D=cut?3:nz*3,H=cut?4:levels*3;
  function mass(w,d,h,floors,x=0,z=0){
    const rise=h/floors;
    for(let j=0;j<floors;j++){
      box(x,j*rise+.09,z,w,.18,d,concrete);
      for(const s of [-1,1]){
        box(x,j*rise+rise/2+.09,z+s*(d/2-.14),w-.4,rise-.18,.15,sky);
        box(x+s*(w/2-.12),j*rise+rise/2+.09,z,.18,rise-.18,d-.46,paper);
        const n=Math.max(1,Math.round(w/3));
        for(let k=0;k<=n;k++)box(x-w/2+.1+(w-.2)*k/n,j*rise+rise/2+.09,z+s*(d/2-.14),.18,rise-.18,.28,steel);
      }
    }
    box(x,h+.08,z,w,.16,d,concrete);
  }
  function facade(){
    const n=cut?1:nx, floors=cut?1:levels, ht=H/floors;
    const sill=ht*(is('reveal') ? .25:is('slot') ? .81:is('block','lens') ? .03:.64);
    const mat=is('reveal')?0xb57758:is('eave','hall')?timber:concrete;
    const top=ht-.19;
    for(let j=0;j<floors;j++){
      const b=j*ht;
      if(!detail&&!j)box(.1,b-.09,0,W-.2,.18,D,concrete);
      if(j)box(0,b-.095,0,W,.19,D,concrete);
      if(!cut){
        box(W/2-.09,b+ht/2,0,.18,ht-.04,D-.4,mat);
        for(const s of [-1,1]){
          if(is('reveal','eave','hall','slot')){
            for(let r=0;r<n;r++){
              const x=-W/2+2+4*r,z=s*(D/2-.09);
              box(x,b+sill/2,z,4,sill,.18,mat);
              box(x,b+(top+sill)/2,z-s*.14,3.12,top-sill,.08,glass);
              for(const sign of [-1,1])box(x+sign*1.78,b+(top+sill)/2,z-s*.06,.44,top-sill,.32,mat);
              box(x,b+(top+sill)/2,z-s*.1,.07,top-sill,.14,steel);
            }
          }else box(.12,b+ht/2,s*(D/2-.09),W-.24,ht-.04,.18,glass);
        }
      }
      for(let k=0;k<(cut?1:nz);k++){
        const z=-D/2+1.5+3*k,a=-W/2;
        const pier=is('reveal') ? .57:.13;
        if(sill>0)box(a+.12,b+sill/2,z,.24,sill,3,mat);
        const xp=a+(is('reveal','slot') ? .39:.12);
        for(const s of [-1,1])box(xp,b+(sill+top)/2,z+s*(1.5-pier/4),is('reveal','slot') ? .78:.24,top-sill,pier/2,mat);
        const rows=is('block')?6:1,cols=is('block')?6:is('reveal')?2:1;
        for(let l=0;l<rows;l++)for(let m=0;m<cols;m++){
          box(xp,b+sill+(l+.5)*(top-sill)/rows,z+(3-pier)*((m+.5)/cols-.5),.075,(top-sill)/rows-.028,(3-pier)/cols-.028,glass);
        }
        box(xp,b+sill+.025,z,2*(xp-a),.05,3-pier,steel);
        if(is('reveal')){
          box(a+.79,b+sill+.045,z,.8,.09,2.36,timber);
          box(a+.47,b+sill+.44,z-.58,.07,.78,1.14,timber);
        }
        if(is('plenum'))box(a+W/2,b+sill-.07,z,W-.24,.07,2.97,sky);
        if(is('wave','hall','lens')){
          const shape=t=>ht-.25-(is('wave') ? .31:.19)*ht*Math.sin(t*Math.PI);
          for(let q=0;q<16;q++)slope(a+.25+(W-.5)*q/16,b+shape(q/16),a+.25+(W-.5)*(q+1)/16,b+shape((q+1)/16),z,.09,2.98,paper);
        }
      }
    }
    const ext=is('eave')?1.65:.12;
    box(-ext/2,H-.095,0,W+ext,.19,D,mat);
    if(step===2){
      const y=sill+(top-sill)*.72;
      for(const z of [-.67,.57]){
        path([[-3.7,y+.86,z],[-1.88,y,z]],sun);
        if(is('plenum'))path([[-1.85,y,z],[-.5,3.56,z],[-.33,.15,z]],light);
        else if(is('reveal'))path([[-1.85,y,z],[-.89,sill+.11,z]],light);
        else if(is('wave','hall','lens'))path([[-1.85,y,z],[-1.34,3.32,z],[.55,.17,z]],light);
        else path([[-1.85,y,z],[is('block')?z:1.1,.17,z]],light);
      }
    }
    if(detail){
      box(-1.98,sill-.04,0,.47,.08,3,steel);
      for(let j=0;j<2;j++)box(-2.04,sill-.14,(j-.5)*2,.23,.13,.18,steel);
      path([[-2.14-ext,H+.61,0],[-2.14-ext,sill+.05,0],[-2.36-ext,sill-.42,0]],water);
    }
  }
  function roof(){
    const n=cut?1:nx, rows=cut?1:nz;
    if(!detail){
      box(0,-.09,0,W,.18,D,concrete);
      for(const s of [-1,1]){
        if(!cut)box(0,H/2,s*(D/2-.09),W-.4,H,.18,sky);
        box(s*(W/2-.1),H/2,0,.2,H,D,cut?concrete:paper);
        for(let j=0;j<=n;j++)box((W-.3)*(j/n-.5),H/2,s*(D/2-.1),.18,H,.2,steel);
      }
      if(!cut)for(let l=1;l<levels;l++)box(0,l*3,0,W,.17,D,concrete);
    }
    let start=[0,H+.45],end=[.65,.24],bounce;
    for(let i=0;i<n;i++){
      const x=-W/2+2+4*i;
      for(const s of [-1,1])box(x+1.9*s,H-.17,0,.2,.34,D,is('pitch','saw')?timber:steel);
      if(is('vault')){
        const pt=t=>[x+2*(t-Math.sin(t))/Math.PI-2,H+.84*(1-Math.cos(t))];
        for(let j=0;j<32;j++){
          const a=2*Math.PI*j/32,b=2*Math.PI*(j+1)/32;
          slope(...pt(a),...pt(b),0,j===15||j===16 ? .045:.11,D,j===15||j===16?glass:concrete);
        }
        for(const s of [-1,1]){
          slope(x,H+.98,x+s*.68,H+1.19,0,.04,D,steel);
          for(const z of [-D*.41,D*.41])box(x+s*.24,H+1.34,z,.035,.56,.035,steel);
        }
        start=[0,H+1.03];bounce=[.84,H+1.52];end=[1.13,.19];
      }else if(is('leaf')){
        box(x,H+.38,0,4,.085,D,glass);
        for(let j=0;j<4;j++){
          const u=x-2+j;
          for(let k=0;k<6;k++)slope(u+k*.16,H-.49+.53*(k/6)**2,u+(k+1)*.16,H-.49+.53*((k+1)/6)**2,0,.055,D,paper);
          box(u+.95,H+.18,0,.07,.34,D,steel);
        }
        start=[-.29,H-.19];bounce=[-.76,H+.3];end=[.61,.18];
      }else if(is('pitch','saw','ridge')){
        const apex=is('saw')?-1.3:0, rise=is('ridge')?1.43:1.8;
        const gap=is('ridge') ? .24:apex+2;
        if(gap<apex+2)slope(x-2,H,x+apex-gap,H+rise*(1-gap/(2+apex)),0,.12,D,concrete);
        slope(x+apex-gap,H+rise*(1-gap/(2+apex)),x+apex,H+rise,0,.07,D,glass);
        slope(x+apex,H+rise,x+2,H,0,.14,D,paper);
        for(let j=0;j<=rows;j++){
          const z=(j/rows-.5)*(D-.12);
          slope(x-2,H-.1,x+apex,H+rise-.1,z,.15,.12,timber);
          slope(x+apex,H+rise-.1,x+2,H-.1,z,.15,.12,timber);
        }
        start=[apex-gap*.42,H+rise*(1-gap*.42/(2+apex))];
      }else for(let j=0;j<rows;j++){
        const z=-D/2+1.5+3*j;
        if(is('cone')){
          const shape=new T.Shape();
          shape.moveTo(-2,-1.5);shape.lineTo(2,-1.5);shape.lineTo(2,1.5);shape.lineTo(-2,1.5);shape.closePath();
          const hole=new T.Path();hole.absarc(0,0,1.21,0,Math.PI*2,true);shape.holes.push(hole);
          add(new T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false}).rotateX(-Math.PI/2),concrete,x,H-.15,z);
          add(new T.CylinderGeometry(.81,1.21,.92,40,1,true),paper,x,H+.31,z);
          add(new T.CylinderGeometry(.84,.84,.08,40),glass,x,H+.81,z);
          start=[0,H+.81];
        }else{
          const full=is('grid'),wide=full?1.78:is('lantern') ? .97:1.18,deep=full?1.29:1.02;
          for(const s of [-1,1]){
            box(x+s*(2+wide)/2,H+.075,z,2-wide,.15,3,concrete);
            box(x,H+.075,z+s*(1.5+deep)/2,2*wide,.15,1.5-deep,concrete);
          }
          if(full){
            box(x,H+.23,z,wide*2,.16,deep*2,glass);
            for(let l=-4;l<=4;l++)box(x+l*.39,H-.1,z,.075,.22,deep*2,steel,.38);
            start=[0,H+.26];
          }else{
            const h=is('fold','lantern')?2.25:is('shaft')?1.86:1.35;
            const a=is('fold','lantern') ? .63:0,b=is('fold','lantern') ? .53:h;
            const face=is('lantern')&&!focus?[0xd68b36,0x97c4cc,0xb9b546,0xcb6251][(i+j)%4]:glass;
            slope(x-wide,H+.15,x-wide+a,H+h,z,.08,2*deep,face);
            slope(x-wide+a,H+h,x+wide,H+b,z,.14,2*deep,paper);
            box(x+wide-.055,H+(b+.15)/2,z,.11,b-.15,2*deep,paper);
            const s=new T.Shape();
            s.moveTo(-wide,.15);s.lineTo(-wide+a,h);s.lineTo(wide,b);s.lineTo(wide,.15);s.closePath();
            for(const side of [-1,1])if(!cut||side<0)add(new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false}),concrete,x,H,z+(side<0?-deep:deep-.09));
            if(is('shaft'))for(const dir of [-1,1])box(x+dir*(wide-.05),H-.74,z,.1,1.48,2*deep,paper);
            start=[-wide+a*.57,H+h*.57+.065];
            bounce=[wide*.73,H+b*.65];
          }
        }
      }
    }
    if(step===2)for(const z of [-.41,.41]){
      const [u,y]=start,du=is('vault') ? .05:is('cone','grid','leaf','ridge') ? .19:1.65;
      path([[u-du,H+2.9,z],[u,y,z]],sun);
      path([[u,y,z],...(bounce?[[...bounce,z]]:[]),[end[0]+.5*z,end[1],z]],light);
    }
    if(detail){
      const h=is('vault')?1.8:is('pitch','saw')?1.92:is('ridge')?1.55:0;
      if(h){
        const a=is('saw')?-1.3:0;
        const pts=is('vault')?Array.from({length:18},(_,j)=>[2*(j*Math.PI/17+Math.sin(j*Math.PI/17))/Math.PI,H+.84*(1+Math.cos(j*Math.PI/17))+.12,.35]):[[a,H+h,.35],[2,H+.13,.35]];
        path([...pts,[2.16,H-.62,.35]],water);
      }else path([[1.3,H+.72,-.5],[1.5,H+.22,-.4],[1.73,H+.2,1.61],[1.73,H-.49,1.66]],water);
    }
  }
  function solarRoof(){
    const n=cut?1:nx,rows=cut?1:nz, wall=is('veil','wrap','teeth');
    const low=is('rack','teeth','wrap','louver'),standoff=low ? .52:1.58;
    const base=H+standoff;
    function elevation(j,k){
      const t=cut?(is('curve','butterfly') ? .24:.5)+(j-.5)/nx:j/nx,u=cut ? .5+(k-.5)/nz:k/nz;
      if(is('curve'))return base+36*(t-.43)**2;
      if(is('tent'))return base+3.1*(Math.abs(Math.cos(t*2*Math.PI))*Math.abs(Math.cos(u*2*Math.PI)))**1.2;
      if(is('shed','prism'))return base+nx*1.03*(1-t);
      if(is('butterfly'))return base+nx*1.34*Math.abs(t-.5);
      return base;
    }
    if(!cut){
      if(is('curve')){
        for(const j of [0,n])mass(7,D,elevation(j,0)-.54,Math.round(elevation(j,0)/3),4*j-W/2);
      }else if(is('court','wings')){
        for(const s of [-1,1])mass(W*.28,D*.92,H,levels,s*W*.31);
      }else if(is('butterfly')){
        for(const s of [-1,1])mass(W*.32,D*.63,H,levels,s*W*.23);
      }else mass(W-(wall||low ? .6:5),D-(wall||low ? .7:3),H,levels);
    }else if(!detail){
      box(0,.06,0,W,.12,D,concrete);
      if(!is('court','trellis','butterfly'))box(0,H+.08,0,W,.16,D,concrete);
    }
    const shelter=is('court','trellis','butterfly');
    const bottom=detail?H-.42:cut&&shelter?0:H+.16;
    if(cut&&!detail&&!shelter)for(const x of [-1.91,1.91])for(const z of [-1.41,1.41])box(x,H/2,z,.18,H,.18,steel);
    for(let j=0;j<=n;j++){
      const x=j*4-W/2;
      for(let k=0;k<=rows;k++){
        const z=k*3-D/2,h=elevation(j,k)-.26;
        if(k<rows){
          const dh=elevation(j,k+1)-elevation(j,k);
          add(new T.BoxGeometry(.14,.22,Math.hypot(3,dh)).rotateX(-Math.atan2(dh,3)),steel,x,h+dh/2,z+1.5);
        }
        if(j<n)slope(x,h-.21,x+4,elevation(j+1,k)-.47,z,.2,.14,is('louver','porch')?timber:steel);
        if(is('curve')&&!cut)continue;
        if(!cut&&((j%2&&j!==n)||(k%2&&k!==rows)))continue;
        let y0=bottom;
        if(!cut){
          const overMass=is('court','wings')?Math.abs(x)>W*.18&&Math.abs(x)<W*.45&&Math.abs(z)<D*.45:
            is('butterfly')?Math.abs(x)>W*.07&&Math.abs(x)<W*.39&&Math.abs(z)<D*.31:
            Math.abs(x)<W/2-(low||wall ? .3:2.5)&&Math.abs(z)<D/2-(low||wall ? .35:1.5);
          if(!overMass)y0=0;
          if(low&&!overMass){
            const ax=Math.sign(x)*Math.min(Math.abs(x),W/2-.55);
            const az=Math.sign(z)*Math.min(Math.abs(z),D/2-.55);
            box(ax,H+.185,az,.22,.05,.22,steel);
            box((ax+x)/2,H+.226,(az+z)/2,Math.abs(ax-x)+.12,.032,Math.abs(az-z)+.12,steel);
            continue;
          }
        }
        box(x,(h-.31+y0)/2,z,.15,h-.31-y0,.15,steel);
        if(detail)box(x,y0-.05,z,.48,.1,.46,steel);
      }
    }
    for(let j=0;j<n;j++)for(let k=0;k<rows;k++){
      if(is('trellis')&&!cut&&j%3===0)continue;
      const x=4*j-W/2,z=3*k-D/2;
      const profile=t=>{
        const left=(elevation(j,k)+elevation(j,k+1))/2,right=(elevation(j+1,k)+elevation(j+1,k+1))/2;
        let h=left*(1-t)+right*t;
        if(is('teeth','prism'))h+=1.64*(1-Math.abs(2*t-1));
        if(is('rack'))h+=.56*(1-t);
        return h;
      };
      const count=is('louver')?10:is('tent')?4:2;
      for(let l=0;l<count;l++){
        const a=l/count,b=(l+1)/count,ya=profile(a),yb=profile(b);
        const ang=Math.atan2(yb-ya,4/count)+(is('louver') ? .48:0);
        const len=Math.hypot(4/count,yb-ya)-.05;
        const dz=(elevation(j,k+1)-elevation(j,k)+elevation(j+1,k+1)-elevation(j+1,k))/6;
        const nrow=is('tent')?4:2;
        for(let m=0;m<nrow;m++){
          const mid=3*(m+.5)/nrow;
          const c=is('prism')&&l===0?sky:panel;
          add(new T.BoxGeometry(len,.085,(3/nrow-.04)*Math.hypot(1,dz)).rotateZ(ang).rotateX(-Math.atan(dz)),c,x+2*(a+b),(ya+yb)/2+dz*(mid-1.5),z+mid);
        }
        for(const off of [.33,2.67])slope(x+4*a,ya-.106+dz*(off-1.5),x+4*b,yb-.106+dz*(off-1.5),z+off,.12,.09,steel);
      }
      if(is('rack','prism','teeth'))for(const off of [.33,2.67]){
        const a=is('rack')?0:.5;
        const y=elevation(j,k)*(1-a)+elevation(j+1,k)*a;
        box(x+4*a,y+(profile(a)-y)/2-.15,z+off,.1,profile(a)-y,.1,steel);
        slope(x,elevation(j,k)-.2,x+4,elevation(j+1,k)-.2,z+off,.12,.1,steel);
      }
      if(is('louver'))box(x+2,base-.34,z+1.5,3.88,.06,2.94,sky);
      if(detail){
        if(is('louver'))path([[x+.2,base-.22,z+.2],[x+.2,base-.24,z+3.17],[x+.2,base-.89,z+3.17]],water);
        else if(is('teeth','prism'))path([[x+2,profile(.5)+.15,z+1.3],[x+4,profile(1)+.1,z+1.3],[x+4.18,profile(1)-.52,z+1.3]],water);
        else path([[x+.26,profile(.065)+.15,z+1.3],[x+2,profile(.5)+.15,z+1.3],[x+4.18,profile(1)+.1,z+1.3],[x+4.22,profile(1)-.57,z+1.3]],water);
      }
      if(step===2){
        const y=profile(.71);
        path([[-.67,y+2.1,0],[.84,y+.06,0]],sun,.038);
        box(1.81,1.75,1.48,.26,.83,.58,steel);
        path([[.84,y-.08,0],[.84,y-.42,0],[1.9,elevation(1,1)-.57,1.35],[1.9,2.18,1.35]],light,.037);
        path([[1.8,1.34,1.49],[1.8,.68,1.49],[-1.28,.68,1.49]],light,.037);
        label('DC',1.35,3.14,1.51,.52);label('AC',.28,1.06,1.5,.52);
      }
    }
    if(wall){
      for(let j=0;j<n;j++){
        const x=j*4-W/2;
        for(let f=0;f<(cut?1:levels);f++){
          const y=detail?H-.55:f*3;
          if(!is('veil')&&f===0&&!cut)continue;
          for(const off of [.18,3.82]){
            box(x+off,y+(detail ? .44:cut?2:1.5),D/2+.11,.09,detail ? .88:cut?4:3,.12,steel);
            box(x+off,y+(detail ? .61:cut?4.08:2.87),D/2-.16,.12,.1,.54,steel);
          }
          for(let l=0;l<2;l++)box(x+1+l*2,y+(detail ? .44:cut?3:2.23),D/2+.21,1.94,detail ? .82:1.38,.08,panel);
        }
      }
    }
  }
  if(pv)solarRoof();else if(side)facade();else roof();
  for(const [color,parts] of batches){
    const geom=mergeGeometries(parts);parts.forEach(g=>g.dispose());
    root.add(new T.Mesh(geom,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.75,
      transparent:color===sky,opacity:color===sky ? .68:1})));
  }
  root.add(new T.LineSegments(mergeGeometries(edges),new T.LineBasicMaterial({color:0x314844,opacity:.54,transparent:true})));
  edges.forEach(g=>g.dispose());
  if(!step)globe();
  return root;
}
export function study(container,p){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  container.append(renderer.domElement);
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,600),scene=new T.Scene();
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false;controls.minZoom=.52;controls.maxZoom=9;
  const key=new T.DirectionalLight(0xfff9e9,1.85);
  key.position.set(-5,12,7);scene.add(key,new T.HemisphereLight(0xfffef8,0xe4ecff,1.84));
  let group,frame=0,extent=10,step=-1,fit;
  const paint=()=>renderer.render(scene,camera);
  controls.addEventListener('change',paint);
  function resize(){
    const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);
    if(fit)extent=fit();
    const half=extent/2;
    camera.left=-half*Math.max(1,w/h);camera.right=-camera.left;
    camera.top=half*Math.max(1,h/w);camera.bottom=-camera.top;
    camera.updateProjectionMatrix();paint();
  }
  const observer=new ResizeObserver(resize);observer.observe(container);
  function show(i){
    if(i===step)return;
    const before=step;step=i;
    cancelAnimationFrame(frame);
    if(group){scene.remove(group);release(group)}
    group=draw(p,i);scene.add(group);
    const bounds=new T.Box3().setFromObject(group),center=bounds.getCenter(v());
    const size=bounds.getSize(v());
    const span=Math.max(Math.hypot(size.x,size.z),size.y);
    fit=()=>{
    const wide=container.clientWidth>container.clientHeight*1.35;
    return i===0?span*(wide ? .655:.805):Math.max(span*(wide ? .77:1.08),size.y+(i===2 ? .32:.54)*span)*1.05;
    };
    if(i===0)center.y*=.79;
    const dir=i===2?v(.23,.28,1):i===3?v(-.73,.76,1):v(-.76,.64,1);
    const from=before<0?dir.clone():camera.position.clone().sub(controls.target).normalize();
    controls.target.copy(center);
    const place=t=>{
      camera.position.copy(center).addScaledVector(from.clone().lerp(dir.clone().normalize(),t).normalize(),120);
      camera.zoom=1/(1+(1-t)*(before>=0&&i>before ? .55:0));
      camera.updateProjectionMatrix();controls.update();paint();
    };
    resize();
    if(before<0||matchMedia('(prefers-reduced-motion: reduce)').matches){place(1);return}
    const start=performance.now();
    const move=now=>{
      const t=Math.min(1,Math.max(0,(now-start)/1900));
      place(t*t*(3-2*t));
      if(t<1)frame=requestAnimationFrame(move);
    };
    move(start);
  }
  controls.addEventListener('start',()=>cancelAnimationFrame(frame));
  return {show,dispose(){
    cancelAnimationFrame(frame);observer.disconnect();controls.dispose();
    if(group)release(group);
    renderer.dispose();renderer.domElement.remove();
  }};
}
