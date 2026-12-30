// Те, кто плывёт за игроком (утята или утка), следы и пенный шлейф.
function mateDuck(x,y,fly,ph,swim){oval(x+5,y+6,17,36,'rgba(4,28,45,.3)');g.save();g.translate(x,y);g.scale(34/46,78/105);creatureArt('duck',{action:fly,land:!swim},ph);g.restore()}
// swim: на плаву, тогда видны лапы
const follower=(x,y,fly,ph,swim)=>S.skin?mateDuck(x,y,fly,ph,swim):duckling(x,y,fly,ph,swim);
function duckling(x,y,fly,ph,swim){oval(x+3,y+5,10,14,'rgba(4,28,45,.32)');g.save();g.translate(x,y);creatureArt('duckling',{action:fly,land:!swim},ph??x*.05);g.restore()}
/** x следующего сзади: по следу мамы, а в проходе — по середине прохода */
function followX(m,col,x,ky){if(S.chan){const s=S.list.find(o=>o.k==='sheet'&&o.ch&&ky>o.y&&ky<o.y+o.h);if(s)return chanX(s,ky)+col*14}return(S.trail[m]??x)+col*30}
function kidPos(n,x,y){const m=Math.min((n<1?1:n<3?2:3)*14,S.trail.length-1);if(S.skin)return{m,x:cleanX(followX(m,0,x,y+135),y+135),y:y+135};const row=n<1?0:n<3?1:2,col=n-[0,1,3][row]-row/2;return{m,x:cleanX(followX(m,col,x,y+64+row*31),y+64+row*31),y:y+64+row*31}}
const mateHead=()=>{if(!S.skin||!S.kids||S.fly)return null;const p=kidPos(0,S.x,dy());return{x:p.x,y:p.y+4}};
const PRINT={w:23}; // ширина следа лапки
function prints(){if(!printPic.width)return;const w=PRINT.w,h=w*printPic.height/printPic.width;
 for(const p of S.prints||[]){if(p.dot){g.globalAlpha=p.al*Math.max(0,Math.min(1,(9-p.t)/4));oval(p.x,p.y,p.dot,p.dot*.9,'#6f869d');g.globalAlpha=1;continue}
  g.save();g.translate(p.x,p.y);g.rotate(p.a);g.scale(p.s||1,p.s||1);
  g.globalAlpha=(p.al??1)*(p.wet?.6*Math.max(0,Math.min(1,(3-p.t)/1.5)):Math.max(0,Math.min(1,(9-p.t)/4)));g.drawImage(printPic,-w/2,-h/2,w,h);g.restore()}}
// здоровье утки, которая плывёт за селезнем
const matePos=()=>S.skin&&S.kids&&!S.fly?kidPos(0,S.x,dy()):null;
function mateHurt(n,msg){if(S.relax)return;sfxOnce('alarm',1.5);lose('mate',Math.min(n,S.mhp));if(n>=2){const p=matePos();if(p)feathers(p.x,p.y)}S.mhp=Math.max(0,S.mhp-n);S.mhurt=Math.max(S.mhurt,n<1?.3:1.4);if(msg)say(msg);
 // погибла: не довели живой; следующая ждёт выше по течению
 if(S.mhp<=0){S.kids=0;S.mateIn=800;say('She did not make it. Another one waits upstream')}}
function wakeUpdate(dt,step,v,swim){const A=S.wake||(S.wake=[]),B=S.wake2||(S.wake2=[]);
 for(const W_ of[A,B,...(S.kwake||[]).filter(Boolean)]){for(const p of W_){p.y+=step+(70+v*.3)*dt;p.t+=dt}while(W_.length&&W_[0].t>1.7)W_.shift()}
 bubblesUpdate(dt,step,v,swim);
 S.wkT=(S.wkT||0)+dt;if(S.wkT<.06)return;S.wkT=0;
 const add=(W_,x,y,ok)=>W_.push({x,y,t:0,wet:ok&&!onLand(x,y)});
 add(A,S.x,dy()+4,S.dive<=0&&!S.fly);const m=mateHead();add(B,m?m.x:0,m?m.y:0,!!m);
 // у каждого утёнка свой короткий след
 const K_=S.kwake||(S.kwake=[]);K_.length=S.skin?0:S.kids;
 for(let n=0;n<K_.length;n++){const p=kidPos(n,S.x,dy());add(K_[n]||(K_[n]=[]),p.x,p.y,S.dive<=0&&!S.fly)}}
/** пузырьки за утками: появляются в шлейфе и лопаются через полторы-две секунды; у каждого свои размер, яркость и срок */
function bubblesUpdate(dt,step,v,swim){const B=S.bubbles??=[];
 for(const b of B){b.y+=step+(70+v*.3)*dt;b.t+=dt}
 S.bubbles=B.filter(b=>b.t<b.life);
 const emit=(x,y,rate,spread,size)=>{if(Math.random()<rate*dt&&!onLand(x,y))S.bubbles.push({x:x+(Math.random()-.5)*spread,y:y+Math.random()*12,t:0,life:1.4+Math.random()*.6,r:size*(.6+Math.random()*.8),al:.45+Math.random()*.4,ph:Math.random()*6})};
 if(!swim||S.dive>0||S.fly)return; // стоим на месте - пузырьков нет
 emit(S.x,dy()+30,6,34,2.1);const m=mateHead();if(m)emit(m.x,m.y+26,4.5,28,1.9);
 if(!S.skin)for(let n=0;n<S.kids;n++){const p=kidPos(n,S.x,dy());emit(p.x,p.y+10,2,16,1.3)}}
function drawBubbles(){for(const b of S.bubbles||[]){const k=b.t/b.life,a=b.al*Math.min(1,b.t*5)*Math.min(1,(1-k)*3),x=b.x+Math.sin(S.t*3+b.ph)*1.5,r=b.r*(.8+.4*k);
  g.strokeStyle='rgba(169,185,191,'+a+')';g.lineWidth=1.2;g.beginPath();g.arc(x,b.y,r,0,7);g.stroke();oval(x-r*.35,b.y-r*.35,r*.28,r*.28,'rgba(191,191,191,'+a+')')}}
/** пенный след; base и grow задают ширину (у утят он маленький) */
function duckWake(W_,head,base=10,grow=30,thick=3,rgb='235,250,255'){W_=W_||[];g.lineCap='round';g.lineJoin='round';
 // сплошные плавные линии с одним градиентом: без бусин и мигания
 const runs=[[]];for(const p of W_){if(p.wet)runs[runs.length-1].push(p);else if(runs[runs.length-1].length)runs.push([])}
 if(head&&W_.length&&W_[W_.length-1].wet)runs[runs.length-1].push({x:head.x,y:head.y,t:0});
 for(const r of runs){if(r.length<3)continue;const a=r[r.length-1],z=r[0],y0=a.y,y1=Math.max(y0+40,z.y),fade=al=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'rgba('+rgb+','+(rgb[4]==='1'?Math.min(1,al*1.6):al)+')');q.addColorStop(1,'rgba('+rgb+',0)');return q};
  // вода колышет след по синусоиде: у самой птицы ровно, дальше сильнее; волна бежит назад
  const sway=p=>Math.sin(p.t*8-S.t*1.6)*Math.min(1,p.t*2.5)*(1.5+thick);
  const side=(p,s,k)=>[p.x+sway(p)+s*(base+p.t*grow)*k,p.y];
  g.fillStyle=fade(.16);g.beginPath();g.moveTo(...side(r[0],-1,.7));for(const p of r)g.lineTo(...side(p,-1,.7));for(let i=r.length-1;i>=0;i--)g.lineTo(...side(r[i],1,.7));g.fill();
  g.strokeStyle=fade(.55);g.lineWidth=thick;for(const s of[-1,1]){g.beginPath();g.moveTo(...side(r[0],s,1));for(const p of r)g.lineTo(...side(p,s,1));g.stroke()}}}
/**
 * Префаб шлейфа: тот же пенный след, что у игрока, для любой утки и утёнка на реке.
 * Точки привязаны к месту на реке и сносятся течением (drift, px/с; меньше нуля — вверх по экрану).
 */
class Wake {
  constructor(small){this.pts=[];this.tm=0;[this.base,this.grow,this.thick,this.life]=small?[5,13,1.6,.8]:[10,30,3,1.7]}
  update(dt,x,y,afloat=true,drift=70){
    for(const p of this.pts){p.t+=dt;p.dy+=p.drift*dt}
    while(this.pts.length&&this.pts[0].t>this.life)this.pts.shift();
    this.tm+=dt;if(this.tm<.06)return;this.tm=0;
    this.pts.push({x,w:S.d-y,dy:0,drift,t:0,wet:afloat&&!onLand(x,y)})}
  draw(x,y){duckWake(this.pts.map(p=>({x:p.x,y:S.d-p.w+p.dy,t:p.t,wet:p.wet})),onLand(x,y)?null:{x,y},this.base,this.grow,this.thick)}
}
// за каждым утёнком такой же шлейф, только узкий и короткий
function kidWakes(x,y){if(S.skin){const m=mateHead();if(m)duckWake(S.wake2,m);return}
 for(let n=0;n<S.kids;n++){const p=kidPos(n,x,y),trail=(S.kwake||[])[n];if(!trail||S.fly||onLand(p.x,p.y))continue;
  duckWake(trail.filter(q=>q.t<.8),{x:p.x,y:p.y},5,13,1.6)}}
