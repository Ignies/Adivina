// A held direction survives DOM updates. One source at a time, no queued movement.
export const DIRECTIONS=Object.freeze({ArrowUp:'0,-1',ArrowDown:'0,1',ArrowLeft:'-1,0',ArrowRight:'1,0',w:'0,-1',s:'0,1',a:'-1,0',d:'1,0'});
export class HeldDirection{
 constructor({move,enabled,setTimer=setTimeout,clearTimer=clearTimeout,delay=260,interval=180}){Object.assign(this,{move,enabled,setTimer,clearTimer,delay,interval});this.source=null;this.timer=null}
 start(source,dir){if(!Object.values(DIRECTIONS).includes(dir)||!this.enabled())return false;if(this.source===source&&this.dir===dir)return true;this.stop();this.source=source;this.dir=dir;this.move(dir);if(this.enabled())this.timer=this.setTimer(()=>this.repeat(),this.delay);else this.stop();return true}
 repeat(){this.timer=null;if(!this.source||!this.enabled()){this.stop();return}this.move(this.dir);if(this.enabled())this.timer=this.setTimer(()=>this.repeat(),this.interval);else this.stop()}
 stop(source){if(source!==undefined&&this.source!==source)return;if(this.timer!==null)this.clearTimer(this.timer);this.timer=null;this.source=null;this.dir=null}
}
