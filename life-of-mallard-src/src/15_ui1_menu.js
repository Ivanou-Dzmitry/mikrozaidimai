// Стартовый экран и правила How to play.
/** квадратная кнопка: значок сверху, подпись снизу */
function tile(r,icon,t,col){card(r.x,r.y,r.w,r.h,24,col);mi(icon,r.x+r.w/2,r.y+32,32,UI.ink);ink(t,r.x+r.w/2,r.y+68,15,UI.ink,800)}
function menu(){g.fillStyle='rgba(30,70,100,.66)';fillAll();
 if(flyPic.width){oval(W/2,114,76,76,UI.cream);picture(flyPic,W/2,114,88)} // значок игры: летящая утка
 gameName(238);ink('A cozy winter adventure',W/2,274,20,UI.cream,600);
 ink('Tap to choose your duck',W/2,311,23,'#ffe08a',800);
 const now=performance.now()/1000;
 CARDS.forEach((c,i)=>duckCard(c,i,now));
 // миссия выбранной утки: «хвостик» и общая мятная рамка связывают подпись с карточкой
 const about=S.skin?['Find a female, keep her safe','and lead her to the nest']:['Feed your ducklings','and lead them to the nest'],sel=CARDS[S.skin],mx=sel.x+CW/2;
 card(70,576,400,72,24);outline(70,576,400,72,24,UI.mint,5);
 g.fillStyle=UI.mint;g.beginPath();g.moveTo(mx-20,576);g.lineTo(mx,558);g.lineTo(mx+20,576);g.closePath();g.fill();
 ink(about[0],W/2,607,20,'#6b5445',400);ink(about[1],W/2,633,20,'#6b5445',400);
 ink('Game modes',W/2,677,20,'#ffe08a',800);
 playButton(PLAY,'play','PLAY','adventure',UI.sun);playButton(CALM,'feather','RELAX','explore, no enemies','#b9e6f7');tile(BOOK,'book','Duck book',UI.mint);tile(MEDALS,'badge','Badges',UI.mint);tile(HOW,'help','Help',UI.cream);tile(SETB,'gear','Settings',UI.cream);fsButton(FULL);
 ink(COPYRIGHT+' · '+VERSION,W/2,945,12,'rgba(255,247,234,.7)',400)}
const RULES=[
 ['Swim','Drag the paw up. Steer left and right.'],
 ['Dive','Tap the paw to eat food under water.'],
 ['Fly','Fly over danger. It costs energy.'],
 ['Stay alive','Eat, rest on islands, avoid enemies.'],
 ['Family','Lead ducklings, or your female, to the nest.']];
function helpScreen(){g.fillStyle='rgba(30,70,100,.8)';fillAll();card(20,30,W-40,H-60,34);
 ink('How to play',W/2,86,34,UI.ink,800);
 RULES.forEach(([t,d],i)=>{const y=140+i*108;oval(62,y+26,21,21,[UI.mint,UI.sun,UI.blue,UI.pink][i%4]);ink(i+1,62,y+33,20,UI.ink,800);
  ink(t,98,y+20,24,UI.ink,800,'left');ink(d,98,y+50,18,'#7d6453',600,'left')});
 rr(48,702,W-96,92,26,'#fdeeb8');oval(88,748,27,27,'#fff');g.save();g.translate(88,747);g.scale(1.6,1.6);fatIcon(0,0,'#e39b12');g.restore();ink('Extra food is stored as fat.',W/2+20,740,19,UI.ink,800);ink('Fat can heal you and save you.',W/2+20,768,17,'#7d6453',600);
 button(TUTB,'Tutorial',UI.track,23);iconButton(BACK,'check','OK',UI.mint,24)}
