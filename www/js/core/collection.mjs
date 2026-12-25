import {normalizeTraining,trainCollection} from './progression.mjs';

import {makeCard} from './battle.mjs';
export const COLLECTION_KEY='adivina-creature-collection-v1';
export function normalizeCollection(x){let ids=Array.isArray(x?.ids)?[...new Set(x.ids.filter(v=>typeof v==='string'&&v.length>0&&v.length<=120))].slice(0,600):[];let deck=Array.isArray(x?.deck)?[...new Set(x.deck.filter(v=>ids.includes(v)))].slice(0,3):[];let profiles=Object.fromEntries(ids.filter(id=>x?.profiles&&Object.hasOwn(x.profiles,id)).map(id=>[id,normalizeTraining(x.profiles[id])]));return {ids,deck,profiles,wins:Math.max(0,Math.floor(Number(x?.wins)||0)),matches:Math.max(0,Math.floor(Number(x?.matches)||0))}}
export function loadCollection(storage){try{return normalizeCollection(JSON.parse(storage?.getItem(COLLECTION_KEY)||'null'))}catch{return normalizeCollection(null)}}
export function saveCollection(storage,c){try{storage?.setItem(COLLECTION_KEY,JSON.stringify(normalizeCollection(c)));return true}catch{return false}}
export function starterCollection(seed){let ids=Array.from({length:6},(_,i)=>String(seed).slice(0,80)+'/starter/'+i);return normalizeCollection({ids,deck:ids.slice(0,3)})}
export function toggleDeck(c,id){if(!c.ids.includes(id))return c;let deck=c.deck.includes(id)?c.deck.filter(x=>x!==id):c.deck.length<3?[...c.deck,id]:c.deck;return {...c,deck}}
export function finishMatch(c,{won,seed}){let next={...c,ids:[...c.ids],matches:c.matches+1,wins:c.wins+(won?1:0)};if(won&&next.ids.length<600){let id=String(seed).slice(0,80)+'/reward/'+next.matches;if(!next.ids.includes(id))next.ids.push(id)}return won?trainCollection(next,c.deck,20):next}
export function deckCards(c,lang){return c.deck.map(x=>makeCard(x,lang))}
