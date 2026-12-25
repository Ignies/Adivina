
export const HISTORY_KEY='adivina-history-v1';
export const ACHIEVEMENTS=[
 ['first',['Primera partida','Primera partida','First show'],s=>s.games>=1],
 ['ten',['Diez partidas','Deu partides','Ten shows'],s=>s.games>=10],
 ['hundred',['100 aciertos','100 encerts','100 correct'],s=>s.correct>=100],
 ['combo',['Racha de diez','Ratxa de deu','Ten streak'],s=>s.best>=10],
 ['perfect',['Ronda perfecta','Ronda perfecta','Perfect round'],s=>s.perfect>=1],
 ['voice',['Maestro de palabras','Mestre de paraules','Word master'],s=>s.solved>=10],
 ['coop',['Equipo unido','Equip unit','United team'],s=>s.coop>=1]];
const empty=()=>({games:0,points:0,correct:0,best:0,perfect:0,solved:0,coop:0});
export function readHistory(storage){try{let x=JSON.parse(storage?.getItem(HISTORY_KEY)||'null');return {stats:{...empty(),...x?.stats},entries:Array.isArray(x?.entries)?x.entries.slice(0,50):[]}}catch{return {stats:empty(),entries:[]}}}
export function matchRecord(engine,mode,now=Date.now()){let rs=engine.results,ranking=engine.ranking;return {date:now,mode,lang:engine.cfg.lang,kids:!!engine.cfg.kids,teams:ranking.map(x=>({name:String(x.name).slice(0,40),score:x.score})),points:ranking.reduce((n,x)=>n+x.score,0),correct:rs.reduce((n,x)=>n+(x.stats?.correct??(x.won?1:0)),0),best:Math.max(0,...rs.map(x=>x.stats?.best??0)),perfect:rs.filter(x=>x.stats?.total>=5&&x.stats?.correct===x.stats.total).length,solved:mode==='hangman'?rs.filter(x=>x.won).length:0,coop:mode==='coop'&&ranking.reduce((n,x)=>n+x.score,0)>=engine.cfg.coopGoal?1:0}}
export function addRecord(storage,record){let h=readHistory(storage),s=h.stats;for(let k of ['points','correct','perfect','solved','coop'])s[k]=(Number(s[k])||0)+(Number(record[k])||0);s.games=(Number(s.games)||0)+1;s.best=Math.max(Number(s.best)||0,record.best||0);h.entries=[record,...h.entries].slice(0,50);try{storage?.setItem(HISTORY_KEY,JSON.stringify(h))}catch{}return h}
export function unlocked(stats){return ACHIEVEMENTS.filter(x=>x[2](stats)).map(x=>x[0])}
export function clearHistory(storage){try{storage?.removeItem(HISTORY_KEY)}catch{}}
