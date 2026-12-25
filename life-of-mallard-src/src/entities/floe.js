// Льдины: плавают, расталкиваются, урона не наносят.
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
/** Отдельная льдина. */
class Floe extends Entity {
  init(){
const o=this;
{o.r=rnd(26,48);o.jag=Math.random()<.5;o.p=[];for(let i=0;i<7;i++)o.p.push(rnd(.9,1.08));o.r*=1.15;o.a=rnd(0,6);o.dx=rnd(-6,6)}
  }
  get floats(){return true}
  interact(dt,y){
const o=this;
const near=r=>Math.hypot(o.x-S.x,o.y-y)<r;
if(!S.dive&&near(o.r+22)||S.dive<=0&&near(o.r+22)){const e=o.x-S.x||1;o.x+=Math.sign(e)*70*dt;o.a+=Math.sign(e)*.6*dt}
  }
  drawFloating(){
const o=this;
drawFloeShape(o)
  }
}
