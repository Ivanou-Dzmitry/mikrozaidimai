// Ржавая машина на дне городского канала: крыша торчит из воды, вокруг неё маслянистое пятно.
const WRECK={len:232,damage:4}; // длина кузова (лежит поперёк и перекрывает полканала) и урон в секунду от грязной воды вокруг
class Wreck extends Oil {
  init(){this.side=Math.random()<.5?0:1;this.x=this.side?W-176:176;this.y=-260;this.r=128;this.ph=rnd(0,9);this.a=1;this.rot=(Math.random()<.5?1:-1)*Math.PI/2+rnd(-.28,.28)}
  place(w){}
  get tag(){return''}
  get cw(){return WRECK.len*(wreckPic.width?wreckPic.width/wreckPic.height:.46)}
  behave(){} // не плывёт: лежит на дне
  hitDuck(dt,y){
    if(S.fly||S.dive>0)return;
    // кузов твёрдый: пока утка на нём, её сносит к свободной половине канала (считаем в осях самой машины)
    const c=Math.cos(this.rot),s=Math.sin(this.rot),dx=S.x-this.x,dy_=y-this.y,u=dx*c+dy_*s,v=dy_*c-dx*s;
    if(Math.abs(u)<this.cw/2+14&&Math.abs(v)<WRECK.len/2+14){S.x+=(this.side?-1:1)*320*dt;S.tx=S.x}
    const bad=!S.relax&&this.inside(S.x,y);
    if(bad){damage(WRECK.damage*dt,0);hurt(.25);if(!this.touched){say('Dirty water around the old car');this.touched=1}}else this.touched=0}
  hitMate(dt){const p=matePos();if(p&&this.inside(p.x,p.y))mateHurt(WRECK.damage*dt,S.mhurt>0?null:'She is in dirty water!')}
  drawOil(){
    super.drawOil();if(!wreckPic.width)return;
    const w=this.cw,h=WRECK.len;
    g.save();g.translate(this.x,this.y);g.rotate(this.rot);
    g.globalAlpha=.92;g.drawImage(wreckPic,-w/2,-h/2,w,h);g.globalAlpha=1;
    g.strokeStyle='rgba(190,215,230,.45)';g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,w*.6+Math.sin(S.t*2)*2,h*.53+Math.sin(S.t*2)*2,0,0,Math.PI*2);g.stroke();
    g.restore();
    label('Old car',this.x,this.y+w/2+44)
  }
}
