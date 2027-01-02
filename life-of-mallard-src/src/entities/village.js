// Деревня: лодочные мостки (вместо брёвен) и кот на берегу.
const PIER={hh:30,k:.42,deck:132,part:.66}; // part: какую долю реки перекрывают // половина высоты настила (для столкновения), наименьший масштаб картинки и середина настила на ней
/** середины свай на картинке пирса (ширина 512) и вырезанная из неё свая, что видна ниже настила */
const PIER_POSTS=[20,140,256,369,482],pierPosts=new Map();
function pierPost(px){let c=pierPosts.get(px);
  if(!c){c=document.createElement('canvas');c.width=22;c.height=60;c.getContext('2d').drawImage(pierPic,px-11,196,22,60,0,0,22,60);pierPosts.set(px,c)}
  return c}
/** мостки: преграда, как бревно (поднырнуть или перелететь), только длиннее и шире */
class Pier extends Log {
  init(){super.init();this.part=PIER.part;this.hh=PIER.hh}
  /** масштаб картинки по длине, пропорции не меняются */
  get zoom(){return Math.max(PIER.k,(Math.abs(this.x1-this.x0)+12)/512)}
  /** длиннее мостки - толще настил, столкновение растёт вместе с картинкой */
  place(w){super.place(w);this.hh=PIER.hh*this.zoom/PIER.k}
  drawFloating(){
    const{y,x1,zoom:k}=this,d=this.side?-1:1,w=512*k;
    this.drawFlow(this.hh-7); // струи те же, что у бревна; пирс толще, изгиб выше
    // отражения и струи у свай, как у пней: рисуются до настила, сваи поверх них
    if(pierPic.width){const wl=y+(256-PIER.deck)*k-4*k;
      PIER_POSTS.forEach((px,i)=>{const x=x1+d*(px*k-w);if(onLand(x,wl))return;mirrorPic(pierPost(px),x,wl,22*k,78*k,1,d,i*2.3,.4);flowLines(x,wl,13*k,85*k,i*2.3)})}
    if(pierPic.width){g.save();g.translate(x1,y);g.scale(d,1);g.drawImage(pierPic,-w,-PIER.deck*k,w,256*k);g.restore()}
    label('Pier',Math.max(30,Math.min(W-30,x1-d*30)),y-95*k-8)
  }
}
/** Деревенский кот: ловит утят с берега. Долго прицеливается. */
class Cat extends Hunter {
  init(){super.init();this.walk=false;this.tw=rnd(1.5,3);this.walks=2}
  behave(dt){
    if(this.st!=='sit')this.walk=false;
    else{const w=S.d-this.y+50; // к домам во двор не лезет
      this.creep(dt,['village','city'].includes(zoneAt(w))&&yard(w,this.side)<=HOUSE.yard*.6,40)}
    super.behave(dt);this.paws()}
  get name(){return'Cat'} get see(){return 115} get reach(){return 100} get speed(){return 300} get warnT(){return 1} get duckToo(){return false} get cry(){return'cat'}
  body(x,y,out){
    const a=this.st!=='sit'?this.a:this.walk?Math.sin(S.t*5)*.07:(this.side?-1.1:1.1)+Math.sin(S.t*.5+this.side)*.2;
    oval(x+4,y+7,14,24,'rgba(10,40,60,.28)');
    g.save();g.translate(x,y);g.rotate(a);g.scale(1,this.st==='strike'?1.2:1);
    creatureArt('cat',{walk:this.walk,action:this.st==='strike',bite:this.st==='strike'?1:0,haste:this.st==='warn'?5:1});
    g.restore()
  }
}
