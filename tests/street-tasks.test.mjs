import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {EXPANDED_MAPS} from '../src/expanded-maps.js';
import {stalls,examine,errand,streetSave} from '../src/street-tasks.js';
import {initialState,parseSave} from '../src/state.js';
import {createReadingAnnotator} from '../src/furigana.js';

test('street actions respect map, acceptance and one stamp per shop',()=>{
 const state=initialState();
 for(const [key,sectors] of Object.entries(EXPANDED_MAPS)){
  [state.region,state.mapId]=key.split(':');
  const {sector}=errand(state.region,state.mapId);
  examine(state,sector);
  assert.equal(state.street.requests[key],undefined);
  state.street.requests[key]='accepted';
  examine(state,sectors.find(s=>s!==sector));
  assert.equal(state.street.requests[key],'accepted');
  examine(state,sector);
  assert.equal(state.street.requests[key],'found');
  state.street.requests[key]='completed';
  for(const s of sectors){
   const id=key+':'+s.id;
   state.expansionStories[id]='accepted';
   examine(state,s,true);
   assert.equal(state.expansionStories[id],'investigated');
   assert.deepEqual(examine(state,s,true),[]);
  }
 }
 assert.equal(Object.keys(state.street.requests).length,16);
 assert.equal(Object.keys(state.street.stamps).length,20);
 assert.deepEqual(parseSave(JSON.stringify(state)).street,state.street);
 assert.deepEqual(streetSave({requests:{invalid:'found'},stamps:{invalid:true}}),streetSave());
});
test('shop and walker lines have readings',()=>{
 const json=file=>JSON.parse(fs.readFileSync(file));
 const r=createReadingAnnotator(json('src/runtime/lexicon.json').items,json('src/lexeme-forms.json').items);
 const lines=new Set(['こんにちは。','分かりましたか。','ありがとうございます。','また会いましょう。']);
 for(const [key,sectors] of Object.entries(EXPANDED_MAPS)){
  const {sector}=errand(...key.split(':'));
  for(const s of sectors)if(stalls[s.name]||s===sector)lines.add(s.item.ja);
  for(const row of sector.intro.slice(0,2))lines.add(row[1]);
 }
 for(const line of lines){
  assert.doesNotMatch(r.render(line,true).replace(/<span[^>]*>.*?<\/span>/g,''),/\p{Script=Han}/u,line);
 }
});
