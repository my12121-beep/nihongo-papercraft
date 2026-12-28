// Batched decorative geometry: intentionally non-interactive, so routes remain unchanged.
export function addDeer(add,x,z,scale=1,antlers=false){
 if(add.deer)return add.deer(x,z,scale,antlers);
 const box=(color,dx,y,dz,sx,sy,sz)=>add(color,x+dx*scale,y*scale,z+dz*scale,sx*scale,sy*scale,sz*scale);
 box('#ad805a',0,.78,0,1.18,.70,.54);box('#d5b28b',0,.61,.28,.85,.30,.05);box('#c89c71',.62,1.08,0,.48,.58,.43);box('#ead5b0',.84,.98,.02,.24,.22,.32);box('#59483c',.97,1.02,.03,.09,.10,.18);
 for(const dx of [-.42,.40])for(const dz of [-.18,.18]){box('#986e4e',dx,.33,dz,.14,.60,.13);box('#59483c',dx,.06,dz+.02,.16,.10,.18)}
 for(const dz of [-.22,.22]){box('#bf9166',.60,1.42,dz,.26,.28,.14);box('#eed0ad',.64,1.43,dz+.03,.12,.15,.035);box('#332f2a',.82,1.15,dz>0?.225:-.225,.08,.09,.03)}
 box('#efe2c9',-.65,.88,0,.18,.20,.22);for(const dx of [-.3,0,.3])for(const dz of [-.16,.16])box('#f0dcc0',dx,1.14,dz,.12,.035,.11);
 if(antlers){for(const dz of [-.16,.16]){box('#756352',.58,1.63,dz,.07,.48,.07);box('#756352',.48,1.78,dz,.24,.07,.07);box('#756352',.39,1.88,dz,.07,.22,.07)}}
}
