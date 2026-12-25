// Префаб из частей: картинки, у каждой своя точка вращения и движение. Собирается в tools/editor.html,
// этим же кодом редактор и игра рисуют его одинаково.
/** префаб из JSON: грузим картинки частей */
function loadPrefab(data){for(const p of data.parts){p.im=new Image();p.im.src=p.img}return data}
const prefabReady=pf=>pf.parts.every(p=>p.im.complete&&p.im.width);
/**
 * Рисует префаб в его собственных координатах (0,0 — левый верх). Части идут от дальней к ближней.
 * t: время, bite: 0..1 насколько открыт рот, haste: ускорение движений при броске.
 */
function drawPrefab(c,pf,t,bite=0,haste=1){
  for(const p of pf.parts){
    if(p.hidden||!p.im.width)continue;
    const a=(p.rot+p.swing*Math.sin(t*p.speed*haste+p.phase)+p.open*bite)*Math.PI/180;
    c.save();c.translate(p.px,p.py);c.rotate(a);c.scale(p.scale,p.scale);c.drawImage(p.im,p.x-p.px,p.y-p.py);c.restore()}
}
/** тот же префаб на отдельном холсте с запасом pad по краям: чтобы потом гнуть и растворять целиком */
function prefabSheet(pf,cv,t,bite,haste,pad){
  const w=pf.w+pad*2,h=pf.h+pad*2;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const c=cv.getContext('2d');c.clearRect(0,0,w,h);c.save();c.translate(pad,pad);drawPrefab(c,pf,t,bite,haste);c.restore();return cv}
