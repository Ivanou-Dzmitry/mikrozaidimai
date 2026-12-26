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
g.fillStyle='rgba(4,28,45,.3)';g.fillRect(a+6,y+8,b-a-6,18);
if(!logPic.width)return;
// рисунок автора: спил всегда на свободном конце, у левого берега как есть, у правого отражён
const w=b-a,h=Math.max(52,Math.min(60,w*logPic.height/logPic.width));
g.save();g.translate(o.x,y);g.scale(d,1);g.drawImage(logPic,-w/2,-h*.65,w,h);g.restore();
// вода плещет вдоль нижнего края
g.strokeStyle='rgba(215,240,250,.45)';g.lineWidth=2;g.beginPath();
for(let x=a;x<=b;x+=8){const wy=y+h*.35+1+Math.sin(x*.09-S.t*3)*1.5;x===a?g.moveTo(x,wy):g.lineTo(x,wy)}g.stroke();
  }
}
