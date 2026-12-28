// Review choices never use duplicate visible answers. Listening remains optional.
export const REVIEW_MODES=['meaning','reading','listening'];
export function dueWords(items,encountered,reviews,now=Date.now()){
 return items.filter(x=>{const due=Number(reviews[x.id]?.due);return encountered[x.id]&&(!reviews[x.id]||!Number.isFinite(due)||due<=now)})
  .sort((a,b)=>{const ar=reviews[a.id],br=reviews[b.id],ap=ar?.grade==='wrong'||ar?.grade==='hint'?0:ar?1:2,bp=br?.grade==='wrong'||br?.grade==='hint'?0:br?1:2;return ap-bp||(Number(ar?.due)||0)-(Number(br?.due)||0)||a.id.localeCompare(b.id)});
}
export function makeReviewQuestion(item,all,encountered,mode='meaning'){
 const type=REVIEW_MODES.includes(mode)?mode:'meaning',key=type==='reading'?'reading':'meaning_zh',answer=item[key];
 const candidates=all.filter(x=>x.id!==item.id&&x.region===item.region&&x[key]&&x[key]!==answer)
  .sort((a,b)=>Number(Boolean(encountered[b.id]))-Number(Boolean(encountered[a.id]))||a.id.localeCompare(b.id));
 const wrong=candidates[0];if(!wrong)return null;
 const options=[item,wrong].map(x=>({id:x.id,label:x[key]})).sort((a,b)=>a.id.localeCompare(b.id));
 return {item,mode:type,options,assisted:false};
}
