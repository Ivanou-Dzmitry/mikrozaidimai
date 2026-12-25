const s=require('fs').readFileSync('duck.html','utf8').split('<script>')[1].split('</script>')[0];
let f;const gr={addColorStop(){}};const g=new Proxy({},{get:(o,k)=>(k==='createLinearGradient'||k==='createRadialGradient')?()=>gr:()=>{},set:()=>true});const h={};const c={getContext:()=>g,style:{},addEventListener:(k,v)=>h[k]=v,getBoundingClientRect:()=>({left:0,top:0})};
global.Image=class{constructor(){this.width=100;this.height=120;this.complete=true}};
Object.assign(global,{window:{},document:{getElementById:()=>c,createElement:()=>c},innerWidth:540,innerHeight:960,devicePixelRatio:1,addEventListener:(k,v)=>h[k]=v,requestAnimationFrame:x=>f=x});
eval(s+`;let t=16;const run=n=>{for(let i=0;i<n;i++)f(t+=16)};run(2);go();run(600);console.log('idle d',S.d,'oy',S.oy.toFixed(0));
h.pointerdown({pointerId:1,clientX:270,clientY:870});h.pointermove({pointerId:1,clientX:270,clientY:780});let walked=0,dived=0;
for(let i=0;i<9000;i++){f(t+=16);const sh=S.list.find(o=>o.k==='sheet'&&o.y<dy()&&o.y+o.h>dy());if(S.walk)walked++;if(i%200===0){dive();if(S.dive>0)dived++}const tgt=S.list.find(o=>o.k==='food'&&o.y<dy());if(tgt)S.tx=tgt.x}
console.log('d',S.d.toFixed(0),'walk',walked,'dives',dived,'food',S.food,'kids',S.kids,'n',S.list.length)`);
