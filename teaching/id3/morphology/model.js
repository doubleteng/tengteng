/* Diagram geometry is in feet. The three workspaces share one orthographic camera. */
(function () {
  'use strict';
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const number = (v, fallback, lo, hi) => Number.isFinite(Number(v)) ? clamp(Number(v), lo, hi) : fallback;
  const add = (a,b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const scale = (a,k) => [a[0]*k,a[1]*k,a[2]*k];
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => scale(a,1/(Math.hypot(...a)||1));
  const corners = (x0,y0,z0,x1,y1,z1) => [[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
  const popPanel = (x,y,z,w,d) => [[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
  const cameraHome = {a:0.69, p:0.43};
  const ink = '#56666e', dimensionInk='#536a68', highlight='#c6663c';
  const rgbCache = new Map();
  function rgb(hex) {
    if (rgbCache.has(hex)) return rgbCache.get(hex);
    let c = String(hex||'').trim();
    if (/^#[0-9a-f]{3}$/i.test(c)) c='#'+[...c.slice(1)].map(x=>x+x).join('');
    const a = /^#[0-9a-f]{6}$/i.test(c) ? [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)) :
      (/^rgba?\(/.test(c) ? (c.match(/[\d.]+/g)||[]).slice(0,3).map(Number) : [156,167,160]);
    rgbCache.set(hex,a); return a;
  }
  const shades = new Map();
  function shade(col,factor) {
    const key = col+'|'+Math.round(factor*100);
    if (shades.has(key)) return shades.get(key);
    const c=rgb(col).map(v=>Math.round(clamp(v*factor,0,255)));
    const out='rgb('+c.join(',')+')'; shades.set(key,out); return out;
  }
  const sun=unit([-.35,-.5,1]);

  window.createStudioModel = function createStudioModel(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return {update(){},view(){},reset(){}};
    let config={}, mode='axon', yaw=cameraHome.a,pitch=cameraHome.p,zoom=1, pending=false;
    let lastLab='', programHit=[], width=0,height=0,panX=0,panY=0, frame=0;
    let primitives=[],groundLines=[],basePolys=[],dims=[],extent=[], projection;
    canvas.style.touchAction='none';
    if (!canvas.hasAttribute('tabindex')) canvas.tabIndex=0;
    if (!canvas.hasAttribute('aria-label')) canvas.setAttribute('aria-label','Interactive architectural model. Drag or use arrow keys to orbit. Use plus and minus to zoom.');
    function drawFace(pts,fill,stroke,alpha=1,lineWidth=.55,zone=null,order=0) {
      primitives.push({kind:'face',pts,fill,stroke,alpha,lineWidth,zone,order});
    }
    function polyline(pts,col=ink,lineWidth=1,isDash=false,alpha=1,order=0) {
      primitives.push({kind:'line',pts,col,lineWidth,isDash,alpha,order});
    }
    function surface(pts,col,edge,alpha=1,weight=.5,zone=null) {
      const normal=unit(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));
      // Keep only outward faces which look toward the camera. Faces must be wound outwards.
      if(dot(normal,projection.depth)<-.0001) return;
      const factor=.84+.22*Math.max(0,dot(normal,sun))+.055*Math.max(0,normal[2]);
      drawFace(pts,shade(col,factor),edge,alpha,weight,zone);
    }
    function cuboid(verts,col,edge,alpha=1,lw=.45,zone=null) {
      const ids=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
      ids.forEach(face=>surface(face.map(i=>verts[i]),col,edge,alpha,lw,zone));
    }
    function box(x,y,z,w,d,h,col,edge,alpha=1,lw=.45,zone=null) {
      if(w<=0||d<=0||h<=0) return;
      cuboid(corners(x,y,z,x+w,y+d,z+h),col,edge,alpha,lw,zone);
    }
    function beam(from,to,w,h,col,edge='#67706a',alpha=1) {
      const axis=unit(sub(to,from));
      if(Math.hypot(...sub(to,from))<.01) return;
      const seed=Math.abs(axis[2])>.98 ? [0,1,0] : [0,0,1];
      const side=unit(cross(seed,axis)), up=unit(cross(axis,side));
      const origin=add(from,add(scale(side,-w/2),scale(up,-h/2)));
      const s=scale(side,w),u=scale(up,h),l=sub(to,from);
      // Cuboid axes: length, width and depth, forming a right-handed frame.
      cuboid([origin,add(origin,l),add(add(origin,l),s),add(origin,s),add(origin,u),add(add(origin,l),u),add(add(add(origin,l),s),u),add(add(origin,s),u)],col,edge,alpha,.38);
    }
    function dimension(a,b,text,offsetA,offsetB, side='up') { dims.push({a,b,text,offsetA,offsetB,side}); }
    function tickDimension(from,to,text,which='up') { dimension(from,to,text,null,null,which); }
    function grid(x0,y0,x1,y1,bottom,step,section) {
      if (section) {groundLines.push([[x0,y0,bottom],[x1,y1,bottom],true]);return;}
      const startX=Math.floor(x0/step)*step, startY=Math.floor(y0/step)*step;
      for(let x=startX;x<=x1;x+=step)groundLines.push([[x,y0,bottom],[x,y1,bottom],false]);
      for(let y=startY;y<=y1;y+=step)groundLines.push([[x0,y,bottom],[x1,y,bottom],false]);
    }
    function base(pts,col,stroke,alpha=1){basePolys.push({pts,col,stroke,alpha});}
    const feet=n=>Number(n.toFixed(1))+'′';
    function buildBay(){
      const c=config, L=c.layers||{}, span=number(c.span,60,8,150), s=number(c.spacing,20,5,70), n=Math.round(number(c.bays,5,1,12)), len=s*n;
      const steel=c.material!=='Mass timber'&&c.material!=='Precast concrete';
      const wood=c.material==='Mass timber', concrete=c.material==='Precast concrete';
      const rise=number(c.roofRise,7,0,36), isCant=c.bayKind==='Cantilever', over=isCant?number(c.overhang,6,0,25):0;
      const eave=clamp(span*.32,15,29), depth=steel?Math.max(2.3,span*.06):0;
      const zRoof=x=>eave+rise*(1-Math.abs(2*x/span-1));const zBottom=eave-depth;
      const ex=number(c.explode,0,0,1), frameLift=ex*8, secondaryLift=ex*18, roofLift=ex*30;
      const chosen=c.bayKind==='Edge'?0:Math.max(0,Math.min(n-1,Math.floor(n*.38)));
      const sec=mode==='section', plan=mode==='plan',sy=chosen*s;
      const main=wood?'#bf956b':concrete?'#bbbcb5':'#90a3ae',minor=wood?'#c6a17a':concrete?'#bfc1b8':'#adbac2';
      const selected=wood?'#c38859':concrete?'#bd9278':'#c37e54';
      const outline=wood?'#806249':concrete?'#7e847d':'#556974';
      const install=wood?1.35:concrete?1.7:.95;
      extent=corners(-2,sec?sy:0,0,span+over+3,sec?sy:len,Math.max(eave+rise+roofLift+2,eave+rise+secondaryLift+2));
      grid(-span*.24,-len*.17,span+over+span*.24,len*1.17,-.63,10,sec);
      if(!sec){
        base(popPanel(-1,-1,-.49,span+2,len+2),'#e1e3dc','#b8bfb7',.77);
        // Soft offset under each transverse frame.
        for(let i=0;i<=n;i++)base([[.5,i*s+.3,-.46],[span-.5,i*s+.3,-.46],[span-4,i*s+2.4,-.46],[-2.5,i*s+2.4,-.46]],'#a3aaa1',null,.13);
        base(popPanel(.15,sy+.15,-.35,span-.3,s-.3),'#d5dfd8','#859c91',.85);
        for(let i=0;i<=n;i++)groundLines.push([[0,i*s,-.15],[span,i*s,-.15],true]);
      }
      const post=(x,y,top,tint)=>{
        box(x-1.3,y-1.3,-.4,2.6,2.6,.83,'#c5c8bd','#8e9589');
        if(steel){
          box(x-.54,y-.5,.38,1.08,.23,top-.35,tint,outline);
          box(x-.12,y-.31,.38,.24,.63,top-.35,tint,outline);
          box(x-.54,y+.29,.38,1.08,.23,top-.35,tint,outline);
        } else {box(x-install/2,y-install/2,.38,install,install,top-.35,tint,outline);}
      };
      const hz=(x,z,y)=>[x,y,z+frameLift];
      for(let i=0;i<=n;i++){
        if(sec&&i!==chosen) continue;
        const y=i*s, emph=i===chosen||i===chosen+1;
        const col=emph?selected:main;
        if(L.frame!==false){
          post(0,y,eave-depth*.3,col);post(span,y,eave-depth*.3,col);
          if (steel){
            // A panelized pitched roof truss. Every web meets a chord or bearing.
            const div=span>40?8:6;
            beam(hz(0,zBottom,y),hz(span+over,zBottom,y),.68,.65,col,outline);
            beam(hz(0,eave,y),hz(span/2,eave+rise,y),.72,.65,col,outline);
            beam(hz(span/2,eave+rise,y),hz(span+over,zRoof(span+over),y),.72,.65,col,outline);
            for(let j=0;j<=div;j++){
              const x=j*span/div;
              beam(hz(x,zBottom,y),hz(x,zRoof(x),y),.46,.46,col,outline);
              if(j<div){
                const x1=(j+1)*span/div;
                const leftLower=j<div/2;
                beam(hz(x,leftLower?zRoof(x):zBottom,y),hz(x1,leftLower?zBottom:zRoof(x1),y),.43,.43,col,outline);
              }
            }
            if(over>.2){beam(hz(span,zBottom,y),hz(span+over,zRoof(span+over),y),.42,.42,col,outline);}
          } else {
            const h=wood?clamp(span*.048,1.45,4.7):clamp(span*.064,1.75,5.8);
            beam(hz(0,eave-.25,y),hz(span/2,eave+rise-.25,y),install,h,col,outline);
            beam(hz(span/2,eave+rise-.25,y),hz(span+over,zRoof(span+over)-.25,y),install,h,col,outline);
            if(wood){
              // Short timber knee braces show the distinction from a steel truss.
              [0,span].forEach((x,j)=>{const run=Math.min(5.2,span*.095)*(j?-1:1);
                beam([x,y,eave-4.8+frameLift],[x+run,y,zRoof(x+run)-1+frameLift],.76,.82,col,outline);
              });
            }
            if(concrete){
              [0,span].forEach((x,j)=>{const sign=j?-1:1;
                beam([x,y,eave-2.6+frameLift],[x+sign*Math.min(5,span*.09),y,zRoof(x+sign*4)-.75+frameLift],1.44,1.3,col,outline);
              });
            }
          }
        }
      }
      if(L.secondary!==false&&!sec){
        const purlins=concrete?6:8;
        for(let j=0;j<=purlins;j++){
          const x=j*span/purlins;
          for(let i=0;i<n;i++){
            const z=zRoof(x)+.55+secondaryLift;
            beam([x,i*s,z],[x,(i+1)*s,z],concrete?.86:.5,wood?.85:concrete?1.15:.5,minor,outline);
          }
        }
        if(over>.1){
          beam([span+over,0,zRoof(span+over)+.55+secondaryLift],[span+over,len,zRoof(span+over)+.55+secondaryLift],.55,.55,minor,outline);
        }
        // Side elevation bracing is placed in the terminal bays only.
        if(!concrete){
          const braceBays=n>2?[0,n-1]:[0];
          braceBays.forEach(i=>[0,span].forEach(x=>{
            const tint=wood?'#9e7955':'#768c97';
            const w=wood?.54:.24;
            beam([x,i*s,1+frameLift],[x,(i+1)*s,eave-depth*.35+frameLift],w,w,tint,outline);
            beam([x,(i+1)*s,1+frameLift],[x,i*s,eave-depth*.35+frameLift],w,w,tint,outline);
          }));
        }
      }
      if(L.plates!==false){
        if(sec){
          [[0,span/2],[span/2,span+over]].forEach(([a,b])=>beam([a,sy,zRoof(a)+1.1+roofLift],[b,sy,zRoof(b)+1.1+roofLift],.18,.32,'#c6cebf','#718378'));
        }else{
          // Roof outline is complete, one slope in the foreground is peeled back.
          for(let i=0;i<n;i++)for(let side=0;side<2;side++){
            if(side===1&&i<Math.max(1,n-1)&&!plan)continue;
            const x0=side===0?0:span/2, x1=side===0?span/2:span+over;
            const y0=i*s+.1,y1=(i+1)*s-.1,z0=zRoof(x0)+1.08+roofLift,z1=zRoof(x1)+1.08+roofLift;
            drawFace([[x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0]],i===chosen?'#bcc9b7':'#dbe1d5','#b1b9ac',plan?.17:.34,.65);
          }
        }
      }
      if(L.dimensions!==false){
        const pad=clamp(span*.09,4,9);
        if(sec) {
          tickDimension([0,sy,-2.6],[span,sy,-2.6],feet(span)+' span','down');
          if(over>.5)tickDimension([span,sy,-2.6],[span+over,sy,-2.6],feet(over),'down');
        }else{
          dimension([0,-pad,0],[span,-pad,0],feet(span)+' span',[0,0,0],[span,0,0],'down');
          dimension([span+over+pad,sy,0],[span+over+pad,sy+s,0],feet(s)+' bay',[span+over,sy,0],[span+over,sy+s,0],'down');
        }
      }
    }
    function buildHall(){
      const c=config,L=c.layers||{}, large=c.hallType!=='small';
      const w=number(c.hallWidth,large?50:40,12,180),d=number(c.hallLength,large?80:40,12,250);
      const levels=Math.round(number(c.storeys,large?3:2,1,5));
      // Diagram grade increments are compatible with the brief's seven-inch grid.
      const stops=[0];
      [147,154,140,147,154].slice(0,levels).forEach(inches=>stops.push(stops[stops.length-1]+inches/12));
      const h=stops[levels];
      const intr=number(c.deckIntrusion,0,0,d), cols=Math.round(number(c.interiorColumns,0,0,6));
      const sec=mode==='section', plan=mode==='plan', cut=w/2, zDeck=Math.min(stops[1],h*.76);
      const floor='#d2e1d5', trace='#638c79', conflict='#c86340', trim='#647c79';
      extent=corners(sec?cut:0,0,0,sec?cut:w,d,h+1.5);
      grid(-w*.2,-d*.12,w*1.2,d*1.13,-.55,10,sec);
      if(sec){
        drawFace([[cut,0,0],[cut,d,0],[cut,d,h],[cut,0,h]],'#d3e5d9',trace,.36,1);
        polyline([[cut,0,0],[cut,d,0]],trim,2.3);
        for(let j=1;j<levels;j++)polyline([[cut,0,stops[j]],[cut,d,stops[j]]],trace,1,true,.55);
        if(intr>.01){
          drawFace([[cut,d-intr,0],[cut,d,0],[cut,d,zDeck],[cut,d-intr,zDeck]],'#e0ab8e',null,.35);
          polyline([[cut,d-intr,zDeck],[cut,d,zDeck]],conflict,3.1);
        }
      }else{
        base(popPanel(0,0,-.3,w,d),floor,trace,.98);
        for(let y=10;y<d;y+=10)groundLines.push([[0,y,-.15],[w,y,-.15],false]);
        for(let x=10;x<w;x+=10)groundLines.push([[x,0,-.15],[x,d,-.15],false]);
        if(!plan){
          drawFace([[0,0,0],[0,d,0],[0,d,h],[0,0,h]],'#c7ddcd',trace,.25,.7);
          drawFace([[0,d,0],[w,d,0],[w,d,h],[0,d,h]],'#c4dacd',trace,.27,.7);
          const top=popPanel(0,0,h,w,d);
          polyline([...top,top[0]],trace,1.1,true,.9);
          [0,w].forEach(x=>[0,d].forEach(y=>polyline([[x,y,0],[x,y,h]],trace,1,true,.8)));
        }
        if(intr>.01){
          const z=plan?.32:zDeck;
          base(popPanel(0,d-intr,-.1,w,intr),'#ecd2b6',conflict,.82);
          drawFace(popPanel(0,d-intr,z,w,intr),'#d68a68',conflict,.52,1);
          // Dashed hatch projects a single flagged deck footprint on the event floor.
          for(let x=-intr;x<w;x+=4){
            const a=Math.max(0,-x), b=Math.min(intr,w-x);
            if(b>a)polyline([[x+a,d-intr+a,z+.04],[x+b,d-intr+b,z+.04]],conflict,.75,false,.77,.1);
          }
          if(!plan)polyline([[0,d-intr,zDeck],[w,d-intr,zDeck]],conflict,2);
        }
      }
      if(L.frame!==false){
        if(sec){
          [[0,0],[d,0]].forEach(([y])=>polyline([[cut,y,0],[cut,y,h]],trim,2));
        }else{
          const colW=Math.max(.6,w*.018);
          const rows=Math.max(2,Math.ceil(d/28));
          for(let k=0;k<=rows;k++) {
            const y=k*d/rows;
            [0,w].forEach(x=>box(x-colW/2,y-colW/2,0,colW,colW,h,'#92aaa2',trim,.87));
            if(L.secondary!==false&&!plan)beam([0,y,h],[w,y,h],colW,colW*1.12,'#a2b2a7',trim,.8);
          }
        }
      }
      for(let k=0;k<cols;k++){
        const y=(k+1)*d/(cols+1),cw=Math.max(w*.025,.9);
        if(sec)drawFace([[cut,y-cw/2,0],[cut,y+cw/2,0],[cut,y+cw/2,h],[cut,y-cw/2,h]],conflict,'#9d4b2f',.9,1);
        else{
          box(cut-cw/2,y-cw/2,0,cw,cw,h,conflict,'#a75336');
          if(plan) {polyline([[cut-1.9,y-1.9,h+.1],[cut+1.9,y+1.9,h+.1]],conflict,1.4);polyline([[cut-1.9,y+1.9,h+.1],[cut+1.9,y-1.9,h+.1]],conflict,1.4);}
        }
      }
      if(L.dimensions!==false){
        if(sec){tickDimension([cut,0,-3],[cut,d,-3],feet(d)+' length','down');tickDimension([cut,-4,0],[cut,-4,h],levels+' levels','up');}
        else{dimension([0,-5,0],[w,-5,0],feet(w),[0,0,0],[w,0,0],'down');dimension([w+5,0,0],[w+5,d,0],feet(d),[w,0,0],[w,d,0],'down');}
      }
    }
    function buildProgram(){
      const src=Array.isArray(config.programZones)?config.programZones:[];
      if(!src.length){extent=corners(0,0,0,60,180,46);grid(-15,-10,75,195,0,10,false);return;}
      let minX=0,minY=0,minZ=0,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
      const opts=src.map((zone,i)=>{
        const z={...zone,x:Number(zone.x)||0,y:Number(zone.y)||0,z:Number(zone.z)||0,w:number(zone.w,20,.1,500),d:number(zone.d,20,.1,500),h:number(zone.h,12,.1,120),color:zone.color||['#bba88f','#8aa6a1','#c48e74','#c3bc94','#a8acbe'][i%5]};
        minX=Math.min(minX,z.x);minY=Math.min(minY,z.y);minZ=Math.min(minZ,z.z);maxX=Math.max(maxX,z.x+z.w);maxY=Math.max(maxY,z.y+z.d);maxZ=Math.max(maxZ,z.z+z.h);
        return z;
      });
      const focus=opts.find(z=>z.id===(config.selectedZone||config.activeZone))||opts[0];
      const cut=focus.y+focus.d*.5,sec=mode==='section';
      extent=corners(minX,sec?cut:minY,minZ,maxX,sec?cut:maxY,maxZ);
      const margin=Math.max(8,(maxX-minX)*.12);
      grid(minX-margin,minY-margin,maxX+margin,maxY+margin,minZ-.7,10,sec);
      if(!sec)base(popPanel(minX-1,minY-1,minZ-.4,maxX-minX+2,maxY-minY+2),'#dee2d8','#b8c2b5',.7);
      opts.forEach(z=>{
        const active=(config.selectedZone||config.activeZone)===z.id;
        if(sec){
          if(cut<z.y||cut>z.y+z.d)return;
          const pts=[[z.x,cut,z.z],[z.x+z.w,cut,z.z],[z.x+z.w,cut,z.z+z.h],[z.x,cut,z.z+z.h]];
          drawFace(pts,z.color,active?highlight:'#687c73',.91,active?1.9:.9,z.id);
        }else{
          const gap=Math.min(.5,z.w*.03,z.d*.03);
          box(z.x+gap,z.y+gap,z.z+.1,z.w-2*gap,z.d-2*gap,z.h-.1,z.color,active?'#8f5c3e':'#6f7b73',.88,active?1.65:.68,z.id);
        }
      });
      if((config.layers||{}).dimensions!==false){
        if(sec)tickDimension([minX,cut,minZ-3],[maxX,cut,minZ-3],feet(maxX-minX),'down');
        else{
          const yy=minY-margin*.58;
          dimension([minX,yy,minZ],[maxX,yy,minZ],feet(maxX-minX),[minX,minY,minZ],[maxX,minY,minZ],'down');
        }
      }
    }
    function getProjection(){
      const angle=mode==='plan'?0:mode==='section'?(config.lab==='hall'?Math.PI/2:0):yaw;
      const p=mode==='plan'?Math.PI/2:mode==='section'?0:pitch;
      const dir=[Math.sin(angle),-Math.cos(angle),0],up=[0,0,1];
      const u=[Math.cos(angle),Math.sin(angle),0];
      return {u,v:add(scale(dir,Math.sin(p)),scale(up,-Math.cos(p))),depth:add(scale(dir,Math.cos(p)),scale(up,Math.sin(p)))};
    }
    function labelDim(d,project){
      const a=project(d.a), b=project(d.b), dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      if(len<19) return;
      const dir=[dx/len,dy/len], sign=d.side==='down'?1:-1;
      let normal=[-dir[1],dir[0]];
      if(normal[1]<0)normal=normal.map(x=>-x);
      const ext=p=>project(p);
      ctx.globalAlpha=.83;ctx.lineWidth=.7;ctx.strokeStyle=dimensionInk;
      ctx.beginPath();
      if(d.offsetA){const x=ext(d.offsetA);ctx.moveTo(x[0],x[1]);ctx.lineTo(a[0],a[1]);}
      if(d.offsetB){const x=ext(d.offsetB);ctx.moveTo(x[0],x[1]);ctx.lineTo(b[0],b[1]);}
      ctx.stroke();
      ctx.globalAlpha=1;ctx.lineWidth=.83;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
      for(const c of [a,b]){
        const dx=(dir[0]+normal[0])*2.4,dy=(dir[1]+normal[1])*2.4;
        ctx.moveTo(c[0]-dx,c[1]-dy);ctx.lineTo(c[0]+dx,c[1]+dy);
      }ctx.stroke();
      ctx.font='500 '+(width<350?10:11)+'px ui-monospace, "Courier New", monospace';
      let lx=(a[0]+b[0])/2+normal[0]*11*sign,ly=(a[1]+b[1])/2+normal[1]*11*sign;
      const tw=ctx.measureText(d.text).width;
      lx=clamp(lx,tw/2+3,width-tw/2-3);ly=clamp(ly,8,height-8);
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(241,243,235,.95)';ctx.strokeText(d.text,lx,ly);
      ctx.fillStyle='#435953';ctx.fillText(d.text,lx,ly);
    }
    function draw(){
      if(!canvas.isConnected)return;
      const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;
      if(width<2||height<2)return;
      const dpr=Math.min(2.5,window.devicePixelRatio||1);
      const w=Math.round(width*dpr), h=Math.round(height*dpr);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
      primitives=[];basePolys=[];groundLines=[];dims=[];programHit=[];
      projection=getProjection();
      if(config.lab==='program')buildProgram();else if(config.lab==='hall')buildHall();else buildBay();
      const {u,v,depth}=projection;
      const extent2=extent.map(pt=>[dot(pt,u),dot(pt,v)]);
      const xs=extent2.map(pt=>pt[0]),ys=extent2.map(pt=>pt[1]);
      const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const hPad=Math.max(28,Math.min(74,width*.075)),vPad=Math.max(33,Math.min(46,height*.092));
      const k=zoom*Math.min((width-2*hPad)/Math.max(1,x1-x0),(height-2*vPad)/Math.max(1,y1-y0));
      const cx=(x0+x1)*.5,cy=(y0+y1)*.5;
      const proj=pt=>[(dot(pt,u)-cx)*k+width*.5+panX,(dot(pt,v)-cy)*k+height*.5+panY];
      function path(pts,close){
        ctx.beginPath();
        pts.forEach((pt,i)=>{if(i)ctx.lineTo(pt[0],pt[1]);else ctx.moveTo(pt[0],pt[1]);});
        if(close)ctx.closePath();
      }
      ctx.lineCap='round';ctx.lineJoin='round';
      const drawGroundLine=line=>{
        const pts=line.slice(0,2).map(proj);
        path(pts,false);ctx.strokeStyle=line[2]?'#a7b4a8':'#c5cfc2';ctx.globalAlpha=line[2]?.68:.58;ctx.lineWidth=line[2]?.66:.55;ctx.stroke();
      };
      groundLines.filter(line=>!line[2]).forEach(drawGroundLine);
      basePolys.forEach(s=>{
        path(s.pts.map(proj),true);ctx.globalAlpha=s.alpha;ctx.fillStyle=s.col;ctx.fill();
        if(s.stroke){ctx.strokeStyle=s.stroke;ctx.lineWidth=.8;ctx.stroke();}
      });
      groundLines.filter(line=>line[2]).forEach(drawGroundLine);
      primitives.forEach(s=>{s.depth=s.pts.reduce((sum,pt)=>sum+dot(depth,pt),0)/s.pts.length+(s.order||0);});
      primitives.sort((a,b)=>a.depth-b.depth);
      for(const s of primitives){
        const pts=s.pts.map(proj);
        if(pts.every(p=>p[0]<-2)||pts.every(p=>p[0]>width+2)||pts.every(p=>p[1]<-2)||pts.every(p=>p[1]>height+2))continue;
        ctx.globalAlpha=s.alpha;
        if(s.kind==='face'){
          path(pts,true);if(s.fill){ctx.fillStyle=s.fill;ctx.fill();}
          if(s.stroke){ctx.lineWidth=s.lineWidth;ctx.strokeStyle=s.stroke;ctx.stroke();}
          if(s.zone!=null)programHit.push({id:s.zone,pts});
        }else{
          path(pts,false);ctx.strokeStyle=s.col;ctx.lineWidth=s.lineWidth;ctx.setLineDash(s.isDash?[4,4]:[]);ctx.stroke();ctx.setLineDash([]);
        }
      }
      ctx.globalAlpha=1;dims.forEach(d=>labelDim(d,proj));ctx.globalAlpha=1;
    }
    function schedule(){if(!pending){pending=true;frame=requestAnimationFrame(()=>{pending=false;draw();});}}
    function setView(view){
      if(!['axon','plan','section'].includes(view))return;
      mode=view;zoom=1;panX=0;panY=0;
      if(view==='axon'){yaw=cameraHome.a;pitch=cameraHome.p;}
      schedule();
    }
    const pointers=new Map();let moved=false,start=null, pinch=null, activeGesture=null;
    function coords(e){return [e.clientX,e.clientY];}
    function asPanAndZoom(){
      const [a,b]=[...pointers.values()],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
      return {x:(a[0]+b[0])*.5,y:(a[1]+b[1])*.5,d};
    }
    function pick(x,y){
      const r=canvas.getBoundingClientRect(), px=x-r.left,py=y-r.top;
      function inside(pts){
        let yes=false;
        for(let i=0,j=pts.length-1;i<pts.length;j=i++){
          const [a,b]=pts[i],[c,d]=pts[j];
          if((b>py)!==(d>py)&&px<(c-a)*(py-b)/(d-b)+a)yes=!yes;
        }return yes;
      }
      const hit=programHit.slice().reverse().find(p=>inside(p.pts));
      if(hit)canvas.dispatchEvent(new CustomEvent('studiozonepick',{bubbles:true,detail:{id:hit.id}}));
    }
    function down(e){
      if(e.pointerType==='mouse'&&e.button!==0&&e.button!==1)return;
      canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,coords(e));
      if(pointers.size===1){start=coords(e);moved=false;activeGesture=e.shiftKey||e.button===1?'pan':'rotate';}
      if(pointers.size===2){pinch=asPanAndZoom();moved=true;}
      canvas.style.cursor='grabbing';
    }
    function move(e){
      if(!pointers.has(e.pointerId))return;
      const last=pointers.get(e.pointerId), c=coords(e);
      pointers.set(e.pointerId,c);
      if(pointers.size>=2){
        const next=asPanAndZoom();
        if(pinch){zoom=clamp(zoom*(next.d/Math.max(1,pinch.d)),.45,3.5);panX+=next.x-pinch.x;panY+=next.y-pinch.y;}
        pinch=next;moved=true;schedule();return;
      }
      if(!moved&&start&&Math.hypot(c[0]-start[0],c[1]-start[1])<3)return;
      moved=true;
      if(activeGesture==='pan'||mode!=='axon'){panX+=c[0]-last[0];panY+=c[1]-last[1];}
      else {yaw+=(c[0]-last[0])*.008;pitch=clamp(pitch+(c[1]-last[1])*.0065,.04,1.45);}
      schedule();
    }
    function up(e){
      if(!pointers.has(e.pointerId))return;
      if(!moved&&config.lab==='program'&&e.type==='pointerup')pick(e.clientX,e.clientY);
      pointers.delete(e.pointerId);pinch=null;
      if(!pointers.size){canvas.style.cursor='grab';moved=false;start=null;activeGesture=null;}
    }
    function wheel(e){e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*(e.deltaMode===1?.043:.0016)),.45,3.5);schedule();}
    function key(e){
      const moves={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]};
      if(moves[e.key]){
        if(mode==='axon'){yaw+=moves[e.key][0];pitch=clamp(pitch+moves[e.key][1],.04,1.45);}
        else {panX+=moves[e.key][0]*90;panY+=moves[e.key][1]*-90;}
      }else if(e.key==='+'||e.key==='=')zoom=clamp(zoom*1.12,.45,3.5);
      else if(e.key==='-')zoom=clamp(zoom/1.12,.45,3.5);
      else if(e.key==='Home'||e.key==='0'){setView('axon');}else return;
      e.preventDefault();schedule();
    }
    const events=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['wheel',wheel,{passive:false}],['keydown',key]];
    events.forEach(([name,fn,options])=>canvas.addEventListener(name,fn,options));
    canvas.style.cursor='grab';
    const ro=window.ResizeObserver?new ResizeObserver(schedule):null;
    if(ro)ro.observe(canvas);else window.addEventListener('resize',schedule);
    schedule();
    return {
      update(next){
        const prev=config;config={...config,...(next||{})};
        if(next&&next.layers)config.layers={...(prev.layers||{}),...next.layers};
        if(lastLab!==config.lab){zoom=1;panX=0;panY=0;lastLab=config.lab;}
        schedule();
      },
      view:setView,
      reset(){setView('axon');},
      destroy(){if(ro)ro.disconnect();else window.removeEventListener('resize',schedule);events.forEach(([n,f,o])=>canvas.removeEventListener(n,f,o));cancelAnimationFrame(frame);}
    };
  };
})();
