// Original Aurora campaign milestones; all rewards are claimed once.
export const QUESTS=[
{id:'first-catch',goal:1,key:'caught',reward:60,orb:3,title:{es:'Primer compañero',ca:'Primer company',en:'First companion'},desc:{es:'Captura tu primera criatura salvaje.',ca:'Captura la primera criatura salvatge.',en:'Capture your first wild creature.'}},
{id:'verdeluz',goal:1,key:'verdeluz',reward:90,orb:3,title:{es:'Camino a Verdeluz',ca:'Camí a Verdeluz',en:'Road to Verdeluz'},desc:{es:'Sigue la ruta hasta Verdeluz.',ca:'Segueix la ruta fins a Verdeluz.',en:'Follow the route to Verdeluz.'}},
{id:'wild-wins',goal:3,key:'wins',reward:120,orb:4,title:{es:'Aprendiz de combate',ca:'Aprenent de combat',en:'Battle apprentice'},desc:{es:'Gana tres combates salvajes.',ca:'Guanya tres combats salvatges.',en:'Win three wild battles.'}},
{id:'aurora',goal:1,key:'aurora',reward:180,orb:5,title:{es:'Corazón de la región',ca:'Cor de la regió',en:'Heart of the region'},desc:{es:'Descubre Ciudad Aurora.',ca:'Descobreix Ciutat Aurora.',en:'Discover Aurora City.'}},
{id:'sea',goal:2,key:'ferries',reward:200,orb:6,title:{es:'Explorador marítimo',ca:'Explorador marítim',en:'Seafarer'},desc:{es:'Viaja dos veces en barco.',ca:'Viatja dues vegades en vaixell.',en:'Travel by ferry twice.'}},
{id:'bestiary',goal:12,key:'caught',reward:300,orb:8,title:{es:'Naturalista',ca:'Naturalista',en:'Naturalist'},desc:{es:'Captura doce criaturas distintas.',ca:'Captura dotze criatures diferents.',en:'Capture twelve different creatures.'}},
{id:'region',goal:24,key:'visited',reward:600,orb:12,title:{es:'Cartógrafo de Aurora',ca:'Cartògraf d’Aurora',en:'Aurora cartographer'},desc:{es:'Descubre las 24 localidades de la región.',ca:'Descobreix les 24 localitats de la regió.',en:'Discover all 24 settlements.'}}
];
export function questProgress(w,q){return Math.min(q.goal,Math.max(0,({caught:w.caught?.length||0,verdeluz:w.visited?.includes(1)?1:0,aurora:w.visited?.includes(4)?1:0,wins:w.wins||0,ferries:w.ferries||0,visited:w.visited?.length||0})[q.key]||0))}
export function claimQuest(w,id){let q=QUESTS.find(q=>q.id===id);if(!q||w.claimed.includes(id)||questProgress(w,q)<q.goal)return false;w.claimed.push(id);w.credits=Math.min(999999,w.credits+q.reward);w.orbs=Math.min(999,w.orbs+q.orb);return true}
export function buyOrbs(w){if(w.credits<30||w.orbs>994)return false;w.credits-=30;w.orbs+=5;return true}
