import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
const url='http://127.0.0.1:8773/',server=spawn('python3',['-m','http.server','8773','--bind','127.0.0.1','--directory','www'],{stdio:'ignore'});let browser;
const options={viewport:{width:390,height:844},colorScheme:'dark'};
async function enter(p){await p.goto(url);await p.locator('.aaa-shell').waitFor();await p.locator('[data-action=hub-battle]').click();await p.locator('[data-hub=world]').click();if(await p.locator('#world-name').count()){await p.locator('#world-name').fill('Ranger');await p.locator('[data-hub=world-create]').click()}}
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 await mkdir('qa-artifacts',{recursive:true});
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await browser.newPage(options),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await enter(p);await p.locator('.world-map[data-renderer=webgl]').waitFor({timeout:10000});assert.equal(await p.locator('.world-camera .world-tile').count(),169);await p.locator('.world-camera[data-tiles=kenney] .world-pixel-canvas').waitFor();assert.equal(await p.locator('.world-pixel-canvas').evaluate(c=>c.width),208);assert.equal(await p.locator('.world-player svg').count(),1);
 await p.waitForFunction(()=>Number(document.querySelector('.world-shader')?.dataset.frames)>2);
 await p.screenshot({path:'qa-artifacts/pokey-overworld-webgl.png'});
 // Render each weather using the actual shader and read alpha pixels, not just CSS.
 let pixels=await p.evaluate(async()=>{const {WorldShader}=await import('/js/ui/world-shader.mjs');let map=document.createElement('div');Object.assign(map.style,{position:'fixed',width:'96px',height:'96px'});document.body.append(map);let sh=new WorldShader(),out=[];try{for(let weather of ['clear','wind','rain','mist']){sh.attach(map,{weather,night:false});let gl=sh.gl,d=new Uint8Array(sh.canvas.width*sh.canvas.height*4);gl.readPixels(0,0,sh.canvas.width,sh.canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,d);out.push({weather,error:gl.getError(),sum:d.reduce((a,b)=>a+b,0),alpha:d.filter((_,i)=>i%4===3).reduce((a,b)=>a+b,0)})}}finally{sh.dispose();map.remove()}return out});
 assert.ok(pixels.every(x=>x.error===0&&x.alpha>0),JSON.stringify(pixels));assert.ok(new Set(pixels.map(x=>x.sum)).size>=3,JSON.stringify(pixels));
 await p.locator('[data-hub=world-walk][data-value="1,0"]').click();assert.match(await p.locator('.world-region small').innerText(),/25 \/ 24/);await p.waitForFunction(()=>Number(document.querySelector('.world-shader')?.dataset.frames)>3);
 await p.locator('[data-hub=world-room-enter][data-value="guild:0"]').click();await p.locator('.world-camera[data-tiles=kenney]').waitFor();assert.match(await p.locator('.world-region strong').innerText(),/Gremio|Gremi|Guild/);await p.screenshot({path:'qa-artifacts/pokey-interior.png'});await p.locator('[data-hub=world-room-exit]').click();assert.match(await p.locator('.world-region small').innerText(),/25 \/ 24/);await p.locator('[data-hub=battle-setup]').click();assert.equal(await p.locator('.world-shader').count(),0);
 await p.locator('[data-hub=home]').click();assert.deepEqual(errors,[]);
 const fallback=await browser.newPage({...options,reducedMotion:'reduce'});await fallback.addInitScript(()=>{let original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'||type==='webgl2'?null:original.call(this,type,...args)}});await enter(fallback);await fallback.locator('.world-map[data-renderer=css]').waitFor();assert.equal(await fallback.locator('.world-player svg').count(),1);await fallback.screenshot({path:'qa-artifacts/pokey-css-fallback.png'});
 const wild=await browser.newPage({...options,reducedMotion:'reduce'});await wild.addInitScript(()=>localStorage.setItem('adivina-world-v1',JSON.stringify({name:'Ranger',style:1,x:24,y:24,steps:1,orbs:12,xp:0,level:1,caught:[],encounter:{id:'wild/24/24/1',hp:100}})));await enter(wild);await wild.locator('.wild-shell .battle-arena').waitFor();assert.equal(await wild.locator('.retro-sprite').count(),2);await wild.screenshot({path:'qa-artifacts/pokey-wild-battle.png'});await wild.locator('[data-hub=world-move][data-value=strike]').click();await wild.locator('.battle-arena[data-busy=true]').waitFor({state:'detached',timeout:5000});
 console.log('Pokey: shader compiled, weather pixels checked, camera movement, CSS fallback, wild battle');
}finally{await browser?.close();server.kill()}
