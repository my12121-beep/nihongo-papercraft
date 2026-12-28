import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Each character is five meshes: one merged body and four moving limbs.
// Per-vertex colors retain clothing details without a texture or extra material.
export function buildCharacter(group,cloth,hair,bag=false,appearance={}){
 const skin=appearance.skin||'#e8b88e',pants=appearance.trousers||'#4a5050',style=appearance.hairstyle||'bob',accessory=appearance.accessory;
 const material=new THREE.MeshLambertMaterial({vertexColors:true}), parts={body:[],leftArm:[],rightArm:[],leftLeg:[],rightLeg:[]};
 const centers={body:[0,0,0],leftArm:[-.53,1.12,0],rightArm:[.53,1.12,0],leftLeg:[-.2,.36,0],rightLeg:[.2,.36,0]};
 function box(part,color,x,y,z,sx,sy,sz,round=false){const g=round?new RoundedBoxGeometry(sx,sy,sz,1,Math.min(sx,sy,sz)*.10):new THREE.BoxGeometry(sx,sy,sz).toNonIndexed(),c=new THREE.Color(color),pos=g.attributes.position,colors=new Float32Array(pos.count*3);for(let i=0;i<pos.count;i++){colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(colors,3));const base=centers[part];g.translate(x-base[0],y-base[1],z-base[2]);parts[part].push(g)}
 const b=(c,x,y,z,sx,sy,sz,round=false)=>box('body',c,x,y,z,sx,sy,sz,round);
 // Face, ears, hairline, eyes and mouth use deliberately few flat surfaces.
 b(skin,0,1.96,0,.72,.72,.68,true);b(skin,-.385,1.98,0,.09,.23,.2);b(skin,.385,1.98,0,.09,.23,.2);b(skin,0,1.55,0,.27,.25,.25);
 b(hair,0,2.34,0,.79,.22,.76);b(hair,0,2.20,-.31,.72,.34,.12);
 if(style==='short'){b(hair,-.23,2.24,.32,.30,.18,.08);b(hair,.20,2.27,.32,.34,.12,.08)}else{b(hair,-.34,2.04,0,.13,.55,.75);b(hair,.34,2.04,0,.13,.55,.75);b(hair,-.20,2.26,.34,.35,.15,.08);b(hair,.16,2.29,.34,.34,.1,.08)}
 if(style==='long')b(hair,0,1.74,-.32,.72,.8,.2);if(style==='bun')b(hair,0,2.4,-.35,.4,.38,.35);
 for(const x of [-.16,.16]){b('#faf4e7',x,2,.346,.17,.13,.025);b('#293737',x,2,.363,.085,.105,.02);b(hair,x,2.12,.352,.19,.035,.02)}
 b('#c88770',0,1.89,.36,.085,.075,.04);b('#a86661',0,1.78,.352,.17,.035,.025);for(const x of [-.16,.16])b('#ffffff',x-.022,2.025,.376,.028,.028,.01);for(const x of [-.28,.28])b('#e1a38f',x,1.87,.35,.10,.045,.02);
 // Jacket, collar and pockets.
 b(cloth,0,1.15,0,.78,.9,.48,true);b('#eee6d7',0,1.53,.247,.28,.15,.035);b('#eee6d7',0,1.33,.251,.075,.33,.035);
 b(pants,0,.70,0,.76,.12,.5);b('#d3b991',.24,1.10,.252,.17,.18,.028);b('#f5ecd8',.24,1.16,.27,.19,.035,.02);for(const y of [.95,1.13,1.31])b('#d8c6a9',.015,y,.275,.04,.04,.018);
 for(const [name,side] of [['leftArm',-1],['rightArm',1]]){let x=side*.53;box(name,cloth,x,1.30,0,.24,.42,.28);box(name,skin,x,.98,0,.22,.27,.25,true);box(name,'#e5d9c6',x,1.10,.01,.245,.07,.27)}
 for(const [name,side] of [['leftLeg',-1],['rightLeg',1]]){let x=side*.2;box(name,pants,x,.41,0,.32,.66,.38);box(name,'#303b3a',x,.08,.07,.34,.16,.5);box(name,'#c2b7a0',x,.055,.1,.35,.055,.52);box(name,'#79837a',x,.13,.325,.25,.035,.025)}
 if(bag||accessory==='backpack'){b('#548d80',0,1.19,-.37,.62,.72,.3);b('#396e65',0,1.25,-.53,.45,.35,.05);for(const x of [-.24,.24])b('#d7c4a5',x,1.3,.25,.08,.45,.03)}
 if(accessory==='cap'){b(cloth,0,2.47,0,.85,.18,.8);b(cloth,0,2.39,.43,.82,.08,.3);b('#e8d4a6',0,2.48,.41,.3,.08,.03)}
 if(accessory==='chef'){b('#f7f2df',0,2.57,0,.78,.38,.7);b('#ece8d7',0,2.36,0,.84,.12,.78);for(const x of [-.2,0,.2])b('#e0e1d4',x,2.6,.36,.04,.28,.03)}
 if(accessory==='apron'){b('#e9e1c9',0,1.02,.27,.6,.68,.07);b('#e9e1c9',0,1.4,.27,.22,.2,.07);b('#c3b6a1',0,.92,.315,.25,.15,.03)}
 if(accessory==='kimono'){b('#e8cba9',0,1.2,.27,.8,.18,.07);b('#f1ded0',0,1.43,.27,.3,.14,.07);b('#efd7c3',0,1.18,-.27,.4,.34,.08)}
 if(accessory==='scarf'||accessory==='coat'){b('#e4c3a7',0,1.58,0,.86,.18,.56);b('#e4c3a7',.22,1.32,.29,.18,.42,.08);if(accessory==='coat')b('#d1b995',-.20,1.05,.26,.06,.45,.04)}
 if(accessory==='vest'){b('#e4c59a',0,1.23,.26,.12,.65,.07);for(const y of [1.05,1.27,1.48])b('#eee1c2',.03,y,.29,.055,.055,.03)}
 if(accessory==='bag'){b('#a87958',.45,1,-.16,.35,.45,.23);b('#dfc7a1',.15,1.35,.28,.1,.55,.07);b('#e4cda7',.45,1,-.04,.15,.1,.03)}
 if(accessory==='camera'){b('#414e50',0,1.12,.36,.45,.3,.2);b('#b6c9bf',0,1.12,.48,.2,.2,.08);b('#4b7680',0,1.12,.53,.10,.10,.04)}
 if(accessory==='flower'){b('#f6c0ad',.32,2.3,.2,.2,.2,.15);b('#ead77f',.32,2.3,.29,.08,.08,.04)}
 if(accessory==='umbrella'){b('#5c777b',.67,1.2,0,.08,1.4,.08);b('#87b4c0',.67,1.94,0,.7,.13,.55);b('#b6d0cd',.67,2.02,0,.42,.08,.35)}
 for(const [name,geometries] of Object.entries(parts)){const merged=mergeGeometries(geometries,false);for(const g of geometries)g.dispose();const mesh=new THREE.Mesh(merged,material);mesh.position.set(...centers[name]);group.add(mesh);if(name!=='body')group.userData[name]=mesh}
 group.userData.limbs={leftArm:group.userData.leftArm,rightArm:group.userData.rightArm,leftLeg:group.userData.leftLeg,rightLeg:group.userData.rightLeg};group.scale.setScalar(appearance.agePresentation?.startsWith('child')?.78:1);group.userData.appearance=appearance;
}
