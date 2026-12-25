import {seeded,makeCard} from './battle.mjs';
export const SIZE=48;
export function tile(x,y){if(x<0||y<0||x>=SIZE||y>=SIZE)return 'wall';if(x===24||y===24||x===25||y===25)return 'path';if(Math.abs(x-24)<5&&Math.abs(y-24)<5)return 'town';let r=seeded(x+'/'+y)();return r<.13?'tree':r<.20?'water':r<.62?'grass':'field'}
export function newWorld(name,style){return {name:String(name).trim().slice(0,24)||'Ranger',style:Number(style)%4||0,x:24,y:24,steps:0,orbs:12,xp:0,level:1,caught:[],encounter:null}}
export function walk(w,dx,dy){if(w.encounter||Math.abs(dx)+Math.abs(dy)!==1)return false;let x=w.x+dx,y=w.y+dy,t=tile(x,y);if(['wall','tree','water'].includes(t))return false;w.x=x;w.y=y;w.steps++;if(t==='grass'&&seeded('encounter/'+w.steps+'/'+x+'/'+y)()<.25){let id='wild/'+x+'/'+y+'/'+w.steps;w.encounter={id,hp:makeCard(id).hp}}return true}
export function weaken(w){if(!w.encounter)return;w.encounter.hp=Math.max(1,w.encounter.hp-18)}
export function capture(w,rng=Math.random){if(!w.encounter||w.orbs<=0)return false;w.orbs--;let e=w.encounter,ratio=e.hp/makeCard(e.id).hp;if(rng()<.15+.75*(1-ratio)){w.caught.push(e.id);w.xp+=25;w.level=1+Math.floor(w.xp/100);w.encounter=null;return true}return false}
export function loadWorld(storage){try{let w=JSON.parse(storage.getItem('adivina-world-v1'));return w&&Number.isInteger(w.x)&&Number.isInteger(w.y)&&Array.isArray(w.caught)?w:null}catch{return null}}
export function saveWorld(storage,w){try{storage.setItem('adivina-world-v1',JSON.stringify(w))}catch{}}
