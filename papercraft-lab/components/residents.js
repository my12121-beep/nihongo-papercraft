import {person} from '../people.js';
import {neighborhoods} from '../../src/neighbors.js';

// Coordinates relative to each neighborhood. Keep the central crossing, the
// errand walker's patrol and the east-west investigation line clear.
const square=[
 [-5.9,-4.6],[1.3,-7.6],[6.2,-4.6],[-4.8,3.4],[1.4,7.9],[4.8,3.4],
 [-1.1,-8,0,5.7],[-1.1,2.5,0,5.7],[2.5,0.49,5.7,0]
];
const block=[
 [-3.35,-3.7],[3.3,-4.95],[-3,2.36],[3.25,2],[1.8,6.8],
 [5.5,-1.45,4.4,0]
];
const colors=['#598b84','#cf6143','#566da2','#858d45','#b64c6b','#ac6f42','#6577ab','#b5638b','#338077','#d99036','#487fa0','#865695','#628449','#ae594d','#505987','#5399aa','#cd8448'];
const hair=[['#291c26','#43353a','#231925'],['#6a3928','#94573c','#422827'],['#392332','#54394a','#261628'],['#58505a','#8b8281','#382f33']];
export function lookFor({voice,style:i,moving}){
 const girl=voice.endsWith('female'),young=voice.startsWith('child');
 return {stationary:!moving,coat:colors[i%17],trim:colors[(i+1+Math.floor(i/17)%16)%17],linen:i<272?'#ffedc9':'#d4ede2',hatColor:colors[(i*3+1)%17],pack:colors[(i+4)%17],
  hair:hair[i%(young?3:4)],hairstyle:girl?['bob','long','bun'][i%3]:'short',bun:girl&&i%3===2,
  outfit:!moving&&!young&&i%3===0?'apron':'backpack',hat:girl?['flower',null,'cap',null][i%4]:[null,'cap','wrap',null][i%4],smile:young||i%2===1};
}
export function residentPaths(region,feature,areas,colliders,targets){
 const paths=[];
 for(const data of neighborhoods[region+':'+(feature?'feature':'base')]){
  const {cx,cz}=areas[data.area];
  const [x,z,dx=0,dz=0]=(data.area?block:square)[data.slot];
  const length=Math.hypot(dx,dz);
  function clear(a,b){
   for(let i=0;i<=Math.ceil(length*4);i++){
    const t=length?i/Math.ceil(length*4):0,u=a+dx*t,v=b+dz*t;
    if(!data.area&&Math.abs(u)>3.1&&Math.abs(Math.abs(v)-2)<1.3)return false;
    if(colliders.some(c=>Math.abs(u-c.x)<c.hw+.53&&Math.abs(v-c.z)<c.hd+.53))return false;
    if(targets.some(o=>Math.hypot(o.x-u,o.z-v)<1.45))return false;
    if(paths.some(p=>Math.hypot(u-Math.max(p.x,Math.min(p.x+p.dx,u)),v-Math.max(p.z,Math.min(p.z+p.dz,v)))<1.52))return false;
   }
   return true;
  }
  let point;
  for(let r=0;r<=4&&!point;r+=.5)for(let j=0;j<12;j++){
   const a=cx+x+r*Math.cos(j*Math.PI/6),b=cz+z+r*Math.sin(j*Math.PI/6);
   if(clear(a,b)){point={x:a,z:b};break}
  }
  if(!point){console.warn('No clear path for '+data.id);continue}
  paths.push({...point,dx,dz,length,data});
 }
 return paths;
}
export function addResidents(world){
 const paths=residentPaths(world.region,world.info.feature,world.areas,world.colliders,world.interactables);
 const faces=[];
 const residents=paths.map(path=>{
  const data=path.data,look=lookFor(data),face=Number(look.smile);
  const actor=person(world.root,world.paper,{...look,face:faces[face]});
  faces[face]=actor.face;
  actor.root.scale.setScalar(data.voice.startsWith('child')?.72:.89);
  actor.pose(0,false,0);
  return {type:'resident',id:data.id,label:data.name,group:actor.root,actor,path,content:data,x:path.x,z:path.z,
   time:data.style*.73,waiting:false};
 });
 world.interactables.push(...residents);
 return (dt,player)=>{
  for(const o of residents){
   const {x,z,dx,dz,length}=o.path;
   const period=length+1,time=o.time%(2*period),d=time%period,back=time>=period;
   const travel=length?(back?length-Math.min(d,length):Math.min(d,length)):0;
   o.x=x+(dx?travel:0);o.z=z+(dz?travel:0);
   const a=player.x-o.x,b=player.z-o.z;
   const dist=Math.hypot(a,b);
   o.waiting=dist<(o.waiting?2.6:2.25);
   if(length&&!o.waiting)o.time+=dt*(.98+.12*(o.content.style%4));
   o.group.visible=dist<17;
   if(!o.group.visible)continue;
   o.group.position.set(o.x,0,o.z);
   const turn=Math.max(0,d-length);
   o.group.rotation.y=o.waiting?Math.atan2(a,b):length?Math.atan2(dx,dz)+(back?Math.PI:0)+Math.PI*turn*turn*(3-2*turn):.22+.28*(o.content.slot%4);
   o.actor.pose(travel,Boolean(length&&!o.waiting&&dt&&d<length),o.time);
  }
 };
}
