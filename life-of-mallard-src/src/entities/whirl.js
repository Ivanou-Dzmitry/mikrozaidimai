// Водоворот: природный враг. Плывёт по реке сверху вниз. Одинокую утку крутит и тянет за собой,
// семью разбрасывает в разные стороны — собирать придётся заново.
const WHIRL={R:80,speed:38,drain:2,fight:4,escape:2.2,spin:1.7,max:9};
/** полоса высот, где вместо открытой воды лёд, земля или пена; null, если объект не мешает */
function solidBand(q){
  if(q.k==='sheet')return[q.y-60,q.y+q.h+40]; // с затором сверху и осколками снизу
  if(q.k==='fork')return[q.y,q.y+q.h];
  if(q.k==='isle')return[q.y-q.r,q.y+q.r];
  if(q.k==='shallow')return[q.y-q.ry,q.y+q.ry];
  if(q.k==='log')return[q.y-40,q.y+40];
  if(q.k==='rapids')return[q.y-RAPIDS.h/2,q.y+RAPIDS.h/2];
  return null}
/** сколько открытой воды между краем воронки и ближайшим препятствием (меньше нуля: уже наехала) */
const whirlRoom=o=>{let m=1e9;for(const q of S.list){const b=solidBand(q);if(b)m=Math.min(m,Math.max(b[0]-o.y,o.y-b[1])-WHIRL.R)}return m};
class Whirl extends Entity {
  init(){this.y=-110;this.held=false;this.cd=0;this.a=0;this.r=0;this.fought=0;this.time=0;this.size=1;this.life=Math.random()<.25?rnd(2,7):Infinity; // каждая четвёртая сама стихает на виду
    this.sway=rnd(0,6)}
  place(w){this.x=water_(this.x,this.y,WHIRL.R+8)}
  get dropBelow(){return 200}
  behave(dt){
    this.cd=Math.max(0,this.cd-dt);
    // только на воде: перед льдом, островом или бревном воронка слабеет и пропадает насовсем
    this.size=Math.max(0,Math.min(this.size,whirlRoom(this)/90));
    if(this.y>80)this.life-=dt;
    if(this.life<=0)this.size=Math.max(0,this.size-dt/1.8);
    if(this.size<.5)this.free();
    if(!this.size){this.y=H+999;return}
    if(!this.held||this.y<BY+60)this.y+=WHIRL.speed*dt; // с уткой уходит вниз только до края экрана
    this.x=water_(this.x+Math.sin(S.t*.5+this.sway)*14*dt,this.y,WHIRL.R*.8);
    // льдины и ждущие утята её обтекают
    for(const q of S.list)if(q.k==='floe'||(q.k==='kid'&&!q.ashore)){const dx=q.x-this.x,dyy=q.y-this.y,d=Math.hypot(dx,dyy)||1;
      if(d<WHIRL.R+20){const k=(WHIRL.R+20-d)*Math.min(1,dt*4);q.x+=(dx/d*k)-dyy/d*40*dt;q.y+=(dyy/d*k)+dx/d*40*dt}}
  }
  /** попали ли в воронку утка или те, кто плывёт за ней */
  caught(x,y){if(Math.hypot(x-this.x,y-this.y)<WHIRL.R*this.size)return true;
    for(let n=0;n<S.kids;n++){const p=kidPos(n,S.x,y);if(Math.hypot(p.x-this.x,p.y-this.y)<WHIRL.R*this.size)return true}return false}
  hitDuck(dt,y){
    if(S.fly){this.free();return}
    if(this.held)return this.turn(dt);
    if(S.relax||this.size<.5||this.cd||S.walk||!this.caught(S.x,y))return;
    if(S.kids)return this.scatter(y);
    if(S.dive>0)return; // одна под водой проскакивает только пока ныряет
    this.held=true;this.fought=this.time=0;this.a=Math.atan2(y-this.y,S.x-this.x);this.r=Math.hypot(S.x-this.x,y-this.y);
    S.whirl=1;hurt(.8);sfx('surface');splash(S.x,y,1);say('Whirlpool! Fly or paddle hard')
  }
  /** утка на спирали: круг за кругом ближе к середине */
  turn(dt){
    const fight=struggling();
    this.time+=dt;this.fought=Math.max(0,this.fought+(fight?dt:-dt*.5));
    this.a+=WHIRL.spin*dt;this.r+=((fight?30+this.fought*26:28)-this.r)*Math.min(1,dt*(fight?2:.5));
    const x=this.x+Math.cos(this.a)*this.r,y=this.y+Math.sin(this.a)*this.r*.8;
    S.whirl=1;S.x=S.tx=x;S.oy=S.hold=Math.min(130,y-BY);S.vy=0;S.tilt=this.a+Math.PI;
    const cost=(WHIRL.drain+(fight?WHIRL.fight:0))*dt;S.energy=Math.max(0,S.energy-cost);if(fight)lose('energy',cost);
    // выгреблась сама или воронка наигралась и выплюнула
    if(this.fought>WHIRL.escape||this.time>WHIRL.max){const side=S.x<this.x?-1:1;this.free();S.tx=this.x+side*(WHIRL.R+60);say('You are out!')}
  }
  free(){if(this.held){this.held=false;S.whirl=0;S.tilt=0;this.cd=3}}
  /** разрывает семью: все в разные стороны, ждут там, где вынырнули */
  scatter(y){
    const n=S.kids,side=S.x<this.x?-1:1;
    for(let i=0;i<n;i++){const k=make('kid'),s=i%2?-side:side;k.ashore=false;
      k.y=Math.max(150,Math.min(BY+80,this.y-150+(i*97%230)));k.x=water_(this.x+s*(WHIRL.R+45+(i%3)*30),k.y,22);k.cd=S.t+2;
      splash(k.x,k.y);S.list.push(k)}
    S.kids=0;S.wake=[];this.cd=4;S.tx=this.x+side*(WHIRL.R+75);S.energy=Math.max(0,S.energy-6);lose('energy',6);
    hurt(1.3);feathers(S.x,y);splash(S.x,y,1);sfx('alarm');say(S.skin?'The whirlpool took her away! Find her':'Your ducklings are scattered!')
  }
  /** воронка: мягкая прозрачная глубина, спиральные струи и тонкая пена; всё без резких краёв */
  drawWhirl(){
    const{x,y,size:k}=this,R=WHIRL.R,t=S.t;
    if(!k)return;
    whirlArt??=whirlTextures();
    g.save();g.globalAlpha=Math.min(.85,k*1.3);g.translate(x,y);g.scale(k,.8*k); // у льда сжимается до нуля
    // накладываем свою текстуру: вода и пена крутятся с разной скоростью, от этого воронка «течёт» внутрь
    if(whirlArt)whirlArt.forEach((im,n)=>{g.save();g.rotate(t*(n?1.25:1.8));const d=R*2.7;g.drawImage(im,-d/2,-d/2,d,d);g.restore()});
    for(let i=0;i<9;i++){const q=(t*.28+hash(i*3))%1,a=t*1.7+i*2.1+q*4,r=R*(1.05-q*.9);
      oval(Math.cos(a)*r,Math.sin(a)*r,2.4*(1-q)+.8,2.4*(1-q)+.8,'rgba(235,250,255,'+(.5*Math.sin(Math.PI*q))+')')}
    g.restore();
    if(!this.held&&k>.5)label('Whirlpool',Math.max(56,Math.min(W-56,x)),y+R*.8+20,true)
  }
}
let whirlArt=null;
/**
 * Две текстуры воронки, считаются по точкам один раз: вода (бирюзовые спиральные струи с тёмным глазом) и пена.
 * Шум берётся в «спиральных» координатах: u вдоль закрутки, r от центра, поэтому всё вытягивается в спираль.
 */
function whirlTextures(){
  const N=320,make_=()=>{const c_=globalThis.document?.createElement?.('canvas');if(!c_?.getContext)return null;c_.width=c_.height=N;const q=c_.getContext('2d');return q.createImageData?[c_,q,q.createImageData(N,N)]:null};
  const water_t=make_(),foam=make_();if(!water_t||!foam)return null;
  const ease=v=>v*v*(3-2*v),step=(a,b,v)=>ease(Math.max(0,Math.min(1,(v-a)/(b-a))));
  // гладкий шум, по u замкнутый (период per)
  const noise=(u,v,per)=>{const i=Math.floor(u),j=Math.floor(v),fu=ease(u-i),fv=ease(v-j),h=(a,b)=>hash(((a%per)+per)%per*57+b*131),
    a=h(i,j),b=h(i+1,j),c_=h(i,j+1),d=h(i+1,j+1);return a+(b-a)*fu+(c_-a)*fv+(a-b-c_+d)*fu*fv};
  for(let py=0;py<N;py++)for(let px=0;px<N;px++){
    const dx=(px+.5)/N*2-1,dy=(py+.5)/N*2-1,r=Math.hypot(dx,dy);if(r>=1)continue;
    const turn=Math.atan2(dy,dx)/(Math.PI*2)+Math.log(r+.06)*.42, // закрутка: чем ближе к центру, тем сильнее
      big=noise(turn*7,r*4,7),fine=noise(turn*23,r*11,23),hairs=noise(turn*61,r*20,61),
      streak=big*.5+fine*.32+hairs*.18,at=(py*N+px)*4;
    // вода: тёмный глаз, светлая бирюза вокруг, к краю растворяется
    const lit=step(.34,.72,streak)*step(.12,.42,r),eye=1-step(.04,.34,r),W_=water_t[2].data,
      alpha=(.3+.5*eye+.28*lit)*(1-step(.55,.98,r+(big-.5)*.3));
    W_[at]=8+lit*105*(1-eye);W_[at+1]=58+lit*150-eye*40;W_[at+2]=96+lit*120-eye*46;W_[at+3]=255*Math.max(0,Math.min(1,alpha));
    // пена: рваные гребни кольцом, мелкие брызги по краю
    const crest=step(.56,.8,noise(turn*13,r*9,13)*.55+fine*.25+hairs*.2),ring=step(.2,.45,r)*(1-step(.62,.97,r)),
      spray=step(.78,.95,noise(turn*47,r*34,47))*step(.4,.6,r)*(1-step(.8,1,r)),F=foam[2].data;
    F[at]=236;F[at+1]=250;F[at+2]=255;F[at+3]=255*Math.min(1,crest*ring*.72+spray*.5+step(.66,.86,hairs)*ring*.25)}
  return[water_t,foam].map(([c_,q,im])=>{q.putImageData(im,0,0);return c_})}
/** гребёт ли игрок изо всех сил (джойстик отведён или нажаты стрелки) */
const struggling=()=>(main!==null&&Math.hypot(jx,jy)>.3)||!!(keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown);
