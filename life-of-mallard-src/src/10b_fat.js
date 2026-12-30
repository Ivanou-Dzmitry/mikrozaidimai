// Жир: запас из излишков еды и за утят дома. Меняется на здоровье.
const FAT={rate:.5,food:2,kid:20,mate:25,heal:30,healHp:40,low:35,revive:40,reviveHp:60,reviveMin:10,quiz:10};
const HEALB={x:130,y:294,w:280,h:48},REVIVE={x:70,y:580,w:400,h:86},AGAINB={x:135,y:686,w:270,h:64};
// половинки не теряются, а ждут следующей порции; начисляется n*rate, то есть за утёнка дома ровно 10
const addFat=n=>{const sum=(S.fatRest||0)+Math.round(n)*FAT.rate,k=Math.floor(sum);S.fatRest=sum-k;S.fat=(S.fat||0)+k};
/** лишнее сверх полной шкалы уходит в жир */
function store(over){if(over<1)return;addFat(over);if(!S.fatSaid){S.fatSaid=1;S.fatNote=1}} // скажем после надписи о еде, отдельно
const canHeal=()=>S.mode==='play'&&S.hp<FAT.low&&S.fat>0; // нет жира - нет и кнопки
// тратится столько жира, сколько есть (но не больше полной порции): здоровье по доле
const spend=max=>{const n=Math.min(S.fat||0,max);S.fat-=n;return n};
function heal(){if(!canHeal()||!(S.fat>0))return;const n=spend(FAT.heal),before=S.hp;S.hp=Math.min(100,S.hp+FAT.healHp*n/FAT.heal);sfx('eat');sfx('happy');say('+'+Math.round(S.hp-before)+' health')}
/** замёрзшую утку можно отогреть и накормить хоть чуть-чуть; меньше reviveMin не даём, иначе тут же замёрзнет снова */
function revive(){if(S.mode!=='over'||!(S.fat>0))return;const hp=Math.max(FAT.reviveMin,Math.round(FAT.reviveHp*spend(FAT.revive)/FAT.revive));S.mode='play';S.hp=hp;S.energy=Math.max(S.energy,hp);S.wet=0;S.wetTop=0;S.sick=0;if(S.skin&&S.kids)S.mhp=Math.max(S.mhp,50);S.kfed=Math.max(S.kfed,50);sfx('happy');say('She is warm again!')}
/** капля жира */
function fatIcon(x,y,col='#f3cf62'){g.fillStyle=col;g.beginPath();g.moveTo(x,y-10);g.bezierCurveTo(x+4,y-4,x+8,y,x+8,y+3);g.arc(x,y+3,8,0,Math.PI);g.bezierCurveTo(x-8,y,x-4,y-4,x,y-10);g.fill();oval(x-3,y+3,2,3,'#fff4c8')}
/** утка сбоку по рисунку игрока: голова, клюв, грудь, тело и хвост сплошными пятнами, между ними просветы */
const DUCK_SIDE='M325 163C325 130 347 106 372 106C397 106 416 125 415 148C415 165 406 178 392 184L409 202C385 217 355 217 331 208C327 193 325 178 325 163Z'+
 'M433 143C450 154 470 159 490 160C478 178 450 178 429 169C433 161 434 152 433 143Z'+
 'M344 233C370 237 397 232 418 218C432 256 424 292 395 319L344 319C355 290 355 262 344 233Z'+
 'M104 226C165 191 253 191 322 222C336 253 338 287 326 319L97 319C106 291 124 268 152 256C134 249 117 240 104 226Z'+
 'M51 209C71 232 94 244 124 254C104 268 91 283 84 302C57 281 47 245 51 209Z';
function duckSide(x,y,w=32,col=UI.ink){if(!globalThis.Path2D)return;const k=w/440;g.save();g.translate(x,y);g.scale(k,k);g.translate(-270,-212);g.fillStyle=col;g.fill(miPath.duck??=new Path2D(DUCK_SIDE));g.restore()}
function fatCount(x,y){card(x,y,96,28,14);fatIcon(x+18,y+14,'#e39b12');ink('Fat: '+(S.fat||0),x+59,y+20,14,UI.ink,800)}
/** кнопка, которая тратит жир: капля рядом с надписью */
function fatButton(r,t,col,px){card(r.x,r.y,r.w,r.h,r.h/2,col);g.font='800 '+px+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';
 const w=g.measureText(t)?.width??t.length*px*.56,k=px/17,x=r.x+(r.w-w-24*k)/2,y=r.y+r.h/2;
 g.save();g.translate(x+8*k,y-2);g.scale(k,k);fatIcon(0,0,'#e39b12');g.restore();ink(t,x+24*k+w/2,y+px*.36,px,UI.ink,800)}
function healButton(){if(!canHeal()||S.paused)return;const n=Math.min(S.fat||0,FAT.heal),r=HEALB;
 fatButton(r,'+ Health · Use '+n+' fat',UI.mint,19)}
function overScreen(){const n=Math.min(S.fat||0,FAT.revive),ok=n>0;
 g.fillStyle='rgba(190,225,245,.55)';fillAll();card(28,150,W-56,630,38);
 const pic=S.skin?frozenDrake:frozenDuck;
 if(pic.width){const w=273,h=w*pic.height/pic.width,full=390*pic.height/pic.width;g.drawImage(pic,(W-w)/2,172+(full-h)/2,w,h)}
 ink(S.skin?'The drake froze':'The duck froze',W/2,469,40,UI.ink,800);ink(S.food+' snacks · '+Math.floor(S.d/40)+' m',W/2,515,25);ink('Stored fat: '+(S.fat||0),W/2,552,22,UI.soft,700);
 const who=S.skin?'him':'her'; // игрок за селезня - «его», за утку - «её»
 if(ok)fatButton(REVIVE,'Feed '+who+' · Use '+n+' fat',UI.mint,27);else button(REVIVE,'No fat to feed '+who,UI.track,23,UI.soft);
 button(AGAINB,'Start again',UI.sun,24)}
