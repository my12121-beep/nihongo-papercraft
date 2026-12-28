import {Sheets,pivot,T} from '../paper.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=({x,z})=>({x,z});
const direction=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);

// Follow the walked trail around corners. Excursions always have a clear path back.
export function companion(free,random=Math.random){
 const pet={type:'pet',label:'柴犬',x:0,z:0,yaw:.6,mode:'stay',stride:0,bark:0};
 let trail=[],last,origin,target,idle,wait,sniff,stuck=0;
 const offset=(p,r,a)=>({x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r});
 function clear(a,b){
  const n=Math.ceil(dist(a,b)/.08);
  for(let i=1;i<=n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
  return true
 }
 function beside(hero){
  for(const r of [1.76,1.15,.8])for(let i=0;i<12;i++){
   const q=offset(hero,r,1.64+i*Math.PI/6);
   if(clear(hero,q))return q
  }
  return point(hero)
 }
 function rest(){
  pet.mode='stay';idle=0;wait=3+random()*5;origin=target=null
 }
 pet.reset=hero=>{
  trail=[];last=point(hero);stuck=0;rest();
  Object.assign(pet,beside(hero),{yaw:.6,bark:0,moving:false})
 };
 pet.greet=hero=>{
  if(pet.bark>.08)return false;
  pet.bark=.84;pet.yaw=direction(pet,hero);
  if(origin)pet.mode='return';
  idle=0;return true
 };
 pet.step=(hero,dt,motion)=>{
  if(!last||dist(hero,last)>2.5)pet.reset(hero);
  if(dt<=0)return;
  pet.bark=Math.max(0,pet.bark-dt);
  const moved=dist(hero,last)>.015;
  if(moved){
   if(!trail.length)trail.push(last);
   last=point(hero);trail.push(last);
   idle=0;pet.mode=origin?'return':'follow'
  }else idle+=dt;
  if(pet.mode==='stay'&&motion&&idle>wait&&!pet.bark){
   idle=0;
   for(let i=0;i<10;i++){
    const q=offset(hero,2.2+random()*1.25,random()*Math.PI*2);
    if(dist(q,pet)>1&&dist(q,pet)<3.5&&clear(pet,q)){
     origin=point(pet);target=q;pet.mode='explore';break
    }
   }
  }
  if(pet.mode==='sniff'&&((sniff-=dt)<=0||!motion))pet.mode='return';
  const start=point(pet);
  let budget=dt*(pet.mode==='explore'?1.6:pet.mode==='return'?4.8:5.8);
  while(budget>.0001){
   let goal;
   if(pet.mode==='explore')goal=target;
   else if(pet.mode==='return')goal=origin;
   else if(pet.mode==='follow'){
    const gap=dist(hero,pet);
    const direct=gap<3&&clear(pet,hero);
    if(direct&&gap<1.48){
     trail=[last];
     if(!moved&&idle>.25){
      if(dist(hero,pet)<1.05){trail=[beside(hero)];pet.mode='sidestep';continue}
      trail=[];rest()
     }
     break
    }
    if(direct){
     trail=[last];
     budget=Math.min(budget,gap-1.42)
    }
    goal=trail[0]||hero
   }else if(pet.mode==='sidestep')goal=trail[0];
   else break;
   const d=dist(pet,goal),len=Math.min(d,budget);
   if(d>.0001){
    const a=direction(pet,goal),next=offset(pet,len,a);
    if(!clear(pet,next)){
     if(pet.mode==='explore'){pet.mode='return';break}
     if((stuck+=dt)>.65)pet.reset(hero);
     break
    }
    stuck=0;pet.x=next.x;pet.z=next.z;pet.yaw=a;budget-=len
   }
   if(d>len)break;
   if(pet.mode==='explore'){pet.mode='sniff';sniff=1.5+random()*1.8;break}
   if(pet.mode==='return'){origin=null;if(trail.length)pet.mode='follow';else rest()}
   else if(pet.mode==='sidestep'){trail=[];rest()}
   else if(trail.length)trail.shift();
   else break
  }
  const walk=dist(start,pet);
  pet.moving=walk>.001;pet.stride+=walk*5;
  if(!pet.moving&&pet.mode==='stay'&&idle>1.4&&!pet.bark)pet.yaw=direction(pet,hero)
 };
 return pet
}

export function shiba(scene,m){
 const root=pivot(scene),body=pivot(root),head=pivot(body,0,.77,.32),tail=pivot(body,0,.54,-.39);
 const ginger='#ee9439',cream='#fff1cd',black='#362320',blue='#2396be';
 const b=new Sheets(),h=new Sheets(),curl=new Sheets();
 const oval=(sheet,x,y,z,w,r,d,c)=>sheet.tube(x,y,z,[[-r,w*.35,d*.35],[-r*.5,w*.88,d*.88],[0,w,d],[r*.64,w*.8,d*.8],[r,w*.34,d*.34]],c,10);
 new Sheets().stamp(0,.032,0,.65,.76).mesh(root,m.shade,false,false);
 oval(b,0,.46,0,.29,.275,.51,ginger);
 oval(b,0,.395,.245,.27,.21,.3,cream);
 b.tube(0,.62,.27,[[-.08,.34,.275],[.055,.32,.29]],blue);
 b.face([[-.22,.62,.54],[.22,.62,.54],[0,.32,.57]],blue);
 oval(b,0,.5,.57,.047,.047,.02,cream);
 b.mesh(body,m.card,false);
 oval(h,0,.1,0,.445,.37,.39,ginger);
 oval(h,0,-.016,.18,.415,.215,.27,cream);
 for(const s of [-1,1]){
  const x=s*.28;
  h.tube(x,.37,-.04,[[0,.164,.135],[.27,.023,.018,s*.057]],ginger,5);
  h.face([[x-.103,.342,.095],[x+.103,.342,.095],[x+s*.044,.557,.027]],'#a84830');
  oval(h,s*.195,.132,.352,.05,.068,.034,black);
  oval(h,s*.19,.16,.383,.015,.016,.01,cream);
  oval(h,s*.216,.247,.29,.056,.03,.028,cream);
  h.rod([0,-.052,.455],[s*.077,-.029,.45],.014,black)
 }
 oval(h,0,.028,.452,.075,.055,.045,black);
 oval(h,0,-.091,.451,.044,.052,.022,'#f97572');
 h.mesh(head,m.card,false);
 for(let j=0;j<8;j++){
  const a=j*.68;
  oval(curl,.035*Math.sin(a),.203+.187*Math.sin(a),-.06-.17*Math.cos(a),.115,.124,.115,j<5?ginger:cream)
 }
 curl.mesh(tail,m.card,false);
 const legs=[];
 for(const side of [-1,1])for(const end of [-1,1]){
  const leg=pivot(body,side*.17,.39,end*.26);
  const l=new Sheets();
  l.tube(0,0,0,[[-.32,.077],[-.095,.098],[0,.106]],ginger,6);
  oval(l,0,-.302,.03,.096,.089,.125,cream);
  l.mesh(leg,m.card,false);legs.push({leg,sign:side*end})
 }
 let clock=0;
 function pose(p,dt,motion,y){
  clock+=dt;
  root.position.set(p.x,y,p.z);
  const angle=p.yaw-root.rotation.y;
  root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(dt*14,1);
  const wag=motion?(p.bark?19:6):0;
  tail.rotation.y=Math.sin(clock*wag)*(p.bark?.92:.49);
  const step=motion&&p.moving?Math.sin(p.stride):0;
  for(const {leg,sign} of legs)leg.rotation.x=step*sign*.58;
  const bounce=p.bark&&motion?Math.max(0,Math.sin((.84-p.bark)*15)):0;
  body.position.y=Math.abs(step)*.052+bounce*.16;
  const sniff=motion&&p.mode==='sniff';
  head.position.y=.77-(sniff?.345+.036*Math.sin(clock*16):0);
  head.rotation.x=sniff?.87:-.22-.28*bounce;
  head.rotation.z=!motion||p.moving?0:Math.sin(clock*3)*.105
 }
 const projected=new T.Vector3();
 return {root,pose,project(camera){return projected.copy(root.position).setY(root.position.y+.72).project(camera)}}
}

// A pair of short voiced yips, triggered by a gesture, with no external audio request.
let audio;
export function bark(){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return;
 audio??=new Context();
 audio.resume().catch(()=>{});
 for(const delay of [0,.265]){
  const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain(),filter=audio.createBiquadFilter();
  osc.type='sawtooth';filter.type='bandpass';filter.frequency.value=1080;filter.Q.value=1.25;
  osc.frequency.setValueAtTime(292,t);
  osc.frequency.exponentialRampToValueAtTime(delay?640:555,t+.045);
  osc.frequency.exponentialRampToValueAtTime(172,t+.19);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.23,t+.021);
  gain.gain.exponentialRampToValueAtTime(.001,t+.2);
  osc.connect(filter).connect(gain).connect(audio.destination);
  osc.start(t);osc.stop(t+.22)
 }
}
