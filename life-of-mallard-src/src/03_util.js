// Мелкие помощники: случайные числа, шум, простые фигуры и подписи.
const rnd=(a,b)=>a+Math.random()*(b-a);
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
// обычные названия тонкие и приглушённые, предупреждения (bad) остаются яркими
function label(t,x,y,bad){if(!bad&&Awards.data.names===2)return; // Names: Off убирает все названия, кроме красных предупреждений
 g.font=(bad?'700 14px':'500 12px')+' ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.lineWidth=bad?3:2;g.strokeStyle=bad?'rgba(6,28,44,.85)':'rgba(6,28,44,.4)';g.strokeText(t,x,y);g.fillStyle=bad?'#ff9d8a':'rgba(255,255,255,.72)';g.fillText(t,x,y)}
/** подписи еды: 0 авто (прячутся, когда этот корм уже ели KNOWN раз), 1 всегда, 2 никогда */
const NAMES=['Auto','On','Off'],KNOWN=3;
function foodLabel(t,x,y,kind=t){if(!Awards.data.names&&Awards.data.ate[kind]>=KNOWN)return;label(t,x,y)}
function learnFood(kind){const a=Awards.data.ate;if((a[kind]||0)<KNOWN){a[kind]=(a[kind]||0)+1;Awards.save()}}
function oval(x,y,a,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}
function text(s,y,px,col='#fff'){g.fillStyle=col;g.font='600 '+px+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.fillText(s,W/2,y)}
