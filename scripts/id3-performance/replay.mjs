import {chromium} from 'playwright-core';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
const channel=process.argv[2];
const dir='capture/ava-barbat/';
const meta=JSON.parse(fs.readFileSync(dir+'manifest.json'));
console.log('SAMPLE',meta.width,meta.height,meta.frames.length,meta.complete);
for(const [i,f] of meta.frames.entries()){
 assert.equal(createHash('sha256').update(fs.readFileSync(dir+i+'.png')).digest('hex'),f.hash);
}
const server=createServer((req,res)=>{
 if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<style>body{margin:0}main{position:relative;width:1280px;height:900px}</style><main></main>');return;}
 if(req.url==='/clip.webm'){res.setHeader('Content-Type','video/webm');res.end(fs.readFileSync('clip.webm'));return;}
 const module=req.url==='/tour-frames.js';
 if(!module&&!/^\/\d+\.png$/.test(req.url)){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',module?'text/javascript':'image/png');
 res.end(fs.readFileSync((module?'teaching/id3':'capture/ava-barbat')+req.url));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1366,height:960}});
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 const data=await page.evaluate(async meta=>{
  const {playFrames,eligible}=await import('/tour-frames.js');
  if(eligible(meta,meta.key,meta.width,meta.height,meta.duration))throw Error('Accepted incomplete tour');
  const host=document.querySelector('main'),controller=new AbortController();
  const timings=[];
  return await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('Playback timed out')),45000);
   playFrames(host,location.href,meta,controller.signal,(i,t)=>{
    if(i!==timings.length%meta.frames.length)reject(Error('Sequence error'));
    timings.push(t);
    if(timings.length===301){
     clearTimeout(timeout);controller.abort();
     const dt=timings.slice(1).map((x,k)=>x-timings[k]).sort((a,b)=>a-b);
     resolve({fps:300000/(t-timings[0]),p95:dt[284],stalls:dt.filter(x=>x>66.8).length,closed:!host.querySelector('canvas')});
    }
   },reject);
  });
 },meta);
 console.log('RESULT',channel,browser.version(),JSON.stringify(data));
 assert(data.closed);
 const result=await page.evaluate(async meta=>{
  const v=document.createElement('video');
  v.width=meta.width;v.height=meta.height;v.muted=true;v.playsInline=true;document.body.replaceChildren(v);
  const load=new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(Error(v.error.message));});
  v.src='/clip.webm';await load;
  const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  const pixels=source=>{ctx.drawImage(source,0,0);return ctx.getImageData(0,0,c.width,c.height).data};
  let changed=0,max=0;
  for(let i=0;i<meta.frames.length;i++){
   const seek=new Promise(ok=>v.onseeked=ok);
   v.currentTime=(i+.35)/meta.fps;await seek;
   const im=new Image();im.src='/'+i+'.png';await im.decode();
   const a=pixels(im),b=pixels(v);
   for(let j=0;j<a.length;j++)if(a[j]!==b[j]){changed++;max=Math.max(max,Math.abs(a[j]-b[j]))}
  }
  const back=new Promise(ok=>v.onseeked=ok);
  v.currentTime=0;await back;
  let played=0;
  function tick(){played++;v.requestVideoFrameCallback(tick)}
  v.requestVideoFrameCallback(tick);
  const q=v.getVideoPlaybackQuality(),t=performance.now();
  await v.play();await new Promise(ok=>v.onended=ok);
  const elapsed=performance.now()-t,q2=v.getVideoPlaybackQuality();
  return {changed,max,played,elapsed,decoded:q2.totalVideoFrames-q.totalVideoFrames,dropped:q2.droppedVideoFrames-q.droppedVideoFrames};
 },meta);
 console.log('CHECK VP9',channel,JSON.stringify(result));
}finally{await browser.close();server.close();}