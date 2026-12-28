// Утиное озеро, с которого начинается игра: соседские утки плавают, ныряют за едой и покрякивают.
/** Мирная утка на озере: не клюётся и еду игрока не трогает. to: куда плывёт (w: место на реке). */
class LakeDuck extends Entity {
  init(){
const o=this;
{o.who=Math.random()<.4?'drake':'duck';o.size=rnd(.68,.76);o.a=rnd(-3,3);o.to=null;o.rest=rnd(.3,3);o.dive=0;o.next=rnd(2,9);o.voice=rnd(2,9);o.phase=rnd(0,9);o.speed=rnd(22,36)}
  }
  get dropBelow(){return 130}
  /** живёт своей жизнью и в меню, и в игре */
  idle(dt){
const o=this;
let moving=false;
if((o.voice-=dt)<=0){o.voice=rnd(6,15);if(o.y>0&&o.y<H)sfxOnce('quack',3)}
if(o.sit){ // сидит на островке: только поглядывает по сторонам
 o.a+=Math.sin(S.t*.5+o.phase)*.12*dt;return}
if(o.dive>0){o.dive-=dt;if(o.dive<=0){o.dive=0;o.next=rnd(4,11);o.rest=rnd(.6,2.5);splash(o.x,o.y,0)}}
else{
 // утке игрока и соседкам уступает дорогу
 let px=0,py=0;
 const away=(x,y,r)=>{const ex=o.x-x,ey=o.y-y,d=Math.hypot(ex,ey)||1;if(d<r){px+=ex/d*(r-d)*2;py+=ey/d*(r-d)*2}};
 away(S.x,dy(),95);for(const q of S.list)if(q!==o&&q instanceof LakeDuck)away(q.x,q.y,72);for(const q of S.list)if(q.k==='isle')away(q.x,q.y,q.r+48);
 if(o.rest>0)o.rest-=dt;
 else if(!o.to)o.to={x:rnd(60,W-60),w:Math.max(-880,Math.min(-LAKE.from,S.d-o.y+rnd(-200,200)))};
 let vx=px,vy=py;
 if(o.to){const ex=o.to.x-o.x,ey=S.d-o.to.w-o.y,d=Math.hypot(ex,ey);
  if(d<12){o.to=null;o.rest=rnd(1,4)}else{vx+=ex/d*o.speed;vy+=ey/d*o.speed}}
 const v=Math.hypot(vx,vy);
 if(v>6){moving=true;const turn=Math.atan2(vx,-vy)-o.a;o.a+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*2.5);
  o.x=water_(o.x+vx*dt,o.y,30);o.y+=vy*dt}
 if((o.next-=dt)<=0&&o.y>0&&o.y<H){o.dive=rnd(1.2,2.3);o.to=null;splash(o.x,o.y,0)}
}
o.wake??=new Wake(true);o.wake.update(dt,o.x,o.y+4,moving,18)
  }
  drawWake(){if(!this.dive)this.wake?.draw(this.x,this.y+4)}
  drawPair(){
const{x,y,dive,size,phase}=this;
if(dive){ // как у утки игрока: хвост из воды, круги и пузырьки
 g.lineWidth=1.6;for(let i=0;i<3;i++){const k=(S.t*.6+i/3+phase)%1;g.strokeStyle='rgba(220,248,255,'+(.5*(1-k))+')';g.beginPath();g.ellipse(x,y+4,20+k*34,14+k*23,0,0,7);g.stroke()}
 g.save();g.translate(x,y);g.rotate(Math.sin(S.t*5+phase)*.09);const h=79*size/.8,w=h*butt.width/(butt.height||1);if(butt.width)g.drawImage(butt,-w/2,-h*.55,w,h);g.restore();
 for(let i=0;i<4;i++){const k=(S.t*.7+i/4+phase)%1;g.strokeStyle='rgba(228,248,255,'+(1-k)+')';g.beginPath();g.arc(x+Math.sin(i*2.4+S.t*2)*(14+k*10),y-16-k*34,1.6+i%3*.8,0,7);g.stroke()}
 return}
const bob=this.sit?0:Math.sin(S.t*2+phase)*2,low=this.sit?3:9;
g.save();g.translate(x+low*.8,y+low);g.rotate(this.a);oval(0,0,17,37,'rgba(4,28,45,.28)');g.restore();
g.save();g.translate(x,y+bob);g.rotate(this.a+Math.sin(S.t*.9+phase)*.06);g.scale(size,size);creatureArt(this.who,{},phase);g.restore()
  }
}
