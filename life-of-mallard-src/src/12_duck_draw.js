// Отрисовка утки игрока и тех, кто за ней.
/** тень на воде под летящим: чем выше, тем дальше и бледнее */
const airShadow=(x,y,rx,ry,h)=>oval(x+16*h,y+34*h,rx*(1-.2*h),ry*(1-.2*h),'rgba(4,28,45,'+(.32*h)+')');
/** тонкий пунктир «мы вместе»: от утки по цепочке к утятам или подруге; связь порвалась, и он быстро тает */
let tieAlpha=0,tiePts=[],tieT=0;
function familyTie(x,y){
 const dt=Math.max(0,Math.min(.05,S.t-tieT));tieT=S.t;
 const on=S.kids>0&&!S.fly&&S.dive<=0;
 if(on){tiePts=[{x,y:y+30}];for(let n=0;n<S.kids;n++){const p=kidPos(n,x,y);tiePts.push({x:p.x,y:p.y-(S.skin?30:0)})}}
 tieAlpha=Math.max(0,Math.min(1,tieAlpha+(on?dt*3:-dt*4)));
 if(!tieAlpha||tiePts.length<2)return;
 g.strokeStyle='rgba(255,247,225,'+(.5*tieAlpha)+')';g.lineWidth=1.4;g.lineCap='round';g.setLineDash?.([2,7]);
 g.beginPath();g.moveTo(tiePts[0].x,tiePts[0].y);
 for(let i=1;i<tiePts.length;i++){const a=tiePts[i-1],b=tiePts[i];g.quadraticCurveTo((a.x+b.x)/2+(b.y-a.y)*.12,(a.y+b.y)/2-(b.x-a.x)*.12,b.x,b.y)}
 g.stroke();g.setLineDash?.([]);g.lineCap='butt'}
/** замерзает: от утки медленно расходятся холодные голубые круги */
function coldRings(x,y){for(let i=0;i<3;i++){const k=(S.t*.3+i/3)%1,a=Math.min(1,k*5)*(1-k);
  g.fillStyle='rgba(150,215,255,'+(.16*a)+')';g.strokeStyle='rgba(175,228,255,'+(.95*a)+')';g.lineWidth=3.5-2*k;
  g.beginPath();g.ellipse(x,y+2,30+k*58,46+k*54,0,0,7);g.fill();g.stroke()}
 // микроснежинки медленно кружат вокруг утки: у каждой свои размер, цвет, прозрачность, скорость и орбита
 g.lineCap='round';for(let i=0;i<4;i++){const q=n=>hash(i*17+n),an=S.t*(.22+q(1)*.45)+i*Math.PI/2+q(2)*1.2,r=2+q(3)*2.8,
  sx=x+Math.cos(an)*(40+q(4)*22),sy=y+2+Math.sin(an)*(54+q(5)*22),spin=S.t*(q(6)-.5)*1.6,col=['255,255,255','205,236,255','165,214,250'][q(7)*3|0];
  g.strokeStyle='rgba('+col+','+(.4+q(8)*.35)+')';g.lineWidth=.8+r*.18;g.beginPath();for(let j=0;j<3;j++){const b=spin+j*Math.PI/3,dx=Math.cos(b)*r,dy0=Math.sin(b)*r;g.moveTo(sx-dx,sy-dy0);g.lineTo(sx+dx,sy+dy0)}g.stroke()}
 g.lineCap='butt'}
/** живая утка: голова смотрит туда, куда ведут; в покое иногда дёргает хвостом и поглядывает по сторонам. Градусы для частей префаба */
let headA=0,headT=0,calmFrom=0;
function duckLife(moving){
 const t=S.t,dt=Math.max(0,Math.min(.05,t-headT));headT=t;if(moving||t<calmFrom)calmFrom=t;
 const calm=t-calmFrom>.6;
 // взгляд в покое: раз в несколько секунд в случайную сторону
 const n=Math.floor(t/2.6),glance=calm&&hash(n+31)<.55?(hash(n+57)-.5)*44*Math.sin(Math.PI*(t/2.6-n)):0;
 const aim=moving?Math.max(-28,Math.min(28,(S.tx-S.x)*.45)):glance;
 headA+=(aim-headA)*Math.min(1,dt*7);
 // хвост: короткая частая дрожь раз в пару секунд
 const k=Math.floor(t/1.9),u=(t/1.9-k)*1.9,flick=calm&&hash(k+91)<.7&&u<.55?Math.sin(u*34)*16*Math.sin(Math.PI*u/.55):0;
 return{head:headA,tail:flick-headA*.25}
}
function duck(){
 const x=S.x,walk=S.walk||S.isle,moving=Math.abs(S.tx-S.x)>2||Math.abs(S.walkV||0)>8||S.moving||Math.abs(S.vy)>8,y=dy()+Math.sin(S.t*(walk?7:2))*(walk?(moving?3:0):2);
 paddleTick(S.t,moving);
 // утята вертят головой; пока мама под водой, ищут её
 if(S.dive<=0)kidWakes(x,y);
 familyTie(x,y);
 for(let n=0;n<S.kids;n++){const m=Math.min((n<1?1:n<3?2:3)*14,S.trail.length-1),lost=S.dive>0;
  let ang=(S.tilts[m]??0)+Math.sin(S.t*.8+n*2.3)*.28+Math.sin(S.t*.35+n*5)*.22,ox=Math.sin(S.t*1.1+n*1.9)*2.5,oy=Math.sin(S.t*2.4+n)*1.5;
  if(lost&&S.skin){ang=Math.sin(S.t*1.1)*.6;ox=0}else if(lost){if(n%2===0){ang=S.t*1.6+n*1.5;ox=Math.cos(S.t*1.6+n)*7;oy=Math.sin(S.t*1.6+n)*5}else ang=Math.sin(S.t*2+n)*1.3}
  const row=n<1?0:n<3?1:2,col=n-[0,1,3][row]-row/2;
  const ky=y+(S.skin?135:64+row*31)+oy,kx=cleanX(followX(m,S.skin?0:col,x,ky)+ox,ky),hop=S.fed>0&&S.fed<.9?Math.abs(Math.sin(S.t*14+n))*6:0;
  const h=lift();if(h){airShadow(kx,ky,S.skin?18:9,S.skin?34:11,h)}
  g.save();g.translate(kx,ky-hop-h*14);g.rotate(ang);if(h){g.scale(1+.2*h,1+.2*h)}follower(0,0,!!h,n*1.3,!S.fly&&!onLand(kx,ky));g.restore();
  if(S.skin&&S.mhurt>0&&Math.floor(S.t*8)%2===0){g.strokeStyle='rgba(255,60,45,.85)';g.lineWidth=4;g.beginPath();g.ellipse(kx,ky,30,48,0,0,7);g.stroke()}
 if(S.fed>.6){const k=(1.5-S.fed)/.9;oval(x+(kx-x)*k,y+(ky-y)*k-Math.sin(k*3.14)*18,4,4,'#f2d27a')}
  else if(S.fed>0&&n===0)label('Yum!',kx+34,ky-6-(.6-S.fed)*20)}
 if(S.dive>0){
  g.lineWidth=2;for(let i=0;i<3;i++){const k=(S.t*.6+i/3)%1;g.strokeStyle='rgba(220,248,255,'+(.6*(1-k))+')';g.beginPath();g.ellipse(x,y+25,26+k*42,13+k*22,0,0,7);g.stroke()}
  diveArt(x,y,S.skin,1,0);
  for(let i=0;i<7;i++){const k=(S.t*.7+i/7)%1;g.strokeStyle='rgba(228,248,255,'+(1-k)+')';g.beginPath();g.arc(x+Math.sin(i*2.4+S.t*2)*(20+k*14),y-20-k*46,2+i%3,0,7);g.stroke()}
  if(S.eat)for(let i=0;i<8;i++){const k=(S.t*1.3+i/8)%1;oval(x+Math.cos(i*2.4)*(16+k*26),y+6+Math.sin(i*2.4)*(12+k*18),3,3,'rgba(242,210,122,'+(1-k)+')')}
  return}
 const h=lift();
 if(S.ford){g.strokeStyle='rgba(235,250,255,.6)';g.lineWidth=2.2;const k=moving?(S.t*1.8)%1:0;g.beginPath();g.ellipse(x,y+8,30+k*16,24+k*12,0,0,7);g.stroke()}
 if(!walk&&!S.fly&&!S.ford)duckWake(S.wake,{x:S.x,y:dy()+4},10,30,3,Awards.on('gold')?'255,190,40':undefined);
 drawBubbles();
 // тень на воде: сдвинута вбок и вниз, поворачивается вместе с уткой
 if(!h&&!walk&&!S.ford){g.save();g.translate(x+8,y+11);g.rotate(S.tilt);oval(0,0,20,43,'rgba(4,28,45,.32)');g.restore()}
 if(h){airShadow(x,y,24,46,h);
  g.lineCap='round';g.lineWidth=2;for(let i=0;i<7;i++){const k=(S.t*3+i/7)%1;g.strokeStyle='rgba(255,255,255,'+(.55*(1-k))+')';const sx=x+(i-3)*30,sy=y-40+k*230;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,sy+26);g.stroke()}}
 if(S.hp<25)coldRings(x,y-h*22);
 g.save();g.translate(x,y-h*22);g.rotate(S.tilt+((walk||S.ford)&&moving&&!S.glide?Math.sin(S.t*7)*.15:0));g.scale(.8*(1+.28*h),.8*(1+.28*h));
 if(walk&&!h)oval(6,8,24,48,'rgba(40,90,115,.25)');
 // настоящие лапы: перепонка выглядывает из-под хвоста
 if(footw.width&&S.ford){g.globalAlpha=.8;for(const k of[-1,1]){const f=moving?Math.sin(S.t*7+(k>0?Math.PI:0)):0;g.drawImage(footw,k*13-9,20+f*11,18,24)}g.globalAlpha=1}
 creatureArt(S.skin?'drake':'duck',{turn:duckLife(moving||!!h),action:!!h,walk:walk&&moving&&!S.glide,land:walk||S.fly||S.ford});
 if(Awards.on('wreath'))wreath(-40);
 // мокрые перья: с утки капает
 if(soaked())for(let i=0;i<6;i++){const k=(S.t*1.4+i/6)%1;oval((i%2?1:-1)*(14+i%3*5)*(1+k*.5),-22+i*11+k*14,2.6,4,'rgba(120,200,255,'+(1-k)+')')}
 g.restore();
}

/** нырок: над водой верх тела, поверх него две лапы, которыми утка машет */
function diveArt(x,y,drake,k,phase){
 const pic=drake?buttDrake:butt,h=76,w=h*pic.width/(pic.height||1);
 g.save();g.translate(x,y);g.scale(k*.8,k*.8); // над водой только верх - на 20% меньшеg.rotate(Math.sin(S.t*5+phase)*.09);
 if(pic.width)g.drawImage(pic,-w/2,-h*.55,w,h);
 if(footUp.width)for(const s of[-1,1]){const fw=21,fh=fw*footUp.height/footUp.width;
  const w2=Math.sin(S.t*9+phase+(s>0?Math.PI:0)); // лапы шлёпают по очереди
  g.save();g.translate(s*20,22+w2*2.5);g.rotate(-s*.38+w2*.36);g.scale(1,1+w2*.12);g.drawImage(footUp,-fw/2,0,fw,fh);g.restore()}
 g.restore();
}
