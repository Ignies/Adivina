
export function shuffleCards(arr,rng=Math.random){let a=[...arr];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export class HumorGame{
 constructor({rng=Math.random}={}){this.rng=rng;this.phase='setup'}
 start(names,deck,target=5){if(names.length<3||names.length>8||deck.responses.length<names.length*5||!deck.prompts.length)return false;this.names=[...names];this.points=names.map(()=>0);this.deck=deck;this.target=Math.max(1,Math.min(10,Number(target)||5));this.judge=0;this.round=0;this.responses=shuffleCards(deck.responses,this.rng);this.discard=[];this.prompts=[];this.hands=names.map(()=>Array.from({length:5},()=>this.draw()));this.nextRound();return true}
 draw(){if(!this.responses.length){this.responses=shuffleCards(this.discard,this.rng);this.discard=[]}return this.responses.pop()}
 nextRound(){this.round++;if(!this.prompts.length)this.prompts=shuffleCards(this.deck.prompts,this.rng);this.prompt=this.prompts.pop();this.entries=[];this.order=this.names.map((_,i)=>i).filter(i=>i!==this.judge);this.cursor=0;this.phase='handoff'}
 get player(){return this.order[this.cursor]}
 revealHand(){if(this.phase!=='handoff')return false;this.phase='choose';return true}
 submit(index){if(this.phase!=='choose'||!Number.isInteger(index)||index<0||index>=this.hands[this.player].length)return false;let player=this.player,card=this.hands[player].splice(index,1)[0];this.entries.push({player,card});this.cursor++;if(this.cursor===this.order.length){this.entries=shuffleCards(this.entries,this.rng);this.phase='judge-handoff'}else this.phase='handoff';return true}
 revealEntries(){if(this.phase!=='judge-handoff')return false;this.phase='judge';return true}
 chooseWinner(index){if(this.phase!=='judge'||!Number.isInteger(index)||!this.entries[index])return false;this.winner=this.entries[index];this.points[this.winner.player]++;for(let e of this.entries)this.discard.push(e.card);for(let p of this.order)this.hands[p].push(this.draw());this.phase=this.points[this.winner.player]>=this.target?'final':'result';return true}
 continue(){if(this.phase!=='result')return false;this.judge=(this.judge+1)%this.names.length;this.nextRound();return true}
}
