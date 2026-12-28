// Fullscreen the document so account inputs stay outside the rotated game layer.
export function gameDisplay(resize,notify){
 const root=document.documentElement;
 const active=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement);
 const installed=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
 function request(){
  if(root.requestFullscreen&&document.fullscreenEnabled!==false)return root.requestFullscreen;
  if(document.webkitFullscreenEnabled!==false)return root.webkitRequestFullscreen;
 }
 function update(){
  resize();
  const button=document.querySelector('[data-game-screen]');
  if(button)button.textContent=active()?'退出全屏':'进入全屏';
 }
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,update);
 async function enter(manual=false){
  if(active()||(!manual&&installed()))return;
  const fn=request();
  if(!fn)return;
  try{
   // Do not await other tasks before this call. The tap grants transient activation.
   await fn.call(root);
  }catch{
   if(manual)notify('浏览器未允许全屏，仍可继续游玩');
  }finally{update()}
 }
 async function toggle(){
  if(!active())return enter(true);
  try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}
  catch{notify('请使用系统返回键退出全屏')}
  update()
 }
 function settings(){
  if(!active()&&installed())return '<div class="row">已从独立窗口或全屏模式打开</div>';
  if(!active()&&!request())return '<div class="notice">当前浏览器不支持网页全屏。可在浏览器菜单中选择“添加到主屏幕”，再从桌面图标打开。</div>';
  return `<div class="row"><div><label>全屏显示</label><small>进入旅行时自动请求全屏</small></div><button class="button light sm" data-game-screen>${active()?'退出全屏':'进入全屏'}</button></div>`
 }
 return {enter,toggle,settings}
}
