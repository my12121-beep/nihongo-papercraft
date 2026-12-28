import {TAU,cos,sin,pick} from '../paper.js';
import {wood,dark,toast,gold} from './colors.js';
function daisy(b,x,y,z,size,c,turn=0,tilt=.9){
 for(let j=0;j<5;j++){
  const a=turn+j*TAU/5,u=cos(a)*size,v=sin(a)*size,f=cos(tilt),t=sin(tilt);
  const corner=(l,w,p)=>[x+u*l+v*w,y+(v*l-u*w)*f+p*t*size,z-(v*l-u*w)*t+p*f*size];
  b.face([corner(.06,0,0),corner(.63,.4,.17),corner(.963,.204,.26),corner(1.04,-.13,.28),corner(.56,-.37,.14)],c,[.71,.96,1.13,1.14,.92]);
 }
 b.face(Array.from({length:6},(_,i)=>[x+size*.282*cos(i*TAU/6),y+size*(.21*sin(i*TAU/6)+.135),z+size*(.128-.176*sin(i*TAU/6))]),gold);
}
function greenery(b,x,y,z,k,r,set,n=9){
 for(let j=0;j<n;j++){
  const a=TAU*j/n+r()*.4,len=k*(.62+.49*r()),v=len*(.41+r()*.5);
  b.leaf([x,y,z],[cos(a)*v,len*(.23+r()*.56),sin(a)*v],[-sin(a)*v*.313,0,cos(a)*v*.313],pick(r,set),[0,.13*k,0]);
 }
}
const leafColors=['#91ad44','#607e2e','#c0c951','#799f44','#bad763'],pinks=['#ed8393','#ffd4ca','#ffafb8','#ffdee0','#eb929c'];
function canopy(b,extra,x,y,z,k,r,cherry,clusters=21){
 const tones=cherry?pinks:leafColors;
 // A nested scallop of card, split at the centre fold to catch the light.
 for(let j=0;j<3;j++){
  const Y=y+j*.255*k,R=k*(1.08-.188*j),count=18;
  const pts=Array.from({length:count},(_,i)=>{
   let a=i*TAU/count+j*.31,d=R*(i%2?.86:1.07)*(.92+.16*r());return [x+cos(a)*d,Y+(.08+r()*.12)*k,z+sin(a)*d*.85]
  });
  const col=(cherry?['#c25776','#e6889f','#ffc2c5']:['#456529','#88aa42','#b5cd48'])[j];
  for(let i=0;i<count;i++){
   const p=pts[i],q=pts[(i+1)%count],low=([a,b,c])=>[a,b-.056,c];
   b.face([[x,Y+.47*k,z],p,q],col,[1.11,.84,.92]);b.face([p,q,low(q),low(p)],col,.69);
  }
 }
 for(let j=0;j<clusters;j++){
  const a=TAU*j/clusters,d=(.25+.73*r())*k,X=x+d*cos(a),Y=y+.99*k-.66*d,Z=z+d*sin(a)*.86;
  if(cherry)daisy(j%2?b:extra,X,Y,Z,.263*k,pick(r,tones),a,.54+.87*r());
  else greenery(j%2?b:extra,X,Y-.08*k,Z,k*.42,r,tones,5);
 }
}
function tree(b,e,shadow,x,z,k,r,sakura=false){
 b.rod([x,0,z],[x+.169*k,1.48*k,z],.259*k,wood,7,.169*k);
 shadow.stamp(x+.26,.023,z,1.45*k,.87*k);
 const offsets=[[-1.12,2.55,.061,1.17],[.893,2.84,-.43,1.18],[-.162,3.47,-.36,1.34],[.14,2.71,.71,.97]];
 for(let j=0;j<4;j++){
  const [dx,dy,dz,s]=offsets[j],X=x+dx*k,Y=dy*k,Z=z+dz*k;
  b.rod([x+.169*k,1.44*k,z],[X,Y+.076,Z],.142*k,wood,6,.085*k);
  canopy(b,e,X,Y,Z,k*s,r,sakura);
 }
}
function planter(b,e,shadow,x,z,k,r,pot='#b76b42'){
 b.tube(x,.01,z,[[0,.258*k],[.46*k,.373*k],[.515*k,.399*k],[.6*k,.399*k]],[pot,dark,toast],9);
 greenery(b,x,k*.56,z,k*.673,r,leafColors,10);
 for(let i=0;i<4;i++)daisy(e,x+(.5-r())*.74*k,k*(.827+.244*r()),z+.15*k,k*(.12+r()*.08),pick(r,['#ffedc3','#ffc454','#fff4cc']),i,.41);
 shadow.stamp(x+.108,.02,z,.65*k,.46*k);
}

export {daisy,greenery,tree,planter,leafColors,pinks};

// Smaller forked trees leave a gap under the crowns for a street-level view.
// Use the same folded canopy as the full-size trees, with fewer flower clusters.
export function laneTree({b,e,sh},x,z,r,cherry){
 const lean=x<0?-.15:.15,h=1.22+r()*.17;
 const fork=[x+lean,h,z-.06];
 b.rod([x,0,z],[x-lean*.46,.56,z],.155,wood,7,.127);
 b.rod([x-lean*.46,.51,z],fork,.13,wood,7,.094);
 for(const [dx,dy,dz,k] of [[-.52,.39,.03,.63],[.53,.54,-.12,.62],[.04,.85,.08,.74]]){
  const tip=[x+dx+lean,h+dy,z+dz];
  b.rod(fork,tip,.078,wood,6,.04);
  canopy(b,e,...tip,k,r,cherry,8);
 }
 sh.stamp(x+lean,.022,z,1.26,.78);
}

export function mossBed({b,e,sh},x,z,r,flower){
 b.tube(x,.014,z,[[0,.81,.49],[.094,.74,.45],[.19,.44,.27]],['#638048','#91ae57'],9,.26);
 for(const side of [-1,1]){
  const a=x+side*.43;
  b.tube(a,.09,z-.12,[[0,.29,.24],[.21,.24,.2],[.29,.14,.11,.04]],['#82796c','#b6ada0'],6,r());
  greenery(b,a,.14,z+.14,.46,r,leafColors,7);
  daisy(b,a,.41,z+.26,.173,flower,side*.55,.65);
  daisy(e,a+side*.2,.31,z+.16,.124,'#fff2cc',side,.8);
 }
 sh.stamp(x,.02,z,.99,.62);
}

export function waterBasin({b},x,z){
 // Low stone basin with a hollow bamboo spout and two glints on the water.
 b.tube(x,.15,z,[[0,.28],[.31,.44],[.43,.42],[.43,.34],[.33,.31]],
  ['#807562','#9e927d','#cebea0','#6c675b'],9);
 b.tube(x,.49,z,[[0,.32],[.018,.32]],'#67b5ad',9);
 for(const u of [-.11,.09])b.rod([x+u-.07,.514,z+u],[x+u+.07,.514,z+u],.012,'#d9f8e8',4);
 b.rod([x,.07,z-.41],[x,.99,z-.41],.083,'#8a9142',7);
 b.rod([x,.94,z-.48],[x,.86,z-.05],.08,'#cec071',7);
 b.rod([x,.86,z-.05],[x,.856,z-.037],.052,'#544825',7);
 b.rod([x,.815,z-.04],[x,.51,z-.02],.016,'#a0e1db',4);
}
