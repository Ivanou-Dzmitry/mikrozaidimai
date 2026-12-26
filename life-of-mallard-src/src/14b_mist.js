// Туман: лёгкие клубы по берегам болота и плотные клочья в других местах, которые то закрывают вид, то расступаются.
const FOG={gap:2700,len:800,puffs:16};
let fogSpot=null;
function puff(x,y,rx,ry,a){if(a<.02||y<-OY-ry||y>H+OY+ry)return;g.globalAlpha=Math.min(1,a);g.drawImage(fogSpot,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=1}
/** болото: туман клубится по берегам круглыми клубами; круги очень медленно растут и сжимаются */
function swampMist(){
 const step=62,from=Math.floor((S.d-H-OY-120)/step),to=Math.ceil((S.d+OY+120)/step);
 // три слоя один поверх другого: широкая бледная кайма, основное облако и плотная сердцевина
 for(const[grow,alpha,shift]of[[14,.13,0],[0,.2,0],[-20,.17,2.1]]){
  g.beginPath();let any=false;
  for(const side of[0,1])for(let n=from;n<=to;n++){const w=n*step,k=swampAt(w);if(k<=0)continue;
   const h=hash(n*7+side*13),t=S.t*(.22+h*.16)+h*9+shift,e=(side?edgeR:edgeL)(w),
    r=(34+h*30+18*Math.sin(t))*k+grow*k,in_=e+4+hash(n*11+side)*34+Math.sin(t*.6)*9,
    x=(side?W-in_:in_)+Math.cos(t*.7)*16,y=S.d-w+Math.sin(t*.7)*20; // клуб медленно ходит по кругу
   if(r<4)continue;any=true;g.moveTo(x+r,y);g.arc(x,y,r,0,Math.PI*2);
   // второй клуб дальше от воды: облако уходит на берег и там кончается такими же круглыми краями
   const r2=r*(.8+.2*Math.sin(t*.7+2)),x2=x+(side?44:-44),y2=y+26;g.moveTo(x2+r2,y2);g.arc(x2,y2,r2,0,Math.PI*2)}
  if(any){g.fillStyle='rgba(226,234,236,'+alpha+')';g.fill()}}
}
/** клочья тумана над рекой: каждый сам густеет почти до непрозрачного и тает */
function fogBanks(){
 for(let i=Math.floor((S.d-H-OY-FOG.len-2000)/FOG.gap);i<=(S.d+OY+300)/FOG.gap;i++){
  if(i<0)continue;const w0=i*FOG.gap+600+hash(i*7+1)*1200;
  if(zoneAt(w0+FOG.len/2)==='city'||zoneAt(w0+FOG.len/2)==='swamp')continue;
  for(let n=0;n<FOG.puffs;n++){const q=hash(i*31+n*3),w=w0+(n+q)/FOG.puffs*FOG.len,y=S.d-w,
    x=-OX+((n*.381+q*.3)%1)*(W+2*OX)+Math.sin(S.t*.11+n*2)*45,
    wave=.5+.5*Math.sin(S.t*.55+hash(i+n*17)*6.3),
    near=Math.min(1,.5+Math.hypot(x-S.x,y-dy())/300); // над самой уткой реже, чтобы её было видно
   puff(x,y+Math.cos(S.t*.13+n)*14,150+q*90,105+q*50,(.08+.87*wave*wave)*near)}}
}
function mist(){fogSpot??=softSpot('224,233,240');if(!fogSpot)return;swampMist();fogBanks()}
