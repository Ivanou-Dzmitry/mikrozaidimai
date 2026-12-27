// «Чей след?»: цепочка следов и кнопка с вопросом. Ответил верно — получил жир.
/** звери игры: добавить нового — картинка assets/trk_….webp и одна строка здесь (подсказка объясняет след) */
const TRACKS=[
  {name:'Fox',pic:img('{{img:trk_fox}}'),tip:'Four toes with sharp claws.'},
  {name:'Cat',pic:img('{{img:trk_cat}}'),tip:'Four round toes, claws hidden.'},
  {name:'Deer',pic:img('{{img:trk_deer}}'),tip:'A hoof split into two halves.'},
  {name:'Duck',pic:img('{{img:trk_duckfoot}}'),tip:'Three toes joined by a web.'},
  {name:'Bear',pic:img('{{img:trk_bear}}'),tip:'A huge foot with five round toes.'},
  {name:'Raccoon',pic:img('{{img:trk_raccoon}}'),tip:'Five long fingers, like a tiny hand.'},
  {name:'Hare',pic:img('{{img:trk_hare}}'),tip:'A long wide foot, a snowshoe.'},
  {name:'Crow',pic:img('{{img:trk_crow}}'),tip:'Three toes forward, one back.'}];
/** как часто следы на берегу: расстояние между ними, примерно четыре экрана */
const TRACK_GAP=[2600,3400];
/** цепочка неясных следов вверх от точки (x, y); каждый чуть разный, seed держит его неизменным */
function trail(x,y,seed,xAt){ // xAt: если следы идут вдоль изгиба берега
  for(let i=0;i<7;i++){const h=k=>hash(seed+i*13+k),py=y+54-i*18+(h(2)-.5)*5,px=(xAt?xAt(py):x)+(i%2?9:-9)+(h(1)-.5)*6,r=5+h(3)*1.8;
    g.globalAlpha=.65+h(4)*.3;oval(px,py,r*.85,r,'#6f869d');for(const s of[-1,0,1])oval(px+s*r*.8,py-r*1.15-(s?0:2),r*.32,r*.36,'#6f869d')}
  g.globalAlpha=1}
/** где сейчас кнопка «?» у объекта o */
const askSpot=o=>({x:Math.max(44,Math.min(W-44,o.askX)),y:o.askY-86});
/** сама кнопка: чуть дышит, чтобы заметили */
function askButton(o){const{x,y}=askSpot(o),r=23+Math.sin(S.t*4)*1.6;
  oval(x,y+4,r,r,'rgba(20,50,70,.22)');oval(x,y,r,r,UI.sun);ink('?',x,y+11,30,UI.ink,800)}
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
  drawLabels(){trail(this.x,this.y,this.seed,py=>this.bankX(py));if(!this.askDone)askButton(this)}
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
const ANSWERS=[0,1,2,3].map(i=>({x:64+(i%2)*212,y:546+(i>>1)*88,w:200,h:76})),QUIZOK={x:150,y:760,w:240,h:62};
function quizTap(hit){const q=S.quiz;
  if(q.pick===null){const i=ANSWERS.findIndex(hit);if(i<0)return;q.pick=q.opts[i];if(asked)asked.askDone=true;
    if(q.pick===q.a){S.fat=(S.fat||0)+FAT.quiz;sfx('happy')}else sfx('quack')}
  else if(hit(QUIZOK))S.quiz=null}
function quizScreen(){const q=S.quiz,t=TRACKS[q.a],done=q.pick!==null;
  g.fillStyle='rgba(30,70,100,.75)';fillAll();card(40,150,W-80,690,34);
  ink('Whose track?',W/2,212,34,UI.ink,800);
  rr(130,238,280,260,28,'#eef6fa');
  if(t.pic.width){const k=Math.min(180/t.pic.width,200/t.pic.height),w=t.pic.width*k,h=t.pic.height*k;g.drawImage(t.pic,(W-w)/2,368-h/2,w,h)}
  if(done)ink(t.tip,W/2,532,18,UI.soft,700);
  ANSWERS.forEach((r,i)=>{const n=q.opts[i];button(r,TRACKS[n].name,!done?UI.track:n===q.a?UI.mint:n===q.pick?UI.coral:UI.track,26)});
  if(done){ink(q.pick===q.a?'Yes! +'+FAT.quiz+' fat':'It was a '+t.name.toLowerCase()+'.',W/2,742,22,q.pick===q.a?'#3f8f62':UI.ink,800);iconButton(QUIZOK,'check','OK',UI.mint,24)}
}
