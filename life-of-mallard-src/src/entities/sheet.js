// Ледяное поле поперёк реки: полыньи с кормом, затор сверху, осколки снизу.
/** лунка с кормом ровная, круглая; пустая поменьше и овальная, то лёжа, то стоя */
function shapeHole(h){if(!h.got){h.rx=h.ry=rnd(44,50);return}
 const a=rnd(30,42),b=a*rnd(.55,.75),flat=Math.random()<.7;h.rx=flat?a:b;h.ry=flat?b:a*1.1;h.dx=rnd(-14,14)}
const inHole=(s,h,x,y)=>((x-h.x)/h.rx)**2+((y-s.y-h.y)/h.ry)**2<1;
/** середина извилистого прохода на высоте y (плавная волна) */
const chanX=(s,y)=>{return s.ch.x-s.ch.amp*Math.cos(Math.PI*(y-s.y)/s.ch.half)};
/** во сколько раз путь по изгибу длиннее прямого в этом месте */
const chanStretch=(s,y)=>Math.hypot(1,Math.PI*s.ch.amp/s.ch.half*Math.sin(Math.PI*(y-s.y)/s.ch.half));
/** ширина прохода на высоте y: то шире, то уже */
const chanW=(s,y)=>CHANNEL.width+CHANNEL.vary*Math.sin((y-s.y)/115+s.ch.ph);
const inChannel=(s,x,y)=>!!s.ch&&Math.abs(x-chanX(s,y))<chanW(s,y)/2;
/** проход, в полосе высот которого находится точка (x, y) — или undefined */
const channelAt=(x,y)=>S.list.find(s=>s.k==='sheet'&&s.ch&&y>s.y&&y<s.y+s.h&&inChannel(s,x,y));
/** куда тянуть утку, плывущую вперёд: по середине прохода, и заранее ко входу снизу */
function channelAim(){const y=dy();for(const s of S.list)if(s.k==='sheet'&&s.ch&&y>s.y&&y<s.y+s.h+90){
 const ly=Math.min(y-22,s.y+s.h),x=chanX(s,ly);if(Math.abs(S.x-chanX(s,Math.min(y,s.y+s.h)))<chanW(s,Math.min(y,s.y+s.h))/2+(y>s.y+s.h?40:6))return x}return null}
/** стоит ли точка на льду (не в полынье и не в проходе) */
function onIce(x,y){if(S.list.some(s=>s.k==='snowfield'&&s.covers(x,y)))return true;if(S.list.some(s=>s.k==='fork'&&s.icy(x,y)))return true;for(const s of S.list)if(s.k==='sheet'&&y>s.y&&y<s.y+s.h&&!inChannel(s,x,y)&&!s.holes.some(h=>inHole(s,h,x,y)))return true;return false}
/** середина прохода сверху вниз, точками: из них рисуются плавные кромки */
function chanLine(s,tail=22){const P=[],end=s.h+tail;for(let ly=-24;ly<end;ly+=8)P.push([chanX(s,s.y+ly),s.y+ly]);P.push([chanX(s,s.y+end),s.y+end]);return P}
/** Поле льда. solid: сплошное, без воды. */
class Sheet extends Entity {
  init(){
const o=this;
o.solid=Math.random()<.6&&!buried();o.h=o.solid?rnd(600,820):rnd(300,430);o.y=-o.h-40;const n=o.solid?0:1+(Math.random()*3|0);o.holes=[];for(let i=0;i<n;i++)o.holes.push({x:rnd(90,W-90),y:o.h*(i+.5)/n,rx:rnd(58,80),ry:rnd(44,56),got:0,f:rnd(0,FOOD.length)|0});
  // корм только в одной-двух полыньях, остальные пустые
  let fill=Math.random()<.75?1:0;o.holes.map(h=>[Math.random(),h]).sort((p,q)=>p[0]-q[0]).forEach(([,h])=>{h.got=fill-->0?0:1});o.holes.forEach(h=>{shapeHole(h);h.x+=h.dx||0});
  o.items=o.holes.map(h=>({x:h.x<W/2?rnd(W*.68,W-70):rnd(70,W*.32),y:h.y+rnd(-30,30),c:snackType(S.d+o.h-h.y),got:0}))
  const chunk=(x,dy,rr)=>{const q={k:'floe',x,dy,r:rr,a:rnd(0,6),jag:Math.random()<.5,p:[]};for(let i=0;i<7;i++)q.p.push(rnd(.9,1.08));return q};
  // затор: всего три-четыре льдины, для понимания
  if(o.solid){const m=1+(Math.random()*2|0);o.items=[];for(let i=0;i<m;i++)o.items.push({x:rnd(90,W-90),y:o.h*(i+rnd(.3,.7))/m,c:snackType(S.d+o.h),got:0})}
  
  o.pile=[];const np=3+(Math.random()<.5);for(let i=0;i<np;i++)o.pile.push(chunk((i+rnd(.25,.75))*W/np,-rnd(14,30),rnd(20,32)));
  o.loose=[];for(let i=0;i<2;i++)o.loose.push(chunk(rnd(90,W-90),i*95+rnd(0,40),rnd(12,24)));
  o.top=[];for(let i=0;i<=20;i++)o.top.push(i%2?rnd(-3,6):rnd(7,20));o.edge=[];for(let i=0;i<=20;i++)o.edge.push(i%2?rnd(-4,8):rnd(8,28))
  if(o.solid){
   // с одной стороны — проход по воде (дольше путь, лёгкая еда), с другой — лёд (сытная еда)
   o.ch={side:Math.random()<.5?0:1,x:0,amp:CHANNEL.amp,half:CHANNEL.half,ph:rnd(0,6)};
   o.items=[.28,.72].map(k=>({dx:rnd(-18,18),x:0,y:o.h*k,c:goodSnack(S.d+o.h),rich:1,got:0}));
   // улитки посередине отрезков прохода
   o.light=[.3,.7].map(k=>({k,y:0,x:0,got:0}));
  }
  }
  place(w){
const o=this;
for(const h of o.holes)h.x=water_(h.x,o.y+h.y,h.rx);{const L=edgeL(S.d-o.y+22),R=edgeR(S.d-o.y+22),slot=(W-L-R)/o.pile.length;o.pile.forEach((q,i)=>{q.r=Math.min(q.r,slot/2-4);q.x=L+slot*(i+.5)})}for(const i of o.items)i.x=water_(i.x,o.y+i.y,28)
if(o.ch){
 // берега вдоль поля неровные: берём самое узкое место, чтобы проход и корм не залезли на сушу
 const L=0,R=0,max=CHANNEL.width+CHANNEL.vary; // берега у поля расступаются (fieldAt), вся ширина наша
 const d=o.ch.side,free=W-L-R;
 o.ch.amp=Math.max(30,Math.min(CHANNEL.amp,(free-max-90)/2));o.ch.half=CHANNEL.half*o.ch.amp/CHANNEL.amp; // наклон тот же
 const inset=40+max/2+o.ch.amp,outer=inset+o.ch.amp+max/2; // середина прохода и его дальний край от берега
 o.ch.x=d?W-R-inset:L+inset;
 const ice=outer+Math.max(36,(free-outer)/2); // середина ледяной полосы, от берега прохода
 for(const i of o.items)i.x=(d?W-R-ice:L+ice)+i.dx*.5;
 for(const q of o.light){q.y=o.ch.half*(Math.round(o.h*q.k/o.ch.half-.5)+.5);q.x=chanX(o,o.y+q.y)}
 // затор не загораживает вход в проход
 o.pile=o.pile.filter(q=>Math.abs(q.x-chanX(o,o.y))>chanW(o,o.y)/2+q.r)}
  }
  /** утка расталкивает затор */
  pushPile(dt){
const o=this;
for(const q of o.pile)if(S.dive<=0&&!S.fly&&Math.hypot(q.x-S.x,o.y+q.dy-dy())<q.r+22)q.x+=Math.sign(q.x-S.x||1)*60*dt
  }
  interact(dt,y){
const o=this;
if(!buried()&&S.dive<=0)for(const i of o.items||[])if(!i.got&&Math.hypot(i.x-S.x,o.y+i.y-y)<34){i.got=1;eat(i.c,i.rich)}
  }
  foodBelow(y){
const o=this;
for(const h of o.holes)if(!h.got&&inHole(o,h,S.x,y))return h.f+1;
for(const q of o.light||[])if(!q.got&&Math.hypot(q.x-S.x,o.y+q.y-y)<55)return 2;return 0
  }
  attract(see){
const o=this;
for(const h of o.holes)if(!h.got)see(h.x,o.y+h.y);if(!buried())for(const i of o.items)if(!i.got&&i.c!==3)see(i.x,o.y+i.y);
for(const q of o.light||[])if(!q.got)see(q.x,o.y+q.y)
  }
  harvest(y){
const o=this;
let found=0;for(const h of o.holes)if(!h.got&&inHole(o,h,S.x,y)){h.got=1;found=h.f+1}
for(const q of o.light||[])if(!q.got&&Math.hypot(q.x-S.x,o.y+q.y-y)<55){q.got=1;found=2;S.lightFood=q.en||8}
return found
  }
  drawRiverbed(){
const o=this;
for(const h of o.holes)if(!h.got)foodAt(h.x,o.y+h.y,h.f,left(inHole(o,h,S.x,dy())))
for(const q of o.light||[])if(!q.got)foodAt(q.x,o.y+q.y,1,left(Math.hypot(q.x-S.x,o.y+q.y-dy())<55))
  }
  drawIce(){
const o=this;
this.drawSheet();if(!buried())for(const i of o.items||[])if(!i.got){if(i.rich){g.strokeStyle='#ffd23f';g.lineWidth=4;g.beginPath();g.ellipse(i.x,o.y+i.y,37,31,0,0,7);g.stroke()}snack(i.x,o.y+i.y,i.c)}
  }
  drawSheet(){
const s=this;
 const E=s.edge,n=E.length-1,shape=()=>{g.beginPath();for(let i=0;i<=n;i++)g.lineTo(i*W/n,s.y-s.top[i]);for(let i=n;i>=0;i--)g.lineTo(i*W/n,s.y+s.h+E[i]);g.closePath();for(const h of s.holes){g.moveTo(h.x+h.rx,s.y+h.y);g.ellipse(h.x,s.y+h.y,h.rx,h.ry,0,0,Math.PI*2)}};
 const cut=s.ch?chanLine(s):null;g.save();
 if(cut){g.beginPath();g.rect(-20,s.y-20,W+40,s.h+80);const hole=chanLine(s,50); // вырез длиннее кромок: иначе в устье торчат кончики зубцов
  for(const [x,y] of hole)g.lineTo(x-CHANNEL.width/2,y);for(let i=hole.length-1;i>=0;i--)g.lineTo(hole[i][0]+CHANNEL.width/2,hole[i][1]);g.closePath();g.clip('evenodd')}
 // толщина льда вдоль рваного края
 g.fillStyle='#6fb4c9';g.beginPath();for(let i=0;i<=n;i++)g.lineTo(i*W/n,s.y+s.h+E[i]-2);for(let i=n;i>=0;i--)g.lineTo(i*W/n,s.y+s.h+E[i]+11);g.fill();
 g.save();shape();
 g.fillStyle='#cfe7f1';g.fill('evenodd');g.clip('evenodd');
 g.strokeStyle='rgba(90,140,165,.35)';g.lineWidth=2;for(let i=0;i<5;i++){const x=(i*131+40)%W,y=s.y+(i*83+30)%s.h;g.beginPath();g.moveTo(x,y);g.lineTo(x+30,y+14);g.lineTo(x+42,y+40);g.stroke()}
 g.restore();
 // снежные кольца вокруг лунок: не вылезают за край поля
 g.save();g.beginPath();for(let i=0;i<=n;i++)g.lineTo(i*W/n,s.y-s.top[i]);for(let i=n;i>=0;i--)g.lineTo(i*W/n,s.y+s.h+E[i]);g.closePath();g.clip();
 for(const h of s.holes)holeRing(h.x,s.y+h.y,h.rx,h.ry);g.restore();
 g.strokeStyle='#f4fbff';g.lineWidth=6;g.beginPath();for(let i=0;i<=n;i++)g.lineTo(i*W/n,s.y-s.top[i]);g.stroke();g.lineWidth=4;g.beginPath();for(let i=0;i<=n;i++)g.lineTo(i*W/n,s.y+s.h+E[i]);g.stroke();
 g.restore();
 // кромки прохода
 if(cut)for(const k of[-1,1])for(const [col,w,off] of[['#6fb4c9',9,0],['#f4fbff',5,k*3]]){g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.beginPath();for(const [x,y] of cut)g.lineTo(x+k*CHANNEL.width/2+off,y);g.stroke()}
 for(const q of s.loose){g.globalAlpha=Math.min(1,(190-q.dy)/50);drawFloeShape({...q,y:s.y+s.h+22+q.dy});g.globalAlpha=1}
 for(const q of s.pile)drawFloeShape({...q,y:s.y+q.dy});
  }
  drawMounds(){
const o=this;
if(buried())for(const i of o.items||[])if(!i.got)mound(i.x,o.y+i.y)
  }
  drawLabels(){
const o=this;
for(const h of o.holes)if(!h.got)foodLabel(FOOD[h.f],h.x,o.y+h.y+36)
for(const q of o.light||[])if(!q.got)foodLabel('Snail · light',q.x,o.y+q.y+36,FOOD[1])
// подсказка у входа: два пути
if(o.ch){const y=o.y+o.h-34;foodLabel('Swim · light food',Math.max(80,Math.min(W-80,chanX(o,o.y+o.h))),y+62);if(!buried())foodLabel('Walk · rich food',o.items[1].x,o.y+o.items[1].y+56)}
  }
}
