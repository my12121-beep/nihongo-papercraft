import {preview} from 'vite';
import {launch} from './browsers.mjs';
import assert from 'node:assert/strict';
const site=await preview({configFile:false,root:process.cwd(),build:{outDir:'../dist/site'},preview:{cors:false,port:44939,strictPort:true,host:'127.0.0.1'}});
try{
 for(const engine of ['chromium','webkit']){
  const b=await launch(engine);
  try{
   const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   p.setDefaultTimeout(12000);
   p.on('pageerror',e=>console.error(e.message));
   p.on('requestfailed',r=>console.error(r.url(),r.failure()));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,120))})
   await p.goto('http://127.0.0.1:44939/');
   await p.waitForSelector('.spring');
   await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
   for(const [width,height] of [[844,390],[691,373],[640,300],[1024,768]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(150);
    await p.screenshot({path:'review/cover/'+engine+width+'.png'});
   }
   await p.setViewportSize({width:691,height:373});
   await p.locator('[data-start]').tap();
   await p.waitForSelector('.spring',{state:'hidden'});
   await p.waitForTimeout(1200);await p.context().setOffline(true);
   await p.reload();await p.waitForSelector('.spring-place');
   assert.ok(await p.evaluate(async()=>{const img=new Image();img.src=getComputedStyle(document.querySelector('.spring')).backgroundImage.split('"')[1];await img.decode();return img.width>1000}));
   await p.locator('.spring [data-cloud-status]').evaluate(el=>el.textContent='已同步 · 2026/12/23 09:45:00');
   await p.screenshot({path:'review/cover/'+engine+'-resume.png'});
   assert.equal(await p.locator('.spring a,.spring nav').count(),0);
   for(const sel of ['[data-open=settings]','[data-cloud=open]']){
    await p.locator('.spring '+sel).tap();
    await p.locator('[data-close]').first().tap();
    await p.waitForSelector('.spring')
   }
   console.log('PASS',engine)
  }finally{await b.close()}
 }
}finally{site.httpServer.close()}
