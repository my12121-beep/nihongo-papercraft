import {addDeer} from './scene-details.js';
// Low-poly original impressions, not replicas or geographically exact layouts.
export function featureZone(add,region,i,x,z){
 const colors={tokyo:['#a95549','#eee1c3'],kyoto:['#8c6052','#dbcbac'],osaka:['#c56b53','#f4d78a'],nara:['#8b7759','#d8c99d'],hiroshima:['#92a89b','#d5d3ba'],fukuoka:['#9e6950','#e9c68b'],sapporo:['#9caeb6','#e3eae3'],okinawa:['#b56750','#ead6ae']},[roof,wall]=colors[region];
 add(wall,x,1.15,z,4.1,2.3,2.8);add(roof,x,2.4,z,4.7,.35,3.3);add('#514f46',x,.9,z+1.43,1.1,1.8,.08);for(const dx of [-1.4,1.4])add('#a4c1b0',x+dx,1.3,z+1.43,.7,.65,.08);
 // Repeated small architectural parts use a shared palette and are instanced by color.
 add('#c5b297',x,.20,z,4.25,.3,2.95);add('#6f584a',x,2.55,z,4.8,.12,3.35);add('#f2e8d4',x,2.27,z+1.5,4.1,.12,.12);
 for(const dx of [-1.4,1.4]){add('#e8e0ca',x+dx,1.3,z+1.47,.78,.73,.08);add('#8fb0aa',x+dx,1.34,z+1.52,.62,.55,.035);add('#715b4c',x+dx,1.34,z+1.55,.05,.58,.04);add('#715b4c',x+dx,1.34,z+1.55,.65,.05,.04)}
 add('#a68565',x,.09,z+1.57,1.35,.13,.38);add('#dfc490',x+.34,.95,z+1.51,.09,.10,.05);
 if(region==='kyoto'||region==='tokyo'||region==='okinawa'){for(const dx of [-1.8,-.9,0,.9,1.8])add('#74564a',x+dx,1.25,z+1.49,.1,2,.1);for(let dx=-2;dx<=2;dx+=.5)add('#896a5a',x+dx,2.58,z,.08,.10,3.35)}
 if(region==='tokyo'){add('#f1e1b8',x,2.02,z+1.53,1.6,.42,.08);for(const dx of [-.52,0,.52])add('#ba6e59',x+dx,2.02,z+1.59,.24,.21,.03)}
 if(region==='kyoto'){add('#e9d5ac',x,2.05,z+1.53,2,.42,.08);for(const dx of [-.65,0,.65])add('#87695b',x+dx,2.05,z+1.58,.08,.4,.03)}
 if(region==='osaka'){add('#f2cf85',x,2.18,z+1.54,2.8,.55,.10);for(const dx of [-.8,0,.8])add('#c76e52',x+dx,2.18,z+1.62,.48,.3,.04)}
 if(region==='nara'){add('#e2d7bb',x,2.05,z+1.5,2,.35,.08);add('#6b8b70',x,2.05,z+1.55,1.4,.1,.03)}
 if(region==='hiroshima'){for(const dx of [-1.65,-.82,0,.82,1.65])add('#ddd9ca',x+dx,1.65,z+1.5,.08,1.5,.05)}
 if(region==='fukuoka'){add('#c66e56',x,2.15,z+1.8,3.3,.12,.7);for(const dx of [-1.2,-.4,.4,1.2])add('#f0d8ad',x+dx,1.9,z+2.05,.35,.4,.08)}
 if(region==='sapporo'){add('#f4f7ef',x,2.62,z,4.65,.12,3.3);add('#dae7df',x,2.3,z+1.56,4.1,.12,.14)}
 if(region==='okinawa'){add('#d37f60',x,2.65,z,4.4,.20,3.1);add('#ece2c9',x,1.85,z+1.54,1.7,.22,.06)}
 // Four shopfronts get different silhouettes and layered details within their existing footprints.
 add(roof,x,2.72,z,4,.16,2.8);add(roof,x,2.88,z,3.3,.16,2.3);add('#715b4c',x,3.0,z,2.8,.12,.22);
 if(add.roof)add.roof(roof,x,3.03,z,4.25,.72,2.95);
 for(const dx of [-1.72,1.72]){add('#715b4c',x+dx,.85,z+1.57,.10,1.6,.10);add('#e8d7b8',x+dx,.15,z+1.57,.25,.12,.25)}
 if(i===0){add('#e8d7b8',x,2.08,z+1.64,2.0,.32,.08);for(const dx of [-.65,0,.65])add('#ad775d',x+dx,2.08,z+1.70,.3,.15,.03)}
 else if(i===1){add('#e8d7b8',x,2.1,z+1.77,2.7,.12,.55);for(const dx of [-.9,-.3,.3,.9])add('#b9715a',x+dx,1.87,z+2.03,.42,.45,.07)}
 else if(i===2){add('#947153',x,1.0,z+1.7,2.6,.14,.50);for(const dx of [-.75,0,.75]){add('#e8d7b8',x+dx,1.19,z+1.73,.36,.28,.25);add('#ad775d',x+dx,1.36,z+1.73,.25,.08,.19)}}
 else{for(const dx of [-1.48,1.48]){add('#ad775d',x+dx,.29,z+1.8,.52,.5,.42);add('#78a379',x+dx,.65,z+1.8,.42,.3,.38)}}
}
export function featureLandmark(add,region){
 if(region==='tokyo'){for(const x of [-3,3])add('#a94437',x,2,-13,.65,4,.65);add('#8f392f',0,4.1,-13,7,.5,1);add('#d66046',0,2.5,-12.3,1.6,2,.8);add('#e9cf91',0,1.5,-12.2,1.2,.2,.7)}
 else if(region==='kyoto'){for(const x of [-5,-3,-1,1,3,5]){add('#7b5749',x,1.1,-13,.15,2.2,.15);add('#e9d1a3',x,2.25,-13,.7,.55,.4)}add('#c0a88f',0,.05,-12,13,.12,2)}
 else if(region==='osaka'){for(let x=-12;x<=12;x++)for(let z=-15;z<=-12;z++)add('#79aeb6',x,.05,z,1,.1,1);for(let x=-4;x<=4;x++)add('#ac8667',x,.4,-12,1,.2,1);for(const x of [-5,5])add('#f3c570',x,4,-13,3,2,.2)}
 else if(region==='nara'){addDeer(add,-5,-11,.86,true);addDeer(add,4,-11,.72,false);for(let x=-10;x<=10;x+=4){
  if(add.tree){add.tree(x,-14);continue}
  add('#81674d',x,1,-14,.45,2,.45);add('#83aa72',x,2.9,-14,2.5,1.8,2)}}
 else if(region==='hiroshima'){for(let x=-14;x<=-12;x++)for(let z=-10;z<=8;z++)add('#81b1af',x,.04,z,1,.1,1);add('#c8c7b6',0,2,-13,4,4,2);add('#70827d',0,4.3,-13,4.5,.3,2.4);for(const x of [-1.2,0,1.2])add('#91b1aa',x,2.6,-11.95,.65,1.5,.08)}
 else if(region==='fukuoka'){for(let x=-14;x<=-12;x++)for(let z=-10;z<=8;z++)add('#75a9af',x,.04,z,1,.1,1);for(const x of [-4,0,4]){add('#795747',x,.8,-12,2.4,1.2,1.4);add('#c15b47',x,2.8,-12,2.8,.35,1.8);add('#f2dfb8',x,2.3,-11.25,2,.65,.08)}}
 else if(region==='sapporo'){add('#edf2eb',0,.06,-13,14,.18,4);add('#dce7e2',0,2.4,-13,3.5,4.8,2.6);add('#a66e63',0,4.9,-13,4,.3,3);add('#d6e4df',0,5.7,-13,1.5,1.5,1.4);add('#8b9fa3',0,6.5,-13,1.8,.3,1.7);add('#e8c983',0,4.1,-11.65,.7,.7,.1)}
 else {for(const x of [-3,3])add('#cbb99c',x,1.8,-13,1,3.6,1.2);add('#bf6b4d',0,3.7,-13,7,.5,1.5);add('#9e5544',0,4,-13,7.5,.25,1.7);for(let x=-5;x<=5;x++)add('#d6c8ab',x,.08,-10,1,.12,2)}
 // Landmark details are decorative and remain within the existing footprint.
 if(region==='tokyo'){
  for(const x of [-3,3]){add('#554b43',x,.22,-13,.82,.3,.82);add('#e3c18d',x,3.73,-12.62,.7,.12,.1)}
  add('#613f38',0,4.43,-13,7.6,.18,1.2);add('#eee0bc',0,3.05,-12.72,1.9,.16,.85);add('#6f493e',0,1.52,-12.2,1.65,.18,.75);
  for(const x of [-.5,0,.5])add('#e59968',x,2.55,-11.87,.11,1.48,.04);
 }else if(region==='kyoto'){
  for(const x of [-5,-3,-1,1,3,5]){add('#755547',x,2.59,-13,.95,.10,.55);add('#aa725b',x,2.25,-12.76,.22,.3,.04)}
  for(const x of [-6,6]){add('#866750',x,.55,-12,.16,1.1,.16);add('#b09775',x,.95,-12,.4,.12,.35)}
 }else if(region==='osaka'){
  for(let x=-4;x<=4;x+=2){add('#896a58',x,.85,-11.55,.12,1.1,.12);add('#b59775',x,.85,-12.45,.12,1.1,.12)}
  add('#d3b68d',0,1.25,-11.55,8.5,.12,.12);add('#d3b68d',0,1.25,-12.45,8.5,.12,.12);
  for(const x of [-5,5]){add('#e9976b',x,4,-12.86,2.65,1.5,.06);for(const dx of [-.8,0,.8])add('#f8e1a2',x+dx,4,-12.8,.32,.9,.04)}
 }else if(region==='nara'){
  if(!add.tree)for(const x of [-10,-6,-2,2,6,10]){add('#a9c69b',x,3.9,-14,1.5,.28,1.5);add('#6f9871',x-.45,2.9,-12.9,.7,.6,.4)}
 }else if(region==='hiroshima'){
  add('#d1d4c7',0,.3,-11.7,5,.3,2.5);for(const x of [-1.8,1.8])add('#a4b1a8',x,2,-11.93,.15,3.7,.15);
  for(let z=-9;z<=7;z+=2){add('#9da79a',-11.45,.65,z,.12,1.3,.12);add('#d3d2c0',-11.45,1.15,z,.18,.1,1.9)}
 }else if(region==='fukuoka'){
  for(const x of [-4,0,4]){for(const dx of [-.9,.9])add('#715547',x+dx,1.92,-12,.12,1.8,.12);add('#f1deb8',x,1.45,-11.2,2.3,.12,.35);for(const dx of [-.65,0,.65]){add('#e4a064',x+dx,2.42,-11.23,.37,.44,.15);add('#855a4c',x+dx,2.67,-11.23,.4,.06,.15)}}
 }else if(region==='sapporo'){
  add('#f1e9ce',0,4.1,-11.58,.65,.65,.06);add('#5c676a',0,4.2,-11.53,.06,.25,.04);add('#5c676a',.12,4.1,-11.53,.26,.06,.04);
  for(let y=1;y<=3;y++)for(const x of [-1,1])add('#a1bbb8',x,y,-11.63,.58,.52,.04);add('#f8faf4',0,6.68,-13,1.9,.13,1.75);
 }else{
  for(const x of [-3,3]){add('#aaa28e',x,.25,-13,1.2,.35,1.4);add('#ddd0b6',x,2,-12.38,.8,.12,.06)}
  for(let x=-3.4;x<=3.4;x+=.4)add('#c87356',x,4.18,-13,.08,.14,1.7);add('#e5d1ab',0,3.2,-12.2,2,.28,.1);
 }
}
