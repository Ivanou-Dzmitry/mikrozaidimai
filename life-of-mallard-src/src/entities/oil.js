/** переливы плёнки от края к середине: тёмное, золотистое, пурпурное, синее, бирюзовое, в центре снова тёмное */
const OIL_FILM=[[24,21,30],[34,28,30],[112,84,44],[96,52,62],[30,24,36],[86,46,116],[42,66,136],[36,116,128],[78,120,72],[116,66,92],[28,25,34],[20,18,26]];
/** место пятна вдоль реки */
const phaseW=o=>S.d-o.y;
// Нефтяное пятно: неживой враг городского канала. Плывёт по течению на утку, медленно переливается формой.
const OIL={speed:34,damage:7}; // своё движение вниз по реке (px/с) и урон в секунду
/** след из пузырьков за пятном: every как часто появляется пузырёк, life сколько секунд живёт */
const OILTRAIL={every:.11,life:4.5};
class Oil extends Entity {
  init(){this.y=-150;this.x=rnd(150,W-150);this.r=rnd(70,100);this.ph=rnd(0,9);this.a=0;this.seen=0;this.trail=[];this.drip=0}
  get dropBelow(){return 200}
  place(w){this.x=water_(this.x,this.y,this.r*.8)}
  get tag(){return'Oil'}
  /** радиус по направлению a: несколько медленных волн, как у мыльного пузыря */
  rad(a){const t=(S.t+this.ph)*.55;return this.r*(1+.09*Math.sin(2*a+t*.7)+.06*Math.sin(3*a-t*.9)+.035*Math.sin(5*a+t*1.3))}
  inside(x,y){const dx=x-this.x,my=(y-this.y)/.8;return Math.hypot(dx,my)<this.rad(Math.atan2(my,dx))*.92}
  behave(dt){
    // пятно живёт только в городском канале и не на льду: вне его тихо растворяется
    const w=phaseW(this),ok=townAt(w-this.r)>.9&&townAt(w+this.r)>.9&&!onIce(this.x,this.y);
    this.a=Math.max(0,Math.min(1,this.a+(ok?dt:-dt*1.4)));
    if(this.a>0)this.seen=1;else if(this.seen)this.y=H+999; // растаяло: убрать из мира
    if(this.y>-this.r)this.y+=OIL.speed*dt;
    // чуть подтягивается к утке: надо уходить в сторону заранее
    if(this.y<dy())this.x+=Math.max(-14,Math.min(14,S.x-this.x))*dt;
    this.x=water_(this.x,this.y,this.r*.6);
    // пузырьки остаются там, где появились (по месту на реке), поэтому тянутся за пятном
    this.trail=this.trail.filter(b=>S.t-b.t<OILTRAIL.life);
    if(this.a>.5&&(this.drip-=dt)<=0){this.drip=OILTRAIL.every;
      this.trail.push({x:this.x+rnd(-.75,.75)*this.r,w:S.d-this.y+rnd(.1,.65)*this.r,t:S.t,r:rnd(2.5,8),green:Math.random()<.45})}}
  hitDuck(dt,y){
    const bad=this.a>.5&&!S.fly&&!S.isle&&S.dive<=0&&!S.relax&&this.inside(S.x,y);
    if(bad){damage(OIL.damage*dt,0,true,'oil');hurt(.25);if(!this.touched){say('Oil! Swim away');this.touched=1}}else this.touched=0}
  hitMate(dt){const p=matePos();if(p&&this.a>.5&&this.inside(p.x,p.y))mateHurt(OIL.damage*dt,S.mhurt>0?null:'She is in the oil!')}
  drawOil(){
    const o=this,path=(k,cx,cy,more)=>{if(!more)g.beginPath();for(let i=0;i<48;i++){const a=i/48*Math.PI*2,r=o.rad(a+(1-k)*.6)*k;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8)}g.closePath()};
    const see=o.see||0;if(o.a<=0)return;
    for(const b of o.trail||[]){const k=(S.t-b.t)/OILTRAIL.life;if(k>=1)continue;
      const x=b.x+Math.sin(S.t*1.5+b.w)*2,y=S.d-b.w,r=b.r*(1-k*.35),al=o.a*(1-k*k);
      oval(x,y,r,r*.85,b.green?'rgba(130,230,40,'+al*.7+')':'rgba(14,12,18,'+al*.75+')');
      oval(x-r*.3,y-r*.3,r*.25,r*.22,b.green?'rgba(235,255,190,'+al+')':'rgba(190,200,220,'+al*.7+')')}
    g.globalAlpha=o.a;
    // мягкая бледная кайма, как у настоящей плёнки: на краю сходит на нет
    for(const[k,c]of[[1.24,'rgba(160,180,200,.07)'],[1.17,'rgba(160,180,200,.11)'],[1.1,'rgba(90,100,118,.22)'],[1.04,'rgba(30,28,38,.45)']]){path(k,o.x,o.y);g.fillStyle=c;g.fill()}
    // тёмное пятно с переливами: цвет плавно меняется от края к середине и медленно «дышит»
    const n=OIL_FILM.length-1,steps=30;
    g.globalAlpha=o.a*(see||1);
    for(let i=0;i<steps;i++){const q=i/steps,t=Math.max(0,Math.min(n-.001,q*n+Math.sin(S.t*.6+o.ph)*.45*Math.sin(q*Math.PI))),j=t|0,u=t-j,
      c=OIL_FILM[j].map((v,m)=>Math.round(v+(OIL_FILM[j+1][m]-v)*u));
     const at=q=>[1-q*.94,o.x+Math.sin(S.t*.4+o.ph)*o.r*.14*q,o.y+Math.cos(S.t*.33+o.ph)*o.r*.1*q];
     path(...at(q));if(see&&i<steps-1)path(...at((i+1)/steps),true);g.fillStyle='rgb('+c+')';g.fill('evenodd')}
    g.globalAlpha=o.a;
    oval(o.x-o.r*.3+Math.sin(S.t*.5)*8,o.y-o.r*.34,o.r*.2,o.r*.07,'rgba(220,228,240,.22)');
    if(this.tag)label(this.tag,o.x,o.y+o.r*.8+18);g.globalAlpha=1
  }
}
