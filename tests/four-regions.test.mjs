import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,parseSave,COLLECTIONS,inspect,finishHandoff,beginPayment,finishPayment,beginShelter,finishShelter} from '../src/state.js';

test('Tokyo and Kyoto require a handoff after all required items',()=>{
 for(const id of ['tokyo-m03','kyoto-m02']){
  let s=initialState();s.active=id;s.phase='explore';let parts=COLLECTIONS[id];assert.equal(finishHandoff(s,id),false);
  assert.equal(inspect(s,id,true,parts[0].id),'partial');assert.equal(inspect(s,id,true,parts[1].id),'handoff');
  s=parseSave(JSON.stringify(s));assert.equal(s.phase,'handoff');assert.equal(finishHandoff(s,'hiroshima-m03'),false);assert.equal(finishHandoff(s,id),true);assert.equal(s.phase,'return');
 }
 let invalid=initialState();invalid.active='tokyo-m03';invalid.phase='handoff';invalid.collected=['water'];assert.equal(parseSave(JSON.stringify(invalid)).phase,'explore');
});

test('Osaka payment requires confirmed amount and correct game-only change',()=>{
 let s=initialState();s.active='osaka-m03';s.phase='explore';assert.equal(beginPayment(s),false);s.taskChoices['osaka-m03']='eight-hundred';assert.equal(beginPayment(s),true);
 s=parseSave(JSON.stringify(s));assert.equal(s.phase,'payment');assert.equal(finishPayment(s,'five-hundred'),false);assert.equal(s.phase,'payment');assert.equal(finishPayment(s,'two-hundred'),true);assert.equal(s.payments['osaka-m03'],true);assert.equal(parseSave(JSON.stringify(s)).payments['osaka-m03'],true);
 let bad=initialState();bad.active='osaka-m03';bad.phase='payment';assert.equal(parseSave(JSON.stringify(bad)).phase,'explore');
});

test('Sapporo weather plan keeps the shelter step across reloads',()=>{
 let s=initialState();s.active='sapporo-m03';s.phase='explore';assert.equal(beginShelter(s),true);s=parseSave(JSON.stringify(s));assert.equal(s.phase,'shelter');assert.equal(finishShelter(s),true);assert.equal(s.phase,'return');
 let old=initialState();delete old.payments;assert.deepEqual(parseSave(JSON.stringify(old)).payments,{});
 let bad=initialState();bad.active='nara-m01';bad.phase='shelter';assert.equal(parseSave(JSON.stringify(bad)).phase,'explore');
});

test('older saves already at return remain at return',()=>{
 for(const id of ['tokyo-m03','kyoto-m02','osaka-m03','sapporo-m03']){
  let old=initialState();old.active=id;old.phase='return';delete old.payments;
  const restored=parseSave(JSON.stringify(old));assert.equal(restored.phase,'return');assert.deepEqual(restored.payments,{});
 }
});
