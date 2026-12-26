// Отрисовка мира: слои снизу вверх.
/** вызывает один метод отрисовки у всех объектов, у которых он есть */
const layer=name=>{for(const o of S.list)o[name]?.()};
/** старые голые ветви над болотом и дикой рекой: тёмные, с крючковатыми сучьями, как лапы.
    Комель всегда за краем экрана; near - во сколько раз ветви «ближе к глазам», чем вода (параллакс) */
const BOUGH={gap:430,w:400,h:340,near:1.3,cache:[],perch:[]};
function boughImage(n,shadow){
 const key=n+(shadow?'s':'');if(BOUGH.cache[key])return BOUGH.cache[key];
 const c=document.createElement('canvas');c.width=BOUGH.w*2;c.height=BOUGH.h*2;const k=c.getContext('2d');k.scale(2,2);k.lineCap='round';k.lineJoin='round';
 let seed=n*97+13;const R=(a,b)=>a+(b-a)*((seed=(seed*16807)%2147483647)/2147483647),segs=[];
 const limb=(x,y,a,len,w,deep,curl)=>{const steps=deep?4:7;for(let i=0;i<steps;i++){
   a+=curl+R(-.2,.2);const nx=x+Math.cos(a)*len/steps,ny=y+Math.sin(a)*len/steps,nw=w*(deep?.72:.85);
   segs.push([x,y,nx,ny,w]);x=nx;y=ny;w=nw;
   const side=(i+deep)%2?1:-1;
   if(deep<2&&i>0&&w>1.5)limb(x,y,a+side*R(.6,1.1),len*R(.34,.55),w*.7,deep+1,-side*R(.12,.3))}};
 limb(0,200,-.2,370,34,0,-.015);
 // где сидеть сове: сверху на толстой части главного сука
 const main=segs.slice(0,60).filter(q=>q[4]>10),spot=main[Math.min(main.length-1,8)];BOUGH.perch[n]=[spot[0],spot[1]-spot[4]*.4];
 const line=(color,dw,dy,min=0)=>{k.strokeStyle=color;for(const[x1,y1,x2,y2,w]of segs){if(w<min)continue;k.lineWidth=Math.max(1.3,w*dw);k.beginPath();k.moveTo(x1,y1+dy*w);k.lineTo(x2,y2+dy*w);k.stroke()}};
 if(shadow)line('#030b12',1.1,0);
 else{line('#1d181a',1,0);line('#332a2b',.55,-.14);line('rgba(196,212,224,.55)',.18,-.45,7)}
 return BOUGH.cache[key]=c;
}
/** сова на суку (префаб owl): сидит тихо, иногда моргает и провожает утку взглядом; (x, y) - лапы */
function drawOwl(x,y,t,look){
 g.save();g.translate(x,y);g.rotate(Math.sin(t*.9)*.03);
 creatureArt('owl',{action:t%4.3<.16||t%11.7<.14,look},y%7);
 g.restore();
}
/** ветка номер i: где она на реке, есть ли она здесь вообще */
function boughAt(i){
 const h=Math.abs(Math.sin(i*12.9898)*43758.5453)%1,w=i*BOUGH.gap+h*150,free=q=>['wild','swamp'].includes(zoneAt(q));
 return{h,w,on:w>=400&&free(w-380)&&free(w)&&free(w+380)&&!(zoneAt(w)==='wild'&&h<.35)}
}
/** сова одна на локацию: садится на вторую ветку участка (или на единственную) */
function owlBough(i){
 const zone=zoneAt(boughAt(i).w),same=j=>zoneAt(boughAt(j).w)===zone;
 let first=i;while(first>0&&same(first-1))first--;
 const list=[];for(let j=first;same(j)&&list.length<2;j++)if(boughAt(j).on)list.push(j);
 return i===list[list.length-1]
}
/** ветви висят над водой выше всего; тень лежит на воде */
function boughs(shadow){
 for(let i=Math.floor((S.d-H-500)/BOUGH.gap);i<=Math.floor((S.d+500)/BOUGH.gap);i++){
  const{h,w,on}=boughAt(i);if(!on)continue;
  const par=shadow?1:BOUGH.near,y=H/2+(S.d-w-H/2)*par,right=i%2!==0,s=1.15+h*.45,bx=right?W+70+Math.min(OX,130):-70-Math.min(OX,130);
  if(y<-450||y>H+450)continue;
  g.save();g.translate(bx+(shadow?(right?-20:20):0),y+(shadow?34:0));g.scale(right?-s:s,s);g.rotate(Math.sin(S.t*.7+i)*.016);
  g.globalAlpha=shadow?.24:1;g.drawImage(boughImage(Math.abs(i)%5,shadow),0,-200,BOUGH.w,BOUGH.h);
  // сова сидит не на каждой ветке; зеркалить её не нужно, поэтому взгляд переворачивается вместе с веткой
  if(!shadow&&owlBough(i)){const[px,py]=BOUGH.perch[Math.abs(i)%5],sx=bx+(right?-px:px)*s;
   drawOwl(px,py-200,S.t+h*9,Math.max(-1,Math.min(1,(S.x-sx)/150))*(right?-1:1))}
  g.restore();
 }
}
function draw(){
 water();
 {const k=driftAt(S.d-H/2);if(k>0){g.fillStyle=`rgba(62,78,96,${.45*k})`;fillAll()}} // ледоход: вода серо-синяя
 drawMurk();              // мутные участки: дна не видно
 layer('drawRiverbed');   // корм на дне
 layer('drawShoal');      // тени рыбок у удочек
 layer('drawIce');        // ледяные поля
 drawCurrent();           // быстрые полоски в узких местах
 layer('drawToxic');
 layer('drawOil');       // нефтяные пятна
 layer('drawWhirl');     // воронки
 layer('drawRapids');    // пена порога
 layer('drawFishBody');
 layer('drawWake');       // шлейф лодки
 banks();
 snowCover();
 layer('drawRocks');     // валуны поверх берега
 layer('drawMounds');     // корм под снегом
 layer('drawOverBank');   // трубы и знаки
 layer('drawIsland');
 boughs(true);            // тени ветвей на воде
 layer('drawFloating');   // льдины, брёвна, ждущие
 layer('drawKid');        // ждущие утята - выше льдин
 layer('drawNest');
 layer('drawSnack');
 layer('drawLabels');
 layer('drawLine');       // удочки
 layer('drawFishLabel');
 prints();
 layer('drawPair');
 if(S.dive<=0)layer('drawBoat');
 duck();
 layer('drawHunter');    // чайка и лиса: выпад виден поверх утки
 // когда утка нырнула под лодку, лодка поверх
 if(S.dive>0)for(const o of S.list)if(o.k==='boat'){g.globalAlpha=boatHit(o,S.x,dy(),18)?.75:1;o.drawBoat();g.globalAlpha=1}
 // когда утка нырнула под бревно, бревно поверх
 if(S.dive>0&&S.under)for(const o of S.list)if(o.beam)o.drawFloating();
 layer('drawSteam');    // пар над стоками
 layer('drawBridge');
 sideLand();              // поля широкого экрана
 boughs(false);           // голые ветви над болотом
 mist();                  // туман
 weatherFx();
 drawOverlays();
}
/** рядом с уткой: молния и растущее число, пока ест (и чуть после) */
function drawEnergyBoost(){
 const eating=S.dive>0&&S.eat&&S.gain!==undefined,b=S.boost;if(!eating&&!(b&&b.t>0))return;
 const q=eating?Math.min(1,1-S.dive/S.dur):1,net=eating?Math.max(0,S.gain-S.cost):b.n,n=Math.round(eating?net*q:b.n),full=net<1;
 const x=S.x>W-150?S.x-70:S.x+70,y=dy()-18-(eating?0:(1.1-b.t)*34),pop=1+(eating?.12*Math.abs(Math.sin(S.t*16)):Math.max(0,b.t-.85));
 g.save();g.globalAlpha=eating?1:Math.min(1,b.t*2);g.translate(x,y);g.scale(pop,pop);
 card(-36,-19,72,38,19);boltIcon(-19,0,'#ffd23f');
 g.fillStyle='#d98a00';g.font='800 '+(full?14:20)+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.fillText(full?'MAX':'+'+n,8,full?5:7);
 g.restore();
 // искры летят от утки к значку
 if(eating)for(let i=0;i<5;i++){const k=(S.t*2.4+i/5)%1;g.globalAlpha=1-k*.6;oval(S.x+(x-S.x)*k,dy()+(y-dy())*k-Math.sin(k*Math.PI)*(14+i*5),3.5,3.5,'#ffd23f')}
 g.globalAlpha=1}
/** красные значки потерь: с другой стороны от прибавки, опускаются и тают */
function drawLosses(){
 let row=0;
 for(const k of['hp','energy','mate']){const b=S.loss?.[k];if(!b||b.t<=0||b.n<.5)continue;
  const mate=k==='mate'?matePos():null;if(k==='mate'&&!mate)continue;
  const at=mate||{x:S.x,y:dy()},side=S.x>W-150?1:-1,x=Math.max(40,Math.min(W-40,at.x+side*68)),y=at.y+22+(mate?0:row++*42)+(1.2-b.t)*16,pop=1+Math.max(0,b.t-.95)*.8;
  g.save();g.globalAlpha=Math.min(1,b.t*2);g.translate(x,y);g.scale(pop,pop);
  card(-36,-19,72,38,19,'#ffd9d4');
  if(k==='energy')boltIcon(-19,0,'#ffd23f');else heartIcon(-19,0,k==='mate'?'#f08bb4':'#ff5a52');
  g.fillStyle='#c22f27';g.font='800 19px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.fillText('−'+Math.round(b.n),9,7);g.restore()}
}
/** поверх мира: значок энергии, красные и зелёные вспышки, надписи */
function drawOverlays(){
 drawSplashes();
  drawEnergyBoost();
 drawLosses();
 if(S.bad&&S.mode==='play'){g.fillStyle='rgba(120,150,20,'+(.18+.08*Math.sin(S.t*6))+')';fillAll()}
 if(S.hurt>0&&S.mode==='play'){const a=Math.min(1,S.hurt*2)*(.55+.2*Math.sin(S.t*16)),v=g.createRadialGradient(W/2,H/2,W*.35,W/2,H/2,H*.62);v.addColorStop(0,'rgba(220,20,10,0)');v.addColorStop(1,'rgba(220,20,10,'+a+')');g.fillStyle=v;fillAll()}
 for(const p of S.pop){g.globalAlpha=Math.min(1,p.a);g.fillStyle='#fff3b0';g.font='600 20px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.fillText(p.t,Math.max(150,Math.min(W-150,p.x)),p.y);g.globalAlpha=1}
}
