import {companion,shiba,bark} from './components/shiba.js';
import {addResidents} from './components/residents.js';
// Original world owns coordinates, input, exits, quests, selection, camera and save state.
import {World as GameWorld} from '../src/world.js';
import {T,light,tagCard} from './paper.js';
import {createKit,person} from './components/index.js';
import {roadside,storefront,parkTree} from './components/regions.js';
import {clue,displayClue,specialty,landmark} from './components/street-life.js';
import {landscape,activity,waterside} from './components/neighborhood.js';
import {signLayout} from './sign-layout.js';
import {edoKit} from './components/edo.js';

const tone=(color,k)=>'#'+new T.Color(color).multiplyScalar(k).getHexString();
function roof(b,color,x,y,z,w,h,d){
 const pt=(i,j)=>[x+i*w/2,y+(j?0:1)*h-h/2,z+j*d/2];
 for(const s of [-1,1]){
  b.face([pt(-1,s),pt(1,s),pt(1,0),pt(-1,0)],color);
  b.face([pt(s,-1),pt(s,0),pt(s,1)],color,.84);
 }
}

export class World extends GameWorld{
 constructor(host,cb){
  super(host,cb);
  this.sceneTitle='纸雕日本旅行场景';
  this.renderer.domElement.dataset.engine='paper';
  this.renderer.shadowMap.enabled=false;
  this.renderer.shadowMap.needsUpdate=false;
  this.batches=[];
  this.pet=companion((x,z)=>x>=this.bounds.min&&z>=this.bounds.min&&x<=this.bounds.max&&z<=this.bounds.max&&
   !this.colliders.some(c=>Math.abs(x-c.x)<c.hw+.27&&Math.abs(z-c.z)<c.hd+.27));
  this.dog=shiba(this.scene,this.paper);
  const hit=this.dogButton=document.createElement('button');
  hit.setAttribute('aria-label','摸摸柴犬');
  hit.style.cssText='position:absolute;left:0;top:0;width:46px;height:46px;padding:0;border-radius:50%;background:transparent;touch-action:manipulation';
  hit.onclick=()=>this.petDog();
  host.appendChild(hit);
 }
 petDog(){
  if(this.cb.isPaused()||!this.pet.greet(this.player.position))return;
  this.cb.onPet?.();
  try{bark()}catch{/* Audio can be unavailable on muted mobile browsers. */}
 }
 destroy(){
  this.dogButton.remove();
  this.dog.root.traverse(o=>o.geometry?.dispose());
  this.scene.remove(this.dog.root);
  super.destroy();
 }
 createPerson(group,cloth,hair,player=false,look={}){
  // The base constructor creates the hero after it sets up the renderer.
  if(!this.paper){
   for(const l of [...this.scene.children])if(l.isLight)this.scene.remove(l);
   this.paper=light(this.scene,this.renderer);
  }
  const child=look.agePresentation?.startsWith('child');
  const hat=({cap:'cap',chef:'wrap',kimono:'flower',flower:'flower'})[look.accessory];
  const actor=person(group,this.paper,{
   coat:cloth,trim:tone(cloth,.53),skin:look.skin,hairstyle:look.hairstyle,
   hair:[tone(hair,.8),tone(hair,1.42),tone(hair,.58)],bun:look.hairstyle==='bun',
   outfit:look.accessory==='apron'?'apron':'backpack',smile:child||look.accessory==='apron',
   accessory:look.accessory,pack:look.trousers,hat,hatColor:child?'#efb533':cloth,stationary:!player
  });
  actor.root.scale.setScalar(child?.77:1);
  actor.root.rotation.y=player?0:.52;
  const [a,b]=actor.limbs;
  group.userData.limbs={leftArm:a.arm,rightArm:b.arm,leftLeg:a.leg,rightLeg:b.leg};
  group.userData.appearance=look;
  group.userData.pose=actor.pose;
  actor.pose(0,false,0);
 }
 releaseMaterial(m){
  if(m===this.paper.card||m===this.paper.quick||m===this.paper.shade)return;
  super.releaseMaterial(m);
 }
 loadRegion(...args){
  this.batches.length=0;
  this.areas=[];
  super.loadRegion(...args);
  this.passer={type:'passer',label:'行人',x:Infinity,z:Infinity};
  this.updateResidents=addResidents(this);
  this.peopleAndAnimals=activity(this.root,this.paper,this.region,this.info.feature,this.areas);
  this.arrangeSigns=signLayout(this.root,this.camera,this.container);
  this.lastQuality=null;
  this.pet.reset(this.player.position);
 }
 closest(){
  const fixed=super.closest(),p=this.player.position,person=this.passer;
  const fallback=fixed||(!this.pet.moving&&Math.hypot(this.pet.x-p.x,this.pet.z-p.z)<2.1?this.pet:null);
  if(!person?.waiting)return fallback;
  const distance=o=>Math.hypot(o.x-p.x,o.z-p.z);
  if(distance(person)>2.55)return fallback;
  if(fixed&&distance(fixed)<=distance(person)+.18)return fixed;
  return person;
 }
 setPosition(p){
  this.placePlayer(p);
  this.pet.reset(this.player.position);
  this.dog.root.rotation.y=this.pet.yaw;
 }
 placePlayer(p){
  // Saves from the previous renderer can land inside a newly added wall.
  const free=(x,z)=>x>=this.bounds.min&&x<=this.bounds.max&&z>=this.bounds.min&&z<=this.bounds.max&&
   !this.colliders.some(c=>Math.abs(x-c.x)<c.hw+.35&&Math.abs(z-c.z)<c.hd+.35);
  if(free(p.x,p.z))return super.setPosition(p);
  for(let r=.25;r<=9;r+=.25)for(let j=0;j<16;j++){
   const x=p.x+Math.sin(j*Math.PI/8)*r,z=p.z+Math.cos(j*Math.PI/8)*r;
   if(free(x,z))return super.setPosition({x,z});
  }
  super.setPosition({x:-7,z:-5});
 }
 createBatch(parent,sector,palette){
  const [cx,cz]=sector?.center??[0,0];
  const kit=createKit(parent,this.paper,8000+cx*10+cz);
  const add=edoKit(kit,parent),b=kit.b;
  const asakusa=this.region==='tokyo'&&this.info.feature;
  const kyoto=this.region==='kyoto'&&!this.info.feature;
  const nearTea=kyoto&&sector?.id==='area-one';
  const wall=(x,z,hw,hd)=>this.colliders.push({x,z,hw,hd});
  const garden=(x,z)=>{
   add({type:'tree',x,z,cherry:true,size:.78});
   wall(x,z,.2,.2);
   for(let i=-2;i<=2;i++){
    add({type:'leaves',x:x+i*.43,z:z+.28,size:.4});
    add({type:'flower',x:x+i*.43,y:.39,z:z+.43,color:i%2?'#fff2cf':'#f48691',size:.19});
   }
  };
  if(asakusa||nearTea){
   // Keep the centre cross and all entry points clear.
   for(const side of [-1,1]){
    garden(cx+side*(nearTea&&side<0?9.46:7),cz-5.9);
    for(let j=0;j<6;j++){
     if(nearTea&&side<0)continue;
     const x=cx+side*(5.2+j*.63),z=cz+3.85;
     add({type:'leaves',x,z,size:.64});
     add({type:'flower',x,z,y:.52,size:.22,color:j%2?'#ffc594':'#fff1cd'});
    }
   }
   add({type:'petals',x:cx,z:cz});
  }
  const region=this.region,feature=this.info.feature;
  const counter=(offset,span)=>{
   for(const dx of [-span,0,span])this.interactables.push({
    type:'stall',id:sector.id,label:sector.name,x:cx+dx,z:cz+offset,content:sector
   });
  };
  return {
   hasStream:sector&&waterside(sector.name),
   tree:(x,z)=>parkTree(kit,region,x,z,cx,cz,sector&&waterside(sector.name)),
   deer:(x,z,size,antlers)=>add({type:'deer',x,z,size,antlers}),
   roadside:(x,z,j)=>roadside(kit,region,x,z,j,feature),
   investigation:()=>{
    const x=cx+3,z=cz-1.22;
    const pair=clue(region,feature,sector);
    if(!pair)return false;
    const [word,reading]=pair;
    if(nearTea){
     const {spring}=add({type:'stall',x,z,word,reading});
     spring.reset(1);
     wall(x,z,1.32,.61);
     return true;
    }
    if(!asakusa){
     const card=tagCard(this.paper,parent,{word,reading});
     card.position.set(x,.6,z);card.rotation.set(-.32,.54,0,'YXZ');
     b.box(x,.33,z,.14,.66,.14,'#79412b');
     displayClue(kit,x-1.39,z+.72,word);
     wall(x,z,.69,.46);
     wall(x-1.39,z+.72,.61,.32);
     return true;
    }
    const card=tagCard(this.paper,parent,{word,reading});
    card.position.set(x,.8,z);card.rotation.set(-.32,.54,0,'YXZ');
    b.box(x,.45,z,.16,.9,.18,'#8d522d').box(x,.093,z,.92,.18,.71,'#9e7447');
    if(sector.id==='area-one')add({type:'lantern',x:x-1.03,z,y:.53,size:.7});
    else if(sector.id==='area-two')add({type:'planter',x:x-.97,z,size:1});
    else add({type:'stoneLamp',x:x-1.19,z});
    wall(x-.48,z,1.07,.38);
    return true;
   },
   add(color,x,y,z,w=1,h=1,d=1){
    // All ground cells share a plane. Omit the hidden five sides.
    if(y===-.12&&h===.24){
     const X=x+w/2,Z=z+d/2,u=x-w/2,v=z-d/2;
     if(color===palette[0]){
      const cols=w>=2?2:1,rows=d>=2?3:1;
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
       const a=u+i*w/cols+.018,c=u+(i+1)*w/cols-.018;
       const q=v+j*d/rows+.018,r=v+(j+1)*d/rows-.018;
       b.face([[a+.09,.008,q],[a,.008,q+.09],[a,.008,r-.09],[a+.09,.008,r],
        [c-.09,.008,r],[c,.008,r-.09],[c,.008,q+.09],[c-.09,.008,q]],color,1+kit.r()*.14);
      }
      color='#b49a7c';
     }else if(asakusa||nearTea)color='#a4b66d';
     b.face([[u,0,Z],[X,0,Z],[X,0,v],[u,0,v]],color,[.95,1,1,.97]);
     return;
    }
    b.box(x,y,z,w,h,d,color);
   },
   addRoof:(...v)=>roof(b,...v),
   zone(i,x,z){
    if(!asakusa&&!kyoto)return storefront(kit,region,feature,i,x,z);
    if(asakusa){
     add({type:'market',x,z:z+.21,sweets:i%2===1,cloth:['#304e65','#ad3531','#4c7871','#87415b'][i]});
    }else{
     add({type:'house',x,z:z+1.69,color:['#396b58','#843f31','#416680','#964f53'][i]});
    }
    if(!(sector&&waterside(sector.name)&&i===2))garden(x+(i%2?3.1:-3.1),z+.6);
    return true;
   },
   landmark(){
    if(asakusa){
     const x=cx,z=cz-(sector?6.6:12.6);
     if(!sector||sector.id==='area-one'){
      add({type:'gate',x,z});wall(x,z,4.86,1.03);
     }else if(sector.id==='area-two'){
      counter(-4.94,2.84);
      for(const s of [-1,1])add({type:'market',x:x+s*2.19,z,sweets:s>0,cloth:s>0?'#b6392d':'#32536d'});
      wall(x,z-.84,4.39,2.34);
     }else{
      add({type:'basin',x:x+3,z});wall(x+3,z,1.61,.91);
      add({type:'tower',x:x-4,z:z-1,size:.76});wall(x-4,z-1,1.49,1.49);
     }
     return true;
    }
    if(nearTea){
     add({type:'shop',x:cx,z:cz-6.6,benchX:-3.73});
     wall(cx-3.73,cz-2.869,.86,.4);
     wall(cx,cz-7.95,5.1,2.22);
     counter(-5.58,3.42);
     add({type:'steam',x:cx-1.623,z:cz-6.176,y:1.512});
     return true;
    }
    if(!sector)return landmark(kit,region,feature,wall);
    const pair=clue(region,feature,sector);
    if(pair&&specialty(kit,sector,cx,cz-7.4,pair[0])){
     wall(cx,cz-7.4,2.22,1.08);
     counter(-6.14,1.61);
    }
    return false;
   },
   finish:()=>{
    this.areas.push(landscape(kit,region,feature,sector,wall));
    const batch=kit.finish();
    this.batches.push({parent,batch});
   }
  };
 }
 beforeSelection(dt){
  const paused=this.cb.isPaused();
  this.pet.step(this.player.position,paused?0:dt,this.motion);
  this.updateResidents(this.motion&&!this.cb.isPaused()?dt:0,this.player.position);
  this.peopleAndAnimals(dt,this.motion&&!this.cb.isPaused(),this.player.position,this.passer);
 }
 prepareFrame(now,dt,selected){
  this.arrangeSigns?.();
  const pos=this.player.position;
  let dogHeight=0;
  for(const {bridge} of this.areas){
   if(bridge)dogHeight+=bridge.heightAt(this.pet.x,this.pet.z)??0;
   if(bridge)pos.y+=bridge.heightAt(pos.x,pos.z)??0;
  }

  const paused=this.cb.isPaused();
  this.dog.pose(this.pet,paused?0:dt,this.motion,dogHeight);
  if(selected===this.pet){
   this.selection.position.y=dogHeight;
   this.selection.userData.pointer.position.y=1.75;
  }
  this.dogButton.hidden=paused;
  if(!paused){
   const v=this.dog.project(this.camera);
   this.dogButton.style.transform='translate('+Math.round((1+v.x)*this.viewportWidth/2-23)+'px,'+Math.round((1-v.y)*this.viewportHeight/2-23)+'px)';
  }
  const fine=this.renderer.getPixelRatio()>1;
  const t=this.motion?now/1000:0;
  for(const {parent,batch} of this.batches){
   if(fine!==this.lastQuality){
    for(const tile of batch.shell.children)tile.material=fine?this.paper.card:this.paper.quick;
    batch.details.visible=fine;
   }
   if(parent.visible)batch.animate(t,this.motion?dt:0,fine);
  }
  this.lastQuality=fine;
  for(const o of this.interactables){
   if(o.type==='npc')o.group.userData.pose(0,false,t,this.motion&&o===selected);
  }
 }
}
