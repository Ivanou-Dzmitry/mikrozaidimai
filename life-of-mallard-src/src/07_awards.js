// Награды: счётчики за все партии, значки с фактами и украшения. Хранится в браузере.
/** key — счётчик, need — сколько нужно */
const BADGES=[
 {id:'k1',key:'kids',need:1,name:'First home',what:'Bring a duckling to the nest',fact:['Ducklings can swim','within a day of hatching.']},
 {id:'k10',key:'kids',need:10,name:'Caring mum',what:'10 ducklings brought home',fact:['A mallard often lays','about a dozen eggs.']},
 {id:'k50',key:'kids',need:50,name:'Big family',what:'50 ducklings brought home',fact:['Mallard eggs hatch','after about four weeks.']},
 {id:'k100',key:'kids',need:100,name:'Duck legend',what:'100 ducklings brought home',fact:['Ducklings learn whom to follow','in their first hours of life.']},
 {id:'full',key:'full',need:1,name:'Full House',what:'Bring 6 ducklings at once',fact:['A mother duck keeps her brood','close together.']},
 {id:'m1',key:'mates',need:1,name:'Sweetheart',what:'Lead a female to the nest',fact:['Many mallards pair up','in autumn and winter.']},
 {id:'m5',key:'mates',need:5,name:'Good guard',what:'5 females brought home',fact:['The loud quack is the female.','Drakes sound soft and raspy.']},
 {id:'m20',key:'mates',need:20,name:'River knight',what:'20 females brought home',fact:['Only the female','sits on the eggs.']},
 {id:'p1',key:'dist',need:300,name:'Explorer',what:'Swim 300 m in total',fact:['A duck sees almost all around','without turning its head.']},
 {id:'p2',key:'dist',need:1000,name:'Traveller',what:'Swim 1 km in total',fact:['Migrating mallards can fly','hundreds of km in a day.']},
 {id:'p3',key:'dist',need:5000,name:'Great journey',what:'Swim 5 km in total',fact:['Duck feet lose little heat,','so icy water is fine.']},
 {id:'nb',key:'nobread',need:1,name:'No bread, thanks',what:'Swim 300 m without bread',fact:['Too much bread is bad','for growing duck wings.']},
 {id:'sw',key:'swamp',need:1,name:'Swamp master',what:'Cross the swamp unhurt',fact:['A duck can sleep','with one eye open.']}];
/** украшения открываются значками. Пока убраны из игры: DECOR_SHOW=1 вернёт их */
const DECOR_SHOW=0;
const DECOR=[{id:'wreath',name:'Flower wreath',by:['k10','m5']},{id:'gold',name:'Golden wake',by:['p2']}];
const AWARDS_KEY='mallard.awards';
const Awards={
 data:{kids:0,mates:0,dist:0,nobread:0,swamp:0,full:0,got:{},off:{},names:0,ate:{}},queue:[],save_in:0,
 load(){try{Object.assign(this.data,JSON.parse(localStorage.getItem(AWARDS_KEY))||{})}catch(e){}},
 save(){try{localStorage.setItem(AWARDS_KEY,JSON.stringify(this.data))}catch(e){}},
 has(id){return!!this.data.got[id]},
 unlocked(d){return d.by.some(id=>this.has(id))},
 on(id){return!!DECOR_SHOW&&this.unlocked(DECOR.find(d=>d.id===id))&&!this.data.off[id]},
 toggle(id){this.data.off[id]=!this.data.off[id];this.save()},
 /** прибавить к счётчику и выдать то, что заслужено */
 add(key,n=1){this.data[key]+=n;
  for(const b of BADGES)if(b.key===key&&!this.has(b.id)&&this.data[key]>=b.need){
   const before=DECOR.filter(d=>this.unlocked(d));this.data.got[b.id]=1;
   this.queue.push({title:'New badge: '+b.name,sub:b.what,t:3.5});
   for(const d of DECOR)if(DECOR_SHOW)if(!before.includes(d)&&this.unlocked(d))this.queue.push({title:d.name+' unlocked!',sub:'See My badges',t:3.5});
   sfx('level');this.save()}},
 /** каждый кадр игры: метры, «без хлеба», болото, плашка */
 tick(dt){
  // значок ждёт, пока на его месте показано название места
  if(this.queue[0]&&!(S.banner>0&&S.mode==='play')&&(this.queue[0].t-=dt)<=0)this.queue.shift();
  if(S.mode!=='play'||S.paused)return;
  const d=S.d-(S.odo??S.d);S.odo=S.d;if(d>0)this.add('dist',d/40);
  if(!this.has('nb')&&S.d-(S.breadAt||0)>=12000)this.add('nobread');
  if(S.zone!==S.wasZone){
   if(S.wasZone==='swamp'&&S.zone!=='swamp'&&S.swampOk)this.add('swamp');
   S.swampOk=S.zone==='swamp'&&S.wasZone==='wild';S.wasZone=S.zone}
  if((this.save_in-=dt)<=0){this.save_in=3;this.save()}}};
Awards.load();
