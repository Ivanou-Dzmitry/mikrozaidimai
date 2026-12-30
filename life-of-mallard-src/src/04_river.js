// Геометрия реки и берегов (город и загород) и их отрисовка.
// w: координата вдоль реки = пройденный путь минус экранный y.
// извилистые берега: ширина суши зависит от места на реке (w = пройдено - y)
// 0 за городом, 1 город, с плавным переходом
// порядок локаций по пути лежит в assets/levels.json (его правит редактор dist/levels.html): [вид, длина в px, сколько каких врагов и препятствий], дальше по кругу
const SEGS=(()=>{let w=0;return {{levels}}.map(([id,len,foes])=>({id,len,foes:foes||{},from:w,to:w+=len}))})();
const seg=id=>SEGS.find(s=>s.id===id);
const CYCLE=SEGS.at(-1).to,phase=w=>w<0?0:w%CYCLE;
/** вид участка в точке реки w */
const segAt=w=>{const p=phase(w);return (SEGS.find(s=>p>=s.from&&p<s.to)||SEGS[0]).id};
const townAt=w=>{const p=phase(w),c=seg('city');return Math.max(0,Math.min(1,(p-c.from+150)/300,(c.to+150-p)/300))};
/** ледоход: участок дикой реки, где идут только крупные льдины */
/** to - где кончается разлив (берега возвращаются к to+200); floes - до какой точки реки появляются льдины.
    Дальше to+400 их нет: до болота остаётся чистая дикая река */
const DRIFT={from:seg('drift').from+150,to:seg('drift').to-400,floes:seg('drift').to-200};
const floesAt=w=>{const p=phase(w);return p>=DRIFT.from&&p<DRIFT.floes};
/** задевает ли отрезок реки lo..hi (с запасом) участок, где бывают льдины ледохода */
const iceTouch=(lo,hi,pad=250)=>{for(let w=lo-pad;;w+=100){const p=phase(Math.min(w,hi+pad));if(p>=DRIFT.from-150&&p<DRIFT.floes+150)return true;if(w>=hi+pad)return false}};
/** снежное поле: сплошной лёд и снег от берега до берега, открытой воды нет (только лунки) */
const SNOW={from:seg('snow').from+200,to:seg('snow').from+1100};
const inSnow=w=>{const p=phase(w);return p>=SNOW.from&&p<=SNOW.to};
/** 0..1: берега расступаются перед полем и сходятся за ним */
const snowAt=w=>{const p=phase(w);return Math.max(0,Math.min(1,(p-SNOW.from+200)/200,(SNOW.to+200-p)/200))};
/** задевает ли отрезок реки lo..hi снежное поле (с запасом) */
const snowTouch=(lo,hi,pad=150)=>{for(let w=lo-pad;;w+=100){const q=Math.min(w,hi+pad),p=phase(q);if(p>=SNOW.from-50&&p<SNOW.to+50)return true;if(w>=hi+pad)return false}};
/** 'wild' | 'drift' | 'snow' | 'swamp' | 'village' | 'city' */
const zoneAt=w=>{const p=phase(w);if(townAt(w)>.5)return'city';if(p>=SNOW.from&&p<SNOW.to)return'snow';if(p>=DRIFT.from&&p<DRIFT.to)return'drift';const s=segAt(w);return s==='swamp'||s==='village'?s:'wild'};
/** 1 в болоте, с мягким переходом по краям */
const swampAt=w=>{const p=phase(w),s=seg('swamp');return Math.max(0,Math.min(1,(p-s.from)/200,(s.to-p)/200))};
const wildL=w=>Math.max(16,Math.min(155,76+42*Math.sin(w/175)+24*Math.sin(w/71+2)+10*Math.sin(w/31)));
const wildR=w=>Math.max(16,Math.min(155,74+40*Math.sin(w/215+3.4)+25*Math.sin(w/83+.7)+10*Math.sin(w/37+1)));
/** 0..1: насколько берега раздвинуты развилкой в точке реки w */
function widen(w){let k=0;for(const f of S?.list||[])if(f.k==='fork'){const y=S.d-w,k_=Math.min(y-f.y+90,f.y+f.h+90-y)/200;if(k_>k)k=Math.min(1,k_)}return k*k*(3-2*k)}
const bankL=w=>{const c=townAt(w);return wildL(w)*(1-c)+68*c},bankR=w=>{const c=townAt(w);return wildR(w)*(1-c)+68*c};
/** 0..1: старица щуки, старое глубокое русло: берега расступаются до краёв экрана */
function bayAt(w){let k=0;for(const f of S?.list||[])if(f.k==='pike'){const k_=(OXBOW.half-Math.abs(S.d-w-f.y))/OXBOW.soft;if(k_>k)k=Math.min(1,k_)}return k*k*(3-2*k)}
/** 0..1: ледоход, река разливается почти во всю ширину */
const driftAt=w=>{const p=phase(w);return Math.max(0,Math.min(1,(p-DRIFT.from+150)/200,(DRIFT.to+200-p)/200))};
/** 0..1: сплошное ледяное поле с проходом занимает всю ширину, берегов рядом нет */
function fieldAt(w){let k=0;for(const f of S?.list||[])if(f.k==='sheet'&&f.ch){const y=S.d-w,k_=Math.min(y-f.y+170,f.y+f.h+170-y)/150;if(k_>k)k=Math.min(1,k_)}return k*k*(3-2*k)}
/** разнообразие берегов: участки с двумя берегами, только с правым, только с левым и совсем без берегов */
const VARIETY={len:1300,soft:240};
/** какие стороны открыты на участке n: бит 1 слева, бит 2 справа */
const openMask=n=>{if(n<1)return 0;const r=Math.abs(Math.sin(n*91.73+3.1)*43758.5453)%1;return r<.4?0:r<.6?1:r<.8?2:3};
/** 0..1: насколько берег стороны side раздвинут до края в точке реки w */
function openAt(side,w){const t=w/VARIETY.len,n=Math.floor(t),bit=side+1,v=m=>openMask(m)&bit?1:0,
 k=Math.max(0,Math.min(1,(t-n)*VARIETY.len/VARIETY.soft)),s=k*k*(3-2*k);return v(n-1)+(v(n)-v(n-1))*s}
const openNear=(side,w)=>[-220,0,220].some(k=>openAt(side,w+k)>.02);
/** плавные изгибы кромки: за городом берег нигде не идёт по линейке */
/** 0..1: участки с зубчатой кромкой чередуются с плавными */
const rough=w=>{const t=w/900,n=Math.floor(t),v=m=>hash(m*7+5)<.55?1:0,k=Math.min(1,(t-n)*6);return v(n-1)+(v(n)-v(n-1))*k};
const ripple=(w,side)=>(7*Math.sin(w/52+side*2.1)+2*Math.sin(w/29+side)+rough(w)*(5*Math.sin(w/14+side*3)+3*Math.sin(w/6.5+side)))*(1-townAt(w));
/** кромка берега: там, где берег «открыт», остаётся узкая извилистая полоска; в старице берега нет */
// Сценарий деревни и города: крупное идёт по очереди, один экран — одно событие,
// чтобы на экране не было всего сразу. В списке через | — меняется от круга к кругу.
/** враги и препятствия, число которых на участке задаёт levels.json: сами по себе (по паузам PREFABS) они не появляются */
const MANAGED=['stump','rock','log','shallow','whirl','rapids','inflow','fork','sheet','fox','gull','cat','pike','catfish','rod','pair','boat','toxic','oil','wreck','bridge','pier'];
/** крупное в деревне и городе идёт по очереди; остальное там и всё на природе расставляется свободно */
const SCRIPTED=['village','city'],BIGS=['pier','bridge','pike','rod','cat','gull','toxic','oil','wreck','boat','log','catfish','whirl','rapids','inflow','fork','sheet','shallow','fox'];
/** сценарий участка: постоянное (дома, гнездо, островок) вперемежку с тем, что задано числом; один экран - одно событие */
function script(id,start,fixed){const s=seg(id),left=Object.entries(s.foes).filter(([k])=>BIGS.includes(k)),items=[],list=[];
 for(let i=0;left.some(([,n])=>n>i);i++)for(const [k,n] of left)if(n>i)items.push(k);
 while(fixed.length||items.length){if(fixed.length)list.push(fixed.shift());if(items.length)list.push(items.shift())}
 return{...s,start,step:(s.len-start)/Math.max(1,list.length),list}}
const PLAN=[script('village',500,['house','nest','house','isle']),script('city',300,['isle'])];
const planned=w=>SCRIPTED.includes(segAt(w));
/** гарантированное там, где сценария нет: гнездо в начале реки и ледяной островок посреди ледохода */
const FIXED=[[1100,'nest'],[seg('drift').from+850,'isle']];
/** свободная расстановка в полосе реки (lo, hi]: заданное число на участок, равномерно с разбросом; until - докуда ещё можно пробовать */
function freeSlots(lo,hi){const out=[];
 for(let lap=Math.max(0,Math.floor(lo/CYCLE));lap<=Math.floor(hi/CYCLE);lap++)SEGS.forEach((s,j)=>Object.entries(s.foes).forEach(([k,n],t)=>{
  if(!MANAGED.includes(k)||SCRIPTED.includes(s.id)&&BIGS.includes(k))return;
  for(let i=0;i<n;i++){const w=lap*CYCLE+s.from+s.len*(i+.5+(hash(lap*97+j*31+t*13+i)-.5)*.7)/n;
   if(w>lo&&w<=hi)out.push({w,k,until:lap*CYCLE+s.to})}}));
 return out}
/** пункты сценария в полосе реки (lo, hi] */
function planSlots(lo,hi){const out=[];
 for(let lap=Math.max(0,Math.floor(lo/CYCLE));lap<=Math.floor(hi/CYCLE);lap++)for(const z of PLAN)z.list.forEach((e,i)=>{
  const w=lap*CYCLE+z.from+z.start+i*z.step;if(w<lap*CYCLE+z.to&&w>lo&&w<=hi){const v=e.split('|');out.push({w,kind:v[lap%v.length],lap,i})}});
 for(let lap=Math.max(0,Math.floor(lo/CYCLE));lap<=Math.floor(hi/CYCLE);lap++)for(const [p,kind] of FIXED){const w=lap*CYCLE+p;if(w>lo&&w<=hi)out.push({w,kind,lap,i:0})}
 return out}
// деревенские дома стоят по пунктам сценария, по очереди на левом и правом берегу; под домом берег расширяется во двор
// если на месте дома развилка или залив, чуть сдвигаем его вдоль реки
const houseShift=(w,side)=>[0,-100,100,-200,200].map(d=>w+d).find(q=>houseOk({w:q,side}))??w;
const houseList=(lo,hi)=>planSlots(lo-200,hi+200).filter(s=>s.kind==='house').map(s=>{const side=(s.lap+(s.i>0))&1;return{w:houseShift(s.w,side),side,n:s.i}}).filter(h=>h.w>lo&&h.w<=hi);
const HOUSE={w:160,yard:128,chim:[.24,.03]};
const houseOk=h=>!openNear(h.side,h.w)&&!widen(h.w);
/** ширина двора у дома в точке w (0 вдали от домов) */
function yard(w,side){for(const h of houseList(w-291,w+290)){const d=Math.abs(w-h.w);
  if(h.side===side&&d<=290&&houseOk(h)){const k=Math.min(1,(290-d)/90);return HOUSE.yard*k*k*(3-2*k)}}
 return 0}
const bank=(e,w,side)=>{const c=townAt(w),r=ripple(w,side),k=widen(w),kd=Math.max(k,driftAt(w)),a=e+(16-e)*kd+r,
 soft=Math.max(driftAt(w),openAt(side,w),snowAt(w)),open=(21+11*Math.sin(w/85+side*2.6)+r)*(1-c)-14*c,v=a+(open-a)*soft,
 ice=20+9*Math.sin(w/70+side*2)+r; // у ледяного поля берег тоже извилистый
 const u=v+(ice-v)*fieldAt(w);return Math.max(u+(-14-u)*bayAt(w),yard(w,side))};
/** если точка w берега side занята домом, вернёт свободную точку сразу за ним (выше по экрану), иначе 0 */
function pastHouse(w,side){const half=(housePic.width?HOUSE.w*housePic.height/housePic.width:240)/2;
 for(const h of houseList(w-half-45,w+half+45))if(h.side===side&&houseOk(h)&&Math.abs(w-h.w)<half+45)return h.w+half+50;
 return 0}
/** дома с дымком из трубы; часть дома может уходить за экран */
function houses(){
 if(!housePic.width)return;
 const w=HOUSE.w,h=w*housePic.height/housePic.width;
 for(const q of houseList(S.d-H-h-OY,S.d+h+OY)){
  const y=S.d-q.w,side=q.side,n=q.n;if(!houseOk(q))continue;
  const cx=HOUSE.yard-w/2-8,x=side?W-cx:cx;
  g.save();g.translate(x,y);if(!side)g.scale(-1,1); // труба всегда со стороны реки: дымок виден
  g.fillStyle='rgba(30,55,80,.2)';g.beginPath();g.roundRect(-w/2+12,-h/2+h*.16,w,h*.74,26);g.fill();
  g.drawImage(housePic,-w/2,-h/2,w,h);g.restore();
  // дымок: клубы поднимаются из трубы, растут и тают
  const dir=side?-1:1,sx=x+dir*(.5-HOUSE.chim[0])*w,sy=y+(HOUSE.chim[1]-.5)*h;
  for(let i=0;i<7;i++){const t=(S.t*.22+i/7+n*.37)%1,px=sx+dir*t*40+Math.sin(t*7+i+S.t*.6)*7,py=sy-t*92,r=11+t*26,a=.8*(1-t)*Math.min(1,t*9),
   q=g.createRadialGradient(px,py,0,px,py,r);
   q.addColorStop(0,`rgba(104,112,128,${a})`);q.addColorStop(.6,`rgba(150,160,176,${a*.6})`);q.addColorStop(1,'rgba(160,170,185,0)');
   g.fillStyle=q;g.beginPath();g.arc(px,py,r,0,Math.PI*2);g.fill()}
 }
}
/** старт игры: широкое озеро, вверху сужается и дальше идёт обычная река */
function lakeBank(w,side,e){
 if(w>=LAKE.end)return e;
 const ease=k=>k<=0?0:k>=1?1:k*k*(3-2*k),neck=LAKE.neck,
  open=LAKE.edge-OX; // берег озера за краем экрана, на широком тоже
 return w>0?neck+(e-neck)*ease(w/LAKE.end):open+(LAKE.neck-open)*ease(1+w/LAKE.from)}
const edgeL=w=>lakeBank(w,0,bank(bankL(w),w,0)),edgeR=w=>lakeBank(w,1,bank(bankR(w),w,1));
const water_=(x,y,m)=>Math.max(Math.max(0,edgeL(S.d-y))+m,Math.min(W-Math.max(0,edgeR(S.d-y))-m,x));
const onBank=(x,y)=>x<edgeL(S.d-y)-8||x>W-edgeR(S.d-y)+8;
// 0 снег, 1 лёд, 2 пляжик, 3 сухая трава, 4 городская набережная
const wildKind=(w,side)=>hash(Math.floor((w+side*237)/380)*3+side*17)*4|0;
const kindAt=(w,side)=>townAt(w)>.5?4:swampAt(w)>.5?3:wildKind(w,side); // в болоте берега всегда в сухой траве и камыше
/** поля по бокам широкого экрана (планшет, компьютер): земля продолжает берег до края.
    Рисуется поверх мира и прикрывает всё, что вылезло за игровое поле */
function sideLand(){
 if(OX<1)return;
 const col=['#e9f4f9','#bfdfec','#d9bd84','#b59a58','#a7a9a8'],off=S.d%16,snow=Math.min(1,S.snow||0)*.92,
  snowed=col.map((h,k)=>k===4?h:'#'+[1,3,5].map((i,c)=>Math.round(parseInt(h.substr(i,2),16)*(1-snow)+[247,251,253][c]*snow).toString(16).padStart(2,'0')).join('')),
  top=off-32-Math.ceil(OY/16)*16;
 g.save();g.beginPath();g.rect(-OX-4,-OY-90,OX+5,H+2*OY+180);g.rect(W-1,-OY-90,OX+5,H+2*OY+180);g.clip();
 for(const side of[0,1]){const E=side?edgeR:edgeL,X=v=>side?W-v:v,x0=side?W-1:-OX-1;
  for(let y=top;y<H+16+OY;y+=16){if(inSnow(S.d-y-8))continue;const k=kindAt(S.d-y,side),e=E(S.d-y);g.fillStyle=snowed[k];
   if(S.d-y<LAKE.end){ // озеро: боковое поле режем по той же гладкой кромке
    const cut=v=>X(Math.max(-OX-1,Math.min(2,v)));g.beginPath();g.moveTo(x0+(side?OX+2:0),y);g.lineTo(x0+(side?OX+2:0),y+17);
    for(let i=4;i>=0;i--)g.lineTo(cut(E(S.d-y-i*4)),y+i*4+(i===4?1:0));g.fill();continue}
   // берег отступил за край поля (озеро): на боковом поле земля только до кромки воды
   if(e<0){const n=Math.max(0,OX+e);if(n>1){g.fillRect(side?W-e:-OX-1,y,n+1,17);oval(X(e),y+8,7+hash(Math.round((S.d-y)/16)*3+side)*5,13,snowed[k])}continue}
   g.fillRect(x0,y,OX+2,17);
    // смена грунта: край неровный, а не прямой полосой
   if(kindAt(S.d-y+16,side)!==k)for(let i=0;i<6;i++)oval(X(-OX*(i+.3)/6),y+hash(i+side*3)*14-3,OX/11+9,9+hash(i*3)*9,snowed[k]);
  // берега в поле нет: кромка проходит по краю поля
   if(E(S.d-y)<4){oval(X(-2),y+8,7+hash(Math.round((S.d-y)/16)*3+side)*11,13,snowed[k]);}}
 }
 g.restore();
 // по краям ничего не растёт и не лежит: только ровная земля, чтобы не отвлекать
}
/** стык двух грунтов на берегу: 2-3 предмета, без завалов; наборы на стыках разные. B кустик, S камень, D сугробик */
const SEAM=['SBB','BBB','DB','BSD','BB','SDB'];
function seams(side,put){
 const E=side?edgeR:edgeL;
 for(let w=Math.ceil((S.d-H-OY-260)/16)*16;w<=S.d+OY+260;w+=16){const a=kindAt(w,side),b=kindAt(w+16,side);
  if(a===b||a===4||b===4||inSnow(w)||yard(w,side)||yard(w+70,side)||rodSpot(w,side))continue;
  const e=E(w),y=S.d-w-8,snowy=a<2||b<2,set=SEAM[hash(w+side*13)*SEAM.length|0];
  if(e<0||w<LAKE.end)continue;
  // первый у кромки, остальные дальше: на телефоне виден берег, на iPad и боковые поля
  const at=[e-34-hash(w)*14,OX>1?-OX*(.18+hash(w+1)*.15):e*.3,-OX*(.55+hash(w+2)*.2)];
  for(let i=0;i<set.length;i++){const x=at[i];if((i&&x>at[0]-60)||x<-OX-10)continue;
   const kind=set[i],q=hash(w*7+i+side),yy=y+(hash(w*5+i)-.5)*14;
   if(kind==='B')put.bush(side,q<.5?0:1,yy+20,x,e,q,snowy);
   else if(kind==='S')put.stone(side,yy+4,x,e,q,snowy);
   else put.lump(side,yy,x,e,q)}}}
/** камни из картинок автора: середина кадра в (x, y), ширина около 2r; каждый чуть своей ширины и высоты. kind: берег, снег, вода */
function rockArt(x,y,r,kind){
 const n=Math.round(r*37),pic=kind==='snow'?rockSnowPic:kind==='water'?rockWaterPic:hash(n+9)<.5?rockPic:rockPic2;if(!pic.width)return;
 const w=r*2.17*(.94+hash(n)*.14),h=w*.75*(.92+hash(n+5)*.16);
 g.save();g.translate(x,0);if(hash(n+3)<.5)g.scale(-1,1);g.drawImage(pic,-w/2,y+r*.74-h,w,h);g.restore() // половина зеркально, чтобы не повторялись
}
/** камень в воде: на картинке отмечен уровень воды (WET высоты кадра), по нему расходятся круги */
function waterStone(x,y,r,ring=true){ // у мелких камней рядом кругов нет, чтобы не рябило
 if(!ring){rockArt(x,y,r,'water');return}const WET=.62,wl=y+r*.74-r*1.63*(1-WET),rx=r*1.12,ry=r*.3,cy=wl-ry*.6;
 waterRings(x,cy,rx,ry,r*.9,x%7+r,0,STUMP_RING);rockArt(x,y,r,'water');waterRings(x,cy,rx,ry,r*.9,x%7+r,1,STUMP_RING)}
/** вокруг удилища берег чистый: ни кустов, ни рогоза, чтобы удочку было видно */
const rodSpot=(w,side)=>S.list.some(o=>o.k==='rod'&&o.side===side&&S.d-w>o.y-o.len-70&&S.d-w<o.y-o.len+170);
const EDGE=[]; // всё у края поля и на боковых полях: после заливки полей рисуется (ещё раз)
/** кусок берега озера (16 px по высоте): мелкими шагами, чтобы линия была гладкой */
function lakeShore(E,X,y,k,col,rim){
 const n=4,pt=[];for(let i=0;i<=n;i++)pt.push([E(S.d-y-i*16/n),y+i*16/n]);
 const band=(from,to,c)=>{g.fillStyle=c;g.beginPath();const low=i=>to===null&&i===n?1:0; // сплошная заливка с нахлёстом, чтобы не было щелей
  pt.forEach(([a,py],i)=>g[i?'lineTo':'moveTo'](X(a+from),py+low(i)));
  for(let i=n;i>=0;i--)g.lineTo(X(to===null?Math.min(0,pt[i][0]):pt[i][0]+to),pt[i][1]+low(i));g.fill()};
 band(0,14,'rgba(2,40,70,.22)');band(0,null,col[k]);
 g.strokeStyle=rim[k];g.lineWidth=7;g.lineCap='round';g.beginPath();pt.forEach(([a,py],i)=>g[i?'lineTo':'moveTo'](X(a),py));g.stroke();g.lineCap='butt';
}
function banks(){
 EDGE.length=0;
  const col=['#e9f4f9','#bfdfec','#d9bd84','#b59a58','#a7a9a8'],rim=['#fff','#eefaff','#efdcae','#8d7a43','#d4d5d2'];
 PLANTS.length=0;
 for(const side of[0,1]){const E0=side?edgeR:edgeL,E=w=>E0(w)+(w>=LAKE.end&&kindAt(w,side)<2?rough(w)*(hash(Math.round(w/16)+side*91)*11-4):0),X=v=>side?W-v:v,off=S.d%16;
  // у трубы со стоками тепло: на этом берегу вместо снега и льда голая земля
  const warm=S.list.find(q=>q.k==='toxic'&&q.side===side),kind=y=>{const k=kindAt(S.d-y,side);return k<2&&warm&&Math.abs(y-warm.y)<warm.ry+30?2:k};
  for(let y=off-32-Math.ceil(OY/16)*16;y<H+16+OY;y+=16){if(inSnow(S.d-y-8))continue; // на снежном поле берегов нет
   const k=kind(y),a=k===4?E0(S.d-y):E(S.d-y),b=k===4?E0(S.d-y-16):E(S.d-y-16);
   if(S.d-y<LAKE.end){lakeShore(E0,X,y,kind(y),col,rim);continue} // берег озера - плавный, без зубцов
   g.fillStyle='rgba(2,40,70,.28)';g.beginPath();g.moveTo(X(a),y);g.lineTo(X(a+16),y+5);g.lineTo(X(b+16),y+22);g.lineTo(X(b),y+17);g.fill();
   if(k<2){g.fillStyle=k?'#86b8cf':'#c3d3dc';g.beginPath();g.moveTo(X(a-2),y);g.lineTo(X(a+9),y+3);g.lineTo(X(b+9),y+20);g.lineTo(X(b-2),y+17);g.fill()}
   const z=Math.min(0,a,b);g.fillStyle=col[k];g.beginPath();g.moveTo(X(z),y);g.lineTo(X(a),y);g.lineTo(X(b),y+17);g.lineTo(X(z),y+17);g.fill();
   const k2=kind(y-16);if(k2!==k&&a>0)for(let i=0;i<6;i++)oval(X(a*i/6+6),y+hash(i+side*3)*14-3,a/11+5,9+hash(i*3)*9,col[k]);
   g.strokeStyle=rim[k];g.lineWidth=k===4?10:7;g.beginPath();g.moveTo(X(a),y);g.lineTo(X(b),y+17);g.stroke();
   // бетонная стенка канала
   if(k===4){g.strokeStyle='#6d7173';g.lineWidth=11;g.beginPath();g.moveTo(X(a+10),y);g.lineTo(X(b+10),y+17);g.stroke()}}
  // всё, что растёт и лежит на берегу: сначала собираем в один список, потом убираем наложения и рисуем по глубине
  const items=[],put=bankPut(items,side);
  for(let n=Math.floor((S.d-H-260-OY)/46);n<=(S.d+260+OY)/46;n++){const w=n*46,y=S.d-w,k=kind(y),e=E(w),q=hash(n*5+side),q2=hash(n*9+side+4),x=X(Math.max(8,q*(e-14)));
   const near=y>-OY-60&&y<H+OY+60; // за экраном собираем только предметы, землю там не рисуем
   if(near&&(k===2||k===3)&&e>20&&!inSnow(w))pebbles(n,side,k,e,y);
   if(e<24||inSnow(w))continue; // в устье старицы берега нет
   if(yard(w,side)||yard(w+70,side)||rodSpot(w,side))continue; // во дворе у дома и у удочки пусто
   if(k===4){ // город: только плиты со швами и точками
    if(!near)continue;
    if(n%3===0){g.strokeStyle='rgba(45,50,55,.45)';g.lineWidth=3;g.beginPath();g.moveTo(X(0),y);g.lineTo(X(e-5),y);g.stroke()}
    for(let i=0;i<5;i++)oval(X(e*hash(n*31+i)*.9),y+hash(n*17+i)*46,1.5+i%2,1.5+i%2,'rgba(70,75,80,.35)')}
   else if(k===0){if(hash(n*7+side*5)<.16)put.bush(side,hash(n*17+side)<.5?0:1,y+18,hash(n*11+side)*(e-26),e,q2,true)}
   else if(k===1){if(!near)continue;g.strokeStyle='rgba(80,130,160,.45)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+18,y+9);g.lineTo(x+24,y+26);g.stroke()}
   else if(k===2){} // на песке только камешки
   else{ // редко: берег не должен быть сплошной травой
    if(q2<.4)put.bush(side,0,y+4,q*(e-14),e,q,false);
    // рогоз изредка, разного роста и отступив от воды на берег
    if(e>60&&hash(n*19+side*7)<.09){const h=70+hash(n*23+side)*40,rx=X(Math.max(10,e-26-h*.3-hash(n*29+side)*14));put.add(rx,y+18,h*.6,h,6,()=>reed(rx,y+8,n,h))}}
  }
  winterBank(side,E,kind,put);
  seams(side,put);
  const far=[-OY-260,H+OY+260];
  lumps((x,y,r)=>(x<W/2?0:1)===side&&onShore(x,y,r)&&kindAt(S.d-y,side)<2&&!yard(S.d-y,side),0,W,...far,put.grid(2)); // кочки вечного снега
  if(S.snow>.02)snowfall(side,E,put);
  for(const p of apart(items).filter(p=>!onRapids(p)).sort((a,b)=>a.b-b.b)){if(p.b-p.h>H+OY+10||p.b<-OY-10)continue;p.draw();PLANTS.push(p.draw);if(OX>1&&(p.x-p.w*.6<0||p.x+p.w*.6>W))EDGE.push(p.draw)}
 }
 if(OX>1)EDGE.push(()=>{g.save();g.beginPath();g.rect(-OX-2,-OY-2,OX+4,H+2*OY+4);g.rect(W-2,-OY-2,OX+4,H+2*OY+4);g.clip();houses();g.restore()});
}
/** у порога свои валуны: береговые предметы туда не ставим */
const onRapids=p=>p.x>0&&p.x<W&&S.list.some(o=>o.k==='rapids'&&p.b>o.y-RAPIDS.h*.7&&p.b-p.h<o.y+RAPIDS.h*.7);
/** кустики не растут друг в друге, камни и сугробы тоже: из двух наложившихся остаётся тот, у кого больше очередь pr.
    Предмет: x середина, b низ, w ширина, h высота. Решает только соседство, поэтому при прокрутке ничего не мигает */
const overlap=(a,c)=>Math.abs(a.x-c.x)<(a.w+c.w)*.42&&Math.min(a.b,c.b)-Math.max(a.b-a.h,c.b-c.h)>6;
const apart=list=>list.filter(a=>!list.some(c=>c!==a&&c.pr>a.pr&&overlap(a,c)));
/** место предмета на берегу шириной e: правый край не дальше reach от воды, за край экрана уходит не больше трети; null - не помещается */
function fitShore(d,w,e,reach){const max=e-w*reach,min=-w*.18;return max<min?null:Math.max(min,Math.min(d,max))}
/** складывает предметы берега в список; размеры здесь: мелких не бывает, ширина от 128.
    d расстояние середины от края поля своей стороны (меньше нуля - боковое поле), q своё случайное число 0..1 */
function bankPut(list,side){
 const X=v=>side?W-v:v,
  add=(x,b,w,h,rank,draw)=>list.push({x,b,w,h,draw,pr:rank+hash(Math.round(S.d-b)*7+Math.round(x))*.5}),
  sprite=(pic,x,b,w,rank,flip,al)=>{if(pic.width)add(x,b,w,w*pic.height/pic.width,rank,()=>{g.save();g.globalAlpha*=al();g.translate(x,0);g.scale(flip,1);grassAt(pic,0,b,w);g.restore()})},
  one=()=>1;
 return{add,
  bush(_,k,b,d,e,q,snowy,rank,al=one){
   const flip=q<.5?-1:1,solid=.85+hash(Math.round(q*977))*.15,a=()=>al()*solid;
   // заснеженный рогоз крупный и целиком на берегу; где не помещается, растёт трава
   if(snowy&&k){const w=200+q*48,v=d<0?d:fitShore(d,w,e,.52);if(v!==null){sprite(snowPics[1],X(v),b,w,rank??5,flip,a);return}}
   const w=128+q*40,v=d<0?d:fitShore(d,w,e,.4);if(v===null)return;
   sprite(snowy?snowPics[0]:grassPics[k],X(v),b,w,rank??(snowy?4.5:3),flip,a)},
  stone(_,b,d,e,q,snowy){const w=84+q*30,r=w/2.17,v=d<0?d:fitShore(d,w,e,.5);if(v===null)return;const x=X(v);
   add(x,b+r*.74,w,w*.75,4,()=>rockArt(x,b,r,snowy||S.snow>.5?'snow':undefined))},
  lump(_,y,d,e,q,rank=2,seed,al=one){const r=9+q*39,w=lumpW(r),v=d<0?d:fitShore(d,w,e,.44);if(v===null)return;const x=X(v),h=w*.36;
   add(x,y+h*.5,w,h,rank,()=>{const was=g.globalAlpha;g.globalAlpha*=al();snowLump(x,y,r,seed,.55,q<.5?-1:1);g.globalAlpha=was})},
  /** для сетки кочек lumps(): предмет уже с местом, остаётся записать */
  grid(rank,al=one){return(x,y,r,n,sq,flip)=>{const w=lumpW(r),h=w*.36;add(x,y+h*.5,w,h,rank,()=>{const was=g.globalAlpha;g.globalAlpha*=al();snowLump(x,y,r,n,sq,flip);g.globalAlpha=was})}}}}
/** что появляется на берегу только в снегопад: сугробы и кустики; очередь ниже постоянных предметов */
function snowfall(side,E,put){
 const al=()=>Math.min(1,S.snow*.92),far=[-OY-260,H+OY+260];
 lumps((x,y,r)=>(x<W/2?0:1)===side&&onShore(x,y,r)&&kindAt(S.d-y,side)>=2&&!yard(S.d-y,side),0,W,...far,put.grid(1,al));
 for(let n=Math.floor((S.d+OY+260)/110);n>=Math.floor((S.d-H-OY-260)/110);n--){const w=n*110,e=E(w);
  if(e>24&&townAt(w)<.5&&kindAt(w,side)===2&&kindAt(w+90,side)===2&&!yard(w,side)&&!yard(w+70,side)&&!rodSpot(w,side)&&hash(n*13+side*3)<.14)
   put.bush(side,hash(n*17+side)<.5?0:1,S.d-w,e*(.2+.5*hash(n*7+side)),e,hash(n),true,1.5,al)}}
function tuft(x,y,h,s=1){const k=Math.floor((x*7+(S.d-y)*3)/40),n=Math.abs(k)%2,q=hash(k*3+1),w=h*(n?3.8:5.2)*(.75+q*.5)*s; // разный размер и зеркало, чтоб не было «забора»
  g.save();g.translate(x+(hash(k*5+2)-.5)*14,y+4);if(q<.5)g.scale(-1,1);grassAt(grassPics[n],0,0,w);g.restore()}
/** камешки на песке и сухой траве: размер и яркость у каждого свои; на широком экране и на боковых полях */
const PEBBLE={2:['#9a8566','#f0e0b8'],3:['#86703c','#dcc890']};
function pebbles(n,side,k,e,y){
 const X=v=>side?W-v:v,h=(a,i)=>hash(n*a+i*7+side*29),
  dot=(x,i)=>{const r=2+h(31,i)*5;g.globalAlpha=.65+h(37,i)*.35;oval(X(x),y+h(7,i)*44,r,r*(.62+h(41,i)*.2),PEBBLE[k][h(43,i)<.55?0:1]);g.globalAlpha=1};
 const own=[];for(let i=0;i<4;i++){const x=Math.max(2,e-6)*h(13,i);dot(x,i);if(x<12)own.push([x,i])}
 if(OX>1)EDGE.push(()=>{if((S.snow||0)>.5)return;own.forEach(([x,i])=>dot(x,i)); // у самой границы поля не обрезаем
  for(let i=4;i<4+Math.min(5,Math.round(OX/45));i++)dot(-OX*h(17,i),i)})
}
/** зима на голом берегу: сугробы и кустики под снегом, понемногу везде; в городе только мелкие сугробы.
    step шаг вдоль берега, chance доля занятых мест, drift доля сугробов среди находок */
const WINTER={step:200,chance:.52,city:.2,drift:.45,side:.34}; // side: доля мест на боковых полях широкого экрана
function winterBank(side,E,kind,put){
 const S0=WINTER.step;
 for(let n=Math.floor((S.d-H-260-OY)/S0);n<=(S.d+260+OY)/S0;n++){
  const h=k=>hash(n*k+side*11),w=n*S0+(h(47)-.5)*80,y=S.d-w,k=kind(y);
  if(k<2||inSnow(w))continue;
  const e=E(w),size=h(59);
  if(e<0)continue;
  // на широком экране (планшет, компьютер) немного и на боковых полях
  if(OX>40&&k!==4&&h(79)<WINTER.side){const d=-Math.max(110,OX*(.2+.6*h(83))),yy=y+(h(89)-.5)*90;
   if(h(101)<WINTER.drift)put.lump(side,yy,d,e,h(103),2,n*2+side+1);else put.bush(side,h(97)<.55?0:1,yy,d,e,h(103),true)}
  if(h(43)>(k===4?WINTER.city:WINTER.chance)||e<30||yard(w,side)||yard(w+70,side)||rodSpot(w,side))continue;
  if(k===4||e<55||h(53)<WINTER.drift)put.lump(side,y,h(67)*e,e,size,2,n*2+side);
  else put.bush(side,h(73)<.55?0:1,y+18,h(67)*e,e,size,true)
 }
}
/** всё, что выросло на берегах в этом кадре: снегопад засыпает землю, а растения рисуются поверх снега ещё раз */
const PLANTS=[];
const GRASS=1.6; // во сколько раз крупнее кусты на берегах
// рогоз: картинка, верхушки чуть качаются, низ стоит на месте
function reed(x,y,n,h=82+(Math.abs(Math.floor(n))%3)*11){const w=h*cattail.width/cattail.height;if(!w)return;
  g.save();g.translate(x,y+10);g.transform(Math.abs(Math.floor(n))%2?-1:1,0,Math.sin(S.t+n)*.05,1,0,0);g.drawImage(cattail,-w/2,-h,w,h);g.restore()}
// льдины и обрезки льда рисует floeArt (entities/floe.js)
