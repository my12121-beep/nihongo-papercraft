import {PROFILE_KEY,profile,suffix,SAVE_KEY,BACKUP_KEY,MANUAL_SAVE_KEY,parseSave} from './state.js';

const keys=name=>[SAVE_KEY,MANUAL_SAVE_KEY,BACKUP_KEY].map(k=>k.slice(0,k.length-suffix.length)+(name?'@'+name:''));
const meta=name=>'paper8-sync@'+name;
const read=k=>localStorage.getItem(k);
const put=(k,v)=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v);
const encode=JSON.stringify;
const date=ms=>new Date(ms).toLocaleString('zh-CN');
function local(name){
 const [auto,manual,backup]=keys(name).map(read);
 const current=parseSave(auto)?auto:parseSave(backup)?backup:null;
 if(!current)return null;
 const m=JSON.parse(manual);
 if(manual&&(!parseSave(m?.state)||!Number.isSafeInteger(m.savedAt)))throw Error('手动档损坏，请先备份。');
 return {auto:JSON.parse(current),manual:m}
}
function remember(name,rev,data,stamp){
 put(meta(name),encode({rev,base:encode(data),stamp}))
}
function install(name,data,rev,stamp){
 if(!parseSave(data.auto)||data.manual&&!parseSave(data.manual.state))throw Error('无法读取云档');
 const [a,m,b]=keys(name);
 const before=[a,m,b,meta(name),PROFILE_KEY].map(k=>[k,read(k)]);
 try{
  if(parseSave(read(a)))put(b,read(a));
  put(a,encode(data.auto));put(m,data.manual?encode(data.manual):null);
  remember(name,rev,data,stamp);put(PROFILE_KEY,name)
 }catch(error){
  for(const [k,v] of before)put(k,v);
  throw error
 }
}
async function api(action,body,keepalive=false){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 try{
  const r=await fetch('/paper8/api/'+action,{method:'POST',cache:'no-store',keepalive,signal:controller.signal,headers:{'Content-Type':'application/json'},body:encode(body)});
  if(!r.ok)throw Object.assign(Error(),{status:r.status});
  return await r.json()
 }finally{clearTimeout(timer)}
}
const message=e=>({400:'请检查账号和密码格式',401:'请重新登录，检查账号或密码',409:'该账号已存在，请登录或换个账号',413:'存档过大，请先导出本地备份',422:'存档格式异常，请先导出本地备份',429:'尝试次数较多，请稍后再试'}[e.status]|| (e.name==='QuotaExceededError'?'本机空间不足，请导出备份':'无法连接云端，本机进度仍保留'));
export function cloudPanel({show,toast,save,summary}){
 let status=profile?'正在检查云档':'游客模式',busy=false,blocked=false,leaving=false,start=true,timer,remote,history=[];
 const baseline=name=>{try{return JSON.parse(read(meta(name))||'null')}catch{return null}};
 const changed=name=>{
  try{
   const [a,m]=keys(name),base=baseline(name);
   return !base||base.base!=='{"auto":'+read(a)+',"manual":'+(read(m)||'null')+'}'
  }catch{return true}
 };
 const active=()=>{try{return !leaving&&(read(PROFILE_KEY)||'')===profile}catch{return false}};
 const reload=()=>{leaving=true;location.reload()};
 function update(text){
  status=text;
  for(const el of document.querySelectorAll('[data-cloud-status]'))el.textContent=text
 }
 function draw(){
  const button=(a,t,light=false)=>`<button class="button ${light?'light':''}" data-cloud="${a}">${t}</button>`;
  const auth=`<div class="cloud-fields">
    <input aria-label="账号" placeholder="账号 · 2 至 24 位" autocomplete="username" autocapitalize="none" spellcheck="false" enterkeyhint="next" maxlength="24">
    <input aria-label="密码" placeholder="密码 · 至少 8 位" type="password" autocomplete="current-password" enterkeyhint="done" maxlength="128">
   </div>
   <div class="flex cloud-actions">${profile?'':button('register','用当前进度注册')}${button('login',profile?'重新登录':'登录已有账号',!profile)}</div>
   <p class="tiny">账号可用中文、英文、数字、横线和下划线。英文忽略大小写。请妥善保存密码。</p>`;
  const options=remote?`<p>云端 · ${summary(remote.data.auto)} · ${date(remote.stamp)}</p><div class="flex">${button('download','读取云端')}${button('upload','使用本机进度',true)}</div>`:'';
  show(`<div class="notice">本机 · ${summary()}<br><span role="status" data-cloud-status>${status}</span></div>`+
    (profile?`${options}<div class="flex" style="margin:10px 0">${button('sync','立即同步')}${button('history','历史存档',true)}${button('logout','退出账号',true)}</div>
    ${history.map((h,i)=>`<p>${button('restore'+i,'读取版本 '+h.rev,true)} ${summary(h.data.auto)} · ${date(h.stamp)}</p>`).join('')}
    <p class="tiny">离线时保存在本机，联网后同步。最近 5 版可恢复。退出后返回原游客进度。</p>${blocked&&!remote?auth:''}`:
    auth+'<p class="tiny">注册会复制本机的旅行、词汇和手动档。登录已有账号会打开该账号的进度。原游客档会保留在此设备。</p>'),profile||'游客')
 }
 async function sync(keep=false){
  if(!profile||busy||blocked||!active())return;
  busy=true;
  try{
   const base=baseline(profile),data=local(profile),dirty=changed(profile);
   if(!base||!data)throw Object.assign(Error(),{status:401});
   const res=await api('sync',{name:profile,rev:base.rev,...(dirty?{data}:{})},keep);
   if(!active())return;
   if(res.data){
    if(!start||changed(profile)){remote=res;blocked=true;update('云端有新版，请选择进度');if(document.querySelector('[data-cloud="sync"]'))draw();return}
    install(profile,res.data,res.rev,res.stamp);reload();return
   }
   remember(profile,res.rev,data,res.stamp);
   update(changed(profile)?'本机更新待同步':'已同步 · '+date(res.stamp))
  }catch(e){
   if(e.status===409){
    try{remote=await api('sync',{name:profile});blocked=true;update('两台设备的进度不同，请选择保留哪一份');toast('存档有冲突，请打开云存档');if(document.querySelector('[data-cloud="sync"]'))draw()}catch{update('请联网后再同步')}
   }else{blocked=e.status===401;update(message(e));if(blocked&&document.querySelector('[data-cloud="sync"]'))draw()}
  }finally{busy=false}
 }
 async function action(op){
  if(op==='open'){draw();return}
  if(busy||!active()){toast('正在同步或账号已切换，请稍后刷新');return}
  if(op==='sync'){if(!remote)blocked=false;await sync();draw();return}
  busy=true;
  try{
   if(op==='register'||op==='login'){
    const name=document.querySelector('[aria-label="账号"]').value.trim().toLowerCase();
    const password=document.querySelector('[aria-label="密码"]').value;
    if(!/^[-_a-z0-9\u4e00-\u9fff]{2,24}$/.test(name)||password.length<8||profile&&name!==profile){update('请检查账号和密码，切换账号请先退出');return}
    if(op==='register'&&!save()){update('本机存档失败，请先导出备份');return}
    const data=op==='register'?local(profile):null;
    if(op==='register'&&!data){update('无法读取存档，请先导出本机备份');return}
    const res=await api(op,{name,password,...(op==='register'?{data}:{})});
    if(!active())return;
    if(op==='login'&&local(name)&&baseline(name)&&changed(name)){
     put(PROFILE_KEY,name);reload();return
    }
    install(name,res.data,res.rev,res.stamp);reload()
   }else if(op==='logout'){
    if(changed(profile)&&!confirm('有未同步的进度，将保留在本机该账号下。仍要退出吗？'))return;
    await api('logout',{});put(PROFILE_KEY,null);reload()
   }else if(op==='history'){
    history=await api('history',{name:profile});draw()
   }else if(op==='upload'||op==='download'||op.startsWith('restore')){
    const data=op==='upload'?local(profile):op==='download'?remote.data:history[Number(op.slice(7))].data;
    if(!confirm('确定使用所选进度？当前本机存档会先下载为备份。'))return;
    const current=local(profile);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([encode(current.auto)],{type:'application/json'}));
    link.download='纸雕旅行-切换前.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
    const rev=op.startsWith('restore')?history[0].rev:remote.rev;
    const res=await api('sync',{name:profile,rev,data});
    if(!active())return;
    install(profile,data,res.rev,res.stamp);reload()
   }
  }catch(e){
   if(e.status===409&&op!=='register'){remote=null;blocked=false;history=[];update('云档已变化，请再次同步');draw()}
   else update(message(e))
  }finally{busy=false}
 }
 window.addEventListener('storage',e=>{if(e.key===PROFILE_KEY&&!active())reload()});
 if(profile){
  queueMicrotask(()=>sync());
  window.addEventListener('online',()=>sync());
  setInterval(()=>{if(!document.hidden&&!busy&&!blocked&&changed(profile))sync()},15000);
  window.addEventListener('pagehide',()=>{if(changed(profile))sync(true)});
  document.addEventListener('visibilitychange',()=>queueMicrotask(()=>{if(document.hidden&&changed(profile))sync(true)}));
 }
 return {action,active,enter(){start=false},get start(){return start},
  saved(){if(profile&&!blocked&&!timer&&changed(profile)){update('等待同步');timer=setTimeout(()=>{timer=null;if(changed(profile))sync()},4500)}},
  button:`<button class="button light" data-cloud="open">${profile?'云存档 · '+profile:'账号与云存档'}</button>`,get waiting(){return busy}}
}
