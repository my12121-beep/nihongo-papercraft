import {rng} from '../paper.js';
import {laneTree,mossBed,waterBasin,planter} from './garden.js';
// The four old plots have half extents 2.2 × 1.7. Keep counters and steps inside.
const cream='#ffedc3',wood='#72412d',ink='#34343c',sun='#ffbc45',red='#c73d2e';
const themes={
 osaka:['#99372d','#274254','#f49c34','#db4e28'],
 nara:['#5c7152','#864831','#a16e37','#456354'],
 hiroshima:['#25685e','#69817c','#b36543','#497985'],
 fukuoka:['#2c455b','#a9352c','#2e686c','#9b5031'],
 sapporo:['#924437','#365576','#366462','#915135'],
 okinawa:['#b84431','#bd582b','#ad4327','#cc6536']
};
const sides=[-1,1];
export function storefront(kit,region,feature,i,x,z){
 if(!Object.hasOwn(themes,region))return false;
 const {b,e,sh}=kit;
 const color=themes[region][(i+(feature?1:0))%4];
 const stall=region==='osaka'||region==='fukuoka';
 const snow=region==='sapporo',island=region==='okinawa',park=region==='nara';
 const frame=island?'#a43823':region==='hiroshima'?'#345753':wood;
 const h=(stall?2.15:snow?2.94:2.46)+.14*(i%2);
 const y=h+(snow?1.55:park?.94:.72);
 sh.stamp(x,.026,z,3.45,2.61);
 b.box(x,.12,z,4.27,.24,3.26,island?'#b59b81':frame);
 b.box(x,h/2,z-.37,3.96,h,2.12,snow?'#aa5340':island?'#ffe2af':cream);
 for(const s of sides){
  b.box(x+1.91*s,h/2,z+1.29,.17,h,.18,frame);
  b.box(x+2*s,h*.54,z-.34,.07,h*.55,1.38,frame);
  for(let j=-1;j<=1;j++)b.box(x+2.05*s,h*.54,z-.34+j*.41,.04,h*.46,.34,stall?sun:'#9bbab5');
  for(const v of [-1,1])e.box(x+s*2.02,h*.52,z+v*.65-.35,.08,h,.12,frame);
 }
 b.box(x,h-.11,z+1.29,4.22,.22,.21,frame);
 const roof=snow?'#f6fbff':island?color:park?'#45575a':stall?color:'#568880';
 for(const s of sides){
  // Hipped paper roof with folded ridge, cut edge and optional tile seams.
  const edge=(u,t)=>[x+u*(2.27-t*(snow?0:island?.96:.62)),h+t*(y-h)+
   (park||island?.22:0)*u**4*(1-t),z+s*1.73*(1-t)];
  for(let j=0;j<12;j++){
   const a=j/6-1,c=(j+1)/6-1;
   b.face([edge(a,0),edge(c,0),edge(c,1),edge(a,1)],stall&&j%3===0?cream:roof,j%2?.96:1);
   if(j)e.rod(edge(a,0),edge(a,1),island?.059:.023,island?'#ef9b61':snow?'#d3edf5':ink,4);
   b.rod(edge(a,0),edge(c,0),.068,snow?'#bee2ef':frame,4);
  }
  b.face([edge(s,0),edge(s,1),[x+s*2.27,h+(park||island?.22:0),z-s*1.73]],snow?color:roof);
 }
 b.rod([x-2.32+(snow?0:island?.96:.62),y,z],[x+2.32-(snow?0:island?.96:.62),y,z],.091,island?cream:ink);
 if(stall){
  b.box(x,.59,z+1.18,3.67,.95,.65,wood).box(x,1.07,z+1.2,3.96,.13,.85,'#e3a260');
  for(let j=-2;j<=2;j++){
   const u=x+j*.705;
   b.box(u,h-.35,z+1.42,.68,.61,.045,color);
   b.face([[u-.16,h-.33,z+1.45],[u,h-.5,z+1.45],[u+.16,h-.33,z+1.45],[u,h-.19,z+1.45]],cream);
   e.box(u,h-.59,z+1.453,.68,.025,.026,cream);
   if(region==='osaka'){
    b.box(u,1.17,z+1.25,.57,.08,.41,cream);
    for(const s of sides)b.tube(u+s*.125,1.2,z+1.23,[[0,.09],[.08,.126],[.16,.071]],['#dc8937','#974224'],6);
   }else{
    b.tube(u,1.12,z+1.19,[[0,.107],[.176,.236],[.21,.24]],['#f3dfbc',red],8);
    e.tube(u,1.33,z+1.19,[[0,.2],[.021,.198]],sun,7);
    for(const s of sides)e.rod([u,1.34,z+1.16],[u+.27,1.39,z+1.15+s*.05],.015,wood,4);
   }
  }
  for(const s of sides){
   const u=x+s*1.87;
   b.tube(u,h-1.02,z+1.46,[[0,.11],[.09,.19],[.39,.22],[.55,.13],[.61,.12]],[ink,region==='osaka'?red:cream,sun,ink],8);
   e.box(u,h-.2,z+1.46,.035,.45,.035,ink);
  }
  if(region==='osaka'){
   // Shop crest, an original folded octopus.
   b.tube(x,h+.06,z+1.17,[[0,.34],[.44,.62],[.81,.48],[.94,.23]],'#ee5034');
   for(const s of sides){
    b.box(x+s*.23,h+.58,z+1.72,.12,.13,.08,ink);
    for(let j=0;j<2;j++)b.rod([x+s*.32,h+.26,z+1.36],[x+s*(.67+.28*j),h+.1+.23*j,z+1.58],.113,red);
   }
   b.rod([x,h+.33,z+1.67],[x,h+.33,z+1.88],.135,'#ffae76',8);
   b.rod([x,h+.33,z+1.88],[x,h+.33,z+1.9],.068,ink);
  }
 }else{
  b.box(x,1.07,z+.77,1.12,1.92,.21,frame);
  for(let j=-2;j<=2;j++)b.box(x+j*.188,1.26,z+.9,.144,1.22,.04,park?cream:'#8ab0af');
  b.box(x,.239,z+1.21,1.38,.163,.86,'#c59569');
  for(const s of sides){
   const u=x+1.23*s;
   b.box(u,1.34,z+.78,1.24,1.17,.18,frame).box(u,1.34,z+.9,1.03,.96,.08,snow?'#ffce77':'#a5c6bc');
   b.box(u,1.34,z+.96,.07,1,.06,frame).box(u,1.34,z+.96,1.1,.067,.06,frame);
   for(let j=-2;j<=2;j++)e.box(u+j*.204,1.34,z+.99,.034,1,.03,frame);
   if(island||park){
    b.box(u,.87,z+1.57,1.28,.09,.09,frame);
    for(let j=-2;j<=2;j++)b.box(u+.24*j,.56,z+1.57,.052,.61,.065,frame);
   }
  }
  if(snow){
   b.box(x,h-.38,z+.83,3.96,.16,.31,cream);
   for(let j=-4;j<=4;j++)b.tube(x+j*.43,h,z+1.69,[[-.13-.19*(j%2===0),.008],[0,.078]],'#c7e9f2',5);
  }else if(region==='hiroshima'){
   // Flat glass awning and tram-stop roundel.
   b.box(x,h-.25,z+1.21,3.91,.13,1.03,color);
   b.rod([x,h-.12,z+1.71],[x,h-.12,z+1.83],.42,cream,12);
   b.box(x,h-.11,z+1.85,.44,.38,.05,color).box(x,h-.046,z+1.89,.34,.14,.04,cream);
   for(const s of sides)b.box(x+s*.12,h-.24,z+1.89,.08,.07,.03,sun);
  }else if(park){
   for(let j=-1;j<=1;j++)b.box(x+j*.451,h-.45,z+1.32,.424,.62,.06,color);
   for(const s of sides)b.leaf([x,h-.56,z+1.39],[s*.36,.24,0],[.046,-s*.08,0],cream);
  }
 }
 return true;
}

export function roadside(kit,region,x,z,index,feature=false){
 const {b,e,sh}=kit;
 if(region==='kyoto'||region==='tokyo'){
  // The inner site borders the player route. Keep it below waist height.
  const inner=Math.abs(x)<5,outer=Math.abs(x)>9;
  const r=rng(347+Math.round(x*100)+z*37);
  if(region==='kyoto'){
   const blossom=(x*z>0)===feature;
   mossBed(kit,x,z,r,feature?'#f9869b':'#f8ca63');
   if(outer)laneTree(kit,x,z,r,blossom);
   else if(inner){
    if(blossom)waterBasin(kit,x,z);
    else kit.add({type:'fence',x:x-.5,z:z-.18,count:3,alongX:true});
   }
   else if(feature)kit.add({type:'stoneLamp',x,z});
   else laneTree(kit,x,z,r,!blossom);
  }else if(inner||outer){
   planter(b,e,sh,x,z,inner?.87:1.05,r,feature?'#ae4535':'#385e68');
  }else{
   const pole=feature?wood:'#315861';
   b.tube(x,0,z,[[0,.18],[.25,.15],[.34,.082],[1.84,.067],[1.91,.19]],pole,8);
   b.tube(x,1.9,z,[[0,.14],[.1,.25],[.53,.28],[.63,.17],[.7,.14]],
    [ink,feature?red:cream,feature?'#ea8154':'#ffdb89',ink],10);
   if(feature)for(let i=0;i<4;i++)b.tube(x,2.04+i*.1,z,[[0,.26+i*.007],[.016,.26+i*.007]],'#9c362e',10);
   else b.tube(x,2.58,z,[[0,.36],[.19,.1],[.27,.05]],pole,8);
   mossBed(kit,x,z,r,feature?'#ffae91':'#fff1c7');
  }
  return true;
 }
 if(region==='okinawa'){
  b.rod([x,0,z],[x+.18,2.36,z],.17,'#95653c',7,.113);
  for(let j=0;j<9;j++){
   const a=j*Math.PI*2/9,c=Math.cos(a),s=Math.sin(a);
   b.leaf([x+.18,2.36,z],[c*1.23,j%2?.46:-.29,s*1.23],[-s*.345,0,c*.345],j%2?'#83b950':'#488752',[0,.46,0]);
  }
  for(const s of sides)b.tube(x+.18+s*.129,2.05,z+.085,[[0,.074],[.15,.144],[.31,.097]],'#cc832a',6);
 }else if(region==='sapporo'){
  b.rod([x,0,z],[x,1,z],.155,wood);
  for(let j=0;j<3;j++){
   const w=.91-.174*j;
   b.tube(x,.59+j*.599,z,[[0,w],[.17,w*.92],[.18,w],[1.15,.035]],['#235950','#669892','#eefaff'],7,j*.34);
  }
 }else if(region==='nara'){
  if(index===1)kit.add({type:'stoneLamp',x,z});
  else kit.add({type:'tree',x,z,size:.65,cherry:false});
  return true;
 }else if(region==='osaka'||region==='fukuoka'||region==='hiroshima'){
  const tram=region==='hiroshima',pole=tram?'#286255':wood;
  b.tube(x,0,z,[[0,.194],[.26,.156],[.31,.084],[2.15,.068]],pole,6);
  b.tube(x,2.14,z,[[0,.14],[.08,.21],[.27,.295],[.51,.25],[.61,.16],[.68,.116]],
   [ink,cream,tram?cream:region==='osaka'?red:sun,cream,ink],8);
  if(tram)b.tube(x,2.81,z,[[0,.397],[.22,.09]],pole,6);
  for(const s of sides){
   const u=x+s*.37;
   kit.add({type:'leaves',x:u,z,size:.43});
   kit.add({type:'flower',x:u,y:.319,z:z+.106,size:.175,color:index%2?cream:'#fb9170'});
  }
 }else return false;
 sh.stamp(x,.024,z,1.32,1);
 return true;
}

// Keep the high canopies on the outer edge. A stream already has its own
// riverside planting at the northwest corner.
export function parkTree(kit,region,x,z,cx,cz,wet){
 const dx=x-cx,dz=z-cz;
 if(wet&&dx===-10&&dz===-4)return;
 if(region==='sapporo'||region==='okinawa'){
  roadside(kit,region,x,z,0);
  return;
 }
 const r=rng(4021+x*43+z*19);
 if(region==='nara'&&dz===-14){
  // The end positions share the building lots. Shift to the rear corners.
  const u=Math.abs(x)===10?Math.sign(x)*13.8:x;
  laneTree(kit,u,z,r,false);
  mossBed(kit,u,z,r,cream);
  return;
 }
 // Keep the southern tree clear of laundry, riverside planting and seating.
 if(dx===-10&&dz===5){mossBed(kit,x,z-.65,r,'#fff5c6');return}
 laneTree(kit,x,z,r,region==='kyoto'?dx>0:region==='hiroshima'&&dz<0);
 mossBed(kit,x,z,r,region==='kyoto'?'#ec859c':cream);
}
