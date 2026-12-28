import {Sheets,rng,PI,cos,sin,pick,pivot,sprig,tagCard} from '../paper.js';
import {FlapSpring} from '../vendor/paper-motion.js';
import {dark,toast,cream,wood} from './colors.js';
import {daisy,greenery,planter} from './garden.js';
import {teaTin,kettle,paperBag,bench} from './props.js';
// Separate sheets for overlapping rows of rolled roof tile. The exposed last row has end caps.
function roof(b,e,x,y,z,w,d,r){
 const n=Math.ceil(w/.52),width=w/n,colors=['#586f99','#596c8f','#586688','#445b84'];
 const left=x-w/2;
 b.face([[left,y,z],[left+w,y,z],[left+w,y+1.29,z-d],[left,y+1.29,z-d]],'#24304a');
 b.face([[left,y+1.29,z-d],[left+w,y+1.29,z-d],[left+w,y,z-2*d],[left,y,z-2*d]],'#39475f');
 for(const X of [left,left+w])b.face([[X,y,z],[X,y+1.29,z-d],[X,y,z-2*d]],'#ad7b50');
 for(let i=0;i<n;i++){
  let X=left+width*(i+.5),tone=pick(r,colors);
  for(let j=0;j<3;j++){
   const A=j*d/3,D=(j+1)*d/3,a=y+j*.43+.035,h=a+.43;
   const pt=(s,l)=>[X+s*width/2,(l?h:a)+.169*(1-s*s),z-(l?D:A)+.052*(1-l)];
   for(let l=0;l<4;l++){let s=l*.5-1;
    b.face([pt(s,0),pt(s+.5,0),pt(s+.5,1),pt(s,1)],tone,[1.14,1.12,.74,.74]);
    if(j>0)e.face([pt(s,0),pt(s+.5,0),[X+(s+.5)*width/2,a+.169*(1-(s+.5)**2)-.044,z-A+.064],[X+s*width/2,a+.169*(1-s*s)-.044,z-A+.064]],"#293c59");
    if(j===0)e.face([pt(s,0),pt(s+.5,0),[X+(s+.5)*width/2,a-.056,z+.051],[X+s*width/2,a-.056,z+.051]],'#263249');
   }
   e.rod(pt(-1,0),pt(-1,1),.031,'#738197',5);
  }
  if(i%3===0){
   b.rod([X,y+.039,z],[X,y+.041,z+.117],.144,'#344259',9);
   e.rod([X,y+.041,z+.119],[X,y+.041,z+.133],.082,'#dcb886',8);
   e.rod([X,y+.041,z+.134],[X,y+.041,z+.139],.051,'#38465c',7);
  }
 }
 b.rod([left-.08,y+1.32,z-d],[left+w+.08,y+1.32,z-d],.142,'#354358',8);
}
function shop(b,e,shadow,scene,m,r,life,{x,z,benchX=-5.201,curtain='#728933',center='#819639'}){
 b.box(x,1.57,z-1.78,10.12,3.14,3.54,wood);
 b.box(x,1.526,z,9.99,3.029,.076,'#61381f');
 b.box(x,.21,z+.372,10.14,.384,.945,dark);
 for(let i=0;i<23;i++)b.box(x-4.85+i*.44,.417,z+.4,.426,.047,.925,pick(r,[wood,toast,'#bb7747']));
 b.box(x,2.937,z+.462,10.611,.29,.882,dark);
 for(let j=0;j<22;j++)b.box(x-5.118+j*.485,2.955,z+.884,.172,.183,.594,'#c99051');
 for(let X of [x-4.87,x-3.48,x+0.15,x+3.23,x+4.79]){
  b.box(X,1.64,z+.303,.172,3.23,.304,dark).box(X-.063,1.717,z+.468,.046,2.89,.046,toast);
 }
 for(let X of [x-4.179,x+4.03]){
  b.box(X,1.596,z+.107,1.343,2.369,.094,'#f2b458');
  for(let i=0;i<8;i++)b.box(X-.608+i*.175,1.615,z+.222,.063,2.398,.105,wood);
  for(let i=0;i<5;i++)b.box(X,.526+i*.54,z+.293,1.374,.064,.076,dark);
  for(let i=0;i<7;i++)b.box(X-.56+.18*i,.723,z+.349,.14,.6,.067,wood);
 }
 // Shadowed window niche, two runs of decorated tins, a narrow sill and a kyusu.
 b.box(x-1.67,1.459,z+.081,3.534,2.024,.039,'#a45a25');
 for(let j=0;j<3;j++){
  const Y=.981+j*.60;
  b.box(x-1.667,Y,z+.37,3.511,.083,.562,dark);
  b.box(x-1.667,Y+.024,z+.68,3.529,.056,.035,'#dc9350');
  if(j)for(let i=0;i<6;i++){
   const X=x-3.084+.559*i;
   teaTin(b,X,Y+.051,z+.35,.472+r()*.074,pick(r,['#b83524','#395a67','#64852f','#bd5d3d','#94842b']),false);
   if((i+j)%2===1)daisy(e,X,Y+.282,z+.553,.12,cream,1,0);
   else e.box(X,Y+.272,z+.546,.21,.109,.024,cream);
  }
 }
 for(let i=0;i<11;i++)b.box(x-3.248+.313*i,.677,z+.527,.29,.47,.164,wood);
 paperBag(b,x-3.033,1.025,z+.421,.88);paperBag(b,x-2.501,1.025,z+.405,.81);
 kettle(b,x-1.621,1.037,z+.444,.896);
 // Shop entrance in amber paper light and an inset green split curtain with a tea crest.
 b.box(x+1.701,1.51,z+.077,2.722,2.147,.047,'#4b2d21');
 b.box(x+1.705,.51,z+.247,2.716,.131,.765,toast);
 for(let i=0;i<4;i++)b.box(x+0.506+i*.763,1.169,z+.145,.062,1.392,.076,'#a76838');
 for(let i=0;i<3;i++){
  let X=x+0.714+i*.965;
  b.box(X,2.181,z+.668,.931,1.354+.053*i,.069,'#54672c');
  b.box(X,2.176,z+.713,.905,1.293+.046*i,.045,i===1?center:curtain);
  e.box(X,1.563-.023*i,z+.743,.901,.031,.016,'#bdc56c');
  for(let j=0;j<3;j++)b.box(X-.334+j*.321,2.843,z+.672,.141,.204,.107,'#677832');
 }
 sprig(b,x+1.687,2.216,z+.764,1.297,'#fff4c7');
 b.rod([x+0.05,2.883,z+.68],[x+3.416,2.883,z+.68],.056,'#39241b');
 roof(b,e,x,3.164,z+1.17,10.978,2.72,r);
 shadow.stamp(x+.15,.026,z+.578,7.499,2.321);
 for(let i=0;i<2;i++){
  const lamp=pivot(scene,i?x+4.248:x-4.154,2.968,z+1.198),j=new Sheets();
  j.rod([0,.03,0],[0,-.303,0],.025,dark);
  j.tube(0,-1.36,0,[[0,.201],[.101,.229],[.237,.365],[.488,.411],[.794,.359],[.963,.227],[1.067,.216]],[dark,'#c62c22','#ed442e','#fd5135','#eb3722',dark],12);
  for(let k=0;k<7;k++){let Y=-1.19+k*.114,R=.225+.191*sin(PI*(k+.63)/7.42);
   j.tube(0,Y,0,[[0,R],[.032,R+.005]],'#ff8c55',12)}
  j.mesh(lamp,m.card,false);life.lamps.push(lamp);
 }
 bench(b,shadow,x+benchX,z+3.731,.863);
 planter(b,e,shadow,x-4.06,z+1.307,1.062,r);planter(b,e,shadow,x+3.341,z+1.366,1.156,r);
 planter(b,e,shadow,x+4.785,z+1.267,.854,r,'#699037');
}
function backdrop(b,e,x,z,colour,r){
 b.box(x,1.451,z-1.76,5.19,2.973,3.538,'#f8dab0');
 for(let i=0;i<4;i++){
  const X=x-1.89+i*1.26;
  b.box(X,1.33,z,.969,2.38,.119,'#e2b771');
  for(let j=0;j<5;j++)b.box(X-.413+j*.205,1.362,z+.081,.064,2.463,.089,dark);
  b.box(X,.57,z+.183,1.271,.87,.059,wood);
 }
 b.box(x,2.484,z+.43,5.294,.236,.946,colour);
 for(let j=0;j<9;j++)b.box(x-2.323+.581*j,2.229,z+.881,.561,.491,.084,j%2?colour:'#efd59c');
 for(let X of [x-2.52,x+2.52])b.box(X,1.45,z+.117,.167,2.86,.29,dark);
 roof(b,e,x,3,z+.396,5.476,2.046,r);
}
function display(b,e,sh,scene,m,{x,z,word,reading}){
 for(const leg of [x-1.158,x+1.132])b.box(leg,.357,z,.173,.688,1.139,toast);
 b.box(x,.72,z,2.69,.156,1.236,'#c38b52');
 b.box(x,.824,z,2.361,.062,1.26,'#87923a').box(x,.513,z+.646,2.361,.635,.048,'#758634');
 // Gold seigaiha arcs screen-printed along the hanging cloth.
 for(let j=0;j<6;j++)for(let k=0;k<3;k++)for(let l=0;l<6;l++){
  const pt=a=>[x-0.979+.389*j+(.064+.044*k)*cos(a),.319+(.061+.045*k)*sin(a),z+.676];
  e.rod(pt(l*PI/6),pt((l+1)*PI/6),.011,cream,4);
 }
 sh.stamp(x+0.161,.022,z+.003,2.221,1.135);
 teaTin(b,x-0.452,.857,z-.153,1.014,'#667934');
 b.tube(x-0.952,.856,z+.277,[[0,.242,.181],[.097,.322,.203],[.136,.297,.19]],[toast,'#c3a258'],9);
 greenery(b,x-0.943,.975,z+.269,.308,rng(77),['#718c30','#455c27','#8b9920'],11);
 const label=tagCard(m,scene,{word,reading});label.position.set(x+0.614,.863,z+.326);label.rotation.y=.208;
 const spring=new FlapSpring({size:.37});spring.set(1);return {label,spring};
}

export {shop,roof,backdrop,display};
