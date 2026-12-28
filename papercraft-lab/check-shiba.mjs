import {preview} from 'vite';
import {launch} from './browsers.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
fs.mkdirSync('review/shiba',{recursive:true});
const site=await preview({configFile:false,root:process.cwd(),build:{outDir:'../dist/site'},preview:{cors:false,port:44938,strictPort:true,host:'127.0.0.1'}});
try{
 for(const engine of ['chromium','webkit']){
  const b=await launch(engine);
  try{
   const p=await b.newPage({viewport:{width:691,height:373},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(8000);
   const errors=[];
   p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
   await p.route('**/assets/index-*.js',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('this.renderer.domElement.dataset.engine="paper"','window.w=this,this.renderer.domElement.dataset.engine="paper"');
    await route.fulfill({response,body});
   });
   await p.addInitScript(()=>{
    if(!localStorage.getItem('nihongo-paper8-save-v1'))localStorage.setItem('nihongo-paper8-save-v1',JSON.stringify({version:1,region:'kyoto',mapId:'base',completed:{},started:true,settings:{music:false}}));
    const start=OscillatorNode.prototype.start;window.yips=0;
    OscillatorNode.prototype.start=function(...args){window.yips++;return start.apply(this,args)};
   });
   await p.goto('http://127.0.0.1:44938/');
   await p.locator('[data-start]').tap();
   const touch=p.getByRole('button',{name:'摸摸柴犬'});
   await touch.waitFor();
   await p.waitForTimeout(450);
   await p.screenshot({path:'review/shiba/'+engine+'.png'});
   await touch.tap();
   await p.getByText(/ワンワン！/).waitFor();
   assert.equal(await p.evaluate(()=>window.yips),2);
   await p.waitForTimeout(145);
   await p.screenshot({path:'review/shiba/'+engine+'-bark.png'});
   const result=await p.evaluate(()=>{
    const w=window.w;
    const npc=w.interactables.find(o=>o.type==='npc');
    w.setPosition({x:npc.x,z:npc.z+.9});
    const chosen=w.closest()?.type;
    const bridge=w.areas.find(a=>a.bridge)?.bridge;
    let height;
    if(bridge){
     w.pet.x=bridge.x;w.pet.z=bridge.z;
     w.prepareFrame(0,0,null);
     height=w.dog.root.position.y
    }
    w.setPosition({x:0,z:0});
    return {chosen,height}
   });
   assert.notEqual(result.chosen,'pet');
   assert.ok(result.height>0);
   await p.evaluate(()=>{
    const bridge=w.areas.find(a=>a.bridge).bridge;
    w.setPosition({x:bridge.x-bridge.half-1,z:bridge.z});
    w.pet.x=bridge.x-bridge.half-2;w.pet.z=bridge.z;
    const frames=Math.round((bridge.half*2+3)/.1);
    for(let i=0;i<frames;i++){
     w.player.position.x+=.1;w.beforeSelection(.025);
     w.prepareFrame(i*25,.025,null);
     if(Math.abs(w.dog.root.position.y-(bridge.heightAt(w.pet.x,w.pet.z)??0))>.001)throw Error('bridge height')
    }
    if(w.pet.x<=bridge.x+bridge.half)throw Error('did not cross');
    w.setPosition({x:0,z:0})
   });
   await p.keyboard.down('ArrowRight');await p.waitForTimeout(1600);await p.keyboard.up('ArrowRight');
   await p.waitForTimeout(650);
   const distance=await p.evaluate(()=>Math.hypot(w.pet.x-w.player.position.x,w.pet.z-w.player.position.z));
   assert.ok(distance>.8&&distance<2.1);
   await p.waitForFunction(()=>w.pet.mode==='sniff',null,{timeout:17500});
   await p.screenshot({path:'review/shiba/'+engine+'-sniff.png'});
   await p.waitForFunction(()=>w.pet.mode==='stay');
   await p.locator('[data-open=exits]').tap();
   await p.locator('[data-exit]').first().tap();
   await p.waitForFunction(()=>w.region!=='kyoto'||w.info.feature);
   assert.equal(await touch.count(),1);
   assert.ok(await p.evaluate(()=>w.dog.root.parent===w.scene&&Math.hypot(w.pet.x-w.player.position.x,w.pet.z-w.player.position.z)<2));
   await p.evaluate(()=>{
    for(let z=-10;z<10;z++)for(let x=-10;x<10;x++){
     w.setPosition({x,z});
     if(w.closest()?.type==='pet')return
    }
    throw Error('no free spot')
   });
   await p.locator('#action').tap();
   await p.waitForFunction(()=>window.yips===4);
   assert.deepEqual(errors,[]);
   console.log('PASS',engine,result,distance)
  }finally{await b.close()}
 }
}finally{site.httpServer.close()}
