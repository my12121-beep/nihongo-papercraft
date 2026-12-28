import test from 'node:test';
import assert from 'node:assert/strict';
import lexicon from '../src/lexicon.json' with {type:'json'};
import forms from '../src/lexeme-forms.json' with {type:'json'};
import {createReadingAnnotator,toHiragana} from '../src/furigana.js';
const a=createReadingAnnotator(lexicon.items,forms.items);
test('the reported sign annotates only kanji in hiragana and preserves okurigana',()=>{
 assert.deepEqual(a.annotate('ここは街の屋根付き通路です。'),[{text:'ここは'},{text:'街',reading:'まち'},{text:'の'},{text:'屋根',reading:'やね'},{text:'付',reading:'つ'},{text:'き'},{text:'通路',reading:'つうろ'},{text:'です。'}]);
 assert.equal(toHiragana('キョウ・スーパー'),'きょう・すーぱー');
});
test('words and curated inflections keep original text and correct kanji readings',()=>{
 const input='ホテルは駅の近くです。公園へ行きます。';
 const parts=a.annotate(input);assert.equal(parts.map(p=>p.text).join(''),input);
 for(const [word,reading] of [['駅','えき'],['近','ちか'],['公園','こうえん'],['行','い']])assert.ok(parts.some(p=>p.text===word&&p.reading===reading),word);
 assert.deepEqual(a.annotate('来ます。').slice(0,2),[{text:'来',reading:'き'},{text:'ます'}]);
 assert.deepEqual(a.annotate('来て。').slice(0,2),[{text:'来',reading:'き'},{text:'て'}]);
 assert.deepEqual(a.annotate('次は京都へ行きましょう。').filter(x=>x.reading).map(x=>x.reading),['つぎ','きょうと','い']);
 assert.deepEqual(a.annotate('雨の日は傘が必要ですね。').filter(x=>x.reading).map(x=>x.reading),['あめ','ひ','かさ','ひつよう']);
 assert.deepEqual(a.annotate('市場で贈り物を見ます。').filter(x=>x.reading).map(x=>[x.text,x.reading]),[['市場','いちば'],['贈','おく'],['物','もの'],['見','み']]);
 assert.deepEqual(a.annotate('今日は中で過ごしませんか。').filter(x=>x.reading).map(x=>x.reading),['きょう','なか','す']);
 assert.equal(a.render(input,false),input);assert.match(a.render(input),/data-reading="えき"/);
});
test('do not guess inside unknown compounds, on conflicting readings, or ambiguous splits',()=>{
 assert.deepEqual(a.annotate('水曜日と円盤。'),[{text:'水曜日と円盤。'}]);
 const b=createReadingAnnotator([{surface:'明日',reading:'あした'},{surface:'明日',reading:'みょうにち'},{surface:'山か川',reading:'やまかかながわ'}]);
 assert.deepEqual(b.annotate('明日'),[{text:'明日'}]);
 assert.deepEqual(b.annotate('山か川'),[{text:'山か川'}]);
 assert.equal(a.render('<script>'), '&lt;script&gt;');
});
