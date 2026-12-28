import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=(path)=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));

test('every object has a contextual sentence with translation',()=>{
 const worlds=read('../src/world.json').regions;
 const groups=read('../src/objects.json').regions;
 let total=0;
 for(const region of worlds){
  const objects=groups.find(group=>group.id===region.id).objects;
  for(const zone of region.zones){
   const contextual=objects.filter(object=>object.zone_id===zone.id&&object.context_line);
   assert.ok(contextual.length,zone.id);
   for(const object of contextual){
    const line=object.context_line;
    assert.ok(line.ja&&line.zh,object.id);
    if(object.context_extra){const extra=object.context_extra;assert.ok(extra.ja&&extra.zh,object.id);}
    total++;
   }
  }
 }
 assert.equal(total,69);
});
