// Сравнивает две сборки кадр в кадр: одинаковый seed и ввод -> одинаковые вызовы холста и состояние.
// node tools/compare.js old.html new.html [frames]
const fs=require('fs'),crypto=require('crypto'),vm=require('vm');
function run(file,skin,seed,N){
  const code=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0];
  let buf=[];const out=[],kinds=new Set(),events={};
  const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
  const val=v=>typeof v==='number'?v.toFixed(3):v&&v.src?'img'+v.src.length+v.src.slice(-12):typeof v==='string'?v:v&&v.id?v.id:'?';
  const gr=id=>({id,addColorStop:(...a)=>buf.push('stop',...a.map(val))});
  const g=new Proxy({},{get:(o,k)=>(...a)=>{buf.push(k,...a.map(val));if(k.startsWith('create'))return gr(k)},set:(o,k,v)=>(buf.push(k+'=',val(v)),true)});
  const h={},c={getContext:()=>g,style:{},addEventListener:(k,v)=>h[k]=v,getBoundingClientRect:()=>({left:0,top:0})};
  const math=Object.create(Math);math.random=rng(seed);
  const ctx={window:{},document:{getElementById:()=>c},innerWidth:540,innerHeight:960,devicePixelRatio:1,addEventListener:(k,v)=>h[k]=v,requestAnimationFrame:x=>ctx.f=x,Math:math,
    Image:class{constructor(){this.width=100;this.height=120;this.complete=true}},console};
  vm.createContext(ctx);vm.runInContext(code,ctx);
  const q=s=>vm.runInContext(s,ctx),input=rng(seed+99);
  let t=16;const frame=()=>{buf=[];ctx.f(t+=16);out.push(crypto.createHash('md5').update(buf.join('|')+JSON.stringify(q('S'),(k,v)=>['v24','v25','won','winT','hat','overAt'].includes(k)?undefined:typeof v==='number'?+v.toFixed(6):v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().filter(x=>!['v24','v25','won','winT','hat','overAt'].includes(x)).map(x=>[x,v[x]])):v)).digest('hex'))};
  frame();frame();q('S').skin=skin;q('go()');
  h.pointerdown({pointerId:1,clientX:270,clientY:870});h.pointermove({pointerId:1,clientX:270,clientY:760});
  for(let i=0;i<N;i++){
    const S=q('S');
    if(S.mode==='over'){events.over=(events.over||0)+1;for(let j=0;j<70;j++)frame();h.pointerdown({pointerId:1,clientX:270,clientY:400});frame();q('S').skin=skin;q('go()');h.pointerdown({pointerId:1,clientX:270,clientY:870});h.pointermove({pointerId:1,clientX:270,clientY:760});continue}
    // бот: в основном плывёт вперёд, тянется к еде и ждущим, иногда случайно
    if(i%50===0){const r=input();const goal=S.list.filter(o=>['food','kid','nest','snack','catfish','pair','rod','toxic','isle'].includes(o.k)&&o.y<q('dy()')+60&&o.y>0)[0];
      if(goal&&r<.6)S.tx=goal.x||270;else if(r<.8)S.tx=40+input()*460;
      if(r>.93){h.pointerup({pointerId:1})}else{h.pointerup({pointerId:1});h.pointerdown({pointerId:1,clientX:270,clientY:870});h.pointermove({pointerId:1,clientX:270+(input()-.5)*30,clientY:760})}}
    if(i%170===0)h.keydown({key:' ',code:'Space'});
    if(i%4000===2000){h.keydown({key:'p',code:'KeyP'});for(let j=0;j<20;j++)frame();h.keydown({key:'p',code:'KeyP'})}
    if(i%900===0){S.hp=100;S.energy=80}
    frame();
    for(const o of q('S').list){kinds.add(o.k);if(o.st&&o.st!=='lurk'&&o.st!=='sit')events[o.k+':'+o.st]=1}
    for(const p of q('S').pop)events[p.t]=1;
  }
  return{out,kinds,events,d:q('S').d,snow:q('S').wx};
}
const [a,b,N=30000]=process.argv.slice(2);let bad=0;const all=new Set(),ev=new Set(),K=new Set();
for(const skin of (process.env.SKIN?[+process.env.SKIN]:[0,1]))for(const seed of (process.env.SEEDS||"1,2,3,4").split(",").map(Number)){
  const A=run(a,skin,seed,+N),B=run(b,skin,seed,+N);let i=0;while(i<A.out.length&&A.out[i]===B.out[i])i++;
  const same=i===A.out.length&&A.out.length===B.out.length;if(!same)bad++;
  A.kinds.forEach(k=>K.add(k));Object.keys(A.events).forEach(k=>ev.add(k));
  console.log('skin',skin,'seed',seed,'frames',A.out.length,same?'SAME':'DIFF at '+i);
}
console.log('kinds',[...K].join(' '));console.log('events',[...ev].join(' | '));process.exit(bad?1:0);
