// Холст, размеры логического поля и глобальное состояние ввода.
// Игра рисуется в поле 540x960 и масштабируется под экран.
const c=document.getElementById('c'),g=c.getContext('2d');
const W=540,H=960,BY=H-350; // утка выше кнопки-лапы: утята за ней не прячутся под пальцем
let K=1,OX=0,OY=0,RX=0; // OX, OY: поля вокруг игрового поля на широких и высоких экранах; RX: поле до настоящего края экрана
// frame: сколько реки и берега видно по бокам (как на iPad); дальше на компьютере мир уходит в голубоватый снег за fade пикселей.
// maxPx: потолок разрешения холста, чтобы большие экраны не тормозили
const WIDE={frame:100,fade:240,color:'190,216,236',maxPx:2.6e6,minPx:1.2e6};
function size(){const d=Math.min(devicePixelRatio||1,Math.sqrt(WIDE.maxPx/Math.max(1,innerWidth*innerHeight)));K=Math.min(innerWidth/W,innerHeight/H);RX=Math.max(0,(innerWidth/K-W)/2);OX=Math.min(RX,WIDE.frame+WIDE.fade);OY=Math.max(0,(innerHeight/K-H)/2);
 c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);g.setTransform(K*d,0,0,K*d,RX*K*d,OY*K*d)}
/** на высоких экранах верхняя панель поднимается к настоящему краю экрана (запас 8 остаётся) */
const hudLift=()=>Math.max(0,OY-8);
/** залить весь экран вместе с полями */
const fillAll=()=>g.fillRect(-RX-1,-OY-1,W+2*RX+2,H+2*OY+2);
addEventListener('resize',size);size();
let S,main=null,sx=0,sy=0,jx=0,jy=0;
const keys={};
