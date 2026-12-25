// Зона течения: там, где воде тесно, она бежит быстрее. Узкая река, проход во льду, обход бревна.
/** true, если точка в зоне течения */
function currentAt(x,y){
 const w=S.d-y,L=edgeL(w),R=edgeR(w);
 if(x<L||x>W-R)return false;                                   // берег
 if(forkAt(y))return false;
 if(shallowAt(x,y))return false;                                // на отмели течения почти нет
 if(murkyAt(w))return false;                                   // в мутной заводи вода тихая
 if(channelAt(x,y))return true;
 if(onIce(x,y))return false;
 return W-L-R<CURRENT.width||S.list.some(o=>o.beam&&Math.abs(y-o.y)<CURRENT.log&&!logCovers(o,x))
}
/** мягкие струи: по ним видно, где течение сильнее. Тают на концах, плавно появляются и гаснут */
function drawCurrent(){
 g.lineCap='round';g.lineWidth=3;
 // одна струя: чуть изогнута, прозрачная на обоих концах
 const jet=(x,y,x2,len,al,bend)=>{if(al<.02)return;const gr=g.createLinearGradient(x,y,x2,y+len);
  gr.addColorStop(0,'rgba(225,248,255,0)');gr.addColorStop(.65,'rgba(225,248,255,'+al+')');gr.addColorStop(1,'rgba(225,248,255,0)');
  g.strokeStyle=gr;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x2)/2+bend,y+len/2,x2,y+len);g.stroke()};
 const at=(i,n)=>(i*n+S.t*CURRENT.flow*(.85+.3*hash(i*5))+S.d)%(H+160)-80;
 // «дыхание»: каждая струя в своём ритме то проступает, то тает
 const breath=i=>.5+.5*Math.sin(S.t*1.5+i*2.3);
 for(let i=0;i<70;i++){const y=at(i,97),x=12+hash(i*13+5)*(W-24),len=55+hash(i)*40;
  if(!channelAt(x,y)&&currentAt(x,y)&&currentAt(x,y+len))jet(x,y,x,len,(.12+.22*hash(i*7))*breath(i),Math.sin(S.t+i)*4)}
 for(const s of S.list)if(s.k==='sheet'&&s.ch)for(let i=0;i<13;i++){const y=at(i,149),off=(i%3-1)*24,len=70;
  // у входа и выхода из прохода струи затухают
  const fade=Math.max(0,Math.min(1,(y-s.y)/70,(s.y+s.h-y-len)/70));
  if(fade>0&&!murkyAt(S.d-y)&&!shallowAt(s.x,y)){const x=chanX(s,y)+off,x2=chanX(s,y+len)+off;
   jet(x,y,x2,len,.42*fade*(.35+.65*breath(i)),(chanX(s,y+len/2)+off-(x+x2)/2)*2)}}
 g.lineCap='butt'
}
