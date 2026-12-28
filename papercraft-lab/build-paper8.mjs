// Dedicated PWA build. Production and local integration continue to use their existing keys.
import {build} from 'vite';
import {unlinkSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const outDir='dist/site';
const title='日语纸雕之旅';
const scope=s=>s.replaceAll('nihongo-tabi-','nihongo-paper8-').replaceAll('tabi-voice-','paper8-voice-').replaceAll('tabi-core-','paper8-core-').replaceAll('tabi-music-','paper8-music-').replaceAll('日语方块之旅',title);
await build({define:{__PAPER8_CLOUD__:true},configFile:'vite.paper.config.js',build:{outDir,emptyOutDir:true},plugins:[{
 name:'paper8-isolation',enforce:'pre',
 transform(code,id){if(id.endsWith('/src/main.js'))code="import '../papercraft-lab/cover.css';\n"+code;if(/\/src\/(state|offline-voice|main)\.js$/.test(id))return scope(code)},
 transformIndexHtml:html=>scope(html)
}]});
writeFileSync(outDir+'/NOTICE.txt',['LICENSE','CONTENT-LICENSE.md','papercraft-lab/vendor/LICENSE-three','papercraft-lab/vendor/LICENSE-papercraft'].map(f=>f+'\n'+readFileSync(f,'utf8')).join('\n\n'));
process.chdir(outDir);
const read=f=>readFileSync(f,'utf8');
const manifest=JSON.parse(read('manifest.webmanifest'));
writeFileSync('manifest.webmanifest',JSON.stringify({...manifest,id:'./',name:title,short_name:'日语纸雕之旅',display:'fullscreen',display_override:['fullscreen','standalone']}));
const sw=scope(read('sw.js')).replace('u.origin!==location.origin',`!u.href.startsWith(self.registration.scope)||['/classic/','/journey/','/papercraft/','/paper8/api/'].some(p=>u.pathname.startsWith(p))||(new URL(self.registration.scope).pathname==='/'&&u.pathname.startsWith('/paper8/'))`);
assert.ok(sw.includes('!u.href.startsWith(self.registration.scope)'));
assert.ok(sw.includes('paper8-core-')&&!sw.includes('tabi-'));
writeFileSync('sw.js',sw);
const js=read('assets/'+readdirSync('assets').find(f=>/^index-.*\.js$/.test(f)));
for(const key of ['paper8-active-v1','用当前进度注册','nihongo-paper8-save-v1','nihongo-paper8-manual-save-v1','nihongo-paper8-save-v1-backup','paper8-voice-','paper8-core-'])assert.ok(js.includes(key),key);
assert.ok(!js.includes('nihongo-tabi-')&&!js.includes('tabi-voice-')&&read('index.html').includes(title));
for(const f of readdirSync(".",{recursive:true}))if(/(^|\/)\.DS_Store$/.test(f))unlinkSync(f);
const files=readdirSync('.',{recursive:true,withFileTypes:true}).filter(f=>!f.isDirectory()).map(f=>{
 assert.ok(f.isFile());
 const name=(f.parentPath+'/'+f.name).replace(/^\.\//,'');
 assert.match(name,/^(NOTICE\.txt|index\.html|manifest\.webmanifest|sw\.js|assets\/spring-[\w-]+\.webp|assets\/(index|three)-[\w-]+\.(js|css)|icons\/icon-(192|512)\.png|audio\/[a-z-]+\.mp3|voice\/(NOTICE\.txt|manifest\.json|[0-9a-f]{16}\.mp3|offline\/[a-z]+\.json))$/);
 return name;
}).sort();
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
writeFileSync('../SHA256SUMS',files.map(f=>hash(f)+'  '+f+'\n').join(''));
console.log(files.length,'runtime files',files.filter(f=>f.startsWith('voice/')&&f.endsWith('.mp3')).length,'voice clips');
