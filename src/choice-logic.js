// Choice data is authored and validated separately from the interaction state.
export function taskOption(definition,id){return definition?.options.find(option=>option.id===id)||null}

// Both waypoints use existing areas, but require different journeys through the map.
export const NARA_ROUTES={
 short:{zoneId:'nara-z02',ja:'案内所の入口',zh:'服务处入口'},
 scenic:{zoneId:'nara-z03',ja:'景色のいい道',zh:'观景小径'}
};

export function conversationOutcome(lines,branch,choice,index=1){
 const result=lines.map(line=>({...line}));
 if(choice==='alternate'&&branch&&index>=1&&result.length>index+1){
  result[index]={...branch.alternate};
  result[index+1]={...branch.followup,speaker:result[index-1].speaker};
 }
 return result;
}
