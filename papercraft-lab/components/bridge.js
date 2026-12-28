import {dark,gold,vermilion} from './colors.js';

// Use the same sampled deck for geometry and walking. Even counts put a joint at the crest.
export function archBridge({x,z,half=2.35,halfWidth=1.37,rise=.62,segments=12,rail=vermilion}){
 if(![x,z,half,halfWidth,rise].every(Number.isFinite)||half<=0||halfWidth<=0||rise<0||
    !Number.isInteger(segments)||segments<2||segments%2)throw new RangeError('Invalid arched bridge');
 const bx=i=>x-half+i*2*half/segments;
 const by=i=>rise*(1-(2*i/segments-1)**2);
 const heightAt=(X,Z)=>{
  if(X<bx(0)||X>bx(segments)||Math.abs(Z-z)>halfWidth)return null;
  const q=(X-bx(0))*segments/(2*half),i=Math.max(0,Math.min(segments-1,Math.floor(q)));
  return by(i)+(by(i+1)-by(i))*(q-i);
 };
 const slopeAt=X=>-2*rise*(X-x)/(half*half);
 function install(field){
  field.add({heightAt});
  for(const side of [-1,1]){
   const edge=z+side*halfWidth;
   field.wall(bx(0),edge,bx(segments),edge,{r:.116,name:'栏杆'});
  }
 }
 return Object.freeze({x,z,half,halfWidth,rise,segments,rail,bx,by,heightAt,slopeAt,install});
}
export function crossing(b,extra,shadow,bridge){
 const {z,halfWidth:h,bx,by,segments,rail=vermilion}=bridge;
 for(let i=0;i<segments;i++){
  const x=bx(i),X=bx(i+1),a=by(i),d=by(i+1);
  b.face([[x,a,z+h],[X,d,z+h],[X,d,z-h],[x,a,z-h]],i%2?'#db8b50':'#e69a54',[.79,.94,1,.83]);
  b.face([[x,a+.01,z+h],[x+.032,a+.01,z+h],[x+.032,a+.01,z-h],[x,a+.01,z-h]],dark);
  for(const s of [-1,1]){
   const Z=z+s*h;
   b.face([[x,a,Z],[X,d,Z],[X,d-.21,Z],[x,a-.21,Z]],'#922f20');
   for(const k of [.31,.76])b.rod([x,a+k,Z],[X,d+k,Z],k<.5?.042:.077,rail,6);
   if(i%2===0||i===segments-1){
    const j=i===segments-1?segments:i;
    b.box(bx(j),by(j)+.36,Z,.144,1.074,.149,'#c02d1b');
    b.box(bx(j),by(j)+.913,Z,.188,.064,.181,'#372420');
    extra.tube(bx(j),by(j)+.94,Z,[[0,.083],[.09,.066],[.154,.014]],gold,7);
   }
  }
 }
 shadow.stamp(bridge.x+.47,-.218,z-.48,bridge.half+.8,h+1.31);
}
