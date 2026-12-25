// Порог: маленький водопад поперёк всей реки. Вброд вчетверо медленнее, а сил уходит столько же, сколько на перелёт.
const RAPIDS={h:120,speed:.25,apart:230,fish:500}; // fish: щуке и сому рядом с порогом не место
/** порог, в котором сейчас утка (берегом его тоже не обойти: там валуны) */
const rapidsAt=()=>S.list.find(o=>o.k==='rapids'&&Math.abs(dy()-o.y)<RAPIDS.h/2);
class Rapids extends Entity {
  init(){this.y=-150;this.in=false}
  get dropBelow(){return 200}
  place(w){const L=edgeL(w),R=edgeR(w);this.x=(L+W-R)/2}
  interact(dt,y){
    const inside=rapidsAt()===this;
    if(inside&&!this.in){sfx('dive');splash(S.x,y,1);say('Rapids! Push hard or fly over')}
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
    g.lineCap='butt'}
  /** мокрые серые валуны: у берегов и пара в струе */
  drawRocks(){
    const{y}=this,w=S.d-y,L=edgeL(w),R=W-edgeR(w);
    const rock=(x,yy,r,i)=>{oval(x+3,yy+r*.4,r*1.15,r*.7,'rgba(4,28,45,.3)');oval(x,yy,r,r*.72,'#6d7780');oval(x-r*.15,yy-r*.2,r*.62,r*.36,'#8f999f');
      g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2.5;g.beginPath();g.ellipse(x,yy+r*.25,r*1.15+Math.sin(S.t*5+i)*2,r*.72,0,.2,2.9);g.stroke()};
    for(let i=0;i<9;i++){const side=i%2,x=side?R+4+hash(i)*(W-R-12):L-4-hash(i)*(L-12);rock(x,y+(hash(i*3+1)-.5)*RAPIDS.h*.9,15+hash(i*7)*12,i)}
    for(let i=0;i<3;i++)rock(L+(R-L)*(.2+i*.3+hash(i+w)*.08),y-RAPIDS.h*.42+hash(i*13)*14,9+hash(i*5)*5,i+9);
    label('Rapids',Math.max(40,Math.min(W-40,this.x)),y+RAPIDS.h/2+22)}
}
