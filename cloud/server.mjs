import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {parseSave} from '../src/state.js';
import {pathToFileURL} from 'node:url';

const random=()=>randomBytes(32).toString('hex');
const digest=value=>createHash('sha256').update(value).digest('hex');
const derive=(password,salt)=>promisify(scrypt)(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});
const fail=status=>{throw Object.assign(new Error(),{status})};
function snapshot(data){
 const valid=s=>s && typeof s==='object' && parseSave(s);
 if(!valid(data?.auto)||data.manual!==null&&(!valid(data.manual?.state)||!Number.isSafeInteger(data.manual.savedAt)))fail(422);
 return JSON.stringify({auto:data.auto,manual:data.manual});
}
export function createCloud(file,origin){
 const secure=new URL(origin).protocol==='https:';
 if(!secure&&!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin))throw Error('HTTPS required');
 const db=new DatabaseSync(file);
 db.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT UNIQUE,salt TEXT,hash BLOB);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER);
 CREATE TABLE IF NOT EXISTS saves(uid INTEGER,rev INTEGER,stamp INTEGER,data TEXT,PRIMARY KEY(uid,rev));`);
 const sql=q=>db.prepare(q);
 const last=id=>sql('SELECT rev,stamp,data FROM saves WHERE uid=? ORDER BY rev DESC LIMIT 1').get(id);
 function write(id,rev,data){
  sql('INSERT INTO saves VALUES(?,?,?,?)').run(id,rev,Date.now(),data);
  sql('DELETE FROM saves WHERE uid=? AND rev<=?').run(id,rev-5);
 }
 function atomic(fn){
  db.exec('BEGIN IMMEDIATE');
  try{fn();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }
 const rates=new Map();
 let running=0;
 const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Content-Type','application/json');
  function end(status,obj={}){res.writeHead(status);res.end(JSON.stringify(obj))}
  try{
   const op=req.url.match(/^\/paper8\/api\/(register|login|logout|sync|history)$/)?.[1];
   if(!op||req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')fail(403);
   const chunks=[];let size=0;
   for await(const buf of req){size+=buf.length;if(size>512*1024)fail(413);chunks.push(buf)}
   let body;try{body=JSON.parse(Buffer.concat(chunks))}catch{fail(400)}
   if(!body||typeof body!=='object')fail(400);
   const token=digest(req.headers.cookie?.match(/(?:^|; *)paper8sid=([a-f0-9]{64})(?:;|$)/)?.[1]||'');
   const cookie=(value,ttl)=>res.setHeader('Set-Cookie',`paper8sid=${value}; Path=/paper8/api/; HttpOnly; SameSite=Strict; Max-Age=${ttl}${secure?'; Secure':''}`);
   if(op==='logout'){
    sql('DELETE FROM sessions WHERE token=?').run(token);cookie('',0);return end(200)
   }
   let user;
   if(op==='register'||op==='login'){
    const {name,password}=body;
    if(typeof name!=='string'||!/^[-_a-z0-9\u4e00-\u9fff]{2,24}$/.test(name)||typeof password!=='string'||password.length<8||password.length>128)fail(400);
    const now=Date.now(),ip=req.headers['x-real-ip']||req.socket.remoteAddress;
    for(const [key,r] of rates)if(r.until<now)rates.delete(key);
    const r=rates.get(ip)||{count:0,until:now+60000};rates.set(ip,r);
    if(++r.count>15||running>=3)fail(429);
    const data=op==='register'?snapshot(body.data):null;
    user=sql('SELECT * FROM users WHERE name=?').get(name);
    const salt=user?.salt||random();
    let hash;running++;
    try{hash=await derive(password,salt)}finally{running--}
    if(op==='login'&&(!user||!timingSafeEqual(hash,user.hash)))fail(401);
    const sid=random();
    atomic(()=>{
     if(op==='register'){
      const result=sql('INSERT OR IGNORE INTO users(name,salt,hash) VALUES(?,?,?)').run(name,salt,hash);
      if(!result.changes)fail(409);
      user={id:result.lastInsertRowid,name};write(user.id,1,data)
     }
     sql('DELETE FROM sessions WHERE expires<=? OR token=?').run(now,token);
     sql('INSERT INTO sessions VALUES(?,?,?)').run(digest(sid),user.id,now+2592000000);
    });
    cookie(sid,2592000)
   }else{
    user=sql('SELECT id,name FROM users JOIN sessions ON uid=id WHERE token=? AND expires>?').get(token,Date.now());
    if(!user||body.name!==user.name)fail(401);
    if(op==='history')return end(200,sql('SELECT rev,stamp,data FROM saves WHERE uid=? ORDER BY rev DESC').all(user.id).map(s=>({...s,data:JSON.parse(s.data)})));
    if(body.data!==undefined){
     const data=snapshot(body.data);
     atomic(()=>{
      const current=last(user.id);
      if(data===current.data)return;
      if(body.rev!==current.rev)fail(409);
      write(user.id,current.rev+1,data)
     })
    }
   }
   const {rev,stamp,data}=last(user.id);
   end(200,{name:user.name,rev,stamp,...(body.rev===rev||op==='sync'&&body.data?{}:{data:JSON.parse(data)})})
  }catch(e){end(e.status||500)}
 });
 server.on('close',()=>db.close());
 return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 process.umask(0o077);
 const {DB_FILE,APP_ORIGIN,PORT=43931}=process.env;
 if(!DB_FILE||!APP_ORIGIN)throw Error('Set DB_FILE and APP_ORIGIN');
 createCloud(DB_FILE,APP_ORIGIN).listen(Number(PORT),'127.0.0.1')
}
