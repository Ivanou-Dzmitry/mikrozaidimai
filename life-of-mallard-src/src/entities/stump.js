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
    // корни из воды
    g.strokeStyle='#3d2f1f';g.lineWidth=5;g.lineCap='round';g.beginPath();for(const k of[-1,1,.45]){g.moveTo(x+k*r*.7,y+r*.2);g.quadraticCurveTo(x+k*r*1.3,y+r*.2,x+k*r*1.5,y+r*.75)}g.stroke();g.lineCap='butt';
    // ствол с рваным гнилым верхом
    g.fillStyle='#4a3a26';g.beginPath();g.moveTo(x-r*.85,y+r*.45);g.lineTo(x-r*.75,y-r*.55);
    for(let i=0;i<=6;i++)g.lineTo(x-r*.75+r*.25*i,y-r*.55-(i%2?hash(i+a*9)*r*.8:0));
    g.lineTo(x+r*.85,y+r*.45);g.quadraticCurveTo(x,y+r*.8,x-r*.85,y+r*.45);g.fill();
    oval(x,y-r*.45,r*.68,r*.3,'#6b5538');oval(x-r*.1,y-r*.45,r*.34,r*.15,'#1f170e');
    // мох
    oval(x-r*.45,y+r*.05,r*.3,r*.22,'#5d7a35');oval(x+r*.35,y+r*.3,r*.24,r*.16,'#6f8c3c')
  }
}
