// Сом: лежит под берегом и может схватить утёнка. Только за городом.
const fishHead=o=>o.edge+(o.side?-1:1)*o.span*o.p;
function inReach(o,x,y){const d=(x-o.edge)*(o.side?-1:1);return d>-10&&d<o.span*.5+18&&Math.abs(y-o.y)<42}
function preyOf(o){if(S.fly||S.relax)return null;const y=dy();for(let n=0;n<S.kids;n++){const p=kidPos(n,S.x,y);if(inReach(o,p.x,p.y))return p}return null}
/** пока сом ждёт, он время от времени хватает листок: видно, как он нападает. Фаза круга в секундах */
const snapPhase=o=>(S.t+(o.side?2:0))%4.5,catchX=o=>o.edge+(o.side?-1:1)*o.span*.44;
/** Состояния st: lurk, warn, strike, back. */
class Catfish extends Entity {
  init(){
const o=this;
{o.side=Math.random()<.5?0:1;o.st='lurk';o.tm=0;o.p=.2}
  }
  place(w){
const o=this;
const L=edgeL(w),R=edgeR(w);o.edge=o.side?W-R:L;o.span=W-L-R;o.x=o.edge
  }
  behave(dt){
const o=this;
o.tm+=dt;
 if(o.st==='lurk'){const q=snapPhase(o),lunge=q>3.1&&q<4?Math.sin(Math.PI*(q-3.1)/.9):0;
   o.p=.34+.03*Math.sin(S.t*1.3)+.12*lunge;o.snap=lunge;
   // схватил листок: всплеск один раз за бросок
   if(q>3.55&&!o.ate){o.ate=1;splash(catchX(o),o.y,.8)}if(q<3)o.ate=0;
   if(preyOf(o)){o.st='warn';o.tm=0;o.snap=0}}
 else if(o.st==='warn'){o.p=.38+.02*Math.sin(S.t*22);if(o.tm>.7){o.st='strike';o.tm=0}}
 else if(o.st==='strike'){o.p=Math.min(.6,o.p+1.1*dt);const p=preyOf(o);
  if(p&&(p.x-fishHead(o))*(o.side?-1:1)<30){o.st='back';o.tm=0;o.got=1;hurt(1.8);splash(p.x,p.y,1);feathers(p.x,p.y,S.skin?'#e8dcc4':'#ffd84a');sfx('dive');sfx('alarm');S.kids--;
   if(S.skin){const q=make('kid');q.x=water_(o.edge+(o.side?-1:1)*o.span*.75,o.y+90,22);q.y=o.y+90;q.cd=S.t+3;S.list.push(q);say('The catfish scared her away!')}else say('The catfish took a duckling!')}
  else if(o.tm>.6){o.st='back';o.tm=0}}
 else{o.p=Math.max(.34,o.p-.35*dt);if(o.tm>4){o.st='lurk';o.got=0}}
  }
  drawFishBody(){
const o=this;
const d=o.side?-1:1,hx=fishHead(o),len=Math.max(250,o.span*.8),pf=ART.catfish,h=len*pf.h/pf.w;
 oval(hx-d*len*.3,o.y+14,len*.3,h*.3,'rgba(4,28,45,.3)');
 g.save();g.translate(hx,o.y+Math.sin(S.t*2)*2);if(d>0)g.scale(-1,1);g.rotate(Math.sin(S.t*(o.st==='warn'?14:1.7))*.025);const act=o.st==='warn'||o.st==='strike',pad=20,k=len/pf.w;
 // собираем на отдельном холсте, чтобы под водой части не просвечивали друг сквозь друга
 const sheet=prefabSheet(pf,catfishSheet,S.t,{action:act,bite:o.st==='strike'?1:act?.35:o.got?.3:o.snap||0,haste:act?3:1},pad);
 // рисунок полупрозрачный (под водой): два слоя, чтобы сома было видно сквозь болотную воду
 for(let i=0;i<2;i++)g.drawImage(sheet,-pad*k,-h*.55-pad*k,(pf.w+pad*2)*k,(pf.h+pad*2)*k);g.restore();
 // морда у самой поверхности: от неё расходятся круги
 for(let i=0;i<2;i++){const q=(S.t*.5+i/2)%1;g.strokeStyle='rgba(225,245,255,'+(.45*(1-q))+')';g.lineWidth=1.6;g.beginPath();g.ellipse(hx+d*14,o.y,16+q*34,(16+q*34)*.6,0,0,7);g.stroke()}
 if(o.got&&!S.skin){g.save();g.translate(hx,o.y+8);g.rotate(d*1.2);g.globalAlpha=.9;duckling(0,0);g.restore();g.globalAlpha=1}
 if(o.st==='warn'||o.st==='strike')for(let i=0;i<6;i++){const k=(S.t*1.8+i/6)%1;g.strokeStyle='rgba(255,255,255,'+(1-k)+')';g.lineWidth=2;g.beginPath();g.arc(hx+d*(8+hash(i)*22),o.y+(hash(i*3)-.5)*40,2+k*7,0,7);g.stroke()}
  }
  drawFishLabel(){
const o=this;
// листок на воде: сплывает сверху к пасти, и сом утаскивает его под воду
const q=snapPhase(o);
if(o.st==='lurk'&&q>.8&&q<3.55){const d=o.side?-1:1,far=Math.max(0,3.1-q),lx=catchX(o)+d*far*14+Math.sin(q*3)*6*Math.min(1,far),ly=o.y-far*48;
 g.save();g.globalAlpha=Math.min(1,(q-.8)*2);g.translate(lx,ly);
 g.strokeStyle='rgba(225,245,255,.5)';g.lineWidth=1.4;g.beginPath();g.ellipse(0,0,17+Math.sin(q*6)*2,11,0,0,7);g.stroke();
 g.rotate(.7+Math.sin(q*2.3)*.6);g.fillStyle='#d9a23c';g.beginPath();g.moveTo(-13,0);g.quadraticCurveTo(0,-11,14,0);g.quadraticCurveTo(0,11,-13,0);g.fill();
 g.strokeStyle='#8a6428';g.lineWidth=1.3;g.beginPath();g.moveTo(-18,1);g.lineTo(11,0);g.stroke();g.restore()}
label(o.st==='lurk'?'Catfish':'Catfish!',Math.max(50,Math.min(W-50,o.edge+(o.side?-1:1)*o.span*.2)),o.y+46,o.st!=='lurk')
  }
}
