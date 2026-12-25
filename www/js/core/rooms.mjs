// Deterministic walkable interiors. Each cave has two divider walls with different openings.
export const ROOM_KINDS=['guild','shop','lodge','cave'];
export const roomKey=r=>r.kind+':'+r.id;
export function roomSpec(r){if(!r||!ROOM_KINDS.includes(r.kind)||!Number.isInteger(r.id)||r.id<0||r.id>=(r.kind==='cave'?12:24))return null;let cave=r.kind==='cave',width=cave?21:r.kind==='guild'?15:13,height=cave?17:11,cx=Math.floor(width/2);return {width,height,door:{x:cx,y:height-1},spawn:{x:cx,y:height-2},npc:cave?null:{x:cx,y:r.kind==='shop'?2:3},chest:cave?{x:width-3,y:2}:null}}
export function roomTile(r,x,y,opened=false){let s=roomSpec(r);if(!s||x<0||y<0||x>=s.width||y>=s.height)return 'room-wall';if(x===s.door.x&&y===s.door.y)return 'door';if(x===0||y===0||x===s.width-1||y===s.height-1)return 'room-wall';if(s.npc&&x===s.npc.x&&y===s.npc.y)return 'npc';if(s.chest&&x===s.chest.x&&y===s.chest.y)return opened?'chest-open':'chest';
 if(r.kind==='cave'){let gaps=[4+(r.id%3),9+(r.id%2),13];if((x===6||x===14)&&!gaps.some(g=>y===g+(x===14?1:0))&&y<15)return 'room-wall';return 'stone-floor'}
 if(r.kind==='shop'&&y===4&&x>=4&&x<=8)return 'counter';
 if(r.kind==='guild'&&y===2&&(x===2||x===s.width-3))return 'counter';
 if(r.kind==='lodge'&&y===3&&(x===2||x===s.width-3))return 'bed';
 return 'floor'}
export function roomPassable(t){return ['floor','stone-floor','door'].includes(t)}
export function adjacent(p,o,range=1){return !!o&&Math.abs(p.x-o.x)+Math.abs(p.y-o.y)<=range}
export function normalizeRoom(raw){let s=roomSpec(raw);if(!s)return null;let r={kind:raw.kind,id:raw.id,x:Number.isInteger(raw.x)?raw.x:s.spawn.x,y:Number.isInteger(raw.y)?raw.y:s.spawn.y};if(!roomPassable(roomTile(r,r.x,r.y))){r.x=s.spawn.x;r.y=s.spawn.y}return r}
export function roomActions(w){let r=w.room,s=roomSpec(r);if(!s)return {exit:false,talk:false,loot:false};return {exit:adjacent(r,s.door),talk:adjacent(r,s.npc,2),loot:adjacent(r,s.chest)&&!w.treasures.includes(roomKey(r))}}
export function lootRoom(w){if(!w.room||!roomActions(w).loot||w.encounter)return false;w.treasures.push(roomKey(w.room));w.credits=Math.min(999999,w.credits+80+w.room.id*10);w.orbs=Math.min(999,w.orbs+3);return true}
