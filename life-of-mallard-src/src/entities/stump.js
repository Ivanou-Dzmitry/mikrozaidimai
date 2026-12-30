// Гнилой пень торчит из болотной воды. Урона нет, но сквозь него не проплыть: надо обогнуть, нырнуть или перелететь.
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
    // рисунок автора: вода доходит до тёмного пояска (WET высоты), корни ниже просвечивают из-под воды
    const WET=.66,w=r*4.2,h=w*stumpPic.height/stumpPic.width,wl=y+r*.45,top=wl-h*WET,rx=w*.38,ry=r*.32,cy=wl-ry,
     pic=()=>g.drawImage(stumpPic,x-w*.5,top,w,h);
    oval(x+4,wl+r*.1,w*.42,r*.55,'rgba(20,24,12,.35)');
    waterRings(x,cy,rx,ry,r*1.7,a,0);
    g.save();g.globalAlpha*=.3;pic();g.restore(); // под водой
    g.save();g.beginPath();g.moveTo(x-w,top-4);g.lineTo(x+w,top-4);g.lineTo(x+w,cy);g.lineTo(x+rx,cy);g.ellipse(x,cy,rx,ry,0,0,Math.PI);g.lineTo(x-w,cy);g.closePath();g.clip();pic();g.restore();
    g.strokeStyle='rgba(215,225,180,.65)';g.lineWidth=2.5;g.beginPath();g.ellipse(x,cy,rx+1,ry+1,0,.05,Math.PI-.05);g.stroke(); // вода у ствола
    waterRings(x,cy,rx,ry,r*1.7,a,1)
  }
}
