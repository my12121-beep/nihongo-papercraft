import {Sheets,TAU,pivot,rng} from '../paper.js';
import {person} from '../people.js';
import {roadside} from './regions.js';
import {koi} from './animals.js';

const profile={
 tokyo:['#98b165','#f9b4bc','#286573','#ffbb45'],
 kyoto:['#89a749','#f097aa','#43594f','#916486'],
 osaka:['#a4b958','#ffc957','#b54433','#306478'],
 nara:['#8ca448','#fff1cc','#a46237','#42825c'],
 hiroshima:['#76a667','#ff997b','#2a7979','#b25842'],
 fukuoka:['#8eae60','#faaecc','#304f71','#d88b36'],
 sapporo:['#e6f4ef','#a989d6','#406383','#bb4771'],
 okinawa:['#9abc55','#ff6048','#be4b33','#3b9da0']
};
const wood='#82502c',cream='#fff0cc',iron='#384551';
export const waterside=name=>/河|川|港|海|道顿堀桥头|茶叶小铺|庭园石径|春日野草地|大通公园花坛/.test(name);
const sides=[-1,1];

// The profile is sampled once for both the collision rectangles and the paper banks.
export function stream(kit,x,z,region,wall){
 const {b,e}=kit;
 const half=2.12,rise=.49,halfWidth=1.34;
 const bridge=kit.add({type:'bridge',x,z,half,rise,halfWidth,segments:12,rail:profile[region][2]});
 const sea=region==='okinawa',ice=region==='sapporo';
 const tones=sea?['#309fba','#48bdc3','#83d8d1']:ice?['#639db9','#92bed4','#beebf3']:['#318c99','#47abba','#6dbeb9'];
 const at=(i,s)=>[x+(1.51+.19*Math.sin(i*.97+s)+.11*Math.cos(i*1.87))*s,.039,z+i];
 for(let i=-8;i<9;i++){
  let reach=0;
  for(const s of sides){
   const a=at(i,s),c=at(i+1,s);
   const edge=(p,k)=>[p[0]+s*k,p[1]+.054,p[2]];
   b.face([a,c,edge(c,.205),edge(a,.205)],ice?'#f2f8fd':'#b4a888');
   const left=[x,.039,z+i],right=[x,.039,z+i+1];
   b.face([left,right,c,a],tones[1],[.89,.97,1.05,1.09]);
   b.face([[a[0],.045,a[2]],[c[0],.045,c[2]], [c[0]-s*.34,.045,c[2]],[a[0]-s*.34,.045,a[2]]],tones[2]);
   reach=Math.max(reach,Math.abs(a[0]-x),Math.abs(c[0]-x));
   if(i>=-2&&i<2)continue;
   const u=(a[0]+c[0])*.5+s*.22,v=z+i+.5;
   if((i+s)%3===0)kit.add({type:'leaves',x:u,z:v,size:.61});
   else b.tube(u,0,v,[[0,.24,.35],[.18,.23,.32],[.29,.164,.246]],ice?'#ebffff':'#8b9280',6);
   for(let j=0;j<2;j++){
    const q=x+s*(.21+kit.r()*.89),w=z+i+kit.r()*.55;
    const pen=j?e:b;
    pen.face([[q,.06,w],[q+.046,.06,w+.13],[q+.019,.06,w+.44],[q-.027,.06,w+.14]],j?'#c4f5e8':tones[0]);
   }
  }
  if(i< -2||i>=2)wall(x,z+i+.5,reach+.08,.5);
 }
 // Fill the bank up to each rail without closing either approach.
 for(const s of sides){
  wall(x,z+s*1.67,1.85,.33);
  wall(x,z+s*halfWidth,half,.08);
  const end=z+(s<0?-8:9);
  b.tube(x,0,end,[[0,1.74,.83],[.056,1.55,.73]],tones[1],12);
  wall(x,end,1.51,.74);
  for(let j=-1;j<=1;j++)kit.add({type:'leaves',x:x+j*.85,z:end+.74*s,size:.72});
 }
 return bridge;
}

// Terraced mounds with offset paper strata and low silhouettes near paths.
function island(kit,x,z,r,color,bloom,snow){
 const {b,sh}=kit;
 sh.stamp(x,.018,z,2.22*r,1.59*r);
 b.tube(x,.01,z,[[0,1.59*r,1.05*r],[.17*r,1.51*r,r],[.21*r,1.51*r,r],[.32*r,1.24*r,.82*r,.12],[.51*r,.81*r,.53*r,.21]],
  [snow?'#98bcca':'#a87b51',snow?'#c5e4ed':'#d7af7d',color,snow?'#f7ffff':'#b4c961'],9,.24);
 for(let i=0;i<7;i++){
  const a=i*TAU/7,u=x+Math.cos(a)*1.08*r,v=z+Math.sin(a)*.64*r;
  if(snow)b.tube(u,.21*r,v,[[0,.29],[.31,.18],[.38,.08]],'#fffdfb',6);
  else{
   kit.add({type:'leaves',x:u,y:.29*r,z:v,size:.42*r});
   kit.add({type:'flower',x:u,y:.61*r,z:v,size:.176*r,color:i%3?bloom:cream});
  }
 }
}

// Produce boxes, a handcart and tea tables share the terrain buffers.
function frontage(kit,x,z,kind,color){
 const {b,e,sh}=kit;
 sh.stamp(x,.023,z,1.49,.81);
 if(kind===0){
  kit.add({type:'bench',x,z,size:.94});
  kit.add({type:'kettle',x:x-.38,y:.631,z,size:.48});
  for(const dx of [.2,.55])b.tube(x+dx,.63,z,[[0,.08],[.184,.128],[.21,.135]],[cream,color],7);
 }else if(kind===1){
  b.box(x,.49,z,1.76,.22,.835,wood).box(x,.62,z,1.796,.08,.883,'#ce9857');
  for(const s of sides){
   b.rod([x,.35,z+s*.409],[x,.35,z+s*.5],.342,iron,12);
   b.rod([x,.35,z+s*.5],[x,.35,z+s*.528],.212,'#c8864e',9);
   b.box(x+s*.414,.83,z,.615,.34,.585,s<0?'#c48344':color);
   e.box(x+s*.414,.84,z,.073,.36,.602,cream);
  }
 }else{
  for(const dx of [-.48,.48]){
   b.box(x+dx,.29,z,.899,.56,.76,'#b4773a');
   for(const y of [.14,.405])b.box(x+dx,y,z+.394,.89,.048,.045,wood);
   for(const s of sides)for(const t of sides){
    const u=x+dx+s*.189,v=z+t*.166;
    b.tube(u,.531,v,[[0,.12],[.142,.191],[.275,.111]],dx<0?'#ef8c2c':'#b1ba37',6);
    e.leaf([u,.8,v],[s*.163,.079,0],[0,0,.071],'#597d34');
   }
  }
 }
}
function willow(kit,x,z){
 const {b,e}=kit;
 b.rod([x,0,z],[x+.18,2.47,z],.19,wood,6,.108);
 for(let j=0;j<8;j++){
  const a=TAU*j/8,u=Math.sin(a),v=Math.cos(a),y=2.43+kit.r()*.48;
  const end=[x+u*1.23,y,z+v*1.21];
  b.rod([x+.15,1.83,z],end,.084,wood,5,.023);
  b.leaf([x+.16,2.47,z],[1.32*u,y-2.49,1.3*v],[v*.64,0,-u*.64],j%2?'#87af49':'#60963f',[0,.46,0]);
  for(let n=-1;n<=1;n++){
   const p=[end[0]+v*n*.24,y,end[2]-u*n*.24],length=1+kit.r()*.98;
   b.leaf(p,[.16*u,-length,.16*v],[.12*v,.013,-.12*u],n?'#8aaf48':'#bed460',[u*.19,0,v*.19]);
   e.leaf(p,[-.14*u,-length*.83,-.14*v],[.096*v,0,-.096*u],'#729641');
  }
 }
}

function laundry(b,x,z,accent){
 for(const s of sides)b.rod([x+1.46*s,0,z],[x+1.46*s,2.28,z],.052,wood);
 b.rod([x-1.51,2.16,z],[x+1.51,2.16,z],.029,iron,5);
 for(let j=-1;j<=1;j++){
  const u=x+j*.87,c=j===0?cream:accent;
  b.face([[u-.346,2.16,z],[u+.346,2.16,z],[u+.3,1.31,z+.166],[u-.35,1.27,z+.25]],c);
  for(const s of sides)b.box(u+.24*s,2.17,z,.07,.155,.062,'#dbab6c');
  b.box(u,1.415,z+.22,.65,.046,.038,'#f0c579');
 }
}

export function landscape(kit,region,feature,sector,wall){
 const [cx,cz]=sector?.center??[0,0];
 const [color,bloom,accent]=profile[region],snow=region==='sapporo';
 const seed=Object.keys(profile).indexOf(region)*17+(feature?5:0)+cx+cz*2;
 const random=rng(3463+seed);
 const wet=sector&&waterside(sector.name);
 const bridge=wet?stream(kit,cx-6.83,cz,region,wall):null;
 const patch=(x,z,r)=>{
  island(kit,x,z,r,color,bloom,snow);
  wall(x,z,r*1.24,r*.79);
 };
 if(wet){
  const x=cx-9.84,v=cz-3.83;
  if(sector.name!=='茶叶小铺'){
   if(region==='okinawa'||snow)roadside(kit,region,x,v,0);
   else if(region==='nara'||region==='kyoto')kit.add({type:'tree',x,z:v,size:.91,cherry:true});
   else willow(kit,x,v);
   wall(x,v,.21,.21);
  }
  for(const side of sides){
   const u=cx-6.83+side*2.17;
   for(let j=0;j<7;j++){
    const dz=cz+2.51+j*.64;
    kit.add({type:'leaves',x:u,z:dz,size:.51});
    kit.add({type:'flower',x:u,y:.4,z:dz,size:.205,color:j%2?cream:bloom});
   }
   if(region==='osaka'||region==='fukuoka')kit.add({type:'stoneLamp',x:u,z:cz+2.03});
  }
 }
 if(sector){
  // Leave the centre cross, objective on the east and actor on the west open.
  for(const s of sides){
   const x=cx+5.43+s*.59,z=cz+s*6.85;
   patch(x,z,1.04);
   if(snow||region==='okinawa')roadside(kit,region,x,z,0);
   else kit.add({type:'tree',x,z,size:.73,cherry:s===1});
   if(!wet)patch(cx-5.89,cz+s*7.63,.91);
   for(let j=0;j<5;j++){
    const u=cx+2.36+j*.543,v=cz+s*3.31;
    kit.add({type:'leaves',x:u,z:v,size:.485});
    kit.add({type:'flower',x:u,y:.348,z:v,size:.17,color:j%2?cream:bloom});
   }
  }
  if(!wet&&seed%2===0){
   laundry(kit.b,cx-10.68,cz+5.37,accent);
   wall(cx-10.68,cz+5.37,1.49,.137);
  }
  frontage(kit,cx+10.98,cz-8.88,seed%3,accent);
  wall(cx+10.98,cz-8.88,.91,.49);
  if(!wet){
   kit.add({type:'bench',x:cx-6.3,z:cz+3.72});
   wall(cx-6.3,cz+3.72,1,.404);
  }
  if(!/茶叶|浅草|雷门|仲见世/.test(sector.name)){
   kit.add({type:'fence',x:cx+3.3,z:cz+5.42,count:8,alongX:true});
   wall(cx+5.04,cz+5.42,1.8,.09);
  }
 }else{
  for(const s of sides){
   patch(s*6.22,11.64,1.33);
   patch(s*2.57,-3.06,.78);
   patch(s*2.59,3.09,.78);
   if(!snow)kit.add({type:'tree',x:s*6.22,z:11.64,size:1.05,cherry:region==='kyoto'||region==='nara'||feature&&s<0});
   for(const dz of [-8.98,5.33]){
    if(s<0&&['hiroshima','fukuoka'].includes(region)&&feature)continue;
    const x=s*11.29;
    frontage(kit,x,dz,(seed+(s>0?1:0)+(dz>0?2:0))%3,accent);
    wall(x,dz,.91,.49);
   }
   for(let j=0;j<7;j++){
    const u=s*(4.21+j*.614),v=9.96+.18*random();
    kit.add({type:'leaves',x:u,z:v,size:.61});
    kit.add({type:'flower',x:u,y:.439,z:v,size:.196,color:j%2?bloom:cream});
   }
  }
 }
 // Small folded tufts break up the grid, even at the lower detail setting.
 for(let i=0;i<78;i++){
  const u=cx+(random()-.5)*26,v=cz+(random()-.5)*26;
  if(Math.abs(u-cx)<2.12||Math.abs(v-cz)<2.12||bridge&&Math.abs(u-bridge.x)<2.19)continue;
  if(!sector&&Math.abs(Math.abs(u)-7)<4&&Math.abs(Math.abs(v)-7)<4)continue;
  for(const s of sides)kit.b.leaf([u,.017,v],[.147*s,.17+random()*.13,.043],[.049,.023,.071],snow?'#c4dfe3':'#73994a');
 }
 return {bridge,seed,cx,cz};
}

function sparrow(root,m,coastal){
 const b=new Sheets(),bird=pivot(root);
 const coat=coastal?'#e7e7da':'#ad7040';
 b.tube(0,.087,0,[[0,.095,.128],[.115,.189,.267],[.255,.119,.147]],[cream,coat],7);
 b.tube(0,.259,.146,[[0,.087],[.121,.162],[.218,.094]],[cream,coastal?'#fdf6e7':'#854a31'],8);
 b.rod([0,.355,.258],[0,.327,.433],.074,'#f1a432',5,.009);
 b.leaf([0,.183,-.14],[0,.136,-.398],[.109,0,0],iron);
 for(const s of sides){
  b.box(s*.112,.39,.238,.043,.047,.041,iron);
  b.leaf([s*.111,.248,.115],[s*.085,-.003,-.424],[.036,.124,.013],coastal?'#6a8797':'#623918');
  b.rod([s*.072,.014,0],[s*.072,.138,.056],.02,'#be742f',4);
 }
 b.mesh(bird,m.quick,false);
 bird.scale.setScalar(coastal?1.48:1.26);
 return bird;
}
// Each loaded map shares a single pedestrian rig and bird. Relocate only behind
// the camera frustum, when the previous district is well out of walking range.
export function activity(root,m,region,feature,areas){
 const [,,,coat]=profile[region],coastal=['okinawa','hiroshima','fukuoka'].includes(region);
 const bird=sparrow(root,m,coastal);
 const walker=person(root,m,{coat,hat:feature?'flower':'cap',hairstyle:feature?'bob':'short',hatColor:profile[region][2],smile:true});
 walker.root.scale.setScalar(.84);
 const fish=areas.filter(a=>a.bridge).map(({bridge:{x,z}})=>koi(root,m,{x,z,y:.088,rx:.74,rz:5.44,speed:.52,phase:.67}));
 let current=areas[0],elapsed=0,travel=0,lateral=0,flight=0;
 return (dt,motion,player,passer)=>{
  const step=motion?Math.min(dt,.06):0;
  elapsed+=step;
  const distance=a=>Math.hypot(a.cx-player.x,a.cz-player.z);
  for(const a of areas)if(distance(a)+4<distance(current))current=a;
  const {cx,cz,seed}=current;
  for(const f of fish){
   f.root.visible=Math.abs(f.root.position.x-player.x)<16&&Math.abs(f.root.position.z-player.z)<16;
   if(f.root.visible)f.animate(elapsed);
  }
  // Hop, land and peck. Folded feet return to the same plane between jumps.
  const cycle=(elapsed+seed)%8,back=cycle>=4,phase=cycle%4;
  const hop=Math.min(phase*2.35,5),u=hop%1;
  const along=(Math.floor(hop)+u*u*(3-2*u))*.43;
  bird.position.set(cx+3.42+(back?2.15-along:along),.017+u*(1-u)*.93,cz+.893);
  const startled=Math.hypot(player.x-bird.position.x,player.z-bird.position.z)<1.85;
  flight+=Math.min(1,step*6)*((startled?1:0)-flight);
  bird.position.y+=flight*1.36;
  bird.position.z+=flight*1.51;
  bird.rotation.y=(back?-1:1)*Math.PI/2;
  bird.rotation.x=hop===5?.36*Math.max(0,Math.sin(phase*9)):0;
  const local=cx!==0||cz!==0;
  const length=local?6.6:12.7,period=length+1.65;
  const time=(travel+seed*.74)%(period*2),reverse=time>=period;
  const d=time%period,offset=reverse?length-Math.min(length,d):Math.min(length,d);
  const x=cx+(local?-.68:offset-length/2),z=cz+(local?1.41+offset:-.69);
  const near=Math.hypot(x-player.x,z-player.z);
  // Step to one side to leave the player a clear lane.
  const yieldBy=Math.max(0,Math.min(1,(2.38-near)/1.27));
  const side=local?-1:1;
  const pos=walker.root.position;
  lateral+=Math.min(1,step*8)*(yieldBy*side*.88-lateral);
  pos.set(x+(local?lateral:0),0,z+(local?0:lateral));
  const facing=local?0:Math.PI/2,turn=Math.max(0,(d-length)/1.65);
  walker.root.rotation.y=facing+(reverse?Math.PI:0)+Math.PI*turn*turn*(3-2*turn);
  const dx=player.x-pos.x,dz=player.z-pos.z;
  const distanceToPlayer=Math.hypot(dx,dz);
  const greeting=distanceToPlayer<(passer.waiting?2.55:2.14);
  if(greeting)walker.root.rotation.y=Math.atan2(dx,dz);
  walker.pose(offset,!greeting&&motion&&d<length,elapsed);
  if(!greeting)travel+=step*1.29;
  Object.assign(passer,{x:pos.x,z:pos.z,waiting:greeting});
 };
}
