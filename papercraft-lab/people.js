import {T,Sheets,PI,TAU,sin,cos,pivot,panel,printMat,sprig} from './paper.js';

// A printed, folded shell, with a raised cover sheet and a visible edge along the cut.
function die(b,outline,z,depth,face,edge){
 const A=outline.map(([x,y])=>[x,y,z]),B=outline.map(([x,y])=>[x,y,z-depth]);
 // A fan about the centre is valid for these star-shaped panels.
 const c=A.reduce((s,a)=>s.map((n,i)=>n+a[i]/A.length),[0,0,0]);
 for(let i=0;i<A.length;i++){
  const j=(i+1)%A.length;
  b.face([c,A[i],A[j]],face,[1.06,.97,.97]).face([A[i],B[i],B[j],A[j]],edge);
 }
 b.face(B.reverse(),edge);
}
function oval(b,x,y,z,w,h,d,col,edge,n=18){
 die(b,Array.from({length:n},(_,i)=>[x+w*cos(i*TAU/n),y+h*sin(i*TAU/n)]),z,d,col,edge);
}
function expression(smile){
 return printMat(384,320,(c,w,h)=>{
  const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
  const path=(d,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.stroke(new Path2D(d))};
  const dark='#382021';
  for(let i=0;i<2;i++){
   c.save();if(i){c.translate(w,0);c.scale(-1,1)}
   path('M 71 53 Q 105 33 131 52','#5a3026',10);
   if(smile){path('M 63 143 Q 93 89 130 141',dark,16);path('M 73 127 l -15 -9',dark,9)}
   else{
    ellipse(101,129,34,47,'#fffae2');ellipse(106,130,27,43,dark);ellipse(105,141,20,27,'#784131');ellipse(109,125,19,30,dark);ellipse(98,111,10,12,'#fffdf3');ellipse(117,142,6,6,'#fffdeb');
    path('M 65 106 Q 88 66 131 101 M 72 98 l -13 -14',dark,10);
   }
   ellipse(57,195,35,19,'#ef8c7c');
   path('M 48 193 l 5 -7 M 61 195 l 6 -8','#ffd0a0',4);c.restore();
  }
  path('M 186 173 q -7 12 9 12','#bf6541',6);
  if(smile){c.fillStyle='#8b3927';c.fill(new Path2D('M 131 216 Q 197 229 252 213 C 250 291 146 300 131 216'));ellipse(196,259,34,15,'#fc8270')}
  else path('M 151 227 Q 190 264 233 220','#812d25',11);
 });
}
// Fixed parts of stationary paper dolls share one indexed buffer with the coat.
function attach(target,part,joint){
 joint.updateMatrix();
 const point=new T.Vector3(),base=target.p.length/3;
 for(let i=0;i<part.p.length;i+=3){
  point.fromArray(part.p,i).applyMatrix4(joint.matrix);
  target.p.push(point.x,point.y,point.z);
 }
 target.c.push(...part.c);target.uv.push(...part.uv);
 for(const ix of part.idx)target.idx.push(base+ix);
}
function hair(b,lady,colors,skin,style){
 const [dark,mid,rind]=colors??(lady?['#462928','#5c3731','#341f1a']:['#622e22','#854029','#4f281f']);
 // Bangs and side locks are individual tapered, rolled strips, stacked above the printed face.
 if(style==='long')oval(b,0,-.34,-.19,.59,.65,.33,dark,rind);
 oval(b,0,.097,.29,.612,.57,.615,dark,rind);
 oval(b,0,.117,.345,.58,.524,.083,mid,dark);
 if(lady){
  oval(b,.26,.58,-.14,.317,.275,.285,dark,rind);
  for(let i=0;i<4;i++)oval(b,.115+i*.095,.612,-.11+i*.007,.12,.227-.015*i,.035,i%2?mid:dark,rind,11);
  oval(b,.426,.47,.015,.156,.081,.20,'#f6bb50','#ac652f',10);
 }else{
  if(style!=='short')oval(b,0,-.12,.085,.626,.445,.499,dark,rind);
  for(const s of [-1,1])oval(b,s*.466,-.178,.405,.169,style==='short'?.19:.338,.48,mid,dark,13);
 }
 for(const s of [-1,1]){
  oval(b,.499*s,-.109,.42,.104,.137,.113,'#f3ad83','#a35738',12);
  oval(b,.498*s,-.228,.445,.036,.04,.028,'#ffc34f','#a86d36',8);
 }
 oval(b,0,-.041,.418,.488,.462,.11,skin??'#ffd0a0','#e19a72',24);
 // Scalloped fringe cut above the eyes, with two lighter strips of printed hair.
 for(const s of [-1,1]){
  const q=(x,y)=>[(s===-1?-.15:.07)+x*s,y];
  const pts=s===-1?[[-.24,.505],[-.14,.575],[.08,.545],[.286,.433],[.388,.205],[.362,-.074],[.31,.078],[.212,.157],[.05,.25],[-.12,.304],[-.244,.321]]:
   [[-.09,.55],[.099,.583],[.295,.455],[.451,.24],[.483,.084],[.417,-.155],[.369,.077],[.204,.144],[.055,.262],[-.027,.322]];
  die(b,pts.map(v=>q(...v)),.46,.051,mid,rind);
  b.leaf([...q(-.04,.448),.47],[s*.297,-.176,0],[.02*s,.022,0],lady?'#805044':'#bc7042',[0,0,.005]);
 }
}
// Clothing, hair silhouette and expression can be mixed independently.
export function person(scene,mats,options={}){
 const style=typeof options==='boolean'?{outfit:options?'apron':'backpack'}:options;
 const lady=style.outfit==='apron',bun=style.bun??lady;
 const root=pivot(scene),torso=pivot(root),head=pivot(torso,0,1.89,0),b=new Sheets(),h=new Sheets();
 const dye=style.coat??(lady?'#a65c36':'#e8533b'),trim=style.trim??(lady?'#7b3e26':'#b43223');
 const linen=style.linen??'#ffedc9',gold='#f1b758',leather='#824631',pack=style.pack??'#368779';
 hair(h,bun,style.hair,style.skin,style.hairstyle);
 if(style.hat==='cap'){
  const color=style.hatColor??'#274769';
  h.tube(0,.358,0,[[0,.698,.495],[.12,.688,.502],[.336,.521,.411],[.396,.202,.244]],color,14);
  h.tube(0,.371,.34,[[0,.59,.377],[.056,.59,.377]],color,12);
  oval(h,0,.532,.511,.101,.096,.041,gold,'#723529',8);
 }else if(style.hat==='wrap'){
  h.tube(0,.32,0,[[0,.663,.518],[.115,.667,.517]],linen,16);
  for(const side of [-1,1])h.leaf([.44,.371,.47],[.211*side,.266,0],[.102,-.042*side,0],linen);
 }else if(style.hat==='flower'){
  for(let i=0;i<5;i++)oval(h,-.437+.116*sin(TAU*i/5),.253+.116*cos(TAU*i/5),.486,.085,.093,.04,'#ff9199','#8c382b',9);
  oval(h,-.437,.253,.511,.067,.067,.048,gold,'#a65a24',8);
 }
 h.mesh(head,mats.card,false);head.rotation.x=-.265;
 const face=style.face??expression(style.smile??lady);
 panel(head,face,0,-.1,.43,.802,.656);
 // Under-layer, flared coat, overlap collar, folded belt and pocket.
 b.tube(0,.34,0,lady?[[0,.433,.303],[.05,.448,.31],[.46,.345,.26]]:[[.27,.32,.20],[.48,.335,.21]],lady?['#64374c','#7d4356']:'#343f41',10);
 b.tube(0,.659,0,[[0,.393,.282],[.07,.401,.291],[.431,.344,.236],[.668,.358,.22],[.793,.195,.17]],[trim,dye,dye,trim],12);
 b.tube(0,1.36,0,[[0,.152],[.193,.162]],'#efad76');
 b.face([[-.19,1.436,.15],[.19,1.436,.15],[0,1.165,.282]],linen);
 b.rod([-.218,1.406,.17],[.071,1.164,.266],.038,lady?'#804736':'#ffd6a5');
 b.rod([.225,1.401,.17],[-.17,1.101,.262],.044,'#fff1c9');
 if(lady){
  b.tube(0,.944,0,[[0,.382,.265],[.144,.374,.26]],linen,12);
  b.face([[-.366,.51,.325],[.366,.51,.325],[.301,1.059,.269],[-.301,1.059,.269]],linen,[.86,.92,1,1]);
  b.face([[.036,.629,.335],[.242,.629,.335],[.234,.794,.316],[.047,.794,.316]],'#d4ab79');
  b.box(.133,.795,.32,.214,.026,.032,'#f9e3b3');
  for(let s of [-1,1])b.leaf([-.006,1.015,.31],[s*.165,.068,.014],[s*.016,-.072,.024],'#f8dba9');
  b.rod([-.006,1.006,.312],[.032,.866,.33],.023,'#ffdfaf');
 }else{
  for(const s of [-1,1]){
   b.rod([s*.271,1.382,-.256],[s*.267,1.36,.203],.051,'#f2c68b');
   b.rod([s*.267,1.36,.203],[s*.225,.917,.259],.048,'#efc092');
   b.box(s*.225,1.077,.281,.114,.078,.036,gold);
  }
  for(let j=0;j<3;j++)oval(b,0,.806+.137*j,.297,.031,.031,.032,'#ffdb95','#a45226',7);
  b.box(0,1.077,-.399,.687,.743,.326,'#285e55').box(0,1.084,-.44,.66,.682,.347,pack);
  b.box(0,1.262,-.631,.663,.277,.065,'#569f8b').box(0,.933,-.649,.429,.231,.106,'#347365');
  for(const s of [-1,1])b.box(s*.196,1.166,-.697,.061,.239,.034,'#f3c98f').box(s*.196,1.121,-.721,.09,.061,.018,gold);
  b.box(0,.916,-.713,.132,.086,.021,'#f4d2a0');
 }
 if(style.accessory==='camera'){
  for(const s of [-1,1])b.rod([s*.245,1.349,.209],[s*.15,1.039,.368],.023,'#392931');
  b.box(0,1.017,.382,.427,.267,.121,'#302633').box(0,1.125,.449,.421,.066,.03,'#cab6a0');
  b.rod([0,1.009,.442],[0,1.009,.501],.106,'#a9aeb0',10);
  b.rod([0,1.009,.5],[0,1.009,.538],.081,'#203444',10);
 }else if(style.accessory==='scarf'||style.accessory==='coat'){
  const wool=style.accessory==='coat'?'#ffcc66':'#cf4737';
  b.tube(0,1.277,0,[[0,.327,.294],[.09,.396,.31],[.182,.307,.271]],wool,12);
  b.box(-.138,1.173,.327,.159,.416,.054,wool);
  for(const y of [.999,1.05])b.box(-.138,y,.357,.16,.024,.011,linen);
 }
 if(!style.stationary)b.mesh(torso,mats.card,false);
 const limbs=[];
 for(const sign of [-1,1]){
  const arm=pivot(torso,.422*sign,1.295,0),leg=pivot(root,.179*sign,.636,0);
  const a=new Sheets(),l=new Sheets();
  a.tube(0,-.476,0,[[0,.135],[.083,.148],[.412,.142],[.506,.108]],[linen,dye,dye],8);
  a.tube(0,-.636,0,[[0,.069,.085],[.066,.103,.112],[.183,.095]],style.skin??'#ffbd87',8);
  l.tube(0,-.513,0,[[0,.116,.131],[.41,.142,.157],[.55,.124,.156]],lady?'#f6dda7':'#34464a',8);
  l.tube(0,-.636,.064,[[0,.141,.208],[.058,.149,.229],[.134,.145,.218],[.208,.118,.148,0,-.056]],[linen,lady?'#64372c':leather,lady?'#f3d9af':'#ad6541'],10);
  if(style.stationary){
   attach(b,l,leg);
   if(lady&&sign>0)a.mesh(arm,mats.card,false);
   else{arm.rotation.set(.135,0,sign*.079);attach(b,a,arm)}
  }else{a.mesh(arm,mats.card,false);l.mesh(leg,mats.card,false)}
  limbs.push({arm,leg,sign});
 }
 if(style.stationary)b.mesh(torso,mats.card,false);
 const shade=new Sheets().stamp(.08,.034,-.046,.814,.405).mesh(root,mats.shade,false,false);
 return {root,head,limbs,face,pose(distance,moving,t,near=false){
  const stride=moving?sin(distance*5.1):0;
  torso.position.y=Math.abs(stride)*.035;
  head.rotation.z=near&&lady?-.095:0;
  head.rotation.x=-.265+(lady&&near?.055*sin(t*2.1):0);
  for(const {arm,leg,sign} of limbs){
   arm.rotation.x=.135+sign*.42*stride+(lady&&sign>0&&near?.81+.08*sin(t*2.4):0);
   arm.rotation.z=sign*(.079+(lady&&sign>0&&near?.42:0));
   leg.rotation.x=-sign*.55*stride;
  }
 },shade};
}
