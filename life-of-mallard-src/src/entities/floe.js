// Льдины: плавают, расталкиваются, урона не наносят.
/** ледоход: speed разброс собственных скоростей льдин, row расстояние между рядами, r размеры крупных льдин.
    Лёд закрывает 60-70% воды, прохода нет: утка сама расталкивает льдины */
const ICEDRIFT={speed:[10,32],row:90,r:[20,56]};
/** самые крупные чуть меньше задуманного (до 15%), остальные как есть; angular с какого радиуса льдина гранёная */
const trimFloe=r=>r>40?40+(r-40)*.55:r,FLOE_ANGULAR=36;
/** три ясно разных размера льдин ледохода, промежуточных нет. n сколько пытаться положить в один ряд */
const ICEMIX={big:{r:[49,55],n:2},mid:{r:[30,34],n:4},small:{r:[17,20],n:4}};
function packFloe(x,y,r){
 const o=make('floe');o.x=x;o.y=y;o.r=r;o.drift=1;o.base=rnd(...ICEDRIFT.speed);o.vy=o.base;o.vx=rnd(-5,5);
 o.spin=rnd(.015,.07)*(Math.random()<.5?-1:1);
 S.list.push(o);return o
}
/** ряд льдин от берега до берега, потом льдины поменьше в просветах; мелкой крошки нет */
function iceRow(y){
 const L=edgeL(S.d-y),R=W-edgeR(S.d-y),big=S.list.filter(q=>q.k==='floe'&&q.solid);
 // сначала большие, потом средние, потом мелкие в просветах. Не влезла целиком, значит не ставим: ужимать нельзя, иначе все станут средними
 const add=(x,yy,want)=>{for(const q of big)if(Math.hypot(x-q.x,(yy-q.y)/.78)-q.r-2<want*.94)return;
  const f=packFloe(x,yy,want);f.solid=1;big.push(f);return f};
 for(const{r,n}of[ICEMIX.big,ICEMIX.mid,ICEMIX.small])
  for(let i=0,put=0;i<60&&put<n;i++){const want=rnd(...r);if(add(rnd(L+want*.6,R-want*.6),y+rnd(-ICEDRIFT.row,ICEDRIFT.row)*.55,want))put++}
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
/** Льдина из картинки игрока: верх кадра ложится на овал r × .78r, толщина свисает ниже. Крутить нельзя (толщина всегда снизу),
    поэтому только покачивается; у каждой свои зеркало, размер, высота и прозрачность */
function floeArt({x,y,r,a}){const n=Math.round(r*997),pic=r<FLOE_ANGULAR?floePic:floePic2;if(!pic.width)return; // крупные ещё не обтесались и с углами, мелкие обкатаны
 const k=1.85*r/242*(.96+hash(n)*.1),ky=k*(.82+hash(n+3)*.12); // чуть меньше круга столкновения и приплюснуты: между льдинами видна вода
 g.save();g.translate(x,y);g.rotate(Math.sin(a)*.12);g.scale(hash(n+1)<.5?-k:k,ky);g.globalAlpha*=.9+hash(n+2)*.1;g.drawImage(pic,-127.5,-116);g.restore()}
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
/** Отдельная льдина. */
class Floe extends Entity {
  init(){
const o=this;
{o.r=trimFloe(rnd(26,48)*1.15);o.a=rnd(0,6);o.dx=rnd(-6,6)}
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
    const ux=dx/d,uy=dy/d,m=Math.min(1,o.r/ICEDRIFT.r[1]*.8),
     move=Math.min(over,Math.max((190-120*m)*dt,Math.min(over-20,420*dt))),slide=Math.min(over-move*.5,200*m*dt);
    o.x+=ux*move;o.y+=uy*move*.78;o.vx+=ux*90*(1.15-m)*dt;o.vy+=uy*50*(1.15-m)*dt;
    o.spin=Math.max(-.14,Math.min(.14,o.spin+(ux>0?1:-1)*(1.1-m)*.12*dt));
    if(slide>0){S.x-=ux*slide;S.tx-=ux*slide}
  }
  drawFloating(){
const o=this;
floeArt(o)
  }
}
