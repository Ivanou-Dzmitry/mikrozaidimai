// Холст, размеры логического поля и глобальное состояние ввода.
// Игра рисуется в поле 540x960 и масштабируется под экран.
const c=document.getElementById('c'),g=c.getContext('2d');
const W=540,H=960,BY=H-300;
let K=1;
function size(){const d=devicePixelRatio||1;K=Math.min(innerWidth/W,innerHeight/H);c.style.width=W*K+'px';c.style.height=H*K+'px';c.width=Math.round(W*K*d);c.height=Math.round(H*K*d);g.setTransform(K*d,0,0,K*d,0,0)}
addEventListener('resize',size);size();
let S,main=null,sx=0,sy=0,jx=0,jy=0;
const keys={};
