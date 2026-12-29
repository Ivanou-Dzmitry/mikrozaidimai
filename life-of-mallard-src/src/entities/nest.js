// Гнездо: сюда приводят утят (бурая утка) или пару (селезень). На обычной реке, в болоте и в деревне.
// Всегда стоит на своём островке с пучком травы, поэтому годится любое место реки.
/** Гнездо у берега. */
class Nest extends Entity {
  init(){
const o=this;
{o.y=-130;o.side=Math.random()<.5?0:1;o.kids=0;o.ir=70;o.a=rnd(0,6);o.p=[];for(let i=0;i<9;i++)o.p.push(rnd(.9,1.1))}
  }
  place(w){
const o=this;
// островок примыкает прямым краем к берегу: берём самое узкое место берега по его высоте, чтобы не осталось щели
const land=Math.min(...[-50,-25,0,25,50].map(k=>(o.side?edgeR:edgeL)(w+k)));
o.x=o.side?W-land-o.ir+10:land+o.ir-10
  }
  interact(dt,y){
const o=this;
if(S.dive<=0)this.visit();
if(inIsle(nestIsle(o),S.x,y))S.isle=1; // на островке гнезда можно отдохнуть
// льдинки обтекают островок, а мелочь, оказавшаяся под ним, убирается ещё за краем экрана
// ждущий утёнок не должен оказаться под островком: выплывает с речной стороны (за краем экрана сразу)
for(const q of S.list){if(q.k==='kid'&&!q.gone&&inIsle(nestIsle(o),q.x,q.y,30)){const to=o.x+(o.side?-1:1)*(o.ir+42);q.ashore=false;q.x=q.y<0?to:q.x+(o.side?-1:1)*Math.min(Math.abs(to-q.x),220*dt)}}
for(const q of S.list){if(q.k==='floe'&&!q.ashore&&inIsle(nestIsle(o),q.x,q.y,q.r))q.x+=(o.side?-1:1)*160*dt;
 if(q.y<0&&['food','tuft','stump','rock'].includes(q.k)&&inIsle(nestIsle(o),q.x,q.y,24))q.gone=1}const near_=(x,y)=>Math.hypot(x-o.x,y-o.y)<75;
for(const q of S.list){if(q.k==='snack'&&near_(q.x,q.y))q.gone=1;if(q.k==='sheet')for(const i of q.items)if(near_(i.x,q.y+i.y))i.got=1}
  }
  /** оставить утят или довести утку */
  visit(){
const o=this;
 if(S.skin){if(!o.home&&S.kids&&Math.hypot(o.x-S.x,o.y-dy())<100){sfx('happy');S.kids=0;S.home++;addFat(FAT.mate);this.cheer();Awards.add('mates');o.home=1;S.mateIn=800;S.hold=S.oy;say('She is home! Another one waits upstream')}return}
 if(S.kids&&Math.hypot(o.x-S.x,o.y-dy())<100){sfx('happy');const n=S.kids;o.kids+=n;S.home+=n;addFat(n*FAT.kid);this.cheer();Awards.add('kids',n);S.kids=0;S.hold=S.oy;say(n>1?n+' ducklings are safe at home':'A duckling is safe at home')}
  }
  /** радость от гнезда: небольшой прилив сил */
  cheer(){const n=Math.min(NESTBONUS,100-S.energy);if(n>=1){S.energy+=n;boost(n)}}
  /** гнездо, куда уже приплыли (с утятами или с подругой): его больше не нужно показывать */
  get visited(){return!!(this.home||this.kids)}
  drawNest(){
const o=this;
// одно целое: островок чуть больше гнезда, пучок травы за ним и само гнездо
const dir=o.side?-1:1;flatIsle(o,o.ir,dir);snowCap(o,o.ir);tuft(o.x-dir*o.ir*.72,o.y-o.ir*.42,13,1.1);
// круги зовут подплыть, такие же, как у ждущих: жёлтые для утят, розовые для подруги
if(!o.visited)callRings(o.x,o.y,1.3,7,S.skin?CALL.duck:CALL.duckling);
g.save();g.translate(o.x,o.y);g.scale(.72,.72);g.translate(-o.x,-o.y);this.drawArt();g.restore();
 label(o.visited?'Home':S.skin?'Nest · bring her here':S.kids?'Nest · bring ducklings here':'Nest',Math.max(112,Math.min(W-112,o.x)),o.y+66)
  }
  drawArt(){
const o=this,im=S.skin?eggs:nest,w=136; // селезню гнездо с яйцами, бурой утке пустое
 if(im.width){const h=w*im.height/im.width;g.drawImage(im,o.x-w/2,o.y-h/2,w,h)}
 if(!S.skin||o.home)this.sitter(im,w); // у бурой утки гнездо занято всегда, у селезня - когда привёл самку
 if(!S.skin)for(let i=0;i<Math.min(o.kids,8);i++){const a=.35+i*.34;g.save();g.translate(o.x+Math.cos(a)*68,o.y+14+Math.sin(a)*46);g.rotate(Math.sin(S.t*1.5+i*2)*.6);duckling(0,0);g.restore()}
 if(!o.visited)this.arrow();
  }
  /** утка в гнезде: её низ в точке, которую отметил автор (чуть ниже неё, чтобы не было щели: 87 из 133 по высоте картинки); смотрит на реку и сдвинута к хвосту, чтобы не было щели */
  sitter(im,w){
const o=this,d=114;if(!sitting.width||!im.width)return;
const h=d*sitting.height/sitting.width,bottom=o.y+w*(87-im.height/2)/im.width;
g.save();g.translate(o.x,bottom-h);if(!o.side)g.scale(-1,1);g.drawImage(sitting,8-d/2,0,d,h);g.restore()
  }
  /** тонкая стрелка сверху, медленно вверх-вниз */
  arrow(){
const o=this,y=o.y-100+Math.sin(S.t*2)*8;g.lineCap='round';g.lineJoin='round';
 for(const[c,w]of[['rgba(13,59,86,.5)',7],['#ffffff',3.5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(o.x,y-20);g.lineTo(o.x,y+8);g.moveTo(o.x-10,y-2);g.lineTo(o.x,y+8);g.lineTo(o.x+10,y-2);g.stroke()}
 g.lineCap='butt';g.lineJoin='miter';
  }
}
