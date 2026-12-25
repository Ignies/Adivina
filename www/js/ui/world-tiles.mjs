// Kenney Tiny Town / Tiny Dungeon CC0, 12x11 packed 16px tiles.
// Source index verified against the original atlas. Custom sea and grass pixels share its palette.
import {tile} from '../core/world.mjs';
export const TILE=16,VIEW=13,ATLAS_COLUMNS=12;
export const atlasRect=i=>({x:(i%12)*16,y:Math.floor(i/12)*16,w:16,h:16});
export function roadIndex(n,s,w,e){return (n?(s?2:3):1)*12+(w?(e?1:2):0)}
const url=pack=>new URL('../../assets/kenney/'+pack+'/Tilemap/tilemap_packed.png',import.meta.url);
function loadImage(pack){return new Promise((resolve,reject)=>{let img=new Image();img.onload=()=>img.naturalWidth===192&&img.naturalHeight===176?resolve(img):reject(Error('Atlas dimensions'));img.onerror=reject;img.src=url(pack).href})}
const variation=(x,y)=>((x*73+y*137)%17+17)%17;
function rect(ctx,c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function stamp(ctx,img,i,x,y){let r=atlasRect(i);ctx.drawImage(img,r.x,r.y,16,16,x,y,16,16)}
function sea(ctx,x,y,n){rect(ctx,'#4298b4',x,y,16,16);rect(ctx,'#63b5c8',x,y+((n+3)%8),16,2);rect(ctx,'#8acdd6',x+(n%5),y+10,7,1)}
function rock(ctx,x,y,cave){rect(ctx,'#58636c',x+1,y+8,14,8);rect(ctx,'#78858a',x+3,y+5,10,9);rect(ctx,'#a9b1ad',x+6,y+2,5,4);rect(ctx,'#d9d7bd',x+7,y+2,3,2);if(cave){rect(ctx,'#33373f',x+4,y+10,8,6);rect(ctx,'#20242e',x+6,y+8,4,8)}}
export class WorldTiles{
 constructor(){this.canvas=document.createElement('canvas');this.canvas.className='world-pixel-canvas';this.canvas.width=this.canvas.height=VIEW*TILE;this.canvas.setAttribute('aria-hidden','true');this.base=document.createElement('canvas');this.base.width=this.base.height=VIEW*TILE;this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.assets=Promise.all([loadImage('tiny-town'),loadImage('tiny-dungeon')]).catch(()=>null);this.timer=null}
 async attach(camera,w){this.stop();this.camera=camera;let state={x:w.x,y:w.y,steps:w.steps},images=await this.assets;if(!images||this.camera!==camera||!camera.isConnected)return;try{this.build(state,images);camera.append(this.canvas);camera.dataset.tiles='kenney';this.draw(0);if(!this.motion.matches){let frame=0;this.timer=setInterval(()=>{if(!camera.isConnected){this.stop();return}this.draw(++frame)},150)}}catch{camera.dataset.tiles='svg';this.canvas.remove()}}
 build(w,[town,dungeon]){let c=this.base.getContext('2d');if(!c)throw Error('2D unavailable');c.imageSmoothingEnabled=false;c.clearRect(0,0,208,208);let grid=new Map(),get=(x,y)=>{let k=x+','+y;if(!grid.has(k))grid.set(k,tile(x,y));return grid.get(k)},objects=[],dynamic=[];for(let r=0;r<VIEW;r++)for(let col=0;col<VIEW;col++){let x=w.x+col-6,y=w.y+r-6,px=col*16,py=r*16,t=get(x,y),n=variation(x,y),ground=n<3?2:n<8?1:0;stamp(c,town,ground,px,py);if(t==='path'){let road=(x,y)=>get(x,y)==='path';stamp(c,town,roadIndex(road(x,y-1),road(x,y+1),road(x-1,y),road(x+1,y)),px,py)}else if(t==='town'||t==='house'||t==='port'){stamp(c,town,109,px,py);if(t==='house')objects.push(()=>{stamp(c,town,85,px,py);stamp(c,town,61,px,py-13)});if(t==='port'){rect(c,'#6e9ca7',px,py,16,16);rect(c,'#ad794d',px+1,py+7,14,7);rect(c,'#efd8a5',px+7,py+2,6,5);rect(c,'#76573e',px+6,py+2,1,9)}}else if(t==='tree'){objects.push(()=>{stamp(c,town,16,px,py);stamp(c,town,4,px,py-11)})}else if(t==='water'){sea(c,px,py,n);dynamic.push({t,px,py,n})}else if(t==='grass'){stamp(c,town,1,px,py);dynamic.push({t,px,py,n})}else if(t==='cave'||t==='mountain'){rock(c,px,py,t==='cave')}else if(t==='wall'){stamp(c,dungeon,40,px,py)}}
 for(let f of objects)f();this.dynamic=dynamic}
 draw(frame){let c=this.canvas.getContext('2d');if(!c)throw Error('2D unavailable');c.imageSmoothingEnabled=false;c.clearRect(0,0,208,208);c.drawImage(this.base,0,0);for(let {t,px,py,n} of this.dynamic){if(t==='water'){let x=(n+frame*2)%12;rect(c,'#a2dbe1',px+x,py+6,4,1)}else{let shift=(frame+n)%4<2?0:1;for(let i=0;i<3;i++){let x=px+2+i*5,y=py+9+(i%2)*3;rect(c,'#457e4c',x,y,2,4);rect(c,'#5fa252',x+shift,y-2,1,3);rect(c,'#b1d777',x+2,y-1,1,2)}}}this.canvas.dataset.frames=String(frame)}
 stop(){clearInterval(this.timer);this.timer=null;if(this.camera)delete this.camera.dataset.tiles;this.camera=null;this.canvas.remove()}
}
