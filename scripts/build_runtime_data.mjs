// Keep reviewed authoring files intact; package only fields actually used by the game.
import fs from 'node:fs';
const root=new URL('../src/',import.meta.url),out=new URL('../src/runtime/',import.meta.url);fs.mkdirSync(out,{recursive:true});
const read=n=>JSON.parse(fs.readFileSync(new URL(n+'.json',root))),write=(n,v)=>fs.writeFileSync(new URL(n+'.json',out),JSON.stringify(v)+'\n');
const pick=(x,keys)=>Object.fromEntries(keys.filter(k=>x[k]!==undefined).map(k=>[k,x[k]])),line=x=>pick(x,['id','speaker','ja','zh']);
for(const name of ['main','side']){const d=read(name);write(name,{regions:d.regions.map(r=>({id:r.id,quests:r.quests.map(q=>({lines:q.lines.map(line)}))}))})}
write('story',{chapters:read('story').chapters.map(c=>({dialogue:c.dialogue.map(line)}))});
write('extended',{quests:read('extended').quests.map(q=>({lines:q.lines.map(line)}))});
for(const name of ['stages','side_stages'])write(name,{quests:read(name).quests.map(q=>({quest_id:q.quest_id,stages:q.stages.map(s=>pick(s,['dialogue_line_ids','fallback_dialogue_line_ids']))}))});
write('quests',{quests:read('quests').quests.map(q=>{const x=pick(q,['quest_id','region','kind','title_zh','objective_zh','requires_completed','zone_id','npc_id','feedback_zh']);for(const k of ['target','other_observation','hint'])x[k]=pick(q[k],['ja','zh']);return x})});
write('lexicon',{items:read('lexicon').items.map(x=>pick(x,['id','region','surface','reading','meaning_zh']))});
write('grammar',{patterns:read('grammar').patterns.map(x=>pick(x,['id','region','pattern','example_ja','example_zh','explanation_zh']))});
write('world',{regions:read('world').regions.map(r=>({id:r.id,name_zh:r.name_zh,zones:r.zones.map(z=>pick(z,['id','name_zh'])),actors:r.actors.map(a=>pick(a,['id','display_name_ja','role_zh']))}))});
write('objects',{regions:read('objects').regions.map(r=>({id:r.id,objects:r.objects.map(o=>pick(o,['id','object_zh','jp_label','kana','meaning_zh','zone_id','context_line','context_extra']))}))});
write('challenges',{challenges:read('challenges').challenges.map(c=>({quest_id:c.quest_id,steps:c.steps.map(s=>({action_zh:s.action_zh,target_zh:s.target_zh,lines:s.lines.map(line)}))}))});
console.log('Generated compact runtime data from authored sources.');
