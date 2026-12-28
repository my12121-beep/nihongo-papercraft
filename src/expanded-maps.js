import {EXPANDED_CONTENT} from './expanded-content.js';
// Hand-authored first playable slice. New sectors are opt-in until their contents and routes are verified.
export const EXPANDED_MAPS = {
  'tokyo:base': [
    {
      id:'east', name:'东口书店街', center:[31,0], actor:{name:'鈴木', role:'书店店员', voice:'adult-female', cloth:'#557d79', hair:'#2f3037'},
      item:{name:'旅行书架', ja:'この本は東京の地図です。', zh:'这本书是东京地图。'},
      intro:[['鈴木','駅の近くを歩きますか。','您想在车站附近走走吗？'],['旅人','はい、地図を見たいです。','是的，我想看看地图。'],['鈴木','あちらの本棚に東京の地図がありますよ。','那边的书架上有东京地图。']],
      returned:[['鈴木','地図は見つかりましたか。','找到地图了吗？'],['旅人','はい、駅の東口が分かりました。','找到了，我知道车站东口在哪里了。'],['鈴木','よかったです。気をつけて行ってらっしゃい。','那太好了，路上小心。']],
      hint:['本棚で地図を見てください。','请去书架查看地图。']
    },
    {
      id:'riverside', name:'神田川步道', center:[0,31], actor:{name:'健太', role:'慢跑者', voice:'adult-male', cloth:'#516b9b', hair:'#302c29'},
      item:{name:'河畔天气牌', ja:'今日は晴れです。', zh:'今天是晴天。'},
      intro:[['健太','川のそばを散歩するんですか。','你要沿河散步吗？'],['旅人','はい、今日の天気はどうですか。','是的，今天天气怎么样？'],['健太','向こうの天気の看板を見てみましょう。','看看那边的天气牌吧。']],
      returned:[['健太','天気はどうでしたか。','天气怎么样？'],['旅人','晴れです。散歩にいいですね。','是晴天，适合散步呢。'],['健太','ええ、水を持って行きましょう。','是啊，带上水出发吧。']],
      hint:['天気の看板を見てください。','请去查看天气牌。']
    },
    {
      id:'market', name:'邻里商店街', center:[31,31], actor:{name:'真由', role:'点心店主', voice:'adult-female', cloth:'#9b7094', hair:'#3d3330'},
      item:{name:'点心菜单', ja:'お団子は三つで五百円です。', zh:'三串团子五百日元。'},
      intro:[['真由','いらっしゃいませ。お団子はいかがですか。','欢迎光临。要来点团子吗？'],['旅人','三つでいくらですか。','三个多少钱？'],['真由','メニューに値段が書いてありますよ。','菜单上写着价格。']],
      returned:[['真由','値段は分かりましたか。','看清价格了吗？'],['旅人','はい、三つで五百円です。','看清了，三个五百日元。'],['真由','そのとおりです。ありがとうございます。','没错，谢谢。']],
      hint:['メニューを見てください。','请去查看菜单。']
    }
  ]
};

const positions=[[31,0],[0,31],[31,31]],ids=['area-one','area-two','area-three'];
const colors=['#4e817d','#885a65','#5673a0','#956d4d','#706a93','#478578','#a36555','#677951','#996779','#517c95','#a3784f','#766c8a'];
const confirmations=[['はい、見てみます。','好的，我去看看。'],['分かりました。調べてみます。','好的，我去查一查。'],['はい、一緒に見てみましょう。','好，我们一起看看。']];
const directions=[['あちらを見てください。','请看那边。'],['近くの案内を見てください。','请看看附近的说明。'],['そばの表示を確かめましょう。','看看旁边的提示吧。']];
for(const [mapIndex,[key,records]] of Object.entries(EXPANDED_CONTENT).entries()){
 EXPANDED_MAPS[key]=records.map((row,index)=>{
  const [name,person,role,voice,item,questionJa,questionZh,answerJa,answerZh]=row;
  const base=colors[(mapIndex*3+index)%colors.length],shift=Math.floor(mapIndex/4)*9,color='#'+[1,3,5].map(i=>Math.min(235,parseInt(base.slice(i,i+2),16)+shift).toString(16).padStart(2,'0')).join(''),hair=['#302d2b','#443a35','#292c32'][(mapIndex+index)%3];
  return {id:ids[index],name,center:positions[index],actor:{name:person,role,voice,cloth:color,hair},item:{name:item,ja:answerJa,zh:answerZh},
   intro:[[person,questionJa,questionZh],['旅人',...confirmations[index]],[person,...directions[index]]],
   returned:[[person,'分かりましたか。','看清楚了吗？'],['旅人',`はい、${answerJa}`,`是的，${answerZh}`],[person,'ありがとうございます。','谢谢你。']],hint:directions[index]};
 });
}
export const expandedSectors=(region,mapId)=>EXPANDED_MAPS[`${region}:${mapId}`]||[];
export const expansionBounds=(region,mapId)=>expandedSectors(region,mapId).length?{min:-13.5,max:44.5}:{min:-13.5,max:13.5};
export function expansionAt(region,mapId,x,z){
 const sectors=expandedSectors(region,mapId); if(x<15.5&&z<15.5)return null;
 return sectors.find(s=>Math.abs(x-s.center[0])<=15.5&&Math.abs(z-s.center[1])<=15.5)||null;
}
export function nextExpansionState(current,event){
 if(event==='talk'&&!current)return 'accepted';
 if(event==='inspect'&&current==='accepted')return 'investigated';
 if(event==='talk'&&current==='investigated')return 'completed';
 return current||null;
}
