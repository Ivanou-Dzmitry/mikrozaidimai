// Отмель: песчаная коса от берега. Утка не плывёт, а идёт по дну; нырнуть тут некуда. Лиса может зайти следом.
/** точка на отмели (не на берегу) */
const inShallow=(o,x,y)=>((x-o.x)/o.rx)**2+((y-o.y)/o.ry)**2<1;
const shallowAt=(x,y)=>!onBank(x,y)&&S.list.some(o=>o.k==='shallow'&&inShallow(o,x,y));
class Shallow extends Entity {
  init(){this.side=Math.random()<.5?0:1;this.ry=rnd(100,165);this.part=rnd(.4,.55);this.rx=0}
  get dropBelow(){return 200}
  place(w){const L=edgeL(w),R=edgeR(w);this.x=this.side?W-R:L;this.rx=(W-L-R)*this.part}
  drawRiverbed(){
    const{x,y,rx,ry}=this;
    const blob=(k,col)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<28;i++){const a=i/28*Math.PI*2,q=k*(1+.08*Math.sin(a*4+rx)+.04*Math.sin(a*7));g.lineTo(x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q)}g.fill()};
    blob(1.12,'rgba(150,205,160,.28)');blob(.98,'rgba(224,196,92,.55)');blob(.8,'rgba(244,212,96,.6)');
    blob(.99,'rgba(40,130,200,.2)'); // синяя вода поверх жёлтого песка
    // камешки и рябь: видно, что тут по щиколотку
    const d=this.side?-1:1;
    for(let i=0;i<22;i++)oval(x+d*hash(i*3+1)*rx*.85,y+(hash(i*7+2)-.5)*ry*1.5,3+i%3*2,2+i%3,i%2?'rgba(150,124,56,.55)':'rgba(255,236,160,.75)');
    g.strokeStyle='rgba(235,250,255,.35)';g.lineWidth=1.6;
    for(let i=0;i<8;i++){const px=x+d*hash(i*11+5)*rx*.8,py=y+(hash(i*5+9)-.5)*ry*1.3+Math.sin(S.t*1.3+i)*3;g.beginPath();g.moveTo(px-14,py);g.quadraticCurveTo(px,py-6,px+14,py);g.stroke()}
    label('Shallows',Math.max(48,Math.min(W-48,x+d*rx*.5)),y+ry*.72)
  }
}
