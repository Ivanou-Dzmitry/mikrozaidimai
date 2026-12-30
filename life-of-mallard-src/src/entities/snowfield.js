// Snowfield: сплошной лёд и снег сразу за ледоходом. Несколько лунок с кормом и зеркальные ледяные дорожки.
/** дорожки: from — сколько пути от начала поля, len — длина, x — середина; лунки: at — сколько пути от начала, x */
const SNOWMAP={half:38,track:430, // track: где следы для вопроса
 // как на наброске: дорожка с одной стороны, лунка напротив, следующий ряд зеркально.
 // между дорожками по 200 пикселей снега: сами не докатимся, нужно перейти
 paths:[0,1].map(i=>({from:150+i*420,len:270,x:i%2?400:140})),
 holes:[0,1].map(i=>({at:280+i*420,x:i%2?140:400}))};
/** дорожка слегка наклонена, как на картинке; справа она отражена */
const lean=p=>p.x<W/2?1:-1;
/** середина дорожки p на расстоянии s от её начала */
const pathX=(p,s)=>p.x+lean(p)*(s-p.len/2)*.17;
// картинка дорожки (кадр 128x256, стоит прямо): размер на экране и где в ней середина льда; наклон задаётся поворотом
const SLIDE={w:174,h:348,cx:85,cy:152,a:Math.atan(.17)};
/** кольцо снега вокруг лунки: картинка игрока 256x256, окно с серединой (130, 128) и радиусом 67 точек совпадает с лункой rx × ry */
function holeRing(x,y,rx,ry){if(!iceHole.width)return;const kx=rx/67,ky=ry/67;g.drawImage(iceHole,x-130*kx,y-128*ky,256*kx,256*ky)}
class Snowfield extends Entity {
  init(){
    this.h=SNOW.to-SNOW.from;this.x=W/2;this.y=-this.h;
    // корм только в одной лунке из двух
    const empty=new Set();while(empty.size<1)empty.add(rnd(0,SNOWMAP.holes.length)|0);
    this.holes=SNOWMAP.holes.map((q,i)=>{const r=rnd(46,52);return{x:q.x,y:this.h-q.at,rx:r,ry:r,f:rnd(0,FOOD.length)|0,got:empty.has(i)?1:0}});
    // зубцы всегда выступают за границу поля: ими закрыт ровный обрез берегов
    const E=()=>Array.from({length:25},(_,i)=>i%2?rnd(9,13):rnd(17,29));this.top=E();this.bottom=E();
    this.seed=rnd(1,900)|0; // на снегу между дорожками чьи-то следы
  }
  get dropBelow(){return OY+80}
  get askX(){return W/2}
  get askY(){return this.y+this.h-SNOWMAP.track}
  /** дорожка под точкой (x, y): {x: куда тянуть}, иначе null */
  path(x,y){const s0=this.y+this.h-y;for(const p of SNOWMAP.paths){const s=s0-p.from;
    if(s>=0&&s<=p.len&&Math.abs(x-pathX(p,s))<SNOWMAP.half)return{x:pathX(p,Math.min(p.len,s+45))}}return null}
  covers(x,y){const ly=y-this.y;return ly>0&&ly<this.h&&!this.holes.some(q=>inHole(this,q,x,y))}
  foodBelow(y){for(const q of this.holes)if(!q.got&&inHole(this,q,S.x,y))return q.f+1;return 0}
  harvest(y){for(const q of this.holes)if(!q.got&&inHole(this,q,S.x,y)){q.got=1;return q.f+1}return 0}
  attract(see){for(const q of this.holes)if(!q.got)see(q.x,this.y+q.y)}
  drawRiverbed(){for(const q of this.holes)if(!q.got)foodAt(q.x,this.y+q.y,q.f,left(inHole(this,q,S.x,dy())))}
  drawIce(){
    const o=this,x0=-OX-4,x1=W+OX+4,n=24,at=i=>x0+i*(x1-x0)/n,y0=o.y,y1=o.y+o.h,seen=(y,m)=>y>-OY-m&&y<H+OY+m;
    // толщина льда вдоль нижнего (ближнего) края
    g.fillStyle='#6fb4c9';g.beginPath();for(let i=0;i<=n;i++)g.lineTo(at(i),y1+o.bottom[i]-2);for(let i=n;i>=0;i--)g.lineTo(at(i),y1+o.bottom[i]+11);g.fill();
    g.save();g.beginPath();for(let i=0;i<=n;i++)g.lineTo(at(i),y0-o.top[i]);for(let i=n;i>=0;i--)g.lineTo(at(i),y1+o.bottom[i]);g.closePath();
    for(const q of o.holes){g.moveTo(q.x+q.rx,y0+q.y);g.ellipse(q.x,y0+q.y,q.rx+2,q.ry+2,0,0,Math.PI*2)}
    g.fillStyle='#e3eff6';g.fill('evenodd');g.clip('evenodd');
    // сугробы и мягкие тени снега, лежат на месте реки
    // не на лунках и не на дорожках
    lumps((x,y,r)=>y>y0+10&&y<y1-10&&!o.holes.some(q=>Math.hypot(x-q.x,(y-y0-q.y)*1.2)<q.rx*2.1+r*.6)&&!(Math.abs(x-W/2)<50+r&&Math.abs(y-o.askY)<80+r)&&
      !SNOWMAP.paths.some(p=>{const s=y0+o.h-p.from-y;return s>-70-r&&s<p.len+70+r&&Math.abs(x-pathX(p,Math.max(0,Math.min(p.len,s))))<46+r}),0,W,y0,y1);
    for(const p of SNOWMAP.paths)o.drawPath(p);
    g.restore();
    // кольцо снега вокруг лунки: картинка, внутреннее окно которой радиусом 206 точек совпадает с лункой
    for(const q of o.holes)if(seen(y0+q.y,q.rx*2.3))holeRing(q.x,y0+q.y,q.rx,q.ry);
    g.lineWidth=4;for(const[E,y,d]of[[o.top,y0,-1],[o.bottom,y1,1]]){g.beginPath();for(let i=0;i<=n;i++)g.lineTo(at(i),y+d*E[i]);g.stroke()}
  }
  /** стык с рекой: зубчатый край льда и снега поверх берегов */
  drawCap(){
    const x0=-OX-4,x1=W+OX+4,n=24,at=i=>x0+i*(x1-x0)/n;g.lineJoin='round';
    for(const[E,y,d]of[[this.top,this.y,-1],[this.bottom,this.y+this.h,1]]){
      if(y<-OY-60||y>H+OY+60)continue;
      const edge=dy=>{for(let i=0;i<=n;i++)g.lineTo(at(i),y+d*E[i]+dy)},band=(col,dy,back)=>{g.fillStyle=col;g.beginPath();edge(dy);g.lineTo(x1,back);g.lineTo(x0,back);g.fill()};
      if(d>0)band('#6fb4c9',9,y-12);
      band('#e3eff6',0,y-d*12);
      g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();edge(0);g.stroke()}
  }
  drawAsk(){if(!this.askDone)askButton(this)}
  /** ледяная дорожка: картинка со снежными краями и следами, сверху бегущий блик и искры */
  drawPath(p){
    const base=this.y+this.h-p.from,L=p.len,R=SNOWMAP.half,mid=base-L/2;
    if(mid-SLIDE.h/2>H+OY+10||mid+SLIDE.h/2<-OY-10)return;
    if(iceSlide.width){g.save();g.translate(p.x,mid);g.scale(lean(p),1);g.rotate(SLIDE.a);g.drawImage(iceSlide,-SLIDE.cx,-SLIDE.cy,SLIDE.w,SLIDE.h);g.restore()}
    // блик: мягкая косая полоска без краёв, в наклон штрихов на льду
    const k=(S.t*.45+p.from*.001)%1;g.save();g.globalAlpha=Math.sin(k*Math.PI);g.translate(pathX(p,k*L),base-k*L);g.rotate(-.42*lean(p));g.scale(1,.3);
    const q=g.createRadialGradient(0,0,0,0,0,R*.75);q.addColorStop(0,'rgba(255,255,255,.6)');q.addColorStop(.45,'rgba(255,255,255,.25)');q.addColorStop(1,'rgba(255,255,255,0)');
    oval(0,0,R*.75,R*.75,q);g.restore();
    g.lineCap='round';
    for(let i=0;i<5;i++){const ph=(S.t*.8+hash(i*7+p.from))%1,a=Math.sin(ph*Math.PI);if(a<.4)continue;
      const s=hash(i*13+p.from)*L,x=pathX(p,s)+(hash(i*29)-.5)*R,y=base-s,r=8*a;
      g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=2;g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke()}
    g.lineCap='butt';
  }
  drawLabels(){
    for(const q of this.holes)if(!q.got)foodLabel(FOOD[q.f],q.x,this.y+q.y+36);
    for(const p of SNOWMAP.paths){const y=this.y+this.h-p.from+60;if(y>0&&y<H)label('Ice slide',pathX(p,0),y)}
    trail(W/2,this.askY,this.seed);
    // полоски скорости за скользящей уткой
    if(S.glide>90){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=4;g.lineCap='round';
      for(const s of[-1,1])for(let i=0;i<2;i++){const k=(S.t*3+i*.5+s*.2)%1,x=S.x+s*(30+i*8),y=dy()+30+k*70;g.globalAlpha=1-k;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+26);g.stroke()}
      g.globalAlpha=1;g.lineCap='butt'}
  }
}
/** дорожка под уткой или null */
const slidePath=(x,y)=>{for(const o of S.list)if(o.k==='snowfield'){const p=o.path(x,y);if(p)return p}return null};
/** поле появляется, когда до него дошли (или прыгнули из отладки) */
function ensureSnow(){const base=Math.floor(S.d/CYCLE)*CYCLE;
  if(S.d+OY+100<base+SNOW.from||S.d-H-OY-60>base+SNOW.to||S.list.some(o=>o.k==='snowfield'))return;
  const o=new Snowfield('snowfield');o.y=S.d-(base+SNOW.to);S.list.unshift(o)}
