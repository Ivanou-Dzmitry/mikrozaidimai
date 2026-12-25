// Личная зона хищника: в ней не бывает ни еды, ни ждущих утят, ни гнезда.
const PREY=['food','tuft','snack','kid','nest'],LAIR=['fox','cat','gull','catfish','pike'],REACH={fox:115,cat:100,gull:135};
function inLair(h,x,y){
 if(h.k==='catfish'){const d=(x-h.edge)*(h.side?-1:1);return d<h.span*.5+60&&Math.abs(y-h.y)<110}
 if(h.k==='pike')return Math.abs(y-h.y)<130; // щука ходит поперёк всей реки
 return Math.hypot(x-h.x,y-h.y)<REACH[h.k]+45}
/** есть ли в зоне хищника h что-то, чего там быть не должно */
const lairBusy=h=>S.list.some(q=>PREY.includes(q.k)&&!q.gone&&!q.done&&inLair(h,q.x,q.y));
// Береговые хищники: сидят у кромки, предупреждают и делают выпад, как сом.
/**
 * Состояния st: sit, warn, strike, back. dx,dy — смещение от места, где сидит.
 * Наследник задаёт: see (с какого расстояния замечает), reach (длина выпада), speed, warnT,
 * duckToo (нападает ли на саму утку и самку) и рисунок body().
 */
class Hunter extends Entity {
  init(){this.side=Math.random()<.5?0:1;this.st='sit';this.tm=0;this.cd=0;this.dx=0;this.dy=0;this.got=0;this.a=0}
  place(w){this.x=this.side?W-Math.max(30,edgeR(w)-18):Math.max(30,edgeL(w)-18)}
  /** ближайшая добыча в пределах r от места, где сидит */
  prey(r){if(S.fly)return null;let best=null,bd=r;const see=(x,y,kind)=>{const d=Math.hypot(x-this.x,y-this.y);if(d<bd){bd=d;best={x,y,kind}}};
    if(!S.skin)for(let n=0;n<S.kids;n++){const p=kidPos(n,S.x,dy());see(p.x,p.y,'kid')}
    if(this.duckToo){if(S.dive<=0)see(S.x,dy(),'duck');const m=matePos();if(m)see(m.x,m.y,'mate')}
    if(!best&&this.scare)best={...this.scare,kind:'air'}; // пара взлетела из-под носа
    return best}
  behave(dt){
    this.tm+=dt;this.cd=Math.max(0,this.cd-dt);
    if(this.st==='sit'){if(!this.cd&&this.prey(this.see)){this.st='warn';this.tm=0}}
    else if(this.st==='warn'){const p=this.prey(this.see);if(!p){this.st='sit';return}
      this.a=Math.atan2(p.x-this.x,-(p.y-this.y));if(this.tm>this.warnT){this.st='strike';this.tm=0;sfx(this.cry)}}
    else if(this.st==='strike'){const p=this.prey(this.reach+20);
      if(p){const ex=p.x-this.x-this.dx,ey=p.y-this.y-this.dy,e=Math.hypot(ex,ey)||1,k=Math.min(e,this.speed*dt,Math.max(0,this.reach-Math.hypot(this.dx,this.dy)));
        this.dx+=ex/e*k;this.dy+=ey/e*k;this.a=Math.atan2(ex,-ey);if(e<26){this.bite(p);return}}
      if(!p||this.tm>.6){this.st='back';this.cd=2.5}}
    else{const e=Math.hypot(this.dx,this.dy),k=Math.min(e,150*dt);
      if(e<=1){this.st='sit';this.dx=this.dy=0;this.got=0}else{this.dx-=this.dx/e*k;this.dy-=this.dy/e*k;this.a=Math.atan2(-this.dx,this.dy)}}
  }
  /** достал: утёнка уносит, утку и самку ранит */
  bite(p){this.st='back';this.cd=5;if(p.kind==='air')return; // клацнула впустую
    hurt(1.5);splash(p.x,p.y,1);
    if(p.kind==='kid'){feathers(p.x,p.y,'#ffd84a');this.got=1;S.kids--;sfx('alarm');say('The '+this.name.toLowerCase()+' took a duckling!')}
    else if(p.kind==='mate')mateHurt(DAMAGE.fox,'The '+this.name.toLowerCase()+' bit her!');
    else{damage(DAMAGE.fox);say('The '+this.name.toLowerCase()+' bit you!')}}
  drawHunter(){
    const x=this.x+this.dx,y=this.y+this.dy,out=this.st==='strike'||this.st==='back',alert=this.st==='warn'||this.st==='strike';
    const shake=this.st==='warn'?Math.sin(S.t*30)*2:0;
    this.body(x+shake,y,out);
    if(this.got){g.save();g.translate(x+Math.sin(this.a)*30,y-Math.cos(this.a)*30);g.rotate(this.a+1.4);duckling(0,0);g.restore()}
    if(alert)label('!',x,y-48,true);
    label(alert?this.name+'!':this.name,Math.max(40,Math.min(W-40,this.x)),this.y+52,alert)
  }
}
/** Чайка: охотится только на утят. То сидит на берегу, то медленно переплывает на другой. */
class Gull extends Hunter {
  init(){super.init();this.swim=false;this.rest=rnd(1,6)}
  /** где сидеть на берегу стороны side */
  perch(side){const w=S.d-this.y;return side?W-Math.max(30,edgeR(w)-18):Math.max(30,edgeL(w)-18)}
  /** на воде, а не на суше */
  get afloat(){const w=S.d-this.y;return this.x>edgeL(w)+4&&this.x<W-edgeR(w)-4}
  behave(dt){
    if(this.st==='sit'){
      if(this.swim){const to=this.perch(this.side),d=to-this.x,k=26*dt;
        if(Math.abs(d)<=k){this.x=to;this.swim=false;this.rest=rnd(4,9)}else this.x+=Math.sign(d)*k}
      else if((this.rest-=dt)<=0){ // на тот берег, только если там нет еды и утят
        if(lairBusy({k:'gull',x:this.perch(1-this.side),y:this.y}))this.rest=rnd(2,4);else{this.swim=true;this.side=1-this.side}}}
    super.behave(dt)
  }
  get name(){return'Gull'} get see(){return 120} get reach(){return 135} get speed(){return 260} get warnT(){return .8} get duckToo(){return false} get cry(){return'gull'}
  body(x,y,out){
    const wet=!out&&this.afloat,heading=this.side?Math.PI/2:-Math.PI/2;
    const a=this.st!=='sit'?this.a:this.swim?heading+Math.sin(S.t*2)*.07:(this.side?-.9:.9)+Math.sin(S.t*.7+this.side*3)*.25,flap=Math.sin(S.t*18);
    // на воде: круги и расходящийся след вместо лапок
    if(wet){g.strokeStyle='rgba(225,245,255,.55)';g.lineWidth=2;
      if(this.swim&&this.st==='sit'){const d=this.side?-1:1;for(const k of[-1,1]){g.beginPath();g.moveTo(x+d*8,y+k*9);g.lineTo(x+d*46,y+k*22+Math.sin(S.t*5)*2);g.stroke()}}
      g.beginPath();g.ellipse(x,y+2,29+Math.sin(S.t*3)*2,23,0,0,7);g.stroke()}
    else oval(x+(out?18:4),y+(out?34:6),out?21:16,out?16:22,'rgba(10,40,60,.28)');
    g.save();g.translate(x,y);g.rotate(a);g.scale(1.32,1.32);
    if(out)for(const k of[-1,1]){g.save();g.scale(k*(1-.25*Math.abs(flap)),1);g.rotate(flap*.2);
      g.fillStyle='#b9c4cc';g.beginPath();g.moveTo(5,-8);g.quadraticCurveTo(26,-18,48,0);g.quadraticCurveTo(24,2,5,9);g.fill();
      g.fillStyle='#2b3238';g.beginPath();g.moveTo(35,-9);g.lineTo(48,0);g.lineTo(33,0);g.fill();g.restore()}
    else if(!wet){g.strokeStyle='#e8933a';g.lineWidth=2.5;g.beginPath();g.moveTo(-4,8);g.lineTo(-6,20);g.moveTo(4,8);g.lineTo(6,20);g.stroke()}
    oval(0,0,10,18,'#f8fafb');
    g.fillStyle='#f8fafb';g.beginPath();g.moveTo(-7,12);g.lineTo(0,27);g.lineTo(7,12);g.fill();
    if(!out){for(const k of[-1,1])oval(k*6,3,5,15,'#aeb9c2');g.fillStyle='#2b3238';g.beginPath();g.moveTo(-6,12);g.lineTo(0,26);g.lineTo(6,12);g.fill()}
    oval(0,-18,7.5,8,'#fff');g.fillStyle='#f2b21c';g.beginPath();g.moveTo(-3,-24);g.lineTo(0,-36);g.lineTo(3,-24);g.fill();
    for(const k of[-1,1])oval(k*4,-20,1.4,1.4,'#1c2226');
    g.restore()
  }
}
/** Лиса: бросается и на утят, и на утку. Стоит, потом крадётся по берегу вслед за уткой и снова встаёт. Только за городом. */
class Fox extends Hunter {
  /** на отмель лиса заходит за добычей и потом возвращается на берег; true, пока занята этим */
  wade(dt){
    const sh=S.list.find(q=>q.k==='shallow'&&q.side===this.side&&Math.abs(q.y-this.y)<q.ry+90);
    let to=null;
    if(sh&&!S.fly){const P=[[S.x,dy()]];if(!S.skin)for(let n=0;n<S.kids;n++){const p=kidPos(n,S.x,dy());P.push([p.x,p.y])}
      to=P.find(([x,y])=>inShallow(sh,x,y)&&Math.hypot(x-this.x,y-this.y)<260)}
    if(to){const dx=to[0]-this.x,my=to[1]-this.y,d=Math.hypot(dx,my)||1;
      this.walk=d>this.see*.8;if(this.walk){const nx=this.x+dx/d*62*dt,ny=this.y+my/d*62*dt;if(inShallow(sh,nx,ny)){this.x=nx;this.y=ny;this.a=Math.atan2(dx,-my);this.wading=true}else this.walk=false}
      return this.walk}
    if(this.wading){const home=this.side?W-Math.max(30,edgeR(S.d-this.y)-18):Math.max(30,edgeL(S.d-this.y)-18),d=home-this.x;
      if(Math.abs(d)<2){this.wading=false;this.walk=false;return false}
      this.walk=true;this.a=d>0?Math.PI/2:-Math.PI/2;this.x+=Math.sign(d)*Math.min(Math.abs(d),45*dt);return true}
    return false}
  init(){super.init();this.walk=false;this.tw=rnd(1.5,3);this.walks=3}
  behave(dt){
    if(this.scare&&(this.scare.t-=dt)<=0)this.scare=null;
    if(this.st!=='sit')this.walk=false;
    else if(this.wade(dt)){}
    else{this.tw-=dt;
      // идёт только вверх, пока утка выше по реке; в город и на ледяное поле не заходит
      const up=this.y-50,free=zoneAt(S.d-up)==='wild'&&!S.list.some(q=>q.k==='sheet'&&up>q.y-40&&up<q.y+q.h+40),behind=this.y>dy()+20&&this.y>60&&this.y<H,
        clear=!lairBusy({k:'fox',x:this.side?W-Math.max(30,edgeR(S.d-up)-18):Math.max(30,edgeL(S.d-up)-18),y:up}); // к еде, утятам и гнезду не подходит
      if(this.walk){if(this.tw<=0||!behind||!free||!clear){this.walk=false;this.tw=rnd(1.5,3.5)}
        else{this.y-=55*dt;this.place(S.d-this.y)}}
      else if(this.tw<=0&&this.walks>0&&behind&&free&&clear){this.walk=true;this.walks--;this.tw=rnd(2.5,4.5)}}
    super.behave(dt)
  }
  get name(){return'Fox'} get see(){return 125} get reach(){return 115} get speed(){return 320} get warnT(){return .85} get duckToo(){return true} get cry(){return'fox'}
  body(x,y,out){
    const step=this.walk?Math.sin(S.t*11)*5:0,a=this.st!=='sit'?this.a:this.walk?(this.wading?this.a:Math.sin(S.t*5.5)*.07):(this.side?-1.2:1.2)+Math.sin(S.t*.6+this.side*2)*.2,wag=Math.sin(S.t*(this.st==='warn'?9:2))*.3,stretch=this.st==='strike'?1.2:this.st==='warn'?.88:1;
    oval(x+4,y+7,16,30,'rgba(10,40,60,.28)');
    g.save();g.translate(x,y);g.rotate(a);g.scale(1,stretch);
    // хвост с белым кончиком
    g.save();g.translate(0,20);g.rotate(wag);oval(0,18,11,23,'#d9691f');oval(0,35,7,10,'#fbf3ea');g.restore();
    // лапы
    for(const k of[-1,1]){oval(k*13,(this.st==='strike'?-24:-10)+step*k,4,9,'#3a2418');oval(k*13,(this.st==='strike'?24:16)-step*k,4,9,'#3a2418')}
    oval(0,3,14,24,'#e8772a');oval(0,6,7,17,'#d9691f');
    // голова: уши, морда, нос
    g.fillStyle='#e8772a';g.beginPath();g.moveTo(-13,-24);g.lineTo(0,-48);g.lineTo(13,-24);g.quadraticCurveTo(0,-14,-13,-24);g.fill();
    for(const k of[-1,1]){g.fillStyle='#3a2418';g.beginPath();g.moveTo(k*5,-24);g.lineTo(k*15,-18);g.lineTo(k*13,-32);g.fill();
      g.fillStyle='#fbf3ea';g.beginPath();g.moveTo(k*11,-25);g.lineTo(0,-48);g.lineTo(k*3,-30);g.fill();oval(k*5,-30,1.8,1.8,'#1c130d')}
    oval(0,-47,3,3,'#1c130d');
    g.restore()
  }
}
const OXBOW={half:120,soft:55,swim:45,len:220};
/** щука из частей (тело, пасть, челюсть, плавники, хвост) и холст, на котором она собирается */
const PIKE=loadPrefab({{prefab:pike}}),pikeSheet=document.createElement('canvas');
/**
 * Щука: огромная. Живёт в старице (два глубоких рукава напротив друг друга): выплывает из одного,
 * пересекает реку и уходит в другой. Разворачивается только там, где её не видно.
 * Хватает утят, кусает уток, достаёт и нырнувшую.
 */
class Pike extends Hunter {
  init(){super.init();this.dir=this.side?-1:1;this.a=this.dir*Math.PI/2;this.hide=0}
  place(w){this.x=water_(this.x,this.y,50)}
  get dropBelow(){return OXBOW.half+60}
  prey(r){
    let p=super.prey(r);if(p&&onLand(p.x,p.y))p=null; // на берег и лёд ей не достать
    if(!S.fly&&S.dive>0){const d=Math.hypot(S.x-this.x,dy()-this.y);if(d<r&&(!p||d<Math.hypot(p.x-this.x,p.y-this.y)))p={x:S.x,y:dy(),kind:'duck'}}
    return p}
  behave(dt){
    if(this.st==='sit'){
      if(this.hide>0){this.hide-=dt;return}
      this.a=this.dir*Math.PI/2;this.x+=this.dir*OXBOW.swim*dt;
      // ушла целиком вместе с хвостом: ждёт в глубине и плывёт обратно
      if(this.dir>0?this.x>W+OXBOW.len:this.x<-OXBOW.len){this.dir=-this.dir;this.x=this.dir>0?-10:W+10;this.a=this.dir*Math.PI/2;this.hide=2+Math.random()*2}}
    super.behave(dt)
  }
  get name(){return'Pike'} get see(){return 115} get reach(){return 120} get speed(){return 290} get warnT(){return .9} get duckToo(){return true} get cry(){return'dive'}
  /** щука под водой: пасть в точке (x,y), тело тянется назад; спина всегда сверху, хвост виляет. deep: тонет в темноте рукавов */
  body(x,y,out,deep){
    if(!prefabReady(PIKE))return;
    const vx=Math.sin(this.a),vy=-Math.cos(this.a),sc=OXBOW.len/PIKE.w,pad=30,n=14;
    // рот: приоткрыт перед броском, распахнут в броске, чуть открыт с добычей
    const bite=this.st==='strike'?1:this.st==='warn'?.45+Math.sin(S.t*14)*.25:this.got?.35:0;
    const cv=prefabSheet(PIKE,pikeSheet,S.t,bite,out?3:1,pad),sw=cv.width/n,dw=sw*sc,H_=cv.height*sc;
    g.save();g.translate(x,y);g.rotate(Math.atan2(vy,vx)+Math.PI);if(vx>0)g.scale(1,-1);
    // полосками поперёк: тело чуть изгибается, в глубине рукавов растворяется
    for(let i=0;i<n;i++){const k=i/n,off=Math.sin(S.t*(out?14:3.2)-k*5)*k*k*(out?7:4),left=-4-pad*sc+i*dw,sx=x-vx*(left+dw/2);
      g.globalAlpha=(out?.98:.92)*(deep?Math.max(.25,Math.min(1,.25+Math.min(sx,W-sx)/130)):1);
      g.drawImage(cv,i*sw,0,Math.min(sw+1,cv.width-i*sw),cv.height,left,-pad*sc-PIKE.h*sc*.53+off,dw+.7,H_)}
    g.restore()
  }
  /** под водой: сначала тёмная глубина рукавов, потом щука */
  drawFishBody(){
    for(const edge of[0,W]){g.save();g.translate(edge,this.y);g.scale(1,OXBOW.half/230);
      const d=g.createRadialGradient(0,0,20,0,0,230);d.addColorStop(0,'rgba(2,22,32,.85)');d.addColorStop(.55,'rgba(3,32,46,.5)');d.addColorStop(1,'rgba(3,32,46,0)');
      g.fillStyle=d;g.beginPath();g.arc(0,0,230,0,7);g.fill();g.restore()}
    const out=this.st==='strike'||this.st==='back';
    if(this.hide<=0)this.body(this.x+this.dx+(this.st==='warn'?Math.sin(S.t*30)*2:0),this.y+this.dy,out,!out)}
  /** рогоз по углам устьев: под ним щука и скрывается */
  drawRocks(){
    for(const side of[0,1])for(const s of[-1,1])for(let i=0;i<2;i++){const y=this.y+s*(OXBOW.half-6+i*16),e=(side?edgeR:edgeL)(S.d-y),x=Math.max(6+i*14,e-8-i*18);
      reed(side?W-x:x,y,i+side+s+4)}
    label('Old riverbed',64,this.y+OXBOW.half-30)
  }
  drawHunter(){
    if(this.hide>0)return;
    const x=this.x+this.dx,y=this.y+this.dy,alert=this.st==='warn'||this.st==='strike';
    if(this.got){g.save();g.translate(x+Math.sin(this.a)*16,y-Math.cos(this.a)*16);g.rotate(this.a+1.4);duckling(0,0);g.restore()}
    if(alert)label('!',x,y-48,true);
    const lx=x-Math.sin(this.a)*80;if(lx>30&&lx<W-30)label(alert?'Pike!':'Pike',lx,y+44,alert)
  }
}
