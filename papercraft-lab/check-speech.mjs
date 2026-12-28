import {preview} from 'vite';
import {launch} from './browsers.mjs';
import assert from 'node:assert/strict';

const site=await preview({configFile:false,root:process.cwd(),build:{outDir:'../dist/site'},
  preview:{host:'127.0.0.1',port:44940,strictPort:true}});
try {
  const browser=await launch('chromium');
  try {
    const page=await browser.newPage({viewport:{width:844,height:390}});
    page.setDefaultTimeout(10000);
    await page.addInitScript(()=>{
      window.lines=[];
      window.voices=[{lang:'ja-JP'}];
      Object.defineProperty(window,'speechSynthesis',{value:{
        cancel(){},getVoices(){return window.voices},
        speak(u){window.lines.push([u.text,u.lang]);u.onend()}
      }});
      window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
    });
    await page.goto('http://127.0.0.1:44940/');
    await page.waitForSelector('[data-start]');
    // Exercise the same delegated event as the dialogue replay button.
    await page.evaluate(()=>{
      const button=document.createElement('button');
      button.dataset.speak='こんにちは。';
      button.id='test-replay';
      document.body.append(button);
      button.click();
    });
    await page.waitForFunction(()=>window.lines.length>0);
    assert.deepEqual(await page.evaluate(()=>window.lines),[['こんにちは。','ja-JP']]);
    await page.evaluate(()=>{window.voices=[];document.querySelector('#test-replay').click()});
    await page.locator('#toast').filter({hasText:'未检测到日语声音'}).waitFor();
    console.log('PASS system speech request and missing Japanese voice notice');
  } finally {await browser.close()}
} finally {await site.close()}
