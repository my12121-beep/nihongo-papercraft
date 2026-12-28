import {Sheets,sin,cos,pick} from '../paper.js';
import {pinks} from './garden.js';
export function petalsAt(scene,m,r,x0=0,z0=0){
 const petals=new Sheets();
 for(let j=0;j<12;j++){const x=-10.35+r()*20,z=-3+r()*6;petals.leaf([x,r()*1.61,z],[.149,.052,.052],[-.024,.037,.063],pick(r,pinks));}
 const drift=petals.mesh(scene,m.card,false);
 return (t,fine)=>{
  drift.position.set(x0+.337*sin(t),1.738+1.355*sin(.65*t),z0+.27*cos(t*.623));
  drift.visible=fine;
 };
}
export function steamAt(scene,m,x,y,z){
 const ribbon=new Sheets();
 for(let i=0;i<14;i++){
  const v=(i,d)=>[.102*sin(i*.693)+d,i*.068,0];
  ribbon.face([v(i,0),v(i,.041),v(i+1,.041),v(i+1,0)],'#fff7de');
 }
 const steam=ribbon.mesh(scene,m.card,false,false);
 return t=>{
  steam.position.set(x,y+.055*sin(t*1.8),z);
  steam.rotation.z=.126*sin(t*1.49);
 };
}
