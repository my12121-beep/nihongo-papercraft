// Original stylised travel scenes inspired by everyday Japanese streets, not exact landmarks.
// Decorative blocks are batched with the rest of each region to keep draw calls modest.
export const sceneDesigns={
 tokyo:[['station','#d9e2e0','#435a67','route','bench'],['hotel','#dfc39d','#59493f','luggage','counter'],['convenience','#ede9d7','#5b9b79','vending','shelves'],['arcade','#c1c7c3','#65757a','umbrellas','planter']],
 kyoto:[['teahouse','#dbc5a3','#57473b','noren','lantern'],['tearoom','#d4bd99','#685347','tea','screen'],['oldstreet','#bda382','#57433a','lantern','screen'],['garden','#c1bfa0','#596650','stone','pond']],
 osaka:[['shopping-street','#e3ca9f','#b65d4a','awning','sign'],['restaurant-entry','#d1af8a','#654942','noren','menu'],['dining','#d6b38a','#895947','table','tea'],['groceries','#d6d4ba','#679b77','shelves','basket']],
 nara:[['park-entry','#d2c69b','#65805b','route','planter'],['visitor-center','#d8cbb2','#657b73','counter','bench'],['scenic-path','#bfbea2','#647959','fence','camera'],['notice-area','#cbc5a9','#766c55','sign','stone']],
 hiroshima:[['tram-stop','#cbd8d3','#6d998e','tram','bench'],['venue-entry','#d4d4c9','#8b9690','sign','counter'],['message-room','#ddcfb8','#8e7f6d','book','lamp'],['service-window','#ced6d1','#718d90','counter','route']],
 fukuoka:[['market','#d6bd96','#b97455','awning','basket'],['souvenir','#dfc49e','#af735f','gifts','sign'],['post-office','#e2ddd0','#bf645d','postbox','counter'],['produce','#dbc99b','#8c9a64','basket','awning']],
 sapporo:[['weather-corner','#e0e8e5','#8ea8ac','weather','bench'],['clothing','#deded1','#879aa2','coat','shelves'],['rest-area','#e4e2d8','#a1aba6','vending','clock'],['snow-view','#dce9e7','#91abb2','camera','fence']],
 okinawa:[['seaside','#e8dfc2','#b87561','palm','planter'],['community','#dfd3b7','#be7d65','stage','sign'],['album-room','#e4d7ba','#a8957b','book','table'],['postcard-desk','#e5d6b9','#bc8b76','postcards','postbox']]
};

export function buildZoneScenery(add,region,index,x,z){
 const design=sceneDesigns[region]?.[index];if(!design)throw Error(`Missing design: ${region} ${index}`);
 const [type,wall,trim,first,second]=design,f=1;
 const box=(c,dx,y,dz,sx,sy,sz)=>add(c,x+dx,y,z+f*dz,sx,sy,sz);
 const openAir=new Set(['station','arcade','shopping-street','garden','park-entry','scenic-path','notice-area','tram-stop','market','produce','weather-corner','snow-view','seaside','community']).has(type);
 if(openAir){
  box(wall,0,.12,0,4.2,.24,3.2);
  for(const dx of [-1.85,1.85])for(const dz of [-1.3,1.3])box(trim,dx,1.45,dz,.2,2.9,.2);
  box('#eee2c9',0,1.55,-1.45,3.1,.85,.12);
 }else box(wall,0,1.4,0,4.2,2.8,3.2);
 box(trim,0,3,0,4.7,.34,3.8);
 if(region==='kyoto'||region==='okinawa'){
  box(trim,0,3.35,0,3.6,.35,3.1);box(region==='okinawa'?'#c16f56':'#594a43',0,3.67,0,2.4,.32,2.5);
 }else{
  box(wall,0,3.22,0,3.9,.18,3.2);box(trim,0,2.62,1.63,4.25,.25,.1);
 }
 // Windows and vertical framing make the street facades read as buildings.
 if(!openAir){
  box('#a5c7c4',-.95,1.65,1.63,1.25,1.2,.08);box('#a5c7c4',.95,1.65,1.63,1.25,1.2,.08);
  for(const dx of [-2,0,2])box(trim,dx,1.48,1.72,.14,2.6,.13);
  if(region==='kyoto')for(const dx of [-1.5,-1,-.5,.5,1,1.5])box('#6a5140',dx,1.55,1.74,.08,1.7,.07);
 }
 if(region==='okinawa'){box('#d78363',0,3.3,0,3.6,.25,3.1);box('#e4ddbb',0,.45,1.7,4.25,.18,.2)}
 if(region==='sapporo')box('#f6faf5',0,3.17,0,4.5,.16,3.7);
 // Fine architectural details share the instanced scene batches, with no textures.
 box('#e8ddc6',0,.16,0,4.3,.22,3.3);box('#6e5a4c',0,2.82,1.78,4.5,.12,.14);
 for(const dx of [-1.8,1.8]){box(trim,dx,1.45,1.7,.10,2.6,.10);box('#d7c8aa',dx,2.65,1.76,.25,.12,.12)}
 if(!openAir){for(const dx of [-.95,.95]){box('#d9e8dc',dx,1.65,1.68,1.03,1.01,.025);box('#7c9e99',dx,1.65,1.71,.06,1.05,.025);box('#7c9e99',dx,1.65,1.71,1.05,.06,.025)}box('#9c7c5f',0,.1,1.72,1.2,.14,.35)}
 else{for(const dx of [-1.25,-.65,0,.65,1.25])box('#bd9c80',dx,1.55,-1.37,.07,.65,.03);box('#f4e9d2',0,1.15,-1.38,3,.08,.04)}
 if(region==='kyoto'||region==='okinawa'){for(let dx=-2;dx<=2;dx+=.5)box(region==='okinawa'?'#a95c49':'#705446',dx,3.2,0,.08,.10,3.3)}
 if(region==='sapporo'){for(const dx of [-1.3,0,1.3])box('#eef4ee',dx,3.33,.2,.8,.12,.9)}
 if(region==='osaka'||region==='fukuoka'){box('#ead5ab',0,2.4,1.79,2.4,.42,.08);for(const dx of [-.75,0,.75])box('#b26d56',dx,2.4,1.84,.35,.23,.04)}
 // Additional eaves, masonry courses and façade relief are batched with the existing blocks.
 box(trim,0,3.12,0,4.45,.10,3.55);box(wall,0,3.32,0,3.45,.14,2.7);box(trim,0,3.45,0,2.8,.12,.2);
 if(add.roof)add.roof(trim,x,region==='kyoto'||region==='okinawa'?3.72:3.46,z,4.15,.62,2.95);
 for(const dx of [-1.5,-.5,.5,1.5])box('#e3d3b6',dx,.32,1.68,.8,.07,.06);
 if(!openAir){box('#806754',0,.76,1.76,.92,1.38,.07);box('#d8bb89',.3,.82,1.81,.07,.07,.03);box('#e4d6bd',0,.12,1.86,1.15,.12,.34)}
 else{for(const dx of [-1.3,1.3])box('#d5c5a9',dx,.18,1.42,.32,.12,.32)}
 function prop(kind,dx){const base=2.05;
  const p=(c,px,y,pz,sx,sy,sz)=>box(c,dx+px,y,base+pz,sx,sy,sz);
  switch(kind){
   case 'route':case 'sign':case 'weather':case 'menu':
    p('#775d49',0,.65,0,.15,1.3,.15);p(kind==='weather'?'#c0dcdf':'#f4ead2',0,1.38,0,1,.7,.12);p(kind==='menu'?'#b16553':'#648a8a',0,1.55,.08,.7,.08,.05);p('#bd9876',0,1.34,.08,.6,.06,.05);break;
   case 'bench':p('#8e6b4f',0,.48,0,1.5,.18,.5);for(const q of [-.55,.55])p('#755842',q,.25,0,.13,.5,.35);break;
   case 'luggage':p('#708c92',-.3,.52,0,.55,1.0,.45);p('#c2856f',.35,.38,0,.55,.72,.45);p('#404d50',-.3,1.08,0,.3,.12,.14);break;
   case 'counter':p('#9b7557',0,.55,0,1.5,1.1,.55);p('#ead5ae',0,1.15,0,1.6,.13,.65);break;
   case 'vending':p('#e5efea',0,.9,0,.9,1.8,.55);p('#79aeb0',0,1.15,.3,.65,.65,.05);p('#df866f',0,.55,.3,.65,.14,.05);break;
   case 'shelves':p('#c2a783',0,.9,0,1.4,1.8,.4);for(let y=.45;y<1.7;y+=.5){p('#725c4e',0,y,.23,1.4,.1,.08);for(let q=-.45;q<=.45;q+=.45)p(q?'#d8a56f':'#8fb2a0',q,y+.2,.25,.25,.3,.13)}break;
   case 'umbrellas':p('#856950',0,.3,0,.9,.6,.5);for(let q=-.3;q<=.3;q+=.3){p(q?'#7ea9c5':'#d78d83',q,.9,0,.13,1.1,.13);p(q?'#a8d0dd':'#edb1a4',q,1.5,0,.27,.2,.25)}break;
   case 'planter':p('#ac715c',0,.3,0,1,.6,.48);p('#679b68',0,.75,0,.75,.4,.5);p('#e9a6a5',-.2,1,0,.22,.2,.22);p('#f4d181',.2,1,0,.22,.2,.22);break;
   case 'noren':p('#f3e6cc',0,2.3,0,1.6,.65,.08);for(let q of [-.5,0,.5])p('#855b52',q,2.3,.06,.3,.4,.03);break;
   case 'lantern':p('#725c4c',0,.65,0,.15,1.3,.15);p('#f1d99e',0,1.4,0,.65,.65,.55);p('#9b6652',0,1.8,0,.8,.13,.65);break;
   case 'tea':p('#8b654d',0,.42,0,1.3,.14,.65);p('#739985',-.28,.6,0,.3,.23,.3);p('#e5d3aa',.3,.56,0,.42,.14,.34);break;
   case 'screen':p('#674f40',0,1.1,0,1.5,2.2,.13);p('#eee1c2',0,1.12,.1,1.28,1.85,.05);for(let y of [.65,1.2,1.75])p('#836d58',0,y,.15,1.25,.06,.04);break;
   case 'stone':p('#a7aaa0',0,.3,0,1,.5,.65);p('#c1c1ad',0,.6,0,.7,.2,.5);break;
   case 'pond':p('#a4a594',0,.26,0,1.2,.4,.75);p('#74afb1',0,.49,0,.92,.06,.55);break;
   case 'awning':p('#d67960',0,2,0,1.6,.18,.9);for(let q of [-.5,0,.5])p('#f5e3c1',q,2.1,0,.22,.04,.9);break;
   case 'table':p('#8e674d',0,.6,0,1.4,.18,.7);for(let q of [-.5,.5])p('#725441',q,.3,0,.12,.6,.12);break;
   case 'basket':p('#b99163',0,.32,0,1,.6,.6);for(let q of [-.3,0,.3])p(q?'#d69b69':'#85a96f',q,.7,0,.24,.25,.28);break;
   case 'fence':for(let q of [-.6,.6])p('#997c5f',q,.7,0,.13,1.4,.13);for(let y of [.55,1])p('#b09676',0,y,0,1.4,.12,.12);break;
   case 'camera':p('#6d6660',0,.75,0,.16,1.5,.16);p('#465555',0,1.55,0,.65,.4,.35);p('#a3b6ad',0,1.55,.2,.2,.2,.08);break;
   case 'tram':p('#638d80',0,.7,0,1.5,1.4,.5);p('#d8e6dd',0,1,.28,1.2,.5,.05);p('#d8a878',0,.35,.28,1.2,.12,.05);break;
   case 'book':p('#987e68',0,.5,0,1.3,.14,.7);p('#dfc8a3',0,.65,0,.8,.12,.5);p('#b17d69',0,.74,0,.1,.06,.5);break;
   case 'lamp':p('#7c6e5c',0,.8,0,.13,1.6,.13);p('#f5e4b5',0,1.65,0,.6,.45,.6);break;
   case 'gifts':p('#d59a79',-.35,.32,0,.6,.6,.5);p('#e7cf95',.35,.42,0,.55,.8,.5);p('#f3e5c5',-.35,.64,0,.12,.05,.5);break;
   case 'postbox':p('#bd5e53',0,.7,0,.85,1.4,.6);p('#743c3c',0,1,.32,.55,.08,.05);break;
   case 'coat':p('#76685a',0,1,0,.14,2,.14);p('#6c8d9b',0,1.15,.05,1,1,.25);p('#dcc4a2',0,1.3,.2,.13,.7,.05);break;
   case 'clock':p('#796c5d',0,.8,0,.14,1.6,.14);p('#f3e5c8',0,1.75,0,.65,.65,.15);p('#655d55',0,1.8,.1,.06,.25,.04);break;
   case 'palm':p('#a27855',0,1,0,.24,2,.24);for(let q of [-.55,0,.55])p('#79a978',q,2.05,0,.7,.22,.7);break;
   case 'stage':p('#bd9879',0,.22,0,1.7,.4,.9);p('#e3c694',0,.46,0,1.7,.08,.9);break;
   case 'postcards':p('#97775c',0,.7,0,1,.1,.7);for(let q of [-.3,0,.3])p(q?'#efd9b6':'#b7d3cc',q,.86,0,.22,.25,.05);break;
   default:throw Error(`Unknown scene prop: ${kind}`);
  }
 }
 prop(first,-1);prop(second,1);
}
