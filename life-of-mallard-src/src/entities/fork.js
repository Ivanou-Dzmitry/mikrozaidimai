// Камни у берега и развилка реки.
/** Камни в воде у берега: урона нет, надо обогнуть, поднырнуть или перелететь. Цвета приглушённые: это не еда. */
class Rock extends Stump {
  init(){this.r=rnd(18,28);this.a=rnd(0,6);this.side=Math.random()<.5?0:1}
  place(w){this.x=this.side?W-edgeR(w)-this.r-8:edgeL(w)+this.r+8}
  drawFloating(){
    const{x,y,r,a}=this,d=this.side?1:-1;
    for(const[dx,dy_,k]of[[0,0,1],[d*.95,.45,.62],[-d*.7,.6,.45]]){const cx=x+dx*r,cy=y+dy_*r,q=r*k;
      waterStone(cx,cy,q,k===1)}
  }
}
/** h: длина развилки, half: полуширина острова; рукав с водой быстрее (speed), по льду дольше (walk), зато там корм сытнее */
const FORK={h:760,speed:.85,walk:.65,half:62,bank:18};
/** развилка, в полосе высот которой находится y */
const forkAt=y=>S.list.find(s=>s.k==='fork'&&y>s.y&&y<s.y+s.h);
/** контур острова: доля длины, полуширина слева и справа (в долях от самой широкой). Круглые концы и перехват сбоку */
const SPIT=[[0,0,0],[.02,.36,.46],[.05,.58,.68],[.11,.72,.89],[.24,.97,1],[.38,.89,.91],[.5,.96,.72],[.57,1,.52],[.65,1,.55],[.72,.84,.87],[.83,.62,.97],[.9,.57,.99],[.96,.49,.9],[.98,.33,.66],[1,0,0]];
/** плавная (Катмулл — Ром по неравным шагам) величина из столбца c таблицы SPIT */
function spitAt(u,c){let i=0;while(i<SPIT.length-2&&u>SPIT[i+1][0])i++;
  const p=SPIT[i],q=SPIT[i+1],h=q[0]-p[0],k=(u-p[0])/h,
    slope=j=>{const a=SPIT[Math.max(0,j-1)],b=SPIT[Math.min(SPIT.length-1,j+1)];return(b[c]-a[c])/(b[0]-a[0])},
    m0=i?slope(i)*h:(q[c]-p[c])*2,m1=i<SPIT.length-2?slope(i+1)*h:(q[c]-p[c])*2,k2=k*k,k3=k2*k;
  return Math.max(0,(2*k3-3*k2+1)*p[c]+(k3-2*k2+k)*m0+(3*k2-2*k3)*q[c]+(k3-k2)*m1)}
/** полуширина острова на высоте y со стороны side (-1 слева, 1 справа); без side — большая из двух */
function spitHalf(s,y,side){const u=(y-s.y-30)/(s.h-60);if(!(u>0&&u<1))return 0;
  if(!side)return Math.max(spitHalf(s,y,-1),spitHalf(s,y,1));
  return FORK.half*1.06*spitAt(u,(side>0)!==!!s.flip?2:1)}
/** x с той стороны острова, где плывёт мама: на остров утята не заезжают */
function offSpit(x,y){const s=forkAt(y);if(!s)return x;const side=Math.sign((forkAt(dy())?S.x:x)-s.mid)||1,min=spitHalf(s,y,side)+12;
  return (x-s.mid)*side<min?s.mid+side*min:x}
/** Река раздваивается вокруг острова и снова сходится: с одной стороны быстрый поток, с другой лёд с лунками. */
class Fork extends Entity {
  init(){this.flip=Math.random()<.5;this.h=FORK.h;this.y=-this.h-120;this.ice=Math.random()<.5?0:1;this.items=[];this.mid=this.x=W/2;
    // лунок от одной до трёх; если их больше одной, одна пустая
    const n=1+(Math.random()*3|0);let fill=Math.max(1,n-1);this.holes=Array.from({length:n},(_,i)=>({x:0,y:this.h*(.12+.76*(i+.5)/n+rnd(-.04,.04)),rx:rnd(42,50),ry:rnd(40,50),got:fill-->0?0:1,f:pick([0,1,3])}));this.holes.forEach(shapeHole);
    this.light=[.2,.52].map(k=>({x:0,y:this.h*k+rnd(-20,20),got:0,en:12}))} // пара улиток в быстром рукаве: лёгкий перекус
  get dropBelow(){return 100}
  /** середина рукава в самом широком месте острова: k = 0 левый, 1 правый */
  arm(k){const x=(FORK.half+W/2-FORK.bank)/2;return this.mid+(k?x:-x)}
  place(w){this.x=this.mid;for(const h of this.holes)h.x=this.arm(this.ice)+(h.dx||0);for(const q of this.light)q.x=this.arm(1-this.ice)+rnd(-30,30)}
  /** лежит ли точка на льду этой развилки */
  icy(x,y){return y>this.y&&y<this.y+this.h&&(this.ice?x>this.mid:x<this.mid)&&!this.holes.some(h=>inHole(this,h,x,y))}
  /** сквозь остров не проплыть: утка остаётся в своём рукаве */
  hitDuck(dt,y){
    if(S.fly)return;
    this.roundRocks(dt,y);
    if(!spitHalf(this,y))return;
    const d=S.x-this.mid,side=Math.sign((S.trail[8]??S.x)-this.mid)||Math.sign(d)||1,min=spitHalf(this,y,side)+16;
    if(d*side<min){const to=this.mid+side*min;
      S.x+=Math.sign(to-S.x)*Math.min(Math.abs(to-S.x),260*dt);S.tx=side>0?Math.max(S.tx,to):Math.min(S.tx,to)}
  }
  drawIce(){
    const s=this,{y,h,mid}=s,ice=s.ice,from=ice?mid:0,to=ice?W:mid;
    // лёд в своём рукаве, с лунками
    const shape=()=>{g.beginPath();g.moveTo(mid,y+40);for(let i=1;i<=8;i++){const x=mid+(ice?1:-1)*(W/2)*i/8;g.lineTo(x,y+40+hash(i*7+3)*18)}
      for(let i=8;i>0;i--){const x=mid+(ice?1:-1)*(W/2)*i/8;g.lineTo(x,y+h-40-hash(i*5+1)*18)}g.lineTo(mid,y+h-40);g.closePath();
      for(const o of s.holes){g.moveTo(o.x+o.rx,y+o.y);g.ellipse(o.x,y+o.y,o.rx,o.ry,0,0,Math.PI*2)}};
    g.save();shape();g.fillStyle='#cfe7f1';g.fill('evenodd');g.clip('evenodd');
    for(let i=0;i<12;i++)oval(from+hash(i*9)*(to-from),y+hash(i*13+2)*h,34,10,'rgba(255,255,255,.55)');g.restore();
    g.save();g.beginPath();g.rect(from,y+40,to-from,h-80);g.clip();for(const o of s.holes)holeRing(o.x,y+o.y,o.rx,o.ry);g.restore();
    // быстрый поток в другом рукаве: частые струи несутся навстречу и огибают остров
    const d=ice?-1:1;g.lineCap='round';
    // рыбки в быстром рукаве: стоят носом против течения, чуть играют и обходят камни
    const rocks=this.stones();
    for(let i=0;i<7;i++){const yy=y+70+(i+hash(i*5+1)*.7)/7*(h-150)+Math.sin(S.t*.9+i*2)*12,half=spitHalf(s,yy,d),size=FISH[i%FISH.length];
      let x=mid+d*(half+30+hash(i*11+2)*Math.max(0,W/2-FORK.bank-60-half))+Math.sin(S.t*(.7+hash(i))+i*2)*9;
      for(const q of rocks){const need=(q.x+q.pass*(q.r+14*size)-x)*q.pass;if(need>0)x+=q.pass*need*Math.exp(-(((yy-q.y)/(q.r*1.6))**4))}
      minnow(x,yy,-Math.PI/2+Math.sin(S.t*2.2+i*3)*.18,size,Math.sin(S.t*(11/size)+i*2)*4)}
    // струи: мягкие, прозрачные, разной длины, тают на концах и огибают камни
    for(let i=0;i<30;i++){const len=24+hash(i*3)*hash(i*13+1)*150,py=y+((hash(i*7)*h+S.t*(190+i%5*28))%(h-len)),lane=hash(i*11+4),
      base=yy=>mid+d*(spitHalf(s,yy,d)+12+lane*(W/2-FORK.bank-24-spitHalf(s,yy,d))),
      at=yy=>{let x=base(yy);
        for(const q of rocks){const side=Math.sign(base(q.y)-q.x)||1,near=Math.max(0,q.r+9-(x-q.x)*side);x+=side*near*Math.exp(-(((yy-q.y)/(q.r*1.3))**2))} // струя целиком обходит камень с одной стороны
        return x+Math.sin(yy*.045-S.t*3+i)*3},
      a=(.14+hash(i*17)*.18)*Math.max(0,Math.min(1,(py-y)/80,(y+h-py-len)/80));
      const gr=g.createLinearGradient(0,py,0,py+len);gr.addColorStop(0,'rgba(225,248,255,0)');gr.addColorStop(.6,'rgba(225,248,255,'+a+')');gr.addColorStop(1,'rgba(225,248,255,0)');
      g.strokeStyle=gr;g.lineWidth=1.4+hash(i*19)*2;g.beginPath();for(let k=0;k<=8;k++){const yy=py+len*k/8;g.lineTo(at(yy),yy)}g.stroke()}
    g.lineCap='butt';
    rocks.forEach((q,n)=>boulder(q,n,0,1))}
  /** сквозь камень не проплыть: отводим утку в ту сторону, где проход шире */
  roundRocks(dt,y){
    if(Math.sign(S.x-this.mid)!==(this.ice?-1:1))return;
    for(const q of this.stones()){const k=(y-q.y)/(q.r*.75+34);if(Math.abs(k)>=1)continue;
      const to=q.x+q.pass*(q.r+18)*Math.sqrt(1-k*k);
      if((to-S.x)*q.pass>0){S.x+=q.pass*Math.min(Math.abs(to-S.x),260*dt);S.tx=q.pass>0?Math.max(S.tx,to):Math.min(S.tx,to)}}
  }
  /** камни в быстром рукаве: пара, один ближе к острову, другой к берегу */
  stones(){const d=this.ice?-1:1;
    return ARMSTONES.map(q=>{const yy=this.y+this.h*q.k,half=spitHalf(this,yy,d);return{x:this.mid+d*(half+q.r+8+q.lane*Math.max(0,W/2-FORK.bank-half-2*q.r-16)),y:yy,r:q.r,pass:q.lane<.5?d:-d}})} // pass: с какой стороны обплывать
  /** остров между рукавами: берег как у реки, снег и сухая трава */
  drawIsland(){
    const{y,h,mid}=this,L=h-60,
      // pad: насколько слой шире (или уже, если меньше нуля) самого острова, поровну по всему контуру
      shape=(pad,dy_,col)=>{const P=[],N=64,top=y+30-pad,len=L+pad*2;
        for(const side of[1,-1])for(let i=0;i<=N;i++){const u=.5-.5*Math.cos(Math.PI*(side>0?i:N-i)/N), // у концов точки чаще: там круто
            half=spitHalf(this,y+30+u*L,side),wob=Math.sin(u*31+side*2)*3*Math.min(1,half/30);
          P.push([mid+side*Math.max(0,half+wob+pad*Math.min(1,half/18)),top+u*len+dy_])}
        g.fillStyle=col;g.beginPath();for(const p of P)g.lineTo(...p);g.closePath();g.fill()};
    shape(11,12,'rgba(4,28,45,.28)');shape(9,0,'rgba(225,248,255,.4)');shape(5,6,'#5c4a2e');shape(3,0,'#d9bd84');shape(-7,-2,'#e9f4f9');shape(-25,-3,'#b59a58');
    for(let t=120;t<h-100;t+=130){const w_=Math.min(spitHalf(this,y+t,-1),spitHalf(this,y+t,1))*.5;tuft(mid+(hash(t)-.5)*2*w_,y+t,12);if(hash(t+1)<.6)reed(mid+(hash(t+2)-.5)*2*w_,y+t+22,t)}
  }
  drawLabels(){
    Sheet.prototype.drawLabels.call(this);
    const y=this.y+this.h+10;label('Fast stream',this.arm(1-this.ice),y);label('Ice · food in holes',this.arm(this.ice),y)
  }
}
/** камень в струе, рядом два мелких; (ux) с какой стороны мелкий. Пены нет: обтекание показывают струи */
function boulder({x,y:cy,r},n,ux,uy){
  waterStone(x,cy,r);
  for(const[sx,sy,k]of[[.8,.42,.42],[-.45,.56,.3]]){const px=x+sx*r*(ux||1),py=cy+sy*r,q=r*k;waterStone(px,py,q,false)}
}
/** размеры рыбок: от мальков до крупных */
const FISH=[1.25,.6,.95,.5,1.1,.75,.55];
/** камни в рукаве развилки: k доля длины, lane 0 у острова, 1 у берега */
const ARMSTONES=[{k:.36,lane:.12,r:29},{k:.68,lane:.85,r:33}];
/** приток, в струю которого попала высота y */
const inflowAt=y=>S.list.find(s=>s.k==='inflow'&&Math.abs(y-s.y)<INFLOW.half);
const INFLOW={half:75,near:230,far:130,cost:12,weak:.35,strong:60};
/** светлые полосы в боковом потоке: в них не сносит. half полуширина, life сколько секунд живёт, n сколько сразу */
const SMOOTH={half:34,life:8,n:2};
/** камни в потоке: k доля пути от устья, dy сдвиг поперёк струи, r радиус */
const STONES=[{k:.4,dy:-26,r:23},{k:.73,dy:30,r:37}]; // один маленький, другой крупный
/** Боковой приток: узкий быстрый поток сносит утку и прибивает к противоположному берегу. */
class Inflow extends Entity {
  init(){this.y=-130;this.side=Math.random()<.5?0:1;this.in=false;this.seed=Math.random()*1000|0;this.al=1}
  /** полосы сейчас: каждая проявляется в новом месте и тает */
  calms(){if(!LANES_ON)return[];return Array.from({length:SMOOTH.n},(_,i)=>{const t=S.t/SMOOTH.life+i/SMOOTH.n,n=Math.floor(t),
    k=(i+.15+hash(this.seed+n*7+i*13)*.7)/SMOOTH.n*.8+.1;return{x:this.across(k),al:Math.sin((t-n)*Math.PI)**2}})}
  calm(x){return this.calms().some(c=>c.al>.35&&Math.abs(x-c.x)<SMOOTH.half)}
  get dropBelow(){return 160}
  place(w){this.x=this.side?W-edgeR(w):edgeL(w)}
  /** x на расстоянии k (0..1) от устья к другому берегу */
  across(k){const w=S.d-this.y,a=this.side?W-edgeR(w):edgeL(w),b=this.side?edgeL(w):W-edgeR(w);return a+(b-a)*k}
  behave(dt){
    // проплыла: поток плавно тает и не мешает смотреть вперёд; вернётся утка назад, проступит снова
    const passed=this.y>dy()+INFLOW.half+30;this.al=Math.max(0,Math.min(1,this.al+(passed?-dt:dt)/.8));
    const d=this.side?-1:1; // льдинки и ждущих тоже сносит
    for(const q of S.list)if((q.k==='floe'||q.k==='kid'&&!q.ashore)&&Math.abs(q.y-this.y)<INFLOW.half)q.x=water_(q.x+d*90*dt,q.y,q.r||22);
  }
  hitDuck(dt,y){
    const inside=!S.fly&&inflowAt(y)===this;
    if(inside&&S.isle){this.in=true;return} // на камне поток не достаёт
    if(inside&&!this.in){sfx('surface');say('Side stream! Stay strong or fly over')}
    this.in=inside;if(!inside||S.walk||S.dive>0||this.calm(S.x))return;
    const d=this.side?-1:1,end=this.across(1)-d*4,k=Math.min(1,Math.abs(S.x-this.across(0))/Math.abs(end-this.across(0))),
      v=(INFLOW.near+(INFLOW.far-INFLOW.near)*k)*Math.min(1,(INFLOW.half-Math.abs(y-this.y))/30);
    const step=Math.min(v*dt,Math.max(0,(end-S.x)*d));S.x+=d*step;S.tx+=d*step;
  }
  stones(){return STONES.map(s=>({x:this.across(s.k),y:this.y+s.dy,r:s.r}))}
  /** на камень можно залезть (отдых и чистка перьев), а можно обплыть: в середину залезаем, краем задели — соскальзываем мимо */
  interact(dt,y){
    if(S.fly||S.dive>0)return;
    let on=-1;
    this.stones().forEach((s,n)=>{const dx=S.x-s.x,dy=y-s.y,d=Math.hypot(dx,dy/.75);
      if(d<s.r&&(this.on===n||Math.abs(dx)<=s.r*.55||Math.abs(dy)<=s.r*.3)){on=n;return} // уже сидим, идём в середину или поток прижал сбоку
      const k=dy/(s.r*.75+24);if(Math.abs(k)>=1||this.on===n)return;
      const side=Math.sign(dx)||1,need=(s.r+14)*Math.sqrt(1-k*k);
      if(Math.abs(dx)>s.r*.55&&Math.abs(dy)>s.r*.3&&Math.abs(dx)<need){const step=Math.min(need-Math.abs(dx),230*dt);S.x+=side*step;S.tx+=side*step}});
    this.on=on;if(on>=0)S.isle=1}
  /** устье в берегу и струя поперёк реки; рисуется поверх берега */
  drawRocks(){
    const{y}=this,d=this.side?-1:1,edge=this.side?W:0,m=this.across(0),H_=INFLOW.half;
    if(this.al<=0)return;
    g.save();g.globalAlpha*=this.al;
    const mouth=g.createLinearGradient(edge,0,m+d*80,0);const tone=waterTone(y);mouth.addColorStop(0,'rgb('+tone+')');mouth.addColorStop(.6,'rgb('+tone+')');mouth.addColorStop(1,'rgba('+tone+',0)');
    g.fillStyle=mouth;g.beginPath();g.moveTo(edge,y-38);g.quadraticCurveTo(m-d*10,y-44,m+d*80,y-H_);g.lineTo(m+d*80,y+H_);g.quadraticCurveTo(m-d*10,y+44,edge,y+38);g.fill();
    g.strokeStyle='#eefaff';g.lineWidth=7;g.lineCap='round';for(const s of[-1,1]){g.beginPath();g.moveTo(edge,y+s*40);g.quadraticCurveTo(m-d*12,y+s*46,m+d*4,y+s*(H_-6));g.stroke()}
    const len=Math.abs(this.across(1)-edge),rocks=this.stones();
    // струи: длинные плавные волны, огибают камни и тают на концах
    const bend=(x,yy)=>{for(const s of rocks){const q=(yy-s.y)||1,near=Math.max(0,s.r+10-Math.abs(q));yy+=Math.sign(q)*near*Math.exp(-(((x-s.x)/(s.r*1.3))**2))}return yy};
    // рыбки стоят носом против течения, чуть играют и обходят камни
    for(let i=0;i<5;i++){const k=.12+(i+hash(i*11+2)*.6)/5*.78,x=edge+d*len*k+Math.sin(S.t*(.7+hash(i))+i*2)*14,size=FISH[(i+2)%FISH.length],
      yy=bend(x,y+(hash(i*5+1)-.5)*(50+70*k)+Math.sin(S.t*1.3+i)*5);
      minnow(x,yy,(d>0?Math.PI:0)+Math.sin(S.t*2.2+i*3)*.16,size,Math.sin(S.t*(11/size)+i*2)*4)}
    for(let i=0;i<15;i++){const lane=i/14-.5,head=(S.t*(.34+hash(i)*.16)+hash(i*7))%1.35,l=.28+hash(i*3)*.2,from=Math.max(0,head-l),to=Math.min(1,head);if(to-from<.03)continue;
      const at=k=>{const x=edge+d*len*k;return[x,bend(x,y+lane*(58+76*k)+Math.sin(k*7-S.t*2+i*.9)*4)]};
      const gr=g.createLinearGradient(edge+d*len*(head-l),0,edge+d*len*head,0);gr.addColorStop(0,'rgba(228,248,255,0)');gr.addColorStop(.7,'rgba(228,248,255,.5)');gr.addColorStop(1,'rgba(228,248,255,0)');
      g.strokeStyle=gr;g.lineWidth=1.6+i%3*.8;g.beginPath();g.moveTo(...at(from));for(let j=1;j<=14;j++)g.lineTo(...at(from+(to-from)*j/14));g.stroke()}
    // тихие полосы поперёк потока
    for(const c of this.calms()){if(c.al<.02)continue;g.save();g.translate(c.x,y);g.scale(SMOOTH.half*1.25/H_,1);
      const q=g.createRadialGradient(0,0,0,0,0,H_);q.addColorStop(0,'rgba(220,252,255,'+(.3*c.al)+')');q.addColorStop(.65,'rgba(215,250,255,'+(.18*c.al)+')');q.addColorStop(1,'rgba(215,250,255,0)');
      oval(0,0,H_,H_,q);g.restore()}
    // камни: пена у основания и шлейф ниже по течению
    rocks.forEach((s,n)=>boulder(s,n,d,0))
    g.lineCap='butt';
    label('Side stream',Math.max(66,Math.min(W-66,m+d*50)),y+H_+8)
    g.restore()
  }
}
for(const m of['interact','foodBelow','attract','harvest','drawRiverbed'])Fork.prototype[m]=Sheet.prototype[m];
