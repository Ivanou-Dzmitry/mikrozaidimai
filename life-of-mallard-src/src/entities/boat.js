// Городская лодка: идёт навстречу, расталкивает лёд. Под ней можно только пронырнуть.
const BW=108,BH=268;
function boatHit(o,x,y,pad){const rel=(y-o.y)/(BH/2);if(rel<-1.08||rel>1.08)return false;const hw=BW/2*(rel>.3?1-(rel-.3):1);return Math.abs(x-o.x)<hw+pad}
/** Лодка шириной около трети канала. */
class Boat extends Entity {
  init(){
const o=this;
{o.y=-190;o.side=Math.random()<.5?0:1;o.cd=0}
  }
  get dropBelow(){return 420}
  place(w){
const o=this;
o.x=o.side?W-edgeR(w)-BW/2-8:edgeL(w)+BW/2+8
  }
  behave(dt){
const o=this;
this.move(dt);o.mcd=Math.max(0,(o.mcd||0)-dt);const p=matePos();if(p&&!o.mcd&&boatHit(o,p.x,p.y,18)){o.mcd=2.5;mateHurt(DAMAGE.boat,'The boat hit her!')}
  }
  move(dt){
const o=this;
o.y+=75*dt;o.cd=Math.max(0,o.cd-dt);const dir=o.side?-1:1;
 for(const q of S.list)if((q.k==='floe'||q.k==='log'||(q.k==='kid'&&!q.ashore))&&boatHit(o,q.x,q.y,q.r||22))q.x+=dir*220*dt;
 if(S.dive<=0&&!S.fly&&!S.isle&&boatHit(o,S.x,dy(),18)){if(!o.cd){o.cd=2.5;if(!S.relax){damage(DAMAGE.boat);hurt(1.5);say('The boat hit you!')}}S.x+=dir*260*dt;S.tx=S.x}
  }
  drawWake(){ // шлейф как у утки, только шире и длиннее: плавные линии и пузырьки за кормой
const o=this,stern=o.y-BH/2+34,len=340;g.lineCap=g.lineJoin='round';
const fade=al=>{const q=g.createLinearGradient(0,stern,0,stern-len);q.addColorStop(0,'rgba(235,250,255,'+al+')');q.addColorStop(.55,'rgba(235,250,255,'+al*.55+')');q.addColorStop(1,'rgba(235,250,255,0)');return q};
// k: 0 у кормы, 1 в конце следа; волна бежит назад
const side=(k,s,w)=>[o.x+s*(BW*.3+k*78)*w+Math.sin(k*11-S.t*3.2+s)*7*k,stern-k*len];
const path=(s,w)=>{for(let i=0;i<=28;i++)g.lineTo(...side(i/28,s,w))};
g.fillStyle=fade(.17);g.beginPath();path(-1,.75);for(let i=28;i>=0;i--)g.lineTo(...side(i/28,1,.75));g.fill();
g.strokeStyle=fade(.6);for(const s of[-1,1]){g.lineWidth=5;g.beginPath();path(s,1);g.stroke();g.lineWidth=2;g.beginPath();path(s,1.34);g.stroke()}
for(let i=0;i<34;i++){const run=S.t*(.45+hash(i*5)*.35)+hash(i*3),k=run%1,n=Math.floor(run)*34+i,
  x=o.x+(hash(n*9)-.5)*BW*(.5+k*1.1),y=stern-6-k*len*(.45+hash(n+4)*.4),r=(2+hash(n*7)*5)*(1-k*.45),al=(1-k)*(.5+hash(n+8)*.4);
  oval(x,y,r,r,'rgba(235,250,255,'+al*.35+')');g.strokeStyle='rgba(255,255,255,'+al+')';g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,7);g.stroke()}
g.lineCap='butt';g.lineJoin='miter'
  }
  drawBoat(){
const o=this;
oval(o.x+6,o.y+14,BW*.5,BH*.48,'rgba(10,40,60,.28)');if(boatPic.width)g.drawImage(boatPic,o.x-BW/2,o.y-BH/2+Math.sin(S.t*2.2)*1.5,BW,BH)
  }
}
