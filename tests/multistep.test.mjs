import test from 'node:test';
import assert from 'node:assert/strict';
import {REGIONS,COLLECTIONS,initialState,parseSave,inspect,recordTaskChoice,beginNaraRoute,finishNaraRoute,addPostcard,clearPostcards,postcardsComplete} from '../src/state.js';

test('both Nara routes require their own waypoint and survive a reload',()=>{
 for(const route of ['short','scenic']){
  let s=initialState();s.region='nara';s.active='nara-m01';s.phase='explore';assert.equal(beginNaraRoute(s),false);assert.equal(recordTaskChoice(s,'nara-m01',route),true);assert.equal(beginNaraRoute(s),true);
  s=parseSave(JSON.stringify(s));assert.equal(s.phase,'route');assert.equal(finishNaraRoute(s,route==='short'?'scenic':'short'),false);assert.equal(s.phase,'route');assert.equal(finishNaraRoute(s,route),true);assert.equal(s.phase,'return');
 }
 const bad=initialState();bad.active='nara-m01';bad.phase='route';bad.taskChoices['nara-m01']='constructor';assert.equal(parseSave(JSON.stringify(bad)).phase,'explore');
});

test('Hiroshima messages and Fukuoka mailing require every distinct item',()=>{
 for(const id of ['hiroshima-m03','fukuoka-m03']){
  let s=initialState();s.active=id;s.phase='explore';const parts=COLLECTIONS[id];assert.equal(inspect(s,id,false),'hint');
  assert.equal(inspect(s,id,true,parts[0].id),'partial');assert.equal(inspect(s,id,true,parts[0].id),'partial');s=parseSave(JSON.stringify(s));assert.deepEqual(s.collected,[parts[0].id]);
  for(let i=1;i<parts.length;i++)assert.equal(inspect(s,id,true,parts[i].id),i===parts.length-1?'found':'partial');
  assert.equal(s.phase,'return');
 }
});

test('postcards allow all valid regions without travel prerequisites and preserve ordering',()=>{
 let s=initialState();s.active='okinawa-m03';s.phase='explore';assert.equal(addPostcard(s,'invalid'),false);assert.equal(addPostcard(s,'tokyo'),true);assert.equal(addPostcard(s,'tokyo'),true);assert.deepEqual(s.postcards,['tokyo']);assert.equal(postcardsComplete(s),false);
 for(const region of REGIONS.slice(1,4))assert.equal(addPostcard(s,region),true);s=parseSave(JSON.stringify(s));assert.deepEqual(s.postcards,REGIONS.slice(0,4));
 for(const region of REGIONS.slice(4))assert.equal(addPostcard(s,region),true);assert.equal(postcardsComplete(s),true);assert.equal(clearPostcards(s),true);assert.equal(postcardsComplete(s),false);
 const old=initialState();delete old.postcards;assert.deepEqual(parseSave(JSON.stringify(old)).postcards,[]);
 const imported=initialState();imported.postcards=['tokyo','okinawa','tokyo','invalid'];assert.deepEqual(parseSave(JSON.stringify(imported)).postcards,['tokyo','okinawa']);
});
