// Интро при запуске: утка прилетает на реку, садится, появляется название. Касание пропускает.
const INTRO={fly:1.9,end:3.8};
let intro=null;
function introStart(){intro={t:0,landed:false,x:S.x,oy:S.oy,tilt:S.tilt}}
/** вернуть всё, что интро двигало, и показать меню */
function introEnd(){if(!intro)return;S.fly=0;S.x=S.tx=intro.x;S.oy=intro.oy;S.tilt=intro.tilt;S.fx=[];intro=null}
/** один кадр интро: летит по дуге снизу вверх, после посадки расходятся круги */
function introFrame(dt){
 const q=intro;q.t+=dt;S.t+=dt;
 const k=Math.min(1,q.t/INTRO.fly),e=1-(1-k)*(1-k);
 S.x=q.x+(1-e)*190;S.oy=q.oy+(1-e)*(H-BY+OY+120);S.tilt=-(1-e)*.6;
 // lift() поднимает утку, пока S.fly между нулём и временем полёта; перед посадкой высота сходит на нет
 S.fly=k<1?Math.min(FLY.time/2,(INTRO.fly-q.t)*FLY.time*.5):0;
 if(k>=1&&!q.landed){q.landed=true;splash(S.x,dy(),1);sfx('surface');sfx('quack')}
 if(S.fx){for(const p of S.fx)p.t+=dt;S.fx=S.fx.filter(p=>p.t<(p.col?1.2:.7))}
 draw();
 const a=Math.max(0,Math.min(1,(q.t-INTRO.fly)/.6));
 if(a>0){g.globalAlpha=a;const y=230+(1-a)*24;
  rr(60,y-62,W-120,118,40,'rgba(20,50,80,.45)');ink('Mallard Story',W/2,y,46,'#ffe08a',800);ink('A cozy winter adventure',W/2,y+34,20,UI.cream,600);g.globalAlpha=1}
 ink('Tap to skip',W/2,H-60,15,'rgba(255,247,234,.75)',600);
 if(q.t>=INTRO.end)introEnd()}
