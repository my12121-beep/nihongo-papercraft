import {gameDisplay} from '../papercraft-lab/fullscreen.js';
import {springCover} from '../papercraft-lab/cover.js';
import {cloudPanel} from './cloud.js';
import {stalls,errand,examine} from './street-tasks.js';
import {expandedSectors,expansionAt,nextExpansionState} from './expanded-maps.js';
import mapMusicData from './map-music.json';
import featureMapData from './feature-maps.json';
import './style.css';
import {World} from './world.js';
import {summarizeFrames} from './perf.js';
import {REVIEW_MODES,dueWords,makeReviewQuestion} from './review.js';
import {relatedWords} from './dialogue-words.js';
import {createReadingAnnotator} from './furigana.js';
import readingForms from './lexeme-forms.json' with {type:'json'};
import {validatePack,cacheVoicePack} from './offline-voice.js';
import {AVATAR_COLORS,AVATAR_DEFAULT,normalizeAvatar} from './avatar.js';
import {applyAssistance} from './assist.js';
import {SENTENCES_BY_REGION,placeSentence,undoSentence,resetSentence,finishSentence} from './sentences.js';
import {DEFAULT_VOICE,voiceForLine,questLines} from './voice-routing.js';
import {taskOption,conversationOutcome,NARA_ROUTES} from './choice-logic.js';
import {journeySuggestion,availableSideQuests} from './journey-flow.js';
import {mapExits} from './exits.js';
import journeyData from './journey-transitions.json';
import {HANDOFFS,PAYMENT,WEATHER,NARA_MEETING} from './task-flow.js';
import {REGIONS,COLLECTIONS,initialState,loadState,saveState,readManualSave,writeManualSave,restoreState,available,openRegions,allChallengesDone,beginQuest,acknowledgeIntro,inspect,conclude,recordTaskChoice,recordConversationChoice,beginNaraRoute,finishNaraRoute,finishMeeting,finishHandoff,beginPayment,finishPayment,beginShelter,finishShelter,addPostcard,clearPostcards,postcardsComplete,saveReview,parseSave} from './state.js';
import taskChoiceData from './task_choices.json';import conversationChoiceData from './conversation_choices.json';
import afterQuestData from './after_quest.json';
import ambientData from './ambient.json';import postcardData from './postcards.json';import kanaData from './kana.json';
import objectData from './runtime/objects.json';import questData from './runtime/quests.json';import worldData from './runtime/world.json';import mainData from './runtime/main.json';import sideData from './runtime/side.json';import storyData from './runtime/story.json';import challengeData from './runtime/challenges.json';import {words as vocabulary,recordWords,collected} from './travel-words.js';import grammarData from './runtime/grammar.json';import mainStages from './runtime/stages.json';import sideStages from './runtime/side_stages.json';import extendedData from './runtime/extended.json';
const afterQuestByActor=Object.fromEntries(afterQuestData.dialogues.map(x=>[x.actor_id,x]));
const ambientByActor=Object.fromEntries(ambientData.dialogues.map(x=>[x.actor_id,x.lines]));
const mapMusic=Object.fromEntries(mapMusicData.tracks.map(t=>[`${t.region}:${t.map}`,t.file]));
const featureMaps=Object.fromEntries(featureMapData.maps.map(m=>[m.region,{...m,feature:true}]));for(const map of featureMapData.maps)for(const actor of map.actors)ambientByActor[actor.id]=actor.lines;
function currentWorld(){return state.mapId==='feature'?featureMaps[state.region]:worlds[state.region]}
function loadCurrentWorld(){
 if(world.sceneTitle){
  if(!state.settings.qualityChosen)state.settings.quality='normal';
  world.renderer.setPixelRatio(state.settings.quality==='normal'?Math.min(devicePixelRatio||1,1.4):1);
 }
 const feature=state.mapId==='feature';world.loadRegion(state.region,currentWorld(),feature?[]:(objectData.regions.find(r=>r.id===state.region)?.objects||[]),mapExits(state.region,state.mapId,featureMaps),expandedSectors(state.region,state.mapId));near=null}
const choicesByQuest=Object.fromEntries(taskChoiceData.choices.map(x=>[x.quest_id,x])),branchesByActor=Object.fromEntries(conversationChoiceData.branches.map(x=>[x.actor_id,x]));
const readingAnnotator=createReadingAnnotator(vocabulary,readingForms.items);
const annotated=text=>readingAnnotator.render(text,state.settings.furigana);
const quests=questData.quests,worlds=Object.fromEntries(worldData.regions.map(x=>[x.id,x])),questById=Object.fromEntries(quests.map(x=>[x.quest_id,x])),challengeById=Object.fromEntries(challengeData.challenges.map(x=>[x.quest_id,x]));
const storyLines=Object.fromEntries(storyData.chapters.flatMap(c=>c.dialogue).map(x=>[x.id,x]));const baseLines=Object.fromEntries([mainData,sideData].flatMap(d=>d.regions.flatMap(r=>r.quests.flatMap(q=>q.lines))).map(x=>[x.id,x]));const extLines=Object.fromEntries(extendedData.quests.flatMap(q=>q.lines).map(x=>[x.id,x]));const allLines={...baseLines,...storyLines,...extLines};const stageById=Object.fromEntries([...mainStages.quests,...sideStages.quests].map(x=>[x.quest_id,x]));
const zoneJapanese={tokyo:['駅前広場','ホテルの受付','コンビニ','街の屋根付き通路'],kyoto:['茶屋の前','茶室','古い通り','庭'],osaka:['商店街','食堂の入口','食堂','買い物の店'],nara:['公園の入口','案内所','眺めのいい道','案内板の前'],hiroshima:['電車の駅','会場の入口','メッセージの部屋','窓口'],fukuoka:['市場の通り','お土産のお店','郵便局','食材のお店'],sapporo:['天気の案内板','服のお店','休憩所','景色を見る場所'],okinawa:['海辺の町','広場','アルバムの部屋','絵はがきの机']};
const targetZones={'tokyo-m01':'tokyo-z02','nara-s02':'nara-z02','fukuoka-s02':'fukuoka-z02','okinawa-m01':'okinawa-z02'};
const challengeZones={tokyo:[1,2,2],kyoto:[1,1,1],osaka:[2,2,2],nara:[1,1,2],hiroshima:[2,1,2],fukuoka:[2,2,2],sapporo:[1,2,3],okinawa:[1,2,3]};
const challengeTargets={tokyo:['ホテル','ホテルの入口','予約確認書'],kyoto:['営業時間の案内','予約帳','午後三時'],osaka:['お茶','八百円','注文'],nara:['案内所','右','案内所の入口'],hiroshima:['営業時間の案内','電車','会場の入口'],fukuoka:['お土産','小さい箱','五百円の商品'],sapporo:['雪','コート','休憩所'],okinawa:['広場','午後三時','アルバム']};
const names={tokyo:'东京',kyoto:'京都',osaka:'大阪',nara:'奈良',hiroshima:'广岛',fukuoka:'福冈',sapporo:'札幌',okinawa:'冲绳'};
const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let perfSamples=[],musicCacheTimer=null;
let state=loadState(),near=null,modal=null,world=null,dialog=null,taskChoice=null,albumTask=null,paymentTask=null,photoTask=null,bgm=null,voiceClip=null,voiceRequest=0,voiceManifest={entries:{},credit:null},toastTimer=null,frameSave=0,regionTab='all',dictFilter='all',reviewSession=[],reviewQuestion=null,reviewIndex=0,kanaMode='hira',kanaIndex=0,kanaQuiz=false,kanaFeedback='',sentenceRegion='tokyo',sentenceIndex=0,sentenceFeedback='',offlinePack=null,offlineJob=null,offlineMessage='',offlinePanelSeq=0,recoveredFromBackup=Boolean(state._recoveredFromBackup),saveFailed=false;
delete state._recoveredFromBackup;
const voiceManifestReady=fetch(`${import.meta.env.BASE_URL}voice/manifest.json`).then(r=>r.ok?r.json():null).then(x=>{if(x&&x.entries&&typeof x.entries==='object')voiceManifest=x}).catch(()=>{});
const app=document.querySelector('#app');app.innerHTML=`<div id="game"><div id="world"></div><div class="hud"><div class="location"><div class="icon">✿</div><div><b id="place">东京</b><small id="player-name">NIHONGO TABI</small><small id="save-status" class="warning" role="status" hidden>自动保存失败，请打开存档查看</small></div></div><div class="topright"><button class="chip" data-open="map">旅行地图</button><button class="chip" data-open="tasks">任务</button><button class="chip" data-open="saves" aria-label="存档">存档</button><button class="chip" data-open="settings" aria-label="设置">⚙</button></div></div><button class="chip rotate-toggle" data-orientation-swap aria-label="切换横屏方向">↻</button><div class="objective" id="objective"></div><button class="exit-shortcut" data-open="exits">🚪 出口与目的地</button><div class="near" id="near">走近人物或物品探索</div><div class="guide" id="guide" hidden></div><div class="controls"><div class="joystick" id="joystick" aria-label="移动摇杆"><div class="stick" id="stick"></div></div><div class="actions"><button class="round bag" data-open="journal">笔记</button><button class="round action" id="action"><span><span class="symbol">✦</span><br><small>互动</small></span></button></div></div><div class="orientation"><div><b>请横过手机</b><p>如果横放后画面没有变化，请在手机控制中心开启“自动旋转”。</p><p>仍无法旋转时，可选择手动横屏：</p><div class="orientation-actions"><button class="button" data-orientation="left">向左横屏进入</button><button class="button" data-orientation="right">向右横屏进入</button></div><small>游戏进度会保留，不需要清除浏览器数据。</small></div></div><div id="overlay"></div><div id="toast" class="toast" hidden></div></div>`;
const overlay=document.querySelector('#overlay'),objective=document.querySelector('#objective'),place=document.querySelector('#place'),nearEl=document.querySelector('#near'),guide=document.querySelector('#guide'),action=document.querySelector('#action');
function toast(text){let e=document.querySelector('#toast');e.textContent=text;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,2600)}
const cloud=typeof __PAPER8_CLOUD__!=='undefined'&&__PAPER8_CLOUD__?cloudPanel({
 show:(html,name)=>showModal(panel('账号与云存档',name,html),'cloud'),
 toast,save:()=>cloud.start&&state.started?true:persist(),
 summary:(s=state)=>esc(names[s.region])+' · '+Object.keys(s.completed).length+' 项任务已完成'
}):null;
function persist(quiet=false){if(cloud&&!cloud.active())return false;if(world&&state.started)state.position=world.getPosition();const ok=saveState(state);if(ok)cloud?.saved();if(!ok&&!saveFailed&&!quiet)toast('保存失败：请检查浏览器存储空间，并及时导出进度。');saveFailed=!ok;const status=document.querySelector('#save-status');if(status)status.hidden=ok;return ok}
// Keep account inputs in the browser's coordinate system, outside the rotated game.
const gameLayer=overlay.parentElement;
function fitCloudViewport(){
 if(modal!=='cloud')return;
 const v=window.visualViewport;
 Object.assign(overlay.style,{
  top:(v?.offsetTop??0)+'px',left:(v?.offsetLeft??0)+'px',
  width:(v?.width??innerWidth)+'px',height:(v?.height??innerHeight)+'px'
 });
 const field=document.activeElement;
 if(overlay.contains(field)&&field.matches('input')){
  field.scrollIntoView({block:'nearest',inline:'nearest'});
 }
}
function useCloudViewport(open){
 if(open===overlay.classList.contains('cloud-viewport'))return;
 overlay.classList.toggle('cloud-viewport',open);
 if(open){
  app.append(overlay);
  window.addEventListener('resize',fitCloudViewport);
  window.visualViewport?.addEventListener('resize',fitCloudViewport);
  window.visualViewport?.addEventListener('scroll',fitCloudViewport);
 }else{
  window.removeEventListener('resize',fitCloudViewport);
  window.visualViewport?.removeEventListener('resize',fitCloudViewport);
  window.visualViewport?.removeEventListener('scroll',fitCloudViewport);
  overlay.removeAttribute('style');
  gameLayer.insertBefore(overlay,document.getElementById('toast'));
 }
}
function showModal(html,name='panel'){
 modal=name;
 useCloudViewport(name==='cloud');
 overlay.innerHTML=html;
 if(name==='cloud')fitCloudViewport()
}
function closeModal(){study=null;stallVisit=null;if(modal==='offline-audio')offlinePanelSeq++;if(offlineJob)offlineJob.controller.abort();modal=null;useCloudViewport(false);dialog=null;taskChoice=null;albumTask=null;paymentTask=null;photoTask=null;overlay.innerHTML='';voiceRequest++;if(voiceClip){voiceClip.pause();voiceClip=null}if(bgm)bgm.volume=state.settings.musicVolume;if('speechSynthesis'in window)window.speechSynthesis.cancel()}
function panel(title,subtitle,content,tabs=''){return `<div class="overlay" role="presentation"><section class="panel" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="panel-head"><div><h2>${esc(title)}</h2><p>${esc(subtitle)}</p></div><button class="close" data-close aria-label="关闭">×</button></header>${tabs}<div class="body">${content}</div></section></div>`}
function startMusic(){
 if(!state.settings.music)return;
 const key=`${state.region}:${state.mapId}`,file=mapMusic[key]||`${state.region}.mp3`;
 if(!bgm||bgm.dataset.track!==key){
  clearTimeout(musicCacheTimer);if(bgm){bgm.pause();bgm=null}
  bgm=new Audio(`${import.meta.env.BASE_URL}audio/${file}`);bgm.dataset.track=key;bgm.loop=true;bgm.preload='metadata';
 }
 const clip=bgm;clip.volume=state.settings.musicVolume;clip.play().catch(()=>{if(bgm===clip&&state.settings.music&&state.started)toast('点击音乐按钮可开启背景音乐')});
 // Cache only after staying in the scene; rapidly passing through won't start a full fetch.
 clearTimeout(musicCacheTimer);if('serviceWorker'in navigator&&import.meta.env.PROD)musicCacheTimer=setTimeout(()=>{if(bgm!==clip||clip.paused||document.hidden||!state.settings.music)return;const url=clip.src;navigator.serviceWorker.ready.then(()=>{if(bgm===clip&&!clip.paused&&!document.hidden)return fetch(url).then(r=>r.ok?r.arrayBuffer():null)}).catch(()=>{})},1500);
}
async function sayJapanese(text,voice=DEFAULT_VOICE){if(!state.settings.voice)return;const request=++voiceRequest;let fallbackStarted=false;if(voiceClip){voiceClip.pause();voiceClip=null}if('speechSynthesis'in window)window.speechSynthesis.cancel();const restore=()=>{if(request===voiceRequest&&bgm)bgm.volume=state.settings.musicVolume};const systemVoice=()=>{if(request!==voiceRequest||fallbackStarted)return;fallbackStarted=true;if(!('speechSynthesis'in window)){restore();toast('设备不支持语音，请使用字幕。');return}let list=window.speechSynthesis.getVoices(),v=list.find(x=>/^ja(-|_)/i.test(x.lang));if(!v){restore();toast('未检测到日语声音，请在手机系统中安装日语语音。');return}let u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.voice=v;u.rate=.88;u.volume=state.settings.voiceVolume;u.onend=restore;u.onerror=()=>{restore();toast('语音播放失败，可查看字幕或重试')};window.speechSynthesis.speak(u)};if(bgm)bgm.volume=Math.min(state.settings.musicVolume,.12);await voiceManifestReady;if(request!==voiceRequest)return;let filename=voice===DEFAULT_VOICE?voiceManifest.entries[text]:voiceManifest.voices?.[voice]?.entries?.[text];if(typeof filename==='string'&&/^[a-f0-9]{16}\.mp3$/.test(filename)){let url=`${import.meta.env.BASE_URL}voice/${filename}`;voiceClip=new Audio(url);voiceClip.volume=state.settings.voiceVolume;voiceClip.onended=restore;voiceClip.onerror=systemVoice;voiceClip.play().catch(systemVoice);if('serviceWorker'in navigator&&import.meta.env.PROD)navigator.serviceWorker.ready.then(()=>fetch(url).then(r=>r.ok?r.arrayBuffer():null)).catch(()=>{});return}systemVoice()}
function markEncountered(ja,zh='',source='调查',items){return recordWords(state,ja,zh,source,items)}
function regionName(){let p=world.getPosition(),sector=expansionAt(state.region,state.mapId,p.x,p.z);if(sector)return sector.name;let i=(p.z>0?2:0)+(p.x>0?1:0);return currentWorld().zones[i]?.name_zh||names[state.region]}
function active(){return state.active?questById[state.active]:null}
function runtimeQuest(){let q=active();if(!q||q.region!==state.region||state.mapId==='feature')return null;if(q.kind!=='challenge'){let routeId=state.taskChoices['nara-m01'],route=q.quest_id==='nara-m01'&&state.phase==='route'&&Object.prototype.hasOwnProperty.call(NARA_ROUTES,routeId)?NARA_ROUTES[routeId]:q.quest_id==='nara-m02'&&state.phase==='route'?NARA_MEETING:null,checkpoint=state.phase==='handoff'?HANDOFFS[q.quest_id]:state.phase==='payment'&&q.quest_id===PAYMENT.questId?PAYMENT:state.phase==='shelter'&&q.quest_id===WEATHER.questId?WEATHER:null,weather=q.quest_id===WEATHER.questId&&state.phase==='explore';return {...q,target_zone_id:route?.zoneId||checkpoint?.zoneId||(weather?WEATHER.weatherZone:null)||targetZones[q.quest_id]||q.zone_id,routeTarget:route?{...route,routeId:route.routeId||routeId}:null,checkpoint,target:weather?WEATHER.weather:q.target,other_observation:weather?WEATHER.other:q.other_observation,parts:COLLECTIONS[q.quest_id]||null}}let index=state.challengeStep||0,main=questById[`${q.region}-m0${index+1}`],stage=challengeById[q.quest_id].steps[index],hintLine=stage.lines[2],zone_id=`${q.region}-z0${challengeZones[q.region][index]}`;return {...q,zone_id,target_zone_id:zone_id,target:{ja:challengeTargets[q.region][index],zh:stage.target_zh},other_observation:main.other_observation,hint:{ja:hintLine.ja,zh:hintLine.zh},stepObjective:stage.action_zh}}
function refreshQuest(){world.setQuest(runtimeQuest(),state.phase,state.challengeStep,state.collected);refreshHud()}
function refreshHud(){document.querySelector('#player-name').textContent=state.avatar.nickname;place.textContent=names[state.region]+' · '+(state.mapId==='feature'?featureMaps[state.region].name_zh+' / ':'')+regionName();let q=active();let loc=world.targetOnScreen(runtimeQuest(),state.phase);guide.hidden=!loc||state.settings.guidance===false;if(loc){guide.style.left=`${loc.x*100}%`;guide.style.top=`${loc.y*100}%`;guide.textContent=`${loc.offscreen?'➜ ':'✦ '}${loc.label}`};if(!q){let next=journeySuggestion(state,quests),html=next.kind==='quest'||next.kind==='side'?`<strong>${next.kind==='side'?'可选故事':'旅程下一步'}</strong><span>${esc(next.quest.title_zh)}</span><button class="journey-action" data-journey-quest="${esc(next.quest.quest_id)}">开始这个故事</button>`:next.kind==='travel'?`<strong>下一站</strong><span>${esc(names[next.region])}</span><button class="journey-action" data-journey-travel="${esc(next.region)}">准备出发</button>`:'<strong>旅行手账</strong>打开任务，选择想完成的旅行故事。';let sideCount=availableSideQuests(state,quests).length;if(sideCount&&next.kind!=='side')html+=`<button class="journey-action side-shortcut" data-open-side="">可选支线 ${sideCount}</button>`;if(objective.innerHTML!==html)objective.innerHTML=html}else {let rq=runtimeQuest(),actor=rq&&worlds[q.region].actors.find(a=>a.id===rq.npc_id),zone=rq&&worlds[q.region].zones.find(z=>z.id===(['explore','route','handoff','payment','shelter'].includes(state.phase)?rq.target_zone_id:rq.zone_id));let detail=state.phase==='explore'?`调查线索 · ${zone?.name_zh||''}`:state.phase==='route'?`前往路标 · ${zone?.name_zh||''}`:state.phase==='handoff'?`${HANDOFFS[q.quest_id]?.instruction||'交付物品'} · ${zone?.name_zh||''}`:state.phase==='payment'?`前往付款处 · ${zone?.name_zh||''}`:state.phase==='shelter'?`前往室内休息处 · ${zone?.name_zh||''}`:`${state.phase==='intro'?'对话':'返回'} · ${actor?.display_name_ja||'任务人物'} / ${zone?.name_zh||''}`;if(q.quest_id==='kyoto-m03'&&state.phase==='explore')detail=state.collected.includes('album-view')?'前往老街寻找画中的景色':'前往茶室查看相册';if(q.quest_id==='fukuoka-m01'&&state.phase==='explore')detail=`走访市场和伴手礼店 · 已查看 ${state.collected.length}/2`;if(q.quest_id==='osaka-s01'&&state.phase==='explore')detail=`寻找代购物品 · 已找到 ${state.collected.length}/2`;if(q.kind==='challenge'&&rq?.stepObjective)detail=`${rq.stepObjective} · ${zone?.name_zh||''}`;let html=`<strong>${esc(q.kind==='challenge'?'地区挑战':'当前任务')} ${q.kind==='challenge'?`${state.challengeStep+1}/3`:''}</strong>${esc(q.title_zh)} · ${esc(q.region!==state.region?`请前往${names[q.region]}`:state.mapId==='feature'?'任务在原地图':detail)}${q.region!==state.region?`<button class="journey-action" data-journey-return="${esc(q.region)}">返回任务地区</button>`:state.mapId==='feature'?'<button class="journey-action" data-return-base="">返回任务场景</button>':''}`;if(objective.innerHTML!==html)objective.innerHTML=html}}
function showStart(){
 if(cloud){
  const location=esc(names[state.region])+' · '+(state.mapId==='feature'?esc(featureMaps[state.region].name_zh):'旅行主场景');
  showModal(springCover(state.started,location,recoveredFromBackup),'start');
  return
 }
 showModal(`<div class="overlay title-screen"><div class="cover"><div class="eyebrow">A LITTLE JOURNEY IN JAPANESE</div><h1>日语方块之旅</h1><p>踏上一段悠闲的日本旅行。在街角停一停，听听当地人的故事，用日语收集属于自己的旅行记忆。</p>${recoveredFromBackup?'<div class="notice">原存档无法读取，已恢复到上一份本地备份。请进入设置导出一份存档。</div>':state.started?`<div class="notice">已自动读取上次进度：${esc(names[state.region])} · ${state.mapId==='feature'?esc(featureMaps[state.region].name_zh):'旅行主场景'}</div>`:''}<div class="flex"><button class="button warm" data-start>${state.started?'继续旅行':'开始旅行'}　✿</button><button class="button light" data-open="settings">游戏设置</button></div><p class="tiny">横屏游玩 · 左侧摇杆移动 · 右侧互动<br>进度保存在当前设备，请定期导出备份。</p></div></div>`,'start')}
function taskList(sideOnly=false,actorId=null){let qs=quests.filter(q=>q.region===state.region&&(!sideOnly||q.kind==='side')&&(!actorId||q.npc_id===actorId)),html=`<div class="notice">${sideOnly?'可选支线可以随时回来完成。':'与人物对话、观察物件，再回到人物身边完成任务。地图可随时自由前往。'}</div>${sideOnly?'<p><button class="button light sm" data-open="tasks">查看全部任务</button></p>':''}<div class="list" style="margin-top:12px">`+qs.map(q=>{let done=!!state.completed[q.quest_id],ok=available(q,state),sel=state.active===q.quest_id;return `<button class="card ${sel?'selected':''} ${!ok?'locked':''}" data-quest="${esc(q.quest_id)}" ${!ok?'disabled':''}><span class="task-kind">${q.kind==='main'?'主线':q.kind==='side'?'支线':'综合挑战'} · ${done?'已完成':ok?'可进行':'尚未解锁'}</span><h3>${esc(q.title_zh)} ${sel?' · 进行中':''}</h3><p>${esc(q.objective_zh)}</p></button>`}).join('')+'</div>';if(!actorId){if(!sideOnly)html=streetTasks()+html;const sectors=expandedSectors(state.region,state.mapId);if(sectors.length)html+='<h3>街区小故事</h3><div class="list">'+sectors.map(area=>{const status=state.expansionStories[`${state.region}:${state.mapId}:${area.id}`],message=status==='completed'?'已完成':status==='investigated'?`返回与${area.actor.name}对话`:status==='accepted'?(world.passer?targetHint(area):`调查${area.item.name}`):`前往${area.name}，与${area.actor.name}交谈`;return `<div class="card"><span class="task-kind">街区故事 · ${esc(area.name)}</span><p>${esc(message)}</p></div>`}).join('')+'</div>'}showModal(panel(`${names[state.region]}的${sideOnly?'支线':'任务'}`,'选择一个旅行故事',html),'tasks')}
function mapPanel(){let html='<div class="notice">所有城市均可自由前往。切换地图会保留正在进行的任务进度。</div><div class="grid" style="margin-top:10px">'+REGIONS.map((id,i)=>{let cnt=quests.filter(q=>q.region===id&&state.completed[q.quest_id]).length;return `<button class="card ${id===state.region?'selected':''}" data-region="${id}"><span class="task-kind">${String(i+1).padStart(2,'0')} / JAPAN</span><h3>${esc(names[id])} ${id===state.region?'· 当前位置':''}</h3><p>已完成 ${cnt} / 6 个故事</p></button>`}).join('')+'</div>';let f=featureMaps[state.region];if(f)html+=`<h3>${esc(names[state.region])}的地图场景</h3><div class="grid"><button class="card ${state.mapId==='base'?'selected':''}" data-map="base"><h3>旅行主场景</h3><p>主线、挑战与支线</p></button><button class="card ${state.mapId==='feature'?'selected':''}" data-map="feature"><h3>${esc(f.name_zh)}</h3><p>特色街区 · 走访人物</p></button></div>`;showModal(panel('旅行地图','自由选择目的地',html),'map')}
function exitPanel(){const exits=mapExits(state.region,state.mapId,featureMaps);let html='<div class="notice">地图边缘有标明目的地的出口，走近后按互动；也可以在这里直接选择。</div><div class="list" style="margin-top:12px">'+exits.map(e=>`<button class="card" data-exit="${esc(e.id)}"><span class="task-kind">🚪 地图出口</span><h3>${esc(e.label)}</h3></button>`).join('')+'</div><h3>本地图街区</h3><div class="list">'+expandedSectors(state.region,state.mapId).map(s=>`<button class="card" data-sector="${esc(s.id)}"><span class="task-kind">📍 本地街区</span><h3>前往${esc(s.name)}</h3></button>`).join('')+'</div><p><button class="button light sm" data-open="map">查看全部城市</button></p>';showModal(panel('出口与目的地','自由旅行，任务进度会保留',html),'exits')}
function safereading(x){return state.settings.furigana?esc(x.reading)+' · ':''}
let vocabFilter='all',vocabQuery='',fromVocab=false;
let study=null;
function startStudy(id){
 document.querySelector("#toast").hidden=true;
 const items=collected(state,vocabFilter,vocabQuery);
 const index=items.findIndex(w=>w.id===id);
 if(index<0)return;
 study={items,index,scroll:overlay.querySelector('.body').scrollTop,hide:false};
 showStudy();
}
function showStudy(step=0,play=true){
 const n=study.items.length;
 study.index=(study.index+step+n)%n;
 const w=study.items[study.index],c=state.contexts[w.id];
 const audio=(text,label)=>state.settings.voice?`<button class="tab" data-speak="${esc(text)}">${label}</button>`:'';
 const example=c?`<div class="study-example">
  <div class="flex"><strong>${esc(names[c.region])} · ${esc(c.source)}</strong>${audio(c.ja,'听原句')}</div>
  <div class="japanese-reading" lang="ja">${annotated(c.ja)}</div>
  ${study.hide?'':esc(c.zh)}
 </div>`:'';
 showModal(`<div class="overlay"><section class="panel study" role="dialog" aria-modal="true" aria-label="逐词学习">
  <header><button class="tab" data-study-back>‹ 词汇表</button>
   <strong aria-live="polite">逐词学习　${study.index+1} / ${n}</strong>
   <button class="close" data-close aria-label="关闭">×</button></header>
  <div class="body"><div class="study-face">
   <div lang="ja"><span>${esc(w.reading)}</span><b>${esc(w.surface)}</b></div>
   ${study.hide?'':`<strong>${esc(w.meaning_zh)}</strong>`}
   ${audio(w.reading,'🔊 重听')}
  </div>${example}</div>
  <footer><button class="button" data-step="-1">‹ 上一个</button>
   <button class="button light" data-study-hide>${study.hide?'显示中文':'隐藏中文'}</button>
   <button class="button" data-step="1">下一个 ›</button></footer>
 </section></div>`,'study');
 if(play)sayJapanese(w.reading);
}
function wordList(){
 const items=collected(state,vocabFilter,vocabQuery);
 const cards=items.map(w=>{
  const c=state.contexts[w.id],progress=state.reviews[w.id];
  const status=!progress?'新词':progress.due<=Date.now()?'待复习':'已练习';
  const example=c? `<details><summary>原句 · ${esc(names[c.region])} · ${esc(c.source)}</summary>
    <div class="japanese-reading" lang="ja">${annotated(c.ja)}</div>
    <div class="flex">${esc(c.zh)} <button class="tab" data-speak="${esc(c.ja)}">听原句</button></div></details>`:'<small>再次遇到时会记录原句</small>';
  return `<article class="travel-word"><div><b lang="ja">${esc(w.surface)}</b> <span lang="ja">${esc(w.reading)}</span> · ${esc(w.meaning_zh)}
    <small>${status}</small></div><div class="flex"><button class="tab" data-speak="${esc(w.reading)}" aria-label="听读音 ${esc(w.surface)}">🔊 读音</button><button class="tab on" data-study="${esc(w.id)}">逐词学习</button></div>${example}</article>`;
 }).join('');
 const actions=`${[['all','全部'],['here','本地区'],['due','待复习']].map(([id,label])=>`<button class="tab ${vocabFilter===id?'on':''}" data-vocab-filter="${id}">${label}</button>`).join('')}
 <small>${items.length} 词</small><button class="button sm" data-practice ${items.length?'':'disabled'}>练习这组词${items.length>8?'（8 词）':''}</button>`;
 const results=`${cards||`<p class="notice">${vocabQuery?'没有匹配的词，试试日文、读音或中文。':vocabFilter==='due'?'已完成当前复习。可切换到全部继续练习。':'和行人说话、调查物品或逛摊位，遇到的关键词会自动记在这里。'}</p>`}`;
 return {actions,results};
}
function vocabPanel(){
 const {actions,results}=wordList();
 return `<div class="flex vocab-actions"><input type="search" id="vocab-search" aria-label="搜索遇到的词" value="${esc(vocabQuery)}" placeholder="词语、读音或原句"><div class="flex" id="vocab-actions">${actions}</div></div><div id="vocab-list">${results}</div>`;
}
function refreshWords(){
 const {actions,results}=wordList();
 document.querySelector('#vocab-actions').innerHTML=actions;
 document.querySelector('#vocab-list').innerHTML=results;
}
function journalPanel(tab='vocab',query=''){let tabs=['vocab','words','grammar','review','kana','puzzle','album'].map((x,i)=>`<button class="tab ${x===tab?'on':''}" data-tab="${x}">${['词汇表','词典','句型','复习','假名','拼句','旅行相册'][i]}</button>`).join('');let html=tab==='vocab'?vocabPanel():'';if(tab==='words'){let items=vocabulary.filter(x=>(dictFilter==='all'||x.region===dictFilter)&&(!query||`${x.surface}${x.reading}${x.meaning_zh}`.toLowerCase().includes(query.toLowerCase())));html=`<input type="search" id="search" value="${esc(query)}" placeholder="搜索日文、读音或中文" aria-label="搜索词语"><div class="flex" style="margin-bottom:10px">${['all',...REGIONS].map(x=>`<button class="tab ${dictFilter===x?'on':''}" data-filter="${x}">${x==='all'?'全部':names[x]}</button>`).join('')}</div><div class="tiny">共 ${items.length} 个词条；点击发音，加入复习后可以练习。</div><div>`+items.map(x=>`<div class="word"><div><b>${esc(x.surface)}</b><small>${safereading(x)}${esc(x.meaning_zh)}</small></div><div class="flex"><button class="button light sm" data-speak="${esc(x.reading)}">🔊</button><button class="button light sm" data-learn="${esc(x.id)}">${state.encountered[x.id]?'已加入':'加入复习'}</button></div></div>`).join('')+'</div>'}
 if(tab==='grammar'){let list=grammarData.patterns.filter(x=>dictFilter==='all'||x.region===dictFilter);html=`<div class="flex">${['all',...REGIONS].map(x=>`<button class="tab ${dictFilter===x?'on':''}" data-filter="${x}" data-filter-tab="grammar">${x==='all'?'全部':names[x]}</button>`).join('')}</div>`+list.map(x=>`<div class="word"><div><b>${esc(x.pattern)}</b><small>${esc(x.example_ja)} · ${esc(x.example_zh)}</small><small>${esc(x.explanation_zh)}</small></div><button class="button light sm" data-speak="${esc(x.example_ja)}">🔊</button></div>`).join('')}
 if(tab==='review'){let saved=vocabulary.filter(x=>state.encountered[x.id]);let due=dueWords(vocabulary,state.encountered,state.reviews);html=`<div class="notice">已加入 ${saved.length} 个词条，当前有 ${due.length} 个可以复习。答错或使用提示后，会再安排练习。</div><p></p><button class="button" data-review-start ${due.length?'':'disabled'}>开始复习</button><p class="tiny">在词典中点击“加入复习”，也可以手动添加词条。</p>`}
 if(tab==='kana'){html=kanaContent()}
 if(tab==='puzzle'){html=sentenceContent()}
 if(tab==='album'){html='<div class="grid">'+REGIONS.map(id=>{let n=quests.filter(q=>q.region===id&&state.completed[q.quest_id]).length,notes=[];if(state.postcards.includes(id))notes.push(`明信片：第 ${state.postcards.indexOf(id)+1} 张`);if(id==='osaka'&&state.payments[PAYMENT.questId])notes.push('游戏内付款：1000 日元，找零 200 日元');for(const q of quests.filter(q=>q.region===id)){let o=taskOption(choicesByQuest[q.quest_id],state.taskChoices[q.quest_id]);if(o)notes.push(`${q.title_zh}：${o.zh}`)}for(const actor of worlds[id].actors){let branch=branchesByActor[actor.id],choice=state.conversationChoices[actor.id];if(branch&&['default','alternate'].includes(choice))notes.push(`${actor.display_name_ja}：${choice==='alternate'?branch.alternate_summary_zh:branch.default_summary_zh}`)}return `<div class="card"><span class="task-kind">TRAVEL NOTES</span><h3>${esc(names[id])}</h3>${state.photos[id]?`<img class="memory-photo" src="${esc(state.photos[id])}" alt="${esc(names[id])}游戏内留影"><button class="button light sm" data-photo-delete="${id}">删除留影</button>`:''}${id===state.region?'<button class="button light sm" data-free-photo>拍摄当前场景</button>':''}<p>${n?`已收集 ${n} 个旅行故事`:'旅途尚未留下记录'}</p>${notes.map(x=>`<p>✿ ${esc(x)}</p>`).join('')}</div>`}).join('')+'</div>'}
 showModal(panel('旅行手账','让旅途中的每一句日语留下来',html,`<nav class="tabs">${tabs}</nav>`),'journal')}
function sentenceContent(){
 const open=openRegions(state);if(!open.includes(sentenceRegion))sentenceRegion=open[0];const list=SENTENCES_BY_REGION[sentenceRegion];sentenceIndex=Math.max(0,Math.min(sentenceIndex,list.length-1));const q=list[sentenceIndex],p=state.sentenceProgress[q.id]||{placed:[],complete:false},tiles=q.tokens.map((_,i)=>i).filter(i=>!p.placed.includes(i)).sort((a,b)=>(b%2)-(a%2)||b-a),regions=REGIONS.map(id=>`<button class="tab ${id===sentenceRegion?'on':''}" data-sentence-region="${id}" ${open.includes(id)?'':'disabled'}>${esc(names[id])}${open.includes(id)?'':' 🔒'}</button>`).join('');
 const feedback=sentenceFeedback?`<div class="notice" role="status">${esc(sentenceFeedback)}</div>`:'';
 return `<div class="flex">${regions}</div><div class="sentence-prompt"><span>${state.settings.translation?esc(q.zh):'按日语语序排列词块。'}</span><nav><button class="tab" data-sentence-prev ${sentenceIndex===0?'disabled':''} aria-label="上一句">‹</button><span>${sentenceIndex+1} / ${list.length}</span><button class="tab" data-sentence-next ${sentenceIndex===list.length-1?'disabled':''} aria-label="下一句">›</button></nav></div><div class="notice">${p.placed.length?p.placed.map(i=>esc(q.tokens[i])).join(' '):'请依次点击下方词块。'}${p.complete?' ✓':''}</div>${feedback}<div class="flex sentence-tiles">${tiles.map(i=>`<button class="button light sm" data-sentence-place="${i}">${esc(q.tokens[i])}</button>`).join('')}</div><div class="flex" style="margin-top:8px"><button class="button sm" data-sentence-check ${p.complete?'disabled':''}>检查语序</button><button class="button light sm" data-sentence-undo ${!p.placed.length||p.complete?'disabled':''}>撤回</button><button class="button light sm" data-sentence-reset>重新排列</button><button class="button light sm" data-speak="${esc(q.ja)}">🔊 听整句</button></div>`;
}
function kanaContent(){
 const item=kanaData.items[kanaIndex],other=kanaMode==='hira'?'kata':'hira',tabs=`<div class="flex"><button class="tab ${kanaMode==='hira'?'on':''}" data-kana-kind="hira">平假名</button><button class="tab ${kanaMode==='kata'?'on':''}" data-kana-kind="kata">片假名</button><button class="button light sm" data-kana-quiz>${kanaQuiz?'返回字表':'开始小练习'}</button></div>`;
 if(kanaQuiz){const opts=[kanaIndex,(kanaIndex+11)%kanaData.items.length,(kanaIndex+23)%kanaData.items.length].sort((a,b)=>a-b),feedback=kanaFeedback?`<div class="notice" role="status">${esc(kanaFeedback)}</div>`:'';return `${tabs}<p>罗马音 <strong>${esc(item.roman)}</strong> 对应哪个${kanaMode==='hira'?'平':'片'}假名？</p><button class="button light sm" data-speak="${esc(item[kanaMode].ja)}">🔊 听发音</button>${feedback}<div class="grid kana-answers">${opts.map(i=>`<button class="card" data-kana-answer="${i}"><h3>${esc(kanaData.items[i][kanaMode].ja)}</h3></button>`).join('')}</div><p class="tiny">可重听、反复练习；本练习不计入词汇熟练度。</p>`}
 return `${tabs}<div class="kana-current"><strong>${esc(item[kanaMode].ja)}</strong><span>${esc(item.roman)} · 对应${kanaMode==='hira'?'片':'平'}假名 ${esc(item[other].ja)}</span><button class="button light sm" data-speak="${esc(item[kanaMode].ja)}">🔊 听发音</button></div><p class="tiny">基础清音 46 个；点选假名查看并听读。</p><div class="kana-grid">${kanaData.items.map((x,i)=>`<button class="tab ${i===kanaIndex?'on':''}" data-kana-select="${i}" aria-label="${esc(x.roman)}">${esc(x[kanaMode].ja)}</button>`).join('')}</div>`;
}
const display=cloud?gameDisplay(()=>world?.onResize(),toast):null;
function settingsPanel(){let s=state.settings;let html=`${display?.settings()||''}<div class="row"><div><label>学习辅助</label><small>辅助显示中文与指引；标准隐藏中文；沉浸隐藏两者</small></div><select aria-label="学习辅助" data-setting="difficulty"><option value="custom" ${!s.difficulty||s.difficulty==='custom'?'selected':''}>自定义</option><option value="assisted" ${s.difficulty==='assisted'?'selected':''}>辅助</option><option value="standard" ${s.difficulty==='standard'?'selected':''}>标准</option><option value="immersive" ${s.difficulty==='immersive'?'selected':''}>沉浸</option></select></div><div class="row"><div><label>背景音乐</label><small>场景音乐可随时关闭</small></div><input type="checkbox" data-setting="music" ${s.music?'checked':''}></div><div class="row"><label>音乐音量</label><input type="range" min="0" max="1" step="0.05" value="${s.musicVolume}" data-setting="musicVolume"></div><div class="row"><div><label>日语语音</label><small>${voiceManifest.credit?'使用已配音频，缺失时尝试设备日语声音':'使用设备日语声音；可在对话中重听'}</small></div><input type="checkbox" data-setting="voice" ${s.voice?'checked':''}></div><div class="row"><label>语音音量</label><input type="range" min="0" max="1" step="0.05" value="${s.voiceVolume}" data-setting="voiceVolume"></div><div class="row"><div><label>旅人外观</label><small>昵称、肤色、发型和服装</small></div><button class="button light sm" data-avatar-open>调整</button></div><div class="row"><label>中文辅助</label><input type="checkbox" data-setting="translation" ${s.translation?'checked':''}></div><div class="row"><div><label>显示词汇注音</label><small>日语汉字上方显示平假名，词汇页显示读音</small></div><input type="checkbox" data-setting="furigana" ${s.furigana?'checked':''}></div><div class="row"><div><label>角色动画</label><small>关闭后减少行走与人物摆动</small></div><input type="checkbox" data-setting="motion" ${s.motion!==false?'checked':''}></div><div class="row"><div><label>目标指引</label><small>关闭后可以自己寻找目标</small></div><input type="checkbox" data-setting="guidance" ${s.guidance!==false?'checked':''}></div><div class="row"><div><label>画质</label><small>优先控制手机发热和流量</small></div><select data-setting="quality"><option value="low" ${s.quality==='low'?'selected':''}>流畅</option><option value="normal" ${s.quality==='normal'?'selected':''}>标准</option></select></div><div class="row"><div><label>本机流畅度</label><small>查看本次前台游玩的统计</small></div><button class="button light sm" data-perf>查看</button></div><p class="tiny">${cloud?'已登录的进度会联网同步。清理数据前请先确认同步或导出备份。':'游戏进度保存在本机浏览器或 PWA 中；清理数据可能丢失进度。'}</p><div class="flex"><button class="button light sm" data-export>导出存档</button><button class="button light sm" data-import>导入存档</button><input type="file" id="import-file" accept="application/json,.json" hidden></div><p class="tiny">日语教学内容与语音尚待审校。设备没有日语语音时会保留字幕。${voiceManifest.credit?`<br>语音：${esc((voiceManifest.credits||[voiceManifest.credit]).join('、'))}`:''}</p>`;showModal(panel('设置','按照自己的节奏旅行',html),'settings')}
function avatarPanel(){const a=state.avatar;const options=(key,values)=>values.map(([id,label])=>`<option value="${id}" ${a[key]===id?'selected':''}>${label}</option>`).join('');const html=`<div class="avatar-layout"><div class="avatar-preview ${esc(a.hairStyle)}" style="--skin:${AVATAR_COLORS.skin[a.skin]};--hair:${AVATAR_COLORS.hair[a.hair]};--clothes:${AVATAR_COLORS.clothes[a.clothes]}" role="img" aria-label="旅人外观示意"><i class="avatar-hair"></i><i class="avatar-head"></i><i class="avatar-torso"></i><i class="avatar-legs"></i></div><div class="avatar-fields"><div class="row"><label for="avatar-name">昵称</label><input id="avatar-name" data-avatar-name maxlength="24" value="${esc(a.nickname)}" aria-label="旅人昵称"></div><div class="row"><label>肤色</label><select aria-label="肤色" data-avatar-field="skin">${options('skin',[['light','浅暖'],['warm','暖色'],['deep','深暖']])}</select></div><div class="row"><label>头发颜色</label><select aria-label="头发颜色" data-avatar-field="hair">${options('hair',[['black','深黑'],['brown','深棕'],['chestnut','栗棕']])}</select></div><div class="row"><label>发型</label><select aria-label="发型" data-avatar-field="hairStyle">${options('hairStyle',[['short','短发'],['bob','齐肩'],['long','长发']])}</select></div><div class="row"><label>服装</label><select aria-label="服装" data-avatar-field="clothes">${options('clothes',[['coral','珊瑚色'],['indigo','靛蓝色'],['green','绿色']])}</select></div></div></div><div class="flex" style="margin-top:6px"><button class="button light sm" data-avatar-reset>恢复初始外观</button><button class="button sm" data-open="settings">返回设置</button></div>`;showModal(panel('旅人外观','自由调整，设置保存在本机',html),'avatar')}

async function openOfflineAudio(){
 const token=++offlinePanelSeq,region=state.region;offlinePack=null;offlineMessage='';showModal(panel('地区语音缓存',names[region],'<div class="notice">正在读取语音清单……</div>'),'offline-audio');
 try{const base=new URL(import.meta.env.BASE_URL,location.href),r=await fetch(new URL(`voice/offline/${region}.json`,base));if(!r.ok)throw Error('无法读取语音清单');const pack=validatePack(await r.json(),region);if(modal!=='offline-audio'||token!==offlinePanelSeq)return;offlinePack=pack;renderOfflineAudio()}catch(error){if(modal==='offline-audio'&&token===offlinePanelSeq){offlineMessage=error.message||'读取失败';renderOfflineAudio()}}
}
function renderOfflineAudio(){
 const details=offlinePack?`<div class="notice">${esc(names[offlinePack.region])}：${offlinePack.files.length} 条语音，文件合计约 ${(offlinePack.totalBytes/1024/1024).toFixed(2)} MiB。已缓存的文件不会重复下载。</div><p class="tiny">包含本地区任务、人物与词典中登记的语音；不包含其他地区和假名单音。下载前请确认网络和存储空间。</p><div id="offline-progress" role="status">${esc(offlineMessage)}</div><p></p><div class="flex"><button class="button sm" data-offline-start ${offlineJob?'disabled':''}>开始或继续下载</button><button class="button light sm" data-offline-cancel ${offlineJob?'':'disabled'}>暂停</button></div>`:`<div class="notice">${esc(offlineMessage||'语音清单不可用')}</div>`;
 showModal(panel('地区语音缓存',names[state.region],details),'offline-audio');
}
async function startOfflineAudio(){
 if(!offlinePack||offlineJob)return;if(!('serviceWorker'in navigator)||!navigator.serviceWorker.controller||!('caches'in window)){offlineMessage='离线缓存尚未就绪，请在正式构建页面刷新后重试。';renderOfflineAudio();return}
 const controller=new AbortController(),job={controller},token=offlinePanelSeq,pack=offlinePack;let message='';offlineJob=job;offlineMessage='正在准备……';renderOfflineAudio();
 try{const base=new URL(import.meta.env.BASE_URL,location.href),result=await cacheVoicePack(pack,{base,cacheStorage:caches,signal:controller.signal,onProgress:({done,total,reused})=>{const el=document.querySelector('#offline-progress');if(modal==='offline-audio'&&token===offlinePanelSeq&&el)el.textContent=`已确认 ${done}/${total}，其中 ${reused} 条已缓存。`}});message=`已确认 ${result.done} 条语音可从本机缓存读取。`}
 catch(error){message=error.name==='AbortError'?'已暂停，已缓存的语音会保留。':(error.message||'下载未完成，请重试。')}
 finally{if(offlineJob===job)offlineJob=null;if(modal==='offline-audio'){if(token===offlinePanelSeq)offlineMessage=message;renderOfflineAudio()}}
}

function showPerformance(){let p=summarizeFrames(perfSamples);let html=p?`<div class="notice">本次采样只来自当前设备的前台场景，菜单暂停时不计入；场景切换和卡顿仍可能影响结果。</div><div class="row"><label>采样时长</label><strong>${Math.round(p.seconds)} 秒</strong></div><div class="row"><label>平均帧率</label><strong>${p.averageFps.toFixed(1)} 帧/秒</strong></div><div class="row"><label>95% 的帧间隔不超过</label><strong>${p.p95.toFixed(1)} 毫秒</strong></div><div class="row"><label>超过 50 毫秒的帧</label><strong>${p.slowPercent.toFixed(1)}%</strong></div><p class="tiny">游戏以流畅为优先，目标约 30 帧/秒。建议在电量正常、非省电模式下连续游玩至少 15 分钟后查看；这不是实验室认证。</p>`:'<div class="notice">还没有足够数据。返回场景并行走一段时间后再查看。</div>';showModal(panel('本机流畅度','帮助判断是否需要切换到流畅画质',html+'<button class="button light sm" data-perf-reset>清空统计并继续</button>'),'performance')}
function showDialogue(lines,onDone,actorId=null,kind='standard'){dialog={lines:lines.filter(Boolean).map(x=>({...x})),index:0,onDone,actorId,kind,region:state.region};if(!dialog.lines.length){onDone?.();return}dialog.choiceIndex=dialog.lines.findIndex((line,i)=>i>0&&line.speaker==='旅人'&&dialog.lines[i-1].speaker!=='旅人');renderDialogue();}
function renderDialogue(){
 let line=dialog.lines[dialog.index],previous=dialog.lines[dialog.index-1];
 let shouldChoose=line.speaker==='旅人'&&previous&&previous.speaker!=='旅人'&&!dialog.confirmed;
 if(shouldChoose){
  let branch=dialog.kind==='ambient'&&dialog.index===dialog.choiceIndex?branchesByActor[dialog.actorId]:null;
  let hint=dialog.hint?`<div class="notice japanese-reading">${annotated(previous.ja)}${state.settings.translation?`<br>${esc(previous.zh||'')}`:''}　<button class="tab" data-speak="${esc(previous.ja)}" data-voice="${voiceForLine(previous,dialog.region,dialog.actorId,worlds)}">🔊 重听</button></div>`:'';
  let alternate=branch?`<button class="card" data-reply="alternate"><h3 class="japanese-reading">${annotated(branch.alternate.ja)}</h3>${state.settings.translation?`<p>${esc(branch.alternate.zh)}</p>`:''}</button>`:'';
  showModal(`<div class="overlay"><section class="panel dialog" role="dialog" aria-label="选择回答"><header class="panel-head"><span class="speaker">✿　轮到你了</span><button class="close" data-close aria-label="暂停对话">×</button></header><div class="body"><p>你会怎样回应？</p>${hint}<div class="grid"><button class="card" data-reply="correct"><h3 class="japanese-reading">${annotated(line.ja)}</h3>${state.settings.translation?`<p>${esc(line.zh||'')}</p>`:''}</button>${alternate}<button class="card" data-reply="repeat"><h3 class="japanese-reading">${annotated("すみません、もう一度お願いします。")}</h3>${state.settings.translation?'<p>请再说一遍。</p>':''}</button></div><p class="tiny">${branch?'不同回答会得到不同回应，并记入旅行相册。':'可以请求对方重说，不影响任务。'}</p><button class="button light sm" data-toggle-translation>${state.settings.translation?'隐藏中文':'显示中文'}</button></div></section></div>`,'dialog');return;
 }
 let allWords=relatedWords(line.ja,null,vocabulary,Infinity),words=allWords.slice(0,3),wordButtons=words.length?`<div class="dialog-words"><span>词语</span>${words.map(x=>`<button class="tab" data-line-word="${esc(x.id)}">${esc(x.surface)}</button>`).join('')}</div>`:'',zh=state.settings.translation?`<p class="translation">${esc(line.zh||'')}</p>`:'',art=line.art==='kyoto-album'?`<svg class="album-sketch" viewBox="0 0 240 74" role="img" aria-label="相册里的老街和石灯示意图"><rect width="240" height="74" rx="8" fill="#ede3c9"/><path d="M0 63 L96 40 L144 40 L240 63 V74 H0Z" fill="#c0ae90"/><path d="M10 52V18L42 8 76 18V50 M164 50V18L198 8 230 18V52" fill="#c4a484" stroke="#695446" stroke-width="3"/><path d="M18 52V24H68V49 M172 49V24H222V52" fill="#eedbc0" stroke="#795f4c" stroke-width="3"/><path d="M184 24V50M199 24V50M214 24V50M27 24V50M42 24V50M57 24V50" stroke="#795f4c" stroke-width="2"/><path d="M120 39V20M112 20H128L126 10H114Z" fill="#ebcd82" stroke="#795f4c" stroke-width="2"/></svg>`:'';
 showModal(`<div class="overlay" role="presentation"><section class="panel dialog" role="dialog" aria-label="对话"><header class="panel-head"><div><span class="speaker">✿　${esc(line.speaker||'旅人')}</span></div><button class="close" data-close aria-label="暂停对话">×</button></header><div class="body"><div class="japanese">${annotated(line.ja)}</div>${zh}${art}${wordButtons}<div class="dialog-actions"><div><button class="button light sm" data-speak="${esc(line.ja)}" data-voice="${voiceForLine(line,dialog.region,dialog.actorId,worlds)}">🔊 重听</button><button class="button light sm" data-toggle-translation>${state.settings.translation?'隐藏中文':'显示中文'}</button>${dialog.kind==='ambient'&&!active()&&availableSideQuests(state,quests,dialog.actorId).length?`<button class="button light sm" data-open-side-actor="${esc(dialog.actorId)}">查看支线</button>`:''}</div><button class="button sm" data-dialog-next>${dialog.index===dialog.lines.length-1?'完成':'继续'}　${dialog.index+1}/${dialog.lines.length}</button></div></div></section></div>`,'dialog');
 if(markEncountered(line.ja,line.zh,line.speaker||"对话",allWords))persist();sayJapanese(line.ja,voiceForLine(line,dialog.region,dialog.actorId,worlds));
}
function showDialogueWord(id){const item=vocabulary.find(x=>x.id===id);if(!item||!dialog)return;const html=`<p class="japanese">${esc(item.surface)} <small>${esc(item.reading)}</small></p><p>${esc(item.meaning_zh)}</p><p class="tiny">词条可能是词典形，句中可能有变形；请结合语境理解。</p><div class="flex"><button class="button light sm" data-speak="${esc(item.reading)}">🔊 听读音</button><button class="button light sm" data-word-collect="${esc(item.id)}">${state.encountered[item.id]?'已加入复习':'加入复习'}</button><button class="button sm" data-word-return>返回对话</button></div>`;showModal(panel('词语解释','旅行中随时查看',html),'word-hint')}

function getLines(q,which){let lines=questLines(q,which,state.challengeStep,{challengeById,stageById,allLines});if(which==='resolve'){let option=taskOption(choicesByQuest[q.quest_id],state.taskChoices[q.quest_id]);if(option?.follow_ja){let actor=worlds[q.region].actors.find(a=>a.id===q.npc_id);let follow={speaker:actor?.display_name_ja||'向导',ja:option.follow_ja,zh:option.follow_zh};lines=q.quest_id==='osaka-m02'?[...lines.slice(0,1),follow,...lines.slice(1)]:[follow,...lines]}}return lines}
function resolveClue(rq,obj,isTarget){
 let result=inspect(state,rq.quest_id,isTarget,obj.partId||null);markEncountered(obj.ja);persist();if(result==='found'||result==='partial'||result==='handoff'||result==='route')refreshQuest();
 showDialogue([{speaker:'发现',ja:obj.ja,zh:rq.quest_id==='kyoto-m03'&&obj.partId==='album-view'?'相册示意：木造老街与路旁的灯。':obj.zh,art:rq.quest_id==='kyoto-m03'&&obj.partId==='album-view'?'kyoto-album':null}],()=>{closeModal();if(result==='found')toast('找到了线索，回到人物身边');else if(result==='partial')toast(`已找到 ${state.collected.length}/${rq.parts.length} 件物品`);else if(result==='handoff')toast(HANDOFFS[rq.quest_id].instruction);else if(result==='route')toast('找到服务处后，前往附近的集合点');else toast(rq.feedback_zh)});
}
function renderTaskChoice(){
 const q=active(),spec=q&&choicesByQuest[q.quest_id];if(!taskChoice||!q||!spec){closeModal();return}
 let selected=taskOption(spec,taskChoice.selected),html;
 if(selected){html=`<div class="notice">已选择：${annotated(selected.ja)}${state.settings.translation?` · ${esc(selected.zh)}`:''}。${q.quest_id==='nara-m01'?'接下来将前往这条路线的对应路标，并记入相册。':''}</div><p></p><div class="flex"><button class="button" data-task-confirm>确认并继续</button><button class="button light" data-task-reset>重新选择</button></div>`}
 else {let feedback=taskChoice.feedback?`<div class="notice" role="status">${esc(taskChoice.feedback)}</div><p></p>`:'';html=`<p>${esc(spec.prompt_zh)}</p>${spec.show_hint?`<div class="notice japanese-reading">${annotated(q.hint.ja)}${state.settings.translation?`<br>${esc(q.hint.zh)}`:''}</div>`:''}${feedback}<div class="grid">${spec.options.map(o=>`<button class="card" data-task-option="${esc(o.id)}"><h3 class="japanese-reading">${annotated(o.ja)}</h3>${state.settings.translation?`<p>${esc(o.zh)}</p>`:''}</button>`).join('')}</div><p class="tiny">${q.quest_id==='nara-m01'?'两种选择都会继续，但要前往不同的路标。':spec.after_collection?'两份礼物都可以选择，会记录在旅行相册。':spec.options.every(x=>x.accepted)?'两种选择都可以继续，会得到对应的回应。':'选错可以查看提示后重试，不会丢失进度。'}</p><div class="flex"><button class="button light sm" data-speak="${esc(q.hint.ja)}">🔊 重听线索</button><button class="button light sm" data-toggle-translation>${state.settings.translation?'隐藏中文':'显示中文'}</button></div>`}
 showModal(panel('情境选择',q.title_zh,html),'task-choice');
}
function beginTaskChoice(rq,obj){taskChoice={questId:rq.quest_id,object:{...obj},selected:null,feedback:null};renderTaskChoice()}
function renderPostcardTask(){
 const q=active();if(!albumTask||!q||q.quest_id!==albumTask.questId||q.quest_id!=='okinawa-m03'||state.phase!=='explore'){closeModal();return}
 const unlocked=openRegions(state),selected=state.postcards,done=postcardsComplete(state);
 const cards=postcardData.cards.map(card=>{let open=unlocked.includes(card.id),chosen=selected.includes(card.id);return `<button class="card ${chosen?'selected':''} ${!open?'locked':''}" data-postcard="${esc(card.id)}" aria-pressed="${chosen}" ${open?'':'disabled'}><span class="task-kind">${chosen?`第 ${selected.indexOf(card.id)+1} 张`:(open?'选择明信片':'地区未开放')}</span><h3 class="japanese-reading">${annotated(card.ja)}</h3>${state.settings.translation?`<p>${esc(card.zh)}</p>`:''}</button>`}).join('');
 const html=`<div class="notice" role="status">按喜欢的顺序整理八个地区的明信片：${selected.length} / 8。点击可听地名，进度会保存在本机。</div><p></p><div class="grid postcard-grid">${cards}</div><div class="postcard-actions flex"><button class="button" data-postcards-confirm ${done?'':'disabled'}>完成相册</button><button class="button light sm" data-postcards-clear ${selected.length?'':'disabled'}>重新整理</button><button class="button light sm" data-toggle-translation>${state.settings.translation?'隐藏中文':'显示中文'}</button></div>`;
 showModal(panel('整理旅行相册','把一路的回忆放进相册',html),'postcards');
}
function beginPostcardTask(rq,obj){albumTask={questId:rq.quest_id,object:{...obj}};renderPostcardTask()}
function renderPaymentTask(){
 if(!paymentTask||state.active!==PAYMENT.questId||state.phase!=='payment'){closeModal();return}
 let chosen=PAYMENT.options.find(x=>x.id===paymentTask.selected),html;
 if(chosen){html=`<div class="notice">已选择：${annotated(chosen.ja)}${state.settings.translation?` · ${esc(chosen.zh)}`:''}。确认后记入旅行相册。</div><p></p><div class="flex"><button class="button" data-payment-confirm>确认找零</button><button class="button light" data-payment-reset>重新选择</button></div>`}
 else{let feedback=paymentTask.feedback?`<div class="notice" role="status">${esc(paymentTask.feedback)}</div><p></p>`:'';html=`<div class="notice">游戏内账单是 800 日元，付出 1000 日元，应找回多少？</div><p></p>${feedback}<div class="grid">${PAYMENT.options.map(o=>`<button class="card" data-payment-option="${esc(o.id)}"><h3 class="japanese-reading">${annotated(o.ja)}</h3>${state.settings.translation?`<p>${esc(o.zh)}</p>`:''}</button>`).join('')}</div><p class="tiny">这里只是游戏内的找零练习，不涉及真实付款。</p><div class="flex"><button class="button light sm" data-speak="${esc(PAYMENT.tender.ja)}">🔊 听「一千日元」</button><button class="button light sm" data-toggle-translation>${state.settings.translation?'隐藏中文':'显示中文'}</button></div>`}
 showModal(panel('付款与找零','核对游戏内金额',html),'payment');
}
function renderPhotoTask(){
 if(!photoTask||photoTask.mode==='quest'&&(state.active!=='nara-m03'||state.phase!=='explore')||photoTask.region!==state.region){closeModal();return}
 const preview=photoTask.image?`<img class="photo-preview" src="${esc(photoTask.image)}" alt="游戏场景留影预览">`:'<div class="notice">当前设备未能生成留影，可重试，或只记录拍照故事继续旅行。</div>';
 const html=`${preview}<p class="tiny">仅记录游戏画面并保存在本机，不使用手机摄像头。</p><div class="flex"><button class="button sm" data-photo-confirm>${photoTask.image?'保存这张留影':photoTask.mode==='free'?'返回相册':'不保存图片继续'}</button><button class="button light sm" data-photo-retry>重新拍摄</button></div>`;showModal(panel('旅行留影','把这一刻放进旅行相册',html),'photo');
}
function beginPhotoTask(rq,obj){photoTask={mode:'quest',region:state.region,questId:rq.quest_id,object:{...obj},image:world.captureMemory()};renderPhotoTask()}

function streetTasks(){
 if(!world.passer)return '';
 const {key,sector}=errand(state.region,state.mapId),status=state.street.requests[key];
 const count=Object.values(state.street.requests).filter(s=>s==='completed').length;
 const job=status==='completed'?'已完成 · 谢谢你的帮助':status==='found'?'靠近本地图的行人，按互动回报':status==='accepted'?targetHint(sector):'靠近走动的行人，按互动听取委托';
 const shops=expandedSectors(state.region,state.mapId).filter(s=>stalls[s.name]);
 const buttons=shops.map(s=>`<button class="tab" data-sector="${s.id}">${state.street.stamps[key+':'+s.id]?'✓':'◇'} ${esc(s.name)}</button>`).join(' ');
 return `<div class="notice"><strong>行人委托 · ${count}/16</strong>　${esc(job)}
 ${status==='accepted'?`<button class="tab" data-sector="${sector.id}">前往${esc(sector.name)}</button>`:''}
 <p><strong>摊位集章 · ${Object.keys(state.street.stamps).length}/${Object.keys(stalls).length}</strong>　${buttons||'可在其他地图收集印章'}</p></div>`;
}
function targetHint(s){
 return stalls[s.name]?`去${s.name}的摊位或调查${s.item.name}`:`去${s.name}调查${s.item.name}`;
}
function passerTalk(){
 const {key,sector}=errand(state.region,state.mapId),status=state.street.requests[key];
 const line=(speaker,ja,zh)=>({speaker,ja,zh});
 const rows=sector.intro.map(([who,ja,zh])=>line(who==='旅人'?who:'行人',ja,zh));
 if(key==='tokyo:base')rows.splice(0,2,line('行人','三つでいくらですか。','三个团子多少钱？'),line('旅人','分かりました。調べてみます。','好的，我去查一下。'));
 const thank=line('行人','ありがとうございます。','谢谢你。');
 if(status==='completed'){
  showDialogue([line('行人','こんにちは。','你好。'),line('旅人','こんにちは。','你好。'),line('行人','また会いましょう。','下次再见。')],closeModal);
  return;
 }
 if(status==='found'){
  showDialogue([line('行人','分かりましたか。','弄清楚了吗？'),line('旅人',sector.item.ja,sector.item.zh),thank],()=>{
   state.street.requests[key]='completed';persist();closeModal();toast('行人委托完成 · '+sector.name);
  });
  return;
 }
 // The destination is stable across reloads and independent of the main quest.
 const intro=status?[rows[0]]:rows.slice(0,2);
 showDialogue(intro,()=>{
  state.street.requests[key]='accepted';persist();closeModal();
  showModal(panel('行人委托',targetHint(sector),`<div class="notice">调查后找本地图的行人回报。进度已保存，可从任务中查看。</div><p><button class="button" data-sector="${sector.id}">前往${esc(sector.name)}</button> <button class="button light" data-close>自己走过去</button></p>`));
 });
}
let stallVisit=null;
function visitStall(sector){
 const [prompt,answer,other]=stalls[sector.name];
 stallVisit={sector,answer};
 const options=Math.random()<.5?[answer,other]:[other,answer];
 const {ja,zh}=sector.item;
 const cards=options.map(option=>`<button class="card" data-stall-answer="${esc(option)}"><h3>${esc(option)}</h3></button>`).join('');
 showModal(panel(sector.name,prompt,`<div class="japanese">${annotated(ja)}</div>
 <div class="flex"><button class="tab" data-speak="${esc(ja)}">🔊 重听</button><button class="tab" data-stall-hint>查看提示</button>
 <span data-stall-feedback role="status"></span></div><p hidden data-stall-zh>${esc(zh)}</p>
 <div class="grid">${cards}</div>`),'stall');
 if(markEncountered(ja,zh,sector.name))persist();sayJapanese(ja);
}
function answerStall(el){
 const {answer,sector}=stallVisit;
 if(el.hasAttribute('data-stall-hint')){
  overlay.querySelector('[data-stall-zh]').hidden=false;return;
 }
 if(el.dataset.stallAnswer!==answer){
  overlay.querySelector('[data-stall-feedback]').textContent='再听一遍，试试另一个选择。';
  sayJapanese(sector.item.ja);return;
 }
 const notes=examine(state,sector,true);
 persist();closeModal();
 toast(notes.join(' · ')||'回答正确 · 已有这枚印章');
 sayJapanese('ありがとうございます。');
}

function interactExpansion(item){
 const sector=item.content,key=`${state.region}:${state.mapId}:${sector.id}`,status=state.expansionStories[key]||null;
 const lines=rows=>rows.map(([speaker,ja,zh])=>({speaker,ja,zh,...(speaker===sector.actor.name?{voice:sector.actor.voice}:{})}));
 if(item.type==='expansion-npc'){
  const rows=status==='investigated'?sector.returned:status==='accepted'?[[sector.actor.name,...sector.hint]]:status==='completed'?[[sector.actor.name,'また遊びに来てくださいね。','欢迎再来玩。']]:sector.intro;
  showDialogue(lines(rows),()=>{const next=nextExpansionState(status,'talk');if(next){state.expansionStories[key]=next;persist()}closeModal();if(next==='accepted')toast(world.passer?targetHint(sector):`前往调查：${sector.item.name}`);else if(next==='completed')toast(`完成街区故事：${sector.name}`)},null,'expansion');return;
 }
 const description={speaker:'发现',ja:sector.item.ja,zh:sector.item.zh};
 showDialogue([description],()=>{const notes=examine(state,sector);if(notes.length){persist();toast(notes.join(' · '))}closeModal()});
}
function interact(){if(modal)return;near=world.closest();world.setSelection(near);const q=active(),rq=runtimeQuest();if(!near){toast('走近人物、指示牌或物品再互动');return}if(near.type==='pet'){world.petDog();return}if(near.type==='resident'){showDialogue(near.content.lines,closeModal);return}if(near.type==='passer'){passerTalk();return}if(near.type==='stall'){visitStall(near.content);return}if(near.type==='exit'){goExit(near.id);return}if(near.type==='sector-sign'){goSector(near.id);return}if(near.type==='expansion-npc'||near.type==='expansion-object'){interactExpansion(near);return}if(near.type==='clue'){if(!rq)return;let obj=near.content||(near.isTarget?rq.target:rq.other_observation);if(near.checkpoint){if(near.checkpoint==='handoff'&&rq.quest_id==='fukuoka-m01'){beginTaskChoice(rq,obj);return}if(near.checkpoint==='payment'){paymentTask={selected:null,feedback:null};renderPaymentTask();return}let ok=near.checkpoint==='handoff'?finishHandoff(state,rq.quest_id):near.checkpoint==='shelter'?finishShelter(state):false;if(!ok){toast('任务状态已变化，请重新查看。');return}markEncountered(obj.ja);persist();refreshQuest();showDialogue([{speaker:'发现',ja:obj.ja,zh:near.checkpoint==='handoff'?HANDOFFS[rq.quest_id].instruction:'已到达室内休息处。'}],()=>{closeModal();toast('完成这一步，回到人物身边')});return}if(near.routeId){if(!(rq.quest_id==='nara-m02'?finishMeeting(state):finishNaraRoute(state,near.routeId))){toast('路线状态已变化，请重新查看任务。');return}markEncountered(obj.ja);persist();refreshQuest();showDialogue([{speaker:'发现',ja:obj.ja,zh:`已抵达${obj.zh}。`}],()=>{closeModal();toast('已到达路标，回到向导身边')});return}if(near.isTarget&&rq.quest_id===WEATHER.questId&&state.phase==='explore'){if(!beginShelter(state))return;markEncountered(obj.ja);persist();refreshQuest();showDialogue([{speaker:'发现',ja:obj.ja,zh:'天气牌显示：雪。前往室内休息处。'}],()=>{closeModal();toast('跟随指引前往室内休息处')});return}if(near.isTarget&&rq.quest_id==='nara-m03'){beginPhotoTask(rq,obj);return}if(near.isTarget&&rq.quest_id==='okinawa-m03'){beginPostcardTask(rq,obj);return}if(near.isTarget&&choicesByQuest[rq.quest_id]&&!choicesByQuest[rq.quest_id].after_collection){beginTaskChoice(rq,obj);return}resolveClue(rq,obj,near.isTarget);return}if(near.type==='world-object'){let o=near.content;markEncountered(o.jp_label);persist();showDialogue([{speaker:'发现',ja:o.jp_label,zh:`${o.kana} · ${o.meaning_zh}`},o.context_line?{speaker:'发现',...o.context_line}:null,o.context_extra?{speaker:'发现',...o.context_extra}:null],closeModal);return}if(near.type==='notice'){let index=currentWorld().zones.findIndex(x=>x.id===near.id),z=currentWorld().zones[index],jp=state.mapId==='feature'?featureMaps[state.region].name_ja:zoneJapanese[state.region][index];showDialogue([{speaker:'旅行地图',ja:`ここは${jp}です。`,zh:`这里是${state.mapId==='feature'?featureMaps[state.region].name_zh:z.name_zh}。`}],closeModal);return}if(near.type==='npc'){if(!q||q.region!==state.region||near.id!==rq?.npc_id){let lines=ambientByActor[near.id];if(!lines?.length){toast('这位人物的对话正在准备');return}let after=afterQuestByActor[near.id];showDialogue(after&&state.completed[after.quest_id]?[after.line,...lines]:lines,closeModal,near.id,'ambient');return}if(state.phase==='intro'){showDialogue(getLines(q,'intro'),()=>{acknowledgeIntro(state);persist();closeModal();refreshQuest();toast('走近物件并按互动，寻找线索')},near.id);return}if(state.phase==='explore'){showDialogue([{speaker:'提示',ja:rq.hint.ja,zh:rq.hint.zh}],closeModal);return}if(['handoff','payment','shelter'].includes(state.phase)){showDialogue([{speaker:'提示',ja:rq.hint.ja,zh:rq.hint.zh}],closeModal);return}if(state.phase==='route'){if(q.quest_id==='nara-m02'){showDialogue([{speaker:'提示',ja:q.hint.ja,zh:q.hint.zh}],closeModal);return}let option=taskOption(choicesByQuest[q.quest_id],state.taskChoices[q.quest_id]);if(option?.follow_ja)showDialogue([{speaker:worlds[state.region].actors.find(a=>a.id===near.id)?.display_name_ja||'向导',ja:option.follow_ja,zh:option.follow_zh}],closeModal,near.id);return}if(state.phase==='return'){showDialogue(getLines(q,'resolve'),()=>{let result=conclude(state,q);persist();closeModal();refreshQuest();if(result==='next')toast('继续下一步情境挑战');else {toast('完成旅行故事！');if(q.kind==='challenge'){if(allChallengesDone(state))showEnding();else setTimeout(()=>toast('地区挑战完成，可以继续自由旅行'),1500)}}},near.id);return}}}
function showEnding(){showModal(panel('旅程的最后一页','八个地区的故事，已经收进旅行相册。',`<div class="notice">从第一次问路到最后一次道谢，每一段相遇都让旅途更完整。你可以回访任何地区，完成支线、翻阅词汇或继续复习。</div><p class="japanese">${annotated("また一緒に旅をしましょう。")}</p><p class="translation">下次再一起旅行吧。</p><div class="flex"><button class="button light sm" data-speak="また一緒に旅をしましょう。">🔊 重听</button><button class="button" data-close>继续旅行</button></div>`),'ending');sayJapanese('また一緒に旅をしましょう。')}
function startReview(group){fromVocab=Boolean(group);reviewSession=(group?group.sort((a,b)=>(state.reviews[a.id]?.due||0)-(state.reviews[b.id]?.due||0)):dueWords(vocabulary,state.encountered,state.reviews)).slice(0,8);reviewIndex=0;reviewQuestion=null;showReview()}
function showReview(){
 if(!reviewSession.length){reviewQuestion=null;showModal(panel('复习完成','一点一点，留下旅行的记忆。',`<div class="notice">本次练习已完成。使用提示或答错的词会再次安排复习。</div><p></p><button class="button" data-tab="${fromVocab?'vocab':'review'}">返回${fromVocab?'词汇表':'复习'}</button>`),'review');return}
 let item=reviewSession[0];if(!reviewQuestion||reviewQuestion.item.id!==item.id){
  let mode=REVIEW_MODES[reviewIndex%REVIEW_MODES.length];
  if(mode==='listening'&&(!state.settings.voice||!voiceManifest.entries[item.reading]))mode='meaning';
  reviewQuestion=makeReviewQuestion(item,vocabulary,state.encountered,mode);
 }
 if(!reviewQuestion){reviewSession.shift();reviewIndex++;showReview();return}
 const q=reviewQuestion,listening=q.mode==='listening',reading=q.mode==='reading',prompt=reading?'选择这个词的读音':listening?'听发音，选择意思':'选择这个词的意思';
 let head=listening?'<p>先听发音，再选择意思。</p>':`<p class="japanese">${esc(item.surface)}</p>${reading?'':`<p class="translation">${esc(item.reading)}</p>`}`;
 let hint=q.assisted?`<div class="notice" role="status">提示：${esc(item.surface)}（${esc(item.reading)}）是“${esc(item.meaning_zh)}”。本题将按借助提示记录。</div>`:'';
 let html=`<div class="eyebrow">${reviewSession.length} 题待完成</div>${head}<div class="flex"><button class="button light sm" data-speak="${esc(item.reading)}">🔊 听发音</button><button class="button light sm" data-review-hint>查看提示</button></div>${hint}<p>${prompt}</p><div class="grid">${q.options.map(o=>`<button class="card" data-answer="${esc(o.id)}"><h3>${esc(o.label)}</h3></button>`).join('')}</div><p class="tiny">答错或查看提示后，正确回答不会算作独立答对。</p>`;
 showModal(panel('复习时间',prompt,html),'review');
}
function switchRegion(id){if(!openRegions(state).includes(id))return;state.region=id;state.mapId='base';state.position={x:-7,z:-5};loadCurrentWorld();world.setPosition(state.position);refreshQuest();persist();closeModal();startMusic();toast(`抵达${names[id]}`)}
function switchMap(id){if(!['base','feature'].includes(id)||!featureMaps[state.region])return;state.mapId=id;state.position={x:-7,z:-5};loadCurrentWorld();world.setPosition(state.position);refreshQuest();persist();closeModal();startMusic();toast(id==='base'?'回到旅行主场景':`抵达${featureMaps[state.region].name_zh}`)}
function goExit(id){const exit=mapExits(state.region,state.mapId,featureMaps).find(e=>e.id===id);if(!exit)return;if(exit.targetRegion===state.region)switchMap(exit.targetMap);else switchRegion(exit.targetRegion)}
function goSector(id){const sector=expandedSectors(state.region,state.mapId).find(s=>s.id===id);if(!sector)return;const [x,z]=sector.center;world.setPosition({x,z:z-4});state.position=world.getPosition();near=null;persist();closeModal();refreshHud();toast(`抵达${sector.name}`)}
function showJourneyTravel(id){const suggestion=journeySuggestion(state,quests),trip=journeyData.transitions.find(x=>x.from===state.region&&x.to===id);if(suggestion.kind!=='travel'||suggestion.region!==id||!trip)return;const html=`<div class="notice">${esc(trip.detail_zh)}</div><p class="japanese">${annotated(trip.ja)}</p>${state.settings.translation?`<p class="translation">${esc(trip.zh)}</p>`:''}<div class="flex"><button class="button light sm" data-speak="${esc(trip.ja)}">🔊 重听</button><button class="button" data-journey-confirm="${esc(id)}">前往${esc(names[id])}</button><button class="button light" data-close>稍后出发</button></div><p class="tiny">可以随时前往任何地区，支线故事仍会保留。</p>`;showModal(panel('下一段旅程',`${names[trip.from]} → ${names[id]}`,html),'journey-travel');sayJapanese(trip.ja)}
function savesPanel(){const saved=readManualSave(),when=saved?.savedAt?new Date(saved.savedAt).toLocaleString('zh-CN'):'时间未知';const detail=saved?`手动存档：${esc(names[saved.state.region])} · ${esc(saved.state.mapId==='feature'?featureMaps[saved.state.region].name_zh:'旅行主场景')}<br>保存时间：${esc(when)}`:'还没有手动存档。';showModal(panel('存档与读档','自动保存 · 再次打开自动读取',`<div class="notice">游戏进度会保存在当前浏览器或 PWA 中，切换场景、任务变化以及离开页面时会自动保存。${saveFailed?'目前自动保存失败，请检查设备存储并导出备份。':''}</div><p class="tiny">${detail}</p><div class="flex">${cloud?.button||''}<button class="button" data-manual-save>手动存档</button><button class="button light" data-manual-load ${saved?'':'disabled'}>读取手动存档</button><button class="button light" data-open="settings">导入或导出存档</button></div><p class="tiny">手动存档独立于自动存档；读取手动存档会替换当前进度。${cloud?'游客进度仅在本机保存。登录同一账号可在不同设备间同步。':'不同浏览器、设备和域名的存档不互通，请通过设置导出和导入。'}</p>`),'saves')}
function openByName(name){if(name==='saves')savesPanel();else if(name==='map')mapPanel();else if(name==='exits')exitPanel();else if(name==='tasks')taskList();else if(name==='journal'){vocabFilter='all';vocabQuery='';journalPanel()}else if(name==='settings')settingsPanel()}
document.addEventListener('click',e=>{let el=e.target.closest('button');if(!el)return;
 if(display&&el.hasAttribute('data-game-screen')){display.toggle();return}
 if(cloud&&el.dataset.cloud){cloud.action(el.dataset.cloud);return}
 if(el.hasAttribute('data-close')){if(cloud?.start){closeModal();showStart();return}closeModal();return}
 if(modal==='stall'&&stallVisit&&(el.dataset.stallAnswer||el.hasAttribute('data-stall-hint'))){answerStall(el);return}
 if(el.hasAttribute('data-start')){if(cloud?.waiting){toast('正在读取云存档，请稍候');return}cloud?.enter();recoveredFromBackup=false;state.started=true;if(!state.active&&!state.completed['tokyo-m01']&&state.region==='tokyo')beginQuest(state,questById['tokyo-m01']);persist();closeModal();refreshQuest();startMusic();display?.enter();toast('走近人物，点击右侧互动');return}
 if(el.dataset.journeyQuest){let next=journeySuggestion(state,quests);if((next.kind==='quest'||next.kind==='side')&&next.quest.quest_id===el.dataset.journeyQuest&&beginQuest(state,next.quest)){persist();refreshQuest();toast('前往目标人物，与她或他对话')}return}
 if(el.dataset.journeyTravel){showJourneyTravel(el.dataset.journeyTravel);return}
 if(el.dataset.journeyReturn){let q=active();if(q&&q.region===el.dataset.journeyReturn)switchRegion(q.region);return}
 if(el.dataset.journeyConfirm){let next=journeySuggestion(state,quests),id=el.dataset.journeyConfirm;if(next.kind!=='travel'||next.region!==id)return;switchRegion(id);let first=questById[`${id}-m01`];if(first&&!state.completed[first.quest_id]&&beginQuest(state,first)){persist();refreshQuest();toast('新的故事开始了，走近人物对话')}return}
 if(el.dataset.openSideActor){const actorId=el.dataset.openSideActor;closeModal();taskList(true,actorId);return}
 if(el.hasAttribute('data-open-side')){taskList(true);return}
 if(el.hasAttribute('data-manual-save')){if(readManualSave()&&!confirm('覆盖已有的手动存档吗？自动存档不受影响。'))return;if(world)state.position=world.getPosition();if(writeManualSave(state)){cloud?.saved();toast('手动存档成功');savesPanel()}else toast('手动存档失败：请检查浏览器存储空间。');return}
 if(el.hasAttribute('data-manual-load')){const saved=readManualSave();if(!saved){toast('手动存档不可用');return}if(!confirm('读取手动存档将替换当前进度，确定继续吗？'))return;state=saved.state;state.started=true;world.setPlayerAppearance(state.avatar);world.setMotion(state.settings.motion);loadCurrentWorld();world.setPosition(state.position);refreshQuest();const ok=restoreState(state);saveFailed=!ok;document.querySelector('#save-status').hidden=ok;closeModal();startMusic();toast(ok?'已读取手动存档':'已读取，但自动保存失败，请导出备份');return}
 if(el.dataset.open){openByName(el.dataset.open);return}
 if(el.dataset.exit){goExit(el.dataset.exit);return}
 if(el.dataset.sector){goSector(el.dataset.sector);return}
 if(el.dataset.map){switchMap(el.dataset.map);return}
 if(el.hasAttribute('data-return-base')){switchMap('base');return}
 if(el.dataset.region){switchRegion(el.dataset.region);return}
 if(el.dataset.quest){let q=questById[el.dataset.quest];if(state.active===q.quest_id){closeModal();toast('继续当前任务');return}if(state.active&&!confirm('切换任务会重置当前任务的小步骤，已完成的故事不会丢失。继续吗？'))return;if(beginQuest(state,q)){persist();closeModal();refreshQuest();toast('前往目标人物，与她或他对话')}return}
 if(el.hasAttribute('data-avatar-open')){avatarPanel();return}
 if(el.hasAttribute('data-avatar-reset')){state.avatar={...AVATAR_DEFAULT};world.setPlayerAppearance(state.avatar);persist();refreshHud();avatarPanel();return}
 if(el.hasAttribute('data-offline-open')){openOfflineAudio();return}
 if(el.hasAttribute('data-offline-start')){startOfflineAudio();return}
 if(el.hasAttribute('data-offline-cancel')){offlineJob?.controller.abort();return}
 if(el.dataset.lineWord&&dialog){showDialogueWord(el.dataset.lineWord);return}
 if(el.dataset.wordCollect&&dialog){const item=vocabulary.find(x=>x.id===el.dataset.wordCollect);if(item){state.encountered[item.id]=true;persist();showDialogueWord(item.id)}return}
 if(el.hasAttribute('data-word-return')&&dialog){renderDialogue();return}
 if(el.dataset.speak){sayJapanese(el.dataset.speak,el.dataset.voice||DEFAULT_VOICE);return}
 if(el.hasAttribute('data-toggle-translation')){state.settings.translation=!state.settings.translation;state.settings.difficulty='custom';persist();if(dialog)renderDialogue();else if(taskChoice)renderTaskChoice();else if(albumTask)renderPostcardTask();else if(paymentTask)renderPaymentTask();return}
 if(el.dataset.photoDelete){const region=el.dataset.photoDelete;if(REGIONS.includes(region)&&state.photos[region]&&confirm('删除这张游戏内留影吗？')){delete state.photos[region];if(region==='nara')state.naraPhoto=null;persist();journalPanel('album')}return}
 if(el.hasAttribute('data-free-photo')){photoTask={mode:'free',region:state.region,image:world.captureMemory()};renderPhotoTask();return}
 if(el.hasAttribute('data-photo-retry')&&photoTask){photoTask.image=world.captureMemory();renderPhotoTask();return}
 if(el.hasAttribute('data-photo-confirm')&&photoTask){const pending=photoTask;if(pending.mode==='free'){if(pending.region!==state.region){closeModal();return}if(pending.image){state.photos[pending.region]=pending.image;if(pending.region==='nara')state.naraPhoto=pending.image;persist()}photoTask=null;closeModal();journalPanel('album');return}const rq=runtimeQuest();if(!rq||rq.quest_id!==pending.questId||state.phase!=='explore'){closeModal();toast('任务状态已变化，请重新查看。');return}state.naraPhoto=pending.image||null;if(pending.image)state.photos.nara=pending.image;photoTask=null;resolveClue(rq,pending.object,true);return}
 if(el.dataset.paymentOption&&paymentTask){let option=PAYMENT.options.find(x=>x.id===el.dataset.paymentOption);if(!option||state.active!==PAYMENT.questId||state.phase!=='payment')return;if(option.id===PAYMENT.correct){paymentTask.selected=option.id;paymentTask.feedback=null}else paymentTask.feedback='再算一算：1000 减去 800 是 200。';renderPaymentTask();if(markEncountered(option.ja,option.zh,'任务选择'))persist();sayJapanese(option.ja);return}
 if(el.hasAttribute('data-payment-reset')&&paymentTask){paymentTask.selected=null;paymentTask.feedback=null;renderPaymentTask();return}
 if(el.hasAttribute('data-payment-confirm')&&paymentTask){let selected=PAYMENT.options.find(x=>x.id===paymentTask.selected);if(!selected||!finishPayment(state,selected.id)){closeModal();toast('付款状态已变化，请重新查看。');return}paymentTask=null;persist();refreshQuest();showDialogue([{speaker:'发现',ja:selected.ja,zh:'游戏内找回二百日元。'}],()=>{closeModal();toast('找零已确认，回到店员身边')});return}
 if(el.dataset.postcard&&albumTask){let card=postcardData.cards.find(x=>x.id===el.dataset.postcard);if(card&&addPostcard(state,card.id)){persist();renderPostcardTask();if(markEncountered(card.ja,card.zh,'明信片'))persist();sayJapanese(card.ja)}return}
 if(el.hasAttribute('data-postcards-clear')&&albumTask){if(clearPostcards(state)){persist();renderPostcardTask()}return}
 if(el.hasAttribute('data-postcards-confirm')&&albumTask){let pending=albumTask,rq=runtimeQuest();if(!rq||rq.quest_id!==pending.questId||!postcardsComplete(state)){toast('请先整理八张明信片。');return}albumTask=null;resolveClue(rq,pending.object,true);return}
 if(el.dataset.taskOption&&taskChoice){let q=active(),spec=q&&choicesByQuest[q.quest_id],option=taskOption(spec,el.dataset.taskOption);if(!q||q.quest_id!==taskChoice.questId||!option)return;if(option.accepted){taskChoice.selected=option.id;taskChoice.feedback=null}else taskChoice.feedback=option.feedback_zh||'再看看线索，然后重试。';renderTaskChoice();if(markEncountered(option.ja,option.zh,'任务选择'))persist();sayJapanese(option.ja);return}
 if(el.hasAttribute('data-task-reset')&&taskChoice){taskChoice.selected=null;taskChoice.feedback=null;renderTaskChoice();return}
 if(el.hasAttribute('data-task-confirm')&&taskChoice){let pending=taskChoice,q=active(),rq=runtimeQuest(),option=q&&taskOption(choicesByQuest[q.quest_id],pending.selected);if(!q||!rq||q.quest_id!==pending.questId||!option?.accepted||!recordTaskChoice(state,q.quest_id,option.id)){closeModal();toast('任务状态已变化，请重新查看。');return}taskChoice=null;if(q.quest_id==='fukuoka-m01'){if(!finishHandoff(state,q.quest_id,option.id)){closeModal();toast('任务状态已变化，请重新查看。');return}markEncountered(option.ja);persist();refreshQuest();showDialogue([{speaker:'发现',ja:option.ja,zh:`已选择${option.zh}作为礼物。`}],()=>{closeModal();toast('礼物已选好，回到人物身边')});return}if(q.quest_id===PAYMENT.questId){if(!beginPayment(state)){closeModal();toast('付款状态已变化，请重新选择。');return}markEncountered(pending.object.ja);persist();refreshQuest();showDialogue([{speaker:'发现',ja:pending.object.ja,zh:'账单是八百日元，前往付款处。'}],()=>{closeModal();toast('跟随指引前往付款处')});return}if(q.quest_id==='nara-m01'){if(!beginNaraRoute(state)){closeModal();toast('路线状态已变化，请重新选择。');return}markEncountered(pending.object.ja);persist();refreshQuest();showDialogue([{speaker:'发现',ja:pending.object.ja,zh:`已选择${option.zh}，前往对应路标。`}],()=>{closeModal();toast('跟随指引，前往路线上的路标')});return}persist();resolveClue(rq,pending.object,true);return}
 if(el.dataset.reply&&dialog){let branch=dialog.kind==='ambient'&&dialog.index===dialog.choiceIndex?branchesByActor[dialog.actorId]:null;if(el.dataset.reply==='correct'||el.dataset.reply==='alternate'&&branch){let choice=el.dataset.reply==='alternate'?'alternate':'default';if(branch){dialog.lines=conversationOutcome(dialog.lines,branch,choice,dialog.choiceIndex);recordConversationChoice(state,dialog.actorId,choice);persist()}dialog.confirmed=true;dialog.hint=false;renderDialogue()}else if(el.dataset.reply==='repeat'){dialog.hint=true;sayJapanese('すみません、もう一度お願いします。');renderDialogue()}return}
 if(el.hasAttribute('data-dialog-next')&&dialog){if(dialog.index<dialog.lines.length-1){dialog.index++;dialog.confirmed=false;dialog.hint=false;renderDialogue()}else{const done=dialog.onDone;dialog=null;done?.()}return}
 if(el.dataset.study){startStudy(el.dataset.study);return}
 if(modal==='study'&&study){
  if(el.dataset.step){showStudy(Number(el.dataset.step));return}
  if(el.hasAttribute('data-study-hide')){study.hide=!study.hide;showStudy(0,false);return}
  if(el.hasAttribute('data-study-back')){
   const {scroll}=study;closeModal();journalPanel('vocab');overlay.querySelector('.body').scrollTop=scroll;return;
  }
 }
 if(el.dataset.vocabFilter){vocabFilter=el.dataset.vocabFilter;refreshWords();return}
 if(el.hasAttribute('data-practice')){startReview(collected(state,vocabFilter,vocabQuery));return}
 if(el.dataset.tab){journalPanel(el.dataset.tab);return}
 if(el.dataset.sentenceRegion){if(openRegions(state).includes(el.dataset.sentenceRegion)){sentenceRegion=el.dataset.sentenceRegion;sentenceIndex=0;sentenceFeedback='';journalPanel('puzzle')}return}
 if(el.hasAttribute('data-sentence-prev')||el.hasAttribute('data-sentence-next')){const delta=el.hasAttribute('data-sentence-prev')?-1:1;sentenceIndex=Math.max(0,Math.min(SENTENCES_BY_REGION[sentenceRegion].length-1,sentenceIndex+delta));sentenceFeedback='';journalPanel('puzzle');return}
 if(el.dataset.sentencePlace!==undefined){if(placeSentence(state,SENTENCES_BY_REGION[sentenceRegion][sentenceIndex].id,Number(el.dataset.sentencePlace),openRegions(state))){sentenceFeedback='';persist();journalPanel('puzzle')}return}
 if(el.hasAttribute('data-sentence-undo')){if(undoSentence(state,SENTENCES_BY_REGION[sentenceRegion][sentenceIndex].id,openRegions(state))){sentenceFeedback='';persist();journalPanel('puzzle')}return}
 if(el.hasAttribute('data-sentence-reset')){if(resetSentence(state,SENTENCES_BY_REGION[sentenceRegion][sentenceIndex].id,openRegions(state))){sentenceFeedback='';persist();journalPanel('puzzle')}return}
 if(el.hasAttribute('data-sentence-check')){const result=finishSentence(state,SENTENCES_BY_REGION[sentenceRegion][sentenceIndex].id,openRegions(state));sentenceFeedback=result==='correct'?'拼好了！可以重听完整句子。':result==='wrong'?'词序还不对，可以撤回或重新排列。':'请先用完所有词块。';if(result==='correct'){persist();sayJapanese(SENTENCES_BY_REGION[sentenceRegion][sentenceIndex].ja)}journalPanel('puzzle');return}
 if(el.dataset.kanaKind){kanaMode=el.dataset.kanaKind==='kata'?'kata':'hira';kanaFeedback='';journalPanel('kana');return}
 if(el.dataset.kanaSelect!==undefined){let i=Number(el.dataset.kanaSelect);if(Number.isInteger(i)&&i>=0&&i<kanaData.items.length){kanaIndex=i;kanaFeedback='';journalPanel('kana');sayJapanese(kanaData.items[i][kanaMode].ja)}return}
 if(el.hasAttribute('data-kana-quiz')){kanaQuiz=!kanaQuiz;kanaFeedback='';journalPanel('kana');return}
 if(el.dataset.kanaAnswer!==undefined&&kanaQuiz){if(Number(el.dataset.kanaAnswer)===kanaIndex){kanaIndex=(kanaIndex+7)%kanaData.items.length;kanaFeedback='';toast('答对了，继续下一个');journalPanel('kana')}else{kanaFeedback='再听一听，也可以返回字表查看。';journalPanel('kana')}return}
 if(el.dataset.filter){dictFilter=el.dataset.filter;journalPanel(el.dataset.filterTab||'words');return}
 if(el.dataset.learn){state.encountered[el.dataset.learn]=true;persist();journalPanel('words',document.querySelector('#search')?.value||'');return}
 if(el.hasAttribute('data-review-start')){startReview();return}
 if(el.hasAttribute('data-review-hint')&&reviewQuestion){reviewQuestion.assisted=true;showReview();return}
 if(el.dataset.answer&&reviewQuestion){let q=reviewQuestion,item=q.item;if(el.dataset.answer===item.id){saveReview(state,item.id,q.assisted?'hint':'correct');persist();reviewSession.shift();reviewIndex++;reviewQuestion=null;toast(q.assisted?'已记录，下次再练':'答对了！');showReview()}else{q.assisted=true;saveReview(state,item.id,'wrong');persist();toast('再看看提示，然后重试');showReview()}return}
 if(el.hasAttribute('data-perf')){showPerformance();return}
 if(el.hasAttribute('data-perf-reset')){perfSamples=[];closeModal();toast('已清空统计，继续游玩即可重新记录');return}
 if(el.hasAttribute('data-export')){state.position=world.getPosition();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.download='日语方块之旅-存档.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('已导出存档');return}
 if(el.hasAttribute('data-import')){document.querySelector('#import-file')?.click();return}
});
document.addEventListener('input',e=>{const target=e.target;if(target.id==='vocab-search'){vocabQuery=target.value;refreshWords();return}if(target.id==='search'){let value=target.value,pos=target.selectionStart;journalPanel('words',value);let input=document.querySelector('#search');input?.focus();input?.setSelectionRange(pos,pos);return}let key=target.dataset.setting;if(!key)return;let value=target.type==='checkbox'?target.checked:target.type==='range'?Number(target.value):target.value;if(key==='difficulty'){if(applyAssistance(state.settings,value)){persist();refreshHud();settingsPanel()}return}state.settings[key]=value;if(key==='quality')state.settings.qualityChosen=true;if(['translation','furigana','guidance'].includes(key)){state.settings.difficulty='custom';const selector=document.querySelector('[data-setting=difficulty]');if(selector)selector.value='custom'}persist();if(key==='music'){if(value)startMusic();else{clearTimeout(musicCacheTimer);bgm?.pause()}}if(key==='musicVolume'&&bgm)bgm.volume=value;if(key==='guidance')refreshHud();if(key==='motion')world.setMotion(value);if(key==='quality'&&world){world.renderer.setPixelRatio(value==='normal'?Math.min(devicePixelRatio||1,1.4):1);world.resize()}});
document.addEventListener('change',async e=>{if(e.target.dataset.avatarField||e.target.hasAttribute('data-avatar-name')){const key=e.target.dataset.avatarField||'nickname';state.avatar=normalizeAvatar({...state.avatar,[key]:e.target.value});world.setPlayerAppearance(state.avatar);persist();refreshHud();avatarPanel();return}if(e.target.id!=='import-file'||!e.target.files?.[0])return;let file=e.target.files[0];if(file.size>2_000_000){toast('存档文件过大');return}let saved=parseSave(await file.text());if(!saved){toast('存档格式无效，原进度未更改');return}if(!confirm('导入将替换当前设备的进度。请先导出备份，确定继续吗？'))return;state=saved;world.setPlayerAppearance(state.avatar);world.setMotion(state.settings.motion);loadCurrentWorld();world.setPosition(state.position);refreshQuest();const ok=restoreState(state);saveFailed=!ok;document.querySelector('#save-status').hidden=ok;closeModal();startMusic();toast(ok?'存档已导入':'已读取导入的进度，但保存失败，请保留原存档文件')});
document.querySelector('#action').addEventListener('click',interact);
function setManualOrientation(direction){app.dataset.orientation=direction;world.setJoystick(0,0);requestAnimationFrame(()=>world.resize())}
document.querySelectorAll('[data-orientation]').forEach(button=>button.addEventListener('click',()=>setManualOrientation(button.dataset.orientation)));
document.querySelector('[data-orientation-swap]').addEventListener('click',()=>setManualOrientation(app.dataset.orientation==='right'?'left':'right'));
const joy=document.querySelector('#joystick'),stick=document.querySelector('#stick');let pointer=null;function updateJoy(e){let r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),manual=matchMedia('(orientation: portrait)').matches?app.dataset.orientation:null,x=(manual==='right'?dy:manual==='left'?-dy:dx)/(r.width*.43),y=(manual==='right'?-dx:manual==='left'?dx:dy)/(r.height*.43),len=Math.hypot(x,y);if(len>1){x/=len;y/=len}world.setJoystick(x,y);stick.style.transform=`translate(calc(-50% + ${x*r.width*.27}px),calc(-50% + ${y*r.height*.27}px))`}
joy.addEventListener('pointerdown',e=>{pointer=e.pointerId;joy.setPointerCapture(pointer);updateJoy(e);e.preventDefault()});joy.addEventListener('pointermove',e=>{if(pointer===e.pointerId)updateJoy(e)});function endJoy(e){if(pointer!==e.pointerId)return;pointer=null;world.setJoystick(0,0);stick.style.transform='translate(-50%,-50%)'}joy.addEventListener('pointerup',endJoy);joy.addEventListener('pointercancel',endJoy);joy.addEventListener('lostpointercapture',e=>{if(pointer!==null)endJoy(e)});
world=new World(document.querySelector('#world'),{isPaused:()=>Boolean(modal),interact,onPet:()=>toast('ワンワン！　汪汪！'),onNear:item=>{near=item;nearEl.textContent=item?`${item.type==='pet'?'摸摸':item.type==='passer'||item.type==='resident'?'交谈':item.type==='stall'?'摊位':item.type==='exit'?'出口':item.type==='sector-sign'?'路牌':(item.type==='npc'||item.type==='expansion-npc')?'交谈':(item.type==='clue'||item.type==='world-object'||item.type==='expansion-object')?'调查':'查看'} · ${item.label}${item.type==='npc'&&!active()&&availableSideQuests(state,quests,item.id).length?' · 可接支线':''}`:'走近人物或物品探索';action.classList.toggle('active',Boolean(item));refreshHud()},onTiming:ms=>{perfSamples.push(ms);if(perfSamples.length>27000)perfSamples.shift()},onFrame:()=>{if(state.started&&!cloud?.start&&modal!=='start'&&Date.now()-frameSave>3000){frameSave=Date.now();persist()}}});
world.setPlayerAppearance(state.avatar);world.setMotion(state.settings.motion);loadCurrentWorld();world.setPosition(state.position);if(!world.sceneTitle&&state.settings.quality==='normal'){world.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.4));world.resize()}refreshQuest();showStart();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state.started&&!cloud?.start)persist();voiceRequest++;if(voiceClip){voiceClip.pause();voiceClip=null}if('speechSynthesis'in window)window.speechSynthesis.cancel();bgm?.pause()}else if(state.started&&state.settings.music){startMusic()}});
window.addEventListener('pagehide',()=>{if(state.started&&!cloud?.start)persist()});if('serviceWorker'in navigator&&import.meta.env.PROD)navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(()=>console.warn('offline service worker unavailable'));
