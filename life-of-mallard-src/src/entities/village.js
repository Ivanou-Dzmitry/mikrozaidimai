// Деревня: лодочные мостки (вместо брёвен) и кот на берегу.
const PIER={h:78,hh:30}; // высота картинки и половина высоты настила (для столкновения)
/** мостки: преграда, как бревно (поднырнуть или перелететь), только короче и шире */
class Pier extends Log {
  init(){super.init();this.part=rnd(.32,.44);this.hh=PIER.hh}
  drawFloating(){
    const{y,x0,x1}=this,d=this.side?-1:1,w=Math.max(150,Math.abs(x1-x0)+12),h=PIER.h;
    this.drawFlow(h/2-16); // струи те же, что у бревна; пирс толще, изгиб выше
    g.fillStyle='rgba(4,28,45,.28)';g.fillRect(Math.min(x1,x1-d*w)+6,y-h*.28,w-10,h*.72);
    if(pierPic.width){g.save();g.translate(x1,y);g.scale(d,1);g.drawImage(pierPic,-w,-h/2,w,h);g.restore()}
    label('Pier',Math.max(30,Math.min(W-30,x1-d*30)),y-h/2-8)
  }
}
/** Деревенский кот: ловит утят с берега. Долго прицеливается. */
class Cat extends Hunter {
  behave(dt){super.behave(dt);this.paws()}
  get name(){return'Cat'} get see(){return 115} get reach(){return 100} get speed(){return 300} get warnT(){return 1} get duckToo(){return false} get cry(){return'cat'}
  body(x,y,out){
    const a=this.st!=='sit'?this.a:(this.side?-1.1:1.1)+Math.sin(S.t*.5+this.side)*.2;
    oval(x+4,y+7,14,24,'rgba(10,40,60,.28)');
    g.save();g.translate(x,y);g.rotate(a);g.scale(1,this.st==='strike'?1.2:1);
    creatureArt('cat',{action:this.st==='strike',bite:this.st==='strike'?1:0,haste:this.st==='warn'?5:1});
    g.restore()
  }
}
