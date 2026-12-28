import {defineConfig} from 'vite';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

function directoryDigest(directory, extension) {
  const hash=createHash('sha256');
  for (const name of readdirSync(directory).filter(x=>x.endsWith(extension)).sort()) {
    hash.update(name).update(readFileSync(join(directory,name)));
  }
  return hash.digest('hex').slice(0,12);
}
function voiceFingerprints(directory){
  return Object.fromEntries(readdirSync(directory).filter(x=>/^[a-f0-9]{16}\.mp3$/.test(x)).sort().map(name=>[name,createHash('sha256').update(readFileSync(join(directory,name))).digest('hex').slice(0,32)]));
}

function pwa(){return {name:'offline-worker',generateBundle(_opts,bundle){
  const files=Object.keys(bundle).filter(x=>!x.endsWith('.map')).map(x=>'./'+x);
  files.push('./','./manifest.webmanifest','./voice/manifest.json','./icons/icon-192.png','./icons/icon-512.png');
  const voiceVersion=directoryDigest('public/voice','.mp3');
  const musicVersion=directoryDigest('public/audio','.mp3');
  const coreVersion=createHash('sha256').update(JSON.stringify(files)).update(readFileSync('public/voice/manifest.json')).digest('hex').slice(0,12);
  this.emitFile({type:'asset',fileName:'sw.js',source:`
const V=${JSON.stringify('tabi-core-'+coreVersion)},VOICE=${JSON.stringify('tabi-voice-'+voiceVersion)},MUSIC=${JSON.stringify('tabi-music-'+musicVersion)};
const FILES=${JSON.stringify([...new Set(files)])};
const VOICE_HASHES=${JSON.stringify(voiceFingerprints('public/voice'))};
async function migrateVoices(keys){
 const oldKeys=keys.filter(k=>k!==VOICE&&(k.startsWith('tabi-voice-')||k.startsWith('tabi-core-')));
 if(!oldKeys.length)return;
 const target=await caches.open(VOICE);
 for(const key of oldKeys){const old=await caches.open(key);for(const request of await old.keys()){
  const name=new URL(request.url).pathname.split('/').pop(),expected=VOICE_HASHES[name];
  if(!expected||await target.match(request))continue;
  const response=await old.match(request);if(!response||response.status!==200)continue;
  try{const bytes=await response.clone().arrayBuffer(),digest=await crypto.subtle.digest('SHA-256',bytes),actual=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('').slice(0,32);if(actual===expected)await target.put(request,response)}catch{}
 }}
}
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const keys=await caches.keys();await migrateVoices(keys);await Promise.all(keys.filter(k=>(k.startsWith('tabi-core-')||k.startsWith('tabi-voice-')||k.startsWith('tabi-music-'))&&![V,VOICE,MUSIC].includes(k)).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
const cacheName=/\\/voice\\/[^/]+\\.mp3$/.test(u.pathname)?VOICE:/\\/audio\\/[^/]+\\.mp3$/.test(u.pathname)?MUSIC:V;
const ownMatch=request=>caches.open(cacheName).then(c=>c.match(request));
const range=e.request.headers.get('range');if(range){e.respondWith(ownMatch(e.request.url).then(async hit=>{if(!hit)return fetch(e.request);let b=await hit.arrayBuffer(),m=/^bytes=([0-9]+)-([0-9]*)$/.exec(range);if(!m)return fetch(e.request);let start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),b.byteLength-1):b.byteLength-1;if(start>=b.byteLength||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+b.byteLength}});let h=new Headers(hit.headers);h.set('Content-Range','bytes '+start+'-'+end+'/'+b.byteLength);h.set('Content-Length',String(end-start+1));h.set('Accept-Ranges','bytes');return new Response(b.slice(start,end+1),{status:206,headers:h})}));return}
e.respondWith(ownMatch(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok&&r.status===200){const copy=r.clone();e.waitUntil(caches.open(cacheName).then(c=>c.put(e.request,copy)))}return r}).catch(()=>e.request.mode==='navigate'?caches.open(V).then(c=>c.match('./')):Response.error())))})`});
}}}
export default defineConfig({define:{__PAPER8_CLOUD__:false},base:'./',plugins:[pwa()],build:{target:'es2020',rollupOptions:{output:{manualChunks(id){if(id.includes('/node_modules/three/'))return 'three'}}}}});
