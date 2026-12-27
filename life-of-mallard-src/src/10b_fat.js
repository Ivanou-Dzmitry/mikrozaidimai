// Жир: запас из излишков еды и за утят дома. Меняется на здоровье.
const FAT={rate:.5,food:2,kid:10,mate:25,heal:30,healHp:40,low:35,revive:40,reviveHp:60,reviveMin:10};
const HEALB={x:163,y:294,w:214,h:48},REVIVE={x:70,y:580,w:400,h:86},AGAINB={x:135,y:686,w:270,h:64};
// половинки не теряются, а ждут следующей порции
const addFat=n=>{const sum=(S.fatRest||0)+Math.round(n)*FAT.rate,k=Math.floor(sum);S.fatRest=sum-k;S.fat=(S.fat||0)+k};
/** лишнее сверх полной шкалы уходит в жир */
function store(over){if(over<1)return;addFat(over);if(!S.fatSaid){S.fatSaid=1;S.fatNote=1}} // скажем после надписи о еде, отдельно
const canHeal=()=>S.mode==='play'&&S.hp<FAT.low;
// тратится столько жира, сколько есть (но не больше полной порции): здоровье по доле
const spend=max=>{const n=Math.min(S.fat||0,max);S.fat-=n;return n};
function heal(){if(!canHeal()||!(S.fat>0))return;const n=spend(FAT.heal),before=S.hp;S.hp=Math.min(100,S.hp+FAT.healHp*n/FAT.heal);sfx('eat');sfx('happy');say('+'+Math.round(S.hp-before)+' health')}
/** замёрзшую утку можно отогреть и накормить хоть чуть-чуть; меньше reviveMin не даём, иначе тут же замёрзнет снова */
function revive(){if(S.mode!=='over'||!(S.fat>0))return;const hp=Math.max(FAT.reviveMin,Math.round(FAT.reviveHp*spend(FAT.revive)/FAT.revive));S.mode='play';S.hp=hp;S.energy=Math.max(S.energy,hp);S.wet=0;S.sick=0;if(S.skin&&S.kids)S.mhp=Math.max(S.mhp,50);S.kfed=Math.max(S.kfed,50);sfx('happy');say('She is warm again!')}
/** капля жира */
function fatIcon(x,y,col='#f3cf62'){g.fillStyle=col;g.beginPath();g.moveTo(x,y-10);g.bezierCurveTo(x+4,y-4,x+8,y,x+8,y+3);g.arc(x,y+3,8,0,Math.PI);g.bezierCurveTo(x-8,y,x-4,y-4,x,y-10);g.fill();oval(x-3,y+3,2,3,'#fff4c8')}
function fatCount(x,y){card(x,y,80,28,14);fatIcon(x+15,y+14,'#e39b12');ink('Fat '+(S.fat||0),x+49,y+20,14,UI.ink,800)}
function healButton(){if(!canHeal()||S.paused)return;const n=Math.min(S.fat||0,FAT.heal),r=HEALB;
 button(r,n?'+ Health · '+n+' fat':'No fat yet',n?UI.mint:UI.track,19,n?UI.ink:UI.soft)}
function overScreen(){const n=Math.min(S.fat||0,FAT.revive),ok=n>0;
 g.fillStyle='rgba(190,225,245,.55)';fillAll();card(28,150,W-56,630,38);
 if(frozenPic.width){const w=390,h=w*frozenPic.height/frozenPic.width;g.drawImage(frozenPic,(W-w)/2,172,w,h)}
 ink('The duck froze',W/2,469,40,UI.ink,800);ink(S.food+' snacks · '+Math.floor(S.d/40)+' m',W/2,515,25);ink('Stored fat: '+(S.fat||0),W/2,552,22,UI.soft,700);
 button(REVIVE,ok?'Feed her · '+n+' fat':'No fat to feed her',ok?UI.mint:UI.track,ok?30:23,ok?UI.ink:UI.soft);
 button(AGAINB,'Start again',UI.sun,24)}
