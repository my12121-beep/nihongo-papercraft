import * as T from 'three';
import {paperSheet, rng} from './vendor/paperkit-2d.js';
import {paperMaterial,paperLights,PAPER_LIGHT} from './vendor/paperkit-3d.js';
export const TAU=Math.PI*2, {sin,cos,PI}=Math;
export const pick=(r,a)=>a[Math.floor(r()*a.length)];
export {T,rng};
const clamp=T.MathUtils.clamp;
const tintCache=new Map();
function ink(color) {
 if(!tintCache.has(color))tintCache.set(color,new T.Color(color));
 return tintCache.get(color);
}
export function light(scene,renderer) {
 const mats={};
 const stock=paperSheet({size:256,color:'#f6f4f0',seed:359,fibres:1.55,mottle:.056,grain:.052,tooth:.058,inclusions:2});
 const map=new T.CanvasTexture(stock);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
 mats.card=paperMaterial({map,vertexColors:true,side:T.DoubleSide});
 PAPER_LIGHT.leak.value.set('#ad6a39');PAPER_LIGHT.wrap.value=.29;
 const lights=paperLights(scene,{key:'#fff8ee',keyIntensity:2.78,keyDir:[-.84,1.18,.64],fill:'#ffeedd',fillIntensity:1.03,fillDir:[.5,.45,1],sky:'#f0f7ff',ground:'#f2d0af',skyIntensity:1.15,shadowExtent:16,distance:36,mapSize:1536,target:new T.Vector3(1.4,0,0)});
 lights.key.shadow.normalBias=.027;lights.key.shadow.bias=-.00018;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 // On low-power devices do not sample a PCF shadow on every sheet. Evaluate matte wrap light
 // per vertex, preserving cut edges, shared paper fibres and painted contact shadows.
 mats.quick=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide});
 mats.quick.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>', [
   '#include <color_vertex>',
   'vec3 faceN = normalMatrix * normal;',
   'if (faceN.z < 0.0) faceN *= -1.0;',
   'vec3 sunDir = mat3(viewMatrix) * normalize(vec3(-.84,1.18,.64));',
   'float wrap = max(0.0, (dot(faceN,sunDir) + .29)/1.29);',
   'float fill = max(0.0, dot(faceN,mat3(viewMatrix)*normalize(vec3(.5,.45,1.0))));',
   'vColor.rgb *= vec3(.48,.449,.416) + wrap*vec3(.587,.533,.494) + fill*vec3(.198,.176,.161);'
  ].join('\n'));
 };
 mats.shade=new T.MeshBasicMaterial({map:print(128,128,(c,w,h)=>{
 const g=c.createRadialGradient(64,64,0,64,64,63);
 g.addColorStop(0,'rgba(75,30,7,.67)');g.addColorStop(.55,'rgba(94,42,11,.401)');g.addColorStop(1,'rgba(99,60,23,0)');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 }),transparent:true,depthWrite:false,side:T.DoubleSide});
 return mats;
}
export function print(w,h,draw){
 const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;
 const g=sheet.getContext('2d');draw(g,w,h);
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 return map;
}
export function printMat(w,h,draw){
 const mat=paperMaterial({map:print(w,h,draw),side:T.DoubleSide,alphaTest:.42});return mat;
}
export function pivot(parent,x=0,y=0,z=0,yaw=0){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);o.rotation.y=yaw;return o;
}
export function panel(parent,mat,x,y,z,w,h,tilt=0,yaw=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);
 m.position.set(x,y,z);m.rotation.set(tilt,yaw,0,'YXZ');m.receiveShadow=true;parent.add(m);return m;
}
// Fold the surfaces once into indexed buffers. Repeated prints share the stock's material and UV scale.
export class Sheets {
 constructor(){this.p=[];this.c=[];this.uv=[];this.idx=[];}
 face(pts,col,brightness=1,uv=null) {
  const idx=this.p.length/3,c=ink(col);
  const a=pts[0],b=pts[1],d=pts[2],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],
        vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2],
        nx=Math.abs(uy*vz-uz*vy),ny=Math.abs(uz*vx-ux*vz),nz=Math.abs(ux*vy-uy*vx);
  for(let i=0;i<pts.length;i++) {
   const [x,y,z]=pts[i];this.p.push(x,y,z);
   const k=Array.isArray(brightness)?brightness[i]:brightness;
   this.c.push(c.r*k,c.g*k,c.b*k);
   if(uv)this.uv.push(...uv[i]);else this.uv.push((nx>ny&&nx>nz?z:x)/4.1,(ny>nz&&ny>=nx?z:y)/4.1);
   if(i>=2)this.idx.push(idx,idx+i-1,idx+i);
  }
  return this;
 }
 // Straight strips of folded cardboard. The cut edge is darker than the sunlit front.
 box(x,y,z,w,h,d,col,k=1){
  const X=x+w/2,Y=y+h/2,Z=z+d/2;
  x-=w/2;y-=h/2;z-=d/2;
  const a=[x,y,Z],b=[X,y,Z],c=[X,Y,Z],e=[x,Y,Z],f=[x,y,z],g=[X,y,z],i=[X,Y,z],j=[x,Y,z];
  this.face([a,b,c,e],col,[k*.82,k*.84,k,k*1.06]).face([g,f,j,i],col,k*.88);
  this.face([b,g,i,c],col,k*.78).face([f,a,e,j],col,k*.9).face([e,c,i,j],col,k*1.04).face([f,g,b,a],col,k*.65);
  return this;
 }
 // A folded tube with end caps; sections are [height, radius x, radius z, optional dx, optional dz].
 tube(x,y,z,rows,col,n=10,phase=0){
  let prev;
  for(let j=0;j<rows.length;j++){
   const [dy,rx,rz=rx,dx=0,dz=0]=rows[j],ring=[];
   for(let i=0;i<n;i++){
    const t=TAU*(i+.5)/n+phase;ring.push([x+dx+rx*sin(t),y+dy,z+dz+rz*cos(t)]);
   }
   if(j===0)this.face([...ring].reverse(),Array.isArray(col)?col[0]:col,.7);
   else {
    const c=Array.isArray(col)?col[j-1]:col;
    for(let i=0;i<n;i++){const b=(i+1)%n;
     this.face([prev[i],prev[b],ring[b],ring[i]],c,[.87,.87,1,1]);
    }
    if(j===rows.length-1)this.face(ring,c,1.04);
   }
   prev=ring;
  }
  return this;
 }
 rod(a,b,r,col,n=6,r2=r){
  const start=new T.Vector3(...a),v=new T.Vector3(...b).sub(start).normalize();
  const u=new T.Vector3(Math.abs(v.x)<.8?1:0,Math.abs(v.x)<.8?0:1,0).cross(v).normalize();
  const w=v.clone().cross(u);
  const rings=[a,b].map((p,j)=>Array.from({length:n},(_,i)=>{
   const t=i*TAU/n,s=j?r2:r;return p.map((k,l)=>k+s*(u.getComponent(l)*cos(t)+w.getComponent(l)*sin(t)));
  }));
  for(let i=0;i<n;i++){const h=(i+1)%n;this.face([rings[0][i],rings[0][h],rings[1][h],rings[1][i]],col)}
  this.face(rings[1],col);this.face(rings[0].reverse(),col,.84);return this;
 }
 stamp(x,y,z,w,d){return this.face([[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d]],'#ffffff',1,[[0,0],[1,0],[1,1],[0,1]])}
 // Lens-shaped paper cut, folded along a centre vein. The basis is two arbitrary 3D vectors.
 leaf(a,v,u,col,ridge=[0,.04,.02]){
  const at=(t,s=0,b=0)=>a.map((k,i)=>k+t*v[i]+s*u[i]+b*ridge[i]);
  const m=at(.5,0,1),l=at(.48,-1),r=at(.48,1),tip=at(1);
  this.face([a,l,tip,m],col,[.72,.96,1.15,.96]).face([a,m,tip,r],col,[.76,.86,1.02,.82]);
  return this;
 }
 // Partition the immutable surfaces into narrow districts. One vertex upload, one index per triangle.
 tiles(parent,material,cast=true){
  const root=pivot(parent),bins=new Map(),point=new T.Vector3();
  const shared={position:new T.Float32BufferAttribute(this.p,3),color:new T.Float32BufferAttribute(this.c,3),uv:new T.Float32BufferAttribute(this.uv,2)};
  const merged=new T.BufferGeometry();
  merged.setAttribute('position',shared.position);merged.setIndex(this.idx);merged.computeVertexNormals();
  shared.normal=merged.attributes.normal;
  for(let i=0;i<this.idx.length;i+=3) {
   const a=this.idx[i],b=this.idx[i+1],c=this.idx[i+2];
   const x=(this.p[a*3]+this.p[b*3]+this.p[c*3])/3;
   const z=(this.p[a*3+2]+this.p[b*3+2]+this.p[c*3+2])/3;
   const k=Math.floor((x+2)/4.5)*100+(z< -7?-1:z>6?1:0);
   let bin=bins.get(k);
   if(!bin){bin={box:new T.Box3(),ids:[]};bins.set(k,bin)}
   for(let h=i;h<i+3;h++){
    const ix=this.idx[h];bin.box.expandByPoint(point.fromArray(this.p,3*ix));bin.ids.push(ix);
   }
  }
  for(const {box,ids} of bins.values()){
   const g=new T.BufferGeometry();
   for(const name in shared)g.setAttribute(name,shared[name]);
   g.setIndex(ids);g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere());
   const tile=new T.Mesh(g,material);tile.castShadow=cast;tile.receiveShadow=true;root.add(tile);
  }
  return root;
 }
 mesh(parent,material,cast=true,receive=true) {
  const g=new T.BufferGeometry();
  for(const [name,arr,size] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
  g.setIndex(this.idx);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.Mesh(g,material);m.castShadow=cast;m.receiveShadow=receive;parent.add(m);return m;
 }
}
export function sprig(b,x,y,z,s,col='#fff3cf'){
 b.rod([x-.07*s,y-.34*s,z],[x+.03*s,y+.26*s,z],s*.017,col,5);
 for(const sign of [-1,1])b.leaf([x,y-.13*s,z],[.35*s*sign,.27*s,0],[-sign*.06*s,.085*s,0],col,[0,0,.018]);
 b.leaf([x,y+.035*s,z],[.13*s,.38*s,0],[-.075*s,.035*s,0],col,[0,0,.024]);
}
export function tagCard(mats,parent,{word='煎茶',reading='せんちゃ'}={}){
 const g=pivot(parent),b=new Sheets();
 b.box(0,.62,0,1.64,1.24,.061,'#ae7544');
 b.box(0,.64,.041,1.6,1.17,.032,'#ffeabe');
 b.box(.04,1.31,.1,.15,.39,.11,'#b8814a').box(.015,1.33,.16,.126,.39,.029,'#f5c376');
 b.box(.02,1.25,.18,.138,.046,.015,'#5d4830');b.mesh(g,mats.card,false);
 const a=printMat(512,352,(c,w,h)=>{
  c.fillStyle='#ffefcb';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#422914';
  c.font='600 78px "Hiragino Mincho ProN","Yu Mincho",serif';const suffix=word.match(/[ぁ-ん]+$/)?.[0]||'';
  const prefix=word.match(/^[ぁ-ん]+/)?.[0]||'';
  const kana=reading.slice(prefix.length,reading.length-suffix.length);
  c.fillText(kana,256+121*(prefix.length-suffix.length),95,word.length===2&&(suffix||prefix)?224:486);
  c.font='bold 209px "Hiragino Mincho ProN","Yu Mincho",serif';c.fillText(word,256,reading?296:245,486);
 });
 panel(g,a,0,.62,.063,1.52,1.06);
 return g;
}
export function angleCamera(camera,x,y,z,half,aspect,yaw=.21){
 const pitch=40.5*PI/180;
 camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
 camera.position.set(x+sin(yaw)*cos(pitch)*32,y+sin(pitch)*32,z+cos(yaw)*cos(pitch)*32);
 camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
