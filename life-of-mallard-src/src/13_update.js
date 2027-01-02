// Один шаг симуляции. update() читается сверху вниз; части вынесены в функции.
/** Шаг игры, dt в секундах. */
function update(dt){
 if(S.paused||S.mode==='over')return;
 S.t+=dt;
 if(S.boost)S.boost.t-=dt;
 for(const k in S.loss)S.loss[k].t-=dt;
 for(const p of S.pop){p.a-=dt;p.y-=18*dt}S.pop=S.pop.filter(p=>p.a>0);
 if(S.fatNote&&!S.pop.length){S.fatNote=0;say('Extra food is stored as fat')}
 S.sick=Math.max(0,S.sick-dt);
 if(!updateVitals(dt))return;
 if(S.fly>0){S.fly-=dt;if(S.fly<=0){S.fly=0;if(S.list.some(o=>o.beam&&logCovers(o,S.x)&&logGap(o)<0&&logGap(o)>-100)||rapidsAt())S.fly=.3}} // на бревно не садимся
 const slow=!S.fly&&(S.walk||S.isle||S.sick>0||S.hp<20);
 steer(dt,slow);
 const px=moveDuck(dt,slow);
 const {v,step}=advance(dt,slow);
 spawnAhead(step);
 scrollWorld(dt,step);
 collide();
 if(S.dive>0){S.dive-=dt;if(S.dive<=0&&S.mode==='play')surface()}else S.air=Math.min(1,S.air+dt/1.5);
 updatePose(dt,step,v,px);
 for(const o of S.list)o.idle?.(dt); // соседки по озеру живут и в меню
 if(S.mode!=='play')return;
 const y=dy(),walk=!S.fly&&!rapidsAt()&&(onIce(S.x,y)||onBank(S.x,y))?1:0;
 hazards(dt,y);
 if(walk&&S.dive>0){S.dive=0}
 S.walk=walk;S.isle=0;
 S.ford=!walk&&!S.fly&&shallowAt(S.x,y)?1:0; // идём по дну
 S.chan=!walk&&!!channelAt(S.x,y);
 leavePrints(y,(walk&&!S.glide)||S.ford);
 if(!S.fly)for(const o of S.list)o.interact?.(dt,y);
 // чистка перьев: стоим на суше (берег, лёд, островок) и никуда не плывём
 S.preen=!!((S.walk||S.isle)&&!S.moving&&Math.abs(S.x-px)<.5&&S.wet>0);
 if(S.preen){S.wetTop=Math.max(S.wetTop||0,S.wet);S.wet=Math.max(0,S.wet-WET.max/WET.dry*dt);if(!S.wet){
   // отогрелась и вычистила все перья: небольшой прилив сил
   const n=S.wetTop>=WET.need?Math.min(WET.bonus,100-S.energy):0;S.wetTop=0;
   if(n>=1){S.energy+=n;boost(n);sfx('happy')}say(n>=1?'Dry and rested! More energy':'Feathers are dry')}}
}
/** обмен теплом: у игрока здоровья на донышке - самка (или утята) понемногу отдают своё, пока игрок не поднимется до SHARE.to или у них не останется SHARE.keep */
const SHARE={at:10,to:30,keep:10,speed:4};
function shareWarmth(dt){
 const her=S.skin,have=her?S.mhp:S.kfed; // у утят вместо здоровья сытость
 if(!S.kids||have<=SHARE.keep){S.share=0;return}
 if(!S.share){if(S.hp>SHARE.at)return;S.share=1;S.shareT=0;say(her?'She shares her warmth':'Ducklings share their warmth')}
 const n=Math.min(SHARE.speed*dt,have-SHARE.keep,SHARE.to-S.hp);if(n<=0){S.share=0;return}
 S.hp+=n;if(her)S.mhp-=n;else S.kfed-=n;
 if((S.shareT-=dt)<=0){S.shareT=.7;const p=kidPos(0,S.x,dy());hearts(p.x,p.y-10,2)}
}
/** погода, расход здоровья и сытости. false — партия окончена */
function updateVitals(dt){
 if(S.mode==='play'){weather(dt);
  S.hurt=Math.max(0,S.hurt-dt);S.fed=Math.max(0,S.fed-dt);
  {const n=(.3-S.temp*.05)*(1+.08*S.kids)*(soaked()?WET.cold:1)*spendB()*dt;S.hp-=n;
   for(const k in S.harm)S.harm[k]*=Math.exp(-dt/30);harm(soaked()?'wet':'cold',n)} // старые раны забываются примерно за полминуты
  // утята тоже голодают; голодный отстаёт по одному
  if(S.kids){S.kfed=Math.max(0,S.kfed-(.7+.2*S.kids)*(1+.6*cold())*spendB()*dt);
   if(S.kfed>0)S.leave=0;else if((S.leave+=dt)>7){S.leave=0;S.kids--;const o=make('kid');o.x=water_(S.x+(Math.random()<.5?-60:60),dy()+110,22);o.y=dy()+110;o.cd=S.t+6;S.list.push(o);say(S.skin?'She is hungry and fell behind':'A hungry duckling fell behind')}}
  shareWarmth(dt);
  if(S.hp<=0){S.hp=0;S.mode='over';S.overAt=S.t;endRecord();S.dive=0;main=null;jx=jy=0;return false}}
 return true
}
/** команды игрока: куда плыть и где держаться на экране */
function steer(dt,slow){
 if(S.mode==='play'){
  const sp=(slow?150:300)*pace();
  if(keys.ArrowLeft)S.tx-=sp*dt;if(keys.ArrowRight)S.tx+=sp*dt;
  // ty: только команда джойстика; hold: где утка стоит на экране (назад сама не уезжает)
  // в проходе утка сама держится его середины, пока игрок не рулит вбок
  if(keys.ArrowLeft||keys.ArrowRight)S.manual=.6;S.manual=Math.max(0,(S.manual||0)-dt);
  if(S.glide&&!S.manual){const p=slidePath(S.x,dy());if(p)S.tx+=(p.x-S.tx)*Math.min(1,dt*7)}
  if(S.ty<0&&!S.fly&&!S.walk&&!S.manual&&(main!==null||keys.ArrowUp)){const x=channelAim();if(x!==null)S.tx=x}
  if(keys.ArrowUp)S.ty=-110;else if(keys.ArrowDown)S.ty=60;else if(main===null){S.ty=0;const m=S.fly?null:magnet();if(m){S.hold=Math.max(-200,Math.min(90,m.y-BY));S.tx+=(m.x-S.tx)*Math.min(1,dt*3)}}
  if(S.ty>0&&S.dive<=0)S.hold=Math.max(S.hold,Math.min(90,S.hold+S.ty*1.6*dt));
 }
}
/** перемещение утки по экрану; возвращает прежний x */
function moveDuck(dt,slow){
 S.tx=Math.max(40,Math.min(W-40,S.tx));
 const eating=S.dive>0&&S.eat;if(eating){S.tx=S.x;S.vy=0}
 const px=S.x;S.x+=(S.tx-S.x)*Math.min(1,dt*(slow?2.5:4.5));
 // сбоку сквозь бревно не проплыть
 if(S.dive<=0&&!S.fly&&S.list.some(o=>o.beam&&Math.abs(o.y-dy())<40&&logCovers(o,S.x)&&!logCovers(o,px))){S.x=px;S.tx=px}
 // по дну вбок тоже не разгонишься
 if(S.ford&&!S.fly){const m=95*pace()*dt;S.x=px+Math.max(-m,Math.min(m,S.x-px));S.tx=Math.max(S.x-50,Math.min(S.x+50,S.tx))}
 // на льду и берегу идём пешком: ровной скоростью, пока джойстик отведён вбок
 if(S.walk||S.isle)walkSide(dt,px);else S.walkV=0;
 if(!eating){S.vy+=((S.hold-S.oy)*60-S.vy*9)*dt;S.oy+=S.vy*dt}
 return px
}
/** шаг вбок по суше: скорость задаёт отклонение джойстика (или стрелки), а не пройденный пальцем путь, поэтому без рывков */
const WALK_SIDE=140;
function walkSide(dt,px){
 const key=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),push=key||(main!==null&&Math.abs(jx)>.25?jx:0),max=WALK_SIDE*pace();
 if(!push&&S.walkPush){S.tx=px;S.walkV=0} // отпустили: встаём на месте, назад не возвращаемся
 S.walkPush=!!push;
 // без команды доходим до цели (например, до корма) тем же шагом
 const want=S.dive>0?0:push?push*max:Math.max(-max,Math.min(max,(S.tx-px)*4));
 S.walkV=(S.walkV||0)+(want-(S.walkV||0))*Math.min(1,dt*10);
 S.x=Math.max(40,Math.min(W-40,px+S.walkV*dt));
 if(push||S.dive>0)S.tx=S.x}
/** продвижение вверх по реке; step — на сколько сдвинулся мир */
function advance(dt,slow){
 // вперёд только когда толкаешь вверх; иначе стоим, а вода течёт мимо
 let v=S.mode==='play'&&S.dive<=0&&S.ty<0&&(main!==null||keys.ArrowUp)?-S.ty*1.5*(slow?.5:1)*pace():0;
 // зона течения: плыть тяжелее — медленнее и дороже
 if(S.ford)v*=SHALLOW_SPEED;
 if(S.whirl)v=0;
 const icy=!S.fly&&driftAt(S.d-dy())>.5;if(icy)v*=ICEWAY.speed;
 const onFall=!S.fly&&!!rapidsAt();
 const split=!S.fly&&forkAt(dy());if(split)v*=S.walk?FORK.walk:FORK.speed;
 const flood=!S.fly&&!S.walk&&!S.isle&&inflowAt(dy());
 // боковой поток: сильная утка проходит быстро, уставшая еле-еле
 const cur=split?!S.walk:flood?true:S.mode==='play'&&!S.fly&&!S.walk&&!S.ford&&!S.isle&&S.dive<=0&&currentAt(S.x,dy());
 // тихая вода: светлая дорожка в течении или полоса в боковом потоке - сил не тратишь и не тормозишь
 const calm=!S.fly&&!S.walk&&!split&&(flood?!!flood.calm(S.x):!S.ford&&!S.isle&&S.dive<=0&&inLane(S.x,dy())); // видна дорожка - значит, помогает
 // порог отнимает силы и тормозит, только если выйти из дорожки
 const fall=onFall&&!calm;if(fall)v*=RAPIDS.speed;
 if(calm&&!S.calmSaid){S.calmSaid=1;say('Smooth water! No energy lost')}
 S.cur=cur&&!calm;if(calm){}else if(flood)v*=INFLOW.weak+(1-INFLOW.weak)*Math.min(1,S.energy/INFLOW.strong);else if(cur&&!split)v*=CURRENT.speed;
 // извилистый проход: скорость вдоль пути обычная, а вверх по реке выходит медленнее
 const way=S.chan&&channelAt(S.x,dy()),stretch=way?chanStretch(way,dy()):1;v/=stretch;
 // зеркальная дорожка: ступил на ходу и покатился сам; сойдя с неё, ещё немного катишься
 const slide=S.walk&&!S.fly&&slidePath(S.x,dy());
 if(S.fly||!S.walk||S.ty>0)S.glide=0;
 else if(slide&&(v>0||S.glide>0)){if(!S.glide){sfx('cast');say('Wheee!')}S.glide=Math.min(GLIDE.max,Math.max(S.glide||0,GLIDE.start)+GLIDE.push*dt)}
 else if(S.glide>0){S.glide*=Math.exp(-GLIDE.stop*dt);if(S.glide<25)S.glide=0}
 if(S.glide)v=Math.max(v,S.glide);
 // на островке утка отдыхает: энергия понемногу растёт; в остальное время тратится
 // в полёте энергия уже оплачена
 if(S.fly)v=FLY.speed;
 if(S.mode==='play'&&!S.fly&&!fall&&!flood&&!calm)S.energy=S.isle?Math.min(100,S.energy+ISLE_REST*dt):Math.max(0,S.energy-effort(v,cur)*(1+.5*cold())*(icy?ICEWAY.effort:1)*spendE()*dt);
 S.flow+=(v+(shallowAt(S.x,dy())?6:murkyAt(S.d-dy())?16:55))*dt; // в мутной воде течение вялое
 // идём вперёд: камера плавно догоняет утку, без рывка назад
 let follow=0;if(v>0&&S.hold){const k=Math.min(Math.abs(S.hold),70*dt);if(S.hold<0){follow=fall?k*RAPIDS.speed:k;S.hold+=follow;S.oy+=follow}else{follow=0;S.hold-=fall?k*RAPIDS.speed:k}}
 S.moving=v>0;
 let step=v*dt+follow;
 // под бревном несёт нырок; на поверхности бревно не пускает дальше
 if(S.dive>0&&S.under)step=S.under*dt;
 else if(!S.fly)for(const o of S.list)if(o.beam&&logCovers(o,S.x)){const gap=logGap(o);if(gap>-12&&step>gap){step=Math.max(0,gap);v=0}}
 S.d+=step;
 const toll=fall?RAPIDS.h:0;
 if(flood&&!calm)S.energy=Math.max(0,S.energy-INFLOW.cost*spendE()*step/(2*INFLOW.half)); // здоровье поток не отнимает
 if(toll){const cost=Math.min(S.energy,RAPIDS.cost*spendE()*step/toll);S.energy-=cost;if(cost>0)S.spent=(S.spent||0)+cost;if(S.spent>=5){lose('energy',S.spent);S.spent=0}}
 return{v,step}
}
/** сдвиг всех объектов вместе с миром и удаление ушедших */
function scrollWorld(dt,step){
 for(const o of S.list)o.y+=step;
 S.prints=S.prints||[];for(const p of S.prints){p.y+=step;p.t+=dt}S.prints=S.prints.filter(p=>p.t<(p.wet?3:9)&&p.y<H+30);
 for(const p of S.fx||[])p.y+=step;
 if(S.last)S.last.y+=step;
 if(S.klast)S.klast.y+=step;
 S.list=S.list.filter(o=>o.y<H+o.dropBelow&&!o.gone);
 for(const o of S.list)if(o.floats)o.x=water_(o.x,o.y,o.r||22);
 for(const o of S.list)o.pushPile?.(dt);
}
/** наклон утки, история движения (для тех, кто следом) и шлейф */
function updatePose(dt,step,v,px){
 // на суше утка разворачивается туда, куда идёт (вбок — боком к реке), а встав, так и остаётся
 const side=(S.x-px)/(dt||.016),still=Math.abs(side)<12&&v<5,
  turn=S.walk?(still?S.tilt:Math.atan2(side,v)):Math.max(-.26,Math.min(.26,(S.tx-S.x)*.01));
 S.tilt+=(turn-S.tilt)*Math.min(1,dt*(S.walk?11:6));
 wakeUpdate(dt,step,v,!still);
 S.tilts.unshift(S.tilt);S.trail.unshift(S.x);S.tilts.length=Math.min(S.tilts.length,200);S.trail.length=Math.min(S.trail.length,200);
}
/** всё, что может навредить утке и тем, кто с ней */
function hazards(dt,y){
 const bad=!S.fly&&!S.relax&&poisoned(S.x,y)?1:0;
 if(bad){damage(DAMAGE.toxic*dt,0,true,'toxic');if(!S.bad)say('Toxic water! Swim away')}
 S.bad=bad;if(bad)hurt(.25);
 S.mhurt=Math.max(0,S.mhurt-dt);
 {const p=matePos();if(p&&poisoned(p.x,p.y))mateHurt(DAMAGE.toxic*dt,S.mhurt>0?null:'She is in toxic water!')}
 for(const o of S.list)o.hitMate?.(dt);
 if(!S.list.some(o=>o.held))S.whirl=0;
 for(const o of S.list)o.hitDuck?.(dt,y);
 for(const type of[Catfish,Pair,Gull,Fox,Cat,Kid,Boat,Whirl,Pike,Oil,Inflow,Floe])for(const o of S.list)if(o instanceof type)o.behave(dt);
 iceStep(dt);
 for(const o of S.list)o.melt?.(dt); // лёд в стоках тает
}
/** следы на льду и берегу */
function leavePrints(y,walk){
 // следы утят: крошечные, только там, где утёнок стоит на льду или берегу
 if(!S.klast)S.klast={x:S.x,y,side:1};
 else{const dx=S.x-S.klast.x,my=y-S.klast.y,d=Math.hypot(dx,my);
  if(d>11){const a=Math.atan2(dx,-my),k=-S.klast.side;for(let n=0;n<S.kids;n++){const p=kidPos(n,S.x,y);if(onBank(p.x,p.y)||onIce(p.x,p.y)||shallowAt(p.x,p.y))S.prints.push({wet:shallowAt(p.x,p.y),x:p.x+Math.cos(a)*4*k,y:p.y+(S.skin?26:6)+Math.sin(a)*4*k,a,t:0,s:S.skin?.8:.45,al:S.skin?1:.7})}S.klast={x:S.x,y,side:k}}}
 if(!walk)S.last=null;
 else if(!S.last)S.last={x:S.x,y,side:1};
 else{const dx=S.x-S.last.x,my=y-S.last.y,d=Math.hypot(dx,my);
  if(d>21){const a=Math.atan2(dx,-my),k=-S.last.side;S.prints.push({wet:S.ford,x:S.x+Math.cos(a)*9*k,y:y+28+Math.sin(a)*9*k,a,t:0,s:.8});S.last={x:S.x,y,side:k}}}
}
