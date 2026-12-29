// Льдины: плавают, расталкиваются, урона не наносят.
/** ледоход: speed разброс собственных скоростей льдин, row расстояние между рядами, r размеры крупных льдин.
    Лёд закрывает 60-70% воды, прохода нет: утка сама расталкивает льдины */
const ICEDRIFT={speed:[10,32],row:105,r:[24,92]};
function packFloe(x,y,r){
 const o=make('floe');o.x=x;o.y=y;o.r=r;o.drift=1;o.base=rnd(...ICEDRIFT.speed);o.vy=o.base;o.vx=rnd(-5,5);
 o.spin=rnd(.015,.07)*(Math.random()<.5?-1:1);
 const n=5+Math.floor(rnd(0,5));o.v=[];for(let i=0;i<n;i++)o.v.push([(i+rnd(-.36,.36))/n*Math.PI*2,rnd(.78,1.14)]);
 o.snow=[];for(let i=0;i<(r>30?3:1);i++)o.snow.push([rnd(-.5,.5),rnd(-.5,.5),rnd(.12,.32)]);
 S.list.push(o);return o
}
/** ряд льдин от берега до берега, потом льдины поменьше в просветах и крошка */
function iceRow(y){
 const L=edgeL(S.d-y),R=W-edgeR(S.d-y),big=S.list.filter(q=>q.k==='floe'&&q.solid),[r0,r1]=ICEDRIFT.r;
 // совсем маленькие не ставим: их много, и телефон тормозит
 const add=(x,yy,want)=>{let r=want;for(const q of big)r=Math.min(r,Math.hypot(x-q.x,(yy-q.y)/.78)-q.r-2);
  if(r<r0*1.15)return;const f=packFloe(x,yy,r);f.solid=1;big.push(f);return f};
 for(let x=L-20;x<R+10;){const r=rnd(42,r1),f=add(x+r*.8,y+rnd(-36,36),r);x+=f?f.r*1.8+rnd(2,14):20}
 for(let i=0;i<80;i++)add(rnd(L+8,R-8),y+rnd(-ICEDRIFT.row,ICEDRIFT.row)*.6,rnd(34,52));
 for(let i=0;i<4;i++)packFloe(rnd(L+12,R-12),y+rnd(-60,60),rnd(5,12));
}
/** движение и столкновения ледохода; новые ряды подходят сверху, даже когда утка стоит */
function iceStep(dt){
 const all=S.list.filter(o=>o.k==='floe'&&o.drift),big=all.filter(o=>o.solid);
 const top=big.reduce((m,o)=>Math.min(m,o.y),1e9);
 if(!tutOn()&&top>-40&&floesAt(S.d+130))iceRow(Math.min(top-ICEDRIFT.row,-110));
 for(let i=0;i<big.length;i++)for(let j=i+1;j<big.length;j++){
  const a=big[i],b=big[j],dx=b.x-a.x,dy=(b.y-a.y)/.78,d=Math.hypot(dx,dy)||1,over=(a.r+b.r)*.97-d;if(over<=0)continue;
  const ux=dx/d,uy=dy/d,ma=a.r*a.r,mb=b.r*b.r,sa=mb/(ma+mb),sb=1-sa,push=Math.min(over,80*dt),hit=(a.vx-b.vx)*ux+(a.vy-b.vy)*uy;
  a.x-=ux*push*sa;a.y-=uy*push*sa*.78;b.x+=ux*push*sb;b.y+=uy*push*sb*.78;
  if(hit>0){a.vx-=ux*hit*sa*1.3;a.vy-=uy*hit*sa*1.3;b.vx+=ux*hit*sb*1.3;b.vy+=uy*hit*sb*1.3;
   a.spin=Math.max(-.09,Math.min(.09,a.spin+rnd(-.02,.02)));b.spin=Math.max(-.09,Math.min(.09,b.spin+rnd(-.02,.02)))}
 }
 for(const k of S.list)if(k.k==='kid')for(const a of big){
  const dx=a.x-k.x,dy=(a.y-k.y)/.78,d=Math.hypot(dx,dy)||1,over=a.r+18-d;if(over>0){const p=Math.min(over,70*dt);a.x+=dx/d*p;a.y+=dy/d*p*.78}}
 for(const s of all)if(!s.solid)for(const a of big){
  const dx=s.x-a.x,dy=(s.y-a.y)/.78,d=Math.hypot(dx,dy)||1,over=a.r+s.r-d;if(over>0){s.x+=dx/d*over;s.y+=dy/d*over*.78}}
 for(const s of all)if(!s.solid){const L=edgeL(S.d-s.y)+s.r,R=W-edgeR(S.d-s.y)-s.r;s.x=Math.max(L,Math.min(R,s.x))}
 // островок неподвижен: лёд обходит его и не залезает сверху
 for(const i of S.list)if(i.k==='isle')for(const a of all){
  const dx=a.x-i.x||.5,dy=(a.y-i.y)/.78,d=Math.hypot(dx,dy)||1,over=i.r*1.14+a.r-d;if(over<=0)continue;
  a.x+=dx/d*over;a.y+=dy/d*over*.78;
  // упёрлась сверху: уходит вбок, а не копится перед островком
  if(dy<0)a.vx+=Math.sign(dx)*30*dt}
}
/** Рисует льдину по описанию {x,y,r,a,jag,p}. Используется и для кусков ледяного поля. */
function drawFloeShape(o){
 const n=o.p.length,pts=k=>o.p.map((q,i)=>{const a=o.a+i/n*Math.PI*2;return[o.x+Math.cos(a)*o.r*q*k,o.y+Math.sin(a)*o.r*q*k*.78]});
 const path=(P,dy)=>{g.beginPath();if(o.jag)P.forEach(p=>g.lineTo(p[0],p[1]+dy));else{const m=(i)=>[(P[i][0]+P[(i+1)%n][0])/2,(P[i][1]+P[(i+1)%n][1])/2+dy];g.moveTo(...m(n-1));for(let i=0;i<n;i++)g.quadraticCurveTo(P[i][0],P[i][1]+dy,...m(i))}g.closePath()};
 const P=pts(1);
 g.fillStyle='rgba(4,28,45,.25)';path(P,11);g.fill();
 g.fillStyle='#6fb4c9';for(let d=7;d>0;d-=1.5){path(P,d);g.fill()}
 g.fillStyle='#bfe6f1';path(P,0);g.fill();
 g.fillStyle='#d6f0f8';path(pts(.76),-1);g.fill();
 g.fillStyle='#e9f8fc';path(pts(.5),-2);g.fill();
}
/** Льдина ледохода: плоская, угловатая, в снегу, с голубоватым краем. */
function drawPackFloe(o){
 const P=k=>o.v.map(([t,q])=>[o.x+Math.cos(o.a+t)*o.r*q*k,o.y+Math.sin(o.a+t)*o.r*q*k*.78]);
 const path=(p,dy)=>{g.beginPath();p.forEach(v=>g.lineTo(v[0],v[1]+dy));g.closePath()};
 const top=P(1),th=Math.min(10,2+o.r*.11);
 g.lineJoin='round';
 g.fillStyle='rgba(150,200,215,.16)';path(P(1.12),th*.6);g.fill();
 g.fillStyle='#7f9db4';path(top,th);g.fill();
 g.fillStyle='#b9cfdd';path(top,th*.5);g.fill();
 g.fillStyle='#e7eef4';path(top,0);g.fill();g.strokeStyle='#f8fbfd';g.lineWidth=1.5;g.stroke();
 if(o.r<18)return;
 g.fillStyle='#f4f8fb';path(P(.78),-1.5);g.fill();
 const c=Math.cos(o.a),n=Math.sin(o.a);
 for(const[x,y,r]of o.snow){const px=o.x+(x*c-y*n)*o.r,py=o.y+(x*n+y*c)*o.r*.78;
  g.fillStyle='rgba(150,175,198,.22)';g.beginPath();g.ellipse(px+2,py+2,r*o.r,r*o.r*.5,0,0,7);g.fill();
  g.fillStyle='#fdfeff';g.beginPath();g.ellipse(px,py-1,r*o.r,r*o.r*.5,0,0,7);g.fill()}
}
/** обычные льдины: sink скорость дрейфа вниз, px/с; turn вращение, рад/с; сколько держать на экране по зонам */
const FLOES={sink:[10,18],turn:[.04,.11],count:{city:[3,3],swamp:[4,4],wild:[3,3],village:[3,3]},every:1500,lakeEdge:200,rapid:3}; // rapid: во сколько раз быстрее в водяном рукаве развилки
/** доносит сверху новые льдины, пока на экране их меньше нормы (и когда утка стоит тоже) */
function floeStream(){
 const n=FLOES.count[zoneAt(S.d)];if(!n||tutOn())return;
 const want=n[(S.d/FLOES.every|0)%2],have=S.list.filter(o=>o.k==='floe'&&!o.drift&&o.y>-FLOES.lakeEdge&&o.y<H+40);
 // по одной и не кучей: следующая входит, когда прошлая отплыла от верхнего края
 if(have.length>=want||have.some(o=>o.y<130))return;
 const o=make('floe');o.y=-60;const w=S.d-o.y;o.x=rnd(edgeL(w)+o.r,W-edgeR(w)-o.r);
 const f=S.list.find(q=>q.k==='fork'&&o.y>q.y&&o.y<q.y+q.h); // у развилки льдина входит сразу в водяной рукав
 if(f){o.x=f.arm(1-f.ice)+rnd(-30,30);S.list.push(o)}else add_(o)
}
/** городская «блинчатая» льдина: мутный тонкий лёд в середине и пушистый белый валик по краю */
function drawPancake(o){
 const r=o.r,sq=.72,at=(t,k)=>[o.x+Math.cos(o.a+t)*r*k,o.y+Math.sin(o.a+t)*r*k*sq];
 const ring=(k,dx,dy)=>{g.beginPath();o.rim.forEach(q=>{const p=at(q.t,q.k*k);g.lineTo(p[0]+dx,p[1]+dy)});g.closePath()};
 g.fillStyle='rgba(2,10,20,.3)';ring(1.05,3,8);g.fill();
 g.fillStyle=`rgba(${o.ice},${o.clear})`;ring(.98,0,0);g.fill();
 g.lineJoin='round';g.strokeStyle='rgba(205,222,234,.9)';g.lineWidth=r*.17;ring(.9,0,0);g.stroke(); // сплошной валик под комочками
 for(const q of o.rim){const[x,y]=at(q.t,q.k*.9);oval(x,y+2,r*q.s,r*q.s*sq,'rgba(120,150,175,.75)');oval(x,y,r*q.s,r*q.s*sq*.85,`rgba(232,241,248,${q.al})`)}
 for(const[t,k,s]of o.flecks){const[x,y]=at(t,k);oval(x,y,s,s*sq,'rgba(236,244,250,.55)')}
}
/** Отдельная льдина. */
class Floe extends Entity {
  init(){
const o=this;
{o.r=rnd(26,48);o.jag=Math.random()<.5;o.p=[];for(let i=0;i<7;i++)o.p.push(rnd(.9,1.08));o.r*=1.15;o.a=rnd(0,6);o.dx=rnd(-6,6)}
// вид городской льдины: у каждой свои размер валика, цвет середины и крошка
o.ice=['104,122,134','120,130,124','140,150,158','116,116,102'][Math.random()*4|0];o.clear=rnd(.7,.92);
o.rim=Array.from({length:22},(_,i)=>({t:(i+rnd(-.3,.3))/22*Math.PI*2,k:rnd(.9,1.08),s:rnd(.09,.18),al:rnd(.8,1)}));
o.flecks=Array.from({length:3+(Math.random()*6|0)},()=>[rnd(0,6.28),rnd(.1,.65),rnd(1,3.5)]);
o.sink=rnd(...FLOES.sink);o.turn=rnd(...FLOES.turn)*(Math.random()<.5?-1:1);
  }
  /** льдины ледохода сами плывут навстречу, каждая со своей скоростью, и медленно кружатся */
  behave(dt){
    const o=this;
    if(!o.drift){ // медленно плывёт вниз и кружится; пни и сома обходит боком, перед бревном встаёт
      let v=o.sink??8;o.a+=(o.turn??.06)*dt;
      for(const q of S.list){
        if(q.k==='fork'&&o.y>q.y-260&&o.y<q.y+q.h){ // на лёд не заплывает: уходит в водяной рукав и там несётся быстрее
          const d=q.ice?-1:1,min=spitHalf(q,o.y,d)+o.r*.8,side=(o.x-q.mid)*d;
          if(side<min)o.x+=d*Math.min(min-side,90*dt);
          if(o.y>q.y){v*=FLOES.rapid;o.a+=(o.turn??.06)*2*dt;if(side<0&&o.y>q.y+40)o.gone=1}}
        // перед ледяным полем останавливается у кромки
        if((q.k==='sheet'||q.k==='snowfield')&&o.y<q.y+q.h/2&&o.y+v*dt>q.y-o.r-30)v=Math.max(0,(q.y-o.r-30-o.y)/dt)
        // на бревно не заплывает: упирается сверху и вдоль него уходит в проход у свободного конца
        if(q.k==='log'){const d=q.side?-1:1,top=q.y-38-o.r*.78;
          if(o.y<q.y&&o.y+v*dt>top&&(o.x-q.x1)*d<o.r){v=Math.max(-30,Math.min(0,(top-o.y)/dt));o.x+=d*34*dt}}}
      o.y+=v*dt;if(o.gone)o.y=H+400; // застрявшую на льду убираем за край
      for(const q of S.list)if((q.k==='stump'||q.k==='catfish')&&Math.abs(q.y-o.y)<o.r+50&&Math.abs(q.x-o.x)<o.r+60)o.x+=(o.x<q.x?-14:14)*dt;
      return}
    o.vy+=(o.base-o.vy)*dt*.5;o.vx*=1-dt*.3;o.x+=o.vx*dt;o.y+=o.vy*dt;o.a+=o.spin*dt;
    if(!o.solid)return;
    const L=edgeL(S.d-o.y)+o.r*.6,R=W-edgeR(S.d-o.y)-o.r*.6;
    if(o.x<L)o.x+=Math.min(L-o.x,40*dt);else if(o.x>R)o.x-=Math.min(o.x-R,40*dt);
  }
  get floats(){return !this.solid}
  get dropBelow(){return this.solid?this.r+40:100}
  interact(dt,y){
const o=this;
if(o.solid){if(S.dive<=0)o.bump(dt,y);return}
const near=r=>Math.hypot(o.x-S.x,o.y-y)<r;
if(!S.dive&&near(o.r+22)||S.dive<=0&&near(o.r+22)){const e=o.x-S.x||1;o.x+=Math.sign(e)*70*dt;o.a+=Math.sign(e)*.6*dt}
  }
  /** утка расталкивает ледоход: малые льдины отлетают легко, крупные поддаются медленно и отклоняют утку */
  bump(dt,y){
    const o=this,dx=o.x-S.x,dy=(o.y-y)/.78,d=Math.hypot(dx,dy)||1,over=o.r+15-d;if(over<=0)return;
    const ux=dx/d,uy=dy/d,m=Math.min(1,o.r/92),
     move=Math.min(over,Math.max((190-120*m)*dt,Math.min(over-20,420*dt))),slide=Math.min(over-move*.5,200*m*dt);
    o.x+=ux*move;o.y+=uy*move*.78;o.vx+=ux*90*(1.15-m)*dt;o.vy+=uy*50*(1.15-m)*dt;
    o.spin=Math.max(-.14,Math.min(.14,o.spin+(ux>0?1:-1)*(1.1-m)*.12*dt));
    if(slide>0){S.x-=ux*slide;S.tx-=ux*slide}
  }
  drawFloating(){
const o=this;
if(o.drift)drawPackFloe(o);else if(o.rim&&townAt(S.d-o.y)>.5)drawPancake(o);else drawFloeShape(o)
  }
}
