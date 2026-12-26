// Холст, размеры логического поля и глобальное состояние ввода.
// Игра рисуется в поле 540x960 и масштабируется под экран.
const c=document.getElementById('c'),g=c.getContext('2d');
const W=540,H=960,BY=H-300;
let K=1,OX=0,OY=0; // OX, OY: поля вокруг игрового поля на широких и высоких экранах
function size(){const d=devicePixelRatio||1;K=Math.min(innerWidth/W,innerHeight/H);OX=Math.max(0,(innerWidth/K-W)/2);OY=Math.max(0,(innerHeight/K-H)/2);
 c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);g.setTransform(K*d,0,0,K*d,OX*K*d,OY*K*d)}
/** залить весь экран вместе с полями */
const fillAll=()=>g.fillRect(-OX-1,-OY-1,W+2*OX+2,H+2*OY+2);
addEventListener('resize',size);size();
let S,main=null,sx=0,sy=0,jx=0,jy=0;
const keys={};
