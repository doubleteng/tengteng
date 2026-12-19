// Exact-frame transport for an authored walkthrough. Decode ahead, never scale
// a low-resolution sequence up to fit a larger view or accept a partial film.
export function eligible(meta, key, width, height, duration) {
 return meta?.complete===true && meta.key===key && meta.duration===duration &&
   meta.width>=width && meta.height>=height && meta.width*height<=4096*2160 &&
   Math.abs(meta.width/width-meta.height/height)<.002 && meta.fps===30 &&
   meta.frames?.length===Math.round(duration*meta.fps/1000);
}
export async function playFrames(host, base, meta, signal, onFrame, onFailure) {
 const {width,height,fps,frames}=meta;
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
 const ctx=canvas.getContext('2d',{alpha:false});
 const windowSize=Math.min(frames.length,Math.max(4,Math.floor(160*1024*1024/(4*width*height))));
 const cache=new Map(), pending=new Set();
 let stopped=false, raf=0, next=0, start, shown=0;
 function stop(){
  stopped=true;cancelAnimationFrame(raf);
  for(const b of cache.values())b.close();
  cache.clear();canvas.remove();signal.removeEventListener('abort',stop);
 }
 if(signal.aborted)return;
 signal.addEventListener('abort',stop,{once:true});
 async function fetchFrame(i){
  pending.add(i);
  try{
   const res=await fetch(new URL(i+'.png',base),{signal});
   if(!res.ok)throw Error('Missing frame '+i);
   const blob=await res.blob();
   if(blob.size!==frames[i].size)throw Error('Incomplete frame '+i);
   const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
   const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
   if(hash!==frames[i].hash)throw Error('Damaged frame '+i);
   const bitmap=await createImageBitmap(blob);
   if(stopped){bitmap.close();return;}
   if(bitmap.width!==width||bitmap.height!==height){bitmap.close();throw Error('Unexpected frame size');}
   cache.set(i,bitmap);
  }finally{pending.delete(i);}
 }
 function fill(){
  if(stopped)return;
  for(let k=0;k<windowSize&&pending.size<5;k++){
   const i=(next+k)%frames.length;
   if(!pending.has(i)&&!cache.has(i))fetchFrame(i).then(fill,fail);
  }
 }
 function fail(error){if(!stopped){stop();onFailure(error);}}
 function draw(t){
  if(stopped)return;
  if(start===undefined)start=t;
  if((t-start)*fps+2>=shown*1000){
   const bitmap=cache.get(next);
   if(!bitmap){fail(Error('Frame buffer exhausted'));return;}
   ctx.drawImage(bitmap,0,0);
   if(!shown)host.append(canvas);
   onFrame?.(next,t);
   if(windowSize<frames.length){cache.delete(next);bitmap.close();}
   next=(next+1)%frames.length;shown++;
   fill();
  }
  if(!stopped)raf=requestAnimationFrame(draw);
 }
 try{
  for(let i=0;i<windowSize&&!stopped;i+=5){
   await Promise.all(Array.from({length:Math.min(5,windowSize-i)},(_,n)=>fetchFrame(i+n)));
  }
  if(!stopped)raf=requestAnimationFrame(draw);
 }catch(e){fail(e);}
}