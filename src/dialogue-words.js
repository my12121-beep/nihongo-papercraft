import formsData from './lexeme-forms.json' with {type:'json'};
const formsById=Object.fromEntries(formsData.items.map(x=>[x.id,x.forms]));
// Dictionary links are manually listed form candidates, never proof of mastery.
function candidateIndex(text,term){
 if(term.length>=2)return text.indexOf(term);
 for(let pos=text.indexOf(term);pos>=0;pos=text.indexOf(term,pos+1)){
  const before=pos?text[pos-1]:'',after=text[pos+term.length]||'';
  // Currency follows a number or 何; do not match 円 inside 円盤 or unrelated kanji.
  const left=!before||'のはがをにでとへも、。！？「」 '.includes(before)||(term==='円'&&/[0-9０-９一二三四五六七八九十百千万何]/.test(before))||(term==='色'&&before==='な')||['庭','箱','席'].includes(term)&&['お','い','る'].includes(before);
  const right=!after||'のはがをにでとへも、。！？「」 '.includes(after)||text.startsWith('です',pos+term.length);
  if(left&&right)return pos;
 }
 return -1;
}
function findForm(text,item){let best=null;for(const form of [item.surface,...(item.forms||[]),...(formsById[item.id]||[])]){const start=candidateIndex(text,form);if(start>=0&&(!best||form.length>best.form.length))best={start,form}}return best}
export function relatedWords(text,region,items,limit=3){
 if(typeof text!=='string')return [];
 const candidates=items.filter(x=>(region===null||x.region===region)&&typeof x.surface==='string'&&x.surface.length>0)
  .map(item=>({item,match:findForm(text,item)})).filter(x=>x.match)
  .filter(({item,match})=>{
   if(region!==null||!['降ります','降りました'].includes(match.form))return true;
   return item.surface===(/[雨雪]/.test(text)?'降る':'降りる');
  })
  .map(({item,match})=>({item,start:match.start,end:match.start+match.form.length,form:match.form}))
  .sort((a,b)=>b.form.length-a.form.length||a.start-b.start||a.item.id.localeCompare(b.item.id));
 const chosen=[];for(const c of candidates){if(chosen.some(x=>c.start<x.end&&c.end>x.start))continue;chosen.push(c);if(chosen.length===limit)break}
 return chosen.sort((a,b)=>a.start-b.start).map(x=>x.item);
}
export function matchesEncounter(text,item,region){return typeof text==='string'&&item?.region===region&&typeof item.surface==='string'&&item.surface.length>0&&Boolean(findForm(text,item))}
