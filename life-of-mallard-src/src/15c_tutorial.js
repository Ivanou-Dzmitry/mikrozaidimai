// Обучение в первой игре: по одной подсказке, шаг засчитывается, когда игрок сделал это сам.
const SKIP={x:205,y:272,w:130,h:40};
/** чего не должно появляться, пока игрок учится */
const TUT_CALM=['fox','cat','gull','catfish','rod','boat','toxic','oil','wreck','pair','whirl','pike','rapids','fork','inflow','sheet','log'];
const TUT=[
 {text:()=>['Drag the paw up','to swim forward'],done:t=>S.d-t.d>450},
 {text:()=>['Move the paw left or right','to steer'],done:t=>Math.abs(S.x-t.x)>90},
 {text:()=>['Swim over food','and tap the paw to dive'],need:'food',done:t=>S.food>t.food},
 {text:()=>S.skin?['Find the female','and swim close to her']:['Swim to the duckling','to take it with you'],need:'kid',done:()=>S.kids>0},
 {text:()=>['Press the Fly button.','It costs a lot of energy'],done:t=>S.fly||t.time>9},
 {text:()=>[S.skin?'Lead her to the nest':'Lead the ducklings to the nest','Rest on land, stay away from danger'],need:'nest',done:t=>S.home>t.home||t.time>30}];
const tutOn=()=>S.tut!=null;
function tutStart(){S.tut=0;S.tutAt=null}
function tutEnd(){S.tut=null;Awards.data.tut=1;Awards.save()}
/** гнездо для последнего шага ставим наверняка: у берега, а всё, что ему мешает, убираем */
function tutNest(o){const w=S.d-o.y;if(openNear(o.side,w))o.side=1-o.side;place(o);
 S.list=S.list.filter(q=>!(['sheet','isle','log','food','floe','snack','tuft','rock','stump'].includes(q.k)&&q.y<o.y+160&&q.y+(q.h||0)>o.y-160));S.list.push(o)}
function tutTick(dt){
 if(!tutOn()||S.mode!=='play'||S.paused)return;
 const step=TUT[S.tut],t=S.tutAt||(S.tutAt={d:S.d,x:S.x,food:S.food,home:S.home,time:0,good:0});
 t.time+=dt;S.hp=Math.max(S.hp,50);S.energy=Math.max(S.energy,40); // учиться не холодно и не голодно
 // нужного может не оказаться рядом: подкладываем впереди
 if(step.need&&!(S.skin&&step.need==='kid')&&!S.list.some(o=>o.k===step.need&&(o.y>-60||o.k==='nest')&&o.y<dy()+40)){const o=make(step.need);o.y=-40;step.need==='nest'?tutNest(o):add_(o)}
 // сделано — короткая похвала и следующий шаг
 if(!t.good&&t.time>1&&step.done(t)){t.good=.9;sfx('happy')}
 else if(t.good&&(t.good-=dt)<=0){S.tutAt=null;if(++S.tut>=TUT.length)tutEnd()}}
/** карточка подсказки, «пропустить» и показ, куда нажимать */
function tutDraw(){
 if(!tutOn()||S.mode!=='play'||S.paused)return;
 const good=S.tutAt?.good>0,[a,b]=TUT[S.tut].text();
 g.save();g.translate(0,-hudLift());
 card(50,190,W-100,74,28,good?'#d8efe0':UI.cream);
 if(good){ink('Well done!',W/2,235,26,'#2f6f4a',800)}
 else{ink(a,W/2,221,21,UI.ink,800);ink(b,W/2,249,18,'#7d6453',700)}
 button(SKIP,'Skip',UI.track,17);
 g.restore();
 if(good)return;
 const k=(S.t*.7)%1;
 if(S.tut<2&&main===null){const x=W/2+(S.tut===1?Math.sin(S.t*2.5)*80:0),y=H-90-(S.tut===0?k*90:0);g.globalAlpha=.75*(1-(S.tut?0:k*.7));knob(x,y);g.globalAlpha=1}
 if(S.tut===2){const q=pawAt();g.strokeStyle='rgba(255,196,71,'+(1-k)+')';g.lineWidth=6;g.beginPath();g.arc(q.x,q.y,62+k*22,0,7);g.stroke()}
 if(S.tut===4){const q=btn();g.strokeStyle='rgba(255,196,71,'+(1-k)+')';g.lineWidth=6;g.beginPath();g.arc(q.x,q.y,48+k*22,0,7);g.stroke()}}
