import {addDeer} from './scene-details.js';
// Lightweight, instanced accents for the new neighbourhoods. They are stylised,
// not exact models of existing streets or buildings.
export function buildExpansionScenery(add,region,sector,cx,cz){
 const name=sector.name;
 if(!add.hasStream&&/河|川|港|海/.test(name)){
  add(region==='okinawa'?'#6db9b8':'#83b9b8',cx+12,.025,cz,5,.07,24);
  add('#d6c6a6',cx+9.3,.18,cz,.4,.3,23);
  for(let z=-9;z<=9;z+=3){add('#827d6b',cx+9.2,.65,cz+z,.16,1,.16);add('#c5b997',cx+9.2,1.08,cz+z,.22,.12,2.9)}
 }
 if(/园|園|林|草地|庭|花坛|公園/.test(name)){
  for(const [dx,dz] of [[-10,-4],[-10,5],[9,-4],[10,7]]){
   if(add.tree){add.tree(cx+dx,cz+dz);continue}
   add('#806348',cx+dx,.75,cz+dz,.4,1.5,.4);add(region==='sapporo'?'#b4cec0':'#78a67a',cx+dx,1.9,cz+dz,1.7,1.1,1.6);add('#8eb88b',cx+dx,2.5,cz+dz,1.1,.35,1)}
  if(region==='nara')addDeer(add,cx+8,cz+5,.65,false);
 }
 if(/店|街|屋台|摊|铺|工房/.test(name)){
  for(const dx of [-5,5]){add('#b86e5a',cx+dx,2.45,cz-10,2.4,.22,1.2);add('#f0dbaf',cx+dx,2.1,cz-9.45,1.8,.5,.08);add('#755744',cx+dx-1,.95,cz-10,.12,1.9,.12);add('#755744',cx+dx+1,.95,cz-10,.12,1.9,.12)}
 }
 if(/雷门/.test(name)){
  for(const dx of [-2,2])add('#a94c3f',cx+dx,1.8,cz-10,.4,3.6,.45);
  add('#a94c3f',cx,3.55,cz-10,4.8,.4,.55);add('#5f5144',cx,3.85,cz-10,5.2,.2,.7);
  add('#c35742',cx,2.45,cz-9.8,1.2,1.35,.8);add('#e3bd7b',cx,1.72,cz-9.8,.6,.12,.55);
 }
 if(/钟塔/.test(name)){
  add('#e5e8de',cx+8,2.2,cz-9,2.4,4.4,1.8);add('#8295a1',cx+8,4.5,cz-9,2.8,.25,2.1);
  add('#efd990',cx+8,3.15,cz-8.06,.85,.85,.08);add('#576c73',cx+8,3.15,cz-8,.07,.55,.04);
 }
 if(/首里|红瓦|石墙/.test(name)){
  for(let x=-10;x<=-4;x+=1.5){add('#a79e84',cx+x,.45,cz+9,1.42,.8,.55);add('#c0b39a',cx+x,1.05,cz+9,1.35,.3,.6)}
  add('#bd6e50',cx-7,1.32,cz+9,6.6,.24,.85);
 }
 if(region==='okinawa'){for(const [dx,dz] of [[-9,4],[8,-6]]){
  if(add.tree){add.tree(cx+dx,cz+dz);continue}
  add('#94724f',cx+dx,1.1,cz+dz,.32,2.2,.32);for(let k=-1;k<=1;k++)add('#78aa71',cx+dx+k*.55,2.35,cz+dz,1,.18,.65)}}
 if(region==='sapporo'){for(const [dx,dz] of [[-9,4],[8,-6]]){add('#dce8e1',cx+dx,.12,cz+dz,2.3,.18,1.5);add('#8ba5a3',cx+dx,.35,cz+dz,1.7,.25,.9)}}
}
