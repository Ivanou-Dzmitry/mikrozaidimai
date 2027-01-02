/** тень рыбки под водой: носом по углу dir, k размер, tail взмах хвоста */
function minnow(x,y,dir,k,tail){
 g.save();g.translate(x,y);g.rotate(dir);g.scale(k,k);g.fillStyle='rgba(3,26,44,.6)';
 g.beginPath();g.moveTo(14,0);g.quadraticCurveTo(4,-7,-9,-1.5);g.lineTo(-18,-6+tail);g.lineTo(-15,tail*.7);g.lineTo(-18,6+tail);g.lineTo(-9,1.5);g.quadraticCurveTo(4,7,14,0);g.fill();g.restore()}
// Удочки: заброс, ожидание, смотка, пауза (цикл 7 с). Леска на воде цепляет.
/** фаза цикла: k — насколько далеко поплавок (0..1) */
function cast(o){const T=(S.t+o.t0)%7,ease=v=>v*v*(3-2*v);
 if(T<.8)return{k:ease(T/.8),air:1,reel:0};if(T<4)return{k:1,air:0,reel:0};if(T<5.6)return{k:1-ease((T-4)/1.6),air:0,reel:1};return{k:0,air:0,reel:0,rest:1,T}}
function aim(o){const n=Math.floor((S.t+o.t0)/7)+o.t0*13,far=.2+hash(n)*.52;return{x:o.edge+(o.side?-1:1)*o.span*far,len:o.len*(.55+hash(n+7.3)*.65)}}
function floatAt(o){const c=cast(o),m=aim(o),tx=o.tipx,ty=o.y-o.len;return{...c,tx:m.x,ty:ty+m.len,x:tx+(m.x-tx)*c.k,y:ty+(c.rest?20:m.len*c.k)-(c.air?Math.sin(Math.PI*c.k)*(30+m.len*.25):0)}}
/** крючок на конце: на воде продолжает леску за поплавок (под водой), в воздухе и у удилища свисает вниз */
function hookAt(o,f){const dx=f.x-o.tipx,dy0=f.y-(o.y-o.len),d=Math.hypot(dx,dy0)||1;
 if(f.air||f.rest)return{x:f.x+(f.air?(o.side?1:-1)*14:0),y:f.y+(f.air?22:30)};
 return{x:f.x+dx/d*48+Math.sin(S.t*1.7+o.t0)*3,y:f.y+Math.max(14,dy0/d*48)+Math.cos(S.t*1.3)*2}}
const segNear=(x,y,ax,ay,bx,by)=>{const vx=bx-ax,vy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1)));return Math.hypot(x-ax-vx*t,y-ay-vy*t)<17};
// задеть можно только леску, лежащую на воде (до поплавка и дальше до крючка)
function nearLine(o,x,y){const f=floatAt(o);if(f.air||f.k<.15)return false;const h=hookAt(o,f);return segNear(x,y,o.tipx,o.y-o.len,f.x,f.y)||segNear(x,y,f.x,f.y,h.x,h.y)}
/** Рыбак с берега. */
class Rod extends Entity {
  init(){
const o=this;
{o.side=Math.random()<.5?0:1;o.len=rnd(110,180);o.frac=rnd(.32,.6);o.cd=0;o.t0=rnd(0,7)}
  }
  place(w){
const o=this;
const L=edgeL(w),R=edgeR(w),tw=S.d-(o.y-o.len);o.tipx=o.side?W-edgeR(tw)-22:edgeL(tw)+22;o.x=o.side?W-R-(W-L-R)*o.frac:L+(W-L-R)*o.frac;o.edge=o.side?W-R:L;o.span=W-L-R
  }
  /** задевает утку, плывущую за селезнем (даже пока он ныряет) */
  hitMate(dt){
const o=this;
o.mcd=Math.max(0,(o.mcd||0)-dt);const p=matePos();if(p&&!o.mcd&&!onBank(p.x,p.y)&&nearLine(o,p.x,p.y)){o.mcd=3;mateHurt(DAMAGE.line,'She is tangled in a line!')}
  }
  /** задевает утку игрока; под водой можно проскочить */
  hitDuck(dt,y){
const o=this;
o.cd=Math.max(0,o.cd-dt);if(!S.relax&&!o.cd&&S.dive<=0&&!S.fly&&!onBank(S.x,y)&&nearLine(o,S.x,y)){o.cd=3;damage(DAMAGE.line,1,true,'line');S.sick=2.5;hurt(1.4);say('Tangled in a fishing line!')}
  }
  /** тени рыбок там, куда забрасывают: сразу видно, зачем тут удочка */
  drawShoal(){
const o=this,d=o.side?-1:1,cx=o.edge+d*o.span*.46,cy=o.y-o.len*.3;
for(let i=0;i<6;i++){
 // каждая рыбка ходит по своему овалу, носом по ходу движения
 const rx=26+hash(i+o.t0)*o.span*.18,ry=18+hash(i*3+o.t0)*46,w=(.35+hash(i*5)*.4)*(i%2?1:-1),a=S.t*w+i*1.9+o.t0,
  x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry,dir=Math.atan2(Math.cos(a)*ry*w,-Math.sin(a)*rx*w),k=.8+hash(i*7)*.45,tail=Math.sin(S.t*9+i*2)*4;
 minnow(x,y,dir,k,tail)}
  }
  drawLine(){
const o=this;
const d=o.side?-1:1,e=o.side?W:0,ty=o.y-o.len,f=floatAt(o),bob=f.air||f.rest?0:Math.sin(S.t*2.4)*2,T=(S.t+o.t0)%7;
 // перед забросом удилище отводится назад
 const swing=T>6.4?-(T-6.4)/.6*22:T<.35?-22+T/.35*30:f.reel?7:0,tipx=o.tipx,tipy=ty+swing,base=e+d*4;
 g.lineCap='round';g.strokeStyle='rgba(8,25,40,.3)';g.lineWidth=9;g.beginPath();g.moveTo(base,ty+28);g.lineTo(tipx,tipy+16);g.stroke();
 g.strokeStyle='#c2571f';g.lineWidth=8;g.beginPath();g.moveTo(base,ty+18);g.quadraticCurveTo((base+tipx)/2,ty+swing*.2,tipx,tipy);g.stroke();
 g.strokeStyle='#23262b';g.lineWidth=13;g.beginPath();g.moveTo(base,ty+18);g.lineTo(base+d*22,ty+15);g.stroke();
 const rx=base+d*30,ry=ty+22,a=f.reel?S.t*14:f.air?-S.t*20:0;oval(rx,ry,9,9,'#d7dde2');oval(rx,ry,3,3,'#23262b');g.strokeStyle='#23262b';g.lineWidth=3;g.beginPath();g.moveTo(rx,ry);g.lineTo(rx+Math.cos(a)*11,ry+Math.sin(a)*11);g.stroke();
 // леска светло-голубая: видна и на воде, и на берегу
 const h=hookAt(o,f);
 g.strokeStyle='rgba(190,238,255,.95)';g.lineWidth=1.8;g.beginPath();g.moveTo(tipx,tipy);g.quadraticCurveTo((tipx+f.x)/2,(tipy+f.y)/2+(f.air?-18:4),f.x,f.y-10+bob);g.stroke();
 if(!f.air&&!f.rest)this.drawUnder(f.x,f.y+8+bob,h.x,h.y-8);
 else{g.strokeStyle='rgba(190,238,255,.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(f.x,f.y+8+bob);g.lineTo(h.x,h.y-8);g.stroke();this.drawHook(h.x,h.y)}
 g.lineCap='butt';
 // пока поплавок ждёт, от него медленно расходятся круги (при забросе и смотке их нет)
 if(!f.air&&!f.reel&&!f.rest)for(let i=0;i<3;i++){const k=((T-.8)*(.42+hash(i+o.t0)*.08)+i/3)%1,a=Math.min(1,k*5)*(1-k)*Math.min(1,(T-.8)*2,(4-T)*2);
  g.strokeStyle='rgba(215,244,255,'+(a*(.6+hash(i*5)*.3))+')';g.lineWidth=2.4-k*1.4;g.beginPath();g.ellipse(f.x,f.y+5,12+k*(34+hash(i*9)*10),6+k*(17+hash(i*9)*5),0,0,7);g.stroke()}
 // круги после шлепка
 if(!f.air&&T<1.6&&T>=.8){const k=(T-.8)/.8;g.strokeStyle='rgba(255,255,255,'+(1-k)+')';g.lineWidth=2;g.beginPath();g.ellipse(f.x,f.y+4,12+k*34,6+k*16,0,0,7);g.stroke()}
 oval(f.x,f.y+bob,9,10,'#fff');g.fillStyle='#e5342b';g.beginPath();g.arc(f.x,f.y+bob,10,Math.PI,0);g.fill();
 g.strokeStyle='#e5342b';g.lineWidth=3;g.beginPath();g.moveTo(f.x,f.y-9+bob);g.lineTo(f.x,f.y-20+bob);g.stroke();
 // подпись подчиняется настройке названий: Off нет, Auto только первые разы
 if(this.named===undefined&&f.ty>0&&f.ty<H){const n=Awards.data.names,seen=Awards.data.ate.line||0;this.named=n===1||(!n&&seen<KNOWN);if(!n&&this.named)learnFood('line')}
 if(this.named&&Awards.data.names!==2)label('Fishing line',Math.max(60,Math.min(W-60,f.tx)),f.ty-34,true);
  }
  /** под водой: у поверхности леска «ломается», колышется вместе с водой, берёт её цвет и тает с глубиной */
  drawUnder(x0,y0,x1,y1){
 const o=this,kink=(o.side?1:-1)*9,N=12,pt=k=>({x:x0+kink*Math.min(1,k*5)+(x1-x0-kink)*k+Math.sin(k*9-S.t*2.2+o.t0)*3.5*Math.sin(Math.PI*k),y:y0+(y1-y0)*k});
 g.lineWidth=1.4;for(let i=0;i<N;i++){const a=pt(i/N),b=pt((i+1)/N),al=.6-.38*(i/N);g.strokeStyle='rgba(130,205,225,'+al+')';g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
 // крючок и тесто чуть качаются и видны сквозь толщу воды
 g.save();g.translate(x1+Math.sin(S.t*1.9+o.t0)*1.5,y1+8);g.scale(1+.05*Math.sin(S.t*3),1-.05*Math.sin(S.t*3));this.drawHook(0,0,true); // без прозрачности: сквозь тесто крючок не виден
 const q=g.createRadialGradient(-3,2,2,-3,2,17);q.addColorStop(0,'rgba(20,100,145,.38)');q.addColorStop(1,'rgba(20,100,145,0)');oval(-3,2,17,17,q);g.restore()
  }
  /** крючок с шариком теста */
  drawHook(x,y,under){
 g.strokeStyle=under?'#8fb9cc':'#dfe8ee';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y-9);g.lineTo(x,y+4);g.arc(x-5,y+4,5,0,Math.PI);g.lineTo(x-10,y);g.stroke();
 oval(x-1,y+5,6,5.5,under?'#b3ab85':'#e9c98a');oval(x-3,y+3,2.6,2,under?'#cbc6a3':'#f8e6bb')
  }
}
