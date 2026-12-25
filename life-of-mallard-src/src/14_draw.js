// Отрисовка мира: слои снизу вверх.
/** вызывает один метод отрисовки у всех объектов, у которых он есть */
const layer=name=>{for(const o of S.list)o[name]?.()};
function draw(){
 water();
 drawMurk();              // мутные участки: дна не видно
 layer('drawRiverbed');   // корм на дне
 layer('drawShoal');      // тени рыбок у удочек
 layer('drawIce');        // ледяные поля
 bits();
 drawCurrent();           // быстрые полоски в узких местах
 layer('drawToxic');
 layer('drawWhirl');     // воронки
 layer('drawRapids');    // пена порога
 layer('drawFishBody');
 layer('drawWake');       // шлейф лодки
 banks();
 snowCover();
 layer('drawRocks');     // валуны поверх берега
 layer('drawMounds');     // корм под снегом
 layer('drawOverBank');   // трубы и знаки
 layer('drawIsland');
 layer('drawFloating');   // льдины, брёвна, ждущие
 layer('drawNest');
 layer('drawSnack');
 layer('drawLabels');
 layer('drawLine');       // удочки
 layer('drawFishLabel');
 prints();
 layer('drawPair');
 if(S.dive<=0)layer('drawBoat');
 duck();
 layer('drawHunter');    // чайка и лиса: выпад виден поверх утки
 // когда утка нырнула под лодку, лодка поверх
 if(S.dive>0)for(const o of S.list)if(o.k==='boat'){g.globalAlpha=boatHit(o,S.x,dy(),18)?.75:1;o.drawBoat();g.globalAlpha=1}
 // когда утка нырнула под бревно, бревно поверх
 if(S.dive>0&&S.under)for(const o of S.list)if(o.beam)o.drawFloating();
 layer('drawSteam');    // пар над стоками
 layer('drawBridge');
 weatherFx();
 drawOverlays();
}
/** рядом с уткой: молния и растущее число, пока ест (и чуть после) */
function drawEnergyBoost(){
 const eating=S.dive>0&&S.eat&&S.gain!==undefined,b=S.boost;if(!eating&&!(b&&b.t>0))return;
 const q=eating?Math.min(1,1-S.dive/S.dur):1,net=eating?Math.max(0,S.gain-S.cost):b.n,n=Math.round(eating?net*q:b.n),full=net<1;
 const x=S.x>W-150?S.x-70:S.x+70,y=dy()-18-(eating?0:(1.1-b.t)*34),pop=1+(eating?.12*Math.abs(Math.sin(S.t*16)):Math.max(0,b.t-.85));
 g.save();g.globalAlpha=eating?1:Math.min(1,b.t*2);g.translate(x,y);g.scale(pop,pop);
 card(-36,-19,72,38,19);boltIcon(-19,0,'#ffd23f');
 g.fillStyle='#d98a00';g.font='800 '+(full?14:20)+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.fillText(full?'MAX':'+'+n,8,full?5:7);
 g.restore();
 // искры летят от утки к значку
 if(eating)for(let i=0;i<5;i++){const k=(S.t*2.4+i/5)%1;g.globalAlpha=1-k*.6;oval(S.x+(x-S.x)*k,dy()+(y-dy())*k-Math.sin(k*Math.PI)*(14+i*5),3.5,3.5,'#ffd23f')}
 g.globalAlpha=1}
/** красные значки потерь: с другой стороны от прибавки, опускаются и тают */
function drawLosses(){
 let row=0;
 for(const k of['hp','energy','mate']){const b=S.loss?.[k];if(!b||b.t<=0||b.n<.5)continue;
  const mate=k==='mate'?matePos():null;if(k==='mate'&&!mate)continue;
  const at=mate||{x:S.x,y:dy()},side=S.x>W-150?1:-1,x=Math.max(40,Math.min(W-40,at.x+side*68)),y=at.y+22+(mate?0:row++*42)+(1.2-b.t)*16,pop=1+Math.max(0,b.t-.95)*.8;
  g.save();g.globalAlpha=Math.min(1,b.t*2);g.translate(x,y);g.scale(pop,pop);
  card(-36,-19,72,38,19,'#ffd9d4');
  if(k==='energy')boltIcon(-19,0,'#ffd23f');else heartIcon(-19,0,k==='mate'?'#f08bb4':'#ff5a52');
  g.fillStyle='#c22f27';g.font='800 19px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.fillText('−'+Math.round(b.n),9,7);g.restore()}
}
/** поверх мира: значок энергии, красные и зелёные вспышки, надписи */
function drawOverlays(){
 drawSplashes();
  drawEnergyBoost();
 drawLosses();
 if(S.bad&&S.mode==='play'){g.fillStyle='rgba(120,150,20,'+(.18+.08*Math.sin(S.t*6))+')';g.fillRect(0,0,W,H)}
 if(S.hurt>0&&S.mode==='play'){const a=Math.min(1,S.hurt*2)*(.55+.2*Math.sin(S.t*16)),v=g.createRadialGradient(W/2,H/2,W*.35,W/2,H/2,H*.62);v.addColorStop(0,'rgba(220,20,10,0)');v.addColorStop(1,'rgba(220,20,10,'+a+')');g.fillStyle=v;g.fillRect(0,0,W,H)}
 for(const p of S.pop){g.globalAlpha=Math.min(1,p.a);g.fillStyle='#fff3b0';g.font='600 20px ui-rounded,"SF Pro Rounded",Nunito,system-ui';g.textAlign='center';g.fillText(p.t,Math.max(150,Math.min(W-150,p.x)),p.y);g.globalAlpha=1}
}
