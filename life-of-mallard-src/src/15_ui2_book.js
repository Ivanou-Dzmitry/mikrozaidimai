// Duck book: враги и меню утки.
/** энциклопедия врагов: как спастись и интересный факт (по четыре на страницу) */
const creature=(type,x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);type.prototype.body.call({st:'sit',walk:false,side:0,a:0},0,0,false);g.restore()};
const ENEMIES=[
 ['Fox','Bites the duck and grabs ducklings.','Stay away from the bank.',['It can hear a mouse moving','under deep snow.'],(x,y)=>creature(Fox,x,y+4,.85)],
 ['Gull','Snatches ducklings.','Keep ducklings off its bank.',['Gulls can drink sea water:','glands remove the salt.'],(x,y)=>creature(Gull,x,y,.95)],
 ['Catfish','Pulls ducklings under water.','Swim away when it shows up.',['It can taste with the skin','all over its body.'],(x,y)=>{g.save();g.translate(x,y);g.rotate(.5);picture(som,0,0,34);g.restore()}],
 ['Pike','Bites and grabs, even under water.','Fly over or keep far away.',['A pike can swallow prey','half as long as itself.'],(x,y)=>{g.save();g.translate(x,y);g.scale(.4,.4);g.translate(-106,0);Pike.prototype.body.call({a:-Math.PI/2},0,0,true);g.restore()}],
 ['Cat','Snatches ducklings from the bank.','Keep ducklings off its bank.',['Its whiskers help it feel','the way in the dark.'],(x,y)=>creature(Cat,x,y+4,.95)],
 ['Rival drake','Pecks anyone who gets close.','Do not swim near a pair.',['In summer drakes turn brown','and look like females.'],(x,y)=>picture(drake,x,y,84)],
 ['Fishing line','Tangles and hurts the duck.','Wait, go around or dive under.',['Lost line can stay in water','for hundreds of years.'],(x,y)=>{g.lineCap='round';g.strokeStyle=UI.ink;g.lineWidth=3;g.beginPath();g.moveTo(x-22,y-36);g.quadraticCurveTo(x+6,y-20,x+8,y+2);g.arc(x-4,y+12,15,-.6,Math.PI+.3);g.stroke();g.lineCap='butt';oval(x+6,y-6,8,11,UI.coral)}],
 ['Boat','Crashes into the duck.','Move aside or dive under it.',['Boat waves can flood nests','built close to the water.'],(x,y)=>picture(boatPic,x,y,86)],
 ['Whirlpool','Spins a lone duck, splits a family.','Fly away or swim around it.',['Some ducks spin in circles','to stir up food.'],(x,y)=>{g.save();g.translate(x,y);g.scale(.42,.42);Whirl.prototype.drawWhirl.call({x:0,y:0,held:true,size:1});g.restore()}],
 ['Rapids','Four times slower and very tiring.','Fly over: same energy, much faster.',['Torrent ducks live among','waterfalls in the Andes.'],(x,y)=>{for(let i=0;i<14;i++)oval(x-30+hash(i*3)*60,y-18+hash(i*7)*36,4+hash(i)*7,3+hash(i)*5,i%2?'#ffffff':'#8fd0e8')}],
 ['Rocks','Block the way near the bank.','Swim around, dive or fly over.',['Ducks swallow small stones','to help grind their food.'],(x,y)=>{for(const[dx,dy_,r]of[[0,0,22],[20,12,13],[-18,14,10]])rockArt(x+dx,y+dy_,r)}],
 ['Side stream','Pushes the duck to the other bank.','Fly over, or paddle and tire.',['Ducks angle their bodies','to cross a fast current.'],(x,y)=>{g.lineCap='round';g.strokeStyle='#2f8fc4';g.lineWidth=5;for(const k of[-14,0,14]){g.beginPath();g.moveTo(x-28,y+k);g.quadraticCurveTo(x-4,y+k-8,x+26,y+k*1.3);g.stroke()}g.lineCap='butt'}],
  ['Oil slick','Drifts at you and hurts.','Swim aside early or dive.',['Oil sticks to feathers','and lets cold water in.'],(x,y)=>{oval(x,y,32,25,'#1c181e');g.lineWidth=4;g.strokeStyle='#96809f';g.beginPath();g.ellipse(x,y,22,16,.3,0,7);g.stroke();g.strokeStyle='#5a9696';g.beginPath();g.ellipse(x+2,y,11,8,-.3,0,7);g.stroke()}],
 ['Old car','Rusty wreck in dirty water.','Swim around it or dive under.',['Oil from one old car','can spoil lots of water.'],(x,y)=>picture(wreckPic,x,y,84)],
 ['Sewage','Poisons the duck fast.','Never swim in the brown water.',['Dirt spoils waterproof feathers,','and the duck gets cold.'],(x,y)=>picture(bio,x,y,58)]];
/** страница «меню утки»: что можно и что нельзя */
const lettuce=(x,y)=>{oval(x,y,19,17,'#7fbf5a');oval(x-5,y-3,11,10,'#9ed474');g.strokeStyle='#e3f3cf';g.lineWidth=2;g.beginPath();g.moveTo(x+4,y+14);g.lineTo(x-4,y-8);g.moveTo(x+1,y+4);g.lineTo(x+11,y-4);g.stroke()};
/** горсть из одной картинки зерна (автора): 5-6 зёрен медленно кружатся; у каждого свои размер, поворот и прозрачность.
 *  size: размер зерна, wob: покачивание под водой, spin: скорость кружения (0 для значков) */
function grains(pic,x,y,size,wob=0,spin=.35){
 if(!pic.width)return;const n=Math.round(x),m=5+(hash(n+2)<.5?1:0),turn=S.t*spin*(hash(n+4)<.5?-1:1);
 for(let i=0;i<m;i++){const q=k=>hash(n+i*23+k),an=i/(m-1)*Math.PI*2+turn+q(5)*.7,r=i?size*(1+q(6)*.4):0,
  a=x+Math.cos(an)*r+wob*(i%2?1:-1),b=y+Math.sin(an)*r*.8,s=size*(spin?.75*(.7+q(1)*.6):.8+q(1)*.4),h=s*pic.height/pic.width;
  g.save();g.translate(a,b);g.rotate((q(2)-.5)*1.6+Math.sin(S.t*spin*2+i*1.7)*(spin?.35:0));g.globalAlpha*=.82+q(3)*.18;g.drawImage(pic,-s/2,-h/2,s,h);g.restore()}
}
const seeds=(x,y,wob=0,spin=.35)=>grains(seedPic,x,y,12,wob,spin);
const MENU=[
 ['Peas','village',(x,y)=>grains(peaGrain,x,y,15,0,0)],['Corn','village, anglers',(x,y)=>grains(cornGrain,x,y,15,0,0)],
 ['Oats','city, a little',(x,y)=>grains(oatGrain,x,y,13,0,0)],['Carrot','village, city',(x,y)=>{g.save();g.translate(x,y);g.scale(1.3,1.3);carrotArt(0,0);g.restore()}],
 ['Algae','river, swamp',(x,y)=>picture(algaePic,x,y,44)],['Snails','river, swamp',(x,y)=>picture(snailPic,x,y,22)],
 ['Seeds','wild river',(x,y)=>seeds(x,y,0,0)],['Worms','river, swamp',(x,y)=>picture(wormPic,x,y,6.5)],['Salad','village',lettuce]];
/** сколько энергии даёт еда из меню (порядок как в MENU): береговая из VALUE, донная - за нырок */
const MENU_EN=[VALUE[0][1],VALUE[1][1],VALUE[2][1],VALUE[4][1],...BOTTOM_EN,VALUE[5][1]];
function menuPage(){
 ink('Good for ducks',W/2,118,23,'#3f8f62',800);
 MENU.forEach(([n,where,icon],i)=>{const x=36+(i%2)*238,y=132+(i>>1)*86;rr(x,y,230,79,22,'#f4e8d8');oval(x+46,y+40,31,31,'#d8efe0');icon(x+46,y+40);
  ink(n,x+92,y+36,21,UI.ink,800,'left');ink(where,x+92,y+60,14,UI.soft,700,'left');
  boltIcon(x+182,y+32,'#f0ac1c');ink('+'+MENU_EN[i],x+222,y+38,17,'#b9780a',800,'right')});
 ink('Also: insects, duckweed, small fish',W/2,576,17,UI.ink,700);
 rr(36,590,468,248,24,'#ffe1dc');ink('Bad for ducks',W/2,628,25,'#c22f27',800);
 picture(bread,96,696,62);ink('Bread',150,678,22,UI.ink,800,'left');
 boltIcon(330,671,'#f0ac1c');ink('+16',346,678,19,'#b9780a',800,'left');heartIcon(418,671,'#e5483f');ink('−'+DAMAGE.bread,434,678,19,'#c22f27',800,'left');
 ['Fills the belly,','but has little goodness.','It pollutes the water too.','And it does not count as food.'].forEach((t,k)=>ink(t,150,703+k*22,17,UI.ink,600,'left'));
 ink('Also no chips, sweets,',W/2,800,18,UI.ink,700);ink('salty snacks or citrus fruit.',W/2,824,18,UI.ink,700)}
/** факт в одну строку, если помещается по ширине карточки (можно чуть мельче), иначе в две */
function factText(lines,x,y){const one=lines.join(' ');
 for(const px of[16,15]){g.font='600 '+px+'px ui-rounded,"SF Pro Rounded",Nunito,system-ui';if((g.measureText(one)?.width??1e3)<=340){ink(one,x,y,px,UI.ink,600,'left');return}}
 lines.forEach((t,k)=>ink(t,x,y+k*22,16,UI.ink,600,'left'))}
function bookScreen(){g.fillStyle='rgba(30,70,100,.8)';fillAll();card(20,24,W-40,H-46,34);
 const pages=Math.ceil(ENEMIES.length/4),menu=S.book>pages;
 ink(menu?'Duck menu':'Enemies',W/2,78,34,UI.ink,800);
 const first=(S.book-1)*4;
 if(menu)menuPage();else
 ENEMIES.slice(first,first+4).forEach(([name,danger,tip,fact,icon],i)=>{const y=100+i*184;rr(36,y,468,172,24,'#f4e8d8');
  oval(92,y+88,48,48,['#d8efe0','#ffe9b8','#d3ecfa','#fbdbe7'][i]);icon(92,y+88);
  ink(name,154,y+31,22,UI.ink,800,'left');ink(danger,154,y+56,16,'#c22f27',800,'left');ink(tip,154,y+80,16,'#3f8f62',800,'left');
  ink('Did you know?',154,y+112,14,UI.soft,800,'left');factText(fact,154,y+136)});
 iconButton(PREV,'next',menu?'Enemies':S.book===pages?'Duck menu':'Page '+(S.book+1),UI.track,21);iconButton(SHUT,'check','OK',UI.mint,24)}
