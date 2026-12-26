// Бревно от берега поперёк части реки: обплыть, поднырнуть или перелететь.

/** перекрывает ли бревно этот x (с запасом на ширину утки) */
const logCovers=(o,x)=>x>Math.min(o.x0,o.x1)-16&&x<Math.max(o.x0,o.x1)+16;
/** сколько ещё можно проплыть вперёд до бревна; меньше нуля — утка уже под ним или прошла */
const logGap=o=>dy()-34-(o.y+(o.hh||14)); // hh: половина толщины преграды (мостки шире бревна)
/** бревно прямо перед носом (пора нырять) */
const logAhead=()=>S.list.find(o=>o.beam&&logCovers(o,S.x)&&logGap(o)>-12&&logGap(o)<30);

class Log extends Entity {
  init(){
const o=this;
o.side=Math.random()<.5?0:1;o.part=rnd(.45,.6);o.beam=1;
  }
  place(w){
const o=this,L=edgeL(w),R=edgeR(w),d=o.side?-1:1;
o.x0=o.side?W-R*.4:L*.4;o.x1=(o.side?W-R:L)+d*(W-L-R)*o.part;o.x=(o.x0+o.x1)/2;
  }
  drawFloating(){
const o=this,{y,x0,x1}=o,a=Math.min(x0,x1),b=Math.max(x0,x1),end=x1,d=o.side?-1:1;
g.fillStyle='rgba(4,28,45,.3)';g.fillRect(a,y+6,b-a,18);
g.fillStyle='#6e4525';g.fillRect(a,y-15,b-a,30);g.fillStyle='#855733';g.fillRect(a,y-10,b-a,8);
g.strokeStyle='#4a2d17';g.lineWidth=2;g.beginPath();for(let x=a+14;x<b-14;x+=34){g.moveTo(x,y+5);g.lineTo(x+18,y+7)}g.stroke();
oval(end,y,9,15,'#c99b63');oval(end,y,4,7,'#8a5f35');
// сучок и снег сверху
g.strokeStyle='#6e4525';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(end-d*50,y-8);g.lineTo(end-d*32,y-30);g.stroke();g.lineCap='butt';
for(let x=a+20;x<b-30;x+=52)oval(x+hash(x|0)*10,y-13,16,5,'#f4fbff');
  }
}
