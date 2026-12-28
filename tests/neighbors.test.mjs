import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {neighborhoods} from '../src/neighbors.js';
import {EXPANDED_MAPS} from '../src/expanded-maps.js';
import {voiceForLine} from '../src/voice-routing.js';
import {words} from '../src/travel-words.js';
import {createReadingAnnotator} from '../src/furigana.js';
import forms from '../src/lexeme-forms.json' with {type:'json'};
import {lookFor} from '../papercraft-lab/components/residents.js';

test('every district adds 21 stationary residents and six walkers, with separate names and lines',()=>{
 assert.deepEqual(Object.keys(neighborhoods).sort(),Object.keys(EXPANDED_MAPS).sort());
 const people=Object.values(neighborhoods).flat();
 for(const get of [n=>JSON.stringify(lookFor(n)),n=>n.id,n=>n.name,n=>n.lines[0].ja])assert.equal(new Set(people.map(get)).size,432);
 for(const crowd of Object.values(neighborhoods)){
  assert.equal(crowd.filter(p=>p.moving).length,6);
  assert.equal(crowd.filter(p=>!p.moving).length,21);
  assert.equal(new Set(crowd.map(p=>JSON.stringify(lookFor(p)))).size,crowd.length);
  for(let i=0;i<4;i++)assert.ok(crowd.some(n=>n.area===i&&n.moving));
 }
});
test('each resident speaks a bilingual exchange with readings and a voice category',()=>{
 const r=createReadingAnnotator(words,forms.items);
 for(const [key,crowd] of Object.entries(neighborhoods)){
  const region=key.split(':')[0];
  for(const n of crowd){
   assert.deepEqual(n.lines.map(l=>l.speaker),[n.name,'旅人']);
   for(const line of n.lines){
    assert.ok(line.ja&&line.zh,n.id);
    assert.ok(r.annotate(line.ja).every(p=>p.reading||!/\p{Script=Han}/u.test(p.text)),line.ja);
    const voice=voiceForLine(line,region,null,{});
    assert.match(voice,/^(adult|child)-(male|female)$/);
   }
  }
 }
});
