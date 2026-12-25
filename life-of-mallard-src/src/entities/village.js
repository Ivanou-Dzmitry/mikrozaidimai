// Деревня: лодочные мостки (вместо брёвен) и кот на берегу.
/** мостки: преграда, как бревно (поднырнуть или перелететь), только короче и с привязанной лодкой */
class Pier extends Log {
  init(){super.init();this.part=rnd(.32,.44)}
  drawFloating(){
    const{y,x0,x1}=this,d=this.side?-1:1,a=Math.min(x0,x1),b=Math.max(x0,x1),bx=x1-d*34;
    // лодка у мостков
    oval(bx,y+40,44,17,'rgba(4,28,45,.3)');oval(bx,y+34,42,16,'#8a4f2c');oval(bx,y+32,34,10,'#c98a54');g.fillStyle='#6e3d20';g.fillRect(bx-6,y+23,12,19);
    g.strokeStyle='#e8d8b0';g.lineWidth=2;g.beginPath();g.moveTo(bx+d*30,y+28);g.lineTo(x1-d*4,y+14);g.stroke();
    // сваи и настил
    g.fillStyle='rgba(4,28,45,.3)';g.fillRect(a,y+10,b-a,16);
    for(let x=x1-d*8;d>0?x>a+10:x<b-10;x-=d*44)for(const k of[-1,1])oval(x,y+k*18,6,6,'#5d3f24');
    g.fillStyle='#a9774a';g.fillRect(a,y-17,b-a,34);
    g.strokeStyle='#6e4a2a';g.lineWidth=2;g.beginPath();for(let x=a+12;x<b;x+=14){g.moveTo(x,y-17);g.lineTo(x,y+17)}g.stroke();
    g.fillStyle='#f4fbff';g.fillRect(a,y-18,b-a,4);
    label('Pier',Math.max(30,Math.min(W-30,x1-d*24)),y-26)
  }
}
/** Деревенский кот: ловит утят с берега. Долго прицеливается. */
class Cat extends Hunter {
  get name(){return'Cat'} get see(){return 115} get reach(){return 100} get speed(){return 300} get warnT(){return 1} get duckToo(){return false} get cry(){return'fox'}
  body(x,y,out){
    const a=this.st!=='sit'?this.a:(this.side?-1.1:1.1)+Math.sin(S.t*.5+this.side)*.2,wag=Math.sin(S.t*(this.st==='warn'?10:2))*.5;
    oval(x+4,y+7,14,24,'rgba(10,40,60,.28)');
    g.save();g.translate(x,y);g.rotate(a);g.scale(1,this.st==='strike'?1.2:1);
    g.strokeStyle='#8b8f99';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(0,18);g.quadraticCurveTo(wag*26,34,wag*30+6,46);g.stroke();g.lineCap='butt';
    for(const k of[-1,1]){oval(k*11,this.st==='strike'?-24:-10,4,8,'#f4f1ea');oval(k*11,14,4,8,'#f4f1ea')}
    oval(0,3,12,20,'#8b8f99');g.strokeStyle='#666b76';g.lineWidth=2.5;g.beginPath();for(const k of[-4,4,12]){g.moveTo(-9,k);g.lineTo(9,k)}g.stroke();
    for(const k of[-1,1]){g.fillStyle='#8b8f99';g.beginPath();g.moveTo(k*4,-28);g.lineTo(k*12,-37);g.lineTo(k*12,-21);g.fill()}
    oval(0,-22,11,10,'#9aa0aa');for(const k of[-1,1]){oval(k*4.5,-25,2.6,3,'#c9e86a');oval(k*4.5,-25,1,2.6,'#1c130d')}
    oval(0,-31,2.2,1.6,'#f29a9a');g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();for(const k of[-1,1])for(const j of[-2,3]){g.moveTo(k*4,-29);g.lineTo(k*17,-29+j)}g.stroke();
    g.restore()
  }
}
