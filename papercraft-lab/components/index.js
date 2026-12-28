// Static pieces append to three shared batches. Animated props keep per-instance state.
import {Sheets,rng,pivot} from '../paper.js';
import {windSway} from '../vendor/paper-motion.js';
import {bench,stoneLamp,kettle,teaTin,paperBag,parasol,fence} from './props.js';
import {tree,planter,daisy,greenery,leafColors} from './garden.js';
import {backdrop,shop,display,roof} from './buildings.js';
import {archBridge,crossing} from './bridge.js';
import {deer,koi} from './animals.js';
import {petalsAt,steamAt} from './effects.js';
export {person} from '../people.js';
export {archBridge} from './bridge.js';
export {stoneLane,canal} from './ground.js';

export function createKit(scene,m,seed=7032){
 const b=new Sheets(),e=new Sheets(),sh=new Sheets(),r=rng(seed);
 const life={lamps:[],signs:[],fish:[]},effects=[];
 let sealed=false;
 const builders={
  shop:o=>shop(b,e,sh,scene,m,r,life,o),
  house:({x,z,color='#84352a'})=>backdrop(b,e,x,z,color,r),
  roof:({x,y=0,z,width=5,depth=2})=>roof(b,e,x,y,z,width,depth,r),
  stall:o=>{
   const sign=display(b,e,sh,scene,m,o);
   life.signs.push(sign);
   return sign;
  },
  bridge:o=>{
   const bridge=archBridge(o);
   crossing(b,e,sh,bridge);
   return bridge;
  },
  bench:({x,z,size})=>bench(b,sh,x,z,size),
  parasol:({x,z})=>parasol(b,e,sh,x,z),
  fence:({x,z,count=8,alongX=false})=>fence(b,x,z,count,alongX),
  stoneLamp:({x,z})=>stoneLamp(b,x,z),
  teaTin:({x,y=0,z,size=1,color='#668432',crest=true})=>teaTin(b,x,y,z,size,color,crest),
  kettle:({x,y=0,z,size})=>kettle(b,x,y,z,size),
  teaBag:({x,y=0,z,size=1})=>paperBag(b,x,y,z,size),
  tree:({x,z,size=1,cherry=false})=>tree(b,e,sh,x,z,size,r,cherry),
  planter:({x,z,size=1,color})=>planter(b,e,sh,x,z,size,r,color),
  flower:({x,z,y=.3,size=.3,color='#ef8b9d'})=>daisy(b,x,y,z,size,color),
  leaves:({x,z,y=0,size=1,colors=leafColors})=>greenery(b,x,y,z,size,r,colors),
  deer:o=>deer({b,sh},o),
  koi:o=>{
   const fish=koi(scene,m,o);
   life.fish.push(fish.root);effects.push(fish.animate);
   return fish;
  },
  petals:({x,z})=>{effects.push(petalsAt(scene,m,r,x,z))},
  steam:({x,y=1,z})=>{effects.push(steamAt(scene,m,x,y,z))}
 };
 function add(o){
  if(sealed)throw new Error('Batch already finalized');
  if(!o||!Object.hasOwn(builders,o.type))throw new Error('Unknown paper component: '+o?.type);
  if(![o.x,o.z,o.y??0,o.size??1].every(Number.isFinite)||(o.size??1)<=0)
   throw new RangeError('Invalid position or size: '+o.type);
  if(o.type==='roof'&&(![o.width??5,o.depth??2].every(Number.isFinite)||(o.width??5)<=0||(o.depth??2)<=0))
   throw new RangeError('Invalid roof');
  if(o.type==='fence'&&(!Number.isInteger(o.count??8)||(o.count??8)<1))throw new RangeError('Invalid fence');
  return builders[o.type](o);
 }
 function finish(){
  if(sealed)throw new Error('Batch already finalized');
  sealed=true;
  const shell=b.idx.length?b.tiles(scene,m.card):pivot(scene);
  const details=e.idx.length?e.tiles(scene,m.card,false):pivot(scene);
  if(sh.idx.length)sh.mesh(scene,m.shade,false,false);
  function animate(t,dt,fine=true){
   for(const {label,spring} of life.signs)label.rotation.x=-.24-1.265*(1-spring.step(dt));
   life.lamps.forEach((a,i)=>a.rotation.z=windSway(t,a.position.x,a.position.z,{amp:7,hz:.29,phase:i*1.31}));
   for(const effect of effects)effect(t,fine);
   details.visible=fine;
  }
  return {shell,details,life,animate};
 }
 return {add,finish,b,e,sh,r,types:Object.keys(builders)};
}
