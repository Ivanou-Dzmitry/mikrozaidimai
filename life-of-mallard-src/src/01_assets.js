// Картинки. Метка img:... при сборке заменяется содержимым файла из assets/ (см. tools/build.py).
const img=src=>{const i=new Image();i.src='data:image/webp;base64,'+src;return i};
const som=img('{{img:som}}'); // сом
const snowMound=img('{{img:mound}}'),snowMoundGrass=img('{{img:mound_grass}}'); // снежные кочки (картинки игрока), вторая - с колоском
const iceHole=img('{{img:icehole}}'); // круглая лунка в снежном кольце (картинка игрока)
const floePic=img('{{img:floe}}'),floePic2=img('{{img:floe2}}'),isleIcePic=img('{{img:isle_ice}}'); // круглая и гранёная льдины, ледяной островок (картинки игрока, кадр 256x256)
const isleEarthPic=img('{{img:isle_earth}}'),isleConcretePic=img('{{img:isle_concrete}}'); // земляной островок с травой и городская тумба
const iceSlide=img('{{img:iceslide}}'); // ледяная дорожка со снежными краями и следами лапок (картинка игрока)
const frostPic=img('{{img:frost}}'); // изморозь в углу (картинка игрока), корень веток внизу слева
const eggs=img('{{img:eggs}}'); // гнездо с яйцами
const drake=img('{{img:drake}}'); // селезень
const pic=img('{{img:duck_brown}}'); // бурая утка
const kp=img('{{img:duckling}}'); // утёнок
const butt=img('{{img:duck_dive}}'),buttDrake=img('{{img:drake_dive}}'); // хвост при нырке: утка и селезень
const footUp=img('{{img:feet_overwater}}'); // лапа над водой
const footw=img('{{img:feet_underwater}}'); // лапа под водой
const nest=img('{{img:nest}}'); // пустое гнездо (для бурой утки)
const sitting=img('{{img:duck_brown_nested}}'); // утка, сидящая в гнезде
const bread=img('{{img:bread}}');
const carrotPic=img('{{img:carrot}}'); // морковь с кружочками (картинка игрока)
const lettucePic=img('{{img:lettuce}}'); // лист салата (картинка игрока)
const bio=img('{{img:biohazard}}'); // знак опасности
const pipePic=img('{{img:pipe}}'); // труба стока (картинка игрока)
const boatPic=img('{{img:boat}}');
const carPic=img('{{img:car}}'),wreckPic=img('{{img:wreck}}'); // машина на мосту и ржавая машина в канале
const logoPic=img('{{img:logo}}');
const algaePic=img('{{img:algae}}');
const snailPic=img('{{img:snail}}');
const wormPic=img('{{img:worm}}');
const rockPic=img('{{img:rock}}'),rockPic2=img('{{img:rock02}}'),rockSnowPic=img('{{img:rock_snow}}'),rockWaterPic=img('{{img:rock_water}}'); // камни игрока: кадр 128x96, низ камня - низ кадра
const seedPic=img('{{img:seed}}');
const nestIcon=img('{{img:nest_icon}}');
const peaGrain=img('{{img:pea_grain}}');
const oatGrain=img('{{img:oat_grain}}');
// сухая трава на берегах: цвета чуть приглушены, это не еда
const grassPic=img('{{img:grass_bank}}'),grassPics=[grassPic,grassPic]; // сухая трава на берегу (картинка игрока), в два размера
const snowPics=[img('{{img:grass_snow}}'),img('{{img:cattail_snow}}')]; // трава и рогоз под снегом
const tuftPic=img('{{img:tuft_water}}'),tuftSmall=img('{{img:tuft_water_small}}'); // пучок в воде: здесь ищут корм; маленький - уже обысканный
const cattail=img('{{img:cattail}}'); // рогоз
const pierPic=img('{{img:pier}}'); // деревенские мостки, вид сверху
const stumpPic=img('{{img:stump}}'),stumpSnowPic=img('{{img:stump_snow}}'); // гнилые пни в болоте (картинки игрока), второй под снегом
const flyPic=img('{{img:flyicon}}');   // значок «взлететь» (картинка игрока)
const frozenDrake=img('{{img:drake_frozen}}'),frozenDuck=img('{{img:duck_brown_frozen}}'); // замёрзшие селезень и утка на экране конца (картинки игрока)
const logPic=img('{{img:log}}');     // бревно (картинка игрока)
const printPic=img('{{img:print}}'); // след утиной лапки
const housePic=img('{{img:house}}'); // деревенский дом, вид сверху
/** куст сухой травы: (x,y) — низ середины, w — ширина */
/** насколько качается трава на берегу: смещение верхушки в долях высоты и быстрота */
const SWAY={amp:.022,speed:1.1};
/** куст с серединой x на земле y: низ стоит, верхушки чуть качаются, у каждого куста по-своему (по ширине, она не меняется при прокрутке) */
function grassAt(p,x,y,w){if(!p.width)return;const h=w*p.height/p.width,k=Math.sin(S.t*SWAY.speed*(.8+w%1*.5)+w*7.3)*SWAY.amp;
 g.save();g.translate(x,y);g.transform(1,0,k,1,0,0);g.drawImage(p,-w/2,-h*.82,w,h);g.restore()}
const cornGrain=img('{{img:corn_grain}}');
