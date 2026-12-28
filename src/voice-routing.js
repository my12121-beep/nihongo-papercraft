import {neighborhoods} from './neighbors.js';
import {actorAppearance} from './appearances.js';

export const DEFAULT_VOICE='adult-female';
const NON_ACTOR=new Set(['旅人','提示','发现','旅行地图']);

// Named dialogue speakers take precedence over the current quest's generic NPC.
export function voiceForLine(line,region,actorId,worlds){
 if(!line||NON_ACTOR.has(line.speaker))return DEFAULT_VOICE;
 if(['adult-female','adult-male','child-male','child-female'].includes(line.voice))return line.voice;
 const actors=worlds[region]?.actors||[];
 const named=actors.find(a=>a.display_name_ja===line.speaker);
 const actor=named||actors.find(a=>a.id===actorId);
 if(!actor)return DEFAULT_VOICE;
 return actorAppearance(region,actors.indexOf(actor)).agePresentation;
}

// Kept in one place for both playback and generation coverage.
export function questLines(q,which,step,{challengeById,stageById,allLines}){
 if(q.kind==='challenge'){
  const stage=challengeById[q.quest_id].steps[step];
  return which==='intro'?stage.lines.slice(0,2):stage.lines.slice(2);
 }
 const spec=stageById[q.quest_id],stage=spec?.stages[which==='intro'?0:2];
 let lines=(stage?.dialogue_line_ids||[]).map(x=>allLines[x]).filter(Boolean);
 if(!lines.length)lines=(stage?.fallback_dialogue_line_ids||[]).map(x=>allLines[x]).filter(Boolean);
 if(which==='intro')lines=[...lines,{speaker:'提示',ja:q.hint.ja,zh:q.hint.zh}];
 return lines;
}

export function characterVoiceRequirements({quests,worlds,challengeById,stageById,allLines,ambientByActor={},conversationBranches=[],taskChoiceDefinitions=[],postByActor={},featureMaps=[],expansionMaps={}}){
 const deps={challengeById,stageById,allLines},entries=new Map();
 function include(line,region,actorId,origin){
  const voice=voiceForLine(line,region,actorId,worlds),text=line.ja;
  if(!text||voice===DEFAULT_VOICE)return;
  const key=voice+'\0'+text;
  if(!entries.has(key))entries.set(key,{voice,ja:text,origins:[]});
  const entry=entries.get(key);if(!entry.origins.includes(origin))entry.origins.push(origin);
 }
 for(const q of quests){
  const count=q.kind==='challenge'?challengeById[q.quest_id].steps.length:1;
  for(let step=0;step<count;step++)for(const phase of ['intro','resolve'])
   for(const line of questLines(q,phase,step,deps))include(line,q.region,q.npc_id,`${q.quest_id}:${step+1}:${phase}`);
 }
 for(const [region,world] of Object.entries(worlds))for(const actor of world.actors){
  for(const ja of ['こんにちは。','ゆっくり見ていってください。'])include({speaker:actor.display_name_ja,ja},region,actor.id,`${actor.id}:legacy-idle`);
  for(const line of ambientByActor[actor.id]||[])include(line,region,actor.id,`${actor.id}:ambient`);
  if(postByActor[actor.id])include(postByActor[actor.id],region,actor.id,`${actor.id}:after-quest`);
 }
 for(const map of featureMaps)for(const actor of map.actors)for(const line of actor.lines)include(line,map.region,actor.id,`${actor.id}:ambient`);
 for(const [key,sectors] of Object.entries(expansionMaps))for(const sector of sectors){const region=key.split(':')[0],origin=`${region}-expansion:${key}:${sector.id}`;for(const row of [...sector.intro,...sector.returned,[sector.actor.name,...sector.hint],[sector.actor.name,'また遊びに来てくださいね。']])if(row[0]===sector.actor.name)include({speaker:row[0],ja:row[1],voice:sector.actor.voice},region,null,origin)}
 for(const branch of conversationBranches){const region=branch.actor_id.split('-')[0],actor=worlds[region]?.actors.find(a=>a.id===branch.actor_id);if(actor)include({...branch.followup,speaker:actor.display_name_ja},region,actor.id,`${actor.id}:alternate`)}
 for(const definition of taskChoiceDefinitions){const q=quests.find(x=>x.quest_id===definition.quest_id);if(q)for(const option of definition.options)if(option.follow_ja)include({speaker:'向导',ja:option.follow_ja},q.region,q.npc_id,`${q.quest_id}:${option.id}`)}
 for(const [key,people] of Object.entries(neighborhoods))for(const p of people)include(p.lines[0],key.split(':')[0],null,key.split(':')[0]+'-neighbors:'+p.id);
 return [...entries.values()];
}
