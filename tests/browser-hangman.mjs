
import {chromium} from 'playwright';
import assert from 'node:assert/strict';import {spawn} from 'node:child_process';
const server=spawn('python3',['-m','http.server','8768','--bind','127.0.0.1','--directory','www'],{stdio:'ignore'});const url='http://127.0.0.1:8768/';let browser;
try{for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});let context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await context.addInitScript(()=>{class FakeRecognition{start(){window.qaRecognition=this;this.onstart?.()}abort(){this.onend?.()}}window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition});let p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url);await p.locator('[data-action=mode][data-value="2"]').click();await p.locator('[data-config=kids]').check();await p.locator('[data-config=lang]').selectOption('en');await p.locator('[data-action=start]').click();await p.locator('[data-hang=begin]').click();await p.locator('.hang-mask').waitFor();
 const before=await p.locator('.hang-stats').innerText();await p.locator('[data-hang=mic]').click();await p.evaluate(()=>window.qaRecognition.onresult({resultIndex:0,results:[[{transcript:'the letter z',confidence:.4}]]}));await p.locator('[data-hang=confirm]').waitFor();assert.equal(await p.locator('.hang-stats b').last().innerText(),'6/6');
 await p.locator('[data-hang=cancel]').click();assert.equal(await p.locator('.hang-stats b').last().innerText(),'6/6');
 await p.locator('[data-hang=mic]').click();await p.evaluate(()=>window.qaRecognition.onresult({resultIndex:0,results:[[{transcript:'the letter z',confidence:.9}]]}));await p.locator('[data-hang=confirm]').click();let after=await p.locator('.hang-stats b').last().innerText();assert.ok(['5/6','6/6'].includes(after));assert.equal(await p.locator('[data-hang=letter][data-value=Z]').isDisabled(),true);
 await p.locator('[data-hang=mic]').click();await p.evaluate(()=>window.qaRecognition.onerror({error:'not-allowed'}));assert.match(await p.locator('#hang-voice-status').innerText(),/denied/i);assert.equal(await p.locator('.hang-stats b').last().innerText(),after);
 await p.locator('[data-hang=home]').click();await p.locator('.aaa-play').waitFor();assert.deepEqual(errors,[]);console.log('Hangman browser: voice confirmation, cancel without penalty, guessed letter, permission fallback and menu passed');
}finally{await browser?.close();server.kill()}
