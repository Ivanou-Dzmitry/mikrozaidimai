// Главный цикл и запуск. hot.* сохраняет партию при обновлении страницы.
let last=0;
// счётчик кадров в секунду: среднее за полсекунды по настоящему времени
let fps=0,fpsN=0,fpsFrom=0;
let fpsLow=0;
function fpsMeter(t){fpsN++;if(t-fpsFrom>=500){fps=Math.round(fpsN*1000/(t-fpsFrom));fpsN=0;fpsFrom=t;sharpness()}
}
/** телефон не тянет (меньше 45 кадров три секунды подряд): холст делается чуть менее чётким, но не ниже порога */
function sharpness(){
 if(S.mode!=='play'||S.paused||document.hidden||fps>=45){fpsLow=0;return}
 if(++fpsLow>=6&&WIDE.maxPx>WIDE.minPx){fpsLow=0;WIDE.maxPx=Math.max(WIDE.minPx,WIDE.maxPx*.75);size()}
}
/** виньетка на всех экранах: тень от краёв, как размытая обводка; в углах полосы складываются и чуть темнее */
function sides(){
 if(RX<=WIDE.frame)return;
 const n=Math.min(WIDE.fade,RX-WIDE.frame),rgb=WIDE.color,y=-OY-1,h=H+2*OY+2;
 for(const d of[-1,1]){const x0=d<0?-WIDE.frame:W+WIDE.frame,x1=x0+d*n,v=g.createLinearGradient(x0,0,x1,0);
  v.addColorStop(0,`rgba(${rgb},0)`);v.addColorStop(.35,`rgba(${rgb},.3)`);v.addColorStop(.7,`rgba(${rgb},.76)`);v.addColorStop(1,`rgb(${rgb})`);
  g.fillStyle=v;g.fillRect(Math.min(x0,x1),y,n,h);
  const rest=RX-WIDE.frame-n;if(rest>0){g.fillStyle=`rgb(${rgb})`;g.fillRect(d<0?-RX-1:x1-1,y,rest+2,h)}}}
function vignette(){const x=-RX-1,y=-OY-1,w=W+2*RX+2,h=H+2*OY+2,B=Math.min(w,h)*.17,
  wide=RX>WIDE.frame,rgb=wide?'74,128,170':'8,18,32',k=wide?.55:1; // по бокам голубой снег: тень мягче и синее, не мрачная
 for(const[x0,y0,x1,y1,rx,ry,rw,rh]of[[x,0,x+B,0,x,y,B,h],[x+w,0,x+w-B,0,x+w-B,y,B,h],[0,y,0,y+B,x,y,w,B],[0,y+h,0,y+h-B,x,y+h-B,w,B]]){
  const v=g.createLinearGradient(x0,y0,x1,y1);v.addColorStop(0,`rgba(${rgb},${.42*k})`);v.addColorStop(.4,`rgba(${rgb},${.17*k})`);v.addColorStop(1,`rgba(${rgb},0)`);
  g.fillStyle=v;g.fillRect(rx,ry,rw,rh)}}
// restored: партия восстановлена после обновления страницы; если она ломает кадр, начинаем заново
let restored=false;
function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.04)||0;last=t;
 if(c.width<2&&innerWidth>0)size(); // страницу открыли в скрытой панели нулевого размера
 if(intro&&S.mode!=='start')introEnd();
 if(intro){introFrame(dt);sides();vignette();return}
 try{S.ot=S.mode==='over'?(S.ot||0)+dt:0;if(!S.help&&!S.book&&!S.badges&&!S.quiz){update(dt);Awards.tick(dt);tutTick(dt)}saveTick(dt);soundTick(dt);draw();sides();ui();vignette();fpsMeter(t)}catch(e){if(!restored)throw e;restored=false;S=fresh();seed();saveRun()}}
function start(d){if(d&&d.S&&d.S.v33){S=d.S;restored=true;for(const o of S.list)Object.setPrototypeOf(o,runClass(o.k).prototype)}else{const run=loadRun();if(run){S=run;restored=true}else{S=fresh();seed();introStart()}}requestAnimationFrame(loop)}
// запуск ровно один раз: старую партию берём, только если она поднимается без ошибок
let booted=false;
function boot(d){if(booted)return;try{start(d)}catch(e){restored=false;start({})}booted=true}
window.claude?.hot?.snapshot(()=>({S}));
if(window.claude?.hot?.ready){window.claude.hot.ready(boot);setTimeout(()=>boot({}),1500)} // не дождались ответа — всё равно играем
else boot(window.claude?.hot?.data??{});
