import {preview} from 'vite';
import {createCloud} from './server.mjs';
import {launch} from '../papercraft-lab/browsers.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:44929',url=origin+'/paper8/',dir='review/cloud';
mkdirSync(dir,{recursive:true});
const api=createCloud(':memory:',origin).listen(44930,'127.0.0.1');
const site=await preview({configFile:false,root:process.cwd(),base:'/paper8/',build:{outDir:'../dist/site'},preview:{port:44929,strictPort:true,host:'127.0.0.1',proxy:{'/paper8/api/':'http://127.0.0.1:44930'}}});
const key='nihongo-paper8-save-v1',manual='nihongo-paper8-manual-save-v1',active='paper8-active-v1';
const old={version:1,region:'kyoto',mapId:'feature',completed:{'tokyo-m01':true},started:true,settings:{music:false},reviews:{hello:{streak:1,due:12345}}};
const browsers=[];
try{
 async function device(engine,seed){
  const b=await launch(engine);browsers.push(b);
  const p=await b.newPage({viewport:{width:691,height:373},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>console.error(engine,e.message));
  p.on('response',r=>{if(r.url().includes('/api/'))console.log(engine,r.url().split('/').pop(),r.status())});
  if(seed)await p.addInitScript(({old,key,manual})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,JSON.stringify(old));localStorage.setItem(manual,JSON.stringify({state:old,savedAt:12345}))}},{old,key,manual});
  await p.goto(url);await p.waitForSelector('[data-start]');
  return p
 }
 const tap=(p,op)=>p.locator('[data-cloud="'+op+'"]').tap();
 const get=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k);
 async function switchTo(p,op){
  await Promise.all([p.waitForEvent('domcontentloaded'),tap(p,op)]);
  await p.waitForSelector('[data-start]')
 }
 async function auth(p,op,name='旅行者'){
  await tap(p,'open');
  if(op==='register')await p.screenshot({path:dir+'/register.png'});
  await p.getByLabel('账号',{exact:true}).fill(name);
  await p.getByLabel('密码',{exact:true}).fill('local-test-phrase');
  await switchTo(p,op);
  assert.equal(await get(p,active),name)
 }
 const a=await device('chromium',true);
 await a.screenshot({path:dir+'/title.png'});
 await auth(a,'register');
 assert.equal(await get(a,key),JSON.stringify(old));
 assert.equal(await get(a,key+'@旅行者'),JSON.stringify(old));
 const b=await device('webkit',false);
 await auth(b,'login');
 assert.equal(await get(b,key+'@旅行者'),JSON.stringify(old));
 assert.equal(await get(b,manual+'@旅行者'),await get(a,manual));
 await tap(b,'open');await b.screenshot({path:dir+'/account.png'});
 await tap(b,'history');await b.waitForSelector('[data-cloud="restore0"]');
 console.log('PASS migration, manual, login, history');
 const move=(p,region)=>p.evaluate(({key,region})=>{const k=key+'@旅行者';localStorage.setItem(k,JSON.stringify({...JSON.parse(localStorage.getItem(k)),region}))},{key,region});
 await a.context().setOffline(true);
 await move(a,'nara');await tap(a,'open');await tap(a,'sync');
 await a.getByText(/无法连接云端/).waitFor();
 await move(b,'osaka');await tap(b,'sync');
 await b.getByText(/已同步/).waitFor();
 await a.context().setOffline(false);
 await a.getByText(/两台设备/).waitFor();
 await tap(a,'sync');await a.waitForSelector('[data-cloud="download"]');
 assert.equal(JSON.parse(await get(a,key+'@旅行者')).region,'nara');
 a.on('dialog',d=>d.accept());
 await switchTo(a,'download');
 assert.equal(JSON.parse(await get(a,key+'@旅行者')).region,'osaka');
 console.log('PASS offline, stale write, conflict choice');
 await tap(a,'open');await tap(a,'history');await a.waitForSelector('[data-cloud="restore1"]');
 await switchTo(a,'restore1');
 assert.equal(JSON.parse(await get(a,key+'@旅行者')).region,'kyoto');
 await b.reload();await b.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).region==='kyoto',key+'@旅行者');
 await tap(a,'open');await switchTo(a,'logout');
 assert.equal(await get(a,active),null);assert.equal(await get(a,key),JSON.stringify(old));
 await auth(a,'register','二号玩家');
 assert.equal(await get(a,key+'@二号玩家'),JSON.stringify(old));
 console.log('PASS restore, auto pull, logout, second account');
 await a.getByText(/已同步/).waitFor();
 await a.locator('[data-start]').tap();
 await a.locator('[data-open="saves"]').tap();
 await a.context().setOffline(true);
 await a.locator('[data-manual-save]').tap();
 await tap(a,'open');
 await a.getByText(/无法连接云端/).waitFor();
 await a.context().setOffline(false);
 await a.getByText(/已同步/).waitFor();
 const current=await a.evaluate(async()=>await (await fetch('./api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'二号玩家'})})).json());
 assert.ok(current.rev>1);
 assert.equal(current.data.manual.savedAt,JSON.parse(await get(a,manual+'@二号玩家')).savedAt);
 assert.ok(current.data.manual.savedAt>12345);
 assert.equal(await get(a,manual),JSON.stringify({state:old,savedAt:12345}));
 console.log('PASS game autosync and offline replay');
}finally{
 for(const b of browsers)await b.close();
 api.close();site.httpServer.close()
}
