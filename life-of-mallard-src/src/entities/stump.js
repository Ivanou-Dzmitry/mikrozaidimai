// Гнилой пень торчит из болотной воды. Урона нет, но сквозь него не проплыть: надо обогнуть, нырнуть или перелететь.
const STUMP_RING='188,208,206'; // круги у пня темнее, чем у камыша
class Stump extends Entity {
  init(){this.r=rnd(17,27);this.a=rnd(0,6)}
  place(w){this.x=water_(this.x,this.y,this.r+55)}
  hitDuck(dt,y){
    if(S.dive>0||S.fly)return;
    const dx=S.x-this.x,dyy=y-this.y,min=this.r+18;
    if(Math.hypot(dx,dyy)>=min)return;
    // выталкиваем вбок: утка огибает пень
    const side=Math.sign(dx)||1,need=Math.sqrt(Math.max(0,min*min-dyy*dyy));
    S.x+=Math.sign(this.x+side*need-S.x)*Math.min(Math.abs(this.x+side*need-S.x),260*dt);S.tx=S.x}
  drawFloating(){
    const{x,y,r,a}=this;
    if(!stumpPic.width)return;
    // картинка автора целиком, как нарисована (тень уже на ней); круги расходятся по тёмному пояску (WET высоты)
    const WET=.66,w=r*4.2,h=w*stumpPic.height/stumpPic.width,wl=y+r*.45,top=wl-h*WET,rx=w*.38,ry=r*.32,cy=wl-ry;
    waterRings(x,cy,rx,ry,r*1.7,a,0,STUMP_RING);
    g.drawImage(stumpPic,x-w*.5,top,w,h);
    waterRings(x,cy,rx,ry,r*1.7,a,1,STUMP_RING)
  }
}
