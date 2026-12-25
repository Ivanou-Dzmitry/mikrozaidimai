// Гнездо: сюда приводят утят (бурая утка) или пару (селезень). Только за городом.
/** Гнездо у берега. */
class Nest extends Entity {
  init(){
const o=this;
{o.y=-130;o.side=Math.random()<.5?0:1;o.kids=0}
  }
  place(w){
const o=this;
o.x=o.side?W-Math.max(82,edgeR(w)-30):Math.max(82,edgeL(w)-30)
  }
  interact(dt,y){
const o=this;
if(S.dive<=0)this.visit();const near_=(x,y)=>Math.hypot(x-o.x,y-o.y)<75;
for(const q of S.list){if(q.k==='snack'&&near_(q.x,q.y))q.gone=1;if(q.k==='sheet')for(const i of q.items)if(near_(i.x,q.y+i.y))i.got=1}
  }
  /** оставить утят или довести утку */
  visit(){
const o=this;
 if(S.skin){if(!o.home&&S.kids&&Math.hypot(o.x-S.x,o.y-dy())<100){sfx('happy');S.kids=0;S.home++;addFat(FAT.mate);Awards.add('mates');o.home=1;S.mateIn=800;S.hold=S.oy;say('She is home! Another one waits upstream')}return}
 if(S.kids&&Math.hypot(o.x-S.x,o.y-dy())<100){sfx('happy');const n=S.kids;o.kids+=n;S.home+=n;addFat(n*FAT.kid);Awards.add('kids',n);S.kids=0;S.hold=S.oy;say(n>1?n+' ducklings are safe at home':'A duckling is safe at home')}
  }
  drawNest(){
const o=this;
g.save();g.translate(o.x,o.y);g.scale(.72,.72);g.translate(-o.x,-o.y);this.drawArt();g.restore();
 label(S.skin?(o.home?'Home':'Nest · bring her here'):S.kids?'Nest · bring ducklings here':'Nest',Math.max(112,Math.min(W-112,o.x)),o.y+(S.skin?58:52))
  }
  drawArt(){
const o=this;
 if(S.skin){oval(o.x,o.y+5,66,54,'rgba(4,28,45,.35)');oval(o.x,o.y,64,52,'#0d3b56');oval(o.x,o.y,60,48,'#fff6d6');
  const im=o.home?nest:eggs,w=o.home?92:104;if(im.width){const h=w*im.height/im.width;g.drawImage(im,o.x-w/2,o.y-h/2,w,h)}return}
 // светлая подложка с тёмной каймой, чтобы гнездо читалось на любом берегу
 oval(o.x,o.y+5,52,44,'rgba(4,28,45,.35)');oval(o.x,o.y,50,42,'#0d3b56');oval(o.x,o.y,46,38,'#fff6d6');
 if(nest.width){const w=75,h=w*nest.height/nest.width;g.drawImage(nest,o.x-w/2,o.y-h/2,w,h)}
 for(let i=0;i<Math.min(o.kids,8);i++){const a=.35+i*.34;g.save();g.translate(o.x+Math.cos(a)*52,o.y+14+Math.sin(a)*35);g.rotate(Math.sin(S.t*1.5+i*2)*.6);duckling(0,0);g.restore()}
  }
}
