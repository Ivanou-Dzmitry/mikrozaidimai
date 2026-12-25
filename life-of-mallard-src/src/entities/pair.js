// Пара уток: селезень защищает самку коротким выпадом.
/** Состояния st: sit, warn, charge, back. dx,dy: смещение селезня при выпаде. */
class Pair extends Entity {
  init(){
const o=this;
{o.side=Math.random()<.5?0:1;o.st='sit';o.tm=0;o.cd=0;o.dx=0;o.dy=0}
  }
  place(w){
const o=this;
const sh=S.list.find(q=>q.k==='sheet'&&o.y>q.y+40&&o.y<q.y+q.h-40);
if(sh){for(let i=0;i<12;i++){o.x=rnd(edgeL(w)+45,W-edgeR(w)-45);if(!(sh.ch&&Math.abs(o.x-chanX(sh,o.y))<90)&&!sh.holes.some(h=>Math.hypot(o.x-h.x,o.y-sh.y-h.y)<h.rx+55))break}}
else o.x=o.side?W-Math.max(44,edgeR(w)*.55):Math.max(44,edgeL(w)*.55)
  }
  /** где сейчас селезень и самка */
  spots(){return[{x:this.x+(this.side?-20:20)+this.dx,y:this.y-8+this.dy},{x:this.x+(this.side?14:-14),y:this.y+8}]}
  /** шлейфы за обоими: общий префаб Wake, как у утки игрока (всегда тянется вниз по течению) */
  trail(dt){
    this.wakes??=[new Wake(),new Wake()];
    this.spots().forEach((p,i)=>this.wakes[i].update(dt,p.x,p.y+4,this.st!=='fly'))
  }
  drawWake(){if(this.st!=='fly')this.wakes?.forEach((q,i)=>{const p=this.spots()[i];q.draw(p.x,p.y+4)})}
  behave(dt){
const o=this;
o.trail(dt);
// лиса рядом или подходит по их берегу: пара взлетает и садится на воду подальше от неё
const fox=o.st!=='fly'&&S.list.find(f=>f.k==='fox'&&(Math.hypot(f.x-o.x,f.y-o.y)<190||(!o.afloat&&(o.x<W/2)===!f.side&&f.y>o.y-60&&f.y-o.y<250)));
if(fox){const w=S.d-o.y,L=edgeL(w),R=W-edgeR(w),to=L+(R-L)*(fox.side?.24:.76);
 if(!o.afloat||Math.abs(to-o.x)>50){o.st='fly';o.tm=0;o.dx=o.dy=0;o.swim=0;o.from=o.x;o.to=to;sfx('alarm');
  fox.scare={x:o.x,y:o.y,t:1.6};if(fox.st==='sit'&&!fox.cd){fox.st='warn';fox.tm=0}}}
if(o.st==='fly'){o.tm+=dt;const k=Math.min(1,o.tm/1.1);o.x=o.from+(o.to-o.from)*k*k*(3-2*k);
 if(k>=1){o.st='sit';o.cd=1.5;o.afloat=true;splash(o.x,o.y,1)}return}
const p=matePos(),me=S.dive<=0&&!S.fly?Math.hypot(S.x-o.x,dy()-o.y):1e9,her=p?Math.hypot(p.x-o.x,p.y-o.y):1e9,mate=her<me,x=(mate?p.x:S.x)-o.x,y=(mate?p.y:dy())-o.y,d=Math.hypot(x,y),near_=Math.min(me,her)<118;o.cd=Math.max(0,o.cd-dt);o.tm+=dt;
 // время от времени пара не спеша плывёт вдоль берега
o.rest??=rnd(1,5);o.swim??=0;
if(o.st!=='sit'||near_)o.swim=0;
else if(o.swim>0){o.swim-=dt;
 const y=o.y-28*dt, // только вверх по реке, как утка игрока
 w=S.d-y,left=o.x<W/2,to=left?edgeL(w)+46:W-edgeR(w)-46;
 const blocked=S.list.some(q=>(q.k==='fox'&&Math.hypot(q.x-o.x,q.y-y)<240)||((q.k==='sheet'||q.k==='fork')&&y>q.y-50&&y<q.y+q.h+50)||(['log','pier','shallow','toxic','nest','isle'].includes(q.k)&&Math.abs(q.y-y)<(q.ry||60)+50));
 if(blocked)o.swim=0
 else{o.y=y;o.x+=Math.sign(to-o.x)*Math.min(Math.abs(to-o.x),40*dt);o.afloat=true}
 if(o.swim<=0){o.swim=0;o.rest=rnd(3,8)}}
else if((o.rest-=dt)<=0){
 if(S.list.some(q=>q.k==='sheet'&&o.y>q.y-60&&o.y<q.y+q.h+60))o.rest=5; // на льду не плавают
 else o.swim=rnd(4,8)}
if(o.st==='sit'){if(near_&&!o.cd){o.st='warn';o.tm=0}}
 else if(o.st==='warn'){if(!near_){o.st='sit'}else if(o.tm>.8||d<70){o.st='charge';o.tm=0}}
 else if(o.st==='charge'){const ex=x-o.dx,ey=y-o.dy,e=Math.hypot(ex,ey)||1,k=Math.min(e,320*dt,75-Math.hypot(o.dx,o.dy));o.dx+=ex/e*k;o.dy+=ey/e*k;
  if((mate||S.dive<=0&&!S.fly)&&e<30){o.st='back';o.cd=4;if(mate)mateHurt(DAMAGE.peck,'He pecked her!');else{damage(DAMAGE.peck);hurt(1.4);say('He is protecting his mate!')}}else if(o.tm>.3){o.st='back';o.cd=2}}
 else{const e=Math.hypot(o.dx,o.dy),k=Math.min(e,160*dt);if(e<=1){o.st='sit';o.dx=o.dy=0}else{o.dx-=o.dx/e*k;o.dy-=o.dy/e*k}}
  }
  drawPair(){
const o=this;
const fly=o.st==='fly',up=fly?Math.sin(Math.min(1,o.tm/1.1)*Math.PI):0,flap=Math.sin(S.t*22);
const swim=o.st==='sit'&&o.swim>0,head=0;
const sit=(im,x,y,a)=>{oval(x+3+up*20,y+6+up*40,18-up*5,32-up*9,'rgba(40,80,110,.28)');
 g.save();g.translate(x,y);g.rotate(a);
 // в полёте машут крыльями
 if(fly){g.scale(1+up*.15,1+up*.15);for(const k of[-1,1]){g.fillStyle='#8a7355';g.beginPath();g.moveTo(k*8,-10);g.quadraticCurveTo(k*30,-18-flap*10,k*44,2-flap*16);g.quadraticCurveTo(k*26,8,k*8,12);g.fill()}}if(im.width)g.drawImage(im,-15,-34,31,70);g.restore()};
 const[{x:hx,y:hy},{x:mx,y:my}]=o.spots();
const face=Math.atan2(S.x-hx,-(dy()-hy));
 const dir=o.to>o.from?Math.PI/2:-Math.PI/2;
 sit(pic,mx,my,fly?dir:swim?head+Math.sin(S.t*2+1)*.06:(o.side?-.35:.35)+Math.sin(S.t*.8+o.y*0)*.08);
 sit(drake,hx,hy,fly?dir:swim?head+Math.sin(S.t*2)*.06:o.st==='sit'?(o.side?-.2:.2)+Math.sin(S.t*.6)*.12:o.st==='back'?Math.atan2(-o.dx,o.dy):face+Math.sin(S.t*18)*.09);
 if(o.st==='warn'||o.st==='charge'){label('!',hx,hy-44,true)}
 label(o.st==='sit'?'Couple':'Too close!',Math.max(52,Math.min(W-52,o.x)),o.y+62,o.st!=='sit')
  }
}
