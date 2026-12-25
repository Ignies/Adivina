
import {letterKey,ALPHABETS} from '../core/hangman.mjs';
const names={
es:{a:'A',be:'B',ce:'C',de:'D',e:'E',efe:'F',ge:'G',hache:'H',i:'I',jota:'J',ka:'K',ele:'L',eme:'M',ene:'N',eñe:'Ñ',o:'O',pe:'P',cu:'Q',erre:'R',ese:'S',te:'T',u:'U',uve:'V','ve':'V','uve doble':'W','doble uve':'W','doble ve':'W',equis:'X','i griega':'Y',ye:'Y',zeta:'Z'},
ca:{a:'A',be:'B',ce:'C','ce trencada':'Ç','c trencada':'Ç',de:'D',e:'E',efa:'F',efe:'F',ge:'G',hac:'H',i:'I',jota:'J',ca:'K',ka:'K',ela:'L',ema:'M',ena:'N',o:'O',pe:'P',cu:'Q',erra:'R',essa:'S',te:'T',u:'U','ve baixa':'V',ve:'V','doble ve':'W',ics:'X','i grega':'Y',zeta:'Z'},
en:{ay:'A',bee:'B',be:'B',see:'C',sea:'C',dee:'D',ee:'E',ef:'F',eff:'F',gee:'G',aitch:'H',haitch:'H',eye:'I',jay:'J',kay:'K',el:'L',ell:'L',em:'M',en:'N',oh:'O',owe:'O',pee:'P',pea:'P',cue:'Q',queue:'Q',ar:'R',are:'R',ess:'S',tee:'T',tea:'T',you:'U',vee:'V','double u':'W','double you':'W',ex:'X',why:'Y',zee:'Z',zed:'Z'}
};
const tidy=s=>String(s??'').normalize('NFC').toLowerCase().replace(/^[\s¡¿]+|[\s.!?]+$/g,'').replace(/\s+/g,' ');
export function parseGuess(transcript,lang='es'){
 let s=tidy(transcript);if(!s)return null;let full={es:/^(?:la palabra es|la respuesta es|resuelvo|solución|palabra)\s+/u,ca:/^(?:la paraula és|la resposta és|resolc|solució|paraula)\s+/u,en:/^(?:the word is|the answer is|solve|answer|word)\s+/u}[lang];if(full?.test(s))return {kind:'word',value:s.replace(full,'')};
 let prefix={es:/^(?:(?:la )?letra|vocal|consonante)\s+/u,ca:/^(?:(?:la )?lletra|vocal|consonant)\s+/u,en:/^(?:(?:the )?letter|vowel|consonant)\s+/u}[lang],explicit=prefix?.test(s);s=s.replace(prefix||/^$/,'');
 let letter=names[lang]?.[s]||((s.length===1&&ALPHABETS[lang]?.includes(letterKey(s)))?letterKey(s):null);if(letter)return {kind:'letter',value:letter};if(explicit)return null;return /\p{L}/u.test(s)?{kind:'word',value:s}:null;
}
export class VoiceInput{
 constructor({env=globalThis,lang,onState,onGuess}){this.env=env;this.lang=lang;this.onState=onState;this.onGuess=onGuess;this.recognition=null;this.id=0}
 get supported(){return !!(this.env.SpeechRecognition||this.env.webkitSpeechRecognition)}
 start(){if(!this.supported){this.onState('unavailable');return false}this.stop(false);let id=++this.id,R=this.env.SpeechRecognition||this.env.webkitSpeechRecognition;try{let r=new R();this.recognition=r;r.lang={es:'es-ES',ca:'ca-ES',en:'en-US'}[this.lang];r.interimResults=false;r.continuous=false;r.maxAlternatives=3;r.onstart=()=>{if(id===this.id)this.onState('listening')};r.onresult=e=>{if(id!==this.id)return;let alternatives=Array.from(e.results?.[e.resultIndex||0]||[]).map(x=>({text:x.transcript,confidence:x.confidence,guess:parseGuess(x.transcript,this.lang)})).filter(x=>x.guess);this.onState(alternatives.length?'confirm':'unknown');if(alternatives.length)this.onGuess(alternatives[0],alternatives.slice(1))};r.onerror=e=>{if(id===this.id)this.onState(e.error==='not-allowed'||e.error==='service-not-allowed'?'denied':e.error==='no-speech'?'unknown':'error')};r.onend=()=>{if(id===this.id){this.recognition=null;this.onState('ended')}};this.onState('starting');r.start();return true}catch{this.recognition=null;this.onState('error');return false}}
 stop(notify=true){this.id++;let r=this.recognition;this.recognition=null;try{r?.abort()}catch{}if(notify)this.onState('idle')}
}
