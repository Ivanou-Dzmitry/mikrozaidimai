// Нефтяное пятно: неживой враг городского канала. Плывёт по течению на утку, медленно переливается формой.
const OIL={speed:34,damage:7}; // своё движение вниз по реке (px/с) и урон в секунду
class Oil extends Entity {
  init(){this.y=-150;this.x=rnd(150,W-150);this.r=rnd(70,100);this.ph=rnd(0,9)}
  get dropBelow(){return 200}
  place(w){this.x=water_(this.x,this.y,this.r*.8)}
  /** радиус по направлению a: несколько медленных волн, как у мыльного пузыря */
  rad(a){const t=S.t+this.ph;return this.r*(1+.17*Math.sin(2*a+t*.7)+.12*Math.sin(3*a-t*.9)+.07*Math.sin(5*a+t*1.3))}
  inside(x,y){const dx=x-this.x,my=(y-this.y)/.8;return Math.hypot(dx,my)<this.rad(Math.atan2(my,dx))*.92}
  behave(dt){
    if(this.y>-this.r)this.y+=OIL.speed*dt;
    // чуть подтягивается к утке: надо уходить в сторону заранее
    if(this.y<dy())this.x+=Math.max(-14,Math.min(14,S.x-this.x))*dt;
    this.x=water_(this.x,this.y,this.r*.6)}
  hitDuck(dt,y){
    const bad=!S.fly&&S.dive<=0&&!S.relax&&this.inside(S.x,y);
    if(bad){damage(OIL.damage*dt,0);hurt(.25);if(!this.touched){say('Oil! Swim away');this.touched=1}}else this.touched=0}
  hitMate(dt){const p=matePos();if(p&&this.inside(p.x,p.y))mateHurt(OIL.damage*dt,S.mhurt>0?null:'She is in the oil!')}
  drawOil(){
    const o=this,path=k=>{g.beginPath();for(let i=0;i<40;i++){const a=i/40*Math.PI*2,r=o.rad(a)*k;g.lineTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r*.8)}g.closePath()};
    path(1.08);g.fillStyle='rgba(30,26,34,.3)';g.fill();
    path(1);g.fillStyle='rgba(28,24,30,.82)';g.fill();
    // приглушённая радужная плёнка: переливается, но не ярче корма
    g.lineWidth=5;['rgba(150,110,170,.55)','rgba(90,150,150,.5)','rgba(170,150,95,.45)'].forEach((c,i)=>{path(.86-i*.17+.03*Math.sin(S.t*.8+i*2));g.strokeStyle=c;g.stroke()});
    oval(o.x-o.r*.3+Math.sin(S.t*.5)*8,o.y-o.r*.28,o.r*.22,o.r*.09,'rgba(220,228,240,.28)');
    label('Oil',o.x,o.y+o.r*.8+18)
  }
}
