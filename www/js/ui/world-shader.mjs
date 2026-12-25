// Transparent GLSL compositor; CSS remains a usable fallback.
export const VERTEX='attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5; gl_Position=vec4(position,0.,1.);}';
export const FRAGMENT=`precision mediump float;
varying vec2 uv;
uniform float time,weather,night;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
vec4 over(vec4 a,vec4 b){float k=b.a+a.a*(1.-b.a);return vec4((b.rgb*b.a+a.rgb*a.a*(1.-b.a))/max(k,.0001),k);}
void main(){
vec2 p=uv; float t=time;
float cloud=noise(p*3.+vec2(t*.033,t*.018))*.65+noise(p*6.-vec2(t*.018,0.))*.35;
vec4 c=vec4(.10,.19,.21,smoothstep(.43,.72,cloud)*.19*(1.-step(3.5,weather)));
float sun=pow(max(0.,1.-length(p-vec2(.12,.95))),2.);
c=over(c,vec4(1.,.88,.53,sun*.15*(1.-night)*(1.-step(3.5,weather))));
c=over(c,vec4(.13,.21,.45,night*(.12+.18*smoothstep(.2,.8,length(p-.5)))));
if(weather>1.5&&weather<2.5){vec2 q=vec2(p.x+p.y*.27,p.y+t*.85)*vec2(51.,13.);float h=hash(floor(q));float drop=(1.-smoothstep(.035,.09,abs(fract(q.x)-.5)))*smoothstep(.15,.28,fract(q.y))*(1.-smoothstep(.55,.9,fract(q.y)))*step(.52,h);c=over(c,vec4(.79,.92,1.,drop*.48));c=over(c,vec4(.20,.36,.43,.075));}
if(weather>2.5&&weather<3.5){float fog=smoothstep(.35,.8,noise(p*vec2(4.,7.)+vec2(t*.045,0.)));c=over(c,vec4(.83,.90,.91,fog*.22));}
if(weather>.5&&weather<1.5){float line=smoothstep(.88,.97,noise(vec2(p.x*4.-t*.9,p.y*51.)));c=over(c,vec4(.95,1.,.87,line*.17));}
if(weather>3.5&&weather<4.5)c=over(c,vec4(.08,.12,.20,.28*smoothstep(.12,.68,length(p-.5))));if(weather>4.5)c=over(c,vec4(1.,.82,.53,.04));gl_FragColor=c;
}`;
export class WorldShader{
 constructor(){this.canvas=document.createElement('canvas');this.canvas.className='world-shader';this.canvas.setAttribute('aria-hidden','true');this.frame=0;this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.start=performance.now();this.motionChange=()=>this.draw(performance.now());this.motion.addEventListener('change',this.motionChange);
 this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.fail('context-lost')});this.canvas.addEventListener('webglcontextrestored',()=>{if(this.disposed)return;this.gl=null;this.init();if(this.map?.isConnected)this.attach(this.map,this.state)});this.init()}
 init(){try{let gl=this.canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,stencil:false});if(!gl)throw Error('WebGL unavailable');this.gl=gl;let make=(type,source)=>{let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){let log=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(log)}return s};let vs=make(gl.VERTEX_SHADER,VERTEX),fs=make(gl.FRAGMENT_SHADER,FRAGMENT),program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));this.program=program;gl.useProgram(program);this.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);let a=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);this.uniforms=['time','weather','night'].map(n=>gl.getUniformLocation(program,n));this.ready=true;this.canvas.dataset.renderer='webgl';}catch(e){this.fail(String(e.message||e))}}
 fail(reason){this.ready=false;this.error=reason;cancelAnimationFrame(this.frame);this.frame=0;if(this.map){this.map.classList.remove('shader-active');this.map.dataset.renderer='css';this.map.dataset.shaderError=reason}this.canvas.remove()}
 attach(map,state={}){if(this.map!==map)this.map?.classList.remove('shader-active');this.map=map;this.state=state;this.weather=({clear:0,wind:1,rain:2,mist:3,cave:4,indoor:5})[state.weather]??0;this.night=state.night?1:0;if(!this.ready){map.dataset.renderer='css';map.dataset.shaderError=this.error||'unavailable';return}map.append(this.canvas);map.classList.add('shader-active');map.dataset.renderer='webgl';delete map.dataset.shaderError;this.draw(performance.now())}
 draw(now){cancelAnimationFrame(this.frame);this.frame=0;if(!this.ready||!this.canvas.isConnected)return;let gl=this.gl,w=Math.max(1,Math.min(768,Math.round(this.map.clientWidth*Math.min(devicePixelRatio||1,1.5)))),h=Math.max(1,Math.min(768,Math.round(this.map.clientHeight*Math.min(devicePixelRatio||1,1.5))));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}gl.viewport(0,0,w,h);gl.useProgram(this.program);let t=this.motion.matches?0:((now-this.start)/1000)%4096;[t,this.weather,this.night].forEach((v,i)=>gl.uniform1f(this.uniforms[i],v));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(gl.getError()!==gl.NO_ERROR){this.fail('WebGL draw failed');return}this.canvas.dataset.frames=String((Number(this.canvas.dataset.frames)||0)+1);if(!this.motion.matches)this.frame=requestAnimationFrame(t=>this.draw(t))}
 stop(){cancelAnimationFrame(this.frame);this.frame=0;this.map?.classList.remove('shader-active');this.canvas.remove();this.map=null}
 dispose(){this.stop();this.disposed=true;this.motion.removeEventListener('change',this.motionChange);if(this.gl&&!this.gl.isContextLost()){if(this.buffer)this.gl.deleteBuffer(this.buffer);if(this.program)this.gl.deleteProgram(this.program)}this.ready=false}
}
