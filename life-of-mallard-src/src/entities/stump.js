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
    g.strokeStyle='rgba(205,200,150,.4)';g.lineWidth=2;g.beginPath();g.ellipse(x,y+r*.45,r*1.55+Math.sin(S.t*1.5+a)*2,r*.75,0,0,7);g.stroke();
    oval(x+5,y+r*.6,r*1.15,r*.6,'rgba(20,24,12,.45)');
    // ствол с корнями: рисунок автора; основание стоит в воде
    if(!stumpPic.width)return;
    const w=r*4.2,h=w*stumpPic.height/stumpPic.width;
    g.drawImage(stumpPic,x-w*.5,y+r*.75-h,w,h);
    // вода плещет у корней и прячет ровный срез
    g.strokeStyle='rgba(205,215,170,.55)';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y+r*.55,w*.5+Math.sin(S.t*1.5+a)*2,r*.36,0,.1,3.04);g.stroke()
  }
}
