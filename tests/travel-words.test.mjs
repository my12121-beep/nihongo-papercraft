import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,parseSave,saveReview} from '../src/state.js';
import {EXPANDED_MAPS} from '../src/expanded-maps.js';
import {words,recordWords,collected} from '../src/travel-words.js';
import objects from '../src/runtime/objects.json' with {type:'json'};
import {relatedWords} from '../src/dialogue-words.js';
test('all district investigations and world labels have keywords',()=>{
 for(const s of Object.values(EXPANDED_MAPS).flat())assert.ok(relatedWords(s.item.ja,null,words).length,s.name);
 for(const r of objects.regions)for(const o of r.objects)assert.ok(relatedWords(o.jp_label,null,words).some(w=>w.surface===o.jp_label),o.jp_label);
 assert.equal(new Set(words.map(w=>w.id)).size,words.length);
});
test('fan counter keeps one example per word, supports old saves, filters and scheduled practice',()=>{
 const state=initialState(),line='扇子に紅葉が描いてあります。';
 state.region='kyoto';
 const record=()=>recordWords(state,line,'扇子上画着红叶。','祇园扇子店');
 assert.ok(record());assert.equal(record(),false);
 assert.deepEqual(collected(state).map(w=>w.surface),['扇子','紅葉','描く']);
 const [word]=collected(state,'here','もみじ');
 assert.equal(word.surface,'紅葉');assert.equal(collected(state,'all','扇子').length,1);
 saveReview(state,word.id,'correct');assert.equal(collected(state,'due').length,2);
 const restored=parseSave(JSON.stringify(state));
 assert.equal(restored.contexts[word.id].ja,line);
 restored.region='tokyo';assert.equal(collected(restored,'here').length,0);
 delete restored.contexts;assert.equal(collected(parseSave(restored)).length,3);
});
test('weather and transit inflections have distinct readings',()=>{
 for(const [line,verb] of [['今日は雪が降ります。','降る'],['駅で降ります。','降りる']]){
  assert.equal(relatedWords(line,null,words,Infinity).find(w=>w.surface.startsWith('降')).surface,verb);
 }
});
import fs from 'node:fs';
