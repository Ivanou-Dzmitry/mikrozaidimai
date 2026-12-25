// Главный цикл и запуск. hot.* сохраняет партию при обновлении страницы.
let last=0;
// счётчик кадров в секунду: среднее за полсекунды по настоящему времени
let fps=0,fpsN=0,fpsFrom=0;
function fpsMeter(t){fpsN++;if(t-fpsFrom>=500){fps=Math.round(fpsN*1000/(t-fpsFrom));fpsN=0;fpsFrom=t}
}
function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.04)||0;last=t;S.ot=S.mode==='over'?(S.ot||0)+dt:0;if(!S.help&&!S.book&&!S.badges){update(dt);Awards.tick(dt);tutTick(dt)}soundTick(dt);draw();ui();fpsMeter(t)}
function start(d){if(d&&d.S&&d.S.v33){S=d.S;for(const o of S.list)Object.setPrototypeOf(o,PREFABS[o.k].type.prototype)}else{S=fresh();seed()}requestAnimationFrame(loop)}
window.claude?.hot?.snapshot(()=>({S}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
