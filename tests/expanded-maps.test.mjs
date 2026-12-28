import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {expandedSectors,expansionAt,expansionBounds,nextExpansionState} from '../src/expanded-maps.js';
import {initialState,parseSave,REGIONS} from '../src/state.js';

test('all 16 maps have three distinct adjoining neighbourhoods with dialogue and an investigation',()=>{
 const names=new Set(),profiles=new Set();let total=0;
 for(const region of REGIONS)for(const mapId of ['base','feature']){
  const sectors=expandedSectors(region,mapId);assert.deepEqual(sectors.map(x=>x.center),[[31,0],[0,31],[31,31]]);assert.deepEqual(expansionBounds(region,mapId),{min:-13.5,max:44.5});
  for(const area of sectors){total++;assert.equal(expansionAt(region,mapId,...area.center).id,area.id);assert.equal(area.intro.length,3);assert.equal(area.returned.length,3);assert.ok(area.item.ja&&area.item.zh&&area.actor.voice);assert.ok(!names.has(area.name),area.name);names.add(area.name);const profile=[area.actor.cloth,area.actor.hair,area.actor.voice].join(':');assert.ok(!profiles.has(profile),`duplicate profile ${area.name}`);profiles.add(profile)}
  assert.equal(expansionAt(region,mapId,0,0),null);
 }
 assert.equal(total,48);
});
test('story progression cannot skip steps and old and new saves preserve progress',()=>{
 assert.equal(nextExpansionState(null,'inspect'),null);
 assert.equal(nextExpansionState(null,'talk'),'accepted');
 assert.equal(nextExpansionState('accepted','talk'),'accepted');
 assert.equal(nextExpansionState('accepted','inspect'),'investigated');
 assert.equal(nextExpansionState('investigated','talk'),'completed');
 const old=initialState();delete old.expansionStories;assert.deepEqual(parseSave(old).expansionStories,{});
 const s=initialState();s.position={x:31,z:31};s.active='tokyo-m01';s.phase='explore';s.expansionStories={'tokyo:base:east':'investigated','bad:id':'completed','tokyo:base:market':'invalid'};
 const roundtrip=parseSave(JSON.stringify(s));assert.deepEqual(roundtrip.position,{x:31,z:31});assert.deepEqual(roundtrip.expansionStories,{'tokyo:base:east':'investigated'});assert.equal(roundtrip.active,'tokyo-m01');assert.equal(roundtrip.phase,'explore');
});
