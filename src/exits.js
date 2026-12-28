import {REGIONS} from './state.js';
export const REGION_NAMES={tokyo:'东京',kyoto:'京都',osaka:'大阪',nara:'奈良',hiroshima:'广岛',fukuoka:'福冈',sapporo:'札幌',okinawa:'冲绳'};
// Keep local-area signs apart from the existing city and map exits.
export function sectorSignPosition([x,z]){
 return x&&z?{x:13,z:13}:x?{x:16,z:-2}:{x:-5,z:16};
}
// Three actual exits per scene: two neighbouring cities and the other local map.
export function mapExits(region,mapId,featureMaps){
 const index=REGIONS.indexOf(region);if(index<0||!['base','feature'].includes(mapId)||!featureMaps[region])return [];
 const previous=REGIONS[(index+REGIONS.length-1)%REGIONS.length],next=REGIONS[(index+1)%REGIONS.length],local=mapId==='base'?'feature':'base';
 const localName=local==='feature'?featureMaps[region].name_zh:'旅行主场景';
 return [
  {id:'west',x:-12,z:-6,targetRegion:previous,targetMap:'base',label:`前往${REGION_NAMES[previous]} · 主场景`,sign:`前往${REGION_NAMES[previous]}`},
  {id:'east',x:12,z:-6,targetRegion:next,targetMap:'base',label:`前往${REGION_NAMES[next]} · 主场景`,sign:`前往${REGION_NAMES[next]}`},
  {id:'local',x:0,z:12,targetRegion:region,targetMap:local,label:`前往${localName}`,sign:`前往${localName}`}
 ];
}
