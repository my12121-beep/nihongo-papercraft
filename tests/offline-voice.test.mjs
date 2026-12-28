import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';import {validatePack,cacheVoicePack} from '../src/offline-voice.js';
test('download reuses verified entries, replaces corrupted cache and supports cancel',async()=>{const data=new TextEncoder().encode('valid speech'),sha256=createHash('sha256').update(data).digest('hex').slice(0,32),entry={file:'0123456789abcdef.mp3',bytes:data.length,sha256},pack=validatePack({version:1,region:'tokyo',files:[entry],totalBytes:data.length},'tokyo'),map=new Map(),url='https://game.example/voice/'+entry.file,store={async match(k){return map.get(k)?.clone()},async keys(){return ['tabi-voice-test']},async open(){return {async delete(k){map.delete(k)}}}};let count=0;map.set(url,new Response('bad speech!!'));const fetcher=async u=>{count++;const response=new Response(data);map.set(u,response.clone());return response};const a=await cacheVoicePack(pack,{base:'https://game.example/',cacheStorage:store,fetcher});assert.equal(a.done,1);assert.equal(a.reused,0);const b=await cacheVoicePack(pack,{base:'https://game.example/',cacheStorage:store,fetcher});assert.equal(b.reused,1);assert.equal(count,1);const abort=new AbortController();abort.abort();await assert.rejects(cacheVoicePack(pack,{base:'https://game.example/',cacheStorage:store,fetcher,signal:abort.signal}),{name:'AbortError'})});


test('regional downloads do not treat another game cache as their own',async()=>{
 const data=new TextEncoder().encode('verified foreign cached audio');
 const sha256=createHash('sha256').update(data).digest('hex').slice(0,32),entry={file:'fedcba9876543210.mp3',bytes:data.length,sha256};
 const pack=validatePack({version:1,region:'tokyo',files:[entry],totalBytes:data.length},'tokyo');
 const url='https://game.example/nihongo/voice/'+entry.file,stores=new Map([['twilight-p70-test',new Map([[url,new Response(data)]])],['tabi-voice-test',new Map()]]);
 const cacheStorage={async keys(){return [...stores.keys()]},async match(key,opts){return stores.get(opts.cacheName)?.get(key)?.clone()},async open(name){return {async delete(key){stores.get(name).delete(key)}}}};
 let fetches=0;const fetcher=async key=>{fetches++;stores.get('tabi-voice-test').set(key,new Response(data));return new Response(data)};
 const result=await cacheVoicePack(pack,{base:'https://game.example/nihongo/',cacheStorage,fetcher});
 assert.equal(result.reused,0);assert.equal(fetches,1);assert.ok(stores.get('twilight-p70-test').has(url));assert.ok(stores.get('tabi-voice-test').has(url));
});
