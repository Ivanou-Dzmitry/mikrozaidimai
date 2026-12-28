// Звук и отклик. Звуки берутся из записей (assets/sounds, вшиты в игру при сборке).
// Пока запись не раскодирована или браузер её не понял, играет прежний синтезированный звук из SFX.
let ac=null,master=null,water_amb=null,noiseBuf=null;
// громкость 0..1 и выключатель; настраиваются в меню паузы и запоминаются
let vol=.7,muted=false,volDrag=null;
try{const v=parseFloat(localStorage.getItem('mallard-volume2'));if(v>=0&&v<=1)vol=v;muted=localStorage.getItem('mallard-mute')==='1'}catch(e){}
// кнопки меню паузы
const VOL={x0:176,x1:450,y:414},SND={x:82,y:384,w:60,h:60},RESUME={x:150,y:470,w:240,h:64};
const gain=()=>muted?0:vol*.06;
function saveSound(){try{localStorage.setItem('mallard-volume2',vol.toFixed(2));localStorage.setItem('mallard-mute',muted?'1':'0')}catch(e){}if(master)master.gain.value=gain()}
function setVolume(v){vol=Math.max(0,Math.min(1,v));muted=false;saveSound()}
function toggleMute(){muted=!muted;if(!muted&&vol===0)vol=.7;saveSound()}
/** записи: имя и громкость (все файлы выровнены по пику) */
const SND_VOL={dive:.55,surface:.4,eat:.55,hurt:.55,quack:.5,alarm:.55,happy:.45,peep:.35,fly:.55,gull:.45,fox:.45,cat:.55,level:.6,click:.35,crack:.35,crack2:.35,cast:.45,pop:.5};
/** фоны по кругу: громкость, когда источник рядом (порядок: лодка, стоки, болото (вместо реки), город, пороги) */
const LOOP_VOL={boat:.5,toxic:.4,lake:.35,city:.3,rapids:.45,ice:.5,wind:.45,floes:.85,blizzard:.5,slide:.6},loops={};
/** сколько секунд звук плавно нарастает и затихает при смене мест; шаги и машины отзываются быстрее */
const FADE={zone:2.8,near:.8,slide:.35},ZONE_LOOPS=['lake','city','wind','floes','blizzard'];
function ramp(p,v,sec){const t=ac.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v,t+sec)}
const SND_DATA={river:'{{snd:river}}',slide:'{{snd:slide}}',blizzard:'{{snd:blizzard}}',floes:'{{snd:floes}}',dive:'{{snd:dive}}',surface:'{{snd:surface}}',eat:'{{snd:eat}}',hurt:'{{snd:hurt}}',quack:'{{snd:quack}}',alarm:'{{snd:alarm}}',happy:'{{snd:happy}}',peep:'{{snd:peep}}',fly:'{{snd:fly}}',ice:'{{snd:ice}}',gull:'{{snd:gull}}',fox:'{{snd:fox}}',cat:'{{snd:cat}}',level:'{{snd:level}}',pop:'{{snd:pop}}',cast:'{{snd:cast}}',crack:'{{snd:crack}}',crack2:'{{snd:crack2}}',wind:'{{snd:wind}}',click:'{{snd:click}}',boat:'{{snd:boat}}',toxic:'{{snd:toxic}}',lake:'{{snd:lake}}',city:'{{snd:city}}',rapids:'{{snd:rapids}}'};
const buffers={};
function loadSounds(){for(const n in SND_DATA){const bin=atob(SND_DATA[n]),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
  // decodeAudioData с колбэками: так работает и старый Safari
  ac.decodeAudioData(a.buffer,b=>{buffers[n]=b;if(n==='river')startRiver(b);if(n in LOOP_VOL)startLoop(n,b)},()=>{})}}
let synthRiver=null;
/** запись реки по кругу вместо шумовой */
function startRiver(b){synthRiver?.stop();const s=ac.createBufferSource(),k=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=b.duration-.06;k.gain.value=2.2;s.connect(k);k.connect(water_amb);s.start(0,.06)}
/** фон крутится всегда, слышно его только когда поднята громкость */
function startLoop(n,b){const s=ac.createBufferSource(),k=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=b.duration-.06;k.gain.value=0;s.connect(k);k.connect(master);s.start(0,.06);loops[n]={k,t:0}}
function loopTo(n,v){const L=loops[n];v=Math.round(v*50)/50;if(L&&L.t!==v){L.t=v;ramp(L.k.gain,v*LOOP_VOL[n],ZONE_LOOPS.includes(n)?FADE.zone:n==='slide'?FADE.slide:FADE.near)}}
/** 0..1: насколько близко к утке ближайший объект этих типов */
function near(...kinds){let v=0;for(const q of S.list||[])if(kinds.includes(q.k))v=Math.max(v,Math.min(1,1-(Math.abs(q.y-dy())-150)/400));return v}
/** мотор: катер рядом или машина, едущая по мосту */
function motor(){let v=near('boat');for(const q of S.list||[])if(q.k==='bridge')v=Math.max(v,q.carSeen*Math.max(0,Math.min(1,1-(Math.abs(q.y-dy())-150)/400)));return v}
function loopTick(on){loopTo('boat',on?motor():0);loopTo('toxic',on?near('toxic'):0);loopTo('rapids',on?near('rapids','whirl'):0);
 // шаги по льду и снегу: только пока утка идёт
 loopTo('ice',on&&S.walk&&!S.glide&&!(S.fly>0)&&(S.moving||Math.abs(S.walkV||0)>8)?1:0);
 // скольжение по ледяной дорожке: чем быстрее, тем громче
 loopTo('slide',on&&S.glide>0&&!(S.fly>0)?Math.min(1,.45+S.glide/GLIDE.max*.55):0);
 // стужа: ветер растёт вместе с морозом
 loopTo('wind',on?(S.zone==='snow'?0:Math.max(S.zone==='drift'?.4:0,Math.min(1,S.frost||0))):0);
 // ледоход: вместо журчания треск и шорох льдин, ветер под ними тише
 loopTo('floes',on&&S.zone==='drift'?1:0);
 // ледяное поле: вьюга
 loopTo('blizzard',on&&S.zone==='snow'?1:0);
 loopTo('lake',on&&S.zone==='swamp'?1:0);loopTo('city',on&&S.zone==='city'?1:0)}
// вкладку свернули: кадры стоят, поэтому фоны глушим сразу
document.addEventListener?.('visibilitychange',()=>{if(document.hidden&&ac)for(const n in loops)loopTo(n,0)});
/** играет запись; у кряков и писка высота чуть разная, чтобы не повторялись один в один */
function playSample(n){const s=ac.createBufferSource(),k=ac.createGain();s.buffer=buffers[n];k.gain.value=SND_VOL[n];if(n==='quack'||n==='peep')s.playbackRate.value=.93+Math.random()*.14;s.connect(k);k.connect(master);s.start()}
/** браузер разрешает звук только после касания */
function unlockSound(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 // iPad и iPhone: играть и в беззвучном режиме (выключить можно кнопкой в игре)
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(!ac){ac=new A();master=ac.createGain();master.gain.value=gain();master.connect(ac.destination);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // тихая река фоном: приглушённый шум, который медленно «дышит»
  const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=480;water_amb=ac.createGain();water_amb.gain.value=0;
  const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.17;lg.gain.value=140;lfo.connect(lg);lg.connect(f.frequency);lfo.start();
  s.connect(f);f.connect(water_amb);water_amb.connect(master);s.start();synthRiver=s;loadSounds()}
 // на iOS бывает ещё состояние interrupted; пустой звук внутри касания окончательно «будит» выход
 if(ac.state!=='running'){ac.resume();const s=ac.createBufferSource();s.buffer=ac.createBuffer(1,1,22050);s.connect(ac.destination);s.start(0)}}
function env(node,vol,dur,at){const a=ac.createGain();a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(vol,at+Math.min(.02,dur/4));a.gain.exponentialRampToValueAtTime(.0001,at+dur);node.connect(a);a.connect(master)}
/** шум через фильтр: плески, крылья, треск */
function hiss(type,f0,f1,dur,vol,delay=0){const at=ac.currentTime+delay,s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noiseBuf;f.type=type;f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+dur);s.connect(f);env(f,vol,dur,at);s.start(at,Math.random());s.stop(at+dur+.05)}
/** тон с уходом высоты: писк, бульк, удар; band — «носовой» фильтр для кряканья */
function tone(wave,f0,f1,dur,vol,delay=0,band){const at=ac.currentTime+delay,o=ac.createOscillator();o.type=wave;o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+dur);
 let out=o;if(band){out=ac.createBiquadFilter();out.type='bandpass';out.frequency.value=band;out.Q.value=3;o.connect(out)}env(out,vol,dur,at);o.start(at);o.stop(at+dur+.05)}
const quack=(d=0,p=1)=>{tone('sawtooth',320*p,190*p,.16,.5,d,1100*p)};
const SFX={
 dive(){hiss('lowpass',2600,300,.45,.5);tone('sine',420,110,.22,.25);for(let i=0;i<3;i++)tone('sine',260+i*90,620+i*90,.07,.1,.15+i*.09)},
 surface(){hiss('bandpass',700,2200,.25,.25);tone('sine',200,480,.12,.15)},
 eat(){for(let i=0;i<3;i++)hiss('bandpass',2400,1600,.05,.3,i*.09)},
 hurt(){tone('triangle',180,60,.28,.6);hiss('lowpass',900,200,.2,.3)},
 quack(){quack()},
 alarm(){quack(0,1.15);quack(.17,1.25)},
 happy(){quack(0,1);quack(.2,1.1);quack(.4,.95)},
 level(){SFX.happy()},
 cast(){hiss('bandpass',1200,3200,.25,.25)},
 pop(){tone('sine',300,900,.1,.25)},
 click(){tone('sine',900,600,.05,.25)},
 gull(){for(let i=0;i<3;i++)tone('sawtooth',1500,900,.14,.22,i*.16,1600)},
 fox(){tone('sawtooth',700,320,.18,.4,0,900);tone('square',520,240,.12,.2,.2,800)},
 cat(){tone('sawtooth',600,900,.18,.25,0,1100);tone('sawtooth',900,420,.3,.25,.18,900)},
 peep(){for(let i=0;i<2;i++)tone('sine',2600+Math.random()*400,3600,.08,.12,i*.12)},
 fly(){for(let i=0;i<7;i++)hiss('bandpass',900,400,.09,.4,i*.16)},
 ice(){hiss('highpass',3200,1800,.08,.25);hiss('highpass',4200,2600,.05,.2,.07)},
};
function sfx(name){if(ac&&gain()>0&&ac.state==='running')buffers[name]?playSample(name):SFX[name]?.()}
const quiet={};
/** не чаще раза в gap секунд: урон в сточной воде идёт каждый кадр */
function sfxOnce(name,gap){const now=Date.now();if(now-(quiet[name]||0)<gap*1000)return false;quiet[name]=now;sfx(name);return true}
/** брызги и круги на воде в точке; big — крупный всплеск */
function splash(x,y,big){(S.fx||(S.fx=[])).push({x,y,t:0,big:big?1:.6,seed:Math.random()*7})}
/** одиночный всплеск перьев при ударе */
function feathers(x,y,col='#e8dcc4'){(S.fx||(S.fx=[])).push({x,y,t:0,col,seed:Math.random()*7})}
function drawFeathers(p){const k=p.t/1.2,out=1-(1-k)*(1-k);
 for(let i=0;i<14;i++){const a=p.seed+i*.45+hash(i)*.6,r=(26+hash(i*5+1)*46)*out,x=p.x+Math.cos(a)*r+Math.sin(p.t*7+i)*4*k,y=p.y+Math.sin(a)*r*.7+26*k*k-12*out;
  g.save();g.translate(x,y);g.rotate(a+p.t*(i%2?4:-4));g.globalAlpha=Math.min(1,(1-k)*1.8);
  oval(0,0,3,9,i%3?p.col:'#8a6a48');g.strokeStyle='rgba(90,66,40,.7)';g.lineWidth=1;g.beginPath();g.moveTo(0,-8);g.lineTo(0,11);g.stroke();g.restore()}
 g.globalAlpha=1}
/** нежные сердечки, когда подобрали: n штук, у каждого свой размер, цвет, скорость и задержка */
function hearts(x,y,n){(S.fx||(S.fx=[])).push({x,y,t:0,heart:n,seed:Math.random()*999|0})}
function drawHearts(p){
 for(let i=0;i<p.heart;i++){const r=j=>hash(p.seed+i*17+j),k=(p.t-r(1)*.5)/(1+r(2)*.4);if(k<=0||k>=1)continue;
  const s=(4+r(3)*4)*(p.heart<5?.8:1)*Math.min(1,.4+k*3),hx=p.x+(r(4)-.5)*(p.heart<5?44:70)+Math.sin(k*5+r(5)*6)*5,hy=p.y-10-k*(45+r(6)*40);
  g.globalAlpha=(.55+.35*r(7))*Math.min(1,(1-k)*2.2);g.fillStyle=['#ff8fa8','#ffa9bd','#f7768f'][r(8)*3|0];
  g.beginPath();g.moveTo(hx,hy+s);g.bezierCurveTo(hx-s*1.6,hy,hx-s*.9,hy-s*1.15,hx,hy-s*.35);g.bezierCurveTo(hx+s*.9,hy-s*1.15,hx+s*1.6,hy,hx,hy+s);g.fill()}
 g.globalAlpha=1}
function drawSplashes(){for(const p of S.fx||[]){if(p.heart){drawHearts(p);continue}if(p.col){drawFeathers(p);continue}const k=p.t/.7,R=(18+55*k)*p.big;
  g.strokeStyle='rgba(225,245,255,'+(.8*(1-k))+')';g.lineWidth=2.5;g.beginPath();g.ellipse(p.x,p.y,R,R*.6,0,0,7);g.stroke();
  for(let i=0;i<9;i++){const a=p.seed+i*.7,r=(14+40*k)*p.big*(1+(i%3)*.25),up=Math.sin(Math.PI*Math.min(1,k*1.4))*(18+(i%4)*7)*p.big;
   if(k<.72)oval(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.6-up,3.2*p.big,3.2*p.big,'rgba(235,250,255,'+(1-k)+')')}}}
/** то, что удобнее замечать по смене состояния, чем вызывать из разных мест */
let was={fly:0,peep:3,crack:4};
function soundTick(dt){
 if(S.fx){for(const p of S.fx)p.t+=dt;S.fx=S.fx.filter(p=>p.t<(p.heart?2:p.col?1.2:.7))}
 const on=S.mode==='play'&&!S.paused;
 if(water_amb){// в болоте вместо реки звучит озеро: река плавно уходит и возвращается
  const v=on&&(S.zone==='swamp'&&loops.lake||S.zone==='drift'&&loops.floes||S.zone==='snow'&&loops.blizzard)?0:on||S.mode==='start'?.16:.05;if(water_amb.t!==v){water_amb.t=v;ramp(water_amb.gain,v,FADE.zone)}}
 loopTick(on);
 if(on){
  if(was.fly>0&&!(S.fly>0)){splash(S.x,dy(),1);sfx('surface')}
  // в мороз время от времени трещит лёд
  if(S.frost>.5&&(was.crack-=dt)<=0){was.crack=9+Math.random()*12;sfx(Math.random()<.5?'crack':'crack2')}
  // свист удочки в начале каждого заброса, пока удилище на экране
  for(const q of S.list)if(q.k==='rod'){const n=Math.floor((S.t+q.t0)/7),tip=q.y-q.len;if(q.cast!==n&&(S.t+q.t0)%7<.3&&tip>-20&&tip<H){q.cast=n;sfx('cast')}}
  if((was.peep-=dt)<=0){was.peep=4+Math.random()*6;if(!(S.kids&&!S.skin)&&Math.random()<.09)sfx('quack')}}
 was.fly=S.fly||0}
