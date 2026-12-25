// Главный цикл и запуск. hot.* сохраняет партию при обновлении страницы.
let last=0;
// счётчик кадров в секунду: среднее за полсекунды по настоящему времени
let fps=0,fpsN=0,fpsFrom=0;
function fpsMeter(t){fpsN++;if(t-fpsFrom>=500){fps=Math.round(fpsN*1000/(t-fpsFrom));fpsN=0;fpsFrom=t}
}
// restored: партия восстановлена после обновления страницы; если она ломает кадр, начинаем заново
let restored=false;
function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.04)||0;last=t;
 if(c.width<2&&innerWidth>0)size(); // страницу открыли в скрытой панели нулевого размера
 try{S.ot=S.mode==='over'?(S.ot||0)+dt:0;if(!S.help&&!S.book&&!S.badges){update(dt);Awards.tick(dt);tutTick(dt)}soundTick(dt);draw();ui();fpsMeter(t)}catch(e){if(!restored)throw e;restored=false;S=fresh();seed()}}
function start(d){if(d&&d.S&&d.S.v33){S=d.S;restored=true;for(const o of S.list)Object.setPrototypeOf(o,PREFABS[o.k].type.prototype)}else{S=fresh();seed()}requestAnimationFrame(loop)}
// запуск ровно один раз: старую партию берём, только если она поднимается без ошибок
let booted=false;
function boot(d){if(booted)return;try{start(d)}catch(e){restored=false;start({})}booted=true}
window.claude?.hot?.snapshot(()=>({S}));
if(window.claude?.hot?.ready){window.claude.hot.ready(boot);setTimeout(()=>boot({}),1500)} // не дождались ответа — всё равно играем
else boot(window.claude?.hot?.data??{});
