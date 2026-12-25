
export class TiltSensor{
 constructor({onGesture,settings,env=globalThis,now=()=>Date.now()}){this.onGesture=onGesture;this.settings=settings;this.env=env;this.now=now;this.reset();this.mode='off';this.motion=e=>{let g=e.accelerationIncludingGravity;if(!g||![g.x,g.y,g.z].every(Number.isFinite))return;let n=Math.hypot(g.x,g.y,g.z);if(n>5&&n<15)this.sample(Math.asin(Math.max(-1,Math.min(1,g.z/n)))*180/Math.PI,'motion')};this.orientation=e=>{if(Number.isFinite(e.beta)&&Number.isFinite(e.gamma))this.sample(Math.asin(Math.max(-1,Math.min(1,Math.cos(e.beta*Math.PI/180)*Math.cos(e.gamma*Math.PI/180))))*180/Math.PI,'orientation')};env.addEventListener?.('devicemotion',this.motion);env.addEventListener?.('deviceorientation',this.orientation)}
 reset(){this.base=null;this.angle=null;this.samples=[];this.last=-Infinity;this.source='';this.armed=true}
 setMode(mode){this.mode=mode;if(mode==='off'||mode==='calibrate'||mode==='test')this.reset()}
 calibrate(){if(this.angle!==null){this.base=this.angle;this.armed=true;this.samples=[]}}
 sample(a,source){if(this.mode==='off'||!Number.isFinite(a))return;let t=this.now();if(source==='orientation'&&this.source==='motion'&&t-this.last<1200)return;if(this.source!==source){this.reset();this.source=source}this.last=t;this.angle=this.angle===null?a:this.angle*.65+a*.35;if(this.mode==='calibrate'||this.base===null){this.samples.push(this.angle);if(this.samples.length>30)this.samples.shift();this.base=this.samples.reduce((a,b)=>a+b,0)/this.samples.length;return}let d=this.angle-this.base,s=this.settings();if(Math.abs(d)<Math.min(12,s.sensitivity*.5)){this.armed=true;return}if(this.mode==='play'&&this.armed&&Math.abs(d)>s.sensitivity){this.armed=false;this.onGesture(s.invert?d<0:d>0)}}
 status(){return {active:this.now()-this.last<1500,source:this.source,angle:this.angle,delta:this.angle===null?0:this.angle-(this.base??this.angle)}}
 async permissions(){let jobs=[];for(let E of [this.env.DeviceMotionEvent,this.env.DeviceOrientationEvent])if(typeof E?.requestPermission==='function')try{jobs.push(E.requestPermission())}catch{};return Promise.allSettled(jobs)}
 async landscape(){try{await this.env.document.documentElement.requestFullscreen?.()}catch{}try{await this.env.screen.orientation?.lock?.('landscape')}catch{}}
 leave(){this.setMode('off');try{this.env.screen.orientation?.unlock?.()}catch{}try{this.env.document.exitFullscreen?.()?.catch(()=>{})}catch{}}
 destroy(){this.env.removeEventListener?.('devicemotion',this.motion);this.env.removeEventListener?.('deviceorientation',this.orientation)}
}
