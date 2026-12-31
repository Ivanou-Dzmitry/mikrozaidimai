// Отрисовка мира: слои снизу вверх.
/** вызывает один метод отрисовки у всех объектов, у которых он есть */
const layer=name=>{for(const o of S.list)o[name]?.()};
/** старые голые ветви над болотом и дикой рекой: тёмные, с крючковатыми сучьями, как лапы.
    Комель всегда за краем экрана; near - во сколько раз ветви «ближе к глазам», чем вода (параллакс) */
const BOUGH={gap:430,w:400,h:340,near:1.3,cache:[],perch:[]};
/* форма по эскизу игрока: изогнутый ствол с длинным голым комлем и несколько редких веток вразбежку.
   Каждая ветка: ширина у основания и точки [x,y] от комля (0,0) */
const LIMBS=[
 [34,[0,0],[60,-16],[112,-52],[170,-58],[226,-78],[282,-98],[332,-106],[386,-128]], // ствол
 [11,[112,-52],[122,-92],[108,-120],[120,-146]],   [5,[122,-92],[148,-108]],
 [9,[74,-24],[108,2],[142,4],[170,20]],            [4,[142,4],[160,-8]],
 [12,[170,-58],[222,-40],[264,-46],[306,-24],[344,-26],[374,-8]],
 [6,[264,-46],[292,-64],[322,-64]],                [4.5,[306,-24],[318,-2],[338,8]],
 [8,[226,-78],[244,-110],[278,-128],[292,-156]],   [4,[278,-128],[312,-134]],
 [4.5,[332,-106],[354,-92],[382,-92]],             [5,[282,-98],[300,-124],[328,-136]]];
/** рисует набор отрезков ветки: тёмная сторона, кора и приглушённая светлая жила */
function boughStrokes(k,segs,shadow){
 const line=(color,dw,dy,min=0)=>{k.strokeStyle=color;for(const[x1,y1,x2,y2,w]of segs){if(w<min)continue;k.lineWidth=Math.max(1.3,w*dw);k.beginPath();k.moveTo(x1,y1+dy*w);k.lineTo(x2,y2+dy*w);k.stroke()}};
 if(shadow)line('#030b12',1.1,0);
 else{line('#241a17',1,0);line('#47362d',.6,-.12);line('rgba(150,116,86,.8)',.2,-.24,5)}
}
function boughImage(n,shadow){
 const key=n+(shadow?'s':'');if(BOUGH.cache[key])return BOUGH.cache[key];
 const c=document.createElement('canvas');c.width=BOUGH.w*2;c.height=BOUGH.h*2;const k=c.getContext('2d');k.scale(2,2);k.lineCap='round';k.lineJoin='round';
 let seed=n*97+13;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,segs=[],drop=[[1,2],[3,4],[8,9],[6],[]][n];
 const moved={}; // точка крепления сдвигается вместе с родительской веткой
 LIMBS.forEach(([w0,...p],li)=>{
  if(drop.includes(li))return; // веточки уходят вместе со своим суком // у разных деревьев не хватает разных веток
  const q=p.map(([x,y],i)=>{const id=x+','+y;return moved[id]||(moved[id]=i&&x?[x+(R()-.5)*9,y+200+(R()-.5)*9]:[x,y+200])});
  const N=q.length-1,at=t=>{const i=Math.min(N-1,Math.floor(t)),u=t-i,a=q[Math.max(0,i-1)],b=q[i],d=q[i+1],e=q[Math.min(N,i+2)];
   return[0,1].map(j=>.5*(2*b[j]+(d[j]-a[j])*u+(2*a[j]-5*b[j]+4*d[j]-e[j])*u*u+(3*b[j]-a[j]-3*d[j]+e[j])*u*u*u))}; // плавный изгиб
  for(let i=0;i<N*5;i++){const[x1,y1]=at(i/5),[x2,y2]=at((i+1)/5);segs.push([x1,y1,x2,y2,w0+(1.2-w0)*Math.pow(i/(N*5),.9)])}
 });
 BOUGH.perch[n]=[138,200-56-10]; // где сидеть сове: сверху на толстой части ствола
 boughStrokes(k,segs,shadow);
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
  g.globalAlpha=shadow?.24:1;
  // комель тянется за край экрана, как бы широк он ни был (iPad, компьютер)
  const L=(OX+120)/s;g.lineCap='butt';boughStrokes(g,[[-L,L*.22,1,0,35]],shadow);g.lineCap='round';
  g.drawImage(boughImage(Math.abs(i)%5,shadow),0,-200,BOUGH.w,BOUGH.h);
  // сова сидит не на каждой ветке; зеркалить её не нужно, поэтому взгляд переворачивается вместе с веткой
  if(!shadow&&owlBough(i)){const[px,py]=BOUGH.perch[Math.abs(i)%5],sx=bx+(right?-px:px)*s;
   drawOwl(px,py-200,S.t+h*9,Math.max(-1,Math.min(1,(S.x-sx)/150))*(right?-1:1))}
  g.restore();
 }
}
/** цвет воды в городском канале: цвет и плотность серого слоя */
const CITYWATER=['42,50,60',.82];
function draw(){
 water();
 {const k=driftAt(S.d-H/2);if(k>0){g.fillStyle=`rgba(62,78,96,${.45*k})`;fillAll()}} // ледоход: вода серо-синяя
 {const k=townAt(S.d-H/2);if(k>0){const[c,q]=CITYWATER;g.fillStyle=`rgba(${c},${q*k})`;fillAll()}} // город: зимняя тёмно-серая вода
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
 layer('drawCap');        // зубчатый край снежного поля: закрывает стыки берегов
 houses();                // дома поверх выпавшего снега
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
 sideLand();              // поля широкого экрана
 // боковые поля рисуются позже: стык снежного поля там нужно повторить
 if(OX>1){g.save();g.beginPath();g.rect(-OX-4,-OY-2,OX+4,H+2*OY+4);g.rect(W,-OY-2,OX+4,H+2*OY+4);g.clip();layer('drawCap');g.restore()}
 if(OX>1){g.save();g.beginPath();g.rect(-OX-90,-OY-90,OX+89,H+2*OY+180);g.rect(W+1,-OY-90,OX+90,H+2*OY+180);g.clip();boughs(true);g.restore()}
 // кусты на стыке с полями не обрезаны; только на самих полях, чтобы не закрыть еду и значки в игре
 if(OX>1){g.save();g.beginPath();g.rect(-OX-90,-OY-90,OX+91,H+2*OY+180);g.rect(W-1,-OY-90,OX+91,H+2*OY+180);g.clip();for(const p of EDGE)p();g.restore()}
 layer('drawBridge');     // мост выше всего: под ним не видно
 mist();                  // туман: под ветвями, сова не просвечивает
 boughs(false);           // голые ветви над болотом
 layer('drawAsk');        // кнопка «?» поверх берегов, кустов, веток и тумана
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
 if(eating)bottomBubbles()}
/** пока утка кормится, вокруг неё со дна поднимаются пузырьки: растут, покачиваются и лопаются; все разные */
function bottomBubbles(){
 for(let i=0;i<14;i++){const u=S.t*(.55+hash(i*3+1)*.6)+hash(i*7+2),k=u%1,n=Math.floor(u)*17+i,
   a=hash(n)*6.28,d=26+hash(n+5)*36,x=S.x+Math.cos(a)*d+Math.sin(S.t*3+i)*3,y=dy()+Math.sin(a)*d*.7+18-k*34,
   r=(2+hash(n+9)*4.5)*(.45+.55*k),al=Math.min(1,k*4,(1-k)*5)*(.55+hash(n+3)*.4);
  g.globalAlpha=al*.3;oval(x,y,r,r,'#dff6ff');g.globalAlpha=al;g.strokeStyle='#e6f8ff';g.lineWidth=1.3;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();
  oval(x-r*.35,y-r*.35,r*.25,r*.25,'#fff')}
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
