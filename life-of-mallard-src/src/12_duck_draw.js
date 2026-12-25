// Отрисовка утки игрока и тех, кто за ней.
/** машущие крылья (под туловищем): size — полуразмах, blue — зеркальце кряквы */
function wings(size,col,tip,blue){const flap=Math.sin(S.t*17);
 for(const k of[-1,1]){g.save();g.scale(k*size/60*(1-.22*Math.abs(flap)),size/60);g.rotate(flap*.22);
  g.fillStyle=col;g.beginPath();g.moveTo(6,-18);g.quadraticCurveTo(36,-34,66,-6);g.lineTo(60,0);g.lineTo(62,7);g.lineTo(52,7);g.lineTo(52,15);g.quadraticCurveTo(28,8,6,14);g.fill();
  g.fillStyle=tip;g.beginPath();g.moveTo(44,-18);g.quadraticCurveTo(58,-14,66,-6);g.lineTo(60,0);g.lineTo(62,7);g.lineTo(52,7);g.lineTo(52,15);g.lineTo(42,6);g.fill();
  if(blue){g.fillStyle=blue;g.fillRect(16,3,24,6)}g.restore()}}
/** тень на воде под летящим: чем выше, тем дальше и бледнее */
const airShadow=(x,y,rx,ry,h)=>oval(x+16*h,y+34*h,rx*(1-.2*h),ry*(1-.2*h),'rgba(4,28,45,'+(.32*h)+')');
function duck(){
 const x=S.x,walk=S.walk||S.isle,moving=Math.abs(S.tx-S.x)>2||S.moving||Math.abs(S.vy)>8,y=dy()+Math.sin(S.t*(walk?7:2))*(walk?(moving?3:0):2);
 // утята вертят головой; пока мама под водой, ищут её
 if(S.dive<=0)kidWakes(x,y);
 for(let n=0;n<S.kids;n++){const m=Math.min((n<1?1:n<3?2:3)*14,S.trail.length-1),lost=S.dive>0;
  let ang=(S.tilts[m]??0)+Math.sin(S.t*.8+n*2.3)*.28+Math.sin(S.t*.35+n*5)*.22,ox=Math.sin(S.t*1.1+n*1.9)*2.5,oy=Math.sin(S.t*2.4+n)*1.5;
  if(lost&&S.skin){ang=Math.sin(S.t*1.1)*.6;ox=0}else if(lost){if(n%2===0){ang=S.t*1.6+n*1.5;ox=Math.cos(S.t*1.6+n)*7;oy=Math.sin(S.t*1.6+n)*5}else ang=Math.sin(S.t*2+n)*1.3}
  const row=n<1?0:n<3?1:2,col=n-[0,1,3][row]-row/2;
  const ky=y+(S.skin?135:64+row*31)+oy,kx=cleanX(followX(m,S.skin?0:col,x,ky)+ox,ky),hop=S.fed>0&&S.fed<.9?Math.abs(Math.sin(S.t*14+n))*6:0;
  const h=lift();if(h){airShadow(kx,ky,S.skin?18:9,S.skin?34:11,h)}
  g.save();g.translate(kx,ky-hop-h*14);g.rotate(ang);if(h){g.scale(1+.2*h,1+.2*h);if(S.skin)wings(50,'#8a6a48','#4a3624','#3a55c8');else wings(24,'#f2c22e','#c9901a')}if(S.skin&&footw.width&&!S.fly&&!onLand(kx,ky))for(const k of[-1,1]){const f=Math.sin(S.t*4+1.3+(k>0?Math.PI:0));g.save();g.translate(k*8,10);g.rotate(-k*(.62+f*.14));if(k<0)g.scale(-1,1);g.drawImage(footw,-9.6,0,19.2,(27+f*6)*.8);g.restore()}if(!S.skin&&!S.fly&&!onLand(kx,ky))kidFeet(n*1.7,7);follower(0,0);g.restore();
  if(S.skin&&S.mhurt>0&&Math.floor(S.t*8)%2===0){g.strokeStyle='rgba(255,60,45,.85)';g.lineWidth=4;g.beginPath();g.ellipse(kx,ky,30,48,0,0,7);g.stroke()}
 if(S.fed>.6){const k=(1.5-S.fed)/.9;oval(x+(kx-x)*k,y+(ky-y)*k-Math.sin(k*3.14)*18,4,4,'#f2d27a')}
  else if(S.fed>0&&n===0)label('Yum!',kx+34,ky-6-(.6-S.fed)*20)}
 if(S.dive>0){
  g.lineWidth=2;for(let i=0;i<3;i++){const k=(S.t*.6+i/3)%1;g.strokeStyle='rgba(220,248,255,'+(.6*(1-k))+')';g.beginPath();g.ellipse(x,y+4,26+k*44,18+k*30,0,0,7);g.stroke()}
  g.save();g.translate(x,y);g.rotate(Math.sin(S.t*5)*.09);const h=79,w=h*butt.width/(butt.height||1);if(butt.width)g.drawImage(butt,-w/2,-h*.55,w,h);g.restore();
  for(let i=0;i<7;i++){const k=(S.t*.7+i/7)%1;g.strokeStyle='rgba(228,248,255,'+(1-k)+')';g.beginPath();g.arc(x+Math.sin(i*2.4+S.t*2)*(20+k*14),y-20-k*46,2+i%3,0,7);g.stroke()}
  if(S.eat)for(let i=0;i<8;i++){const k=(S.t*1.3+i/8)%1;oval(x+Math.cos(i*2.4)*(16+k*26),y+6+Math.sin(i*2.4)*(12+k*18),3,3,'rgba(242,210,122,'+(1-k)+')')}
  return}
 const h=lift();
 if(S.ford){g.strokeStyle='rgba(235,250,255,.6)';g.lineWidth=2.2;const k=moving?(S.t*1.8)%1:0;g.beginPath();g.ellipse(x,y+8,30+k*16,24+k*12,0,0,7);g.stroke()}
 if(!walk&&!S.fly&&!S.ford)duckWake(S.wake,{x:S.x,y:dy()+4},10,30,3,Awards.on('gold')?'255,190,40':undefined);
 if(h){airShadow(x,y,24,46,h);
  g.lineCap='round';g.lineWidth=2;for(let i=0;i<7;i++){const k=(S.t*3+i/7)%1;g.strokeStyle='rgba(255,255,255,'+(.55*(1-k))+')';const sx=x+(i-3)*30,sy=y-40+k*230;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,sy+26);g.stroke()}}
 g.save();g.translate(x+(S.hp<25?Math.sin(S.t*38)*1.8:0),y-h*22);g.rotate(S.tilt+((walk||S.ford)&&moving?Math.sin(S.t*7)*.15:0));g.scale(.8*(1+.28*h),.8*(1+.28*h));
 if(h)S.skin?wings(78,'#9a948c','#4a4540','#3a55c8'):wings(78,'#8a6a48','#4a3624','#3a55c8');
 if(walk)oval(6,8,24,48,'rgba(40,90,115,.25)');
 // настоящие лапы: перепонка выглядывает из-под хвоста
 if(footw.width&&S.ford){g.globalAlpha=.8;for(const k of[-1,1]){const f=moving?Math.sin(S.t*7+(k>0?Math.PI:0)):0;g.drawImage(footw,k*13-9,20+f*11,18,24)}g.globalAlpha=1}
 if(footw.width&&!walk&&!S.fly&&!S.ford)for(const k of[-1,1]){const f=Math.sin(S.t*4+(k>0?Math.PI:0));g.save();g.translate(k*12,16);g.rotate(-k*(.62+f*.14));if(k<0)g.scale(-1,1);g.drawImage(footw,-12,0,24,27+f*6);g.restore()}
 {const im=S.skin?drake:pic;if(im.width)g.drawImage(im,-23,-54,46,105)}
 if(Awards.on('wreath'))wreath(-40);
 // мокрые перья: с утки капает
 if(soaked())for(let i=0;i<6;i++){const k=(S.t*1.4+i/6)%1;oval((i%2?1:-1)*(14+i%3*5)*(1+k*.5),-22+i*11+k*14,2.6,4,'rgba(120,200,255,'+(1-k)+')')}
 g.restore();
}
