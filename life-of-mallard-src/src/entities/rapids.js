// Порог: маленький водопад поперёк всей реки. Вброд вчетверо медленнее, а сил уходит вдвое меньше, чем на перелёт.
const RAPIDS={h:120,twin:.5,gap:300,cost:20,speed:.25,apart:230,fish:500}; // fish: щуке и сому рядом с порогом не место
/** порог, в котором сейчас утка (берегом его тоже не обойти: там валуны) */
const rapidsAt=()=>S.list.find(o=>o.k==='rapids'&&Math.abs(dy()-o.y)<RAPIDS.h/2);
/** иногда порогов два подряд: второй выше по реке, между ними короткая тихая вода (gap - от середины до середины) */
function twinRapids(o){
  const t=make('rapids');t.y=o.y-RAPIDS.gap;
  const end=q=>q.k==='sheet'||q.k==='fork'?q.y+q.h:q.y+(q.ry||0),top=q=>q.k==='sheet'||q.k==='fork'?q.y:q.y-(q.ry||0),
    loose=['floe','food','snack','tuft','stump','hat','rock'];
  if(S.list.some(q=>q!==o&&!loose.includes(q.k)&&end(q)>t.y-RAPIDS.apart&&top(q)<t.y+RAPIDS.h))return;
  S.list=S.list.filter(q=>!(loose.includes(q.k)&&Math.abs(q.y-t.y)<RAPIDS.h));
  t.place(S.d-t.y);S.list.push(t)}
class Rapids extends Entity {
  init(){this.y=-150;this.in=false}
  get dropBelow(){return 200}
  place(w){const L=edgeL(w),R=edgeR(w);this.x=(L+W-R)/2}
  interact(dt,y){
    const inside=rapidsAt()===this;
    if(inside&&!this.in){sfx('dive');splash(S.x,y,1);say('Rapids! Stay in the smooth lane')}
    this.in=inside}
  /** вода срывается с уступа: тёмная кромка выше, белая пена ниже, всё бурлит */
  drawRapids(){
    const{y}=this,h=RAPIDS.h,top=y-h/2,lip=x=>Math.sin(x*.035)*7+Math.sin(x*.013+2)*6;
    // гладкий язык воды перед уступом
    const s=g.createLinearGradient(0,top-50,0,top);s.addColorStop(0,'rgba(120,205,232,0)');s.addColorStop(1,'rgba(150,220,240,.55)');g.fillStyle=s;g.fillRect(0,top-50,W,56);
    // пенный котёл
    const f=g.createLinearGradient(0,top,0,y+h/2+24);f.addColorStop(0,'rgba(236,250,255,.92)');f.addColorStop(.45,'rgba(170,220,236,.62)');f.addColorStop(1,'rgba(150,210,232,0)');
    g.fillStyle=f;g.beginPath();g.moveTo(0,top+lip(0));for(let x=0;x<=W;x+=15)g.lineTo(x,top+lip(x));g.lineTo(W,y+h/2+24);g.lineTo(0,y+h/2+24);g.fill();
    g.lineCap='round';
    for(let i=0;i<46;i++){const k=(S.t*1.4+hash(i))%1,x=hash(i*5+1)*W;g.strokeStyle='rgba(255,255,255,'+(.85*(1-k))+')';g.lineWidth=2+hash(i*3)*3;
      g.beginPath();g.moveTo(x,top+lip(x)+k*h*.6);g.lineTo(x+Math.sin(i+S.t*3)*3,top+lip(x)+k*h*.6+10+k*14);g.stroke()}
    for(let i=0;i<60;i++){const k=(S.t*.8+hash(i*7))%1,x=hash(i*11+3)*W+Math.sin(S.t*2+i)*6;oval(x,top+h*.3+k*h*.75,2+(1-k)*7*hash(i*2+1),1.5+(1-k)*5*hash(i*2+1),'rgba(255,255,255,'+(.8*(1-k))+')')}
    // кромка уступа
    g.strokeStyle='rgba(6,48,76,.55)';g.lineWidth=5;g.beginPath();for(let x=0;x<=W;x+=15)x?g.lineTo(x,top+lip(x)-4):g.moveTo(x,top+lip(x)-4);g.stroke();
    g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=4;g.beginPath();for(let x=0;x<=W;x+=15)x?g.lineTo(x,top+lip(x)+1):g.moveTo(x,top+lip(x)+1);g.stroke();
    g.lineCap='butt';
    laneFalls(y)}
  /** мокрые серые валуны: у берегов и пара в струе */
  drawRocks(){
    const{y}=this,w=S.d-y,L=edgeL(w),R=W-edgeR(w);
    const snow=S.snow>.5?'snow':undefined;
    // на берегу по два-три валуна разного размера, целиком внутри поля: край их не режет
    for(const side of[0,1]){const e=side?W-R:L;
      [20,34,26].forEach((base,i)=>{const h=k=>hash(Math.round(w)+i*17+side*5+k),r=base*(.85+h(1)*.3),min=r*1.2,max=e-r*.7;if(max<min)return;
        const x=min+h(2)*(max-min);rockArt(side?W-x:x,y+(i-1)*44+(h(3)-.5)*12,r,snow)})}
    // в струе камни разные и стоят неровно
    const turn=Math.floor(hash(Math.round(w))*3);
    for(let i=0;i<3;i++){const h=k=>hash(Math.round(w)*3+i*13+k);
      waterStone(L+(R-L)*([.12,.4,.74][i]+h(1)*.14),y-RAPIDS.h*.4+(h(2)-.5)*36,[15,27,20][(i+turn)%3]*(.9+h(3)*.2))}
    label('Rapids',Math.max(40,Math.min(W-40,this.x)),y+RAPIDS.h/2+22)}
}
