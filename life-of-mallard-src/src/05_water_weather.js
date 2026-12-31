// Вода, плывущие льдинки, погода, снег и метель.
// цвет воды по высоте экрана: сверху светлее (небо), снизу глубже
const WATER=[[0,54,164,206],[.45,21,112,162],[1,8,62,104]];
function waterTone(y){const q=Math.max(0,Math.min(1,y/H)),i=q<WATER[1][0]?0:1,a=WATER[i],b=WATER[i+1],k=(q-a[0])/(b[0]-a[0]);return[1,2,3].map(n=>Math.round(a[n]+(b[n]-a[n])*k)).join(',')}
function water(){
 const wg=g.createLinearGradient(0,0,0,H);for(const[s,...c]of WATER)wg.addColorStop(s,'rgb('+c+')');g.fillStyle=wg;fillAll();
 deeps();weeds();waves();reflections();ripples();raindrops();
}
/** размытое вытянутое пятно: мягкая волна или блик без резких краёв */
function smear(k,x,y,len,h,alpha){g.globalAlpha=alpha;g.drawImage(spots[k],x-len/2,y-h/2,len,h)}
/** группа волн по рисунку: [сдвиг начала, ряд, длина]; в нижнем ряду два коротких штриха с разрывом */
const WAVES=[[-55,-24,165],[-72,0,150],[-112,23,92],[24,25,100]];
/** волны на воде: 2-3 группы полупрозрачных неровных штрихов; лежат на месте реки и очень медленно покачиваются */
function waves(){g.lineCap=g.lineJoin='round';
 for(let n=0;n<3;n++){const y=(n*397+S.d)%(H+190)-70,L=edgeL(S.d-y),R=W-edgeR(S.d-y),
   cx=L+110+hash(n*7+2)*Math.max(0,R-L-220)+Math.sin(S.t*.3+n*2)*12;
  WAVES.forEach(([dx,dy,len],k)=>{const ph=n*2.3+k*1.9,x0=cx+dx+Math.sin(S.t*.37+ph)*7,yy=y+dy+Math.sin(S.t*.5+ph)*2,
    gr=g.createLinearGradient(x0,0,x0+len,0),col='rgba(200,236,252,';
   gr.addColorStop(0,col+'0)');gr.addColorStop(.25,col+'.11)');gr.addColorStop(.75,col+'.11)');gr.addColorStop(1,col+'0)');
   g.strokeStyle=gr;g.lineWidth=3;g.beginPath();
   for(let x=0;x<=len;x+=5)g.lineTo(x0+x,yy+Math.sin(x*.075+ph+S.t*.6)*3+Math.sin(x*.19+ph*3-S.t*.35)*1.3);
   g.stroke()})}
 g.lineCap='butt';g.lineJoin='miter'}
/** отражения берегов: размытая тёмная зелень у кромки и редкие бледные блики */
function reflections(){if(!spots?.[0])return;
 const step=22,off=S.d%step;
 for(const side of[0,1])for(let y=off-step;y<H+step;y+=step){const w=Math.round(S.d-y),n=Math.round(w/step),e=(side?edgeR:edgeL)(w),h=hash(n*3+side),
   sway=Math.sin(S.t*.7+n*.9+side*2)*6,at=d=>side?W-d:d;
  smear(0,at(e+8+sway),y,56+h*48,26,.34);
  if(hash(n*3+side+7)>.7)smear(1,at(e+40+h*40+sway),y,34+h*30,7,.22)}
 g.globalAlpha=1}
/** мягкое круглое пятно: рисуется один раз, потом только растягивается */
const softSpot=rgb=>{const c_=globalThis.document?.createElement?.('canvas');if(!c_?.getContext)return null;c_.width=c_.height=64;const q=c_.getContext('2d'),f=q.createRadialGradient(32,32,0,32,32,32);
 f.addColorStop(0,'rgba('+rgb+',1)');f.addColorStop(.55,'rgba('+rgb+',.5)');f.addColorStop(1,'rgba('+rgb+',0)');q.fillStyle=f;q.fillRect(0,0,64,64);return c_};
let spots=null;
/** глубина и отблески: большие пятна без резких краёв медленно плывут вниз */
function deeps(){
 spots??=[softSpot('3,48,84'),softSpot('84,196,226')];if(!spots[0])return;
 for(let i=0;i<20;i++){const dark=i%3!==0,w_=dark?120+i%4*35:60+i%3*22,h=w_*(2+i%3*.5),y=(i*149+S.flow*.55)%(H+h+80)-h/2-40,x=(i*173)%W+Math.sin(S.t*.25+i)*18;
  g.globalAlpha=dark?.34:.2;g.drawImage(spots[dark?0:1],x-w_/2,y-h/2,w_,h)}
 g.globalAlpha=1}
/** длинные водоросли на отмелях у берегов: пучки растут из пятна, а не из точки; пряди разные по тону и ширине и сужаются к концу */
const WEED=260; // шаг куртин вдоль реки
// тона близки к воде, чтобы не отвлекать. Сначала тёмные и глубокие, в конце светлые верхние
const BLADE=['rgba(6,58,88,.5)','rgba(18,80,102,.5)','rgba(46,96,106,.4)','rgba(30,112,124,.42)','rgba(70,140,142,.3)'];
/** одна прядь: лента, которая к концу сходит на нет */
function blade(x,y,len,wd,ang,bend,ph,side){
 const dx=Math.sin(ang),dy=Math.cos(ang),A=[],B=[],E0=side?edgeR(S.d-y):edgeL(S.d-y);
 for(let m=0;m<=9;m++){const q=m/9,off=bend*q*q+Math.sin(S.t*.55-q*4.5+ph)*11*q+Math.sin(S.t*.23+ph*2)*7*q*q,
   px=x+dx*len*q+dy*off,py=y+dy*len*q-dx*off,
   mx=px+(side?E0-edgeR(S.d-py):edgeL(S.d-py)-E0), // пряди повторяют изгиб берега
   h=wd/2*Math.pow(1-q,.75)*(.45+.55*Math.min(1,q*4));
  A.push([mx+dy*h,py-dx*h]);B.push([mx-dy*h,py+dx*h])}
 g.beginPath();g.moveTo(...A[0]);for(let m=1;m<10;m++)g.lineTo(...A[m]);for(let m=8;m>=0;m--)g.lineTo(...B[m]);g.fill()}
function weeds(){
 for(let n=Math.floor((S.d-H-320)/WEED);n<=Math.floor((S.d+60)/WEED);n++)for(let j=0;j<2;j++){
  const k=n*7+j*3,w_=n*WEED+j*130+hash(k)*80,y0=S.d-w_;if(hash(k+1)<.15||townAt(w_)>.5||w_<LAKE.end+250)continue; // в канале не растут; у озера берег чистый
  const x0=j?W-edgeR(w_)-30-hash(k+2)*22:edgeL(w_)+30+hash(k+2)*22,slant=(hash(k+4)-.5)*.3,size=.7+hash(k+6)*.4; // j: левый или правый берег
  for(let tone=0;tone<BLADE.length;tone++){g.fillStyle=BLADE[tone];
   for(let i=tone;i<22;i+=BLADE.length){const r=hash(k*3+i*11),r2=hash(k*5+i*17),r3=hash(k+i*29);
    // корни разбросаны по пятну примерно 60×55
    blade(x0+(r-.5)*44*size,y0+(r2-.5)*55,(95+r3*150)*size,2+hash(i*7+k)*5,slant+(r-.5)*.22+(r3-.5)*.14,(r2-.5)*30,r*6.28,j)}}
 }}
/** редкие искорки на воде */
function ripples(){
 g.lineCap='round';
 for(let i=0;i<16;i++){const k=(S.t*.22+hash(i*9))%1,a=Math.sin(Math.PI*k);if(a<.55)continue;
  const y=(i*211+S.flow)%(H+40)-20,x=(i*97+40)%W,r=3.5*(a-.55)/.45;g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.2;g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke()}
 g.lineCap='butt'}
/** отражение под пнём и камнем: al прозрачность, len длина от высоты предмета, strips число полосок, amp качание в px */
const MIRROR={al:.72,len:1.1,strips:16,amp:3.2,speed:1.1};
const mirrorCache=new Map();
function darkPic(pic){let c=mirrorCache.get(pic);
 if(!c){c=document.createElement('canvas');c.width=pic.width;c.height=pic.height;const q=c.getContext('2d');q.drawImage(pic,0,0);
  q.globalCompositeOperation='source-atop';q.fillStyle='rgba(10,22,27,.93)';q.fillRect(0,0,c.width,c.height);mirrorCache.set(pic,c)}
 return c}
/** перевёрнутая картинка полосками: чем дальше от предмета, тем сильнее качается и тает. y - где начинается, wet доля кадра над водой.
    Полоски собираются на отдельном листе и кладутся на воду разом: так между ними нет швов */
let mirrorPad=null;
function mirrorPic(pic,x,y,w,h,wet,flip,seed,wob=1){
 const c=darkPic(pic),n=MIRROR.strips,src=pic.height*wet/n,dh=h*wet*MIRROR.len/n,pw=w*1.2,ph=dh*n+1,S2=2;
 if(!mirrorPad){mirrorPad=document.createElement('canvas');mirrorPad.width=mirrorPad.height=512}
 const q=mirrorPad.getContext('2d'),cw=Math.min(512,Math.ceil(pw*S2)),ch=Math.min(512,Math.ceil(ph*S2));
 q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,512,512);
 for(let i=0;i<n;i++){const k=i/n,dx=Math.sin(S.t*MIRROR.speed-i*.8+seed)*MIRROR.amp*wob*(.25+k),ww=w*(1+Math.sin(S.t*.7+i*1.3+seed)*.05*k);
  q.setTransform(S2*flip,0,0,-S2,(pw/2+dx)*S2,(i+1)*dh*S2);q.drawImage(c,0,pic.height*wet-(i+1)*src,pic.width,src,-ww/2,0,ww,dh+.6)}
 q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-in';
 const f=q.createLinearGradient(0,0,0,ch);f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(.6,'rgba(0,0,0,.8)');f.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=f;q.fillRect(0,0,512,512);
 const base=g.globalAlpha;g.globalAlpha=base*MIRROR.al;g.drawImage(mirrorPad,0,0,cw,ch,x-pw/2,y,cw/S2,ch/S2);g.globalAlpha=base
}
/** медленные струи, что обтекают предмет и уходят вниз по течению: две длинные по краям и короткая посередине */
function flowLines(x,y,rx,len,seed){
 g.lineCap='round';
 for(const[side,l,al]of[[-1,1,.46],[1,.9,.46],[.15,.55,.28]]){
  const q=g.createLinearGradient(0,y,0,y+len*l);q.addColorStop(0,'rgba(215,238,235,'+al+')');q.addColorStop(1,'rgba(215,238,235,0)');g.strokeStyle=q;g.lineWidth=2;
  g.beginPath();for(let j=0;j<=12;j++){const k=j/12,d=k*len*l,xx=x+side*rx*(1+k*.18)+Math.sin(d*.09-S.t*1.3+seed+side*2)*3*Math.min(1,k*3);j?g.lineTo(xx,y+d):g.moveTo(xx,y+d)}g.stroke()}
 g.lineCap='butt'}
/** круги у того, что стоит в воде: медленно расходятся от кромки (эллипс rx на ry) и тают.
    part: 0 дальняя половина (рисуется до предмета), 1 ближняя (после него); grow - как далеко уходят */
function waterRings(x,y,rx,ry,grow,seed,part,col='215,238,235'){g.lineWidth=2;
 for(let i=0;i<3;i++){const k=(S.t*.2+i/3+seed)%1,a=.6*(1-k)*Math.min(1,k*6);if(a<.02)continue;
  g.strokeStyle='rgba('+col+','+a+')';g.beginPath();g.ellipse(x,y,rx+grow*k,ry+grow*.36*k,0,part?0:Math.PI,part?Math.PI:Math.PI*2);g.stroke()}}
// участки мутной воды: дна не видно. 0 прозрачная, 1 мутная, между ними мягкая кромка
// мутная вода — только в болоте
const murk=swampAt;
const murkyAt=w=>murk(w)>.5;
function drawMurk(){
 for(let y=-((8-S.d%8)%8)-8-Math.ceil(OY/8)*8;y<H+8+OY;y+=8){const s=murk(S.d-y);if(s>0){g.fillStyle='rgba(112,108,62,'+(.62*s)+')';g.fillRect(-OX-1,y,W+2*OX+2,8)}}
 // взвесь: мутные клубы, плывут вместе с миром
 for(let i=0;i<26;i++){const y=(i*149+S.d+S.t*14)%(H+160)-80,x=(i*211)%W+Math.sin(S.t*.4+i)*16,s=murk(S.d-y);
  if(s>0)oval(x,y,34+i%4*12,16+i%3*7,i%2?'rgba(140,128,70,'+(.22*s)+')':'rgba(70,72,44,'+(.2*s)+')')}
}
// полная энергия: обычная скорость, пустая: меньше половины
const pace=()=>.45+.55*S.energy/100;
function weather(dt){S.wxt+=dt;if(S.wxt>WX[S.wx].dur){S.wxt=0;S.wx=(S.wx+1)%WX.length;S.banner=4;S.msg=null}
 const zone=zoneAt(S.d-dy());
 if(zone!==S.zone){S.zone=zone;S.city=zone==='city'?1:0;S.banner=4;S.msg=ZONES[zone].msg;
  for(const k of ZONES[zone].soon)S.next[k]=Math.min(S.next[k],400)}
 const w=WX[S.wx],to=(v,t,k)=>v+Math.max(-k*dt,Math.min(k*dt,t-v));
 S.snow=to(S.snow,w.snow*ZONES[zone].snow,.25);S.rain=to(S.rain||0,w.rain||0,.25);S.frost=to(S.frost,w.frost,.25);S.temp=to(S.temp,Math.max(-19,Math.min(-2,w.t+ZONES[zone].warm)),2.5);S.banner=Math.max(0,S.banner-dt)}
// под глубоким снегом корм на берегу и льду не достать
const buried=()=>S.snow>.5;
/** ширина кочки на экране: мелких не бывает, от 128 до 200; rx задаёт только разброс */
const lumpW=rx=>128+72*Math.max(0,Math.min(1,(rx-9)/39));
/** снежная кочка шириной lumpW(rx) с серединой в (x, y); seed - у какой из них торчит колосок (без seed - ни у какой) */
function snowLump(x,y,rx,seed,squash=.55,flip=1){ // кочка всегда стоит ровно, без поворота
 const im=seed!==undefined&&hash(seed*31+7)<.16?snowMoundGrass:snowMound;if(!im.width)return;
  const w=lumpW(rx),h=im.height*w/im.width*Math.max(.8,Math.min(1.15,squash/.55)); // картинка автора вид сбоку: сплющивать сильно нельзя, тень у неё своя
  g.save();g.translate(x,y+h*.5);g.scale(flip,1);g.drawImage(im,-w/2,-h,w,h);g.restore()}
/** все кочки на снегу стоят в узлах одной сетки, привязанной к реке, поэтому не наезжают друг на друга.
    ok(x, y, r) говорит, есть ли в этом месте место для кочки с полушириной r; кто бы ни рисовал, кочка в узле одна и та же */
const LUMP={w:260,h:190,chance:.6}; // кочки крупные и редкие
function lumps(ok,x0=-OX,x1=W+OX,y0=-OY,y1=H+OY,put){ // put: не рисовать, а отдать в список берега
 for(let j=Math.floor((S.d-y1-LUMP.h)/LUMP.h);j<=(S.d-y0+LUMP.h)/LUMP.h;j++)for(let i=Math.floor(x0/LUMP.w)-1;i<=x1/LUMP.w;i++){
  const n=j*37+i*101;if(hash(n+5)>LUMP.chance)continue;
  // разная ширина и пухлость; R полуширина на экране
  const q=hash(n+1),r=9+q*39,sq=.45+hash(n+8)*.18,R=lumpW(r)/2,gx=LUMP.w-R*2-4,gy=LUMP.h-R*.85,x=(i+.5)*LUMP.w+(hash(n+2)-.5)*Math.max(0,gx),y=S.d-(j+.5)*LUMP.h+(hash(n+3)-.5)*Math.max(0,gy);
  if(!ok(x,y,R))continue;
  const flip=hash(n+9)<.5?-1:1;(put||snowLump)(x,y,r,n,sq,flip)}}
/** кочка помещается на берегу (сторона любая) целиком, вне воды */
const onShore=(x,y,r)=>{const w=S.d-y;return!inSnow(w)&&townAt(w)<.5&&(x+r*.85<edgeL(w)||x-r*.85>W-edgeR(w))};
function mound(x,y){snowLump(x,y+1,9)}
function snowCover(){const a=S.snow;if(a<.02)return;g.globalAlpha=a*.92;
 for(const side of[0,1]){const E=side?edgeR:edgeL,X=v=>side?W-v:v,off=S.d%16;g.fillStyle='#f7fbfd';g.beginPath();g.moveTo(X(-OX-60),-20);
  for(let y=off-32;y<H+32;y+=16)g.lineTo(X(inSnow(S.d-y)?0:E(S.d-y)+3),y); /* на снежном поле берегов нет, иначе видны светлые полосы */g.lineTo(X(-OX-60),H+32);g.fill();}
 // кусты и сугробы берега после всего снега: порядок земля, снег, куст, утка
 g.globalAlpha=1;for(const p of PLANTS)p();g.globalAlpha=a*.92; // растения не тонут в снегу и не просвечивают
 for(const sh of S.list)if(sh.k==='sheet')lumps((x,y,r)=>y>sh.y+16&&y<sh.y+sh.h-16&&!inChannel(sh,x,y)&&!inChannel(sh,x-r-6,y)&&!inChannel(sh,x+r+6,y)&&
  !sh.holes.some(h=>((x-h.x)/(h.rx*1.9+r*.6))**2+((y-sh.y-h.y)/(h.ry*1.9+r*.4))**2<1)&&x-r>edgeL(S.d-y)&&x+r<W-edgeR(S.d-y),0,W,sh.y,sh.y+sh.h);
 g.globalAlpha=1}
// путь снежинок копится по кадрам: если умножать всё время игры на силу снега, при смене погоды они бешено разгоняются
let flakeFall=0,flakeDrift=0,flakeWind=18,flakeT=0;
/** изморозь считается от настоящих краёв экрана (RX, OY), а не игрового поля: на iPad она тоже доходит до углов */
function frostEdges(f){const hw=W/2+RX,hh=H/2+OY,L=260; // густая часть картинки получается с прежнюю изморозь, тонкие концы уходят чуть дальше
 g.save();g.translate(W/2,H/2);g.scale(hw,hh);const v=g.createRadialGradient(0,0,.7,0,0,1.45);v.addColorStop(0,'rgba(225,244,255,0)');v.addColorStop(1,'rgba(225,244,255,'+(.8*f)+')');g.fillStyle=v;g.fillRect(-1.01,-1.01,2.02,2.02);g.restore();
 if(!frostPic.width)return;const k=L/1024;g.save();g.globalAlpha=.75*Math.min(1,f);
 for(const[sx,sy]of[[-1,1],[1,1],[-1,-1],[1,-1]]){g.save();g.translate(W/2+sx*hw,H/2+sy*hh);g.scale(-sx*k,sy*k);g.drawImage(frostPic,-40,-984,1024,1024);g.restore()}
 g.restore()}
function weatherFx(){
 const a=S.snow,f=S.frost,dt=Math.max(0,Math.min(.05,S.t-flakeT));flakeT=S.t;
 flakeWind+=Math.max(-60*dt,Math.min(60*dt,(f>.5&&a>.5?110:18)-flakeWind)); // метель набирает и теряет силу плавно
 flakeFall+=dt*(1+2.2*a)*.5;flakeDrift+=dt*flakeWind*a*.5; // снег падает неспешно
 if(f>.02){g.fillStyle='rgba(110,160,255,'+(.13*f)+')';fillAll();
  frostEdges(f)}
 rainfall();
 for(let i=0,n=Math.round(30*(1-(S.rain||0))+230*a);i<n;i++){const sw=W+2*OX,y=(i*67+flakeFall*(22+i%5*6))%(H+2*OY)-OY,x=(((i*113+Math.sin(S.t*.7+i)*18+flakeDrift)%sw)+sw)%sw-OX,r=1.5+i%3+(i%11?0:2*a);oval(x,y,r,r,'rgba(255,255,255,'+(.38+.2*a)+')')}
}
/** круги от капель на воде */
function raindrops(){const r=S.rain||0;if(r<.02)return;g.lineWidth=1.2;
 for(let i=0,n=Math.round(34*r);i<n;i++){const t=S.t*1.3+hash(i*13),k=t%1,seed=i*31+Math.floor(t)*7,x=hash(seed)*W,y=hash(seed+1)*H;
  g.strokeStyle='rgba(215,244,255,'+(.5*(1-k)*r)+')';g.beginPath();g.ellipse(x,y,2+k*11,1.4+k*7,0,0,7);g.stroke()}}
/** струи дождя: тонкие, чуть наискосок */
function rainfall(){const r=S.rain||0;if(r<.02)return;g.fillStyle='rgba(60,84,104,'+(.14*r)+')';fillAll();
 g.lineCap='round';g.lineWidth=1.3;
 const sw=W+2*RX+120,n=Math.round(150*r*sw/(W+120));
 // четыре яркости, до 25% прозрачнее прежней; длина у каждой капли своя, до 30% длиннее
 for(let q=0;q<4;q++){g.strokeStyle='rgba(215,238,255,'+(.45*r*(1-.25*q/3))+')';g.beginPath();
  for(let i=0;i<n;i++){if((hash(i*13+7)*4|0)!==q)continue;
   const v=620+i%5*70,y=(hash(i)*(H+2*OY+60)+S.t*v)%(H+2*OY+60)-OY-30,x=((hash(i*3)*sw+S.t*v*.16)%sw)-RX-60,l=(13+i%4*4)*(1+.3*hash(i*17+3));g.moveTo(x,y);g.lineTo(x+l*.16,y+l)}
  g.stroke()}
 g.lineCap='butt'}
const cold=()=>Math.max(0,Math.min(1,(-3-S.temp)/16));
