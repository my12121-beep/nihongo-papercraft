import base from './runtime/lexicon.json' with {type:'json'};
import objects from './runtime/objects.json' with {type:'json'};
import {relatedWords} from './dialogue-words.js';

// Reuse the dictionary IDs across cities. Extra forms are explicit to avoid
// treating every substring inside a compound as a separate encounter.
const entries={
 tokyo:'団子 だんご 团子|提灯 ちょうちん 灯笼|雷門 かみなりもん 雷门|人形焼 にんぎょうやき 人形烧|お参り おまいり 参拜|本 ほん 书',
 kyoto:'煎茶 せんちゃ 煎茶|和菓子 わがし 日式点心|桜 さくら 樱花|形 かたち 形状|扇子 せんす 折扇|紅葉 もみじ 红叶|描く かく 描绘 描いて|絵 え 图画|石 いし 石头',
 osaka:'トマト とまと 番茄|定食 ていしょく 套餐|焼き魚 やきざかな 烤鱼|戎橋 えびすばし 戎桥|たこ焼き たこやき 章鱼烧|六個 ろっこ 六个|川沿い かわぞい 沿河|遊歩道 ゆうほどう 步行道',
 nara:'鹿 しか 鹿|紙 かみ 纸|休憩所 きゅうけいじょ 休息处|近づく ちかづく 靠近 近づいて|鹿せんべい しかせんべい 鹿饼|おやつ おやつ 零食|東 ひがし 东边',
 hiroshima:'行き先 いきさき 目的地|資料館 しりょうかん 资料馆|過ごす すごす 度过 過ごして|開館時間 かいかんじかん 开馆时间|川 かわ 河流',
 fukuoka:'魚 さかな 鱼|一匹 いっぴき 一条（鱼）|ポスト ぽすと 邮筒|ラーメン らーめん 拉面|一杯 いっぱい 一碗|席 せき 座位|空いている あいている 空着的',
 sapporo:'温かい あたたかい 温热的|花 はな 花|ラベンダー らべんだー 薰衣草|時計台 とけいだい 钟楼|北 きた 北边',
 okinawa:'壁 かべ 墙壁|屋根 やね 屋顶|場所 ばしょ 地点'
};
export const words=[...base.items];
function add(region,surface,reading,meaning_zh,...forms){
 if(!words.some(w=>w.surface===surface))words.push({id:'travel-'+surface,region,surface,reading,meaning_zh,forms});
}
for(const [region,list] of Object.entries(entries))for(const row of list.split('|'))add(region,...row.split(' '));
for(const {id,objects:items} of objects.regions)for(const o of items)add(id,o.jp_label,o.kana,o.meaning_zh);
const byId=new Map(words.map(w=>[w.id,w]));
export function readContexts(raw){
 const result={};
 for(const [id,c] of Object.entries(raw||{})){
  if(!byId.has(id)||!Object.hasOwn(entries,c?.region)||typeof c.ja!=='string'||!c.ja)continue;
  const clean=v=>typeof v==='string'?v.slice(0,240):'';
  result[id]={ja:clean(c.ja),zh:clean(c.zh),source:clean(c.source),region:c.region};
 }
 return result;
}
export function recordWords(state,ja,zh,source,items=relatedWords(ja,null,words,Infinity)){
 let changed=false;
 for(const w of [...items].reverse()){
  const old=state.contexts[w.id];
  if(old?.ja===ja&&old.region===state.region&&old.source===source&&state.encountered[w.id])continue;
  state.encountered[w.id]=true;
  delete state.contexts[w.id];
  state.contexts[w.id]={ja,zh:zh||'',source,region:state.region};
  changed=true;
 }
 return changed;
}
export function collected(state,filter='all',query=''){
 const ids=new Set([...Object.keys(state.contexts).reverse(),...Object.keys(state.encountered)]);
 const visible=[...ids].map(id=>byId.get(id)).filter(w=>{
  if(!w||!state.encountered[w.id])return false;
  const c=state.contexts[w.id];
  if(filter==='here'&&c?.region!==state.region)return false;
  if(filter==='due'&&state.reviews[w.id]?.due>Date.now())return false;
  return true;
 });
 const term=query.trim();
 if(!term)return visible;
 const direct=visible.filter(w=>[w.surface,w.reading,w.meaning_zh].some(v=>v.includes(term)));
 return direct.length?direct:visible.filter(w=>{
  const c=state.contexts[w.id];
  return c&&[c.ja,c.zh,c.source].some(v=>v?.includes(term));
 });
}
