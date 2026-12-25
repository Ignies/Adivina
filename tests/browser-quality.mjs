
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),axePath=require.resolve('axe-core/axe.min.js');
const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1','--directory','www'],{stdio:'ignore'});
const url='http://127.0.0.1:8766/';let browser;
await mkdir('qa-artifacts',{recursive:true});
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 let context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'allow'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);if(await page.locator('.launcher-view').count())await (async()=>{if(!await page.locator('[data-action=mode][data-value="0"]').isVisible())await page.locator('[data-action=launcher]').click();await page.locator('[data-action=mode][data-value="0"]').click()})();await page.locator('.aaa-play').waitFor();
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:15000});
 await page.screenshot({path:'qa-artifacts/lobby-390.png',fullPage:true});
 await page.addScriptTag({path:axePath});
 const audit=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
 await writeFile('qa-artifacts/accessibility-lobby.json',JSON.stringify(audit.violations,null,2));
 console.log('Axe violations:',JSON.stringify(audit.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}))));
 for(let width of [320,360,390,768]){
  await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'horizontal overflow at '+width);
  const b=await page.locator('.aaa-play').boundingBox();assert.ok(b&&b.x>=0&&b.x+b.width<=width+1&&b.y+b.height<=845,'play button outside viewport');
 }
 await page.setViewportSize({width:390,height:844});
 await page.locator('[data-config=lang]').selectOption('ca');
 await (async()=>{if(!await page.locator('[data-action=mode][data-value="1"]').isVisible())await page.locator('[data-action=launcher]').click();await page.locator('[data-action=mode][data-value="1"]').click()})();
 await page.locator('[data-config=wordLimit]').fill('1');await page.locator('[data-config=wordLimit]').press('Tab');
 await context.setOffline(true);await page.reload();if(await page.locator('.launcher-view').count())await (async()=>{if(!await page.locator('[data-action=mode][data-value="0"]').isVisible())await page.locator('[data-action=launcher]').click();await page.locator('[data-action=mode][data-value="0"]').click()})();await page.locator('.aaa-play').waitFor();
 assert.equal(await page.locator('[data-config=lang]').inputValue(),'ca');
 assert.equal(await page.locator('[data-config=wordLimit]').inputValue(),'1');
 await page.setViewportSize({width:844,height:390});
 await page.locator('[data-action=start]').click();await page.locator('[data-action=begin]').click();
 await page.locator('[data-action=correct]').waitFor({timeout:7000});const gameBox=await page.locator('#game').boundingBox(),centerBox=await page.locator('.show-center').boundingBox();assert.ok(gameBox&&centerBox&&centerBox.width>=gameBox.width*.9,'HUD must occupy the full landscape width');assert.ok(Math.abs(centerBox.x+centerBox.width/2-(gameBox.x+gameBox.width/2))<8,'word panel must be centered');await page.screenshot({path:'qa-artifacts/game-844.png'});
 await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press('ArrowUp');
 await page.locator('[data-action=continue]').waitFor({timeout:5000});assert.equal(await page.locator('.score-grid strong').first().innerText(),'10');
 await page.screenshot({path:'qa-artifacts/result-844.png',fullPage:true});
 await page.locator('[data-action=continue]').click();await page.locator('[data-action=home]').click();if(await page.locator('.launcher-view').count())await (async()=>{if(!await page.locator('[data-action=mode][data-value="0"]').isVisible())await page.locator('[data-action=launcher]').click();await page.locator('[data-action=mode][data-value="0"]').click()})();await page.locator('.aaa-play').waitFor();
 assert.deepEqual(errors,[]);await context.setOffline(false);
 const critical=audit.violations.filter(x=>x.impact==='critical'||x.impact==='serious');
 assert.equal(critical.length,0,'serious accessibility violations: '+critical.map(x=>x.id).join(', '));
 console.log('Offline, viewport, keyboard and accessibility checks passed');
}finally{await browser?.close();server.kill()}
