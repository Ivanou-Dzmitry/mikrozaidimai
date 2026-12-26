// Snowfield: сплошной лёд и снег сразу за ледоходом. Несколько лунок с кормом и зеркальные ледяные дорожки.
/** дорожки: from — сколько пути от начала поля, len — длина, x — середина; лунки: at — сколько пути от начала, x */
const SNOWMAP={half:42,
 // как на наброске: дорожка с одной стороны, лунка напротив, следующий ряд зеркально.
 // между дорожками по 200 пикселей снега: сами не докатимся, нужно перейти
 paths:[0,1,2,3].map(i=>({from:170+i*420,len:220,x:i%2?400:140})),
 holes:[0,1,2,3].map(i=>({at:280+i*420,x:i%2?140:400}))};
/** середина дорожки p на расстоянии s от её начала */
const pathX=(p,s)=>p.x+14*Math.sin(s/55);
class Snowfield extends Entity {
  init(){
    this.h=SNOW.to-SNOW.from;this.x=W/2;this.y=-this.h;
    // корм только в трёх лунках из четырёх
    const empty=new Set();while(empty.size<1)empty.add(rnd(0,SNOWMAP.holes.length)|0);
    this.holes=SNOWMAP.holes.map((q,i)=>({x:q.x,y:this.h-q.at,rx:rnd(52,64),ry:rnd(42,50),f:rnd(0,3)|0,got:empty.has(i)?1:0}));
    const E=()=>Array.from({length:25},(_,i)=>i%2?rnd(-8,6):rnd(8,26));this.top=E();this.bottom=E();
  }
  get dropBelow(){return OY+80}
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
    for(const q of o.holes){g.moveTo(q.x+q.rx,y0+q.y);g.ellipse(q.x,y0+q.y,q.rx,q.ry,0,0,Math.PI*2)}
    g.fillStyle='#e3eff6';g.fill('evenodd');g.clip('evenodd');
    // сугробы и мягкие тени снега, лежат на месте реки
    for(let i=0;i<70;i++){const y=y0+hash(i*11+2)*o.h,x=x0+hash(i*5)*(x1-x0);if(!seen(y,60))continue;
      oval(x+5,y+6,30+hash(i)*46,10+hash(i*3)*14,'rgba(150,190,212,.22)');oval(x,y,30+hash(i)*46,10+hash(i*3)*14,'rgba(255,255,255,.75)')}
    for(const p of SNOWMAP.paths)o.drawPath(p);
    g.restore();
    g.strokeStyle='#f8fcff';g.lineWidth=7;for(const q of o.holes){g.beginPath();g.ellipse(q.x,y0+q.y,q.rx,q.ry,0,0,Math.PI*2);g.stroke()}
    g.lineWidth=4;for(const[E,y,d]of[[o.top,y0,-1],[o.bottom,y1,1]]){g.beginPath();for(let i=0;i<=n;i++)g.lineTo(at(i),y+d*E[i]);g.stroke()}
  }
  /** зеркальный лёд: прозрачная голубая полоса, косые отсветы, бегущий блик и искры */
  drawPath(p){
    const base=this.y+this.h-p.from,R=SNOWMAP.half;
    if(base<-OY-60||base-p.len>H+OY+60)return;
    const line=(off,color,w)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();for(let s=0;s<=p.len;s+=10)g.lineTo(pathX(p,s)+off,base-s);g.stroke()};
    g.lineCap=g.lineJoin='round';
    line(0,'#f8fcff',R*2+12);line(0,'#a9d6ea',R*2);line(0,'#8cc4e0',R*1.3);
    line(-R*.55,'rgba(255,255,255,.55)',7);line(R*.5,'rgba(255,255,255,.3)',3);
    for(let s=20;s<p.len;s+=52){const x=pathX(p,s),y=base-s;g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=4;g.beginPath();g.moveTo(x-22,y+14);g.lineTo(x+4,y-12);g.moveTo(x+8,y+14);g.lineTo(x+20,y+2);g.stroke()}
    const k=(S.t*.45+p.from*.001)%1,s=k*p.len;g.globalAlpha=Math.sin(k*Math.PI)*.8;oval(pathX(p,s),base-s,R*.8,15,'rgba(255,255,255,.8)');g.globalAlpha=1;
    for(let i=0;i<7;i++){const ph=(S.t*.8+hash(i*7+p.from))%1,a=Math.sin(ph*Math.PI);if(a<.35)continue;
      const s=hash(i*13+p.from)*p.len,x=pathX(p,s)+(hash(i*29)-.5)*R*1.5,y=base-s,r=9*a;
      g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=2;g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke()}
    g.lineCap='butt';g.lineJoin='miter';
  }
  drawLabels(){
    for(const q of this.holes)if(!q.got)foodLabel(FOOD[q.f],q.x,this.y+q.y+36);
    for(const p of SNOWMAP.paths){const y=this.y+this.h-p.from+34;if(y>0&&y<H)label('Ice slide',pathX(p,0),y)}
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
