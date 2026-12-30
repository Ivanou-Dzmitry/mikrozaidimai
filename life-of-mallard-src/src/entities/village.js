// Деревня: лодочные мостки (вместо брёвен) и кот на берегу.
const PIER={hh:30,k:.42,deck:132}; // половина высоты настила (для столкновения), наименьший масштаб картинки и середина настила на ней
/** мостки: преграда, как бревно (поднырнуть или перелететь), только короче и шире */
class Pier extends Log {
  init(){super.init();this.part=rnd(.32,.44);this.hh=PIER.hh}
  drawFloating(){
    const{y,x0,x1}=this,d=this.side?-1:1,k=Math.max(PIER.k,(Math.abs(x1-x0)+12)/512),w=512*k; // пропорции картинки не меняются
    this.drawFlow(PIER.hh-7); // струи те же, что у бревна; пирс толще, изгиб выше
    if(pierPic.width){g.save();g.translate(x1,y);g.scale(d,1);g.drawImage(pierPic,-w,-PIER.deck*k,w,256*k);g.restore()}
    label('Pier',Math.max(30,Math.min(W-30,x1-d*30)),y-95*k-8)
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
