
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,cp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dir=await mkdtemp(join(tmpdir(),'adivina-update-'));await cp('www',dir,{recursive:true});
const server=spawn('python3',['-m','http.server','8767','--bind','127.0.0.1','--directory',dir],{stdio:'ignore'});
const url='http://127.0.0.1:8767/';let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});let context=await browser.newContext({viewport:{width:844,height:390},serviceWorkers:'allow'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);if(await page.locator('.launcher-view').count())await (async()=>{if(!await page.locator('[data-action=mode][data-value="0"]').isVisible())await page.locator('[data-action=launcher]').click();await page.locator('[data-action=mode][data-value="0"]').click()})();await page.locator('.aaa-play').waitFor();await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:15000});
 await page.locator('[data-config=wordLimit]').fill('1');await page.locator('[data-config=wordLimit]').press('Tab');
 await page.locator('[data-action=start]').click();await page.locator('[data-action=begin]').click();await page.locator('[data-action=correct]').waitFor({timeout:7000});
 const old=await readFile(join(dir,'sw.js'),'utf8');await writeFile(join(dir,'sw.js'),old.replace("adivina-hub-beta16","adivina-update-test"));
 const html=await readFile(join(dir,'index.html'),'utf8');await writeFile(join(dir,'index.html'),html.replace('<main id="app">','<meta name="qa-update-marker" content="new"><main id="app">'));
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();let ready=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));await r.update();await ready});
 assert.equal(await page.locator('[data-action=correct]').count(),1);assert.equal(await page.locator('meta[name=qa-update-marker]').count(),0);
 await page.locator('[data-action=correct]').click();await page.locator('[data-action=continue]').waitFor({timeout:5000});await page.locator('[data-action=continue]').click();await page.locator('[data-action=home]').click();
 await page.waitForFunction(()=>document.querySelector('meta[name=qa-update-marker]')?.content==='new',{},{timeout:15000});
 if(await page.locator('.launcher-view').count())await (async()=>{if(!await page.locator('[data-action=mode][data-value="0"]').isVisible())await page.locator('[data-action=launcher]').click();await page.locator('[data-action=mode][data-value="0"]').click()})();await page.locator('.aaa-play').waitFor();assert.equal(await page.locator('[data-config=wordLimit]').inputValue(),'1');
 const cacheKeys=await page.evaluate(()=>caches.keys());assert.ok(cacheKeys.includes('adivina-update-test'));assert.ok(!cacheKeys.includes('adivina-hub-beta16'));assert.deepEqual(errors,[]);
 console.log('Update during active play deferred until lobby; settings and new cache retained');
}finally{await browser?.close();server.kill();await rm(dir,{recursive:true,force:true})}
