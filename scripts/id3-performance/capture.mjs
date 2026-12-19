// Offline capture only. No external render queue or credentials.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const base='https://ltu-id3.teng-portfolio-11e715bd5693.workers.dev/teaching/id3/';
const key=process.argv[2]||'ava-barbat', fps=30;
if(!/^[a-z0-9-]+$/.test(key))throw Error('Invalid project');
const browser=await chromium.launch({channel:'chrome',args:process.env.CI?['--enable-unsafe-swiftshader']:[]});
try{
 const page=await browser.newPage({viewport:{width:1500,height:1100},deviceScaleFactor:1});
 page.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await page.route(base+'viewer.js*',async r=>{
  const res=await r.fetch();
  await r.fulfill({response:res,body:(await res.text()).replace('this.renderer=makeRenderer','window.captureViewer=this;this.renderer=makeRenderer')});
 });
 await page.route(base+'model-walkthrough.js*',r=>r.fulfill({path:'teaching/id3/model-walkthrough.js',contentType:'text/javascript'}));
 await page.goto(base+'#model-'+key,{waitUntil:'domcontentloaded',timeout:90000});
 await page.waitForFunction(()=>window.captureViewer?.project&&!document.querySelector('#walkthrough-play').disabled,null,{timeout:180000});
 await page.evaluate(()=>{
  const v=captureViewer;
  if(!v.renderer.isWebGLRenderer)throw Error('WebGL2 required');
  v.host.style.cssText+=';position:fixed!important;inset:0!important;width:1280px!important;height:900px!important;max-height:none!important;';
  v.resize();
 });
 await page.waitForTimeout(4000);
 const info=await page.evaluate(async key=>{
  const {playWalkthrough}=await import('./model-walkthrough.js?offline');
  const v=captureViewer;
  await v.pendingCity;
  if(!v.city)throw Error('Missing district');
  v.pacer=null; // Export one completed frame per time step, without interactive throttling.
  const tour=playWalkthrough(v,key,{capture:true});
  window.sampleFrame=ms=>{
   tour.sample(ms);
   const c=v.renderer.domElement;
   if(c.width!==1280||c.height!==900)throw Error('Unexpected resolution '+c.width+'x'+c.height);
   return c.toDataURL('image/png').split(',')[1];
  };
  return {duration:tour.duration,key,width:1280,height:900};
 },key);
 const catalog=await (await page.request.get(base+'models/catalog.json')).json();
 const entry=catalog.projects.find(p=>p.key===key);
 info.revision=new URL(entry.url,base).searchParams.get('v');
 info.version=createHash('sha256').update(await (await page.request.get(base+'walkthrough-shots.js')).body()).update(info.revision).digest('hex');
 const total=Math.round(info.duration*fps/1000);
 const count=Math.min(total,Number(process.argv[3]||total));
 console.log('ROUTE',info,count,total);
 const out='capture/'+key;
 fs.mkdirSync(out,{recursive:true});
 const frames=[];
 for(let i=0;i<count;i++){
  const bytes=Buffer.from(await page.evaluate(ms=>sampleFrame(ms),i*1000/fps),'base64');
  const hash=createHash('sha256').update(bytes).digest('hex');
  fs.writeFileSync(out+'/'+i+'.png',bytes);
  frames.push({hash,size:bytes.length});
  if(i%10===0)console.log('FRAME',i,bytes.length);
 }
 const unique=new Set(frames.map(f=>f.hash)).size;
 console.log('RENDERED',count,'distinct',unique,'bytes',frames.reduce((a,b)=>a+b.size,0));
 if(unique<2)throw Error('Static sequence');
 fs.writeFileSync(out+'/manifest.json',JSON.stringify({...info,fps,frames,complete:count===total}));
}finally{await browser.close()}