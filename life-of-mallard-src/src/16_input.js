// Касания, мышь и клавиатура.
let downAt=0,moved=0;
// где сейчас палец (в координатах поля): там и рисуется джойстик
let fx=W/2,fy=H-90;
const finger=e=>{const q=c.getBoundingClientRect();fx=((e.clientX-q.left)/K-RX);fy=((e.clientY-q.top)/K-OY)};
c.addEventListener('pointerdown',e=>{const q=c.getBoundingClientRect(),x=((e.clientX-q.left)/K-RX),y=((e.clientY-q.top)/K-OY),b=btn();
 unlockSound();
 if(intro){introEnd();return}
 // любое попадание по кнопке щёлкает
 const hit=r=>{const h=x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;if(h)sfx('click');return h};
 if(S.quiz){quizTap(hit);return}
 if(S.help){if(hit(BACK))S.help=0;else if(hit(TUTB)){S.help=0;Awards.data.tut=0;Awards.save();
   if(S.mode==='play'){S.paused=false;tutStart()}else if(S.mode==='start')go()}return}
 if(S.book){if(hit(SHUT))S.book=0;else if(hit(PREV))S.book=S.book%(Math.ceil(ENEMIES.length/4)+1)+1;return}
 if(S.badges){badgesTap(hit);return}
 if(S.set===2){if(hit(AUBACK))S.set=1;return}
 if(S.set){if(x>VOL.x0-24&&x<VOL.x1+24&&Math.abs(y-VOL.y)<28){volDrag=e.pointerId;setVolume((x-VOL.x0)/(VOL.x1-VOL.x0))}else if(hit(SND)){toggleMute();sfx('quack')}else if(hit(SETN)){Awards.data.names=(Awards.data.names+1)%3;Awards.save()}else if(hit(SETAU))S.set=2;else if(hit(SETFB)){}else if(hit(SETOK))S.set=0;return}
 if(S.mode==='start'){const i=CARDS.findIndex(c=>x>=c.x&&x<=c.x+CW&&y>=c.y&&y<=c.y+CH);if(i>=0){S.skin=i;sfx('click')}else if(hit(PLAY)){S.relax=0;go()}else if(hit(CALM)){S.relax=1;go()}else if(hit(HOW))S.help=1;else if(hit(BOOK))S.book=1;else if(hit(MEDALS))S.badges=1;else if(hit(SETB))S.set=1;return}
 // пока есть хоть немного жира, заново только по кнопке: случайный тап не сотрёт партию
 if(S.mode==='over'){if(S.ot>.8){if(hit(REVIVE)&&S.fat>0)revive();else if(!(S.fat>0)||hit(AGAINB))go()}return}
 if(S.mode!=='play'){go();return}
 const up={x,y:y+hudLift()},hitTop=r=>{const h=up.x>=r.x&&up.x<=r.x+r.w&&up.y>=r.y&&up.y<=r.y+r.h;if(h)sfx('click');return h}; // кнопки верхней панели подняты
 if(Math.hypot(up.x-W+42,up.y-42)<36){sfx('click');pause();return}
 if(tutOn()&&!S.paused&&hitTop(SKIP)){tutEnd();return}
 if(S.paused){
  if(x>VOL.x0-24&&x<VOL.x1+24&&Math.abs(y-VOL.y)<28){volDrag=e.pointerId;setVolume((x-VOL.x0)/(VOL.x1-VOL.x0))}else if(hit(SND)){toggleMute();sfx('quack')}else if(DEBUG&&WARPS.some(hit)){warp(WARPS.find(hit));pause()}else if(hit(RESUME))pause();else if(hit(AGAIN)){if(restartAsked()){restartAsk=-1e9;restart()}else restartAsk=performance.now()}else if(hit(HOWP))S.help=1;else if(hit(BOOKP))S.book=1;else if(hit(BADGEP))S.badges=1;else if(hit(NAMESP))S.set=1;else if(hit(VERP))S.showFps=!S.showFps;
  return}
 if(canHeal()&&hitTop(HEALB)){heal();return}
 {const o=askAt(x,y);if(o){sfx('click');openQuiz(o);return}}
 if(Math.hypot(x-b.x,y-b.y)<50){fly();return}
 if(main===null&&y>H-210){downAt=e.timeStamp;moved=0;main=e.pointerId;fx=x;fy=y;S.ty=0;sx=e.clientX;sy=e.clientY}});
addEventListener('pointermove',e=>{if(e.pointerId===volDrag){const q=c.getBoundingClientRect();setVolume((((e.clientX-q.left)/K-RX)-VOL.x0)/(VOL.x1-VOL.x0));return}
 if(e.pointerId!==main||S.paused)return;finger(e);const dx=(e.clientX-sx)/K,my=(e.clientY-sy)/K;sx=e.clientX;sy=e.clientY;moved+=Math.abs(dx)+Math.abs(my);
 if(Math.abs(dx)>4)S.manual=.6; // игрок сам рулит вбок
 const k=S.walk||S.isle?.9:1.8;S.tx+=dx*k;S.ty=Math.max(-110,Math.min(60,S.ty+my*(S.walk||S.isle?.8:1.6)));
 jx+=dx/40;jy+=my/40;const n=Math.max(1,Math.hypot(jx,jy));jx/=n;jy/=n});
function drop(e){if(e&&e.pointerId===volDrag){volDrag=null;sfx('quack');return} // кряк — проба громкости
 if(e&&e.type==='pointerup'&&e.pointerId===main&&e.timeStamp-downAt<260&&moved<18)dive(); // короткий тычок по лапке, а не руление — нырок
 if(!e||e.pointerId===main){main=null;jx=jy=0}}
addEventListener('pointerup',drop);
// новую вкладку и полный экран браузер разрешает только на отпускании пальца
c.addEventListener('pointerup',e=>{if(S.set!==1)return;const q=c.getBoundingClientRect(),x=((e.clientX-q.left)/K-RX),y=((e.clientY-q.top)/K-OY),r=SETFB;
 if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)feedback()});
c.addEventListener('pointerup',e=>{const q=c.getBoundingClientRect(),x=((e.clientX-q.left)/K-RX),y=((e.clientY-q.top)/K-OY),r=S.help||S.book||S.badges||S.set?null:S.mode==='start'?FULL:S.paused?FULLP:null;
 if(r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)toggleFullscreen()});for(const n of['pointerup','touchend','click'])addEventListener(n,unlockSound); // iOS разрешает звук на отпускании
addEventListener('pointercancel',drop);
addEventListener('keydown',e=>{unlockSound();if(intro){introEnd();return}if(S.quiz){if(e.key==='Escape'||e.key==='Enter')S.quiz=null;return}if(S.help||S.book||S.badges||S.set){if(e.key==='Escape'||e.key==='Enter')S.help=S.book=S.badges=S.set=0;return}if(e.code==='KeyP'||e.key==='Escape'){pause();return}if(e.code==='KeyR'&&S.mode!=='start'){restart();return}keys[e.key]=1;if(e.code==='KeyF')fly();if(e.code==='KeyH')heal();if(S.mode==='start'&&e.key==='ArrowLeft')S.skin=0;if(S.mode==='start'&&e.key==='ArrowRight')S.skin=1;if(e.key===' '||e.key==='Enter'){if(S.mode==='start')go();else dive()}});
addEventListener('keyup',e=>keys[e.key]=0);
document.addEventListener?.('visibilitychange',()=>{if(document.hidden&&!S.paused)pause()});
