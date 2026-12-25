// Сточные воды: отнимают здоровье и растапливают лёд.
// на суше безопасно
const inZone=(z,x,y,k=1)=>((x-z.x)/(z.rx*k))**2+((y-z.y)/(z.ry*k))**2<1;
const poisoned=(x,y)=>!onBank(x,y)&&S.list.some(z=>z.k==='toxic'&&inZone(z,x,y));
/** x для утёнка на высоте y: если там яд, то ближайшая чистая вода со стороны реки */
function cleanX(x,y){x=offSpit(x,y);for(const z of S.list)if(z.k==='toxic'&&inZone(z,x,y,1.14)){const q=(y-z.y)/(z.ry*1.14);x=water_(z.x+(z.side?-1:1)*z.rx*1.14*Math.sqrt(Math.max(0,1-q*q)),y,14)}return x}
/** Пятно стоков у трубы. */
class Toxic extends Entity {
  init(){
const o=this;
{o.y=-300;o.side=Math.random()<.5?0:1;o.rx=0;o.ry=rnd(150,200)}
  }
  get dropBelow(){return 320}
  place(w){
const o=this;
const L=edgeL(w),R=edgeR(w);o.x=o.side?W-R:L;o.rx=Math.min(210,(W-L-R)*.55)
  }
  melt(dt){
const o=this;
for(const q of S.list)if((q.k==='floe'||q.k==='log')&&inZone(o,q.x,q.y,1.2)){if(q.k==='floe'){q.r-=34*dt; // тает на глазах и исчезает
if(q.r<8)q.gone=1}}
  }
  /** пар над тёплой водой: клубы медленно поднимаются и тают */
  drawSteam(){
const z=this,d=z.side?-1:1;
 for(let i=0;i<16;i++){const k=(S.t*.2+hash(i*11+2))%1,x=z.x+d*z.rx*(.08+.8*hash(i*3+1))+Math.sin(S.t*.9+i)*9*k,y=z.y+(hash(i*7+3)-.5)*z.ry*1.4-k*85,r=12+30*k,a=.34*Math.sin(Math.PI*k);
  const s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,'rgba(236,242,230,'+a+')');s.addColorStop(1,'rgba(236,242,230,0)');oval(x,y,r,r,s)}
  }
  drawToxic(){
const z=this;
 const {x,y,rx,ry}=z,d=z.side?-1:1;
 const blob=(k,col)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<24;i++){const a=i/24*Math.PI*2,q=k*(1+.07*Math.sin(a*5+S.t*1.3+k*9));g.lineTo(x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q)}g.fill()};
 blob(1.08,'rgba(110,125,40,.45)');blob(.92,'rgba(105,82,32,.85)');blob(.62,'rgba(88,62,28,.9)');
 for(let i=0;i<9;i++){const a=hash(i+3)*6.28+S.t*.12*(i%2?1:-1),q=.2+hash(i*7)*.65;oval(x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q,16+i%3*9,6+i%2*4,i%2?'rgba(130,165,40,.55)':'rgba(70,95,30,.55)')}
 for(let i=0;i<8;i++){const k=(S.t*.5+hash(i))%1;g.strokeStyle='rgba(190,220,90,'+(1-k)+')';g.lineWidth=2;g.beginPath();g.arc(x+d*hash(i*3+1)*rx*.8,y+(hash(i*5)-.5)*ry*1.3,2+k*8,0,7);g.stroke()}
 this.drawDeadFish();
  }
  /** несколько мёртвых рыбок брюхом вверх: покачиваются на грязной воде */
  drawDeadFish(){
const o=this,d=o.side?-1:1;
for(let i=0;i<5;i++){
 const y=o.y+((i-2)*.3+(hash(i*9+2)-.5)*.14)*o.ry,x=water_(o.x+d*o.rx*(.28+hash(i*5+7)*.48)+Math.sin(S.t*.5+i*2)*4,y,20),
  k=.85+hash(i*3+1)*.4;
 g.save();g.translate(x,y+Math.sin(S.t*1.4+i*1.7)*1.5);g.rotate(hash(i*11)*6.28+Math.sin(S.t*.4+i)*.15);g.scale(k,k);
 oval(2,3,17,8,'rgba(20,14,4,.35)');
 const body=dy0=>{g.beginPath();g.moveTo(15,0);g.quadraticCurveTo(4,-9+dy0,-9,-2);g.lineTo(-17,-7);g.lineTo(-14,0);g.lineTo(-17,7);g.lineTo(-9,2);g.quadraticCurveTo(4,9,15,0);g.fill()};
 g.fillStyle='#c9cdb4';body(0);                                   // бледное брюхо
 g.fillStyle='#7d8a72';g.beginPath();g.moveTo(13,1);g.quadraticCurveTo(3,10,-9,2);g.quadraticCurveTo(2,4,13,1);g.fill(); // спинка сбоку
 g.strokeStyle='#2b2f24';g.lineWidth=1.4;g.beginPath();g.moveTo(6,-4);g.lineTo(10,0);g.moveTo(10,-4);g.lineTo(6,0);g.stroke(); // глаз крестиком
 g.restore()}
  }
  drawOverBank(){
const z=this;
 const {x,y,rx,ry}=z,d=z.side?-1:1,edge=z.side?W:0,len=Math.abs(x-edge)+14;
 g.fillStyle='#5b6166';g.fillRect(Math.min(edge,edge+d*len),y-19,len,38);g.fillStyle='#8a9298';g.fillRect(Math.min(edge,edge+d*len),y-19,len,9);
 oval(edge+d*len,y,9,21,'#3a3f43');oval(edge+d*len,y,5,14,'#4a3418');
 g.strokeStyle='#6f5522';g.lineWidth=12;g.beginPath();g.moveTo(edge+d*len,y+4);g.quadraticCurveTo(edge+d*(len+22),y+8+Math.sin(S.t*9)*2,edge+d*(len+28),y+30);g.stroke();
 for(let i=0;i<14;i++){const k=(S.t*.28+hash(i*11))%1,px=x+d*hash(i*13+2)*rx*.75+Math.sin(S.t*1.5+i)*14,py=y+(hash(i*17)-.5)*ry*1.4-k*80;oval(px,py,10+k*24,8+k*18,'rgba(160,200,60,'+(.32*(1-k))+')')}
 const sx=Math.max(48,Math.min(W-48,edge+d*40)),sy=y-ry+6,w=70,h=bio.width?w*bio.height/bio.width:62;
 if(bio.width)g.drawImage(bio,sx-w/2,sy-h/2,w,h);label('Toxic water',Math.max(56,Math.min(W-56,sx)),sy+h/2+16,true);
  }
}
