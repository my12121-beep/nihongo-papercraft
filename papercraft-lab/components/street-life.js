// Order follows area-one, area-two, area-three. Never derive readings from Chinese labels.
const vocabulary={
 tokyo:[['本','ほん'],['晴れ','はれ'],['団子','だんご'],['雷門','かみなりもん'],['六百円','ろっぴゃくえん'],['手水','ちょうず']],
 kyoto:[['煎茶','せんちゃ'],['石','いし'],['和菓子','わがし'],['静か','しずか'],['扇子','せんす'],['左','ひだり']],
 osaka:[['トマト',''],['定食','ていしょく'],['帽子','ぼうし'],['橋','はし'],['六個','ろっこ'],['川','かわ']],
 nara:[['鹿','しか'],['休憩所','きゅうけいじょ'],['五時','ごじ'],['静か','しずか'],['東','ひがし'],['鹿','しか']],
 hiroshima:[['電車','でんしゃ'],['九時','くじ'],['川','かわ'],['公園','こうえん'],['資料館','しりょうかん'],['橋','はし']],
 fukuoka:[['魚','さかな'],['箱','はこ'],['手紙','てがみ'],['屋台','やたい'],['席','せき'],['道','みち']],
 sapporo:[['雪','ゆき'],['手袋','てぶくろ'],['お茶','おちゃ'],['花','はな'],['北','きた'],['四時','よじ']],
 okinawa:[['お茶','おちゃ'],['風','かぜ'],['海','うみ'],['石','いし'],['屋根','やね'],['景色','けしき']]
};
export function clue(region,feature,sector){
 const ids=region==='tokyo'&&!feature?['east','riverside','market']:['area-one','area-two','area-three'];
 const index=ids.indexOf(sector.id);
 return index<0?null:vocabulary[region]?.[index+(feature?3:0)];
}
const wood='#79412b',ivory='#fff1ce',red='#d33729',blue='#2b6896',gold='#ffc04f',dark='#303744',green='#337767';
const sides=[-1,1];
function fan(b,x,y,z){
 for(let i=-4;i<4;i++){
  const tip=j=>[x+.69*Math.sin(j*.31),y+.69*Math.cos(j*.31),z+(j%2===0?0:.073)];
  b.face([[x,y,z],tip(i),tip(i+1)],i%2?red:gold);
  b.rod([x,y,z],tip(i),.015,wood,4);
 }
 for(let i=-2;i<=2;i++)b.leaf([x,y+.35,z+.085],[.14*Math.sin(i*.72),.14*Math.cos(i*.72),0],[.046,-i*.025,0],red);
}
function merchandise(b,x,y,z,key){
 if(key==='扇子')fan(b,x,y,z);
 else if(key==='本'||key==='海'){
  for(let i=-2;i<=2;i++)b.box(x+i*.183,y+.286,z,.159,.564,.344,[blue,ivory,green,red,gold][i+2]);
  if(key==='海')b.box(x,y+.43,z+.222,.96,.64,.04,ivory).box(x,y+.43,z+.25,.86,.53,.02,'#86dbec').box(x,y+.316,z+.27,.86,.263,.025,blue);
 }else if(key==='手紙'){
  b.box(x,y+.47,z,.68,.94,.52,red).box(x,y+.944,z,.748,.1,.572,red);
  b.box(x,y+.72,z+.265,.49,.093,.036,dark);
  for(const h of [.418,.535])b.box(x,y+h,z+.275,.32,.042,.022,ivory);
  b.box(x,y+.306,z+.275,.045,.196,.022,ivory);
 }else if(key==='手袋'){
  for(const s of sides){
   b.tube(x+.229*s,y,z,[[0,.147,.109],[.12,.147,.112],[.391,.182,.12],[.56,.108,.071]],[ivory,blue,blue],7);
   b.rod([x+.306*s,y+.222,z],[x+.464*s,y+.366,z],.079,blue);
  }
 }else if(key==='魚'||key==='定食'){
  b.leaf([x-.48,y+.29,z],[.864,0,0],[0,.224,0],'#63b0b7',[0,0,.173]);
  b.face([[x+.27,y+.29,z],[x+.56,y+.52,z],[x+.56,y+.066,z]],blue);
  b.box(x-.25,y+.344,z+.12,.078,.078,.057,dark);
 }else if(key==='お茶'||key==='屋台'){
  b.tube(x,y,z,[[0,.19],[.08,.19],[.37,.354],[.43,.362]],[green,ivory,red]);
  b.tube(x,y+.43,z,[[0,.312],[.02,.32]],key==='屋台'?gold:green);
 }else if(key==='晴れ'||key==='雪'||key==='風'){
  if(key==='晴れ')b.rod([x,y+.426,z],[x,y+.426,z+.094],.256,gold,10);
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,dx=Math.sin(a),dy=Math.cos(a);
   if(key==='風')b.face([[x,y+.418,z],[x+.403*dx,y+.418+.403*dy,z],[x+.309*dx-.174*dy,y+.418+.309*dy+.174*dx,z]],j%2?blue:gold);
   else b.rod([x,y+.426,z],[x+dx*.414,y+.426+dy*.414,z],.029,key==='雪'?blue:gold,5);
  }
 }else if(key==='電車'){
  b.box(x,y+.237,z,1,.448,.48,green).box(x,y+.29,z+.25,.99,.21,.045,ivory);
  for(let j=-2;j<=2;j++)b.box(x+j*.194,y+.29,z+.285,.144,.152,.038,blue);
 }else if(key==='席'){
  b.box(x,y+.27,z,.748,.11,.42,red).box(x,y+.53,z-.183,.719,.347,.077,wood);
  for(const s of sides)b.box(x+s*.26,y+.116,z,.078,.254,.286,wood);
 }else if(key==='石'){
  for(const s of sides)b.box(x+s*.239,y+.132,z,.449,.26,.412,'#807867');
  b.box(x,y+.399,z,.597,.233,.415,'#a09884');
 }else if(key==='帽子'){
  b.tube(x,y,z,[[0,.44],[.06,.44],[.067,.32],[.32,.255]],[red,dark,red]);
 }else if(key==='箱'){
  b.box(x,y+.25,z,.78,.5,.48,'#eead63').box(x,y+.25,z,.125,.51,.49,red).box(x,y+.25,z,.79,.09,.5,red);
 }else if(key==='屋根'){
  for(let j=-2;j<=2;j++)b.rod([x+j*.2,y+.09,z+.22],[x+j*.2,y+.53,z-.21],.111,red,7);
 }else if(key==='花'){
  for(let j=-2;j<=2;j++){
   b.rod([x,y,z],[x+j*.18,y+.67,z],.03,green);
   b.tube(x+j*.18,y+.46,z,[[0,.078],[.24,.094],[.38,.037]],'#9360c3',6);
  }
 }else if(['六個','団子','和菓子','トマト'].includes(key)){
  for(const s of key==='六個'?sides:[0])for(let j=-1;j<=1;j++){
   b.tube(x+j*.34,y,z+s*.139,[[0,.09],[.128,.163],[.26,.099]],key==='六個'?'#bb642b':key==='トマト'?red:['#94b353',ivory,'#f89b9b'][j+1],7);
  }
 }else return false;
 return true;
}
export function displayClue(kit,x,z,word){
 const {b,sh}=kit;
 sh.stamp(x,.024,z,1.38,.71);
 b.box(x,.38,z,.861,.76,.423,wood).box(x,.782,z,1.234,.125,.632,'#cd9356');
 if(!merchandise(b,x,.85,z,word)){
  if(word.endsWith('時'))dial(b,x,1.32,z,.46,Number({'五時':5,'九時':9,'四時':4}[word]));
  else if(word==='鹿')kit.add({type:'deer',x,z:z+.63,size:.64,antlers:true});
  else if(['川','橋','道','東','北','左','休憩所','景色'].includes(word)){
   b.box(x,1.239,z,1.05,.799,.086,ivory);
   b.rod([x-.443,1.014,z+.057],[x+.374,1.48,z+.057],.062,blue,4);
   b.rod([x-.354,1.531,z+.073],[x+.326,1.069,z+.073],.034,red,4);
  }else kit.add({type:'planter',x:x-.39,z:z+.23,size:.72});
 }
}
export function specialty(kit,sector,x,z,word){
 if(!/店|摊|铺|工房|屋台|书|饮|伴手礼|邮局|食堂/.test(sector.name))return false;
 const {b,sh}=kit;
 const cloth=['扇子','手紙','六個','屋根','和菓子'].includes(word)?red:word==='魚'?blue:green;
 sh.stamp(x,.024,z,3.21,1.87);
 b.box(x,1.18,z-.82,4.29,2.36,.17,wood).box(x,.469,z+.39,4.32,.93,1.21,wood);
 b.box(x,.975,z+.39,4.5,.127,1.29,'#eab46e');
 for(const s of sides)b.box(x+s*2.075,1.22,z+.86,.14,2.44,.14,wood);
 for(let j=-4;j<=4;j++){
  const u=x+j*.49;
  b.face([[u-.245,2.24,z+1.18],[u+.245,2.24,z+1.18],[u+.245,3.19,z-1],[u-.245,3.19,z-1]],j%3?cloth:ivory);
  b.box(u,2.066,z+1.18,.465,.35,.048,j%3?cloth:ivory);
 }
 for(let j=-1;j<=1;j++)if(!merchandise(b,x+j*1.29,1.048,z+.39,word))
  b.tube(x+j*1.29,1.04,z+.39,[[0,.23],[.31,.37]],ivory);
 return true;
}
function dial(b,x,y,z,r,h){
 b.rod([x,y,z],[x,y,z+.088],r,dark,16);
 b.rod([x,y,z+.088],[x,y,z+.12],r*.885,ivory,16);
 for(let i=0;i<12;i++){
  const a=Math.PI*i/6;
  b.box(x+Math.sin(a)*r*.736,y+Math.cos(a)*r*.736,z+.132,r*.094,r*.094,.027,dark);
 }
 b.rod([x,y,z+.155],[x,y+r*.59,z+.155],r*.046,dark);
 b.rod([x,y,z+.159],[x+r*.435*Math.sin(h*Math.PI/6),y+r*.435*Math.cos(h*Math.PI/6),z+.159],r*.07,red);
}

export function landmark(kit,region,feature,wall){
 const {b,e,sh}=kit,z=-13;
 if(region==='sapporo'){
  b.box(0,1.84,z,5.1,3.67,2.4,ivory);
  for(const s of sides){
   b.face([[-2.82,3.62,z+1.54*s],[2.82,3.62,z+1.54*s],[2.82,4.8,z],[-2.82,4.8,z]],'#eef9ff');
   for(const x of [1.08,1.96])for(const y of [.99,2.57]){
    b.box(s*x,y,z+1.22,.64,1.13,.086,wood).box(s*x,y,z+1.28,.51,.937,.05,'#72a6b4');
    b.box(s*x,y,z+1.32,.062,.94,.05,ivory).box(s*x,y,z+1.32,.56,.079,.05,ivory);
   }
  }
  b.box(0,1.05,z+1.31,1.18,2.1,.27,wood);
  b.box(0,4.61,z+.67,1.805,2.56,1.71,ivory);
  for(let j=0;j<8;j++)e.box(0,3.62+j*.29,z+1.54,1.805,.038,.037,'#c09564');
  dial(b,0,4.86,z+1.58,.808,10);
  b.tube(0,5.85,z+.67,[[0,1.67],[.14,1.59],[1.14,.166],[1.31,.123]],[red,'#f1fbff',red],4);
  b.rod([0,7.1,z+.67],[0,7.52,z+.67],.046,gold);
  wall(0,z+.17,2.55,1.37);
 }else if(!feature&&(region==='tokyo'||region==='hiroshima')){
  const paint=region==='tokyo'?'#206d63':'#bc4834';
  for(const s of sides){
   b.box(0,.054,z+.65*s,14,.092,.101,dark);
   for(const u of [1.83,2.53])b.rod([s*u,.402,z+.64],[s*u,.402,z+.966],.315,dark,10);
   b.box(3.46*s,1.55,z,.12,2.16,1.94,paint);
   b.box(3.54*s,1.93,z,.09,.968,1.66,blue);
   b.box(3.59*s,1.03,z+.52,.062,.24,.312,gold);
   b.box(s*2.498,1.54,z+.988,1.033,2.04,.086,paint);
   for(const j of [.268,.757])b.box(s*(1.99+j),1.977,z+1.048,.392,.87,.069,'#d1ede9');
  }
  b.box(0,1.6,z,6.87,2.118,1.91,ivory).box(0,.96,z,6.91,.458,1.97,paint);
  for(let j=-2;j<=2;j++)b.box(j*.764,1.97,z+.979,.666,.927,.106,'#457684');
  b.box(0,2.71,z,7.175,.23,2.14,'#57717b');
  for(const s of sides)b.rod([0,2.8,z],[s*.82,3.336,z],.043,dark).rod([s*.82,3.336,z],[0,3.819,z],.043,dark);
  b.box(0,3.836,z,1.46,.078,.146,dark);
  for(let j=-7;j<=7;j++)b.box(j*.91,.036,z,.175,.06,1.92,wood);
  wall(0,z,3.59,1.09);
 }else if((region==='kyoto'&&!feature)||(region==='okinawa'&&feature)){
  const island=region==='okinawa';
  for(const s of sides){
   b.tube(2.11*s,0,z,[[0,.421],[.49,.421],[.54,.331],[3.962,.269]],[dark,ivory,red],8);
   wall(2.11*s,z,.43,.43);
   if(island)for(let j=0;j<3;j++)b.box(s*3.67,.285+j*.56,z,2.39,.523,1.29,j%2?'#ac987e':'#c6b999');
  }
  b.box(0,3.03,z,5.54,.219,.324,red).box(0,3.591,z,6.26,.33,.604,red);
  b.box(0,3.32,z+.346,.829,.937,.161,gold).box(0,3.32,z+.445,.663,.799,.071,dark);
  for(let j=-10;j<=10;j++){
   const h=3.84+.445*(j/10)**4;
   b.box(j*.32,h,z,.339,.22,island?2.14:.877,island?red:dark);
   if(island)b.rod([j*.32,h,z+1.05],[j*.32,h+.74,z],.177,'#db633c',7);
  }
 }else if(!feature&&(region==='osaka'||region==='fukuoka')){
  for(const [j,key] of (region==='osaka'?['トマト','六個','定食']:['魚','屋台','箱']).entries()){
   const x=(j-1)*4.66;
   specialty(kit,{name:'店'},x,z,key);
   wall(x,z,2.21,1.074);
  }
 }else return false;
 sh.stamp(0,.021,z,5,2);
 return true;
}
