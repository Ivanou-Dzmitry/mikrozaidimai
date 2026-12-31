// Зона течения: там, где воде тесно, она бежит быстрее. Узкая река, проход во льду, обход бревна.
/** true, если точка в зоне течения */
function currentAt(x,y){
 const w=S.d-y,L=edgeL(w),R=edgeR(w);
 if(x<L||x>W-R)return false;                                   // берег
 if(forkAt(y))return false;
 if(shallowAt(x,y))return false;                                // на отмели течения почти нет
 if(murkyAt(w))return false;                                   // в мутной заводи вода тихая
 if(channelAt(x,y))return true;
 if(onIce(x,y))return false;
 return W-L-R<CURRENT.width||S.list.some(o=>o.beam&&Math.abs(y-o.y)<CURRENT.log&&!logCovers(o,x))
}
/** светлая тихая дорожка в течении: гуляет от берега к берегу. half полуширина, wave длина изгиба, speed как быстро ходит туда-сюда.
    Кто держится в ней, не тратит сил и плывёт без потери скорости */
/** дорожки и полосы пока выключены: вели себя странно. true вернёт их */
const LANES_ON=false;
const LANE={half:18,wave:420,speed:.28,step:35,cell:700,len:[280,610],slot:10,off:[1.5,4.5],fade:.8};
/** берега усредняются по высоте, чтобы дорожка не дёргалась на каждой неровности */
function laneX(y){const w=S.d-y;let L=0,R=0;for(const k of[-120,-60,0,60,120]){L+=edgeL(w+k)/5;R+=edgeR(w+k)/5}
 const amp=Math.max(0,(W-R-L)/2-LANE.half-8);return(L+W-R)/2+Math.sin(w/LANE.wave+S.t*LANE.speed)*amp}
/** дорожка непредсказуема. По реке: в каждом куске cell свой отрезок случайной длины в случайном месте */
function laneOn(y){const w=S.d-y,k=Math.floor(w/LANE.cell),[a,b]=LANE.len,len=a+hash(k*3+1)*(b-a),from=hash(k*5+2)*(LANE.cell-len),u=w-k*LANE.cell;return u>from&&u<from+len}
/** и по времени: 0..1, в каждые slot секунд она на случайный срок пропадает, гаснет и проступает плавно */
function laneNow(){const n=Math.floor(S.t/LANE.slot),u=S.t-n*LANE.slot,[a,b]=LANE.off,off=a+hash(n*7+3)*(b-a);
 return Math.max(0,Math.min(1,(u-off)/LANE.fade,(LANE.slot-u)/LANE.fade))}
const onFalls=(y,pad)=>S.list.some(o=>o.k==='rapids'&&Math.abs(y-o.y)<RAPIDS.h/2+pad);
/** позади утки дорожка тает */
const lanePast=y=>Math.max(0,Math.min(1,1-(y-dy()-40)/150));
/** рядом с гнездом, островком, мостками и прочим крупным дорожке не место (пороги не в счёт) */
const laneFree=y=>!S.list.some(o=>o.k!=='rapids'&&BIG.includes(o.k)&&(o.k==='sheet'||o.k==='fork'?y>o.y-110&&y<o.y+o.h+110:Math.abs(y-o.y)<(o.ry||o.r||50)+110));
const laneAt=y=>LANES_ON&&(onFalls(y,120)||laneNow()>.5&&laneOn(y)&&laneFree(y)&&!forkAt(y)&&[-140,-70,0,70,140].some(k=>{const x=laneX(y+k);return currentAt(x,y+k)&&!channelAt(x,y+k)})&&!channelAt(laneX(y),y)&&!onIce(laneX(y),y)); // короткие разрывы дорожки заполняются
const inLane=(x,y)=>laneAt(y)&&Math.abs(x-laneX(y))<LANE.half;
function drawLane(){
 // точки привязаны к реке, а не к экрану: при движении изгиб не дрожит
 const ST=LANE.step,pts=[];
 for(let k=Math.ceil((S.d+OY+245)/ST),end=Math.floor((S.d-H-OY-245)/ST);k>=end;k--){const y=S.d-k*ST,x=laneX(y);pts.push({x,y,cur:currentAt(x,y)&&!channelAt(x,y)})}
 // короткие разрывы заполняются, а начало и конец дорожки тают плавно
 pts.forEach((p,i)=>p.on=onFalls(p.y,120)||laneOn(p.y)&&laneFree(p.y)&&!forkAt(p.y)&&!onIce(p.x,p.y)&&[-4,-2,0,2,4].some(j=>pts[i+j]?.cur)?1:0);
 pts.forEach((p,i)=>{let s=0;for(let j=-3;j<=3;j++)s+=pts[i+j]?.on||0;p.al=s/7*lanePast(p.y)*(onFalls(p.y,120)?1:laneNow())});
 if(!pts.some(p=>p.al>0))return;
 const y0=pts[0].y,y1=pts[pts.length-1].y;
 g.lineCap='butt';g.lineJoin='round';
 for(const[w,al]of[[LANE.half*2.2,.055],[LANE.half*1.7,.055],[LANE.half*1.2,.05],[LANE.half*.6,.05]]){
  const q=g.createLinearGradient(0,y0,0,y1);pts.forEach(p=>q.addColorStop((p.y-y0)/(y1-y0),'rgba(215,250,255,'+(al*p.al).toFixed(3)+')'));
  g.strokeStyle=q;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()}
 // фарватер: еле заметный пунктир по середине, каждый штрих стоит на своём месте реки
 g.lineCap='round';g.lineWidth=2.5;
 for(let w=Math.ceil((S.d-H-OY)/42)*42;w<=S.d+OY;w+=42){const y=S.d-w,al=pts.reduce((v,p)=>Math.abs(p.y-y)<=ST/2?p.al:v,0);if(al<.05)continue;
  g.strokeStyle='rgba(235,252,255,'+(.3*al).toFixed(3)+')';g.beginPath();g.moveTo(laneX(y),y);g.lineTo(laneX(y-10),y-10);g.stroke()}
 g.lineCap='butt';
 // искорки медленно плывут вверх по дорожке: сюда и надо
 for(let i=0;i<7;i++){const y=H+40-(S.t*45+i*131+hash(i)*60)%(H+80),al=pts.reduce((a,p)=>Math.abs(p.y-y)<=ST/2?p.al:a,0);if(al<.05)continue;
  oval(laneX(y)+(hash(i*7)-.5)*LANE.half,y,2+hash(i*3)*2,3+hash(i*5)*4,'rgba(255,255,255,'+((.18+hash(i*9)*.2)*al).toFixed(3)+')')}
 g.lineJoin='miter'}
/** дорожка поверх пены порога: тёмный гладкий язык воды шириной ровно с дорожку и яркий пунктир, чтобы держаться в нём */
function laneFalls(cy){
 if(!LANES_ON)return;
 const y0=cy-RAPIDS.h/2-60,y1=cy+RAPIDS.h/2+40,pts=[];for(let y=y0;y<=y1;y+=10)pts.push([laneX(y),y]);
 const ink_=(rgb,al)=>{const q=g.createLinearGradient(0,y0,0,y1);pts.forEach(([,y])=>{const k=(y-y0)/(y1-y0);q.addColorStop(k,'rgba('+rgb+','+(al*Math.min(1,k*5,(1-k)*5)*lanePast(y)).toFixed(3)+')')});return q};
 const line=(w,style)=>{g.strokeStyle=style;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
 g.lineCap='butt';g.lineJoin='round';
 line(LANE.half*2+6,ink_('235,252,255',.55));line(LANE.half*2,ink_('52,128,160',.8));
 g.lineCap='round';g.lineWidth=3;
 for(let w=Math.ceil((S.d-y1+16)/26)*26;w<=S.d-y0;w+=26){const y=S.d-w,al=.85*Math.min(1,(y-y0)/40,(y1-y)/40)*lanePast(y);if(al<.05)continue;
  g.strokeStyle='rgba(255,255,255,'+al.toFixed(3)+')';g.beginPath();g.moveTo(laneX(y),y);g.lineTo(laneX(y-10),y-10);g.stroke()}
 g.lineCap='butt';g.lineJoin='miter'}
/** мягкие струи: по ним видно, где течение сильнее. Тают на концах, плавно появляются и гаснут */
function drawCurrent(){
 if(LANES_ON)drawLane();
 g.lineCap='round';g.lineWidth=3;
 // одна струя: чуть изогнута, прозрачная на обоих концах
 const jet=(x,y,x2,len,al,bend)=>{if(al<.02)return;const gr=g.createLinearGradient(x,y,x2,y+len);
  gr.addColorStop(0,'rgba(225,248,255,0)');gr.addColorStop(.65,'rgba(225,248,255,'+al+')');gr.addColorStop(1,'rgba(225,248,255,0)');
  g.strokeStyle=gr;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x2)/2+bend,y+len/2,x2,y+len);g.stroke()};
 const at=(i,n)=>(i*n+S.t*CURRENT.flow*(.85+.3*hash(i*5))+S.d)%(H+160)-80;
 // «дыхание»: каждая струя в своём ритме то проступает, то тает
 const breath=i=>.5+.5*Math.sin(S.t*.9+i*2.3);
 for(let i=0;i<70;i++){const y=at(i,97),x=12+hash(i*13+5)*(W-24),len=55+hash(i)*40;
  if(!channelAt(x,y)&&currentAt(x,y)&&currentAt(x,y+len))jet(x,y,x,len,(.08+.16*hash(i*7))*breath(i),Math.sin(S.t*.6+i)*4)}
 for(const s of S.list)if(s.k==='sheet'&&s.ch)for(let i=0;i<13;i++){const y=at(i,149),off=(i%3-1)*24,len=70;
  // у входа и выхода из прохода струи затухают
  const fade=Math.max(0,Math.min(1,(y-s.y)/70,(s.y+s.h-y-len)/70));
  if(fade>0&&!murkyAt(S.d-y)&&!shallowAt(s.x,y)){const x=chanX(s,y)+off,x2=chanX(s,y+len)+off;
   jet(x,y,x2,len,.3*fade*(.35+.65*breath(i)),(chanX(s,y+len/2)+off-(x+x2)/2)*2)}}
 g.lineCap='butt'
}
