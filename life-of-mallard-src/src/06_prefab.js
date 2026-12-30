// Префаб из частей: картинки, у каждой своя точка вращения и движение. Собирается в tools/editor.html,
// этим же кодом редактор и игра рисуют его одинаково.
/** префаб из JSON: грузим картинки частей */
function loadPrefab(data){for(const p of data.parts){p.im=new Image();p.im.src=p.img}return data}
const prefabReady=pf=>pf.parts.every(p=>p.im.complete&&p.im.width);
/**
 * Рисует префаб в его собственных координатах (0,0 — левый верх). Части идут от дальней к ближней.
 * st: action (бросок, полёт), bite 0..1 (рот, выпад лап), walk (идёт), land (на суше), haste (ускорение).
 * У части: when always|action|rest|land|swim (на плаву), gait (двигается только на ходу), swing° качание, slide качание вдоль тела,
 * open° и shift — поворот и сдвиг при действии.
 */
/** часы гребли: пока утка плывёт - обычный ход, стоит на месте - в 4 раза медленнее; идут, пока рисуется утка игрока */
const PADDLE={t:0,at:-9};
function paddleTick(now,moving){PADDLE.t+=Math.max(0,Math.min(.05,now-PADDLE.at))*(moving?1:.25);PADDLE.at=now}
function drawPrefab(c,pf,t,st={}){
  const bite=st.bite||0,haste=st.haste||1;
  for(const p of pf.parts){
    if(p.hidden||!p.im.width||(p.when==='action'&&!st.action)||(p.when==='rest'&&st.action)||(p.when==='land'&&(!st.land||st.action))||(p.when==='swim'&&(st.land||st.action)))continue;
    // на плаву лапы гребут как поршни: по очереди, быстро и с большим ходом
    const paddle=p.when==='swim'&&p.name.startsWith('foot'),
     // t-S.t - свой сдвиг фазы у каждой утки; без игрока на экране часы не идут, тогда берём обычное время
     pt=paddle&&typeof S!=='undefined'&&S.t-PADDLE.at<.2?PADDLE.t+t-S.t:t,
     s=p.gait&&!st.walk?0:Math.sin(pt*p.speed*haste*(paddle?2.4:1)+p.phase),a=(p.rot+p.swing*s+p.open*bite+(st.turn?.[p.name]||0))*Math.PI/180;
    c.save();c.translate(p.px+(p.look||0)*(st.look||0),p.py+(p.slide||0)*(paddle?6:1)*s+(p.shift||0)*bite);c.rotate(a);c.scale(p.scale,p.scale*(paddle?1+.16*s:1));c.drawImage(p.im,p.x-p.px,p.y-p.py);c.restore()}
}
/** префаб на отдельном холсте с запасом pad по краям: чтобы потом гнуть и растворять целиком */
function prefabSheet(pf,cv,t,st,pad){
  const w=pf.w+pad*2,h=pf.h+pad*2;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const c=cv.getContext('2d');c.clearRect(0,0,w,h);c.save();c.translate(pad,pad);drawPrefab(c,pf,t,st);c.restore();return cv}
