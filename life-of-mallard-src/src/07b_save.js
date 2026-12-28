// Сохранение заплыва: закрыли игру или телефон выгрузил вкладку, а при следующем запуске всё на месте.
const RUN_KEY='mallard.run',RUN_EVERY=4;
let runSaved=0;
// снежное поле не префаб: его класс называем отдельно
const runClass=k=>k==='lakeduck'?LakeDuck:k==='snowfield'?Snowfield:k==='tracks'?Tracks:PREFABS[k]?.type;
/** записать партию; на стартовом экране сохранять нечего, старая запись убирается */
function saveRun(){
 try{if(S.mode==='start'){localStorage.removeItem(RUN_KEY);return}
  // Infinity в JSON не бывает, поэтому пишем его строкой
  localStorage.setItem(RUN_KEY,JSON.stringify(S,(k,v)=>v===Infinity?'Infinity':v))}catch(e){}}
/** прочитать партию и вернуть объектам их классы; null, если сохранения нет или оно не читается */
function loadRun(){
 try{const d=JSON.parse(localStorage.getItem(RUN_KEY),(k,v)=>v==='Infinity'?Infinity:v);
  if(!d||!d.v33||d.mode==='start')return null;
  const wake=w=>w&&Object.setPrototypeOf(w,Wake.prototype);
  d.list=d.list.filter(o=>runClass(o.k));
  for(const o of d.list){Object.setPrototypeOf(o,runClass(o.k).prototype);wake(o.wake);o.wakes?.forEach(wake)}
  // после возвращения игра стоит на паузе: игрок сам решает, когда плыть
  if(d.mode==='play')d.paused=true;
  return d}catch(e){return null}}
/** раз в несколько секунд и когда игра уходит с экрана */
function saveTick(dt){runSaved+=dt;if(runSaved>=RUN_EVERY){runSaved=0;saveRun()}}
document.addEventListener?.('visibilitychange',()=>{if(document.hidden&&S)saveRun()});
addEventListener('pagehide',()=>{if(S)saveRun()});
