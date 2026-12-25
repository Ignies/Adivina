
export function musicProfile({phase='setup',streak=0,remaining=Infinity,kids=false}={}){
 if(!['countdown','play','feedback'].includes(phase))return {active:false,level:0,bpm:0};
 if(phase==='countdown')return {active:true,level:1,bpm:kids?96:110};
 let combo=streak>=10?4:streak>=5?3:streak>=3?2:1,urgency=remaining<=3?4:remaining<=8?3:remaining<=15?2:1;
 let level=Math.max(combo,urgency);if(kids)level=Math.min(level,3);
 return {active:true,level,bpm:kids?[0,96,106,114][level]:[0,108,120,132,148][level]};
}
const hz=n=>440*2**((n-69)/12);
const chords=[[45,57,60,64],[41,53,57,60],[48,60,64,67],[43,55,59,62],[50,57,62,65],[45,57,60,64],[41,57,60,65],[43,55,59,65]];
const kidsChords=[[48,60,64,67],[53,65,69,72],[55,67,71,74],[48,60,64,67]];
export function notesAt(step,level,kids=false){
 const harmony=kids?kidsChords:chords,bar=Math.floor(step/16)%harmony.length,p=step%16,c=harmony[bar],notes=[];
 if(p%4===0)notes.push({m:c[0],amp:.075,dur:.32,w:'triangle'});if(p===4||p===12)notes.push({m:38,amp:.025,dur:.075,w:'sine',noise:true});if(p%4===2)notes.push({m:80,amp:.012,dur:.035,w:'sine',noise:true});
 if(p===0||p===8)for(let m of c.slice(1))notes.push({m,amp:.022,dur:.54,w:'sine'});
 if(p%4===2)notes.push({m:c[0]+24,amp:.022,dur:.09,w:'sine'});
 if(level>=2&&p%2===0)notes.push({m:c[1+(Math.floor(p/2)+bar)%3]+12,amp:.025,dur:.09,w:kids?'sine':'triangle'});
 if(level>=3&&p%4===0)notes.push({m:c[0]-12,amp:.035,dur:.12,w:'sine',drop:true});
 if(level>=3&&p%2===1)notes.push({m:84+(p%4),amp:.012,dur:.035,w:'triangle'});
 if(level>=4&&p%4===3)notes.push({m:c[2]+12,amp:.018,dur:.08,w:'triangle'});
 if(p===0||p===6||p===12)notes.push({m:c[1+(bar+p)%3]+12,amp:.018,dur:.22,w:'sine'});return notes;
}
export function battleNotes(step,level){let p=step%16,bar=Math.floor(step/16)%8,roots=[45,45,48,43,41,45,43,40],r=roots[bar],mel=[12,19,15,19,24,19,15,12,10,17,14,17,22,17,14,10],out=[{m:r+mel[p],amp:.033,dur:.09,w:'square'}];if(p%2===0)out.push({m:r+(p%4===0?0:7),amp:.065,dur:.12,w:'triangle'});if(p%4===0)out.push({m:36,amp:.04,dur:.09,w:'sine',drop:true});if(level>=3&&p%2===1)out.push({m:r+24,amp:.018,dur:.05,w:'triangle'});return out}
export class AdaptiveMusic {
 constructor({context,bus,env=globalThis}){this.context=context;this.bus=bus;this.env=env;this.step=0;this.next=0;this.timer=null;this.profile={active:false,level:0,bpm:0};this.nodes=new Set();this.kids=false;this.bpm=108;}
 update(state){const profile=musicProfile(state);this.kids=!!state.kids;this.battle=!!state.battle;if(this.battle&&profile.active)profile.bpm=profile.level>=3?164:144;this.profile=profile;if(!profile.active){this.stop();return}if(this.timer===null){this.step=0;this.next=this.context.currentTime+.045;this.bpm=profile.bpm;this.timer=this.env.setInterval(()=>this.schedule(),35);this.schedule()}}
 schedule(){let c=this.context;if(!this.profile.active||c.state!=='running')return;if(this.next<c.currentTime-.1)this.next=c.currentTime+.035;let safe=0;while(this.next<c.currentTime+.12&&safe++<8){let target=this.profile.bpm;this.bpm+=(target-this.bpm)*.14;let interval=60/this.bpm/4;for(let n of (this.battle?battleNotes(this.step,this.profile.level):notesAt(this.step,this.profile.level,this.kids)))this.note(n,this.next,interval);this.step=(this.step+1)%(this.kids?64:128);this.next+=interval}}
 note(n,t,interval){try{let c=this.context,o=c.createOscillator(),g=c.createGain(),dur=Math.min(n.dur,interval*(n.dur>.3?4:1.5));o.type=n.w;o.frequency.setValueAtTime(hz(n.m),t);if(n.noise){o.frequency.exponentialRampToValueAtTime(Math.max(30,hz(n.m)*.25),t+dur)}if(n.drop)o.frequency.exponentialRampToValueAtTime(hz(n.m-7),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(n.amp,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(this.bus);this.nodes.add(o);o.onended=()=>{this.nodes.delete(o);o.disconnect();g.disconnect()};o.start(t);o.stop(t+dur+.01)}catch{}}
 stop(){if(this.timer!==null)this.env.clearInterval(this.timer);this.timer=null;for(let o of this.nodes)try{o.stop()}catch{}this.nodes.clear()}
}
