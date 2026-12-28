import test from 'node:test';
import assert from 'node:assert/strict';
import {createCloud} from '../cloud/server.mjs';
import {initialState} from '../src/state.js';
import {once} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('paper8 accounts, isolation, CAS, five snapshots and disk restart',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'paper-test-')),origin='https://test.invalid';
 let server;
 async function boot(){
  server=createCloud(join(dir,'data.sqlite'),origin).listen(0,'127.0.0.1');
  await once(server,'listening')
 }
 t.after(async()=>{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true})});
 await boot();
 async function post(op,body,cookie='',status=200,source=origin){
  const r=await fetch('http://127.0.0.1:'+server.address().port+'/paper8/api/'+op,{method:'POST',headers:{origin:source,cookie,'content-type':'application/json'},body:JSON.stringify(body)});
  assert.equal(r.status,status,op);assert.match(r.headers.get('cache-control'),/no-store/);
  const header=r.headers.get('set-cookie');
  if(header)assert.match(header,/Path=\/paper8\/api\/; HttpOnly; SameSite=Strict;.*Secure/);
  return {cookie:header?.split(';')[0],result:await r.json()}
 }
 const a={name:'小明',password:'local-test-123'},data={auto:initialState(),manual:null};
 await post('register',{...a,data},'',403,'https://other.invalid');
 await post('register',{...a,data:{}},'',422);
 const {cookie}=await post('register',{...a,data});
 await post('register',{...a,data},'',409);
 await post('login',{...a,password:'incorrect'},'',401);
 const b=await post('register',{...a,name:'另一个',data});
 await post('sync',{name:a.name},b.cookie,401);
 await post('history',{name:a.name},'',401);
 for(let rev=1;rev<8;rev++){
  data.auto.position={x:rev,z:0};
  await post('sync',{name:a.name,rev,data},cookie);
 }
 await post('sync',{name:a.name,rev:2,data:{...data,auto:initialState()}},cookie,409);
 await new Promise(r=>server.close(r));await boot();
 const h=await post('history',{name:a.name},cookie);
 assert.deepEqual(h.result.map(s=>s.rev),[8,7,6,5,4]);
 assert.deepEqual((await post('login',a)).result.data,data);
 assert.equal((await post('sync',{name:'另一个'},b.cookie)).result.rev,1);
 await post('logout',{},cookie);
 await post('sync',{name:a.name},cookie,401)
});
