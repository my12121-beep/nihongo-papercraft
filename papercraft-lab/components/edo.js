import {PI,sin,cos,panel,printMat} from '../paper.js';
import {daisy} from './garden.js';

const red='#ce3727',sun='#ff6640',wine='#81291e',black='#282736',gold='#f6bf55',ivory='#fff0c8',wood='#80452e',jade='#427a75';
const point=(a,r)=>[sin(a)*r,cos(a)*r];
// A folded hip roof. The lifting eaves and each row of seams follow the same curve.
function eaves(b,e,x,y,z,w,d,h,n){
 const vertex=(u,v,s)=>[x+w*u*(1-.53*v),y+h*v+.14*h*v*v+.33*h*u**4*(1-v),z+s*d*(1-v)];
 for(const side of [-1,1]){
  const p=(i,j)=>vertex(2*i/n-1,j/3,side);
  for(let i=0;i<n;i++){
   for(let j=0;j<3;j++){
    const line=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];
    b.face(side>0?line:line.reverse(),i%2?'#435670':'#364b61',[1.14,1.14,.76,.76]);
    if(side>0)e.rod(p(i,j),p(i,j+1),.032,'#6b8494',4);
   }
   const a=p(i,0),q=p(i+1,0);
   b.rod(a,q,.104,black,5);
   if(side>0){
    b.rod([a[0],a[1]-.11,a[2]],[q[0],q[1]-.11,q[2]],.044,gold,4);
    if(i%2===0)e.rod(a,[a[0],a[1],a[2]+.122],.074,jade,7);
   }
  }
  for(let j=0;j<3;j++)b.face([vertex(side,j/3,1),vertex(side,j/3,-1),vertex(side,(j+1)/3,-1),vertex(side,(j+1)/3,1)],'#2c4055');
  b.rod(vertex(side,0,1),vertex(side,1,1),.096,'#334056',6);
  b.tube(x+side*w,y+.33*h,z+d,[[0,.11],[.13,.12],[.32,.025]],gold,6);
 }
 b.rod([x-.5*w,y+h*1.14,z],[x+.5*w,y+h*1.14,z],.114,black,7);
}
function label(scene,x,y,z,w,h,word,reading,background,ink=ivory,tilt=-.26){
 const mat=printMat(512,256,(c,W,H)=>{
  c.fillStyle=background;c.fillRect(0,0,W,H);c.fillStyle=ink;c.textAlign='center';
  c.font='bold 55px sans-serif';c.fillText(reading,256,66,480);
  c.font='900 151px serif';c.fillText(word,256,217,473);
 });
 panel(scene,mat,x,y,z,w,h,tilt);
}
export function lantern(b,e,{x,y=2,z,size:k=1,color=red}){
 const r=.62*k;
 const profile=[[0,.63],[.16,.88],[.44,1],[1.07,1],[1.34,.88],[1.5,.63]];
 b.tube(x,y,z,profile.map(([a,v])=>[a*k,r*v]),color,14);
 for(let i=1;i<15;i++){
  const Y=i*.1,R=r*(1.015-.363*Math.max(0,1-Math.min(Y,1.5-Y)/.44)**2);
  (i%3?e:b).tube(x,y+Y*k,z,[[0,R],[.017*k,R]],wine,14);
 }
 for(const a of [-.12,1.49])b.tube(x,y+a*k,z,[[0,.42*k],[.031*k,.446*k],[.128*k,.446*k],[.148*k,.42*k]],[gold,black,gold],12);
}
function guardian(b,e,x,z,side){
 const skin=side>0?'#de7751':'#69a8a2';
 b.box(x,1.87,z,2.1,3.5,.28,'#522737');
 for(let j=0;j<4;j++)b.box(x,1.05+j*.51,z+.18,2,.046,.1,'#a44f35');
 b.tube(x,.41,z+.45,[[0,.63,.34],[.43,.52,.29],[.98,.35,.27],[1.55,.62,.32]],[jade,gold,skin],9);
 b.tube(x,2.28,z+.46,[[-.39,.28],[-.14,.46],[.29,.48],[.41,.28]],skin,9);
 for(const s of [-1,1]){
  b.rod([x+s*.47,1.85,z+.44],[x+s*.7,1.49+s*side*.38,z+.76],.16,skin,6);
  b.rod([x+s*.07,2.32,z+.96],[x+s*.29,2.39,z+.9],.053,black,5);
  e.box(x+s*.155,2.24,z+.926,.123,.058,.043,ivory);
  b.tube(x+s*.37,2.45,z+.52,[[0,.22],[.36,.13],[.67,.033]],gold,6);
 }
 b.tube(x,2.61,z+.49,[[0,.43],[.18,.29],[.28,.16],[.43,.21]],black,9);
 for(let j=-3;j<=3;j++)e.box(x+j*.267,1.85,z+1.053,.024,3,.038,'#ad7756');
}
export function festivalGate(b,e,sh,scene,{x,z}){
 sh.stamp(x,.019,z,6.4,1.68);
 for(const s of [-1,1]){
  guardian(b,e,x+s*3.31,z-1.13,s);
  b.box(x+s*3.32,.27,z-.26,2.55,.53,1.69,'#595262');
  for(const a of [2.08,4.57]){
   const X=x+s*a;
   b.tube(X,0,z,[[0,.4],[.21,.41],[.35,.324],[.71,.318],[.76,.31],[3.62,.284],[4.16,.34]],['#928276','#cab7a2',black,gold,red,sun],12);
   for(const y of [3.29,3.64,4.01]){
    b.box(X,y,z,.93,.16,1.21,wine).box(X,y+.1,z,.77,.12,1.28,red);
    e.box(X,y+.05,z+.66,.4,.17,.059,ivory);
   }
  }
  b.box(x+s*3.33,.61,z+.29,2.21,.15,.43,red);
 }
 b.box(x,3.82,z,9.86,.42,.77,red).box(x,4.14,z,10.34,.24,1.7,'#9e2f22');
 b.box(x,4.34,z,10.75,.23,2.3,red).box(x,4.51,z,10.81,.14,2.64,ivory);
 for(let i=-12;i<=12;i++){
  const X=x+i*.414;
  b.box(X,4.515,z+1.12,.19,.2,1.06,wine);
  e.box(X,4.515,z+1.684,.153,.147,.081,gold);
  if(i%2===0)b.rod([X,3.819,z+.4],[X,3.819,z+.45],.095,gold,7);
 }
 eaves(b,e,x,4.72,z-.11,5.64,1.86,1.32,32);
 b.rod([x,.77,z],[x,3.78,z],.089,black);
 lantern(b,e,{x,y:.72,z,size:1.72,color:'#ec402c'});
 b.tube(x,.26,z,[[0,.42],[.08,.61],[.24,.69],[.31,.68]],[wood,gold,'#e19b38'],14);
 for(let i=-3;i<=3;i++)b.box(x+i*.144,.423,z+.683-.015*i*i,.068,.138,.062,black);
 const ink=printMat(320,576,c=>{
  c.textAlign='center';c.strokeStyle='#ffe9c1';c.lineWidth=13;c.fillStyle='#211a20';c.font='900 262px serif';
  for(const [l,v] of [['雷',248],['門',515]]){c.strokeText(l,160,v,281);c.fillText(l,160,v,281)}
 });
 panel(scene,ink,x,2.045,z+1.075,1.26,2.27);
}
// A half circle of accordion-pleated card. Each spine alternates in depth.
function fan(b,x,y,z,r,color){
 const p=(i,k)=>{const [dx,dy]=point((i-6)*.209,r*k);return [x+dx,y+dy,z+i%2*.072*k]};
 for(let i=0;i<12;i++){
  b.face([[x,y,z],p(i,.54),p(i+1,.54)],'#d49e57');
  b.face([p(i,.49),p(i,1),p(i+1,1),p(i+1,.49)],color,i%2?1.12:.81);
  b.face([p(i,.86),p(i,.91),p(i+1,.91),p(i+1,.86)],ivory);
 }
}
export function marketFront(b,e,sh,scene,{x,z,cloth='#334768',sweets=false}){
 b.box(x,1.69,z-1.56,4.32,3.38,3.1,wood).box(x,1.58,z,4.09,3,.12,'#542d25');
 sh.stamp(x,.02,z+.32,2.86,.79);
 for(let i=-2;i<=2;i++){
  const X=x+i*.82;
  b.box(X,1.52,z+.085,.75,2.42,.065,'#f6c16d');
  for(let j=-1;j<=1;j++)b.box(X+j*.238,1.51,z+.15,.061,2.63,.067,wood);
  for(let j=0;j<5;j++)b.box(X,.48+j*.47,z+.15,.808,.045,.072,wood);
  b.box(X,2.84,z+.73,.805,.82,.063,cloth).box(X,2.5,z+.768,.78,.047,.018,ivory);
  daisy(b,X,2.902,z+.793,.185,ivory,.16,.13);
  b.box(X,3.34,z+.25,.132,.151,1.65,wood);
 }
 for(const s of [-1,1]){
  b.box(x+s*2.056,1.57,z+.26,.17,3.18,.46,wood);
  lantern(b,e,{x:x+s*1.79,y:2.08,z:z+.9,size:.515,color:sweets?red:'#fc9250'});
 }
 b.box(x,3.41,z,4.49,.175,1.89,black);
 for(let i=-6;i<=6;i++){
  const X=x+i*.345;
  b.face([[X-.171,3.46,z+1.08],[X+.171,3.46,z+1.08],[X+.171,4.04,z-1.85],[X-.171,4.04,z-1.85]],i%2?'#436969':'#567a76');
  e.rod([X,3.471,z+1.08],[X,4.04,z-1.85],.037,'#8ba496',5);
 }
 b.box(x,3.585,z+.993,2.56,1.23,.105,gold);
 label(scene,x,3.585,z+1.23,2.43,1.14,sweets?'人形焼':'扇子',sweets?'にんぎょうやき':'せんす',cloth);
 b.box(x,.585,z+.69,3.85,1.16,.95,wood).box(x,1.18,z+.749,4.021,.128,1.18,'#e6a362');
 for(let j=-8;j<=8;j++)e.box(x+j*.212,.62,z+1.18,.1,1.01,.059,'#b16036');
 if(!sweets){
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)
   fan(b,x+i*1.13,1.28+j*.55,z+1.13-j*.41,.574,[red,'#398388','#e09a38'][(i+j+1)%3]);
 }else{
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const X=x-1.59+i*.401,Z=z+1.047-j*.44;
   b.tube(X,1.252,Z,[[0,.175],[.16,.194],[.251,.148],[.268,.098]],['#bc602a','#e7933f','#ffbf6c'],8);
   for(const s of [-1,1])e.box(X+s*.059,1.509,Z+.061,.039,.035,.039,wood);
   e.box(X,1.5,Z+.115,.082,.033,.034,wood);
  }
  for(let i=0;i<3;i++){
   const X=x+.696+i*.4;
   b.rod([X,1.24,z+.698],[X,2.08,z+.675],.024,gold);
   for(let j=0;j<3;j++)b.tube(X,1.37+j*.255,z+.69,[[0,.079],[.12,.151],[.249,.076]],['#8eae51',ivory,'#f68d84'][j],8);
  }
  b.box(x+.63,.87,z+1.314,2.18,1,.096,gold);
  label(scene,x+.63,.87,z+1.53,2.09,.947,'六百円','ろっぴゃくえん',ivory,black);
 }
}
export function washBasin(b,e,sh,scene,{x,z}){
 const rim='#a09c91';
 sh.stamp(x,.021,z,2.3,1.28);
 b.box(x,.46,z,2.9,.82,1.62,'#646877').box(x,.89,z,3.29,.228,1.91,rim);
 b.box(x,1.01,z,2.97,.044,1.57,'#58b9bb');
 for(const s of [-1,1]){
  b.box(x+1.54*s,1.06,z,.22,.215,1.92,rim);
  b.box(x,1.06,z+.864*s,3.1,.215,.19,rim);
  b.rod([x+.72*s,1.22,z+.99],[x+.97*s,1.22,z-.83],.057,'#cb8b41',6);
  b.tube(x+.887*s,1.263,z-.28,[[0,.21],[.253,.226],[.271,.193]],['#e5b46e',ivory],10);
 }
 b.rod([x,0,z-1.26],[x,2.28,z-1.26],.176,'#63844d',8);
 b.rod([x,2.19,z-1.53],[x,1.911,z],.145,'#a1aa51',8);
 b.rod([x,1.91,z],[x,1.021,z+.07],.046,'#c7feeb',6);
 for(let j=0;j<13;j++){
  const at=i=>[x+.42*sin(i*2*PI/13),1.04,z+.07+.28*cos(i*2*PI/13)];
  if(j%4)e.rod(at(j),at(j+1),.017,ivory,4);
 }
 label(scene,x,.679,z+1.104,1.364,.68,'手水','ちょうず',jade);
}
export function pagoda(b,e,{x,z,size=1}){
 const start=b.p.length,extra=e.p.length;
 b.box(x,.288,z,3.92,.577,3.92,'#89807c');
 for(let i=0;i<5;i++){
  const w=1.63-i*.154,h=.57+1.364*i;
  b.box(x,h+.449,z,w*2,.942,w*2,red);
  b.box(x,h+.49,z+w,w*1.88,.664,.094,ivory);
  for(let j=-2;j<=2;j++)b.box(x+j*w*.413,h+.48,z+w+.083,.111,.834,.13,wine);
  eaves(b,e,x,h+.927,z,w+.59,w+.49,.547,12);
 }
 b.tube(x,7.55,z,[[0,.24],[.36,.13],[1.68,.02]],gold,7);
 for(let i=0;i<6;i++)b.tube(x,7.86+i*.156,z,[[0,.246-.024*i],[.048,.22-.024*i]],gold,8);
 for(const [sheet,from] of [[b,start],[e,extra]]){
  for(let j=from;j<sheet.p.length;j+=3){
   sheet.p[j]=x+(sheet.p[j]-x)*size;
   sheet.p[j+1]*=size;
   sheet.p[j+2]=z+(sheet.p[j+2]-z)*size;
  }
 }
}

// Map-local extension. Other regions need not import this geometry.
export function edoKit(kit,scene){
 const {b,e,sh}=kit;
 const makers={
  gate:o=>festivalGate(b,e,sh,scene,o),market:o=>marketFront(b,e,sh,scene,o),
  basin:o=>washBasin(b,e,sh,scene,o),tower:o=>pagoda(b,e,o),lantern:o=>lantern(b,e,o)
 };
 return o=>{
  if(!Object.hasOwn(makers,o.type))return kit.add(o);
  if(![o.x,o.z,o.y??0,o.size??1].every(Number.isFinite)||(o.size??1)<=0)throw new RangeError(o.type);
  return makers[o.type](o);
 };
}
