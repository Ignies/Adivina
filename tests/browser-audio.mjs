
import {chromium} from 'playwright';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';
const server=spawn('python3',['-m','http.server','8769','--bind','127.0.0.1','--directory','www'],{stdio:'ignore'}),url='http://127.0.0.1:8769/';let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});const p=await browser.newPage();await p.goto(url);
 const r=await p.evaluate(async()=>{
  const {AudioService}=await import('/js/services/audio.mjs');let cfg={lang:'es',kids:false,volume:100,sfxVolume:85,musicVolume:55,music:true,effects:true,voiceVolume:90,announcer:true,voiceStyle:'arcade',voiceName:{},commentaryFrequency:'high'};
  let utterance;const env={AudioContext,SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis:{getVoices:()=>[],cancel(){},speak(u){utterance=u}},setInterval:window.setInterval.bind(window),clearInterval:window.clearInterval.bind(window)};
  let a=new AudioService(()=>cfg,env);if(!a.unlock())throw Error('AudioContext unavailable');await a.context.resume();
  let analyser=a.context.createAnalyser();analyser.fftSize=2048;a.limiter.connect(analyser);let buffer=new Float32Array(analyser.fftSize);
  const wait=ms=>new Promise(r=>setTimeout(r,ms));let peak=0,energy=0;
  a.event('correct',{streak:5});a.updateMusic({phase:'play',streak:5,remaining:5});
  for(let i=0;i<25;i++){await wait(35);analyser.getFloatTimeDomainData(buffer);for(let x of buffer){peak=Math.max(peak,Math.abs(x));energy+=x*x}}
  const ducked=a.musicBus.gain.value,voiceLanguage=utterance?.lang;utterance?.onend?.();await wait(500);const normal=a.musicBus.gain.value;
  cfg.music=false;cfg.sfxVolume=0;cfg.voiceVolume=0;a.refreshMix();a.stopMusic();a.stopEffects();await wait(500);analyser.getFloatTimeDomainData(buffer);const muted=Math.max(...buffer.map(Math.abs));const active=a.music.timer!==null;await a.context.close();
  return {peak,energy,ducked,normal,muted,active,voiceLanguage};
 });
 console.log('Audio graph:',JSON.stringify(r));assert.ok(r.energy>.001,'audio must be audible in graph');assert.ok(r.peak<.98,'signal must not clip');assert.ok(r.ducked<r.normal*.7,'music must duck under speech');assert.equal(r.voiceLanguage,'es-ES');assert.ok(r.muted<.002,'mute must silence graph');assert.equal(r.active,false);
}finally{await browser?.close();server.kill()}
