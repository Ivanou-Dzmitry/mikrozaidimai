// Настройки баланса в одном месте: урон, погода, названия еды.
// Частота появления объектов настраивается в префабах (08_prefabs.js).
/** Сколько энергии в секунду возвращает отдых на островке */
const ISLE_REST=.8;
/** расход энергии в секунду: стоять, плыть, идти по отмели, идти по суше/снегу/льду, грести против течения. Полёт разовый: FLY.cost */
const EFFORT={rest:.45,swim:2.2,ford:2.6,walk:1.1,current:3};
/** расход сейчас: от «стою» до значения поверхности, смотря как сильно отклонён джойстик */
const effort=(v,cur)=>{const push=v>0?Math.min(1,-S.ty/110):S.moving?.25:0;return EFFORT.rest+(EFFORT[S.walk?'walk':S.ford?'ford':cur?'current':'swim']-EFFORT.rest)*push};
/** на отмели утка идёт по дну: медленнее, чем плывёт (1), но быстрее, чем по льду (0.5) */
const SHALLOW_SPEED=.72;
/**
 * Проход в сплошном льду: плавная волна. Средний наклон = 2*amp/half = 1.15, поэтому путь по воде
 * примерно в 1.5 раза длиннее прямого; плюс два нырка — по времени выходит как пешком по льду (вдвое медленнее).
 */
const CHANNEL={width:170,vary:38,amp:60,half:320}; // проход в ледяном поле: ширина width±vary, половина изгиба half
/** Перелёт по кнопке Fly: цена в энергии, время (с), скорость вперёд (px/с) */
const FLY={cost:25,overLog:5,time:.9,speed:420};
/** Урон по здоровью. toxic: в секунду. */
const DAMAGE={line:10,boat:14,peck:8,toxic:9,bread:12,fox:12};
/** Время нырка за донным кормом по видам (водоросли, улитка, семена, червяк; последнее: «может быть еда») и без корма, с */
const DIVE_TIME={food:[1,.5,.75,.6,.8],empty:.5};
/** Шанс найти еду в пучке травы */
const TUFT_CHANCE=.75;
const FOOD=['Algae','Snail','Seeds','Worm'],BOTTOM_EN=[16,17,16,18],BOTTOM_HP=8; // энергия и здоровье за нырок по видам корма
/** ответ foodBelow «может быть еда» (в мути); виды корма идут как номер + 1 */
const MAYBE=5;
const SNACK=['Peas','Corn','Oats','Bread','Carrot','Salad','Seeds']; // на берегу и льду; вреден только хлеб (номер 3)
/** польза берегового корма: [здоровье, энергия] */
const VALUE=[[9,9],[7,11],[4,16],null,[11,8],[13,5],[9,9]];
/** зоны реки: тепло, снег, что объявить и кого позвать пораньше */
/** ледоход: speed доля скорости утки, effort во сколько раз больше тратится энергии */
/** режим Relax Explore: враги не трогают; во сколько раз медленнее тратятся энергия, здоровье и сытость утят */
const RELAX={energy:.1,body:.25};
const spendE=()=>S.relax?RELAX.energy:1,spendB=()=>S.relax?RELAX.body:1;
/** зеркальная дорожка: с какой скорости начинается разгон, ускорение, предел и как быстро гаснет скольжение после неё */
const GLIDE={start:120,push:260,max:300,stop:2.6};
const ICEWAY={speed:.6,effort:1.4};
const ZONES={
 drift:  {warm:-3,snow:.8,msg:['Ice drift','Big floes ahead. Weave between them'],soon:[]},
 snow:   {warm:-4,snow:1, msg:['Snowfield','Food in ice holes. Slide on clear ice'],soon:[]},
 wild:   {warm:-2,snow:1, msg:['Wild river','Natural food under water. Fox and catfish'],soon:['fox','catfish']},
 swamp:  {warm:0, snow:.9,msg:['Swamp','Murky water. Stumps, catfish and gulls'],soon:['stump','tuft','catfish','gull']},
 village:{warm:2, snow:.8,msg:['Village','Piers and snacks. Gulls, cats, anglers'],soon:['pier','cat','rod','snack']},
 city:   {warm:6, snow:.3,msg:['City canal','Warm, but boats, lines and sewage'],soon:['rod','toxic','boat','snack','oil']}};
// погода по кругу: ясно, снег, мокрый снег, дождь, ясно, мороз, снег с морозом
const WX=[{n:'Clear sky',s:'Take your time',t:-4,snow:0,frost:0,dur:35},
 {n:'Snowfall',s:'Food on the banks is buried. Dive!',t:-7,snow:1,frost:0,dur:45},
 {n:'Sleet',s:'Wet snow and rain',t:-3,snow:.45,rain:.6,frost:0,dur:35},
 {n:'Rain',s:'A quiet winter rain',t:-2,snow:0,rain:1,frost:0,dur:40},
 {n:'Clear sky',s:'The snow is melting',t:-5,snow:0,frost:0,dur:45},
 {n:'Frost',s:'You freeze faster',t:-17,snow:0,frost:1,dur:45},
 {n:'Snow + Frost',s:'Dive for food and keep warm',t:-19,snow:1,frost:1,dur:40},
 {n:'Clear sky',s:'It is getting warmer',t:-4,snow:0,frost:0,dur:50}];

// зона течения: width — река уже этого считается узкой; log — сколько до и после бревна;
// speed — во сколько раз медленнее утка; cost — во сколько раз дороже; flow — скорость полосок
const CURRENT={width:335,log:130,speed:.55,flow:150};

// перья: после max нырков намокают, и здоровье уходит в cold раз быстрее; сохнут за dry секунд чистки на суше
// bonus: силы за дочиста почищенные перья; need: сколько капель должно было намокнуть, чтобы дали бонус
// силы за то, что довела утят или подругу до гнезда
const NESTBONUS=25;
// утиное озеро на старте: edge берег на озере, neck берег в сужении, from и end: где (место на реке) начинается и кончается сужение
const LAKE={edge:-34,neck:132,from:340,end:480};
const WET={max:10,dry:3,cold:1.2,bonus:20,need:5};
const soaked=()=>(S.wet||0)>=WET.max;
