// Создание и расстановка объектов, правила соседства и столкновения.
const make=k=>new PREFABS[k].type(k);
function place(o){o.place(S.d-o.y);return o}
// плавающее и донное не может оказаться на ледяном поле
const FLOAT=['floe','hat','kid'];
// столкновения плавающего: друг с другом, с затором и кромкой льда
function parts(o){if(o.k==='log'){const c=Math.cos(o.a),n=Math.sin(o.a);return[-42,-14,14,42].map(t=>({o,dx:c*t,dy:n*t,r:16}))}return[{o,dx:0,dy:0,r:o.k==='floe'?o.r:18}]}
function collide(){
 const sheets=S.list.filter(o=>o.k==='sheet');
 const jam=sheets.flatMap(sh=>sh.pile.map(q=>({k:'floe',jam:1,q,sh,x:q.x,y:sh.y+q.dy,r:q.r})));
 const f=S.list.filter(o=>FLOAT.includes(o.k)&&!o.ashore&&!o.drift).concat(jam); // ледоход считает iceStep
 for(let it=0;it<10;it++){
  const b=f.flatMap(parts);
  for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const p=b[i],q=b[j];if(p.o===q.o)continue;
   const dx=q.o.x+q.dx-p.o.x-p.dx,dy=q.o.y+q.dy-p.o.y-p.dy,d=Math.hypot(dx,dy)||1,over=p.r+q.r-d;
   if(over>0){const ux=dx/d*over/2,uy=dy/d*over/2;p.o.x-=ux;p.o.y-=uy;q.o.x+=ux;q.o.y+=uy}}
  for(const i of S.list)if(i.k==='isle')for(const p of f.flatMap(parts)){const o=p.o;if(o.jam)continue;
   const dx=o.x+p.dx-i.x,dy0=(o.y+p.dy-i.y)/.78,d=Math.hypot(dx,dy0)||1,over=i.r+p.r-d;if(over>0){o.x+=dx/d*over;o.y+=dy0/d*over*.78}}
  for(const o of f)o.x=water_(o.x,o.y,o.k==='log'?50:o.r||22);
  // кромка льда неподвижна: всё плавающее остаётся выше
  for(const sh of sheets)for(const p of f.flatMap(parts)){const o=p.o;if(o.jam||o.y>sh.y+40)continue;const low=o.y+p.dy+p.r-(sh.y-6);if(low>0)o.y-=low}
 }
 for(const o of jam){o.q.x=o.x;o.q.dy=o.y-o.sh.y}
}
// новое плавающее не появляется поверх того, что уже есть
function taken(o){const a=parts(o);return S.list.some(q=>FLOAT.includes(q.k)?parts(q).some(b=>a.some(p=>Math.hypot(o.x+p.dx-q.x-b.dx,o.y+p.dy-q.y-b.dy)<p.r+b.r)):q.k==='sheet'&&o.y>q.y-90&&o.y<q.y+q.h+60)}
/** мешает ли объект q островку i */
function nearIsle(i,q){
 const dy0=Math.abs(q.y-i.y);
 if(q.k==='sheet')return i.y>q.y-110&&i.y<q.y+q.h+110;
 if(q.k==='bridge')return dy0<150;                       // островок не бывает под мостом
 if(q.k==='rod')return i.y>q.y-q.len-100&&i.y<q.y+100;
 if(q.k==='toxic')return dy0<q.ry+i.r+40;
 if(['nest','pair','catfish','gull','fox','cat'].includes(q.k))return dy0<170;
 if(q.k==='boat')return q.y<H;
 return Math.hypot(q.x-i.x,q.y-i.y)<i.r+(q.r||30)+30;    // льдины, брёвна, корм, ждущие
}
/** мешает ли объект q бревну b */
function nearLog(b,q){
 const d=Math.abs(q.y-b.y);
 if(q.k==='sheet')return b.y>q.y-120&&b.y<q.y+q.h+120;
 if(q.k==='rod')return b.y>q.y-q.len-110&&b.y<q.y+110;
 if(q.k==='toxic')return d<q.ry+110;
 if(q.k==='boat')return q.y<H;
 if(['nest','pair','catfish','bridge','isle','gull','fox','cat','pike'].includes(q.k))return d<180;
 if(q.beam)return d<320;
 return d<80; // льдины, корм, ждущие
}
// стоки и ледяное поле несовместимы (тёплая грязная вода лёд не держит): между ними всегда чистая вода
const TOXIC_GAP=220;
const nearToxic=(sh,z)=>z.y+z.ry+TOXIC_GAP>sh.y&&z.y-z.ry-TOXIC_GAP<sh.y+sh.h;
/**
 * Добавляет объект в мир, если место подходит. Здесь все правила соседства:
 * что с чем не должно пересекаться. Если нельзя — объект просто не добавляется.
 */
// крупное: в местах со сценарием появляется только по нему, в остальных не чаще одного на экран
const BIG=['sheet','isle','nest','rod','cat','fox','gull','bridge','pier','log','toxic','boat','wreck','oil','whirl','fork','rapids','shallow','catfish','pike','inflow'];
/** ставим пункты сценария, до которых доплыли: появляются выше экрана */
function spawnPlan(step){
 for(const s of planSlots(S.d+420-step,S.d+420)){
  if(s.kind==='house')continue; // дома рисуются вместе с берегом
  if((s.kind==='cat'||s.kind==='gull'||s.kind==='catfish')&&S.skin)continue; // на селезня не охотятся
  const o=make(s.kind);o.y=S.d-s.w;if(s.kind==='isle'){o.x=W/2;o.look=townAt(s.w)>.5?'concrete':driftAt(s.w)>.5?'ice':undefined} // островок отдыха посередине: в стороне от берегов и лодки
  if(o.side!==undefined&&openNear(o.side,s.w))o.side=1-o.side;place(o);
  // сом: не у гнезда и не вторым рядом с уже живущим; бревно над ним убираем
  if(o.k==='catfish'){if(S.list.some(q=>(q.k==='nest'||q.k==='catfish')&&Math.abs(q.y-o.y)<500))continue;S.list=S.list.filter(q=>!(q.k==='log'&&Math.abs(q.y-o.y)<240))}
  // вокруг крупного не должно лежать мелочи
  S.list=S.list.filter(q=>!(['food','floe','snack','kid','tuft','rock','stump','hat'].includes(q.k)&&Math.abs(q.y-o.y)<(q.r||30)+(o.ry||o.r||90)));
  S.list.push(o);
  // у рыбака всегда есть чем угостить
  if(s.kind==='rod'){const t=make('snack');t.side=o.side;t.y=o.y+55;t.c=Math.random()<.5?1:3;place(t);S.list.push(t)}
 }
}
const BANKED=['fox','cat','gull','rod','toxic','pier','inflow','shallow','snack'];
/** лёгкое начало: в первые to пикселей реки нет ни опасностей, ни ледяных полей - только корм, утята и гнездо */
const EASY={to:1500,no:['sheet','fox','gull','cat','pike','catfish','whirl','rapids','fork','inflow','log','rod','pair','shallow']};
function add_(o){
 if(EASY.no.includes(o.k)&&S.d-o.y<EASY.to)return;
 // у каждой зоны реки свои обитатели и предметы
 {const z=PREFABS[o.k].zones,sg=PREFABS[o.k].seg;if(z&&!z.includes(zoneAt(S.d-o.y))||sg&&!sg.includes(segAt(S.d-o.y)))return}
 // поле не заезжает в город ни одним краем
 if(o.k==='sheet'&&(townAt(S.d-o.y)>0||townAt(S.d-o.y-o.h)>0))return;
 if(BIG.includes(o.k)&&(planned(S.d-o.y)||S.list.some(q=>{const gap=o.counted?420:750; // заданному в levels.json хватает половины экрана
  return BIG.includes(q.k)&&o.y>q.y-gap&&o.y<q.y+(q.k==='sheet'?q.h:0)+gap})))return;
 // тому, что стоит на берегу, нужен берег: переносим на другую сторону или не ставим
 if(BANKED.includes(o.k)){const w=S.d-o.y;if(openNear(o.side??0,w)){o.side=1-(o.side??0);if(openNear(o.side,w))return}}
 // еда не лежит на крыше: сдвигаем за дом
 if(o.k==='snack'){const to=pastHouse(S.d-o.y,o.side);if(to)o.y=S.d-to}
 // у дома не ставим удочку, кота, гнездо, лису, чайку и мостки: переносим на другой берег
 if(['rod','cat','nest','fox','pier','gull'].includes(o.k)){const w=S.d-o.y,a=w-60,b=w+(o.len||0)+60,at=side=>{for(let k=a;k<=b;k+=30)if(yard(k,side)>HOUSE.yard*.6)return true};
  if(at(o.side??0)){o.side=1-(o.side??0);if(at(o.side))return}}
 // в ледоходе и рядом с ним только корм и утята: ни полей, ни островов, ни водоворотов (льдины идут рядами)
 // на снежном поле только то, что оно принесло с собой
 if(snowTouch(S.d-o.y-(o.h||o.ry||0),S.d-o.y+(o.ry||0)))return;
 // где плывут льдины, нет ничего, кроме корма и утят: ни развилок, ни ледяных полей, даже краем
 if(!['food','kid'].includes(o.k)&&iceTouch(S.d-o.y-(o.h||o.ry||0),S.d-o.y+(o.ry||0)))return;
 // бревно лежит поперёк реки: вокруг него должно быть свободно, чтобы обплыть или нырнуть
 if(o.k==='log'||o.k==='pier'){o.place(S.d-o.y);
  // мосткам мелочь не помеха (убираем её), иначе они почти не появляются
  const small=o.k==='pier'?['food','floe','snack','kid','tuft','rock','stump','hat']:['food','tuft','stump','hat'];
  if(S.list.some(q=>!small.includes(q.k)&&nearLog(o,q)))return;S.list=S.list.filter(q=>!(small.includes(q.k)&&nearLog(o,q)))}
 else if(S.list.some(q=>q.beam&&nearLog(q,(place(o),o))))return;
 // островок ни с чем не пересекается, и на него ничего не появляется
 if(o.k==='isle'){o.place(S.d-o.y);if(S.list.some(q=>nearIsle(o,q)))return}
 else if(S.list.some(q=>q.k==='isle'&&nearIsle(q,(place(o),o))))return;
 // отмель: только на чистом участке; на ней нет донного корма и пней
 if(o.k==='shallow'){o.place(S.d-o.y);if(townAt(S.d-o.y)>.1||S.list.some(q=>q.k==='sheet'?o.y+o.ry>q.y-60&&o.y-o.ry<q.y+q.h+60:['toxic','log','rod','boat','isle','nest','catfish','pair','bridge','shallow'].includes(q.k)&&Math.abs(q.y-o.y)<o.ry+(q.ry||110)))return
  S.list=S.list.filter(q=>!(['food','tuft','stump'].includes(q.k)&&Math.abs(q.y-o.y)<o.ry+30))}
 else if(S.list.some(q=>q.k==='shallow'&&(o.k==='sheet'?q.y+q.ry>o.y-60&&q.y-q.ry<o.y+o.h+60:['toxic','log','rod','boat','isle','nest','catfish','pair','bridge','food','tuft','stump'].includes(o.k)&&Math.abs(q.y-o.y)<q.ry+(['food','tuft','stump'].includes(o.k)?30:o.ry||110))))return;
 // чайка и лиса: не тесним их с другими угрозами, гнездом и льдом
 {const HUNT=['gull','fox','cat','pike'],APART=['toxic','nest','rod','catfish','pair','bridge','gull','fox','cat','pier','pike','whirl'],clash=(h,q)=>q.k==='sheet'?h.y>q.y-90&&h.y<q.y+q.h+90:APART.includes(q.k)&&Math.abs(q.y-h.y)<(q.ry||0)+220;
  if(HUNT.includes(o.k)){if((o.k==='fox'&&townAt(S.d-o.y)>0)||((o.k==='gull'||o.k==='cat')&&S.skin)||S.list.some(q=>clash(o,q)))return}
  else if((o.k==='sheet'||APART.includes(o.k))&&S.list.some(q=>HUNT.includes(q.k)&&(o.k==='sheet'?q.y>o.y-90&&q.y<o.y+o.h+90:Math.abs(q.y-o.y)<(o.ry||0)+220)))return}
 if(o.k==='pair'&&(townAt(S.d-o.y)>0||snowTouch(S.d-o.y,S.d-o.y,120)||S.list.some(q=>['toxic','nest','rod','catfish','bridge','isle','pair'].includes(q.k)&&Math.abs(q.y-o.y)<200)))return;
 if(o.k!=='pair'&&S.list.some(q=>q.k==='pair'&&(o.k==='sheet'?q.y>o.y-60&&q.y<o.y+o.h+60:['toxic','nest','rod','catfish'].includes(o.k)&&Math.abs(q.y-o.y)<200)))return;
 // сом живёт только за городом и вдали от прочих препятствий
 if(o.k==='catfish'&&(S.skin||townAt(S.d-o.y)>0||S.list.some(q=>(q.k==='sheet'&&o.y>q.y-90&&o.y<q.y+q.h+90)||(['toxic','nest','rod','bridge','isle','catfish'].includes(q.k)&&Math.abs(q.y-o.y)<240))))return;
 if(o.k!=='catfish'&&S.list.some(q=>q.k==='catfish'&&(o.k==='sheet'?q.y>o.y-90&&q.y<o.y+o.h+90:['toxic','nest','rod','bridge','isle'].includes(o.k)&&Math.abs(q.y-o.y)<240)))return;
 if(o.k==='rod'&&S.list.some(q=>(q.k==='sheet'&&o.y>q.y-60&&o.y-o.len<q.y+q.h+60)||((q.k==='toxic'||q.k==='nest'||q.k==='bridge')&&Math.abs(q.y-o.y)<(q.ry||60)+o.len)))return
 if((o.k==='sheet'&&S.list.some(q=>q.k==='rod'&&q.y>o.y-60&&q.y-q.len<o.y+o.h+60)))return
 if(o.k==='toxic'&&S.list.some(q=>q.k==='rod'&&Math.abs(q.y-o.y)<o.ry+q.len))return
 if(['nest','bridge','isle'].includes(o.k)&&S.list.some(q=>q.k==='rod'&&o.y>q.y-q.len-90&&o.y<q.y+90))return;
 const zone=S.list.find(q=>q.k==='toxic');
 if(o.k==='sheet'&&S.list.some(q=>q.k==='toxic'&&nearToxic(o,q)))return
 if(o.k==='toxic'){if(S.list.some(q=>q.k==='sheet'&&nearToxic(q,o)))return
  S.list=S.list.filter(q=>!(['food','isle','nest','snack','kid','hat','floe','tuft','stump'].includes(q.k)&&Math.abs(q.y-o.y)<o.ry+60))}
 else if(zone&&['food','isle','nest','snack','kid','hat','floe','tuft','stump'].includes(o.k)&&Math.abs(o.y-zone.y)<zone.ry+60)return;
 if(o.k==='sheet'){S.list=S.list.filter(q=>!([...FLOAT,'food','isle','tuft','stump','rock'].includes(q.k)&&q.y>o.y-90&&q.y<o.y+o.h+60))}
 else{const sh=S.list.find(q=>q.k==='sheet'&&o.y>q.y-90&&o.y<q.y+q.h+60);
  if(sh){if(FLOAT.includes(o.k))o.y=sh.y-(o.r||22)-rnd(60,120);else if(o.k==='food'||o.k==='isle'||o.k==='tuft'||o.k==='stump')return}}
 if(o.k==='boat'&&(townAt(S.d-o.y)<.95||S.list.some(q=>q.k==='boat'||(q.k==='sheet'&&q.y<H)||(['bridge','isle','nest'].includes(q.k)&&q.y<H))))return;
 if(['sheet','isle','nest','bridge'].includes(o.k)&&S.list.some(q=>q.k==='boat'&&q.y<260))return;
 // пни только в болоте за городом и не впритык к другим объектам
 if(o.k==='stump'){o.place(S.d-o.y);if(!murkyAt(S.d-o.y)||townAt(S.d-o.y)>.1||S.list.some(q=>q.k!=='sheet'&&Math.hypot((q.x??o.x)-o.x,q.y-o.y)<95))return}
 place(o);if(FLOAT.includes(o.k)&&taken(o))return;
 // над сомом и рядом с ним нет ни льдин, ни пней, ни травы, ни камней: его должно быть видно
 const under=(f,q)=>Math.abs(q.y-f.y)<(q.r||30)+75&&(q.x-f.edge)*(f.side?-1:1)<f.span*.65+(q.r||30);
 const HIDE=['floe','log','stump','tuft','rock'];
 if(o.k==='catfish')S.list=S.list.filter(q=>!(HIDE.includes(q.k)&&under(o,q)));
 else if(HIDE.includes(o.k)&&S.list.some(f=>f.k==='catfish'&&under(f,o)))return;
 // утята не появляются в стоках
 if(o.k==='kid'&&S.list.some(z=>z.k==='toxic'&&inZone(z,o.x,o.y,1.25)))return;
 {const near=(r,q)=>q.k==='sheet'?r.y>q.y-RAPIDS.apart&&r.y<q.y+q.h+RAPIDS.apart:Math.abs(q.y-r.y)<(['pike','catfish'].includes(q.k)?RAPIDS.fish:RAPIDS.apart)+(q.ry||0),LOOSE=['floe','food','snack','tuft','stump','hat'];
  if(o.k==='rapids'){if(S.list.some(q=>!LOOSE.includes(q.k)&&(near(o,q)||q.k==='whirl')))return;S.list=S.list.filter(q=>!(LOOSE.includes(q.k)&&Math.abs(q.y-o.y)<RAPIDS.apart))}
  else if(S.list.some(r=>r.k==='rapids'&&(o.k==='whirl'?r.y<H:near(r,o))))return}
 {// развилка занимает длинный участок: рядом с ней ничего крупного
  const hits=(f,q,pad)=>{const top=q.k==='sheet'||q.k==='fork'?q.y:q.y-(q.ry||0),end=q.k==='sheet'||q.k==='fork'?q.y+q.h:q.y+(q.ry||0),m=['pike','catfish'].includes(q.k)?300:pad;return end>f.y-m&&top<f.y+f.h+m},LOOSE=['floe','food','snack','tuft','stump','hat','kid','rock'];
  if(o.k==='fork'){o.place(S.d-o.y);if(S.list.some(q=>!LOOSE.includes(q.k)&&(q.k==='whirl'||hits(o,q,130))))return;S.list=S.list.filter(q=>!(LOOSE.includes(q.k)&&hits(o,q,30)))}
  else if(S.list.some(f=>f.k==='fork'&&(o.k==='whirl'?f.y<H:hits(f,o,LOOSE.includes(o.k)?30:130))))return;
  // камни только там, где свободно
  if(o.k==='rock'&&S.list.some(q=>q.k==='sheet'?o.y>q.y-80&&o.y<q.y+q.h+80:Math.abs(q.y-o.y)<(q.ry||0)+100))return}
 {// приток рассекает берег: напротив и рядом ничего крупного
  const hits=(f,q)=>{const long=q.k==='sheet'||q.k==='fork',top=long?q.y:q.y-(q.ry||0),end=long?q.y+q.h:q.y+(q.ry||0),m=['pike','catfish'].includes(q.k)?300:190;return end>f.y-m&&top<f.y+m},LOOSE=['floe','food','snack','tuft','stump','hat','kid','rock'];
  {const BANKY=['tuft','snack','rock','stump','log','pier','shallow','isle'],by=(p,q)=>Math.abs(p.y-q.y)<OXBOW.half+(q.ry||0)+60;
   if(o.k==='pike'){if(S.list.some(q=>['log','pier','shallow','isle'].includes(q.k)&&by(o,q)))return;S.list=S.list.filter(q=>!(BANKY.includes(q.k)&&by(o,q)))}
   else if(BANKY.includes(o.k)&&S.list.some(q=>q.k==='pike'&&by(q,o)))return}
  if(o.k==='inflow'){if(S.list.some(q=>!LOOSE.includes(q.k)&&(q.k==='whirl'||hits(o,q))))return;S.list=S.list.filter(q=>!(['rock','snack','tuft'].includes(q.k)&&Math.abs(q.y-o.y)<150))}
  else if(S.list.some(f=>f.k==='inflow'&&(o.k==='whirl'?f.y<H:(!LOOSE.includes(o.k)||['rock','snack','tuft'].includes(o.k))&&hits(f,o))))return}
 // вокруг ржавой машины свободно, и сама она не ложится поверх крупного
 if(o.k==='wreck'&&(townAt(S.d-o.y)<.95||S.list.some(q=>q.k==='boat'||(q.k==='sheet'&&q.y<o.y+200&&q.y+q.h>o.y-200)||(['wreck','oil','toxic','bridge','rod','isle','nest','log'].includes(q.k)&&Math.abs(q.y-o.y)<320))))return;
 if(['sheet','toxic','bridge','rod','isle','nest','boat','oil','log'].includes(o.k)&&S.list.some(q=>q.k==='wreck'&&(o.k==='boat'?q.y<H:o.k==='sheet'?q.y>o.y-200&&q.y<o.y+o.h+200:Math.abs(q.y-o.y)<300)))return;
 const SOLID=['sheet','isle','nest','shallow','log','catfish','rod','toxic','bridge','whirl'];
 if(o.k==='whirl'&&S.list.some(q=>SOLID.includes(q.k)&&q.y>o.y-250&&q.y<o.y+(['sheet','nest','toxic','bridge','rod'].includes(q.k)?450:260)))return;
 if(o.k!=='whirl'&&SOLID.includes(o.k)&&S.list.some(q=>q.k==='whirl'&&q.y<260))return;
 if(tutOn()&&TUT_CALM.includes(o.k))return; // во время обучения тихо
 // личная зона хищника: то, что ещё за краем экрана, убираем; на виду ничего не пропадает
 if(PREY.includes(o.k)&&S.list.some(h=>LAIR.includes(h.k)&&inLair(h,o.x,o.y)))return;
 // чужая пара не плавает рядом с гнездом
 if((o.k==='nest'||o.k==='pair')&&S.list.some(q=>q.k===(o.k==='nest'?'pair':'nest')&&Math.abs(q.y-o.y)<750))return;
 // у гнезда хищник не селится
 if(LAIR.includes(o.k)){const inside=S.list.filter(q=>PREY.includes(q.k)&&inLair(o,q.x,q.y));
  if(inside.some(q=>q.y>-30||q.k==='nest'))return;S.list=S.list.filter(q=>!inside.includes(q))}
 S.list.push(o)}
/** враги и препятствия по числу из levels.json: не нашлось места - пробуем ещё, пока не кончится их отрезок */
function spawnCounted(step){
 const P=S.pend??=[];for(const q of freeSlots(S.d+300-step,S.d+300))P.push({k:q.k,until:q.until,at:S.d});
 S.pend=P.filter(q=>{if(S.d+300>q.until+150)return false;if(S.d<q.at)return true;
  const o=make(q.k);o.counted=1;add_(o);if(!S.list.includes(o)){q.at=S.d+150;return true}
  // у рыбака всегда есть чем угостить: хлеб или кукуруза на берегу рядом с удочкой
  if(q.k==='rod'){const t=make('snack');t.side=o.side;t.y=o.y+55;t.c=Math.random()<.5?1:3;place(t);if(!S.list.some(h=>LAIR.includes(h.k)&&inLair(h,t.x,t.y)))S.list.push(t)}
  return false})
}
/** Появление новых объектов по мере продвижения вперёд на step пикселей. */
function spawnAhead(step){
 spawnTracks();floeStream();
 // ледоход: крупные льдины рядами
 // следующая утка для селезня
 // страховка: утки нет ни за спиной, ни на реке (щука, лиса, отстала и уплыла), значит скоро появится снова
 if(S.skin&&!S.kids&&!(S.mateIn>0)&&!S.list.some(q=>q.k==='kid'))S.mateIn=600;
 if(S.skin&&S.mateIn>0&&(S.mateIn-=step)<=0){S.mateIn=0;if(snowTouch(S.d,S.d+100)||S.list.some(q=>(q.k==='sheet'&&q.y<0&&q.y+q.h>-160)||(q.k==='toxic'&&q.y<150)))S.mateIn=200;else{spawnMate(-60);S.next.nest=3200}}
 ensureSnow();spawnPlan(step);spawnCounted(step);
 for(const k in PREFABS)if(!PREFABS[k].stream&&!MANAGED.includes(k)&&(S.next[k]-=step)<=0){
  const P=PREFABS[k],o=make(k);add_(o);
  if((P.retry||BIG.includes(k))&&!S.list.includes(o)){S.next[k]=350;continue}
  if(k==='rapids'&&Math.random()<RAPIDS.twin)twinRapids(o);
  const z=zoneAt(S.d+300);
  S.next[k]=rnd(...P.gap)*(P.coldShrinks?1-.7*cold():1)*((z==='city'?P.city:z==='village'?P.village??P.country:z==='swamp'?P.swamp??P.country:P.country)||1)
 }
}
