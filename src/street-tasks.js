import {EXPANDED_MAPS, nextExpansionState} from './expanded-maps.js';

// Each prompt is paired with the region's already recorded inspection line.
export const stalls={
 '东口书店街':['帮客人挑出这本书里的地图','东京地图','京都地图'],
 '邻里商店街':['买三份团子，该付多少钱？','500 日元','300 日元'],
 '仲见世点心铺':['买一袋人形烧，该付多少钱？','600 日元','800 日元'],
 '茶叶小铺':['认一认店员介绍的茶','煎茶','抹茶'],
 '和果子工房':['选出今天的和果子造型','樱花','红叶'],
 '祇园扇子店':['请挑出店主描述的折扇','红叶扇','樱花扇'],
 '商店街蔬果摊':['两个番茄的价签是哪张？','300 日元','200 日元'],
 '食堂备餐区':['帮忙端出今天的套餐','烤鱼套餐','炸鸡套餐'],
 '章鱼烧小摊':['这一盒要装几颗？','6 颗','8 颗'],
 '鹿饼摊边':['这份点心应该给谁？','小鹿','游客'],
 '市场鲜鱼铺':['买一条鱼，该付多少钱？','800 日元','600 日元'],
 '伴手礼街角':['小礼盒要贴哪张价签？','500 日元','700 日元'],
 '邮局门前':['把信投进哪一个邮筒？','红色邮筒','蓝色邮筒'],
 '中洲屋台入口':['一碗拉面多少钱？','800 日元','500 日元'],
 '屋台座位旁':['店员请你坐在哪里？','空位','已预订的位置'],
 '冬装店橱窗':['帮忙挑出这副手套','蓝色','红色'],
 '街区热饮店':['递给客人哪一杯？','热茶','冰茶'],
 '海边小店':['选出店员介绍的饮料','冰茶','热茶'],
 '明信片小铺':['哪一张明信片符合介绍？','蓝色大海','白色雪山'],
 '红瓦工房':['为屋顶选瓦片','红瓦','青瓦']
};
const stops={tokyo:[2,1],kyoto:[0,1],osaka:[0,1],nara:[1,0],hiroshima:[0,1],fukuoka:[0,0],sapporo:[1,1],okinawa:[1,1]};
export function errand(region,mapId){
 const key=region+':'+mapId;
 const sector=EXPANDED_MAPS[key][stops[region][mapId==='feature'?1:0]];
 return {key,sector};
}
export function streetSave(raw){
 const data={requests:{},stamps:{}};
 for(const [key,sectors] of Object.entries(EXPANDED_MAPS)){
  const status=raw?.requests?.[key];
  if(['accepted','found','completed'].includes(status))data.requests[key]=status;
  for(const s of sectors){
   const id=key+':'+s.id;
   if(stalls[s.name]&&raw?.stamps?.[id]===true)data.stamps[id]=true;
  }
 }
 return data;
}
export function examine(state,sector,atStall=false){
 const {key,sector:target}=errand(state.region,state.mapId);
 const id=key+':'+sector.id,book=state.street;
 if(!EXPANDED_MAPS[key].includes(sector))return [];
 const notes=[];
 if(atStall&&stalls[sector.name]&&!book.stamps[id]){
  book.stamps[id]=true;
  notes.push('集章 '+Object.keys(book.stamps).length+'/'+Object.keys(stalls).length);
 }
 if(state.expansionStories[id]==='accepted'){
  state.expansionStories[id]=nextExpansionState('accepted','inspect');
  notes.push('回去找'+sector.actor.name);
 }
 if(target===sector&&book.requests[key]==='accepted'){
  book.requests[key]='found';
  notes.push('向行人回报');
 }
 return notes;
}
