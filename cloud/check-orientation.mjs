import {preview} from 'vite';
import {launch} from '../papercraft-lab/browsers.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='review/account-orientation';
mkdirSync(dir,{recursive:true});
const server=await preview({configFile:false,root:process.cwd(),build:{outDir:'../dist/site'},preview:{host:'127.0.0.1',port:44932,strictPort:true}});
try{
 for(const engine of ['chromium','webkit']){
  const browser=await launch(engine);
  try{
   const page=await browser.newPage({viewport:{width:373,height:691},deviceScaleFactor:1,hasTouch:true,isMobile:true,serviceWorkers:'block'});
   page.setDefaultTimeout(7000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   // Simulate a mobile keyboard that shrinks the visual viewport but leaves the layout viewport in place.
   const shrink=async height=>page.evaluate(height=>{
    const v=window.visualViewport;
    if(height)Object.defineProperty(v,'height',{value:height,configurable:true});
    else delete v.height;
    v.dispatchEvent(new Event('resize'))
   },height);
   for(const direction of ['left','right','native']){
    const native=direction==='native';
    await page.setViewportSize(native?{width:691,height:373}:{width:373,height:691});
    await page.goto('http://127.0.0.1:44932/');
    if(!native)await page.locator('button[data-orientation="'+direction+'"]').tap();
    await page.locator('.spring [data-cloud=open]').tap();
    const account=page.getByLabel('账号',{exact:true}),password=page.getByLabel('密码',{exact:true});
    await account.tap();await account.fill('Player123');
    await shrink(native?195:455);
    await password.tap();await password.fill('test-only-123');
    await page.waitForTimeout(100);
    assert.equal(await account.inputValue(),'Player123');
    assert.equal(await password.inputValue(),'test-only-123');
    const bounds=await password.boundingBox();
    assert.ok(bounds.width>bounds.height*3&&bounds.y>=0&&bounds.y+bounds.height<=(native?196:456),JSON.stringify(bounds));
    assert.equal(await page.locator('#game .cloud-fields').count(),0);
    const register=page.locator('[data-cloud=register]');
    await register.scrollIntoViewIfNeeded();
    assert.ok(await register.evaluate(b=>{
     const r=b.getBoundingClientRect();
     return r.bottom<=visualViewport.height+1&&r.top>=0&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b
    }));
    await page.screenshot({path:dir+'/'+engine+'-'+direction+'.png',clip:{x:0,y:0,width:native?691:373,height:native?195:455}});
    await shrink(0);
    if(!native){
     await page.setViewportSize({width:373,height:440});
     await page.waitForTimeout(80);
     const box=await account.boundingBox();
     assert.ok(box.width>box.height*3);
     await page.setViewportSize({width:373,height:691})
    }
    await page.locator('[data-close]').tap();
    await page.locator('#game .spring [data-start]').waitFor();
    assert.equal(await page.locator('#app').getAttribute('data-orientation'),native?null:direction);
    assert.equal(await page.locator('.cloud-viewport').count(),0);
    console.log('PASS',engine,direction)
   }
   assert.deepEqual(errors,[])
  }finally{await browser.close()}
 }
}finally{server.httpServer.close()}
