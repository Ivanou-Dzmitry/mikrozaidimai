// «Чей след?»: цепочка следов и кнопка с вопросом. Ответил верно — получил жир.
/** звери игры: добавить нового — картинка assets/trk_….webp и одна строка здесь (подсказка объясняет след, fact: две строки про зиму после верного ответа) */
const TRACKS=[
  {name:'Fox',pic:img('{{img:trk_fox}}'),tip:'Four toes with sharp claws.',
    fact:['In winter it hears mice','under the snow and dives in.']},
  {name:'Cat',pic:img('{{img:trk_cat}}'),tip:'Four round toes, claws hidden.',
    fact:['It grows a thicker coat','to stay warm in winter.']},
  {name:'Deer',pic:img('{{img:trk_deer}}'),tip:'A hoof split into two halves.',
    fact:['Its winter hair is hollow','and keeps warm air inside.']},
  {name:'Duck',pic:img('{{img:trk_duckfoot}}'),tip:'Three toes joined by a web.',
    fact:['Its feet are cold in winter,','so it loses little heat on ice.']},
  {name:'Bear',pic:img('{{img:trk_bear}}'),tip:'A huge foot with five round toes.',
    fact:['It sleeps most of the winter','and lives off its fat.']},
  {name:'Raccoon',pic:img('{{img:trk_raccoon}}'),tip:'Five long fingers, like a tiny hand.',
    fact:['In hard frost it sleeps','in its den for days.']},
  {name:'Hare',pic:img('{{img:trk_hare}}'),tip:'A long wide foot, a snowshoe.',
    fact:['Some hares turn white','to hide in the snow.']},
  {name:'Crow',pic:img('{{img:trk_crow}}'),tip:'Three toes forward, one back.',
    fact:['On winter nights crows sleep','together in big flocks.']},
  {name:'Human',pic:img('{{img:trk_human}}'),tip:'Five toes and a round heel.',
    fact:['Some brave people swim','in ice holes in winter.']},
  {name:'Boot',pic:img('{{img:trk_boot}}'),tip:'A smooth sole and a heel.',
    fact:['People wear warm boots','to walk on the snow.']}];
/** как часто следы на берегу: расстояние между ними, примерно четыре экрана */
const TRACK_GAP=[2600,3400];
/** цепочка следов вверх от точки (x, y): та же лапа, что на значке; левые и правые чуть развёрнуты наружу, каждый по-своему, seed держит его неизменным */
function trail(x,y,seed,xAt){ // xAt: если следы идут вдоль изгиба берега
  for(let i=0;i<7;i++){const h=k=>hash(seed+i*13+k),py=y+54-i*18+(h(2)-.5)*5,side=i%2?1:-1,px=(xAt?xAt(py):x)+side*9+(h(1)-.5)*6,s=.8+h(3)*.18;
    g.save();g.globalAlpha=.65+h(4)*.3;g.translate(px,py);g.rotate((side*25+(h(5)-.5)*10)*Math.PI/180);g.scale(s,s);g.translate(-12,-12);g.fillStyle='#6f869d';PETS_ICON&&g.fill(PETS_ICON);g.restore()}}
/** где сейчас кнопка «?» у объекта o */
const askSpot=o=>({x:Math.max(44,Math.min(W-44,o.askX)),y:o.askY-86});
/** значок лапы: «Pets» из Google Material Icons (поле 24 на 24) */
const PETS_ICON=typeof Path2D==='function'&&new Path2D('M2 9.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M6.5 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M12.5 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M17 9.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M17.34 14.86c-.87-1.02-1.6-1.89-2.48-2.91-.46-.54-1.05-1.08-1.75-1.32-.11-.04-.22-.07-.33-.09-.25-.04-.52-.04-.78-.04s-.53 0-.79.05c-.11.02-.22.05-.33.09-.7.24-1.28.78-1.75 1.32-.87 1.02-1.6 1.89-2.48 2.91-1.31 1.31-2.92 2.76-2.62 4.79.29 1.02 1.02 2.03 2.33 2.32.73.15 3.06-.44 5.54-.44h.18c2.48 0 4.81.58 5.54.44 1.31-.29 2.04-1.31 2.33-2.32.31-2.04-1.3-3.49-2.61-4.8z');
/** сама кнопка: чуть дышит, чтобы заметили */
function askButton(o){const{x,y}=askSpot(o),r=23+Math.sin(S.t*4)*1.6;
  oval(x,y+4,r,r,'rgba(20,50,70,.22)');oval(x,y,r,r,UI.sun);g.save();g.translate(x,y);g.scale(1.3,1.3);g.translate(-12,-12);g.fillStyle=UI.ink;PETS_ICON&&g.fill(PETS_ICON);g.restore()}
/** объект, по чьей кнопке попали (askDone: уже отгадано) */
const askAt=(x,y)=>S.list.find(o=>o.askY!==undefined&&!o.askDone&&Math.hypot(x-askSpot(o).x,y-askSpot(o).y)<38);
class Tracks extends Entity {
  init(){this.side=Math.random()<.5?0:1;this.seed=rnd(1,900)|0}
  /** середина берега на высоте y экрана */
  bankX(y){const e=(this.side?edgeR:edgeL)(S.d-y)*.5;return this.side?W-Math.max(22,e):Math.max(22,e)}
  place(w){this.x=this.bankX(S.d-w)}
  get dropBelow(){return 140}
  get askX(){return this.x}
  get askY(){return this.y}
  drawLabels(){trail(this.x,this.y,this.seed,py=>this.bankX(py))}
  drawAsk(){if(!this.askDone)askButton(this)}
}
/** следы на берегу по своему расписанию: если место занято, ждём и пробуем дальше по реке */
function spawnTracks(){
  if(S.d<(S.trkAt??=2000)||tutOn())return;
  const y=-140,w=S.d-y;
  if(townAt(w)>.1||snowTouch(w-90,w+90,120)||iceTouch(w-90,w+90))return;
  if(S.list.some(q=>BIG.includes(q.k)&&y>q.y-(q.ry||0)-160&&y<q.y+(q.h||q.ry||0)+160))return;
  const first=Math.random()<.5?0:1;
  for(const side of[first,1-first]){
    if(openNear(side,w)||[-70,0,70].some(k=>yard(w+k,side)>HOUSE.yard*.6))continue;
    const t=new Tracks('tracks');t.side=side;t.y=y;S.list.push(place(t));S.trkAt=S.d+rnd(...TRACK_GAP);return}
}
/** открытый вопрос: кнопка, на которую нажали (не сохраняется, в S.quiz только сам вопрос) */
let asked=null;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function openQuiz(o){
  asked=o;
  // звери идут по кругу в случайном порядке, чтобы не повторялись подряд
  if(!S.bag?.length)S.bag=shuffle(TRACKS.map((_,i)=>i));
  const a=S.bag.pop(),rest=shuffle(TRACKS.map((_,i)=>i).filter(i=>i!==a)).slice(0,3);
  S.quiz={a,opts:shuffle([a,...rest]),pick:null};main=null;jx=jy=0}
const ANSWERS=[0,1,2,3].map(i=>({x:76+(i%2)*200,y:516+(i>>1)*60,w:188,h:48}));
/** высота карточки растёт после ответа; верный ответ открывает факт */
const quizH=q=>q.pick===null?500:q.pick===q.a?620:540;
/** не хочется угадывать */
const QUIZSKIP={x:195,y:644,w:150,h:42};
const quizOk=q=>({x:180,y:200+quizH(q)-62,w:180,h:46});
function quizTap(hit){const q=S.quiz;
  if(q.pick===null){if(hit(QUIZSKIP)){if(asked)asked.askDone=true;S.quiz=null;return}
    const i=ANSWERS.findIndex(hit);if(i<0)return;q.pick=q.opts[i];if(asked)asked.askDone=true;
    if(q.pick===q.a){S.fat=(S.fat||0)+FAT.quiz;sfx('happy')}else sfx('quack')}
  else if(hit(quizOk(q)))S.quiz=null}
function quizScreen(){const q=S.quiz,t=TRACKS[q.a],done=q.pick!==null,right=q.pick===q.a;
  g.fillStyle='rgba(30,70,100,.75)';fillAll();card(62,200,W-124,quizH(q),28);
  ink('Whose track?',W/2,244,28,UI.ink,800);
  if(!done)ink('Guess it and get +'+FAT.quiz+' fat!',W/2,272,17,UI.soft,700);
  rr(175,284,190,190,20,'#eef6fa');
  if(t.pic.width){const k=Math.min(140/t.pic.width,154/t.pic.height),w=t.pic.width*k,h=t.pic.height*k;g.drawImage(t.pic,(W-w)/2,379-h/2,w,h)}
  if(done)ink(t.tip,W/2,498,16,UI.soft,700);
  ANSWERS.forEach((r,i)=>{const n=q.opts[i];button(r,TRACKS[n].name,!done?UI.track:n===q.a?UI.mint:n===q.pick?UI.coral:UI.track,21)});
  if(!done){iconButton(QUIZSKIP,'close','Skip',UI.coral,19);return}
  ink(right?'Yes! +'+FAT.quiz+' fat':'It was a '+t.name.toLowerCase()+'.',W/2,656,20,right?'#3f8f62':UI.ink,800);
  if(right){rr(84,672,372,74,16,'#eef6fa');t.fact.forEach((line,i)=>ink(line,W/2,702+i*27,19,UI.ink,700))}
  iconButton(quizOk(q),'check','OK',UI.mint,20)
}
