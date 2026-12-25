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
    if(this.size<.5||this.cd||S.walk||!this.caught(S.x,y))return;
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
  /** воронка: тёмная середина и пенные спирали, которые вращаются */
  drawWhirl(){
    const{x,y,size:k}=this,R=WHIRL.R,t=S.t*2.2;
    if(!k)return;
    g.save();g.globalAlpha=Math.min(1,k*1.5);g.translate(x,y);g.scale(k,.8*k); // у льда сжимается до нуля
    const f=g.createRadialGradient(0,0,4,0,0,R*1.15);f.addColorStop(0,'rgba(3,22,40,.9)');f.addColorStop(.5,'rgba(8,55,88,.55)');f.addColorStop(1,'rgba(20,100,150,0)');
    oval(0,0,R*1.15,R*1.15,f);
    g.lineCap='round';
    for(let arm=0;arm<4;arm++){const a0=t+arm*Math.PI/2;
      for(let i=0;i<14;i++){const p=i/14,q=(i+1)/14,at=v=>{const a=a0+v*4.2,r=R*(1-v*.88);return[Math.cos(a)*r,Math.sin(a)*r]};
        g.strokeStyle='rgba(235,250,255,'+(.15+.6*Math.sin(Math.PI*p))+')';g.lineWidth=1.5+4*Math.sin(Math.PI*q);
        g.beginPath();g.moveTo(...at(p));g.lineTo(...at(q));g.stroke()}}
    for(let i=0;i<10;i++){const k=(S.t*.35+hash(i*3))%1,a=t*1.3+i*2.1+k*5,r=R*(1.05-k);oval(Math.cos(a)*r,Math.sin(a)*r,3*(1-k)+1,3*(1-k)+1,'rgba(255,255,255,.75)')}
    g.lineCap='butt';g.restore();
    if(!this.held&&k>.5)label('Whirlpool',Math.max(56,Math.min(W-56,x)),y+R*.8+20,true)
  }
}
/** гребёт ли игрок изо всех сил (джойстик отведён или нажаты стрелки) */
const struggling=()=>(main!==null&&Math.hypot(jx,jy)>.3)||!!(keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown);
