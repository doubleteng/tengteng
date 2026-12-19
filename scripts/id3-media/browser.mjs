import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try {
 const origin='https://ltu-id3.teng-portfolio-11e715bd5693.workers.dev/teaching/id3/';
 const media='https://ltu-id3-media.teng-portfolio-11e715bd5693.workers.dev/';
 const bad=new Set();
 for(const route of ['#top','enclosure/','enclosure/90-100/','morphology/#energy/daylighting','morphology/#programsite/site','morphology/#programsite/program/auneau-cultural-center','film/?project=ava-barbat']){
  const page=await browser.newPage({viewport:{width:1400,height:950}});
  const found=new Set();
  page.on('request',r=>{
   if(/(drive\.(usercontent\.)?google\.com|googleusercontent\.com)/.test(new URL(r.url()).hostname))bad.add(r.url());
  });
  page.on('response',r=>{if(r.url().startsWith(media)){
    if(!r.ok())bad.add(r.url());else found.add(r.url());
  }});
  page.on('pageerror',e=>console.log('page error',route,e.message.slice(0,160)));
  await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:90000});
  if(route.startsWith('film/')){
   await page.waitForFunction(()=>document.querySelector('#featured video')?.readyState>=1,null,{timeout:45000});
   console.log('FILM duration',await page.locator('#featured video').evaluate(v=>v.duration));
  }else{
   await page.waitForTimeout(2500);
   await page.evaluate(()=>{for(const i of [...document.images].slice(0,10))i.loading='eager'});
   await page.waitForTimeout(2500);
  }
  console.log('BROWSER',route,found.size,'media responses',await page.title());
  if(!found.size)bad.add(route);
  await page.close();
 }
 console.log('BAD',Array.from(bad).slice(0,20));
 assert.equal(bad.size,0);
} finally {await browser.close()}