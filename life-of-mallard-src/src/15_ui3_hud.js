// Панель во время игры: лапка, кнопка Fly, шкалы, подсказки, громкость.
// ручка джойстика: утиная лапка
const PAW=[[-0.3,-33],[-1.1,-32.7],[-3.2,-30.9],[-7.4,-23.8],[-10.8,-20.3],[-13.2,-19],[-15,-18.5],[-19,-18.5],[-24,-20.6],[-26.7,-20.3],[-28.2,-18.2],[-28.5,-14],[-27.2,-8.2],[-25.1,-2.4],[-23,1.6],[-23,2.1],[-19,9],[-8.7,24.8],[-5,29.6],[-1.3,32.7],[1.1,32.7],[2.9,31.7],[6.1,28.2],[9.5,22.4],[18.2,9.8],[21.4,4.5],[24.6,-1.8],[26.1,-6.6],[26.7,-7.4],[28,-12.7],[28.2,-16.9],[27.2,-19.5],[25.6,-20.6],[23.8,-20.6],[18.7,-18.5],[14.8,-18.5],[11.4,-19.8],[7.9,-22.7],[6.1,-25.3],[4.5,-28.5],[2.4,-31.4],[0.8,-32.7]];
function knob(x,y){g.save();g.translate(x,y);g.beginPath();g.moveTo(...PAW[0]);for(const p of PAW)g.lineTo(...p);g.closePath();g.fillStyle='#f39a3d';g.fill();g.strokeStyle=UI.cream;g.lineWidth=4;g.lineJoin='round';g.stroke();g.restore()}
const btn=()=>({x:W-60,y:H-92}); // кнопка взлёта
const pawAt=()=>({x:W/2,y:H-90}); // лапка в покое: тычок по ней — нырок
/** кнопка взлёта: кольцо показывает, хватает ли сил; полное и зелёное — можно лететь */
function flyButton(b){
 const cost=flyCost(),ok=S.energy>=cost,can=ok&&S.dive<=0&&!S.fly,k=S.fly>0?S.fly/FLY.time:Math.min(1,S.energy/cost);
 g.globalAlpha=S.dive>0?.45:1;oval(b.x,b.y+5,46,46,'rgba(20,50,70,.22)');oval(b.x,b.y,46,46,UI.cream);oval(b.x,b.y,35,35,can?UI.blue:UI.track);
 g.lineCap='round';g.lineWidth=6;g.strokeStyle=S.fly>0?UI.sun:ok?UI.mint:UI.coral;if(k>0){g.beginPath();g.arc(b.x,b.y,40.5,-Math.PI/2,-Math.PI/2+Math.PI*2*k);g.stroke()}g.lineCap='butt';
 const a=g.globalAlpha;g.globalAlpha=can||S.fly>0?a:.4;picture(flyPic,b.x,b.y-7,34);g.globalAlpha=a;
 ink('Fly',b.x,b.y+25,15,can?'#173f58':UI.soft,800);g.globalAlpha=1}
function heartIcon(x,y,col){mi('heart',x,y,24,col)}
function boltIcon(x,y,col){mi('bolt',x,y,25,col)}
function picture(im,x,y,h){if(im.width){const w=h*im.width/im.height;g.drawImage(im,x-w/2,y-h/2,w,h)}}
function featherIcon(x,y){g.save();g.translate(x,y);g.rotate(.6);oval(0,-1,5,11,'#d9b98c');g.strokeStyle=UI.ink;g.lineWidth=1.6;g.beginPath();g.moveTo(0,-10);g.lineTo(0,13);for(let i=-5;i<6;i+=4){g.moveTo(0,i);g.lineTo(-4,i-3);g.moveTo(0,i);g.lineTo(4,i-3)}g.stroke();g.restore()}
/** шкала с круглыми краями и значком слева */
function bar(y,k,col,icon,flash){card(12,y,178,28,14,flash?'#ffd3cf':UI.cream);icon(29,y+14);rr(46,y+8,134,12,6,UI.track);if(k>0)rr(46,y+8,Math.max(12,134*Math.min(1,k)),12,6,col)}
/** кружок-индикатор: кольцо показывает долю k */
function dial(x,y,k,col,icon,flash){oval(x,y+4,27,27,'rgba(20,50,70,.22)');oval(x,y,27,27,flash?'#ffd3cf':UI.cream);
 g.lineWidth=5;g.lineCap='round';g.strokeStyle=UI.track;g.beginPath();g.arc(x,y,22,0,Math.PI*2);g.stroke();
 if(k>0){g.strokeStyle=col;g.beginPath();g.arc(x,y,22,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,k));g.stroke()}g.lineCap='butt';icon?.(x,y)}
/** перо в кружке: каждый нырок закрашивает один сегмент */
function featherDial(x,y){const full=soaked(),n=WET.max,wet=Math.ceil((S.wet||0)-.01);dial(x,y,0,UI.blue,featherIcon,full&&Math.floor(S.t*4)%2===0);
 g.lineWidth=5;for(let i=0;i<n;i++){const a=-Math.PI/2+i*Math.PI*2/n;g.strokeStyle=i<wet?(S.preen?UI.mint:'#3f9ae0'):UI.track;g.beginPath();g.arc(x,y,22,a+.07,a+Math.PI*2/n-.07);g.stroke()}}
/** одно самое важное предупреждение */
function warning(){
 if(S.hp<25)return'Freezing! Find food';
 if(S.skin&&S.kids&&S.mhp<30)return'She is hurt';
 if(S.preen)return'Preening…';
 if(soaked())return'Wet feathers · rest on land';
 if(S.kids&&S.kfed<30)return S.skin?'She is hungry':'Ducklings are hungry';
 if(S.energy<25)return'Tired · eat something';
 return null}
function meters(){
 const flash=S.hurt>0&&Math.floor(S.t*8)%2===0;
 bar(16,S.hp/100,S.hurt>0?'#e5342b':S.hp>25?UI.coral:'#e5342b',(x,y)=>heartIcon(x,y,'#ff5a52'),flash);
 // пока утка ест, шкала растёт на глазах
 const grow=S.dive>0&&S.eat&&S.gain!==undefined?S.gain*Math.min(1,1-S.dive/S.dur):0;
 bar(52,Math.min(100,S.energy+grow)/100,S.energy<25&&!grow?'#c49af0':UI.sun,(x,y)=>boltIcon(x,y,'#f2a81d'),false);
 let x=40;const y=116,next=()=>{x+=62},name=t=>{if(!tutOn())return;rr(x-29,y+31,58,17,8,'rgba(30,45,60,.45)');ink(t,x,y+44,11,UI.cream,800)}; // подписи кружков только в обучении, дальше и так понятно
 featherDial(x,y);name('Feathers');next();
 if(S.kids){const low=S.kfed<30;dial(x,y,S.kfed/100,S.fed>0?UI.mint:low?UI.coral:UI.sun,(cx,cy)=>S.skin?duckSide(cx,cy,30):picture(kp,cx,cy,24),low&&Math.floor(S.t*3)%2===0);
  if(!S.skin){oval(x+20,y+19,12,12,UI.ink);ink(S.kids,x+20,y+24,15,UI.cream,800)}name(S.skin?'Hunger':'Ducklings');next()}
 if(S.skin&&S.kids&&!S.relax){dial(x,y,S.mhp/100,UI.pink,(cx,cy)=>heartIcon(cx,cy,UI.pink),S.mhurt>0&&Math.floor(S.t*8)%2===0);name('Her');next()}
 if(S.relax)return; // в relax самку не клюют, а градусы - только справка: эти два кружка не нужны
 const t=S.temp;dial(x,y,(t+20)/20,t>-8?'#ffa36b':t>-14?UI.blue:'#4f8dff',(cx,cy)=>ink(Math.round(t)+'°',cx+2,cy+6,17,UI.ink,800));name('Air');
}
/** сверху по центру: метры и утята дома (у селезня — путь до гнезда) */
function tally(){const x=205,y=16;card(x,y,220,40,20);
 ink(Math.floor(S.d/40)+' m',x+40,y+27,18,UI.ink,800);
 grains(cornGrain,x+92,y+20,9,0,0);ink(S.food,x+115,y+27,18,UI.ink,800);
 const nst=S.list.find(o=>o.k==='nest'&&o.y<dy()+80),left=Math.max(0,Math.floor((nst?dy()-nst.y:S.next.nest+dy()+130)/40));
 picture(S.skin?nestIcon:kp,x+152,y+20,S.skin?20:26);ink(S.skin?left+'m':S.home,x+(S.skin?194:190),y+27,S.skin?15:18,UI.ink,800);
 // у селезня рядом с жиром: сколько подруг он довёл домой (значок утки, чтобы было понятно)
 if(S.skin&&S.home){card(x+159,y+48,112,28,14);duckSide(x+183,y+62);ink('Home: '+S.home,x+234,y+68,14,UI.ink,800)}}
function pill(t,x,y,col=UI.cream,px=17,tcol=UI.ink){g.font='800 '+px+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';const w=(g.measureText(t)?.width??t.length*px*.56)+32;card(x-w/2,y,w,px+17,(px+17)/2,col);ink(t,x,y+px+5,px,tcol,800)}
// корм прямо под уткой: можно нырять
let hintFrom=0,hintSeen=-9;
function hint(f,b){const p=.5+.5*Math.sin(S.t*2.2),x=S.x,y=dy();
 if(S.t-hintSeen>.25||S.t<hintSeen)hintFrom=S.t;hintSeen=S.t;const a=Math.min(1,(S.t-hintFrom)/.4);
 g.lineWidth=1.8;g.strokeStyle='rgba(190,242,208,'+(.85*a)+')';g.beginPath();g.ellipse(x,y,40+p*2.5,56+p*2.5,0,0,7);g.stroke();
 g.lineWidth=1;g.strokeStyle='rgba(190,242,208,'+(.35*a*(1-p*.5))+')';g.beginPath();g.ellipse(x,y,45+p*5,61+p*5,0,0,7);g.stroke();
 g.lineWidth=2;g.strokeStyle='rgba(152,220,174,'+(a*(1-p*.6))+')';g.beginPath();g.arc(b.x,b.y,63+p*4,0,7);g.stroke();
 const t=f===MAYBE?'Maybe food here':f?FOOD[f-1]+' below':'Log! Dive under';
 pill(t,Math.max(110,Math.min(W-110,x)),y-116-p*4,UI.mint)}
function iconButton(r,icon,t,col,px){card(r.x,r.y,r.w,r.h,r.h/2,col);g.font='800 '+px+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';
 const tw=g.measureText(t)?.width??t.length*px*.56,x=r.x+(r.w-tw-30)/2,y=r.y+r.h/2;
 mi(icon,x+11,y,icon==='next'?36:27,UI.ink); // у стрелки в рисунке большие поля, поэтому крупнее
 ink(t,x+30,y+px*.36,px,UI.ink,800,'left')}
function speakerIcon(x,y,on){mi(on?'sound':'mute',x,y,32,UI.ink)}
/** громкость: круглая кнопка с динамиком и ползунок (пауза и настройки) */
function volumeRow(){ const{x0,x1,y}=VOL,w=x1-x0,on=!muted&&vol>0;
 card(SND.x,SND.y,SND.w,SND.h,SND.h/2,on?UI.blue:UI.track);speakerIcon(SND.x+SND.w/2,SND.y+SND.h/2,on);
 rr(x0,y-6,w,12,6,UI.track);if(on)rr(x0,y-6,Math.max(12,w*vol),12,6,UI.blue);oval(x0+w*vol,y,17,17,on?UI.blue:'#d6c9ba'); // звук выключен: шкала пустая, ручка бледная
 oval(x0+w*vol,y,9,9,UI.cream);}
