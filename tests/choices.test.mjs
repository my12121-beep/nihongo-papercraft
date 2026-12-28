import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {initialState,parseSave,recordTaskChoice,recordConversationChoice} from '../src/state.js';
import {taskOption,conversationOutcome} from '../src/choice-logic.js';

const read=n=>JSON.parse(fs.readFileSync(new URL(`../src/${n}.json`,import.meta.url)));
const choices=read('task_choices').choices,branches=read('conversation_choices').branches,quests=read('quests').quests,world=read('world').regions,ambient=read('ambient').dialogues;

test('each region has a contextual task decision and a voiced dialogue branch',()=>{
 assert.equal(choices.length,14);assert.equal(branches.length,32);
 for(const region of world){
  const decision=choices.find(x=>x.quest_id.startsWith(region.id+'-')),branch=branches.find(x=>x.actor_id.startsWith(region.id+'-'));
  assert.ok(decision&&quests.some(q=>q.quest_id===decision.quest_id),region.id);assert.equal(decision.options.length,2);
  assert.ok(decision.options.some(o=>o.accepted));assert.equal(new Set(decision.options.map(o=>o.id)).size,2);
  for(const option of decision.options){assert.ok(option.ja&&option.zh);if(!option.accepted)assert.ok(option.feedback_zh)}
  assert.ok(branch&&region.actors.some(a=>a.id===branch.actor_id),region.id);assert.ok(branch.alternate.ja&&branch.alternate.zh&&branch.followup.ja&&branch.followup.zh);
  const source=ambient.find(x=>x.actor_id===branch.actor_id).lines,copy=structuredClone(source),changed=conversationOutcome(source,branch,'alternate');
  assert.deepEqual(source,copy);assert.equal(changed[1].ja,branch.alternate.ja);assert.equal(changed[2].ja,branch.followup.ja);assert.equal(changed[2].speaker,source[0].speaker);
  assert.deepEqual(conversationOutcome(source,branch,'default'),source);
 }
 assert.equal(new Set(branches.map(x=>x.actor_id)).size,32);for(const branch of branches){assert.ok(branch.alternate.ja&&branch.alternate.zh&&branch.followup.ja&&branch.followup.zh)}
 for(const decision of choices){assert.ok(quests.some(q=>q.quest_id===decision.quest_id));assert.equal(decision.options.length,2);assert.ok(decision.options.some(o=>o.accepted));for(const option of decision.options){assert.ok(option.ja&&option.zh);if(!option.accepted)assert.ok(option.feedback_zh)}}
 const nara=choices.find(x=>x.quest_id==='nara-m01');assert.equal(nara.options.filter(o=>o.accepted).length,2);assert.notEqual(nara.options[0].follow_ja,nara.options[1].follow_ja);
 assert.equal(taskOption(nara,'no-such-option'),null);
});

test('choice memories preserve old saves and reject invalid or out-of-phase records',()=>{
 const old=initialState();delete old.taskChoices;delete old.conversationChoices;const s=parseSave(JSON.stringify(old));
 assert.deepEqual(s.taskChoices,{});assert.deepEqual(s.conversationChoices,{});
 s.active='nara-m01';s.phase='intro';assert.equal(recordTaskChoice(s,'nara-m01','scenic'),false);
 s.phase='explore';assert.equal(recordTaskChoice(s,'other','scenic'),false);assert.equal(recordTaskChoice(s,'nara-m01','scenic'),true);
 assert.equal(recordConversationChoice(s,'nara-a01','alternate'),true);assert.equal(recordConversationChoice(s,'<bad>','alternate'),false);
 let saved=parseSave(JSON.stringify(s));assert.equal(saved.taskChoices['nara-m01'],'scenic');assert.equal(saved.conversationChoices['nara-a01'],'alternate');
 saved.taskChoices['<bad>']='scenic';saved.conversationChoices['tokyo-a01']='unknown';saved=parseSave(JSON.stringify(saved));assert.equal(saved.taskChoices['<bad>'],undefined);assert.equal(saved.conversationChoices['tokyo-a01'],undefined);
});
