import {preview} from 'vite';
import {launch} from './browsers.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const dir='review/fullscreen';
mkdirSync(dir,{recursive:true});
const url='http://127.0.0.1:44935/';
const server=await preview({configFile:false,root:process.cwd(),build:{outDir:'../dist/site'},preview:{host:'127.0.0.1',port:44935,strictPort:true}});
const sizes=[[568,320],[667,375],[691,373],[740,360],[780,360],[812,375,44],[844,390,47],[852,393,59],[896,414,44],[915,412],[932,430,59],[956,440,62],[960,432],[800,288,44],[1024,768]];
try{
 for(const engine of ['chromium','webkit']){
  const b=await launch(engine);
  try{
   const page=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'block'});
   page.setDefaultTimeout(8000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url);
   const tap=s=>page.locator(s).first().tap();
   await tap('[data-start]');
   await page.waitForTimeout(500);
   const fs=await page.evaluate(()=>({enabled:document.fullscreenEnabled,active:!!(document.fullscreenElement||document.webkitFullscreenElement)}));
   console.log(engine,fs);
   if(fs.active){
    await tap('.hud [data-open=settings]');
    await tap('[data-game-screen]');
    await page.waitForFunction(()=>!document.fullscreenElement&&!document.webkitFullscreenElement);
    await tap('[data-close]');
   }
   for(const [width,height,inset=0] of sizes){
    await page.setViewportSize({width,height});
    await page.evaluate(n=>{const s=document.querySelector('#app').style;for(const k of ['--sl','--sr'])s.setProperty(k,n+'px');s.setProperty('--sb',n?'21px':'0px')},inset);
    await page.waitForTimeout(280);
    const info=await page.evaluate(()=>{
     const rect=s=>document.querySelector(s).getBoundingClientRect();
     const controls=['.location','.topright','.joystick','.actions','.near','.exit-shortcut','.objective'];
     const hits=[];
     controls.forEach((s,i)=>controls.slice(i+1).forEach(t=>{
      const a=rect(s),b=rect(t);
      if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)hits.push([s,t])
     }));
     const c=document.querySelector('#world canvas');
     return {hits,canvas:[c.width,c.height],visible:controls.every(s=>{const r=rect(s);return r.left>=0&&r.right<=innerWidth+.5&&r.top>=0&&r.bottom<=innerHeight+.5}),left:rect('.location').left,right:innerWidth-rect('.actions').right}
    });
    console.log(engine,width,height,JSON.stringify(info));
    if([568,691,852,932,800].includes(width))await page.screenshot({path:dir+'/'+engine+width+'.png',scale:'css'});
    assert.ok(info.visible&&info.left>=inset&&info.right>=inset&&!info.hits.length);
    assert.ok(Math.abs(info.canvas[0]/info.canvas[1]-width/height)<.012)
   }
   for(const mode of ['allowed','denied','unsupported']){
    const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:373,height:691},serviceWorkers:'block'});
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>localStorage.setItem('nihongo-paper8-save-v1',JSON.stringify({version:1,region:'tokyo',completed:{},started:true,settings:{music:false}})));
    await p.goto(url);
    await p.evaluate(mode=>{
     window.calls=0;
     Object.defineProperty(document,'fullscreenEnabled',{value:mode!=='unsupported'});
     Object.defineProperty(document,'webkitFullscreenEnabled',{value:false});
     Object.defineProperty(document.documentElement,'requestFullscreen',{value:async()=>{
      window.calls++;
      if(mode==='denied')throw Error('denied');
      Object.defineProperty(document,'fullscreenElement',{value:document.documentElement});
      document.dispatchEvent(new Event('fullscreenchange'))
     }});
    },mode);
    await p.locator('button[data-orientation=right]').tap();
    await p.locator('[data-start]').tap();
    await p.waitForSelector('.spring',{state:'hidden'});
    assert.equal(await p.evaluate(()=>window.calls),mode==='unsupported'?0:1);
    await p.locator('.hud [data-open=settings]').tap();
    assert.ok((await p.locator('.panel').innerText()).includes(mode==='unsupported'?'添加到主屏幕':mode==='allowed'?'退出全屏':'进入全屏'));
    await p.close();
    console.log('PASS',engine,mode)
   }
   assert.deepEqual(errors,[])
  }finally{await b.close()}
 }
}finally{server.httpServer.close()}
