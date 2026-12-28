import {Sheets,pivot,sin,cos} from '../paper.js';

export function koi(scene,m,{x,z,y=-.16,color='#ed5a31',phase=0,rx=1.123,rz=4.2,speed=.36}){
  const g=pivot(scene),body=new Sheets();
  body.leaf([0,0,-.473],[0,0,1.01],[.221,0,0],'#ffdf92',[0,.059,0]);
  body.leaf([0,.05,-.167],[0,.013,.543],[.172,0,0],color,[0,.031,0]);
  for(const s of [-1,1])body.leaf([0,0,-.334],[s*.23,.03,-.418],[s*.099,0,.143],'#f2743c');
  body.mesh(g,m.card,false);
  const animate=t=>{
   const u=t*speed+phase;
   g.position.set(x+sin(u)*rx,y,z+cos(u)*rz);
   g.rotation.y=Math.atan2(rx*cos(u),-rz*sin(u));
  };
  animate(0);
  return {root:g,animate};
}

// A standing sika deer, built directly into the street's static buffers.
export function deer({b,sh},{x,z,size:s=1,antlers=false}){
 const p=(u,y,v)=>[x+s*u,s*y,z+s*v],coat='#bd7139',hoof='#482c27',milk='#ffedbe';
 const rod=(a,c,r,color,end=r)=>b.rod(p(...a),p(...c),r*s,color,6,end*s);
 const oval=(u,y,v,w,h,d,color)=>b.tube(...p(u,y,v),
  [[-h*s,.49*w*s,.49*d*s],[0,w*s,d*s],[h*s,.56*w*s,.56*d*s]],color,8);
 sh.stamp(x,.021,z,s*1.17,s*.61);
 oval(0,.87,0,.75,.39,.37,coat);
 oval(-.68,.93,0,.16,.18,.16,milk);
 rod([.41,.88,0],[.69,1.48,.08],.31,coat,.188);
 oval(.704,1.51,.106,.322,.33,.312,coat);
 oval(.91,1.43,.262,.241,.174,.19,milk);
 oval(1.057,1.484,.358,.101,.082,.107,hoof);
 for(const side of [-1,1]){
  for(const l of [-1,1]){
   const a=.41*l+side*.061;
   rod([a,.746,.195*side],[a+.045,.106,.196*side],.102,coat,.047);
   rod([a+.04,.021,.196*side],[a+.051,.141,.196*side],.082,hoof,.06);
  }
  oval(.783,1.589,.107+side*.285,.062,.081,.047,hoof);
  b.leaf(p(.61,1.67,side*.182+.11),[-.28*s,.32*s,side*.32*s],[.14*s,.1*s,0],coat);
  for(let j=-1;j<=1;j++)oval(.29*j,1.024,side*.297,.073,.055,.043,milk);
  if(antlers){
   rod([.66,1.73,side*.13],[.49,2.26,side*.283],.056,hoof,.023);
   rod([.568,2,side*.21],[.796,2.21,side*.25],.042,hoof,.016);
  }
 }
}
