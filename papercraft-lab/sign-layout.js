import {T} from './paper.js';

// Work in the unrotated game's CSS pixels, including when the phone is locked upright.
export function signLayout(root,camera,container){
 const panel=document.getElementById('objective'),stick=document.getElementById('joystick');
 const signs=root.children.filter(o=>o.isSprite);
 const p=new T.Vector3();
 let last='';
 return ()=>{
  if(!panel||!stick)return;
  const w=container.clientWidth,h=container.clientHeight,left=panel.offsetLeft,top=panel.offsetTop;
  const width=panel.offsetWidth,height=panel.offsetHeight,bottom=stick.offsetTop-6;
  const key=[camera.position.x,camera.position.z,w,h,left,top,width,height,bottom].join(',');
  if(key===last||!w||!h)return;
  last=key;
  camera.updateMatrixWorld();
  const scale=h/(camera.top-camera.bottom);
  const intervals=[];
  for(const sign of signs){
   p.copy(sign.position).project(camera);
   const x=(1+p.x)*w/2,y=(1-p.y)*h/2,rx=scale*sign.scale.x/2,ry=scale*sign.scale.y/2;
   if(x+rx<left-5||x-rx>left+width+5)continue;
   intervals.push([y-ry-6,y+ry+6]);
  }
  const fits=y=>y+height<=bottom&&intervals.every(([a,b])=>y+height<=a||y>=b);
  const slots=[top,Math.round((top+bottom-height)/2),bottom-height];
  let next=slots.find(y=>y>=top&&fits(y));
  if(next===undefined)next=intervals.map(([,b])=>Math.ceil(b)).find(y=>y>=top&&fits(y));
  // Keep all active quest controls reachable on exceptionally short screens.
  const shift=next===undefined?0:next-top;
  panel.style.transform=shift?'translateY('+shift+'px)':'';
 };
}
