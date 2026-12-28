import {sin,pick} from '../paper.js';

export function stoneLane(b,e,r,{rows,inside,stones=['#f4dfbe','#f8e4cc','#f6d6ae','#f4e5c6','#efdbc3','#eecdaa']}){
 // A staggered and bevelled stone lane. No grid or texture slides under the feet.
 for(let j=-12;j<10;j++){
  const z=j*.878;
  for(const [a,c] of rows){
   let x=a-r()*1.1;
   while(x<c-.05){
    const X=Math.min(c,x+.946+1.013*r()),f=Math.max(x,a),u=f+.014,v=X-.014,y=z+.012,Y=z+.865;
    if(X-f>.122&&inside(f,v,z)){
     const w=Math.min(.16,(v-u)*.17);
     const p=[[u+w,y],[v-w,y+.009],[v,y+.101],[v-.01,Y-.11],[v-w,Y],[u+w,Y-.006],[u,Y-.11],[u,y+.11]].map(([x,z])=>[x,.007,z]);
     b.face(p,pick(r,stones),[1,.993,.98,.95,.97,.957,.99,1]);
     if(z>-4&&z<6)e.face([p[0],p[1],[v-w,.014,y+.043],[u+w,.014,y+.041]],'#fff0c8');
    }
    x=X;
   }
  }
 }
}

export function canal(b,e,r,{left,right,entry,exit}){
 for(let j=-14;j<15;j++){
  const u=j*.826,v=u+.816;
  for(const X of [left,right]){
   const y=(u>entry&&u<exit)?.001:.141;
   b.box(X,y-.139,u+.417,.36,.28,.798,pick(r,['#a2886e','#b49979','#917865']));
   e.box(X,y+.009,u+.411,.31,.018,.773,'#d5b08c');
  }
 }
 for(let i=0;i<92;i++){
  const x=left+.221+(right-left-.823)*r(),z=-12+r()*24,W=.13+r()*.684,Y=-.207+r()*.009;
  for(let j=0;j<4;j++){
   const pt=(j,d)=>[x+j*W*.25,Y,z+.057*sin(j*1.9)+d];
   b.face([pt(j,0),pt(j+1,0),pt(j+1,.039),pt(j,.039)],i%3?'#b4ddcc':'#74bcce');
  }
 }
}
