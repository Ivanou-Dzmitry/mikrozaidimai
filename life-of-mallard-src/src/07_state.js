// Всё состояние партии (S) и начало/перезапуск игры.
/** v32 — версия формата: меняйте при изменении полей, чтобы сбросить старое состояние. */
const fresh=()=>({v33:1,zone:'wild',mhp:100,mhurt:0,mateIn:0,home:0,hp:100,city:0,msg:null,wx:0,wxt:0,snow:0,rain:0,frost:0,banner:0,skin:0,relax:0,glide:0,energy:100,fat:0,hurt:0,kfed:100,fed:0,leave:0,temp:-3,mode:'start',paused:false,t:0,d:0,flow:0,x:W/2,tx:W/2,oy:0,hold:0,vy:0,ty:0,tilt:0,tilts:[],trail:[],dive:0,air:1,food:0,kids:0,walk:0,isle:0,drift:0,sick:0,
 list:[],next:Object.fromEntries(Object.entries(PREFABS).map(([k,p])=>[k,p.first])),pop:[]});
function seed(){const add=(k,x,y)=>{const o=make(k);o.x=x??o.x;o.y=y;add_(o)};add('food',170,470);add('food',400,230);add('kid',360,400);add('floe',130,200);add('food',150,610);
 // соседи по озеру: три или четыре утки
 const spots=[[105,470],[300,250],[90,760],[455,700]];for(let i=0,n=Math.random()<.5?3:4;i<n;i++){const o=new LakeDuck('lakeduck');o.x=spots[i][0]+rnd(-25,25);o.y=spots[i][1]+rnd(-35,35);S.list.push(o)}
 // островок, на нём отдыхает ещё одна утка
 const isle=make('isle');isle.x=428;isle.y=545;isle.r=56;S.list.push(isle);
 const q=new LakeDuck('lakeduck');q.sit=1;q.x=isle.x-8;q.y=isle.y-6;q.a=-.7;S.list.push(q)}
function restart(){const sk=S.skin,rx=S.relax;S=fresh();S.skin=sk;S.relax=rx;seed();main=null;jx=jy=0}
function spawnMate(y){const m=make('kid');m.y=y;const sd=Math.random()<.5;m.ashore=Math.random()<.5&&(sd?edgeR:edgeL)(S.d-m.y)>40;m.x=m.ashore?(sd?W-edgeR(S.d-m.y)*.5:edgeL(S.d-m.y)*.5):W/2+(sd?90:-90);S.list=S.list.filter(o=>(o.k!=='food'&&o.k!=='isle')||Math.abs(o.y-m.y)>110);S.list=S.list.filter(o=>!(LAIR.includes(o.k)&&inLair(o,m.x,m.y)));S.list.push(m);S.mhp=100;S.mhurt=0;S.kfed=100;say('Find her and swim close')}
function go(){if(S.mode==='over'&&S.ot>.8){restart();return}if(S.mode==='start'){S.mode='play';if(!Awards.data.tut){tutStart();S.list=S.list.filter(o=>!TUT_CALM.includes(o.k))}jx=jy=0;main=null;if(S.skin){S.list=S.list.filter(o=>o.k!=='kid'&&o.k!=='nest'&&o.k!=='catfish'&&o.k!=='gull'&&o.k!=='cat');S.kids=0;S.kfed=100;S.next.kid=1e9;S.next.nest=5000;spawnMate(230)}}}
function pause(){restartAsk=-1e9;if(S.mode==='play'){S.paused=!S.paused;main=null;jx=jy=0}}
