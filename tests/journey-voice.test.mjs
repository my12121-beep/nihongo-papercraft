import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url))),routes=read('../src/journey-transitions.json').transitions;
test('each travel transition has a Japanese line and translation',()=>{
 assert.equal(routes.length,7);
 for(const trip of routes)assert.ok(trip.ja&&trip.zh,trip.from);
});
