// Еда: донный корм (нужен нырок) и корм на берегу (берётся с поверхности).
/** 0 горох, 1 кукуруза, 2 овёс — полезно; 3 хлеб (в городе чаще) */
/** что лежит на берегу в точке реки w: в природе только опавшие семена, в деревне огород, в городе кухня */
const pick=a=>a[rnd(0,a.length)|0];
const snackType=w=>{const z=zoneAt(w);if(z==='wild'||z==='drift'||z==='snow')return 6;if(z==='village')return pick([0,1,4,5]);const r=Math.random();return r<.5?3:r<.75?4:2};
const goodSnack=w=>{const z=zoneAt(w);return z==='wild'||z==='drift'||z==='snow'?6:z==='village'?pick([0,1,4,5]):pick([4,2])};
/** водоросль медленно волнится по синусоиде: корень (x, y) стоит на месте, верх качается сильнее; seed: у каждой своя фаза, размах и скорость */
function algaeArt(x,y,w,h,seed){
 const n=58,sw=algaePic.width,sh=algaePic.height,ph=seed*.37,sp=1+hash(seed|0)*.5,amp=4+hash((seed|0)+7)*2.5;
 for(let i=0;i<n;i++){const up=1-(i+.5)/n,dx=Math.sin(up*7.5-S.t*sp+ph)*amp*up;
  g.drawImage(algaePic,0,i*sh/n,sw,sh/n,x-w/2+dx,y-h+i*h/n,w,h/n+.3)}
}
/** червяк извивается: по телу бежит волна, концы ходят свободнее середины; seed: у каждого свои фаза, скорость и изгиб */
function wormArt(x,y,w,h,seed){
 const n=32,sw=wormPic.width,sh=wormPic.height,ph=seed*.53,sp=2+hash((seed|0)+3)*1.2,amp=2+hash((seed|0)+11)*1.5,len=w*(1+Math.sin(S.t*sp*.5+ph)*.05);
 for(let i=0;i<n;i++){const u=(i+.5)/n,dy=Math.sin(u*8-S.t*sp+ph)*amp*(.6+Math.abs(u-.5));
  g.drawImage(wormPic,i*sw/n,0,sw/n,sh,x-len/2+i*len/n,y-h/2+dy,len/n+.3,h)}
}
/** корм на дне: виден сквозь воду, вокруг расходятся круги */
function foodAt(x,y,f,al=1){
g.globalAlpha=al*.92;
 const wob=Math.sin(S.t*1.7+x)*1.6;
 if(f===0){if(algaePic.width){const w=56,h=w*algaePic.height/algaePic.width;algaeArt(x,y+h/2,w,h,x)}}
 else if(f===1){if(snailPic.width){const w=62,h=w*snailPic.height/snailPic.width;g.drawImage(snailPic,x-w/2+wob,y-h/2+2,w,h)}}
 else if(f===3){if(wormPic.width){const w=62;wormArt(x,y,w,w*wormPic.height/wormPic.width,x)}}
 else seeds(x,y,wob)
 // один тёмно-синий круг растёт и тает: понятно, что корм под водой
 callRings(x,y,.56,x,'7,32,66',.55,1.6,.07,1);
 g.globalAlpha=1
}
/** морковь: крупный корешок с ботвой и пара кружочков */
function carrotArt(x,y){g.save();g.translate(x,y);g.lineCap='round';
 g.strokeStyle='#5f9e3f';g.lineWidth=3;g.beginPath();for(const a of[-.6,0,.6]){g.moveTo(7,-8);g.lineTo(7+Math.sin(a+.7)*11,-8-Math.cos(a+.7)*11)}g.stroke();
 g.fillStyle='#ef8a2b';g.beginPath();g.moveTo(3,-12);g.quadraticCurveTo(14,-8,11,-3);g.lineTo(-13,13);g.quadraticCurveTo(-16,14,-14,10);g.closePath();g.fill();
 g.strokeStyle='#c2631a';g.lineWidth=1.4;g.beginPath();for(const k of[0,1,2]){g.moveTo(3-k*6,-6+k*6);g.lineTo(7-k*6,-4+k*5)}g.stroke();
 for(const [a,b] of[[8,9],[14,4]]){oval(a,b,4.5,4.5,'#ef8a2b');oval(a,b,2,2,'#ffb45a')}
 g.lineCap='butt';g.restore()}
/** корм на льду и берегу: вокруг зёрен расходится зелёный круг, под остальным тёмный овал; и подпись */
function snack(x,y,c){
foodLabel(SNACK[c],x,y+34);g.save();g.translate(x,y);g.scale(1.35,1.35);g.translate(-x,-y);const grain=[peaGrain,cornGrain,oatGrain,,,,seedPic][c];
 if(grain)callRings(x,y,.56,x,'74,158,62',.85,1.8,.14,1);else oval(x,y+1,23,19,'rgba(12,34,50,.62)');
 if(grain)grains(grain,x,y,c===0||c===1?11.5:12);
 else if(c===4)carrotArt(x,y);
 else if(c===5)lettuce(x,y);
 else if(bread.width)g.drawImage(bread,x-14,y-17,28,28*bread.height/bread.width);g.restore()
}
/** Донный корм: f = 0 водоросли, 1 улитка, 2 семена, 3 червяк. */
class Food extends Entity {
  init(){
const o=this;
{o.f=rnd(0,FOOD.length)|0;o.got=0}
  }
  place(w){
const o=this;
o.x=water_(o.x,o.y,38)
if(murkyAt(w)&&o.f===2)o.f=3 // в болоте семян нет: водоросли, улитки и червяки
  }
  foodBelow(y){
const o=this;
return !o.got&&Math.hypot(o.x-S.x,o.y-y)<75?o.f+1:0
  }
  attract(see){
const o=this;
if(!o.got)see(o.x,o.y)
  }
  harvest(y){
const o=this;
if(o.got||Math.hypot(o.x-S.x,o.y-y)>=75)return 0;o.got=1;o.gone=1;return o.f+1
  }
  drawRiverbed(){
const o=this;
// в мутной воде корм еле проступает, вблизи чуть заметнее
const d=Math.hypot(o.x-S.x,o.y-dy());
foodAt(o.x,o.y,o.f,left(d<75)*(1-murk(S.d-o.y)*(d<120?.5:.68)))
  }
  drawLabels(){
const o=this;
if(!o.got){const d=Math.hypot(o.x-S.x,o.y-dy());if(d>120&&murkyAt(S.d-o.y))return; // издалека в мути не разобрать, что там
g.globalAlpha=left(d<75);foodLabel(FOOD[o.f],o.x,o.y+44);g.globalAlpha=1}
  }
}
/** Горох, кукуруза, овёс или хлеб у берега. */
class Snack extends Entity {
  init(){
const o=this;
{o.side=Math.random()<.5?0:1;o.c=undefined}
  }
  place(w){
const o=this;
if(o.c===undefined)o.c=snackType(w);
o.x=o.side?W-Math.max(22,edgeR(w)-20):Math.max(22,edgeL(w)-20)
  }
  interact(dt,y){
const o=this;
if(!buried()&&S.dive<=0&&Math.hypot(o.x-S.x,o.y-y)<34){o.gone=1;eat(o.c)}
  }
  attract(see){
const o=this;
if(o.c!==3&&!o.gone&&!buried())see(o.x,o.y)
  }
  drawMounds(){
const o=this;
if(buried()&&!o.gone)mound(o.x,o.y)
  }
  drawSnack(){
const o=this;
if(!buried()){snack(o.x,o.y,o.c)}
  }
}
/**
 * Пучок сухой травы у берега: признак, что рядом МОЖЕТ быть корм (шанс TUFT_CHANCE).
 * В прозрачной воде корм (или его отсутствие) видно; в мутной — ныряешь наугад. Обыскивается один раз.
 */
class Tuft extends Entity {
  init(){this.side=Math.random()<.5?0:1;this.food=Math.random()<TUFT_CHANCE?rnd(0,FOOD.length)|0:-1;this.done=0}
  place(w){this.x=this.side?W-edgeR(w)-30:edgeL(w)+30}
  near(y){return !this.done&&Math.hypot(this.x-S.x,this.y-y)<70}
  get murky(){return murkyAt(S.d-this.y)}
  /** MAYBE: «может быть еда»; иначе вид видимого корма + 1 */
  foodBelow(y){return !this.near(y)?0:this.murky?MAYBE:this.food+1}
  attract(see){if(!this.done&&(this.murky||this.food>=0))see(this.x,this.y)}
  drawRiverbed(){
    if(this.done||this.food<0||this.murky)return;
    foodAt(this.x+(this.side?-34:34),this.y+4,this.food,left(Math.hypot(this.x-S.x,this.y-dy())<70))}
  harvest(y){if(!this.near(y)||(this.food<0&&!this.murky))return 0;this.done=1;
    if(this.food<0){say('Nothing here');return 0}
    return this.food+1}
  drawSnack(){
    const{x,y,done}=this;
    g.save();g.translate(x,y);g.scale(1.45,1.45);g.translate(-x,-y); // крупнее: пучок должен читаться и из-под утки
    g.strokeStyle='rgba(225,248,255,.5)';g.lineWidth=1.6;g.beginPath();g.ellipse(x,y+7,26+Math.sin(S.t*2+x)*2,9,0,0,7);g.stroke();
    oval(x,y+6,20,7,'rgba(10,45,55,.45)');
    g.restore();
    // пучок из картинки; обысканный примят и бледный
    if(tuftPic.width){const h=108,w=h*tuftPic.width/tuftPic.height;g.save();g.translate(x,y+10);
      g.transform(this.side?-1:1,0,Math.sin(S.t*1.6+x)*.06,done?.45:1,0,0);if(done)g.globalAlpha=.55;g.drawImage(tuftPic,-w/2,-h,w,h);g.restore()}
    g.strokeStyle='rgba(225,248,255,.55)';g.lineWidth=2;g.beginPath();g.ellipse(x,y+9,44+Math.sin(S.t*2+x)*2,9,0,.1,3.04);g.stroke(); // вода у основания
    if(!done){const seen=this.food>=0&&!this.murky;foodLabel(seen?'Grass · '+FOOD[this.food]:'Grass',x,y+42,seen?FOOD[this.food]:'Grass')}
  }
}
