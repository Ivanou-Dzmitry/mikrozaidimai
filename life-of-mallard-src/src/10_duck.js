// Утка игрока: еда, нырок, притяжение к корму.
/**
 * Показывает потерю рядом с уткой. kind: 'hp', 'energy' или 'mate' (здоровье самки).
 * Пока значок на экране, новые потери складываются (так копится урон от сточной воды).
 */
function lose(kind,n){const L=S.loss||(S.loss={}),b=L[kind];if(b&&b.t>0){b.n+=n;b.t=1.2}else L[kind]={n,t:1.2}}
/** что отнимало здоровье в последнее время: по этому экран конца называет причину */
function harm(why,n){if(why){const h=S.harm||(S.harm={});h[why]=(h[why]||0)+n}}
/** отнять здоровье; вода убивает до нуля, удары оставляют минимум min */
function damage(n,min=1,hit=true,why){if(S.relax&&hit)return; // в relax больно только от хлеба
 S.swampOk=false;const before=S.hp;S.hp=Math.max(min,S.hp-n);lose('hp',before-S.hp);harm(why,before-S.hp);
 if(hit&&n>=2)feathers(S.x,dy()); // удар, а не яд по капле и не хлеб
 if(sfxOnce('hurt',.9))globalThis.navigator?.vibrate?.(60)}
function eat(c,rich){sfx('eat');learnFood(SNACK[c]);S.hold=S.oy;S.energy=Math.max(0,S.energy-2*spendE());if(c===3){S.breadAt=S.d;S.food=Math.max(0,S.food-1);damage(DAMAGE.bread,1,false,'bread');boost(Math.min(16,100-S.energy));S.energy=Math.min(100,S.energy+16);hurt(1.4);say('Bread: energy up, health down')}else{S.food++;const[hp,en]=VALUE[c],k=rich?1.5:1;feed(hp*k,en*k);say(SNACK[c]+(rich?': rich food!':': healthy!'))}}
const hurt=t=>{S.hurt=Math.max(S.hurt,t)}; // красная вспышка
// еда делится: утке большая часть, остальное утятам
/** сколько энергии достаётся самой утке: с утятами часть уходит им */
const energyGain=en=>S.kids?Math.round(en*.7):en;
/** показать значок «+энергия» рядом с уткой */
const boost=n=>{S.boost={n:Math.round(n),t:1.1}};
function feed(n,en){const before=S.energy,part=S.kids?.7:1;addFat(FAT.food);store(Math.max(0,energyGain(en)-(100-S.energy))+Math.max(0,n*part-(100-S.hp)));if(S.skin&&S.kids)S.mhp=Math.min(100,S.mhp+10);S.energy=Math.min(100,S.energy+energyGain(en));boost(S.energy-before);if(S.kids){S.hp=Math.min(100,S.hp+n*.7);S.kfed=Math.min(100,S.kfed+70-6*S.kids);S.fed=1.5}else S.hp=Math.min(100,S.hp+n)}
// над уткой одна надпись за раз: новая заменяет прежнюю, иначе они ложатся друг на друга
function say(t){S.pop=[{t,x:S.x,y:dy()-70,a:1.6}]}
const dy=()=>BY+S.oy;
/** сколько сил сейчас нужно на взлёт (перелететь бревно дешевле) */
function flyCost(){const log=S.list.some(o=>o.beam&&logCovers(o,S.x)&&logGap(o)>-12&&logGap(o)<160);return(log?FLY.overLog:FLY.cost)*spendE()}
/** взлёт: пока S.fly>0, ничто внизу не задевает */
function fly(){if(S.mode!=='play'||S.paused||S.dive>0||S.fly>0)return;
 // перелететь бревно стоит столько же, сколько обплыть или поднырнуть
 const cost=flyCost();
 if(S.energy<cost){say('Too tired to fly');return}
 splash(S.x,dy(),1);sfx('fly');S.energy-=cost;lose('energy',cost);S.fly=FLY.time;for(const o of S.list)o.free?.();S.walk=0;S.isle=0;S.chan=false}
/** высота полёта 0..1: плавный взлёт и посадка */
const lift=()=>S.fly>0?Math.min(1,Math.min(FLY.time-S.fly,S.fly)/.3):0;
function dive(){if(S.mode==='play'&&!S.paused&&S.dive<=0&&S.air>=1&&!S.walk&&!S.isle&&!S.fly&&!S.ford&&!S.whirl&&!rapidsAt()){const log=logAhead(),f=log?0:foodHere();S.eat=f;S.dur=f?DIVE_TIME.food[f-1]:DIVE_TIME.empty;// под бревном: нырок длиннее и проносит утку на ту сторону
  if(log){S.dur=.9;S.under=(logGap(log)+110+2*((log.hh||14)-14))/.9}else S.under=0;
  {const before=soaked();S.wet=Math.min(WET.max,(S.wet||0)+1);if(!before&&soaked())say('Feathers are wet! Preen on land')}
  S.dive=S.dur;S.air=0;splash(S.x,dy(),1);sfx('dive');
  // сколько энергии даст этот нырок (для растущего числа и шкалы)
  let light=0;for(const o of S.list)for(const q of o.light||[])if(!q.got&&Math.hypot(q.x-S.x,o.y+q.y-dy())<55)light=q.en||8;
  S.gain=f&&f<MAYBE?Math.min(100-S.energy+5,energyGain(light||BOTTOM_EN[f-1])):undefined;// на экране только итог: за кормом цена нырка вычитается из прибавки, пустой нырок показывает минус
  S.cost=Math.min(5*spendE(),S.energy);S.energy-=S.cost;if(!f||f===MAYBE)lose('energy',S.cost)}}
/** что лежит на дне под уткой: 0 ничего, иначе вид корма + 1 */
function foodHere(){const y=dy();for(const o of S.list){const f=o.foodBelow?.(y);if(f)return f}return 0}
/** ближайший полезный корм притягивает утку, когда палец отпущен */
function magnet(){const y=dy();let best=null,bd=125;const see=(x,fy)=>{const d=Math.hypot(x-S.x,fy-y);if(d<bd){bd=d;best={x,y:fy}}};
 for(const o of S.list)o.attract?.(see);return best}
/** вынырнули: забираем то, что было на дне рядом */
function surface(){S.hold=S.oy;S.vy=0;
 const y=dy();let found=0;
 for(const o of S.list){const f=o.harvest?.(y);if(f)found=f}
 splash(S.x,dy());if(!found)sfx('surface'); // с добычей звучит только еда, без всплеска поверх

 if(found){S.food++;sfx('pop'); // всплыла с добычей: один звук пузыря
  if(S.lightFood){feed(5,S.lightFood);S.lightFood=0;say('Snail: a light snack')}
  else{learnFood(FOOD[found-1]);feed(BOTTOM_HP,BOTTOM_EN[found-1]);say(FOOD[found-1]+': lots of energy!')}
  S.boost.n=Math.max(0,Math.round(S.boost.n-S.cost));if(S.loss)delete S.loss.energy}
 else if(S.eat&&S.eat<MAYBE)lose('energy',S.cost); // корм ушёл из-под клюва
}
// сколько ещё осталось от корма под уткой: 1 целый, 0 съеден
const left=(here)=>S.dive>0&&S.eat&&here?Math.max(0,S.dive/S.dur):1;
