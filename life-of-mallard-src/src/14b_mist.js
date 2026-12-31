// Туман: лёгкие клубы по берегам болота и плотные клочья в других местах, которые то закрывают вид, то расступаются.
const FOG={gap:2700,len:800,puffs:16};
let fogSpot=null;
function puff(x,y,rx,ry,a){
 // перед уткой туман расступается: клубы отходят в стороны и редеют; чуть вперёд, чтобы видеть, куда плывёшь
 {const ux=x-S.x,uy=y-(dy()-90),d=Math.hypot(ux,uy*.7)||1,near=Math.max(0,1-d/(rx+230));
  x+=ux/d*near*110;y+=uy/d*near*60;a*=Math.max(.03,Math.min(1,(Math.hypot(x-S.x,(y-(dy()-90))*.7)-rx*.55)/190))}
 // вокруг сома туман расступается, чтобы его было видно
 for(const[cx,cy]of clearAt)a*=Math.max(.04,Math.min(1,(Math.hypot(x-cx,(y-cy)*1.4)-rx*.7)/190));
 if(a<.02||y<-OY-ry||y>H+OY+ry)return;g.globalAlpha=Math.min(1,a);g.drawImage(fogSpot,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=1}
/** болото: туман клубится по берегам; каждый клуб - мягкое пятно (радиальный градиент), они очень медленно растут и сжимаются */
function swampMist(){
 const step=62,from=Math.floor((S.d-H-OY-160)/step),to=Math.ceil((S.d+OY+160)/step);
 for(const side of[0,1])for(let n=from;n<=to;n++){const w=n*step,k=swampAt(w);if(k<=0)continue;
  const h=hash(n*7+side*13),t=S.t*(.22+h*.16)+h*9,e=(side?edgeR:edgeL)(w),
   r=(58+h*40+22*Math.sin(t))*k,in_=e+4+hash(n*11+side)*34+Math.sin(t*.6)*9,
   x=(side?W-in_:in_)+Math.cos(t*.7)*16,y=S.d-w+Math.sin(t*.7)*20; // клуб медленно ходит по кругу
  if(r<6)continue;puff(x,y,r,r,.62*k);
  // второй клуб дальше от воды: облако уходит на берег и там сходит на нет
  const r2=r*(.95+.2*Math.sin(t*.7+2));puff(x+(side?48:-48),y+26,r2,r2,.48*k)}
}
/** клочья тумана над рекой: каждый сам густеет почти до непрозрачного и тает */
function fogBanks(){
 for(let i=Math.floor((S.d-H-OY-FOG.len-2000)/FOG.gap);i<=(S.d+OY+300)/FOG.gap;i++){
  if(i<0)continue;const w0=i*FOG.gap+600+hash(i*7+1)*1200;
  if(zoneAt(w0+FOG.len/2)==='city'||zoneAt(w0+FOG.len/2)==='swamp')continue;
  for(let n=0;n<FOG.puffs;n++){const q=hash(i*31+n*3),w=w0+(n+q)/FOG.puffs*FOG.len,y=S.d-w,
    x=-OX+((n*.381+q*.3)%1)*(W+2*OX)+Math.sin(S.t*.11+n*2)*45,
    wave=.5+.5*Math.sin(S.t*.55+hash(i+n*17)*6.3);
   puff(x,y+Math.cos(S.t*.13+n)*14,150+q*90,105+q*50,.08+.87*wave*wave)}}
}
let clearAt=[];
function mist(){fogSpot??=softSpot('224,233,240');if(!fogSpot)return;
 clearAt=S.list.filter(o=>o.k==='catfish').map(o=>[o.edge+(o.side?-1:1)*o.span*Math.max(.15,o.p-.1),o.y]);swampMist();fogBanks()}
