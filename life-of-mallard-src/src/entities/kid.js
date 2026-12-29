// Ждущий утёнок (или утка в режиме селезня), островки и мостики.
/** Ждёт, пока подплывут; ashore: сидит на берегу. */
class Kid extends Entity {
  get floats(){return !this.ashore}
  behave(dt){
    if(this.ashore&&(driftAt(S.d-this.y)>.2||openAt(this.x>W/2?1:0,S.d-this.y)>.2))this.ashore=false; // нет берега - ждёт на воде
    if(this.ashore)return;
    const to=cleanX(this.x,this.y);this.x+=Math.sign(to-this.x)*Math.min(Math.abs(to-this.x),160*dt); // из яда уплывает сам
    this.wake??=new Wake(!S.skin);this.wake.update(dt,this.x,this.y+(S.skin?4:0),true)
  }
  drawWake(){if(!this.ashore)this.wake?.draw(this.x,this.y+(S.skin?4:0))}
  interact(dt,y){
const o=this;
// селезень проплыл мимо: она немного ждёт внизу экрана, потом уплывает и появляется снова впереди
if(S.skin){o.y=Math.min(o.y,BY+100);o.late=o.y>=BY+100?(o.late||0)+dt:0;if(o.late>6){o.gone=1;return}}
if(S.dive<=0&&Math.hypot(o.x-S.x,o.y-y)<(S.skin?55:36)&&S.kids<(S.skin?1:6)&&!(o.cd>S.t)){o.gone=1;sfx(S.skin?'quack':'peep');hearts(o.x,o.y,S.skin?7:4);S.kfed=S.kids?Math.max(S.kfed,35):100;S.kids++;say(S.skin?'She follows you now':'A duckling joins you')}
  }
  /** свой слой над льдинами, чтобы их не прятало */
  drawKid(){
const o=this;
const {x,y}=o;
callRings(x,y+Math.sin(S.t*2+x)*3,S.skin?1:.55,x,S.skin?CALL.duck:CALL.duckling); // чтобы было заметно, что ждёт
g.save();g.translate(x,y+Math.sin(S.t*2+x)*3);g.rotate(Math.sin(S.t*1.3+x)*(S.skin?.2:.5));follower(0,0,false,x,!o.ashore&&!onLand(x,y));g.restore();if(S.skin)label('She is waiting',x,y+56)
  }
}
/** цвет кругов: видны и на воде, и на снегу */
const CALL={duck:'240,120,160',duckling:'240,200,55'};
/** нежные круги вокруг того, кто ждёт: медленно расходятся и тают; k: размер, seed: чтобы у всех были свои */
function callRings(x,y,k,seed,col,strong=.55,line=1,fill=0,count=3){
  for(let i=0;i<count;i++){const run=S.t*.28+i/3+hash(seed|0),p=run%1,n=Math.floor(run)*3+i,r=(30+p*(52+hash(n)*14))*k,al=Math.sin(Math.PI*p)*(1-p*.4)*(.75+.25*hash(n+5));
    // не ровный круг, а мыльный пузырь: края у каждого свои и медленно колышутся
    const t=S.t,q=hash(n+11)*6,w=hash(n+13)*6;
    g.beginPath();for(let j=0;j<40;j++){const a=j/40*Math.PI*2,R=r*(1+.055*Math.sin(2*a+q+t*.8)+.04*Math.sin(3*a+w-t*1.1)+.022*Math.sin(5*a+q+t*1.4));
      g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R*.88)}g.closePath();
    // тонкая линия; у кругов над кормом толще и с лёгкой заливкой
    if(fill){g.fillStyle='rgba('+col+','+fill*al+')';g.fill()}
    g.strokeStyle='rgba('+col+','+strong*al+')';g.lineWidth=line;g.stroke()}
}
/** неровный овал островка: o.p - зубцы контура, o.a - поворот, k - масштаб, dy0 - сдвиг вниз */
function isleShape(o,r,k,dy0,col){const n=o.p.length,P=o.p.map((q,i)=>{const a=o.a+i/n*Math.PI*2;return[o.x+Math.cos(a)*r*q*k,o.y+Math.sin(a)*r*q*k*.78+dy0]}),
 m=i=>[(P[i][0]+P[(i+1)%n][0])/2,(P[i][1]+P[(i+1)%n][1])/2];
 g.fillStyle=col;g.beginPath();g.moveTo(...m(n-1));for(let i=0;i<n;i++)g.quadraticCurveTo(...P[i],...m(i));g.closePath();g.fill()}
/** земляной островок с травой: тот же неровный контур, что у льдины */
function earthIsle(o,r){isleShape(o,r,1.04,11,'rgba(4,28,45,.28)');isleShape(o,r,1,6,'#5c4a2e');isleShape(o,r,1,0,'#8a9a52');isleShape(o,r,.82,-2,'#6f9450');isleShape(o,r,.5,-3,'#7ea65a')}
/** контур островка гнезда в долях r: левый край прямой и уходит в берег, со стороны реки круглый */
const DOCK=[[-.3,-.78],[.0,-.78],[.45,-.62,.2,-.76],[.75,-.55],[1.06,0,1.02,-.3],[1,.3],[.62,.68,.9,.46],[.2,.74],[-.45,.8],[-1,.56,-.92,.82]];
function dockShape(o,r,dir,k,dy0,col){const X=v=>o.x+dir*v*r*k,Y=v=>o.y+v*r*k+dy0,bank=o.x-dir*(r+90);
 g.fillStyle=col;g.beginPath();g.moveTo(bank,Y(-.72));g.lineTo(X(-.98),Y(-.74));
 for(const[x,y,cx,cy]of DOCK)cx===undefined?g.lineTo(X(x),Y(y)):g.quadraticCurveTo(X(cx),Y(cy),X(x),Y(y));
 g.lineTo(bank,Y(.56));g.closePath();g.fill()}
/** плоский островок гнезда: вокруг отмель, края у самой воды (dir: 1 берег слева, -1 справа) */
function flatIsle(o,r,dir){g.save();
 // на берег не заезжаем: обрезаем по его извилистой кромке, поэтому стык получается без шва
 const far=dir>0?W+OX:-OX;g.beginPath();g.moveTo(far,o.y-r*1.2);
 for(let y=o.y-r*1.2;y<=o.y+r*1.2;y+=5)g.lineTo(dir>0?edgeL(S.d-y)-5:W-edgeR(S.d-y)+5,y);
 g.lineTo(far,o.y+r*1.2);g.closePath();g.clip();
dockShape(o,r,dir,1.12,3,'rgba(196,178,118,.35)');dockShape(o,r,dir,1,3,'#a8975f');dockShape(o,r,dir,.98,0,'#c6b277');
 isleShape(o,r,.8,-1,'#96a458');isleShape(o,r,.5,-1,'#86a258');g.restore()}
function snowCap(o,r){if(S.snow>.02){g.globalAlpha=S.snow*.8;isleShape(o,r,.7,-4,'#f7fbfd');g.globalAlpha=1}}
/** лежит ли точка внутри островка (овал, сплюснутый по вертикали как льдина); pad расширяет его */
const inIsle=(o,x,y,pad=0)=>Math.hypot(x-o.x,(y-o.y)/.78)<o.r+pad;
const onIsle=(x,y)=>S.list.some(o=>o.k==='isle'?inIsle(o,x,y):o.k==='nest'&&inIsle(nestIsle(o),x,y));
/** островок под гнездом как круг для проверок */
const nestIsle=o=>({x:o.x,y:o.y,r:o.ir});
/** на суше: лёд, берег или островок (не гребёт и не оставляет волн) */
const onLand=(x,y)=>onIce(x,y)||onBank(x,y)||onIsle(x,y);

/** Зелёный островок: утка отдыхает и почти не тратит энергию. */
class Isle extends Entity {
  init(){
const o=this;
o.r=rnd(54,66);o.a=rnd(0,6);o.jag=false;o.p=[];for(let i=0;i<9;i++)o.p.push(rnd(.84,1.12));
  }
  place(w){
const o=this;
o.x=water_(o.x,o.y,o.r+14);
  }
  interact(dt,y){
const o=this;
if(inIsle(o,S.x,y))S.isle=1;
  }
  drawIsland(){
const o=this,{x,y,r}=o,n=o.p.length;
// городской: бетонная тумба с ровными гранями и болтами
if(o.look==='concrete'){const oct=(k,dy0,col)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;g.lineTo(x+Math.cos(a)*r*k*1.06,y+Math.sin(a)*r*k*.8+dy0)}g.closePath();g.fill()};
 oct(1.05,13,'rgba(4,28,45,.3)');oct(1,8,'#5d636a');oct(1,0,'#b9bcc0');oct(.8,-1,'#a4a7ab');
 for(const s of[-1,1])for(const t of[-1,1])oval(x+s*r*.66,y+t*r*.46,4,3.4,'#5d636a');
 if(S.snow>.02){g.globalAlpha=S.snow*.8;oct(.6,-2,'#f7fbfd');g.globalAlpha=1}return}
// на ледоходе: толстая вмёрзшая льдина с сугробом, стоит на месте
if(o.look==='ice'){isleShape(o,r,1.06,13,'rgba(4,28,45,.3)');isleShape(o,r,1,9,'#4f93ad');isleShape(o,r,1,0,'#bfe0ee');isleShape(o,r,.82,-2,'#dcf0f8');isleShape(o,r,.45,-6,'#f7fbfd');
 g.strokeStyle='rgba(79,147,173,.6)';g.lineWidth=2;g.beginPath();g.moveTo(x-r*.7,y+r*.1);g.lineTo(x-r*.3,y+r*.28);g.lineTo(x-r*.05,y+r*.55);g.stroke();return}
earthIsle(o,r);
// в снегопад островок припорашивает; снег лежит под кустиками
snowCap(o,r);
// один-два пучка по краям, середина свободна для утки
for(const [dx,dy0,h] of [[-.5,-.15,12],[.5,.25,11]].slice(0,1+Math.floor(o.a)%2))tuft(x+dx*r,y+dy0*r*.78,h,1.1);
  }
}
/** Мостик над рекой. В городе это широкий дорожный мост с машинами: под ним плывёшь вслепую. */
class Bridge extends Entity {
  init(){this.y=-260}
  get wide(){return townAt(S.d-this.y)>.5}
  get dropBelow(){return OY+180}
  // ширина машины и её место на мосту: одно и то же для рисунка и звука
  get carW(){return 270}
  get carX(){return -OX-this.carW/2+(S.t*90)%(W+2*OX+this.carW+420)}
  // 0..1: насколько машина видна на экране, для громкости мотора
  get carSeen(){return this.wide?Math.max(0,Math.min(1,1-(Math.abs(this.carX-W/2)-W/2-OX)/(this.carW/2))):0}
  drawBridge(){
    const o=this,x0=-OX-2,w=W+2*OX+4,half=o.wide?108:27; // городской мост вчетверо шире
    g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x0,o.y+half,w,o.wide?16:8);
    if(!o.wide){g.fillStyle='#8c5c34';g.fillRect(x0,o.y-27,w,54);g.fillStyle='#6f4524';for(let i=0;i<w;i+=22)g.fillRect(x0+i,o.y-27,3,54);g.fillStyle='#fff';g.fillRect(x0,o.y-32,w,8);g.fillRect(x0,o.y+22,w,6);return}
    g.fillStyle='#a4a7ab';g.fillRect(x0,o.y-half,w,half*2);                 // тротуары
    g.fillStyle='#5d636a';g.fillRect(x0,o.y-half+20,w,half*2-40);           // проезжая часть
    for(const s of[-1,1]){g.fillStyle='#6d7176';g.fillRect(x0,o.y+s*(half-5)-5,w,10);g.fillStyle='#f4fbff';g.fillRect(x0,o.y+s*(half-5)-5,w,4)
      for(let x=x0+10;x<W+OX;x+=46)oval(x,o.y+s*(half-5),5,5,'#3f4449')}
    if(!carPic.width)return;
    // одна полоса: крупная машина изредка и не спеша
    const cw=o.carW,ch=cw*carPic.height/carPic.width;
    {const x=o.carX;
      g.save();g.translate(x,o.y);oval(6,12,cw*.48,ch*.42,'rgba(20,25,30,.3)');g.drawImage(carPic,-cw/2,-ch/2,cw,ch);g.restore()}
  }
}
