import {available,openRegions,REGIONS} from './state.js';

// Return only suggestions that can be started from the player's existing save.
export function journeySuggestion(state,quests){
 const current=quests.find(q=>q.quest_id===state.active);
 if(current)return current.region===state.region?{kind:'active',quest:current}:{kind:'return',quest:current,region:current.region};
 const here=quests.filter(q=>q.region===state.region),next=here.find(q=>q.kind==='main'&&!state.completed[q.quest_id]&&available(q,state));
 if(next)return {kind:'quest',quest:next};
 const challenge=here.find(q=>q.kind==='challenge'&&!state.completed[q.quest_id]&&available(q,state));
 if(challenge)return {kind:'quest',quest:challenge};
 const regionIndex=REGIONS.indexOf(state.region),destination=REGIONS[regionIndex+1];
 if(destination&&state.completed[`${state.region}-c01`]&&openRegions(state).includes(destination))return {kind:'travel',region:destination};
 const side=here.find(q=>q.kind==='side'&&!state.completed[q.quest_id]&&available(q,state));
 return side?{kind:'side',quest:side}:{kind:'explore'};
}

// A story is only offered where the player can actually start it.
export function availableSideQuests(state,quests,actorId=null){
 return quests.filter(q=>q.kind==='side'&&q.region===state.region&&!state.completed[q.quest_id]&&available(q,state)&&(!actorId||q.npc_id===actorId));
}
