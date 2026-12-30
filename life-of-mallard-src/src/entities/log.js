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
o.side=Math.random()<.5?0:1;o.part=rnd(.45,.6);o.beam=1;o.seed=rnd(0,999)|0;
  }
  place(w){
const o=this,L=edgeL(w),R=edgeR(w),d=o.side?-1:1;
o.x0=o.side?W-R*.4:L*.4;o.x1=(o.side?W-R:L)+d*(W-L-R)*o.part;o.x=(o.x0+o.x1)/2;
  }
  drawFloating(){
const o=this,{y,x0,x1}=o,a=Math.min(x0,x1),b=Math.max(x0,x1),end=x1,d=o.side?-1:1;
this.drawFlow();
if(!logPic.width)return;
// рисунок автора: спил всегда на свободном конце, у левого берега как есть, у правого отражён
const w=b-a,h=Math.max(52,Math.min(60,w*logPic.height/logPic.width));
g.save();g.translate(o.x,y);g.scale(d,1);g.drawImage(logPic,-w/2,-h*.65,w,h);g.restore();
// бревно наполовину в воде: волна колышется посередине ствола и чуть выходит за спил
const lo=Math.min(a,a+d*10),hi=Math.max(b,b+d*10);
for(const [dy,al,lw,sp] of [[0,.7,2.4,3],[5,.3,1.6,2.2]]){
  g.strokeStyle='rgba(215,240,250,'+al+')';g.lineWidth=lw;g.lineCap='round';g.beginPath();
  for(let x=lo;x<=hi;x+=6){const wy=y-h*.04+dy+Math.sin(x*.07-S.t*sp+dy)*2.2+Math.sin(x*.023+S.t*1.3)*1.2;x===lo?g.moveTo(x,wy):g.lineTo(x,wy)}g.stroke()}
g.lineCap='butt';
  }
  /** струи у свободного конца: вода сверху подходит к бревну, плавно огибает конец и уходит в проход */
  drawFlow(lift=0){
const{x1,y,seed}=this,d=this.side?-1:1,w=S.d-y,free=this.side?x1-edgeL(w):W-edgeR(w)-x1;
if(free<50||murkyAt(w))return;
const wide=Math.min(free-24,60);
g.save();g.lineCap='round';
for(let i=0;i<3;i++){
  const r=k=>hash(seed+i*13+k),k=i/2;
  // чем дальше от конца бревна, тем положе изгиб
  const out=10+k*(wide-10)+(r(1)-.5)*6,up=50+r(2)*60,dn=20+r(3)*55+lift*2,turn=y+4-lift,top=turn-up,end=turn+dn; // длина у каждой струи своя
  const sway=Math.sin(S.t*1.3+r(4)*6)*3,sx=x1-d*(56-k*36)*up/110,mx=x1+d*(out+sway);
  const al=(.66-.2*k)*(.75+.25*r(5))*(.8+.2*Math.sin(S.t*1.8+i*2.1));
  const gr=g.createLinearGradient(0,top,0,end);
  gr.addColorStop(0,'rgba(228,248,255,0)');gr.addColorStop(.35,'rgba(228,248,255,'+al+')');
  gr.addColorStop(.7,'rgba(228,248,255,'+al*.8+')');gr.addColorStop(1,'rgba(228,248,255,0)');
  g.beginPath();g.moveTo(sx,top);
  g.bezierCurveTo(sx+d*4,top+up*.45,mx,turn-up*.45,mx,turn);
  g.bezierCurveTo(mx,turn+dn*.4,mx-d*(10-k*8)*dn/110,end-dn*.35,mx-d*(14-k*12)*dn/110,end);
  // тонкая струя целиком и бегущие по ней светлые штрихи
  g.strokeStyle=gr;g.globalAlpha=.5;g.lineWidth=1.8+r(6)*1.4;g.setLineDash([]);g.stroke();
  g.globalAlpha=1;g.lineWidth=2.8+r(7)*1.8;g.setLineDash([14+r(8)*26,30+r(9)*44]);
  g.lineDashOffset=-(S.t*CURRENT.flow*(.55+.25*r(10))+r(11)*200);g.stroke()}
// и четыре коротких штриха посередине прохода: плывут вниз, тают на концах
g.setLineDash([]);
for(let i=0;i<4&&free>110;i++){
  const r=k=>hash(seed+i*29+k+50),len=18+r(1)*34,run=(r(2)*220+S.t*CURRENT.flow*(.45+.2*r(3)))%220,
    sx=x1+d*(wide+22+(i+.2+.6*r(4))/4*Math.max(0,free-wide-46)),sy=y-110+run,al=(.3+.25*r(5))*Math.sin(run/220*Math.PI);
  g.strokeStyle='rgba(228,248,255,'+al+')';g.lineWidth=2.2+r(6)*1.4;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+d*(r(7)-.5)*4,sy+len);g.stroke()}
g.restore();
  }
}
