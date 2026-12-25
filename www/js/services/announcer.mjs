
import {classic} from '../data/announcer-classic.mjs';
import {kids} from '../data/announcer-kids.mjs';
const LOCALES={es:0,ca:1,en:2};
export class PhraseBag{
 constructor({rng=Math.random,storage=null}={}){this.rng=rng;this.storage=storage;this.bags=new Map();this.recent={};try{let raw=JSON.parse(storage?.getItem('adivina-phrase-history')||'{}');if(raw&&typeof raw==='object')this.recent=raw}catch{}}
 pick(event,{lang='es',child=false,team=''}={}){let bank=child?kids:classic,pool=bank[event];if(!pool?.length)return null;let index=LOCALES[lang]??0,key=(child?'kids':'classic')+'/'+lang+'/'+event;let bag=this.bags.get(key);let previous=Number.isInteger(this.recent[key])?this.recent[key]:-1;if(!bag?.length){bag=Array.from({length:pool.length},(_,i)=>i);for(let i=bag.length-1;i>0;i--){let j=Math.max(0,Math.min(i,Math.floor(this.rng()*(i+1))));[bag[i],bag[j]]=[bag[j],bag[i]]}if(bag.at(-1)===previous&&bag.length>1)[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];this.bags.set(key,bag)}let id=bag.pop();this.recent[key]=id;try{this.storage?.setItem('adivina-phrase-history',JSON.stringify(this.recent))}catch{}return pool[id][index].replaceAll('{team}',String(team).slice(0,120))}
}
export function commentaryEvent(kind,{streak=0,fast=false,record=false,perfect=false,tie=false}={}){if(kind==='letter')return 'correct';if(kind==='wrong')return 'skip';if(kind==='solved')return 'perfect';if(kind==='correct'){if([2,3,5,7,10].includes(streak))return 'streak'+streak;if(streak>10&&streak%5===0)return 'streak10';return fast?'fast':'correct'}if(kind==='end')return record?'record':perfect?'perfect':'end';if(kind==='victory')return tie?'tie':'victory';return ['ready','go','skip','timeout','clue'].includes(kind)?kind:null}
export function shouldSpeak(event,frequency,elapsed,rng=Math.random){if(!event)return false;if(['ready','go','record','perfect','end','victory','tie'].includes(event)||event.startsWith('streak'))return true;let p={low:.16,normal:.42,high:.8}[frequency]??.42;return elapsed>=({low:7000,normal:4500,high:2600}[frequency]??4500)&&rng()<p}
export {classic,kids};
