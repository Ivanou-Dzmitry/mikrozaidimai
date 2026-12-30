// Страница «My badges», всплывающая плашка о награде и венок.
/** какой значок выбран на странице (его факт показан внизу) */
let picked=0;
const badgeCell=i=>({x:36+(i%3)*158,y:92+(i/3|0)*106,w:152,h:101}); // пять рядов над рассказом
const DECO_BTN=[{x:40,y:772,w:222,h:56},{x:278,y:772,w:222,h:56}],SHUTB={x:165,y:DECOR_SHOW?850:790,w:210,h:64};
function medal(x,y,b,got){oval(x,y+3,27,27,'rgba(20,50,70,.18)');oval(x,y,27,27,got?UI.sun:'#d8cdbf');oval(x,y,20,20,got?UI.cream:'#eee5d8');
 g.globalAlpha=got?1:.35;
 if(b.key==='kids'||b.key==='full')picture(kp,x,y,28);else if(b.key==='mates')heartIcon(x,y,UI.pink);else if(b.key==='dist')featherIcon(x,y);
 else if(b.key==='nobread'){picture(bread,x,y,28);g.strokeStyle=UI.coral;g.lineWidth=4;g.beginPath();g.moveTo(x-13,y+13);g.lineTo(x+13,y-13);g.stroke()}
 else boltIcon(x,y,'#3f8f62');
 g.globalAlpha=1}
function badgesScreen(){g.fillStyle='rgba(30,70,100,.8)';fillAll();card(20,24,W-40,DECOR_SHOW?H-46:852,34);
 ink('My badges',W/2,76,34,UI.ink,800);
 BADGES.forEach((b,i)=>{const r=badgeCell(i),got=Awards.has(b.id);
  rr(r.x,r.y,r.w,r.h,22,i===picked?'#ffe9b8':'#f4e8d8');medal(r.x+r.w/2,r.y+34,b,got);
  if(i===picked)outline(r.x+1,r.y+1,r.w-2,r.h-2,22,UI.mint,4); // выбранный значок и его рассказ - в одной обводке
  ink(b.name,r.x+r.w/2,r.y+77,15,got?UI.ink:UI.soft,800);
  const have=Math.min(b.need,Math.floor(Awards.data[b.key]));
  ink(got?'Done':have+' / '+b.need+(b.key==='dist'?' m':''),r.x+r.w/2,r.y+95,14,got?'#3f8f62':UI.soft,700)});
 const b=BADGES[picked];rr(36,630,468,128,24,'#d8efe0');outline(36,630,468,128,24,UI.mint,4);ink(b.what,W/2,658,17,'#2f6f4a',800);
 (Awards.has(b.id)?b.fact:['Earn this badge','to learn a duck fact.']).forEach((t,k)=>ink(t,W/2,696+k*28,19,UI.ink,600));
 if(DECOR_SHOW)DECOR.forEach((d,i)=>{const r=DECO_BTN[i],open=Awards.unlocked(d),on=Awards.on(d.id);
  button(r,open?d.name+(on?': On':': Off'):d.name+': locked',open&&on?UI.mint:UI.track,17,open?UI.ink:UI.soft)});
 iconButton(SHUTB,'check','OK',UI.mint,24)}
/** касание на странице значков */
function badgesTap(hit){
 if(hit(SHUTB)){S.badges=0;return}
 const i=BADGES.findIndex((b,n)=>hit(badgeCell(n)));if(i>=0){picked=i;return}
 DECO_BTN.forEach((r,n)=>{if(DECOR_SHOW&&hit(r)&&Awards.unlocked(DECOR[n]))Awards.toggle(DECOR[n].id)})}
function badgeToast(){const t=Awards.queue[0];if(!t||S.paused||S.mode!=='play')return;
 g.globalAlpha=Math.min(1,t.t*2,(3.5-t.t)*4+.05);card(60,MSG_Y,W-120,76,30,'#ffe9b8');ink(t.title,W/2,MSG_Y+32,21,UI.ink,800);ink(t.sub,W/2,MSG_Y+60,16,'#7d6453',600);g.globalAlpha=1}
/** венок на голове (координаты спрайта утки, голова сверху) */
function wreath(y){for(let i=0;i<9;i++){const a=i/9*Math.PI*2,x=Math.cos(a)*10,dy_=y+Math.sin(a)*8;
  oval(x,dy_,4.2,4.2,['#f599bd','#fff7ea','#ffc447'][i%3]);oval(x,dy_,1.5,1.5,'#e8862f')}}
