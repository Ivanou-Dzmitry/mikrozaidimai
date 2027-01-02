// Настройки, отладка, пауза и общий вызов отрисовки интерфейса ui().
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
  ink('Icons: Google Material Icons · Font: Chewy',W/2,676,13,UI.soft,400);ink(COPYRIGHT+' · '+VERSION,W/2,698,13,UI.soft,400);button(AUBACK,'Back',UI.sun,24);return}
 card(50,276,W-100,462,34);
 ink('Settings',W/2,340,34,UI.ink,800);volumeRow();
 button(SETN,'Food names: '+NAMES[Awards.data.names],UI.track,20);
 button(SETFB,'Feedback',UI.mint,20);button(SETAU,'Authors',UI.track,20);iconButton(SETOK,'check','OK',UI.mint,24);
 if(performance.now()-fbSoon<2500)pill('Feedback form is coming soon',W/2,704,UI.mint,15)}
/** отладка: кнопки прыжка по локациям в паузе. Спрятаны (DEBUG=0); чтобы вернуть, поставить DEBUG=1 */
const DEBUG=0;
const WARPS=[['River',seg('river').from+200],['Ice drift',DRIFT.from+400],['Ice holes',seg('icefields').from+200],['Snowfield',SNOW.from+250],['Swamp',seg('swamp').from+700],['Village',seg('village').from+1100],['City',seg('city').from+1500]]
 .map(([name,p],i)=>({name,p,x:62+(i%3)*142,y:136+Math.floor(i/3)*48,w:132,h:42}));
function warp(q){
 const w0=Math.max(0,S.d-dy());S.d=w0-phase(w0)+q.p+dy();
 S.list=[];S.pend=[];S.walk=0;S.dive=0;S.fly=0;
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
 iconButton(AGAIN,'restart',restartAsked()?'Tap again to restart':'Restart',restartAsked()?UI.coral:UI.track,restartAsked()?17:20);iconButton(HOWP,'help','How to play',UI.track,20);iconButton(BOOKP,'book','Duck book',UI.track,20);
 iconButton(BADGEP,'badge','My badges',UI.track,20);iconButton(NAMESP,'gear','Settings',UI.track,20);fsButton(FULLP,UI.track);
 ink((S.relax?'Relax explore · ':'')+VERSION+(S.showFps?' · FPS '+fps:''),W/2,786,13,UI.soft,600);
 if(DEBUG)debugPanel()}
function ui(){
 if(S.help){helpScreen();return}
 if(S.quiz){quizScreen();return}
 if(S.book){bookScreen();return}
 if(S.badges){badgesScreen();return}
 if(S.set){settingsScreen();return}
 if(S.mode==='start'){menu();return}
 if(S.mode==='over'){overScreen();return}
 g.save();g.translate(0,-hudLift()); // верхняя панель
 meters();tally();fatCount(262,64);healButton();
 // сверху только одно сообщение: сначала угроза жизни, потом место или погода, значок, подсказка
 const warn=warning(),urgent=warn&&S.hp<25,news=S.banner>0&&!tutOn();
 if(!S.paused){
  if(news&&!urgent){const w=WX[S.wx],m=S.msg||[w.n,w.s];g.globalAlpha=Math.min(1,S.banner);card(70,MSG_Y,W-140,74,28);ink(m[0],W/2,MSG_Y+33,25,UI.ink,800);ink(m[1],W/2,MSG_Y+59,15,'#7d6453',600);g.globalAlpha=1}
  else if(Awards.queue[0]&&!urgent&&!tutOn())badgeToast();
  else if(warn&&!tutOn())pill(warn,W/2,MSG_Y,S.preen?UI.mint:UI.alert,18,S.preen?UI.ink:'#fff')}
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
