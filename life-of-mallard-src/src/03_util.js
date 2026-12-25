// Мелкие помощники: случайные числа, шум, простые фигуры и подписи.
const rnd=(a,b)=>a+Math.random()*(b-a);
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
function label(t,x,y,bad){g.font='700 14px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(6,28,44,.85)';g.strokeText(t,x,y);g.fillStyle=bad?'#ff9d8a':'#fff';g.fillText(t,x,y)}
function oval(x,y,a,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}
function text(s,y,px,col='#fff'){g.fillStyle=col;g.font='600 '+px+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.fillText(s,W/2,y)}
