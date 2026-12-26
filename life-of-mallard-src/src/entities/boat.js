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
  drawWake(){
const o=this;
const stern=o.y-BH/2+14,bow=o.y+BH/2-40;g.lineCap='round';
 for(const s of[-1,1]){for(let i=0;i<9;i++){const k=(S.t*.9+i/9)%1;g.strokeStyle='rgba(235,250,255,'+(.75*(1-k))+')';g.lineWidth=3+7*k;g.beginPath();g.moveTo(o.x+s*(BW*.42+k*70),bow-k*330);g.lineTo(o.x+s*(BW*.42+k*70+12),bow-k*330-34);g.stroke()}}
 for(let i=0;i<22;i++){const k=(S.t*1.3+i/22)%1;oval(o.x+(hash(i*9)-.5)*(50+90*k),stern-k*190,5+12*k,4+9*k,'rgba(245,253,255,'+(.7*(1-k))+')')}
  }
  drawBoat(){
const o=this;
oval(o.x+6,o.y+14,BW*.5,BH*.48,'rgba(10,40,60,.28)');if(boatPic.width)g.drawImage(boatPic,o.x-BW/2,o.y-BH/2+Math.sin(S.t*2.2)*1.5,BW,BH)
  }
}
