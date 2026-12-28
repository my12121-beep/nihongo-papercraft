import * as THREE from 'three';
import {actorAppearance} from './appearances.js';
import {AVATAR_COLORS,normalizeAvatar} from './avatar.js';
import {buildZoneScenery} from './scene-designs.js';
import {featureZone,featureLandmark} from './feature-scenery.js';
import {buildCharacter} from './character-model.js';
import {addDeer} from './scene-details.js';
import {expansionBounds} from './expanded-maps.js';
import {buildExpansionScenery} from './expansion-scenery.js';
import {sectorSignPosition} from './exits.js';
const AREA=[[-7,-7],[7,-7],[-7,7],[7,7]];
const PALETTES={tokyo:['#d9cdae','#87b69b','#e98d91','#efbd66'],kyoto:['#d6bd96','#79a589','#e9a6ab','#ba735b'],osaka:['#d6c0a0','#88b69b','#e68a72','#f6c861'],nara:['#c9bf9b','#83ad70','#e4a4ab','#a26c51'],hiroshima:['#cfc8b2','#8ab7a9','#eea9a0','#6c9eae'],fukuoka:['#d5c0a0','#a8c384','#e08f70','#dda959'],sapporo:['#e8f0ed','#bed4d0','#b8ced1','#759eaf'],okinawa:['#e6d9ad','#91c2a0','#efa587','#56afc0']};
function rand(seed){let n=seed>>>0;return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}}
class Voxels{
 constructor(scene){this.scene=scene;this.groups=new Map();this.roofs=new Map();this.geometry=new THREE.BoxGeometry(1,1,1);const g=new THREE.BufferGeometry(),v=[-.5,0,-.5,.5,0,-.5,.5,1,0,-.5,0,-.5,.5,1,0,-.5,1,0, -.5,0,.5,-.5,1,0,.5,1,0,-.5,0,.5,.5,1,0,.5,0,.5, -.5,0,-.5,-.5,1,0,-.5,0,.5, .5,0,-.5,.5,0,.5,.5,1,0];g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();this.roofGeometry=g}
 add(color,x,y,z,sx=1,sy=1,sz=1){let list=this.groups.get(color);if(!list)this.groups.set(color,list=[]);list.push([x,y,z,sx,sy,sz])}
 addRoof(color,x,y,z,sx=1,sy=1,sz=1){let list=this.roofs.get(color);if(!list)this.roofs.set(color,list=[]);list.push([x,y,z,sx,sy,sz])}
 finish(){let dummy=new THREE.Object3D();for(const [groups,geometry] of [[this.groups,this.geometry],[this.roofs,this.roofGeometry]])for(const [color,list] of groups){const m=new THREE.InstancedMesh(geometry,new THREE.MeshLambertMaterial({color,side:geometry===this.roofGeometry?THREE.DoubleSide:THREE.FrontSide}),list.length);list.forEach((p,i)=>{dummy.position.set(p[0],p[1],p[2]);dummy.scale.set(p[3],p[4],p[5]);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.instanceMatrix.needsUpdate=true;this.scene.add(m)}if(!this.roofs.size)this.roofGeometry.dispose()}
}
function propBlocks(label,ja,box){let text=(label||'')+(ja||'');if(/伞|傘/.test(text)){let blue=/青|蓝/.test(text);box(blue?'#79add5':'#d97b72',0,1.15,0,1.25,.22,1.1);box(blue?'#9ac9e3':'#efa499',0,1.33,0,.8,.18,.7);box('#795d4a',0,.55,0,.12,1.1,.12)}else if(/留言|信件|地址|メッセージ|手紙|住所/.test(text)){box('#eee2c5',0,.45,0,.95,.8,.14);box('#bc8a70',0,.65,.08,.62,.08,.03);box('#a8b5a0',0,.42,.08,.62,.07,.03)}else if(/大きい|小さい|较大礼盒|较小礼盒/.test(text)){let size=/小さい|较小礼盒/.test(text) ? .65 : 1.05;box('#d39c74',0,size/2,0,size,size,size*.8);box('#f4d9aa',0,size+.07,0,size*.85,.14,size*.68)}else if(/包|かばん/.test(text)){box('#79a9b0',0,.45,0,1.0,.85,.55);box('#456e72',0,.9,0,.55,.18,.2)}else if(/鍵|钥匙/.test(text)){box('#d7b85c',0,.52,0,.7,.13,.18);box('#d7b85c',-.28,.67,0,.18,.35,.18);box('#d7b85c',.28,.43,0,.13,.22,.18)}else if(/箸|筷子/.test(text)){box('#795b42',-.14,.45,0,.09,.8,.09);box('#a17852',.14,.45,0,.09,.8,.09)}else if(/手袋|手套/.test(text)){box('#c87662',-.22,.48,0,.35,.65,.2);box('#c87662',.22,.48,0,.35,.65,.2)}else if(/帽子/.test(text)){box('#597d86',0,.52,0,.75,.55,.6);box('#789ba2',0,.22,0,1,.13,.8)}else if(/托盘|お盆/.test(text)){box('#9c7155',0,.32,0,1.3,.18,.8);box('#dfd1ae',-.25,.5,0,.3,.24,.3);box('#83aa8b',.3,.51,0,.28,.28,.28)}else if(/收银|付款|レジ|お会計/.test(text)){box('#a57c5b',0,.45,0,1.2,.9,.65);box('#d4e2d6',0,1.05,0,.62,.35,.35);box('#83a7a0',0,1.08,.19,.4,.2,.04)}else if(/水|お茶|饮|茶/.test(text)){box('#87bcca',0,.48,0,.5,.9,.5);box('#dbece4',0,1,0,.26,.18,.26);box('#f3ead3',0,.48,.26,.46,.32,.03)}else if(/飯|饭|おにぎり/.test(text)){box('#f5f2dd',0,.48,0,.75,.85,.48);box('#315446',0,.22,.26,.42,.42,.05)}else if(/写真|相册|アルバム|はがき/.test(text)){box('#bd8e67',0,.5,0,.9,.8,.18);box('#c4d6c0',0,.53,.1,.65,.55,.03)}else if(/時計|时间|時|時間|告示|看板|牌|地図|菜单|メニュー|道|駅|ホテル|广场|広場|通り|商店街|郵便局|市場|案内|庭|休憩|休息/.test(text)){box('#856444',0,.55,0,.16,1.1,.16);box('#f3e3ba',0,1.2,0,1.1,.65,.16);box('#bc8769',0,1.4,.1,.65,.07,.02)}else{box('#d39c74',0,.4,0,.9,.8,.75);box('#f4d9aa',0,.82,0,.65,.14,.55)}}
export class World {
 constructor(container,callbacks){this.container=container;this.cb=callbacks;this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#bfe0dd');this.scene.fog=new THREE.Fog('#bfe0dd',35,65);this.camera=new THREE.OrthographicCamera(-13,13,8,-8,.1,100);this.camera.position.set(17,21,20);this.renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.setSize(container.clientWidth,container.clientHeight,false);this.renderer.domElement.setAttribute('aria-label','方块风日本旅行场景');container.appendChild(this.renderer.domElement);this.scene.add(new THREE.HemisphereLight('#fff8df','#677d80',2.1));const light=new THREE.DirectionalLight('#fff2c3',1.8);light.position.set(-10,18,8);this.scene.add(light);this.root=new THREE.Group();this.scene.add(this.root);this.player=new THREE.Group();this.scene.add(this.player);this.createPerson(this.player,'#bb5d4b','#5b3f37',true);this.player.position.set(-7,0,-7);this.joy={x:0,y:0};this.motion=true;this.keys=new Set();this.interactables=[];this.last=0;this.lastHud=0;this.running=true;this.viewportWidth=0;this.viewportHeight=0;this.resizeFrame=0;this.resizeTimers=[];this.onResize=()=>this.scheduleResize();this.onOrientation=()=>{this.scheduleResize();this.resizeTimers.forEach(clearTimeout);this.resizeTimers=[100,350,800].map(ms=>setTimeout(()=>this.scheduleResize(),ms))};window.addEventListener('resize',this.onResize);window.addEventListener('orientationchange',this.onOrientation);window.visualViewport?.addEventListener('resize',this.onResize);this.resizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(this.onResize):null;this.resizeObserver?.observe(this.container);window.addEventListener('keydown',e=>{if(e.target?.matches?.('input,textarea,select,[contenteditable]'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(e.key))this.keys.add(e.key);if(e.key===' '||e.key==='Enter'){e.preventDefault();this.cb.interact?.()}});window.addEventListener('keyup',e=>this.keys.delete(e.key));document.addEventListener('visibilitychange',()=>{this.last=0;this.joy={x:0,y:0};this.keys.clear()});this.animate=this.animate.bind(this);requestAnimationFrame(this.animate)}
 createBatch(parent){return new Voxels(parent)}
 releaseMaterial(m){m?.map?.dispose();m?.dispose()}
 createPerson(group,cloth,hair,bag=false,appearance={}){buildCharacter(group,cloth,hair,bag,appearance)}
 createSelection(){
  const group=new THREE.Group(),ring=new THREE.Mesh(new THREE.RingGeometry(.73,.91,32),new THREE.MeshBasicMaterial({color:'#ffcf49',depthTest:true,depthWrite:false,transparent:true,opacity:.95,side:THREE.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.08;ring.renderOrder=999;group.add(ring);
  const canvas=document.createElement('canvas');canvas.width=96;canvas.height=112;const ctx=canvas.getContext('2d');
  if(ctx){ctx.beginPath();ctx.moveTo(48,6);ctx.lineTo(88,43);ctx.lineTo(48,102);ctx.lineTo(8,43);ctx.closePath();ctx.fillStyle='#ffd356';ctx.fill();ctx.lineWidth=7;ctx.strokeStyle='#60441b';ctx.stroke();ctx.beginPath();ctx.arc(48,43,9,0,Math.PI*2);ctx.fillStyle='#fff9da';ctx.fill();const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const pointer=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));pointer.scale.set(.8,.94,1);pointer.renderOrder=1000;group.add(pointer);group.userData.pointer=pointer}
  group.visible=false;this.scene.add(group);return group;
 }
 setSelection(item){
  if(!this.selection)this.selection=this.createSelection();
  this.selection.visible=Boolean(item);this.selectedItem=item;
  const title=this.sceneTitle||'方块风日本旅行场景',label=item?`${title}，当前可互动：${item.label}`:title;if(this.renderer.domElement.getAttribute('aria-label')!==label)this.renderer.domElement.setAttribute('aria-label',label);
  if(!item)return;
  this.selection.position.set(item.x,0,item.z);
  if(this.selection.userData.pointer)this.selection.userData.pointer.position.y=item.type==='exit'||item.type==='sector-sign'?4.15:item.type==='npc'||item.type==='expansion-npc'||item.type==='passer'||item.type==='resident'?3.25:2.15;
 }
 createProp(label,ja){const g=new THREE.Group();propBlocks(label,ja,(c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m)});return g}
 loadRegion(region,world,objects=[],exits=[],sectors=[]){this.setSelection(null);while(this.root.children.length){const c=this.root.children.pop();c.traverse?.(x=>{if(x.isMesh||x.isSprite){if(x.isMesh)x.geometry?.dispose();const materials=Array.isArray(x.material)?x.material:[x.material];for(const m of materials)this.releaseMaterial(m)}});c.parent=null}this.interactables=[];this.colliders=[];this.region=region;this.info=world;this.sectorGroups=[];this.bounds=expansionBounds(region,world.feature?'feature':'base');let palette=PALETTES[region]||PALETTES.tokyo;let b=this.createBatch(this.root,null,palette);let r=rand([...region].reduce((n,c)=>n+c.charCodeAt(0),0));for(let x=-15;x<=15;x++)for(let z=-15;z<=15;z++){let road=Math.abs(x)<2||Math.abs(z)<2||AREA.some(([ax,az])=>Math.abs(x-ax)<4&&Math.abs(z-az)<4);let c=road?palette[0]:(r()>.68?palette[1]:'#94b87f');b.add(c,x,-.12,z,1,.24,1)}
 for(let i=0;i<4;i++){let [x,z]=AREA[i];let hx=x+(x<0?-4:4),hz=z-5.1;this.colliders.push({x:hx,z:hz,hw:2.2,hd:1.7});const sceneAdd=(...args)=>b.add(...args);sceneAdd.roof=(...args)=>b.addRoof(...args);if(!b.zone?.(i,hx,hz))(world.feature?featureZone:buildZoneScenery)(sceneAdd,region,i,hx,hz);for(let j=0;j<3;j++){let tx=x+(j-1)*2.8,tz=z+(z<0?5:-5);
 if(b.roadside?.(tx,tz,j))continue;
 if(region==='tokyo'||region==='hiroshima'){b.add('#687c79',tx,1.35,tz,.18,2.7,.18);b.add('#e9e8c9',tx,2.75,tz,.65,.22,.45)}
 else if(region==='osaka'||region==='fukuoka'){b.add('#806850',tx,1.25,tz,.16,2.5,.16);b.add('#dd846b',tx,2.6,tz,.65,.58,.55);b.add('#efd9ad',tx,2.3,tz,.48,.09,.42)}
 else if(region==='okinawa'){b.add('#a27b56',tx,1.2,tz,.35,2.4,.35);for(let k=-1;k<=1;k++)b.add('#79ab74',tx+k*.65,2.55,tz,1,.22,.9)}
 else if(region==='sapporo'){b.add('#7e796d',tx,.7,tz,.35,1.4,.35);b.add('#b8d1c5',tx,1.55,tz,1.7,.8,1.6);b.add('#eaf1ec',tx,2.1,tz,1.5,.3,1.4);b.add('#c9ded1',tx,2.45,tz,.9,.55,.85);b.add('#f3f6f0',tx,2.78,tz,.8,.14,.75)}
 else {b.add('#82644b',tx,.8,tz,.48,1.6,.48);let leaf=j%2?palette[2]:palette[1];b.add(leaf,tx,2,tz,2,1.15,1.8);b.add(leaf,tx,2.7,tz,1.25,.55,1.15)}}
 let npc=new THREE.Group();let a=world.actors[i],look=a.appearance||actorAppearance(region,i);this.createPerson(npc,look.cloth,look.hair,false,look);npc.position.set(x,0,z);this.root.add(npc);this.interactables.push({type:'npc',id:a.id,zoneId:world.zones[i].id,group:npc,x,z,label:`${a.display_name_ja} · ${a.role_zh}`});
 let post=new THREE.Group();const stick=new THREE.Mesh(new THREE.BoxGeometry(.18,1.0,.18),new THREE.MeshLambertMaterial({color:'#76573b'}));stick.position.y=.5;post.add(stick);const board=new THREE.Mesh(new THREE.BoxGeometry(.85,.7,.16),new THREE.MeshLambertMaterial({color:'#f0dba8'}));board.position.y=1.05;post.add(board);post.position.set(x-2,0,z+2);this.root.add(post);this.interactables.push({type:'notice',id:world.zones[i].id,group:post,x:x-2,z:z+2,label:world.zones[i].name_zh});}
 // Each region receives an original landmark built from batched blocks.
 const add=(c,x,y,z,sx=1,sy=1,sz=1)=>b.add(c,x,y,z,sx,sy,sz);
 add.deer=b.deer;add.tree=b.tree;
 if(b.landmark?.()){ /* The selected renderer supplied the centrepiece. */ }else if(world.feature){featureLandmark(add,region)}else if(region==='tokyo'||region==='hiroshima'){
  for(let i=-7;i<=7;i++){add('#7f7871',i,.02,-14,.8,.12,.18);add('#7f7871',i,.02,-12,.8,.12,.18);if(i%2===0)add('#8b704f',i,.03,-13,.22,.12,2.4)}
  add('#e7efdc',0,1,-13,6,1.6,1.5);add(region==='tokyo'?'#6ba289':'#cd8b75',0,1.1,-12.2,5.6,.32,.1);for(let x=-2;x<=2;x++)add('#87b8ba',x,1.45,-12.18,.65,.55,.1);
  if(region==='tokyo')for(const [i,x] of [-14,-10,10,14].entries()){let h=4+(i%2)*1.5;add('#9db2b2',x,h/2,-14.6,2.3,h,.8);for(let y=1;y<h;y+=1)add('#c4d9d1',x,y,-14.13,1.7,.35,.08)}
  if(region==='hiroshima'){add('#667f7e',-4,1,-11.8,.16,2,.16);add('#f4e4c6',-4,2.1,-11.8,.8,.5,.12);add('#c97463',-4,2.3,-11.72,.8,.08,.05);
   // A stylised riverside walkway gives this tram district its own silhouette.
   for(let z=-8;z<=-3;z++)for(let x=-14;x<=-12;x++)add('#82b8b5',x,.02,z,1,.1,1);
   add('#d4c8ad',-11.5,.25,-5.5,.45,.45,6.5);for(let z=-8;z<=-3;z+=2)add('#84918a',-11.5,.75,z,.16,.8,.16)
  }
 }else if(region==='kyoto'){
  add('#a5483d',-2,2,-13,.45,4,.45);add('#a5483d',2,2,-13,.45,4,.45);add('#a5483d',0,3.8,-13,5.5,.42,.6);add('#78463e',0,4.2,-13,6,.24,.75);add('#a5483d',0,3,-13,4.2,.22,.35)
 }else if(region==='osaka'||region==='fukuoka'){
  for(let i=-1;i<=1;i++){let x=i*4.5;add('#a1744f',x,1.5,-13,3.3,2.8,.3);add(i%2?'#f4d998':'#d87960',x,3.1,-12.4,3.5,.3,2);for(let j=-1;j<=1;j++)add('#f5e6cb',x+j,3.27,-12.4,.48,.05,2);add('#edc87b',x,1,-11.8,3,.3,.7)}
  if(region==='osaka'){
   // Original oversized seafood sign, suggesting a lively food street.
   add('#b85d4c',0,4.25,-12.2,2.4,.7,.4);add('#d87960',-1.55,4.55,-12.2,.8,.45,.4);add('#d87960',1.55,4.55,-12.2,.8,.45,.4);
   for(const x of [-.65,.65]){add('#f5e6cb',x,4.8,-12.1,.22,.45,.2);add('#344a49',x,4.99,-11.97,.12,.12,.1)}
  }else{
   // A small yatai-style food cart, separate from the permanent shop façades.
   add('#765440',-3.5,.65,-9.5,2.2,.8,1.1);add('#edc87b',-3.5,1.08,-9.5,2.3,.12,1.2);
   for(const x of [-4.45,-2.55])add('#765440',x,1.9,-9.5,.14,1.65,.14);
   add('#bd5e4c',-3.5,2.75,-9.5,2.6,.25,1.4);add('#f5e6cb',-3.5,2.35,-8.9,1.9,.55,.08)
  }
 }else if(region==='nara'){
  for(let x=-4;x<=4;x++)for(let z=-15;z<=-12;z++)add('#78b5b1',x,.03,z,1,.12,1);for(let i=-3;i<=3;i++)add('#ae8c64',i,.25,-13,.95,.2,.6)
  // The deer remain scenery and use the shared instanced color batches.
  addDeer(add,-5,-10,.82,true);addDeer(add,5,-10,.72,false);addDeer(add,-3.2,-4.5,.68,false);
 }else if(region==='sapporo'){
  add('#dfe7e5',0,2,-13,3.5,4,2.7);add('#899fb0',0,4.1,-13,4,.28,3.1);add('#c8d4d5',0,4.9,-13,1.6,1.4,1.4);add('#7593a2',0,5.7,-13,1.8,.25,1.6);add('#eec884',0,3.1,-11.62,.8,.8,.1)
 }else if(region==='okinawa'){
  for(let x=-15;x<=-12;x++)for(let z=-4;z<=4;z++)add('#61b6ba',x,.02,z,1,.13,1);for(let z of [-5,4]){add('#967352',-11,1.8,z,.45,3.6,.45);for(let dx=-2;dx<=2;dx++)add('#75ad69',-11+dx,3.7,z,.9,.3,.8)}
 }
 const zoneSlots=new Map();for(let i=0;i<objects.length;i++){let ob=objects[i],found=world.zones.findIndex(v=>v.id===ob.zone_id),zone=found>=0?found:i%4,[x,z]=AREA[zone],slot=zoneSlots.get(zone)||0;zoneSlots.set(zone,slot+1);let toward=x<0?1:-1,px=x+3.4*toward,pz=z-1.5+slot*1.7;propBlocks(ob.object_zh,ob.jp_label,(color,dx,y,dz,sx,sy,sz)=>b.add(color,px+dx,y,pz+dz,sx,sy,sz));this.interactables.push({type:'world-object',id:ob.id,zoneId:world.zones[zone].id,x:px,z:pz,label:ob.object_zh,content:ob})}
 // Readable signboards are sprites; gate geometry stays in instanced batches.
 for(const exit of exits){const {x,z}=exit;for(const dx of [-.8,.8]){b.add('#376b5a',x+dx,1.05,z,.22,2.1,.22);b.add('#e9d19b',x+dx,2.16,z,.3,.12,.3)}b.add('#e8d8a9',x,2.05,z,1.8,.18,.25);b.add('#d5be8e',x,.05,z,2,.1,.7);this.interactables.push({type:'exit',id:exit.id,x,z,label:exit.label});
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=144;const ctx=canvas.getContext('2d');if(ctx){ctx.fillStyle='#234e42';ctx.fillRect(0,0,512,144);ctx.strokeStyle='#f8e4a9';ctx.lineWidth=7;ctx.strokeRect(5,5,502,134);ctx.textAlign='center';ctx.fillStyle='#fff8dc';ctx.font='bold 60px sans-serif';ctx.fillText(exit.sign,256,68,470);ctx.fillStyle='#e8dfb9';ctx.font='bold 30px sans-serif';ctx.fillText('出口 · 走近按互动',256,118,465);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=false;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:false}));sprite.position.set(x,3.15,z);sprite.scale.set(6,1.69,1);this.root.add(sprite)}
 }
 b.finish();
 // Keep extra areas in separate batches so distant sectors can be culled together.
 for(const [index,sector] of sectors.entries()){
  const [cx,cz]=sector.center,chunk=new THREE.Group(),blocks=this.createBatch(chunk,sector,palette),random=rand(4096+index);
  for(let x=-15;x<=15;x+=3)for(let z=-15;z<=15;z+=3){const sx=Math.min(3,16-x),sz=Math.min(3,16-z),mx=x+(sx-1)/2,mz=z+(sz-1)/2,road=Math.abs(mx)<2||Math.abs(mz)<2;blocks.add(road?palette[0]:(random()>.68?palette[1]:'#94b87f'),cx+mx,-.12,cz+mz,sx,.24,sz)}
  const add=(...args)=>blocks.add(...args);add.hasStream=blocks.hasStream;add.deer=blocks.deer;add.tree=blocks.tree;add.roof=(...args)=>blocks.addRoof(...args);
  for(let i=0;i<4;i++){const [ax,az]=AREA[i],hx=cx+ax+(ax<0?-4:4),hz=cz+az-5.1+(blocks.hasStream&&i===2?4.4:0);if(!blocks.zone?.(i,hx,hz))(world.feature?featureZone:buildZoneScenery)(add,region,i,hx,hz);this.colliders.push({x:hx,z:hz,hw:2.2,hd:1.7})}
  if(!blocks.landmark?.())buildExpansionScenery(add,region,sector,cx,cz);
  const child=sector.actor.voice.startsWith('child'),male=sector.actor.voice.endsWith('male')&&!sector.actor.voice.endsWith('female'),npc=new THREE.Group(),look={...actorAppearance(region,index),cloth:sector.actor.cloth,hair:sector.actor.hair,agePresentation:sector.actor.voice,hairstyle:male?'short':child?'bob':['bun','bob','long'][index],accessory:child?'backpack':/店|铺|摊|食堂|工房|工艺/.test(sector.actor.role)?'apron':male?'cap':'bag'};this.createPerson(npc,look.cloth,look.hair,false,look);npc.position.set(cx-3,0,cz);chunk.add(npc);
  if(!blocks.investigation?.()){const prop=this.createProp(sector.item.name,sector.item.ja);prop.position.set(cx+3,0,cz);chunk.add(prop)}
  this.interactables.push({type:'expansion-npc',id:sector.id,x:cx-3,z:cz,label:`${sector.actor.name} · ${sector.actor.role}`,content:sector});
  this.interactables.push({type:'expansion-object',id:sector.id,x:cx+3,z:cz,label:sector.item.name,content:sector});
  const {x:sx,z:sz}=sectorSignPosition(sector.center);
  blocks.add('#76573b',sx,1,sz,.16,2,.16);
  blocks.finish();this.root.add(chunk);this.sectorGroups.push({chunk,cx,cz});
  // These are real destinations, not merely decorative labels.
  this.interactables.push({type:'sector-sign',id:sector.id,x:sx,z:sz,label:`前往${sector.name}`,content:sector});
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=144;const ctx=canvas.getContext('2d');
  if(ctx){ctx.fillStyle='#315e4c';ctx.fillRect(0,0,512,144);ctx.strokeStyle='#f3e3b9';ctx.lineWidth=7;ctx.strokeRect(4,4,504,136);ctx.fillStyle='#fff6d9';ctx.textAlign='center';ctx.font='bold 50px sans-serif';ctx.fillText(`前往${sector.name}`,256,66,470);ctx.font='bold 27px sans-serif';ctx.fillText('街区 · 走近按互动',256,118,465);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;const sign=new THREE.Sprite(new THREE.SpriteMaterial({map:texture}));sign.position.set(sx,2.8,sz);sign.scale.set(4.6,1.3,1);this.root.add(sign)}
 }
 this.updateSectorVisibility();this.resize()}
 updateSectorVisibility(){for(const {chunk,cx,cz} of this.sectorGroups||[])chunk.visible=Math.abs(this.player.position.x-cx)<26&&Math.abs(this.player.position.z-cz)<26}
 setQuest(q,phase,step=0,collected=[]){
  for(const npc of this.interactables.filter(x=>x.type==='npc')){let i=this.info.actors.findIndex(a=>a.id===npc.id);if(i>=0){npc.x=AREA[i][0];npc.z=AREA[i][1];npc.group.position.set(npc.x,0,npc.z)}}
  if(q){let npc=this.interactables.find(x=>x.type==='npc'&&x.id===q.npc_id),idx=this.info.zones.findIndex(z=>z.id===q.zone_id);if(npc&&idx>=0){let origin=this.info.actors.findIndex(a=>a.id===npc.id),offset=origin===idx?0:1.6;npc.x=AREA[idx][0]+offset;npc.z=AREA[idx][1]+offset;npc.group.position.set(npc.x,0,npc.z)}}
  for(const o of this.interactables.filter(x=>x.type==='clue')){this.root.remove(o.group);o.group.traverse(c=>{if(c.isMesh){c.geometry.dispose();c.material.dispose()}})}
  this.interactables=this.interactables.filter(x=>x.type!=='clue');
  if(!q)return;
  let index=this.info.zones.findIndex(z=>z.id===(q.target_zone_id||q.zone_id));if(index<0)return;
  let [x,z]=AREA[index];
  if(phase==='route'&&q.routeTarget){
   const ob=q.routeTarget,group=this.createProp(ob.zh,ob.ja),x1=x+2.5*(x<0?1:-1),z1=z+1.2*(z<0?1:-1);
   group.position.set(x1,0,z1);this.root.add(group);this.interactables.push({type:'clue',isTarget:true,routeId:ob.routeId,id:q.quest_id,group,x:x1,z:z1,label:ob.zh,content:ob});return;
  }
  if(['handoff','payment','shelter'].includes(phase)&&q.checkpoint){
   const ob=q.checkpoint,group=this.createProp(ob.zh,ob.ja),x1=x+2.5*(x<0?1:-1),z1=z+1.2*(z<0?1:-1);
   group.position.set(x1,0,z1);this.root.add(group);this.interactables.push({type:'clue',isTarget:true,checkpoint:phase,id:q.quest_id,group,x:x1,z:z1,label:ob.zh,content:ob});return;
  }
  if(phase!=='explore')return;
  let choices=q.parts?q.parts.map((p,i)=>({ja:p.ja,zh:p.zh,zoneId:p.zoneId,partId:p.id,isTarget:true,slot:p.zoneId?0:i})).filter(p=>!collected.includes(p.partId)&&(q.quest_id!=='kyoto-m03'||p.partId!=='old-street'||collected.includes('album-view'))):[{...q.target,isTarget:true}];
  choices.push({...q.other_observation,isTarget:false,slot:q.parts?q.parts.length:1});
  if(q.quest_id==='tokyo-s01')choices.push({ja:'青いかばん',zh:'蓝色的包',isTarget:false,slot:2});
  for(let j=0;j<choices.length;j++){let ob=choices[j],group=this.createProp(ob.zh,ob.ja),partIndex=ob.zoneId?this.info.zones.findIndex(zone=>zone.id===ob.zoneId):index,[ox,oz]=AREA[partIndex<0?index:partIndex],toward=ox<0?1:-1,slot=ob.slot??j;
   let x1=ox+(slot===0?2.2*toward:slot===1?-2.2*toward:0),z1=oz+(oz<0?1:-1)*(slot===3?4.3:2.7);
   group.position.set(x1,0,z1);this.root.add(group);this.interactables.push({type:'clue',isTarget:ob.isTarget,id:q.quest_id,group,x:x1,z:z1,label:ob.zh,content:ob});
  }
 }
 targetOnScreen(q,phase){if(!q)return null;const searching=['explore','route','handoff','payment','shelter'].includes(phase);let items=this.interactables.filter(x=>searching?x.type==='clue'&&x.isTarget:x.type==='npc'&&x.id===q.npc_id);if(!items.length)return null;items.sort((a,b)=>Math.hypot(a.x-this.player.position.x,a.z-this.player.position.z)-Math.hypot(b.x-this.player.position.x,b.z-this.player.position.z));let item=items[0],v=new THREE.Vector3(item.x,2.7,item.z).project(this.camera);return {x:Math.max(.06,Math.min(.94,(v.x+1)/2)),y:Math.max(.17,Math.min(.78,(1-v.y)/2)),label:searching?item.label:(this.info.actors.find(a=>a.id===item.id)?.display_name_ja||item.label),offscreen:Math.abs(v.x)>.9||Math.abs(v.y)>.9}}

 setMotion(enabled){this.motion=enabled!==false;if(!this.motion){this.player.position.y=0;for(const part of Object.values(this.player.userData.limbs))part.rotation.x=0;for(const npc of this.interactables.filter(x=>x.type==='npc'))npc.group.position.y=0}}
 setPlayerAppearance(value){const a=normalizeAvatar(value);while(this.player.children.length){const child=this.player.children[0];this.player.remove(child);child.traverse?.(part=>{if(part.isMesh){part.geometry.dispose();this.releaseMaterial(part.material)}})}this.createPerson(this.player,AVATAR_COLORS.clothes[a.clothes],AVATAR_COLORS.hair[a.hair],true,{skin:AVATAR_COLORS.skin[a.skin],hairstyle:a.hairStyle})}
 captureMemory(){try{this.renderer.render(this.scene,this.camera);const out=document.createElement('canvas');out.width=320;out.height=180;const ctx=out.getContext('2d');if(!ctx)return null;ctx.drawImage(this.renderer.domElement,0,0,out.width,out.height);const image=out.toDataURL('image/jpeg',.7);return image.startsWith('data:image/jpeg;base64,')&&image.length<180000?image:null}catch{return null}}
 setPosition(p){this.player.position.set(p.x,0,p.z);this.setSelection(null);this.updateSectorVisibility()}getPosition(){return {x:this.player.position.x,z:this.player.position.z}}
 closest(){let found=null,best=3.0;for(const item of this.interactables){const dx=item.x-this.player.position.x,dz=item.z-this.player.position.z,d=Math.hypot(dx,dz);if(item.type==='resident'&&(!item.waiting||d>2.6))continue;if(d<best){best=d;found=item}}return found}
 setJoystick(x,y){this.joy={x,y}}
 scheduleResize(){if(this.resizeFrame)return;this.resizeFrame=requestAnimationFrame(()=>{this.resizeFrame=0;if(this.running)this.resize()})}
 resize(){const w=this.container.clientWidth,h=this.container.clientHeight;if(!w||!h)return;const canvas=this.renderer.domElement,ratio=this.renderer.getPixelRatio();if(w===this.viewportWidth&&h===this.viewportHeight&&canvas.width===Math.floor(w*ratio)&&canvas.height===Math.floor(h*ratio))return;this.viewportWidth=w;this.viewportHeight=h;this.renderer.setSize(w,h,false);let aspect=w/h;let hh=6.7;this.camera.left=-hh*aspect;this.camera.right=hh*aspect;this.camera.top=hh;this.camera.bottom=-hh;this.camera.updateProjectionMatrix()}
 animate(now){if(!this.running)return;requestAnimationFrame(this.animate);if(this.last&&now-this.last<30)return;let raw=this.last?now-this.last:0,dt=raw?Math.min(.05,raw/1000):0;this.last=now;if(raw&&raw<5000&&!this.cb.isPaused()&&!document.hidden)this.cb.onTiming?.(raw);let x=this.joy.x+(this.keys.has('ArrowRight')||this.keys.has('d')?1:0)-(this.keys.has('ArrowLeft')||this.keys.has('a')?1:0);let y=this.joy.y+(this.keys.has('ArrowDown')||this.keys.has('s')?1:0)-(this.keys.has('ArrowUp')||this.keys.has('w')?1:0);let l=Math.hypot(x,y);if(l>.08&&!this.cb.isPaused()){x/=Math.max(1,l);y/=Math.max(1,l);let dx=(x+y)*.7071,dz=(-x+y)*.7071;let nx=THREE.MathUtils.clamp(this.player.position.x+dx*dt*4,this.bounds.min,this.bounds.max),nz=THREE.MathUtils.clamp(this.player.position.z+dz*dt*4,this.bounds.min,this.bounds.max);const blocked=(xx,zz)=>this.colliders.some(c=>Math.abs(xx-c.x)<c.hw+.35&&Math.abs(zz-c.z)<c.hd+.35);if(!blocked(nx,this.player.position.z))this.player.position.x=nx;if(!blocked(this.player.position.x,nz))this.player.position.z=nz;this.player.rotation.y=Math.atan2(dx,dz);this.player.position.y=this.motion?Math.abs(Math.sin(now*.01))*.06:0;let swing=this.motion?Math.sin(now*.012)*.48:0,{leftArm,rightArm,leftLeg,rightLeg}=this.player.userData.limbs;leftArm.rotation.x=swing;rightArm.rotation.x=-swing;leftLeg.rotation.x=-swing;rightLeg.rotation.x=swing}else{this.player.position.y=0;for(const part of Object.values(this.player.userData.limbs))part.rotation.x=0}if(this.motion)this.interactables.filter(x=>x.type==='npc').forEach((x,i)=>{x.group.position.y=Math.sin(now*.0015+i)*.018});const p=this.player.position;this.updateSectorVisibility();this.camera.position.set(p.x+17,21,p.z+20);this.camera.lookAt(p.x,0,p.z);this.beforeSelection?.(dt);const item=this.closest(),changed=item!==this.selectedItem;this.setSelection(item);this.prepareFrame?.(now,dt,item);this.renderer.render(this.scene,this.camera);if(changed||now-this.lastHud>170){this.lastHud=now;this.cb.onNear?.(item);this.cb.onFrame?.(dt)}}
 destroy(){this.running=false;window.removeEventListener('resize',this.onResize);window.removeEventListener('orientationchange',this.onOrientation);window.visualViewport?.removeEventListener('resize',this.onResize);this.resizeObserver?.disconnect();this.resizeTimers.forEach(clearTimeout);if(this.resizeFrame)cancelAnimationFrame(this.resizeFrame);this.renderer.dispose()}
}
