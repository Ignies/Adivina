
export const ALPHABETS={es:'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',ca:'ABCÇDEFGHIJKLMNOPQRSTUVWXYZ',en:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'};
export function letterKey(value){let s=String(value??'').normalize('NFC').toUpperCase();if(s==='Ñ'||s==='Ç')return s;return s.normalize('NFD').replace(/\p{M}/gu,'')}
export function wordKey(value){return [...String(value??'').normalize('NFC')].filter(c=>/\p{L}/u.test(c)).map(letterKey).join('')}
export function maskWord(word,used){return [...word.normalize('NFC')].map(c=>({value:c,revealed:!(/\p{L}/u.test(c))||used.has(letterKey(c))}))}
export class HangmanEngine{
 constructor({rng=Math.random}={}){this.rng=rng;this.phase='setup';this.cfg=null;this.turn=0;this.results=[];this.deck=[];this.pool=[]}
 start(cfg,pool){let unique=[...new Map(pool.filter(x=>x&&wordKey(x.word)&&[...wordKey(x.word)].every(c=>ALPHABETS[cfg.lang]?.includes(c))).map(x=>[wordKey(x.word),x])).values()];if(!cfg.teams.length||!unique.length)return false;this.cfg={...cfg,teams:[...cfg.teams]};this.pool=unique;this.deck=[];this.results=[];this.turn=0;this.phase='ready';return true}
 get teamIndex(){return this.turn%this.cfg.teams.length}
 get roundIndex(){return Math.floor(this.turn/this.cfg.teams.length)+1}
 get ranking(){return this.cfg.teams.map((name,index)=>({name,index,score:this.results.filter(r=>r.teamIndex===index).reduce((n,r)=>n+r.points,0),solved:this.results.filter(r=>r.teamIndex===index&&r.won).length})).sort((a,b)=>b.score-a.score||a.index-b.index)}
 draw(){if(!this.deck.length){this.deck=[...this.pool];for(let i=this.deck.length-1;i>0;i--){let j=Math.floor(this.rng()*(i+1));[this.deck[i],this.deck[j]]=[this.deck[j],this.deck[i]]}}return this.deck.pop()}
 begin(now){if(this.phase!=='ready')return null;this.item=this.draw();this.word=this.item.word.normalize('NFC');this.used=new Set();this.attemptedWords=new Set();this.attempts=this.cfg.hangmanAttempts;this.hintUsed=false;this.deadline=now+this.cfg.seconds*1000;this.phase='play';return {type:'start'}}
 get mask(){return maskWord(this.word,this.used)}
 get solved(){return this.mask.every(x=>x.revealed)}
 remaining(now){return Math.max(0,this.deadline-now)}
 advance(now){if(this.phase==='play'&&now>=this.deadline)return this.finish(false,'timeout');return null}
 guessLetter(raw,now){if(this.phase!=='play')return null;if(now>=this.deadline)return this.finish(false,'timeout');let key=letterKey(raw);if(key.length!==1||!ALPHABETS[this.cfg.lang].includes(key))return {type:'invalid'};if(this.used.has(key))return {type:'duplicate'};this.used.add(key);if([...this.word].some(c=>letterKey(c)===key)){if(this.solved)return this.finish(true,'solved');return {type:'correct',letter:key}}this.attempts--;if(!this.attempts)return this.finish(false,'attempts');return {type:'wrong',letter:key}}
 guessWord(raw,now){if(this.phase!=='play')return null;if(now>=this.deadline)return this.finish(false,'timeout');let key=wordKey(raw);if(!key)return {type:'invalid'};if(this.attemptedWords.has(key))return {type:'duplicate'};this.attemptedWords.add(key);if(key===wordKey(this.word))return this.finish(true,'solved');this.attempts--;if(!this.attempts)return this.finish(false,'attempts');return {type:'wrong'}}
 hint(now){if(this.phase!=='play'||this.hintUsed||!this.cfg.hangmanVowelHint)return {type:'invalid'};if(now>=this.deadline)return this.finish(false,'timeout');let vowel=[...this.word].map(letterKey).find(c=>'AEIOU'.includes(c)&&!this.used.has(c));if(!vowel)return {type:'no-hint'};this.hintUsed=true;return this.guessLetter(vowel,now)}
 finish(won,reason){if(this.phase!=='play')return null;let result=Object.freeze({teamIndex:this.teamIndex,round:this.roundIndex,word:this.word,won,reason,attempts:this.attempts,points:won?(this.cfg.kids?10:10+this.attempts*2):0});this.results.push(result);this.phase='result';return {type:'result',result}}
 continue(){if(this.phase!=='result')return false;this.turn++;this.phase=this.turn>=this.cfg.teams.length*this.cfg.rounds?'final':'ready';return true}
}
