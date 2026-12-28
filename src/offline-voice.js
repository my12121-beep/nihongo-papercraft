export function validatePack(value,region){
 if(!value||value.version!==1||value.region!==region||!Array.isArray(value.files)||value.files.length>2000)throw Error('语音清单无效');
 const seen=new Set();let total=0;for(const x of value.files){if(!x||!/^\w{16}\.mp3$/.test(x.file)||!/^[a-f0-9]{16}\.mp3$/.test(x.file)||!/^([a-f0-9]{32})$/.test(x.sha256)||seen.has(x.file)||!Number.isInteger(x.bytes)||x.bytes<1||x.bytes>1000000)throw Error('语音清单无效');seen.add(x.file);total+=x.bytes}if(total!==value.totalBytes)throw Error('语音清单大小不一致');return value;
}
async function matches(response,entry){if(!response)return false;const data=await response.arrayBuffer();if(data.byteLength!==entry.bytes)return false;const digest=await crypto.subtle.digest('SHA-256',data);return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('').slice(0,32)===entry.sha256}
async function matchOwn(cacheStorage,url){for(const key of await cacheStorage.keys())if(key.startsWith('tabi-voice-')||key.startsWith('tabi-core-')){const hit=await cacheStorage.match(url,{cacheName:key});if(hit)return hit}return undefined}
async function cachedMatches(cacheStorage,url,entry){return matches(await matchOwn(cacheStorage,url),entry)}
async function removeBroken(cacheStorage,url){for(const key of await cacheStorage.keys())if(key.startsWith('tabi-voice-')||key.startsWith('tabi-core-'))await (await cacheStorage.open(key)).delete(url)}
export async function cacheVoicePack(pack,{base,cacheStorage,fetcher=fetch,signal,onProgress=()=>{}}){
 let done=0,reused=0;for(const entry of pack.files){if(signal?.aborted)throw new DOMException('下载已取消','AbortError');const url=new URL('voice/'+entry.file,base).href;let existing=await matchOwn(cacheStorage,url);
  if(await matches(existing,entry)){reused++}else{if(existing)await removeBroken(cacheStorage,url);const response=await fetcher(url,{signal});if(!response.ok||response.status!==200)throw Error('下载未完成，请检查网络后重试');if(!await matches(response,entry)){await removeBroken(cacheStorage,url);throw Error('语音文件校验失败，请重试')}
   let stored=false;for(let attempt=0;attempt<40;attempt++){if(signal?.aborted)throw new DOMException('下载已取消','AbortError');if(await cachedMatches(cacheStorage,url,entry)){stored=true;break}await new Promise(r=>setTimeout(r,50))}if(!stored)throw Error('未能确认离线缓存，请检查存储空间')}
  done++;onProgress({done,total:pack.files.length,reused});
 }
 return {done,reused};
}
