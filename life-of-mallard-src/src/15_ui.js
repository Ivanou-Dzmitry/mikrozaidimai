// Интерфейс: стартовый экран, правила, шкалы-кружки, кнопки, джойстик, пауза.
/** палитра: тёплый крем, какао и мягкие пастельные цвета */
const UI={cream:'#fff7ea',ink:'#5b4232',soft:'#a08976',coral:'#ff7b72',sun:'#ffc447',blue:'#63bdee',mint:'#98dcae',pink:'#f599bd',track:'#eadfce'};
const VERSION='v0.40.13';
const CARDS=[{x:80,y:326,n:'Brown duck'},{x:290,y:326,n:'Mallard drake'}],CW=170,CH=234;
/** кнопки: играть, правила, назад; в паузе — заново и правила */
const PLAY={x:58,y:688,w:204,h:78},CALM={x:278,y:688,w:204,h:78},BOOK={x:58,y:784,w:204,h:60},MEDALS={x:278,y:784,w:204,h:60},BADGEP={x:278,y:630,w:174,h:58},NAMESP={x:88,y:704,w:364,h:52},HOW={x:58,y:858,w:204,h:56},SETB={x:278,y:858,w:204,h:56},SETN={x:88,y:478,w:364,h:56},SETOK={x:150,y:630,w:240,h:64},SETFB={x:88,y:548,w:174,h:58},SETAU={x:278,y:548,w:174,h:58},AUBACK={x:150,y:724,w:240,h:64},FULL={x:468,y:16,w:56,h:56},BOOKP={x:88,y:630,w:174,h:58},PREV={x:58,y:868,w:204,h:64},SHUT={x:278,y:868,w:204,h:64},FULLP={x:418,y:296,w:52,h:52},BACK={x:278,y:852,w:204,h:64},TUTB={x:58,y:852,w:204,h:64},AGAIN={x:88,y:556,w:174,h:58},HOWP={x:278,y:556,w:174,h:58};
// полный экран: есть не везде (на iPhone браузер не даёт), тогда честно пишем об этом на самой кнопке
let fsFail=-1e9;
const fsElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
function toggleFullscreen(){const fail=()=>{fsFail=performance.now()};
 try{const el=document.documentElement,on=fsElement(),f=on?document.exitFullscreen||document.webkitExitFullscreen:el.requestFullscreen||el.webkitRequestFullscreen;
  if(!f){fail();return}f.call(on?document:el)?.catch?.(fail)}catch(e){fail()}}
/** значки: Google Material Icons (Round), лицензия Apache 2.0; контуры в квадрате 24x24 */
const MI={
 play:'M8 6.82v10.36c0 .79.87 1.27 1.54.84l8.14-5.18a1 1 0 0 0 0-1.69L9.54 5.98A.998.998 0 0 0 8 6.82z',
 restart:'M12 5V2.21c0-.45-.54-.67-.85-.35l-3.8 3.79c-.2.2-.2.51 0 .71l3.79 3.79c.32.31.86.09.86-.36V7c3.73 0 6.68 3.42 5.86 7.29-.47 2.27-2.31 4.1-4.57 4.57-3.57.75-6.75-1.7-7.23-5.01a1 1 0 0 0-.98-.85c-.6 0-1.08.53-1 1.13.62 4.39 4.8 7.64 9.53 6.72 3.12-.61 5.63-3.12 6.24-6.24C20.84 9.48 16.94 5 12 5z',
 help:'M7.92 7.54c-.8-.34-1.14-1.33-.66-2.05C8.23 4.05 9.85 3 11.99 3c2.35 0 3.96 1.07 4.78 2.41.7 1.15 1.11 3.3.03 4.9-1.2 1.77-2.35 2.31-2.97 3.45-.15.27-.24.49-.3.94-.09.73-.69 1.3-1.43 1.3-.87 0-1.58-.75-1.48-1.62.06-.51.18-1.04.46-1.54.77-1.39 2.25-2.21 3.11-3.44.91-1.29.4-3.7-2.18-3.7-1.17 0-1.93.61-2.4 1.34-.35.57-1.08.75-1.69.5zM14 20c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2z',
 book:'M17.5 4.5c-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5-1.45 0-2.99.22-4.28.79C1.49 5.62 1 6.33 1 7.14v11.28c0 1.3 1.22 2.26 2.48 1.94.98-.25 2.02-.36 3.02-.36 1.56 0 3.22.26 4.56.92.6.3 1.28.3 1.87 0 1.34-.67 3-.92 4.56-.92 1 0 2.04.11 3.02.36 1.26.33 2.48-.63 2.48-1.94V7.14c0-.81-.49-1.52-1.22-1.85-1.28-.57-2.82-.79-4.27-.79zM21 17.23c0 .63-.58 1.09-1.2.98-.75-.14-1.53-.2-2.3-.2-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5.92 0 1.83.09 2.7.28.46.1.8.51.8.98v9.47zM13.98 11.01c-.32 0-.61-.2-.71-.52-.13-.39.09-.82.48-.94 1.54-.5 3.53-.66 5.36-.45.41.05.71.42.66.83-.05.41-.42.71-.83.66-1.62-.19-3.39-.04-4.73.39-.08.01-.16.03-.23.03zm0 2.66c-.32 0-.61-.2-.71-.52-.13-.39.09-.82.48-.94 1.53-.5 3.53-.66 5.36-.45.41.05.71.42.66.83-.05.41-.42.71-.83.66-1.62-.19-3.39-.04-4.73.39a.97.97 0 0 1-.23.03zm0 2.66c-.32 0-.61-.2-.71-.52-.13-.39.09-.82.48-.94 1.53-.5 3.53-.66 5.36-.45.41.05.71.42.66.83-.05.41-.42.7-.83.66-1.62-.19-3.39-.04-4.73.39a.97.97 0 0 1-.23.03z',
 badge:'M17 10.43V3c0-.55-.45-1-1-1H8c-.55 0-1 .45-1 1v7.43c0 .35.18.68.49.86l4.18 2.51-.99 2.34-2.22.19c-.46.04-.64.59-.3.88l1.69 1.46-.51 2.18c-.1.43.37.77.75.54L12 20.23l1.91 1.15c.38.23.85-.11.75-.54l-.51-2.18 1.69-1.46c.33-.29.16-.84-.29-.88l-2.22-.19-.99-2.34 4.18-2.51c.3-.17.48-.49.48-.85zm-4 1.8-1 .6-1-.6V3h2v9.23z',
 gear:'M19.5 12c0-.23-.01-.45-.03-.68l1.86-1.41c.4-.3.51-.86.26-1.3l-1.87-3.23a.987.987 0 0 0-1.25-.42l-2.15.91c-.37-.26-.76-.49-1.17-.68l-.29-2.31c-.06-.5-.49-.88-.99-.88h-3.73c-.51 0-.94.38-1 .88l-.29 2.31c-.41.19-.8.42-1.17.68l-2.15-.91c-.46-.2-1-.02-1.25.42L2.41 8.62c-.25.44-.14.99.26 1.3l1.86 1.41a7.343 7.343 0 0 0 0 1.35l-1.86 1.41c-.4.3-.51.86-.26 1.3l1.87 3.23c.25.44.79.62 1.25.42l2.15-.91c.37.26.76.49 1.17.68l.29 2.31c.06.5.49.88.99.88h3.73c.5 0 .93-.38.99-.88l.29-2.31c.41-.19.8-.42 1.17-.68l2.15.91c.46.2 1 .02 1.25-.42l1.87-3.23c.25-.44.14-.99-.26-1.3l-1.86-1.41c.03-.23.04-.45.04-.68zm-7.46 3.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z',
 sound:'M3 10v4c0 .55.45 1 1 1h3l3.29 3.29c.63.63 1.71.18 1.71-.71V6.41c0-.89-1.08-1.34-1.71-.71L7 9H4c-.55 0-1 .45-1 1zm13.5 2A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 4.45v.2c0 .38.25.71.6.85C17.18 6.53 19 9.06 19 12s-1.82 5.47-4.4 6.5c-.36.14-.6.47-.6.85v.2c0 .63.63 1.07 1.21.85C18.6 19.11 21 15.84 21 12s-2.4-7.11-5.79-8.4c-.58-.23-1.21.22-1.21.85z',
 mute:'M3.63 3.63a.996.996 0 0 0 0 1.41L7.29 8.7 7 9H4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h3l3.29 3.29c.63.63 1.71.18 1.71-.71v-4.17l4.18 4.18c-.49.37-1.02.68-1.6.91-.36.15-.58.53-.58.92 0 .72.73 1.18 1.39.91.8-.33 1.55-.77 2.22-1.31l1.34 1.34a.996.996 0 1 0 1.41-1.41L5.05 3.63c-.39-.39-1.02-.39-1.42 0zM19 12c0 .82-.15 1.61-.41 2.34l1.53 1.53c.56-1.17.88-2.48.88-3.87 0-3.83-2.4-7.11-5.78-8.4-.59-.23-1.22.23-1.22.86v.19c0 .38.25.71.61.85C17.18 6.54 19 9.06 19 12zm-8.71-6.29-.17.17L12 7.76V6.41c0-.89-1.08-1.33-1.71-.7zM16.5 12A4.5 4.5 0 0 0 14 7.97v1.79l2.48 2.48c.01-.08.02-.16.02-.24z',
 full:'M6 14c-.55 0-1 .45-1 1v3c0 .55.45 1 1 1h3c.55 0 1-.45 1-1s-.45-1-1-1H7v-2c0-.55-.45-1-1-1zm0-4c.55 0 1-.45 1-1V7h2c.55 0 1-.45 1-1s-.45-1-1-1H6c-.55 0-1 .45-1 1v3c0 .55.45 1 1 1zm11 7h-2c-.55 0-1 .45-1 1s.45 1 1 1h3c.55 0 1-.45 1-1v-3c0-.55-.45-1-1-1s-1 .45-1 1v2zM14 6c0 .55.45 1 1 1h2v2c0 .55.45 1 1 1s1-.45 1-1V6c0-.55-.45-1-1-1h-3c-.55 0-1 .45-1 1z',
 unfull:'M6 16h2v2c0 .55.45 1 1 1s1-.45 1-1v-3c0-.55-.45-1-1-1H6c-.55 0-1 .45-1 1s.45 1 1 1zm2-8H6c-.55 0-1 .45-1 1s.45 1 1 1h3c.55 0 1-.45 1-1V6c0-.55-.45-1-1-1s-1 .45-1 1v2zm7 11c.55 0 1-.45 1-1v-2h2c.55 0 1-.45 1-1s-.45-1-1-1h-3c-.55 0-1 .45-1 1v3c0 .55.45 1 1 1zm1-11V6c0-.55-.45-1-1-1s-1 .45-1 1v3c0 .55.45 1 1 1h3c.55 0 1-.45 1-1s-.45-1-1-1h-2z',
 pause:'M8 19c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2s-2 .9-2 2v10c0 1.1.9 2 2 2zm6-12v10c0 1.1.9 2 2 2s2-.9 2-2V7c0-1.1-.9-2-2-2s-2 .9-2 2z',
 heart:'M13.35 20.13c-.76.69-1.93.69-2.69-.01l-.11-.1C5.3 15.27 1.87 12.16 2 8.28c.06-1.7.93-3.33 2.34-4.29 2.64-1.8 5.9-.96 7.66 1.1 1.76-2.06 5.02-2.91 7.66-1.1 1.41.96 2.28 2.59 2.34 4.29.14 3.88-3.3 6.99-8.55 11.76l-.1.09z',
 bolt:'M10.67 21c-.35 0-.62-.31-.57-.66L11 14H7.5c-.88 0-.33-.75-.31-.78 1.26-2.23 3.15-5.53 5.65-9.93a.577.577 0 0 1 1.07.37l-.9 6.34h3.51c.4 0 .62.19.4.66-3.29 5.74-5.2 9.09-5.75 10.05-.1.18-.29.29-.5.29z',
 check:'M9 16.17 5.53 12.7a.996.996 0 1 0-1.41 1.41l4.18 4.18c.39.39 1.02.39 1.41 0L20.29 7.71a.996.996 0 1 0-1.41-1.41L9 16.17z'};
const miPath={};
/** значок name с центром (x, y), size пикселей */
function mi(name,x,y,size,col){if(!globalThis.Path2D)return;g.save();g.translate(x-size/2,y-size/2);g.scale(size/24,size/24);g.fillStyle=col;g.fill(miPath[name]??=new Path2D(MI[name]));g.restore()}
/** круглая кнопка полного экрана */
function fsButton(r){const x=r.x+r.w/2,y=r.y+r.h/2;card(r.x,r.y,r.w,r.h,r.h/2);mi(fsElement()?'unfull':'full',x,y,38,UI.ink);
 if(performance.now()-fsFail<2500)pill('Not available here',Math.min(x,W-96),r.y+r.h+10,UI.cream,14)} // на iPhone полного экрана нет
/** прямоугольник со скруглёнными краями */
function rr(x,y,w,h,r,col){r=Math.max(0,Math.min(r,w/2,h/2));g.fillStyle=col;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()}
/** мягкая «подушечка» с тенью */
function card(x,y,w,h,r,col=UI.cream){rr(x,y+4,w,h,r,'rgba(20,50,70,.22)');rr(x,y,w,h,r,col)}
function ink(t,x,y,px,col=UI.ink,weight=700,align='center'){g.fillStyle=col;g.font=weight+' '+px+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign=align;g.fillText(t,x,y)}
function button(r,t,col,px=22,tcol=UI.ink){card(r.x,r.y,r.w,r.h,r.h/2,col);ink(t,r.x+r.w/2,r.y+r.h/2+px*.36,px,tcol,800)}
function outline(x,y,w,h,r,col,width){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.stroke()}
/** выбранная утка в меню живая: время от времени поворачивает голову и дёргает хвостиком */
function menuDuck(i,x,y,h,now){const pf=ART[i?'drake':'duck'];if(!prefabReady(pf))return false;
 const k=(now%4.6)/1.5,head=k<1?24*Math.sin(k*Math.PI)*(Math.floor(now/4.6)%2?-1:1):0,q=((now+1.8)%3.3)/.55,tail=q<1?16*Math.sin(q*Math.PI*6)*(1-q):0;
 g.save();g.translate(x-h*pf.w/pf.h/2,y);g.scale(h/pf.h,h/pf.h);drawPrefab(g,pf,0,{land:true,turn:{head,tail}});g.restore();return true}
/** карточка выбора: выбранная приподнята, с галочкой и бегущим бликом; на другой подсказка «нажми» */
function duckCard(c,i,now){const on=S.skin===i,im=i?drake:pic,x=c.x,y=c.y-(on?4:0);
 card(x,y,CW,CH,30,on?UI.cream:'rgba(255,247,234,.62)');
 const dh=168,top=y+12+(on?Math.sin(now*2.2)*2:0);
 if(!(on&&menuDuck(i,x+CW/2,top,dh,now))&&im.width){const w=dh*46/105;g.drawImage(im,x+CW/2-w/2,top,w,dh)}
 ink(c.n,x+CW/2,y+CH-34,18,UI.ink,800);ink(on?'Selected':'Tap to choose',x+CW/2,y+CH-12,15,on?'#3f8a61':'#7d6453',on?800:600);
 if(!on)return;
 // блик раз в 2,4 с: косая светлая полоса внутри карточки
 const k=(now%2.4)/.9;if(k<1){const sx=x-90+(CW+180)*k;g.save();g.beginPath();g.roundRect?g.roundRect(x,y,CW,CH,30):g.rect(x,y,CW,CH);g.clip();
  const q=g.createLinearGradient(sx-45,y,sx+45,y+36);q.addColorStop(0,'rgba(255,214,110,0)');q.addColorStop(.5,'rgba(255,214,110,.5)');q.addColorStop(1,'rgba(255,214,110,0)');g.fillStyle=q;g.fillRect(x,y,CW,CH);g.restore()}
 outline(x,y,CW,CH,30,UI.mint,7);
 const bx=x+CW-18,by=y+18;oval(bx,by,17,17,UI.mint);mi('check',bx,by,26,UI.ink)}
/** большая кнопка старта: название режима и пояснение под ним */
function playButton(r,icon,t,sub_,col){card(r.x,r.y,r.w,r.h,34,col);
 g.font='800 30px ui-rounded,"SF Pro Rounded",Nunito,system-ui';const tw=g.measureText(t)?.width??t.length*17,x=r.x+(r.w-tw-34)/2,y=r.y+31;
 if(icon==='play')mi('play',x+11,y,34,UI.ink);
 else{g.save();g.translate(x+11,y);g.scale(1.25,1.25);featherIcon(0,0);g.restore()}
 ink(t,x+34,r.y+41,30,UI.ink,800,'left');ink(sub_,r.x+r.w/2,r.y+64,15,'#6b4f3d',700)}
function menu(){g.fillStyle='rgba(30,70,100,.66)';fillAll();
 if(flyPic.width){oval(W/2,114,76,76,UI.cream);picture(flyPic,W/2,114,88)} // значок игры: летящая утка
 ink('Mallard Story',W/2,238,46,'#ffe08a',800);ink('A cozy winter adventure',W/2,274,20,UI.cream,600);
 ink('Choose your duck',W/2,311,23,'#ffe08a',800);
 const now=performance.now()/1000;
 CARDS.forEach((c,i)=>duckCard(c,i,now));
 // миссия выбранной утки: «хвостик» и общая мятная рамка связывают подпись с карточкой
 const about=S.skin?['Find a female, keep her safe','and lead her to the nest']:['Feed your ducklings','and lead them to the nest'],sel=CARDS[S.skin],mx=sel.x+CW/2;
 card(70,576,400,96,26);outline(70,576,400,96,26,UI.mint,5);
 g.fillStyle=UI.mint;g.beginPath();g.moveTo(mx-20,576);g.lineTo(mx,558);g.lineTo(mx+20,576);g.closePath();g.fill();
 ink(sel.n,W/2,602,17,'#3f8a61',800);ink(about[0],W/2,632,20);ink(about[1],W/2,658,20);
 playButton(PLAY,'play','PLAY','adventure',UI.sun);playButton(CALM,'feather','RELAX','explore, no enemies','#b9e6f7');iconButton(BOOK,'book','Duck book',UI.mint,21);iconButton(MEDALS,'badge','My badges',UI.mint,21);iconButton(HOW,'help','How to play',UI.cream,19);iconButton(SETB,'gear','Settings',UI.cream,19);fsButton(FULL);
 ink(COPYRIGHT+' · '+VERSION,W/2,945,12,'rgba(255,247,234,.7)',400)}
const RULES=[
 ['Move','Drag the paw up to swim, sideways to steer.'],
 ['Dive','Tap the paw to find food under water.'],
 ['Fly','Press the Fly button. It costs lots of energy.'],
 ['Six places','River, floes, snow, swamp, village, city.'],
 ['Save energy','Walking and strong current tire you out.'],
 ['Dry feathers','Dives soak them. Rest on land to preen.'],
 ['Stay safe','Fox, gull, cat, catfish, whirlpools, lines, boats.'],
 ['Family','Lead ducklings, or your female, to the nest.'],
 ['Pause','Sound and restart live in the pause menu.']];
function helpScreen(){g.fillStyle='rgba(30,70,100,.8)';fillAll();card(20,30,W-40,H-60,34);
 ink('How to play',W/2,86,34,UI.ink,800);
 RULES.forEach(([t,d],i)=>{const y=118+i*81;oval(62,y+26,19,19,[UI.mint,UI.sun,UI.blue,UI.pink][i%4]);ink(i+1,62,y+33,19,UI.ink,800);
  ink(t,96,y+21,21,UI.ink,800,'left');ink(d,96,y+47,17,'#7d6453',600,'left')});
 button(TUTB,'Tutorial',UI.mint,23);button(BACK,'Got it',UI.sun,24)}
/** энциклопедия врагов: как спастись и интересный факт (по четыре на страницу) */
const creature=(type,x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);type.prototype.body.call({st:'sit',walk:false,side:0,a:0},0,0,false);g.restore()};
const ENEMIES=[
 ['Fox','Bites the duck and grabs ducklings.','Stay away from the bank.',['It can hear a mouse moving','under deep snow.'],(x,y)=>creature(Fox,x,y+4,.85)],
 ['Gull','Snatches ducklings.','Keep ducklings off its bank.',['Gulls can drink sea water:','glands remove the salt.'],(x,y)=>creature(Gull,x,y,.95)],
 ['Catfish','Pulls ducklings under water.','Swim away when it shows up.',['It can taste with the skin','all over its body.'],(x,y)=>{g.save();g.translate(x,y);g.rotate(.5);picture(som,0,0,34);g.restore()}],
 ['Pike','Bites and grabs, even under water.','Fly over or keep far away.',['A pike can swallow prey','half as long as itself.'],(x,y)=>{g.save();g.translate(x,y);g.scale(.4,.4);g.translate(-106,0);Pike.prototype.body.call({a:-Math.PI/2},0,0,true);g.restore()}],
 ['Cat','Snatches ducklings from the bank.','Keep ducklings off its bank.',['Its whiskers help it feel','the way in the dark.'],(x,y)=>creature(Cat,x,y+4,.95)],
 ['Rival drake','Pecks anyone who gets close.','Do not swim near a pair.',['In summer drakes turn brown','and look like females.'],(x,y)=>picture(drake,x,y,84)],
 ['Fishing line','Tangles and hurts the duck.','Wait, go around or dive under.',['Lost line can stay in water','for hundreds of years.'],(x,y)=>{g.lineCap='round';g.strokeStyle=UI.ink;g.lineWidth=3;g.beginPath();g.moveTo(x-22,y-36);g.quadraticCurveTo(x+6,y-20,x+8,y+2);g.arc(x-4,y+12,15,-.6,Math.PI+.3);g.stroke();g.lineCap='butt';oval(x+6,y-6,8,11,UI.coral)}],
 ['Boat','Crashes into the duck.','Move aside or dive under it.',['Boat waves can flood nests','built close to the water.'],(x,y)=>picture(boatPic,x,y,86)],
 ['Whirlpool','Spins a lone duck, splits a family.','Fly away or swim around it.',['Some ducks spin in circles','to stir up food.'],(x,y)=>{g.save();g.translate(x,y);g.scale(.42,.42);Whirl.prototype.drawWhirl.call({x:0,y:0,held:true});g.restore()}],
 ['Rapids','Four times slower and very tiring.','Fly over: same energy, much faster.',['Torrent ducks live among','waterfalls in the Andes.'],(x,y)=>{for(let i=0;i<14;i++)oval(x-30+hash(i*3)*60,y-18+hash(i*7)*36,4+hash(i)*7,3+hash(i)*5,i%2?'#ffffff':'#8fd0e8')}],
 ['Rocks','Block the way near the bank.','Swim around, dive or fly over.',['Ducks swallow small stones','to help grind their food.'],(x,y)=>{for(const[dx,dy_,r]of[[0,0,22],[20,12,13],[-18,14,10]]){oval(x+dx,y+dy_,r,r*.76,'#56707f');oval(x+dx-r*.2,y+dy_-r*.2,r*.6,r*.4,'#7590a0')}}],
 ['Side stream','Pushes the duck to the other bank.','Fly over, or paddle and tire.',['Ducks angle their bodies','to cross a fast current.'],(x,y)=>{g.lineCap='round';g.strokeStyle='#2f8fc4';g.lineWidth=5;for(const k of[-14,0,14]){g.beginPath();g.moveTo(x-28,y+k);g.quadraticCurveTo(x-4,y+k-8,x+26,y+k*1.3);g.stroke()}g.lineCap='butt'}],
  ['Oil slick','Drifts at you and hurts.','Swim aside early or dive.',['Oil sticks to feathers','and lets cold water in.'],(x,y)=>{oval(x,y,32,25,'#1c181e');g.lineWidth=4;g.strokeStyle='#96809f';g.beginPath();g.ellipse(x,y,22,16,.3,0,7);g.stroke();g.strokeStyle='#5a9696';g.beginPath();g.ellipse(x+2,y,11,8,-.3,0,7);g.stroke()}],
 ['Old car','Rusty wreck in dirty water.','Swim around it or dive under.',['Oil from one old car','can spoil lots of water.'],(x,y)=>picture(wreckPic,x,y,84)],
 ['Sewage','Poisons the duck fast.','Never swim in the brown water.',['Dirt spoils waterproof feathers,','and the duck gets cold.'],(x,y)=>picture(bio,x,y,58)]];
/** страница «меню утки»: что можно и что нельзя */
const lettuce=(x,y)=>{oval(x,y,19,17,'#7fbf5a');oval(x-5,y-3,11,10,'#9ed474');g.strokeStyle='#e3f3cf';g.lineWidth=2;g.beginPath();g.moveTo(x+4,y+14);g.lineTo(x-4,y-8);g.moveTo(x+1,y+4);g.lineTo(x+11,y-4);g.stroke()};
const seeds=(x,y)=>{for(let i=0;i<8;i++){const a=x+Math.cos(i*2.4)*(3+i*1.8),b=y+Math.sin(i*2.4)*(3+i*1.6);oval(a,b,4,6,'#8a6a2c');oval(a,b-1,2.6,4,'#f2d27a')}};
const MENU=[
 ['Peas','village',(x,y)=>picture(peasPic,x,y,40)],['Corn','village, anglers',(x,y)=>picture(cornPic,x,y,42)],
 ['Oats','city, a little',(x,y)=>picture(oatsPic,x,y,44)],['Carrot','village, city',(x,y)=>{g.save();g.translate(x,y);g.scale(1.3,1.3);carrotArt(0,0);g.restore()}],
 ['Algae','river, swamp',(x,y)=>picture(algaePic,x,y,44)],['Snails','river, swamp',(x,y)=>picture(snailPic,x,y,22)],
 ['Seeds','wild river',seeds],['Salad','village',lettuce]];
/** сколько энергии даёт еда из меню (порядок как в MENU): береговая из VALUE, донная - за нырок */
const MENU_EN=[VALUE[0][1],VALUE[1][1],VALUE[2][1],VALUE[4][1],...BOTTOM_EN,VALUE[5][1]];
function menuPage(){
 ink('Good for ducks',W/2,118,23,'#3f8f62',800);
 MENU.forEach(([n,where,icon],i)=>{const x=36+(i%2)*238,y=132+(i>>1)*98;rr(x,y,230,90,22,'#f4e8d8');oval(x+46,y+45,34,34,'#d8efe0');icon(x+46,y+45);
  ink(n,x+92,y+42,21,UI.ink,800,'left');ink(where,x+92,y+67,14,UI.soft,700,'left');
  boltIcon(x+182,y+38,'#f0ac1c');ink('+'+MENU_EN[i],x+222,y+44,17,'#b9780a',800,'right')});
 ink('Also: insects, worms, duckweed, small fish',W/2,546,17,UI.ink,700);
 rr(36,568,468,276,24,'#ffe1dc');ink('Bad for ducks',W/2,610,25,'#c22f27',800);
 picture(bread,96,682,62);ink('Bread',150,664,22,UI.ink,800,'left');
 boltIcon(330,657,'#f0ac1c');ink('+16',346,664,19,'#b9780a',800,'left');heartIcon(418,657,'#e5483f');ink('−'+DAMAGE.bread,434,664,19,'#c22f27',800,'left');
 ['Fills the belly,','but has little goodness.','It pollutes the water too.','And it does not count as food.'].forEach((t,k)=>ink(t,150,690+k*23,17,UI.ink,600,'left'));
 ink('Also no chips, sweets,',W/2,790,18,UI.ink,700);ink('salty snacks or citrus fruit.',W/2,816,18,UI.ink,700)}
function bookScreen(){g.fillStyle='rgba(30,70,100,.8)';fillAll();card(20,24,W-40,H-46,34);
 const pages=Math.ceil(ENEMIES.length/4),menu=S.book>pages;
 ink(menu?'Duck menu':'Enemies',W/2,78,34,UI.ink,800);
 const first=(S.book-1)*4;
 if(menu)menuPage();else
 ENEMIES.slice(first,first+4).forEach(([name,danger,tip,fact,icon],i)=>{const y=100+i*188;rr(36,y,468,176,24,'#f4e8d8');
  oval(92,y+88,48,48,['#d8efe0','#ffe9b8','#d3ecfa','#fbdbe7'][i]);icon(92,y+88);
  ink(name,154,y+31,22,UI.ink,800,'left');ink(danger,154,y+56,16,'#c22f27',800,'left');ink(tip,154,y+80,16,'#3f8f62',800,'left');
  ink('Did you know?',154,y+112,14,UI.soft,800,'left');fact.forEach((t,k)=>ink(t,154,y+135+k*22,16,UI.ink,600,'left'))});
 button(PREV,menu?'Enemies':S.book===pages?'Duck menu':'Page '+(S.book+1),UI.track,21);button(SHUT,'Got it',UI.sun,24)}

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
 let x=40;const y=116,next=()=>{x+=62};
 featherDial(x,y);next();
 if(S.kids){const low=S.kfed<30;dial(x,y,S.kfed/100,S.fed>0?UI.mint:low?UI.coral:UI.sun,(cx,cy)=>picture(S.skin?pic:kp,cx,cy,S.skin?32:24),low&&Math.floor(S.t*3)%2===0);
  if(!S.skin){oval(x+20,y+19,12,12,UI.ink);ink(S.kids,x+20,y+24,15,UI.cream,800)}next()}
 if(S.skin&&S.kids){dial(x,y,S.mhp/100,UI.pink,(cx,cy)=>heartIcon(cx,cy,UI.pink),S.mhurt>0&&Math.floor(S.t*8)%2===0);next()}
 const t=S.temp;dial(x,y,(t+20)/20,t>-8?'#ffa36b':t>-14?UI.blue:'#4f8dff',(cx,cy)=>ink(Math.round(t)+'°',cx+2,cy+6,17,UI.ink,800));
}
/** сверху по центру: метры и утята дома (у селезня — путь до гнезда) */
function tally(){const x=205,y=16;card(x,y,220,40,20);
 ink(Math.floor(S.d/40)+' m',x+40,y+27,18,UI.ink,800);
 picture(cornPic,x+92,y+20,26);ink(S.food,x+115,y+27,18,UI.ink,800);
 const nst=S.list.find(o=>o.k==='nest'&&o.y<dy()+80),left=Math.max(0,Math.floor((nst?dy()-nst.y:S.next.nest+dy()+130)/40));
 picture(S.skin?eggs:kp,x+152,y+20,S.skin?26:26);ink(S.skin?left+'m':S.home,x+190,y+27,S.skin?15:18,UI.ink,800);
 if(S.skin&&S.home){card(x+140,y+48,80,28,14);ink('Home '+S.home,x+180,y+67,14,UI.ink,800)}}
function pill(t,x,y,col=UI.cream,px=17){g.font='800 '+px+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';const w=(g.measureText(t)?.width??t.length*px*.56)+32;card(x-w/2,y,w,px+17,(px+17)/2,col);ink(t,x,y+px+5,px,UI.ink,800)}
// корм прямо под уткой: можно нырять
let hintFrom=0,hintSeen=-9;
function hint(f,b){const p=.5+.5*Math.sin(S.t*2.2),x=S.x,y=dy();
 if(S.t-hintSeen>.25||S.t<hintSeen)hintFrom=S.t;hintSeen=S.t;const a=Math.min(1,(S.t-hintFrom)/.4);
 g.lineWidth=1.8;g.strokeStyle='rgba(190,242,208,'+(.85*a)+')';g.beginPath();g.ellipse(x,y,40+p*2.5,56+p*2.5,0,0,7);g.stroke();
 g.lineWidth=1;g.strokeStyle='rgba(190,242,208,'+(.35*a*(1-p*.5))+')';g.beginPath();g.ellipse(x,y,45+p*5,61+p*5,0,0,7);g.stroke();
 g.lineWidth=2;g.strokeStyle='rgba(152,220,174,'+(a*(1-p*.6))+')';g.beginPath();g.arc(b.x,b.y,63+p*4,0,7);g.stroke();
 const t=f===4?'Maybe food here':f?FOOD[f-1]+' below':'Log! Dive under';
 pill(t,Math.max(110,Math.min(W-110,x)),y-116-p*4,UI.mint)}
function iconButton(r,icon,t,col,px){card(r.x,r.y,r.w,r.h,r.h/2,col);g.font='800 '+px+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';
 const tw=g.measureText(t)?.width??t.length*px*.56,x=r.x+(r.w-tw-30)/2,y=r.y+r.h/2;
 mi(icon,x+11,y,27,UI.ink);
 ink(t,x+30,y+px*.36,px,UI.ink,800,'left')}
function speakerIcon(x,y,on){mi(on?'sound':'mute',x,y,32,UI.ink)}
/** громкость: круглая кнопка с динамиком и ползунок (пауза и настройки) */
function volumeRow(){ const{x0,x1,y}=VOL,w=x1-x0,on=!muted&&vol>0;
 card(SND.x,SND.y,SND.w,SND.h,SND.h/2,on?UI.blue:UI.track);speakerIcon(SND.x+SND.w/2,SND.y+SND.h/2,on);
 rr(x0,y-6,w,12,6,UI.track);if(vol>0)rr(x0,y-6,Math.max(12,w*vol),12,6,on?UI.blue:'#b9aca0');oval(x0+w*vol,y,17,17,on?UI.blue:'#b9aca0');oval(x0+w*vol,y,9,9,UI.cream);}
/** ссылка на Google-форму отзывов: пока пусто, кнопка честно пишет «скоро» */
const FEEDBACK_URL='https://forms.gle/GKsbzXQBwot22fFU6';
let fbSoon=-1e9;
function feedback(){if(FEEDBACK_URL)window.open(FEEDBACK_URL,'_blank','noopener');else fbSoon=performance.now()}
const COPYRIGHT='© frosofco.com, 2026';
/** авторы звуков: первая часть имени исходного файла с Pixabay */
const SOUND_AUTHORS=['freesound_community','soul_serenity_sounds','dragon-studio','universfield','spinopel','stepir44','mixtified_yt','u_up4clmd95a','mightuser'];
/** настройки до начала игры: звук, подписи, отзыв и авторы (S.set=2) */
function settingsScreen(){g.fillStyle='rgba(30,70,100,.8)';fillAll();
 if(S.set===2){card(50,232,W-100,584,34); // карточка авторов выше настроек: список звуковиков растёт
  ink('Authors',W/2,292,34,UI.ink,800);
  ink('Dzmitry Ivanou',W/2,346,24,UI.ink,800);ink('Idea, game design and art',W/2,371,16,UI.soft,700);
  ink('Claude (Anthropic)',W/2,418,24,UI.ink,800);ink('Lead programmer',W/2,443,16,UI.soft,700);
  ink('Sounds from Pixabay',W/2,498,19,'#3f8a61',800);
  SOUND_AUTHORS.forEach((n,i)=>ink(n,i%2?W*.69:W*.31,532+(i>>1)*26,16,UI.ink,600));
  ink('Icons: Google Material Icons',W/2,676,13,UI.soft,400);ink(COPYRIGHT+' · '+VERSION,W/2,698,13,UI.soft,400);button(AUBACK,'Back',UI.sun,24);return}
 card(50,276,W-100,462,34);
 ink('Settings',W/2,340,34,UI.ink,800);volumeRow();
 button(SETN,'Food names: '+NAMES[Awards.data.names],UI.track,20);
 button(SETFB,'Feedback',UI.mint,20);button(SETAU,'Authors',UI.track,20);button(SETOK,'Done',UI.sun,24);
 if(performance.now()-fbSoon<2500)pill('Feedback form is coming soon',W/2,704,UI.mint,15)}
/** отладка: кнопки прыжка по локациям в паузе. Спрятаны (DEBUG=0); чтобы вернуть, поставить DEBUG=1 */
const DEBUG=0;
const WARPS=[['River',600],['Ice drift',2050],['Ice holes',150],['Snowfield',5150],['Swamp',7600],['Village',10500],['City',17500]]
 .map(([name,p],i)=>({name,p,x:62+(i%3)*142,y:136+Math.floor(i/3)*48,w:132,h:42}));
function warp(q){
 const w0=Math.max(0,S.d-dy());S.d=w0-phase(w0)+q.p+dy();
 S.list=[];S.walk=0;S.dive=0;S.fly=0;
 if(q.name==='Ice drift')for(let y=H+40;y>-200;y-=ICEDRIFT.row)iceRow(y);
 if(q.name==='Ice holes'){let o;for(let t=0;t<60;t++){o=make('sheet');if(o.ch)break}o.y=-60;o.place(S.d-o.y);S.list.push(o)}
}
function debugPanel(){card(50,112,W-100,166,24);ink('DEBUG: jump to',W/2,126,11,UI.soft,700);
 for(const q of WARPS)button(q,q.name,UI.track,17)}
/** меню паузы: громкость, звук, продолжить, заново, правила */
function pauseMenu(){g.fillStyle='rgba(30,70,100,.6)';fillAll();card(50,276,W-100,528,34);
 ink('Paused',W/2,340,34,UI.ink,800);
 volumeRow();
 iconButton(RESUME,'play','Resume',UI.mint,26);
 iconButton(AGAIN,'restart','Restart',UI.track,20);iconButton(HOWP,'help','How to play',UI.track,20);iconButton(BOOKP,'book','Duck book',UI.track,20);
 iconButton(BADGEP,'badge','My badges',UI.mint,20);button(NAMESP,'Names: '+NAMES[Awards.data.names],UI.track,20);fsButton(FULLP);
 ink((S.relax?'Relax explore · ':'')+VERSION+' · FPS '+fps,W/2,786,13,UI.soft,600);
 if(DEBUG)debugPanel()}
function ui(){
 if(S.help){helpScreen();return}
 if(S.book){bookScreen();return}
 if(S.badges){badgesScreen();return}
 if(S.set){settingsScreen();return}
 if(S.mode==='start'){menu();return}
 if(S.mode==='over'){overScreen();return}
 g.save();g.translate(0,-hudLift()); // верхняя панель
 meters();tally();fatCount(205,64);healButton();badgeToast();
 const warn=warning();if(warn&&!S.paused)pill(warn,W/2,162,S.preen?UI.mint:'#ffe2c4');
 if(S.banner>0&&!S.paused&&!tutOn()){const w=WX[S.wx],m=S.msg||[w.n,w.s];g.globalAlpha=Math.min(1,S.banner);card(70,212,W-140,74,28);ink(m[0],W/2,245,25,UI.ink,800);ink(m[1],W/2,271,15,'#7d6453',600);g.globalAlpha=1}
 g.restore();
 const b=btn(),ready=S.air>=1&&!S.walk&&!S.isle&&!S.fly&&!S.ford,dry=S.walk||S.isle||S.ford;
 // джойстик едет за пальцем: лапка под пальцем, круг отстаёт на силу нажатия; выше H-200 не лезет, чтобы не закрыть утку
 let kx=W/2,ky=H-90,ox=0,oy=0;
 if(main!==null){kx=Math.max(40,Math.min(W-40,fx));ky=Math.max(H-200,Math.min(H-30,fy));ox=jx*34;oy=S.ty<0?S.ty/110*45:S.ty/60*30}
 oval(kx-ox,ky-oy,60,60,'rgba(255,247,234,.32)');
 // полный ход: кольцо подсвечивается, дальше тянуть незачем
 if(main!==null&&S.ty<=-108){g.strokeStyle=UI.sun;g.lineWidth=6;g.beginPath();g.arc(kx-ox,ky-oy,60,0,7);g.stroke()}
 knob(kx,ky);
 // нырок — тычок по лапке: тонкое кольцо вокруг неё показывает воздух
 {const air=S.dive>0?S.dive/S.dur:S.air;g.lineCap='round';g.lineWidth=5;g.strokeStyle=air>=1&&!dry?UI.mint:UI.blue;g.globalAlpha=dry?.3:.9;
  if(air>0){g.beginPath();g.arc(kx-ox,ky-oy,55,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,air));g.stroke()}g.lineCap='butt';
  // подпись под кругом кнопки, на тёмной подложке, чтобы читалась и на снегу
  const ly=Math.min(H+OY-9,ky-oy+79);rr(kx-ox-40,ly-14,80,19,9,'rgba(30,45,60,.45)');
  ink('tap · Dive',kx-ox,ly,13,UI.cream,800);g.globalAlpha=1}
 flyButton(b);
 const blocked=S.dive<=0&&ready&&!S.paused&&!!logAhead(),fh=S.dive<=0&&ready&&!S.paused&&!blocked?foodHere():0;
 if(blocked)hint(0,pawAt());
 if(fh)hint(fh,pawAt());
 tutDraw();
 if(S.paused)pauseMenu();
 // пауза
 const py=42-hudLift();oval(W-42,py+4,29,29,'rgba(20,50,70,.22)');oval(W-42,py,29,29,UI.cream);mi(S.paused?'play':'pause',W-42,py,38,UI.ink);
}
