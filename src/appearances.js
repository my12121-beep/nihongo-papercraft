// Original low-poly character designs. Each row corresponds to the four actors in world.json.
// Fields: outfit, hair, trousers, hairstyle, accessory, character age/presentation.
const profiles={
 tokyo:[['#293f60','#292c33','#263447','short','cap','adult-male'],['#b75965','#473b36','#39425a','bun','scarf','adult-female'],['#71a182','#382d26','#394946','bob','apron','adult-female'],['#d8a866','#574332','#45566c','short','umbrella','adult-male']],
 kyoto:[['#a56e77','#302d32','#4e3c4f','bun','kimono','adult-female'],['#719184','#362f2f','#4c4a41','bob','apron','adult-female'],['#885a53','#56514c','#4d4d56','short','vest','adult-female'],['#d59780','#47342c','#677864','long','bag','adult-female']],
 osaka:[['#d6884b','#372e28','#455b72','short','vest','adult-male'],['#9c5b52','#3b302b','#4c4d50','bob','apron','adult-female'],['#e2e2cf','#34312c','#40474b','short','chef','adult-male'],['#e5a866','#47332b','#476880','long','bag','adult-female']],
 nara:[['#6b8c5a','#3c342a','#72654f','bob','cap','adult-female'],['#6b88a0','#433832','#475667','bun','scarf','adult-female'],['#758b73','#302e2c','#4c5358','short','camera','adult-male'],['#d47c59','#483b32','#465e78','short','backpack','child-male']],
 hiroshima:[['#3b5864','#30363a','#394750','short','cap','adult-male'],['#8d8c75','#3c3430','#4d5550','bob','scarf','adult-female'],['#719487','#2f2f2e','#4c5b5a','short','vest','adult-male'],['#c4857d','#4a3833','#506570','long','bag','adult-female']],
 fukuoka:[['#ce8d65','#46362d','#5a665c','bob','scarf','adult-female'],['#597a77','#40342d','#454949','short','apron','adult-male'],['#577597','#322f31','#3d4d60','bun','cap','adult-female'],['#b87875','#524138','#536259','bob','apron','adult-female']],
 sapporo:[['#bd7380','#443931','#536071','long','scarf','adult-female'],['#6086a0','#312c2b','#3e4c5c','short','coat','adult-male'],['#e5c887','#463b35','#676975','bob','coat','adult-female'],['#849780','#57473b','#4d555d','short','camera','adult-male']],
 okinawa:[['#d9866d','#48362b','#d6c2a6','long','flower','adult-female'],['#5c9d9c','#2f302e','#d3bea1','short','vest','adult-male'],['#e5ad6c','#554037','#698c90','bob','bag','adult-female'],['#dc8f94','#3c302e','#678faa','bob','flower','child-female']]
};
export function actorAppearance(region,index){const p=profiles[region]?.[index];if(!p)throw new Error(`Missing appearance for ${region} actor ${index}`);const [cloth,hair,trousers,hairstyle,accessory,agePresentation]=p;return {cloth,hair,trousers,hairstyle,accessory,agePresentation};}
export const actorProfileRegions=Object.keys(profiles);
