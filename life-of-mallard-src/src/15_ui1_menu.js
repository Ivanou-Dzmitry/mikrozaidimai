// Стартовый экран и правила How to play.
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
