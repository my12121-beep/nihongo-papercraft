import {companion} from '../papercraft-lab/components/shiba.js';
import test from 'node:test';
import assert from 'node:assert/strict';

test('dog follows around a corner, stays on paths and pauses during dialogue',()=>{
 const hero={x:0,z:0};
 const free=(x,z)=>!(x>2&&z<3);
 const dog=companion(free,()=>.5);
 dog.reset(hero);
 const step=()=>{
  const {x,z}=dog;
  dog.step(hero,.033,true);
  assert.ok(free(dog.x,dog.z));
  assert.ok(Math.hypot(x-dog.x,z-dog.z)<.20);
 };
 for(let i=0;i<40;i++){hero.z+=.1;step()}
 for(let i=0;i<80;i++){hero.x+=.1;step()}
 const gap=Math.hypot(dog.x-hero.x,dog.z-hero.z);
 assert.ok(gap>1.2&&gap<1.75);
 const snapshot=JSON.stringify(dog);dog.step(hero,0,true);
 assert.equal(JSON.stringify(dog),snapshot);
});
test('dog explores, sniffs, returns, responds once per greeting and resets on travel',()=>{
 const dog=companion(()=>true,()=>.5), hero={x:0,z:0};
 dog.reset(hero);
 const modes=new Set();
 for(let i=0;i<390;i++){
  dog.step(hero,.033,true);modes.add(dog.mode);
 }
 for(const mode of ['explore','sniff','return'])assert.ok(modes.has(mode));
 assert.equal(dog.mode,'stay');
 assert.equal(dog.greet(hero),true);assert.equal(dog.greet(hero),false);
 dog.reset({x:24,z:30});
 assert.ok(Math.hypot(dog.x-24,dog.z-30)<1.9);
 assert.equal(dog.bark,0);
});
