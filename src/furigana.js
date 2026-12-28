// Readings are derived from the game's authored vocabulary and its listed forms.
// Ambiguous words and unrecognised compounds are left unannotated rather than guessed.
const KANJI=/[\u3400-\u9fff々]/u;
const AMBIGUOUS=new Set(['上','下','中','間','先','開く']);
const EXTRA=[
 ['行きません','いきません'],
 ["見える", "みえる"],["見くらべて", "みくらべて"],["二かい", "にかい"],["音", "おと"],["の下", "のした"],
 ["この下", "このした"],["日ようび", "にちようび"],["休み", "やすみ"],["休む", "やすむ"],["休め", "やすめ"],
 ["買え", "かえ"],["買った", "かった"],["買い物", "かいもの"],["行こう", "いこう"],["来ます", "きます"],
 ["来た", "きた"],["来る", "くる"],["人", "ひと"],["字", "じ"],["夜", "よる"],
 ["赤", "あか"],["黒", "くろ"],["の中", "のなか"],["手", "て"],["大吉", "だいきち"],
 ["座れ", "すわれ"],["母", "はは"],["小庭", "こにわ"],["小路", "こうじ"],["の先", "のさき"],
 ["茶屋", "ちゃや"],["朝", "あさ"],["茶", "ちゃ"],["の上", "のうえ"],["池", "いけ"],
 ["二十", "にじゅう"],["五", "ご"],["祇園", "ぎおん"],["歩いた", "あるいた"],["車", "くるま"],
 ["家", "いえ"],["夕方", "ゆうがた"],["花見小路", "はなみこうじ"],["角", "かど"],["夕日", "ゆうひ"],
 ["竹", "たけ"],["父", "ちち"],["小鳥", "ことり"],["声", "こえ"],["音楽", "おんがく"],
 ["二人", "ふたり"],["大もり", "おおもり"],["時計", "とけい"],["七色", "なないろ"],["記念写真", "きねんしゃしん"],
 ["会え", "あえ"],["山", "やま"],["小道", "こみち"],["木", "き"],["十", "じゅう"],
 ["草", "くさ"],["立た", "たた"],["昼", "ひる"],["の間", "のあいだ"],["金色", "きんいろ"],
 ["丘", "おか"],["百", "ひゃく"],["売って", "うって"],["波", "なみ"],["夕", "ゆう"],
 ["鳥", "とり"],["光", "ひかり"],["毎年", "まいとし"],["書いた", "かいた"],["元安川", "もとやすがわ"],
 ["空", "そら"],["今", "いま"],["切り", "きり"],["目", "め"],["分け", "わけ"],
 ["入って", "はいって"],["切手", "きって"],["屋台", "やたい"],["足", "あし"],["夜風", "よかぜ"],
 ["出しましょう", "だしましょう"],["三人", "さんにん"],["毎晩歩きます", "まいばんあるきます"],["青", "あお"],["那珂川", "なかがわ"],
 ["今夜", "こんや"],["気温", "きおん"],["同じ", "おなじ"],["試着室", "しちゃくしつ"],["東西", "とうざい"],
 ["何色", "なにいろ"],["氷", "こおり"],["港", "みなと"],["地元", "じもと"],["三", "さん"],
 ["首里", "しゅり"],["坂", "さか"],["土", "つち"],["遠く", "とおく"],["中は", "なかは"],
 ["聞こえる", "きこえる"],["聞こえます", "きこえます"],["小さく", "ちいさく"],["六つ", "むっつ"],["見えた", "みえた"],
 ["行かない", "いかない"],["歩こう", "あるこう"],["見つけた", "みつけた"],["見つかった", "みつかった"],["歩きません", "あるきません"],
 ["木の下", "きのした"],["木の間", "きのあいだ"],["見せます", "みせます"],["見せましょう", "みせましょう"],["母の日", "ははのひ"],
 ["出します", "だします"],["入らない", "はいらない"],["日ざし", "ひざし"],
 ['雪が降ります','ゆきがふります'],['雨が降ります','あめがふります'],
 ['紅葉','もみじ'],['絵を','えを'],['この本','このほん'],['和菓子','わがし'],['桜','さくら'],['形です','かたちです'],
 ['定食','ていしょく'],['焼き魚','やきざかな'],['数を','かずを'],['六個入り','ろっこいり'],['三百円','さんびゃくえん'],
 ['空いている席','あいているせき'],['確かめましょう','たしかめましょう'],['見る時','みるとき'],['お願いを','おねがいを'],
 ['行き先','いきさき'],['広島駅行き','ひろしまえきゆき'],['北の方','きたのほう'],['開館時間','かいかんじかん'],['に開きます','にあきます'],
 ['分かりましたか','わかりましたか'],['会いましょう','あいましょう'],
 ['街','まち'],['屋根付き通路','やねつきつうろ'],['屋根','やね'],['通路','つうろ'],
 ['東京','とうきょう'],['京都','きょうと'],['大阪','おおさか'],['奈良','なら'],['広島','ひろしま'],['福岡','ふくおか'],['札幌','さっぽろ'],['沖縄','おきなわ'],['浅草','あさくさ'],['東京駅','とうきょうえき'],['京都駅','きょうとえき'],['行きましょう','いきましょう'],['行きました','いきました'],['食べましょう','たべましょう'],
 ['席','せき'],['初めて','はじめて'],['お腹','おなか'],['食堂','しょくどう'],['少し','すこし'],['少々','しょうしょう'],['お待ち','おまち'],
 ['見えます','みえます'],['見える','みえる'],['見せて','みせて'],['書きたい','かきたい'],['机','つくえ'],['使って','つかって'],['建物','たてもの'],['果物','くだもの'],['撮ります','とります'],['撮りました','とりました'],
 ['提灯','ちょうちん'],['お寺','おてら'],['格子','こうし'],['直しています','なおしています'],['足音','あしおと'],['聞こえる','きこえる'],['石畳','いしだたみ'],['足元','あしもと'],['散歩','さんぽ'],['川','かわ'],['船','ふね'],['鹿','しか'],
 ['平和','へいわ'],['考えています','かんがえています'],['考えたい','かんがえたい'],['大切','たいせつ'],['場所','ばしょ'],['足跡','あしあと'],['坂道','さかみち'],['手作り','てづくり'],['お守り','おまもり'],['言葉','ことば'],['調べられます','しらべられます'],['調べて','しらべて'],
 ['集合','しゅうごう'],['旅','たび'],['十時','じゅうじ'],['五時','ごじ'],['八時','はちじ'],['九時','くじ'],['四時','よじ'],['午後五時','ごごごじ'],['午後三時','ごごさんじ'],['午後二時','ごごにじ'],['午前三時','ごぜんさんじ'],
 ['五百円','ごひゃくえん'],['八百円','はっぴゃくえん'],['六百円','ろっぴゃくえん'],['千円','せんえん'],['一袋六百円','ひとふくろろっぴゃくえん'],['一匹八百円','いっぴきはっぴゃくえん'],['一杯八百円','いっぱいはっぴゃくえん'],
 ['旬','しゅん'],['私','わたし'],['味','あじ'],['右側','みぎがわ'],['予約確認書','よやくかくにんしょ'],['宿泊','しゅくはく'],['手続き','てつづき'],['買い物','かいもの'],['自転車','じてんしゃ'],['食材','しょくざい'],['領収書','りょうしゅうしょ'],['空室','くうしつ'],['確認','かくにん'],['大変','たいへん'],
 ['後で','あとで'],['二回目','にかいめ'],['紙','かみ'],['喜びます','よろこびます'],['団子','だんご'],['分かりました','わかりました'],['人形焼','にんぎょうやき'],['表示','ひょうじ'],['煎茶','せんちゃ'],['扇子','せんす'],['描いて','かいて'],['川沿い','かわぞい'],['遊歩道','ゆうほどう'],['休憩所','きゅうけいじょ'],['資料館','しりょうかん'],['朝八時半','あさはちじはん'],['魚','さかな'],['花','はな'],['時計台','とけいだい'],['方向','ほうこう'],['北','きた'],
 ['何を','なにを'],['何か','なにか'],['何ですか','なんですか']
 ,['持ち歩き','もちあるき'],['気をつけます','きをつけます'],['たこ焼き','たこやき'],['一皿','ひとさら'],['本当','ほんとう'],['気持ち','きもち'],['協力','きょうりょく'],['温まります','あたたまります'],['石','いし'],['門','もん'],['お探し','おさがし'],['寒そう','さむそう'],['ご覧','ごらん'],['暖かく','あたたかく'],['楽しかった','たのしかった'],['お食事','おしょくじ'],['お決まり','おきまり'],['旅行中','りょこうちゅう'],['入れます','いれます'],['入れましょう','いれましょう'],['甘くて','あまくて'],['見ながら','みながら'],['話しましょう','はなしましょう'],['もう一度教えて','もういちどおしえて'],['十時出発','じゅうじしゅっぱつ'],['五時出発','ごじしゅっぱつ'],['完成','かんせい'],['道中','どうちゅう']
 ,['お困り','おこまり'],['過ごしません','すごしません'],['撮って','とって'],['見ましょう','みましょう'],['気をつけて','きをつけて'],['持って','もって'],['温かい','あたたかい'],['雪の日','ゆきのひ'],['雨の日','あめのひ'],['強く','つよく'],['送りません','おくりません'],['行います','おこないます'],['入れて','いれて'],['出ましょう','でましょう'],['探しましょう','さがしましょう'],['一番好き','いちばんすき'],['野菜','やさい'],['楽しみ','たのしみ'],['渡りましょう','わたりましょう'],['必要','ひつよう'],['飲みません','のみません'],['一本買いましょう','いっぽんかいましょう'],['置きます','おきます'],['古い','ふるい'],['お茶会','おちゃかい'],['両手','りょうて'],['小さな','ちいさな'],['何円','なんえん'],['代金','だいきん'],['選びましょう','えらびましょう'],['確かめます','たしかめます'],['聞きましょう','ききましょう'],['届けます','とどけます'],['調べましょう','しらべましょう'],['返事','へんじ'],['見て回ります','みてまわります'],['雪道','ゆきみち'],['外出','がいしゅつ'],['寒かったら','さむかったら'],['辞書','じしょ'],['残したい','のこしたい'],['食べた','たべた'],['召し上がります','めしあがります'],['焼きたて','やきたて'],['大きな','おおきな'],['目立つ','めだつ'],['進んで','すすんで'],['近づいて','ちかづいて'],['離れて','はなれて'],['一休み','ひとやすみ'],['木陰','こかげ'],['落ち着きます','おちつきます'],['滑りやすい','すべりやすい'],['積もって','つもって'],['無理','むり'],['水分','すいぶん'],['滞在','たいざい'],['素敵','すてき'],['移動','いどう'],['増えました','ふえました'],['書けた','かけた'],['お礼','おれい'],['伝えましょう','つたえましょう'],['似ています','にています'],['知らない','しらない']
 ,['見ません','みません'],['中で','なかで'],['中に','なかに'],['上に','うえに'],['何に','なにに'],['市場の','いちばの'],['市場で','いちばで'],['気をつけましょう','きをつけましょう'],['この先','このさき'],['今が','いまが'],['過ごしましょう','すごしましょう'],['撮りたい','とりたい'],['出ます','でます'],['送りましょう','おくりましょう'],['持ちます','もちます'],['準備','じゅんび'],['楽しめました','たのしめました'],['お願いできます','おねがいできます'],['商店街','しょうてんがい'],['皿の下','さらのした'],['次の角','つぎのかど'],['案内所の間','あんないじょのあいだ'],['変わったら','かわったら'],['変えて','かえて'],['朝は','あさは'],['家に','いえに'],['嬉しい話','うれしいはなし'],['来たい','きたい'],['確認書','かくにんしょ'],['道案内','みちあんない'],['お気に入り','おきにいり'],['木の','きの'],['渡る','わたる'],['水の音','みずのおと'],['一杯お願いします','いっぱいおねがいします'],['夜の景色','よるのけしき'],['ご注意','ごちゅうい'],['手も','ても'],['青い空','あおいそら'],['合う','あう'],['飲みに','のみに'],['読みに','よみに'],['贈り物','おくりもの'],['喜んで','よろこんで'],['休憩は','きゅうけいは']
 ,['荷物','にもつ'],['案内','あんない'],['市場','いちば'],['何があります','なにがあります'],['持ちやすい','もちやすい'],['送れます','おくれます'],['強い日は','つよいひは'],['暑い日は','あついひは'],['出かけ','でかけ'],['お出かけ','おでかけ'],['上です','うえです'],['水の上','みずのうえ'],['見た','みた'],['見に','みに'],['撮れる','とれる'],['撮れた','とれた'],['お気をつけ','おきをつけ']
];
const IRREGULAR_FORMS={'来ます':'きます','来て':'きて','来ました':'きました'};
const READING_SEGMENTS={'屋根付き通路':[{text:'屋根',reading:'やね'},{text:'付',reading:'つ'},{text:'き'},{text:'通路',reading:'つうろ'}]};
export const toHiragana=text=>String(text).replace(/[ァ-ヶヽヾ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Match the kana already present in a word against its reading. Annotate only
// the intervening kanji; if more than one split is possible, do not guess.
function splitReading(surface,reading){
 if(READING_SEGMENTS[surface])return READING_SEGMENTS[surface].map(part=>({...part}));
 const segments=surface.match(/[\u3400-\u9fff々]+|[^\u3400-\u9fff々]+/gu)||[],solutions=[];
 function visit(index,offset,parts){
  if(solutions.length>1)return;
  if(index===segments.length){if(offset===reading.length)solutions.push(parts);return}
  const text=segments[index];
  if(!KANJI.test(text)){
   const kana=toHiragana(text);if(reading.startsWith(kana,offset))visit(index+1,offset+kana.length,[...parts,{text}]);
   return;
  }
  if(index===segments.length-1){if(offset<reading.length)visit(index+1,reading.length,[...parts,{text,reading:reading.slice(offset)}]);return}
  const anchor=toHiragana(segments[index+1]);
  for(let end=offset+1;end<=reading.length-anchor.length;end++)if(reading.startsWith(anchor,end))visit(index+1,end,[...parts,{text,reading:reading.slice(offset,end)}]);
 }
 visit(0,0,[]);return solutions.length===1?solutions[0]:[{text:surface}];
}
function formReading(surface,reading,form){
 if(surface==='来る')return IRREGULAR_FORMS[form]||null;
 let last=-1;for(let i=0;i<surface.length;i++)if(KANJI.test(surface[i]))last=i;
 if(last<0)return null;
 const prefix=surface.slice(0,last+1),suffix=surface.slice(last+1);
 if(!suffix||!form.startsWith(prefix)||!reading.endsWith(suffix))return null;
 return reading.slice(0,-suffix.length)+form.slice(prefix.length);
}
export function createReadingAnnotator(items,forms=[]){
 const candidates=new Map(),blocked=new Set();
 function add(surface,reading){
  if(typeof surface!=='string'||typeof reading!=='string'||!KANJI.test(surface)||AMBIGUOUS.has(surface)||surface.length>16||!/[ぁ-ゖァ-ヺ]/u.test(reading)||!/^[ぁ-ゖァ-ヺー・]+$/u.test(reading))return;
  const converted=toHiragana(reading),old=candidates.get(surface);
  if(old&&old!==converted){candidates.delete(surface);blocked.add(surface)}else if(!blocked.has(surface))candidates.set(surface,converted);
 }
 const formsById=new Map(forms.map(x=>[x.id,x.forms]));
 for(const item of items){
  add(item.surface,item.reading);
  if(AMBIGUOUS.has(item.surface))continue;
  for(const form of formsById.get(item.id)||[]){const reading=formReading(item.surface,item.reading,form);if(reading)add(form,reading)}
 }
 for(const [surface,reading] of EXTRA)add(surface,reading);
 const byFirst=new Map();for(const [surface,reading] of candidates){const list=byFirst.get(surface[0])||[];list.push({surface,reading});byFirst.set(surface[0],list)}
 for(const list of byFirst.values())list.sort((a,b)=>b.surface.length-a.surface.length||a.surface.localeCompare(b.surface));
 function annotate(text){
  const parts=[];let plain='';
  for(let i=0;i<text.length;){
   const prev=text[i-1]||'';
   const match=(byFirst.get(text[i])||[]).find(c=>{
    if(!text.startsWith(c.surface,i))return false;
    const next=text[i+c.surface.length]||'';
    // A match embedded in a longer kanji compound can have a different reading.
    return !(KANJI.test(c.surface[0])&&KANJI.test(prev))&&!(KANJI.test(c.surface.at(-1))&&KANJI.test(next));
   });
   if(!match){plain+=text[i++];continue}
   if(plain){parts.push({text:plain});plain=''}parts.push(...splitReading(match.surface,match.reading));i+=match.surface.length;
  }
  if(plain)parts.push({text:plain});return parts;
 }
 return {
  annotate,
  render(text,enabled=true){
   const value=String(text??'');if(!enabled)return escapeHTML(value);
   return annotate(value).map(part=>{
    if(!part.reading)return escapeHTML(part.text);
    // Reserve space for long readings so neighbouring annotations never overlap.
    const width=Math.max([...part.text].length,[...part.reading].length*.65).toFixed(2);
    return `<span class="furigana-word" style="min-width:${width}em" data-reading="${escapeHTML(part.reading)}" aria-label="${escapeHTML(part.text)}、${escapeHTML(part.reading)}">${escapeHTML(part.text)}</span>`;
   }).join('');
  }
 };
}
