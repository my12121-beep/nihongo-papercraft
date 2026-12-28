import data from './sentences.json' with {type:'json'};
export const SENTENCES=Object.fromEntries(data.items.map(x=>[x.id,x]));
export const SENTENCES_BY_REGION=data.items.reduce((out,x)=>{(out[x.region]??=[]).push(x);return out},{});
export function readSentenceProgress(raw){
 const out={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [id,q] of Object.entries(SENTENCES)){const p=raw[id]??(SENTENCES_BY_REGION[q.region][0].id===id?raw[q.region]:null);if(!p||!Array.isArray(p.placed))continue;const placed=[...new Set(p.placed.filter(i=>Number.isInteger(i)&&i>=0&&i<q.tokens.length))].slice(0,q.tokens.length);out[id]={placed,complete:p.complete===true&&placed.length===q.tokens.length&&placed.map(i=>q.tokens[i]).join('')===q.ja}}
 return out;
}
export function placeSentence(s,id,index,open){const q=SENTENCES[id];if(!q||!open.includes(q.region)||!Number.isInteger(index)||index<0||index>=q.tokens.length)return false;s.sentenceProgress??={};const p=s.sentenceProgress[id]??={placed:[],complete:false};if(p.complete||p.placed.includes(index))return false;p.placed.push(index);return true}
export function resetSentence(s,id,open){const q=SENTENCES[id];if(!q||!open.includes(q.region))return false;s.sentenceProgress??={};s.sentenceProgress[id]={placed:[],complete:false};return true}
export function undoSentence(s,id,open){const q=SENTENCES[id],p=s.sentenceProgress?.[id];if(!q||!open.includes(q.region)||!p||p.complete||!p.placed.length)return false;p.placed.pop();return true}
export function finishSentence(s,id,open){const q=SENTENCES[id],p=s.sentenceProgress?.[id];if(!q||!open.includes(q.region)||!p||p.placed.length!==q.tokens.length)return 'incomplete';if(p.placed.map(i=>q.tokens[i]).join('')!==q.ja)return 'wrong';p.complete=true;return 'correct'}
