import {PI,TAU,cos,sin,sprig} from '../paper.js';
import {wood,dark,toast,cream} from './colors.js';
function bench(b,s,x,z,k=1){
 for(let i of [-1,1])b.box(x+i*.69*k,.241,z,.131,.484,.688,wood);
 b.box(x,.466,z,k*1.91,.116,.79,dark);b.box(x,.56,z,k*2,.106,.813,'#da392c');
 b.box(x,.475,z+.427,k*1.996,.222,.039,'#c02a26');s.stamp(x+.1,.023,z,1.65*k,.726);
}
function teaTin(b,x,y,z,k,base,crest=true){
 b.tube(x,y,z,[[0,.362*k],[.051*k,.369*k],[.764*k,.366*k],[.8*k,.376*k],[.962*k,.378*k]],['#e8b54e',base,'#edbc59',base],12);
 if(crest)sprig(b,x,y+.438*k,z+.37*k,.706*k,cream);
}
function kettle(b,x,y,z,k=1){
 b.tube(x,y,z,[[0,.25*k],[.116*k,.33*k],[.339*k,.346*k],[.42*k,.219*k],[.452*k,.257*k],[.52*k,.097*k],[.596*k,.088*k]],[cream,'#fbe5b3',cream,wood,'#f7ca89',toast],11);
 b.rod([x-.188*k,y+.224*k,z],[x-.543*k,y+.465*k,z],.105*k,cream,7,.076*k);
 b.rod([x+.25*k,y+.23*k,z],[x+.612*k,y+.315*k,z],.08*k,wood,7,.103*k);
 for(let i=0;i<2;i++){
  const X=x+k*(i*.433+.692),Z=z+.16*k;
  b.tube(X,y,Z,[[0,.122*k],[.193*k,.173*k],[.227*k,.18*k]],['#fff2d1','#e5bd7e'],10);
  b.tube(X,y+.227*k,Z,[[0,.149*k],[.01,.147*k]],'#789329',9);
 }
}
function paperBag(b,x,y,z,k){
 b.tube(x,y,z,[[0,.294*k,.252*k],[.539*k,.297*k,.221*k],[.743*k,.174*k,.084*k],[.84*k,.277*k,.119*k]],['#f8d28f','#f4cb83','#e3ac62'],6);
 b.rod([x-.21*k,y+.68*k,z],[x+.21*k,y+.68*k,z],.026,wood,6);
 sprig(b,x,y+.341*k,z+.238*k,k*.543,'#59792f');
}
function parasol(b,e,s,x,z){
 b.rod([x,0,z],[x,3.14,z],.06,wood);s.stamp(x,.019,z,1.52,1.172);
 for(let i=0;i<24;i++){
  const p=(i,f,h)=>[x+f*cos(i*TAU/24),h,z+f*sin(i*TAU/24)];
  b.face([p(i,0,3.012),p(i,1.81,2.159),p(i+1,1.81,2.159)],i%2?'#ce271f':'#f15234');
  b.face([p(i,1.63,2.257),p(i,1.704,2.223),p(i+1,1.704,2.223),p(i+1,1.63,2.257)],'#ffe5ac');
  e.rod(p(i,0,3.012),p(i,1.838,2.143),.018,dark,4);
 }
 b.tube(x,3.009,z,[[0,.19],[.162,.132]],dark,8);
}
function fence(b,x,z,count,alongX){
 const loc=(d,h)=>[x+(alongX?d:0),h,z+(alongX?0:d)];
 for(let i=0;i<count;i++){
  b.rod(loc(i*.498,.01),loc(i*.498,1.04+.078*sin(i*7.49)),.081,'#b58e48');
  b.rod(loc(i*.498,.624),loc(i*.498,.707),.094,'#553721');
 }
 for(const y of [.34,.76])b.rod(loc(-.083,y),loc((count-1)*.498+.092,y),.066,'#d6ac56');
}

function stoneLamp(b,x,z){
  b.tube(x,0,z,[[0,.379],[.248,.305],[.321,.186],[.949,.17],[1.048,.379],[1.119,.366],[1.608,.263],[1.669,.519],[2.012,.093],[2.117,.104]],['#887a68','#b49777','#aa9878','#938372','#605946','#ffe18a','#826d50','#736b58','#8c735b'],6);
  for(let t=0;t<4;t++)b.box(x+.185*cos(t*PI/2+.77),1.363,z+.197*sin(t*PI/2+.77),.053,.516,.051,dark);
}
export {bench,teaTin,kettle,paperBag,parasol,fence,stoneLamp};
