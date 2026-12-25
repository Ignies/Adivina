import {seeded,makeCard} from './battle.mjs';
export const SIZE=160;
export const CITIES=[{name:'Villa Alba',x:24,y:24},{name:'Verdeluz',x:24,y:70},{name:'Puerto Brisa',x:70,y:70,port:true},{name:'Altacumbre',x:70,y:24},{name:'Ciudad Aurora',x:70,y:112},{name:'Isla Coral',x:132,y:70,port:true},{name:'Puerto Luna',x:132,y:112,port:true}];
export const ROUTES=[[0,1],[0,3],[1,2],[3,2],[2,4],[5,6]];
export const SEA=[[2,5],[4,6]];
const near=(x,y,c,r)=>Math.abs(x-c.x)<=r&&Math.abs(y-c.y)<=r;
const segment=(x,y,a,b)=>x>=Math.min(a.x,b.x)&&x<=Math.max(a.x,b.x)&&y>=Math.min(a.y,b.y)&&y<=Math.max(a.y,b.y)&&(a.x===b.x?Math.abs(x-a.x)<=1:Math.abs(y-a.y)<=1);
export function tile(x,y){if(x<0||y<0||x>=SIZE||y>=SIZE)return 'wall';let city=CITIES.find(c=>near(x,y,c,5));if(city){if(x===city.x&&y===city.y&&city.port)return 'port';if(Math.abs(x-city.x)<=1||Math.abs(y-city.y)<=1)return 'town';return (x+y)%3===0?'house':'town'}if(ROUTES.some(([a,b])=>segment(x,y,CITIES[a],CITIES[b])))return 'path';if(x>91&&x<119||x>=119&&(y<48||y>134)||x<8||y<8||y>145)return 'water';if((x-48)**2+(y-46)**2<64)return Math.abs(x-48)<2?'cave':'mountain';let r=seeded(x+'/'+y)();let forest=(x-42)**2+(y-90)**2<380||(x-46)**2+(y-16)**2<170;return r<(forest?.48:.08)?'tree':r<(forest?.88:.48)?'grass':'field'}
export function locationName(w){let c=CITIES.find(c=>near(w.x,w.y,c,5));if(c)return c.name;let i=ROUTES.findIndex(([a,b])=>segment(w.x,w.y,CITIES[a],CITIES[b]));return i>=0?'Route '+(i+1):tile(w.x,w.y)==='cave'?'Crystal Cave':'Wildlands'}
export function ferry(w){let c=CITIES.find(c=>c.port&&near(w.x,w.y,c,1));if(!c||w.encounter)return false;let dest=CITIES[c===CITIES[2]?5:c===CITIES[5]?6:2];w.x=dest.x;w.y=dest.y;return true}
export function newWorld(name,style){return {name:String(name).trim().slice(0,24)||'Ranger',style:Number(style)%4||0,x:24,y:24,steps:0,orbs:12,xp:0,level:1,caught:[],encounter:null}}
export function walk(w,dx,dy){if(w.encounter||Math.abs(dx)+Math.abs(dy)!==1)return false;let x=w.x+dx,y=w.y+dy,t=tile(x,y);if(['wall','tree','water','house','mountain'].includes(t))return false;w.x=x;w.y=y;w.steps++;if(['grass','cave'].includes(t)&&seeded('encounter/'+w.steps+'/'+x+'/'+y)()<.25){let id='wild/'+x+'/'+y+'/'+w.steps;w.encounter={id,hp:makeCard(id).hp}}return true}
export function weaken(w){if(!w.encounter)return;w.encounter.hp=Math.max(1,w.encounter.hp-18)}
export function capture(w,rng=Math.random){if(!w.encounter||w.orbs<=0)return false;w.orbs--;let e=w.encounter,ratio=e.hp/makeCard(e.id).hp;if(rng()<.15+.75*(1-ratio)){w.caught.push(e.id);w.xp+=25;w.level=1+Math.floor(w.xp/100);w.encounter=null;return true}return false}
export function loadWorld(storage){try{let w=JSON.parse(storage.getItem('adivina-world-v1'));return w&&Number.isInteger(w.x)&&Number.isInteger(w.y)&&Array.isArray(w.caught)?w:null}catch{return null}}
export function saveWorld(storage,w){try{storage.setItem('adivina-world-v1',JSON.stringify(w))}catch{}}
