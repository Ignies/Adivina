
const motifs={
 ready:[[330,440,550],[392,494,659],[294,440,587],[349,466,698]],
 go:[[660,990],[523,784,1047],[587,880],[440,659,880]],
 correct:[[523,659,784],[587,740,880],[659,784,1047],[494,659,988],[440,587,880],[523,784,1047]],
 combo:[[440,660,880,1320],[523,784,1047,1568],[392,587,784,1175],[587,880,1175,1760]],
 skip:[[380,285],[440,330],[330,247],[494,370]],
 timeout:[[220,165],[294,196],[262,175]],
 end:[[392,523,659,784],[440,554,659,880],[349,466,587,698]],
 victory:[[392,523,659,784,1047],[440,587,740,880,1175],[349,523,698,880,1047]],
 letter:[[659,880],[587,784],[523,698],[740,988]],
 wrong:[[330,262],[392,294],[440,330]],
 solved:[[523,659,784,1047,1319],[440,587,740,880,1175],[392,523,659,1047,1319]]
};
export class SfxVariants{
 constructor(rng=Math.random){this.rng=rng;this.bags=new Map();this.last=new Map()}
 pick(kind){let pool=motifs[kind]||motifs.correct,bag=this.bags.get(kind);if(!bag?.length){bag=pool.map((_,i)=>i);for(let i=bag.length-1;i>0;i--){let j=Math.floor(this.rng()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}if(bag.length>1&&bag.at(-1)===this.last.get(kind))[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];this.bags.set(kind,bag)}let i=bag.pop();this.last.set(kind,i);return [...pool[i]]}
}
