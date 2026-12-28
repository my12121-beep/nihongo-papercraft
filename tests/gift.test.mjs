import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,parseSave,inspect,recordTaskChoice,finishHandoff} from '../src/state.js';

test('gift selection requires both shops and an explicit valid choice, with save compatibility',()=>{
 for(const gift of ['gift-tea','gift-sweets']) for(const [first,second] of [['tea-shop','sweet-shop'],['sweet-shop','tea-shop']]){
  let s=initialState();s.active='fukuoka-m01';s.phase='explore';
  assert.equal(recordTaskChoice(s,s.active,gift),false);assert.equal(inspect(s,s.active,true,first),'partial');assert.equal(inspect(s,s.active,true,first),'partial');
  s=parseSave(JSON.stringify(s));assert.deepEqual(s.collected,[first]);assert.equal(inspect(s,s.active,true,second),'handoff');
  s=parseSave(JSON.stringify(s));assert.equal(s.phase,'handoff');assert.equal(finishHandoff(s,s.active),false);assert.equal(recordTaskChoice(s,s.active,gift),true);assert.equal(finishHandoff(s,s.active,'invalid'),false);assert.equal(finishHandoff(s,s.active,gift),true);assert.equal(parseSave(JSON.stringify(s)).taskChoices[s.active],gift);
 }
 let invalid=initialState();invalid.active='fukuoka-m01';invalid.phase='handoff';invalid.collected=['tea-shop'];assert.equal(parseSave(JSON.stringify(invalid)).phase,'explore');
 let old=initialState();old.active='fukuoka-m01';old.phase='return';delete old.taskChoices;assert.equal(parseSave(JSON.stringify(old)).phase,'return');
});
