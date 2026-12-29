// Префабы: что, как часто и где появляется. Новый объект = класс + строка здесь.
/**
 * type    класс объекта
 * first   путь до первого появления, px
 * gap     путь между появлениями [от, до], px
 * zones   где вообще появляется (нет поля — везде): wild, village, city
 * seg     только на этих участках из assets/levels.json (forks, icefields)
 * swamp / village / city / country  множитель паузы в деревне, городе и на природе (меньше 1 = чаще)
 * retry   если место занято, повторить через 350 px
 * coldShrinks     в мороз появляется чаще
 * Порядок строк важен: в нём объекты создаются за один кадр.
 */
const PREFABS={
  rapids: {type:Rapids, zones:['wild'], first:2600, gap:[3000,4400], retry:true},
  fork:   {type:Fork, seg:['forks'], first:1500, gap:[1100,1600], retry:true},
  inflow: {type:Inflow, zones:['wild'], first:2100, gap:[2600,4000], retry:true},
  rock:   {type:Rock, zones:['wild','village'], first:450, gap:[520,900]},
  whirl:  {type:Whirl, zones:['wild'], first:1200, gap:[1600,2600], retry:true},
  boat:   {type:Boat, zones:['city'],   first:600, gap:[900,1600],  retry:true},
  floe:   {type:Floe, stream:true}, // появляются сами, см. floeStream
  food:   {type:Food,   first:120, gap:[440,680],   village:1.3, city:1.5},
  tuft:   {type:Tuft, zones:['wild','swamp','village'],   first:520, gap:[420,720],   city:1.6, swamp:.6},
  stump:  {type:Stump, zones:['swamp'],  first:300, gap:[230,420]},
  shallow:{type:Shallow, zones:['wild','swamp'],first:1250,gap:[1400,2200], city:3, retry:true},
  sheet:  {type:Sheet, seg:['icefields'],  first:900, gap:[700,1100], retry:true},
  isle:   {type:Isle,   first:1600,gap:[1300,1900], retry:true},
  bridge: {type:Bridge, zones:['village','city'], first:2200,gap:[1300,1800], city:1.8, retry:true},
  kid:    {type:Kid,    first:350, gap:[700,1100]},
  pier:   {type:Pier, zones:['village'],   first:500, gap:[900,1500],  retry:true},
  cat:    {type:Cat, zones:['village','city'],    first:700, gap:[1300,2100], retry:true},
  log:    {type:Log, zones:['wild','swamp'],    first:1900,gap:[1500,2300], retry:true},
  rod:    {type:Rod, zones:['village','city'],    first:800, gap:[1500,2500], city:.9, retry:true},
  catfish:{type:Catfish, zones:['wild','swamp'],first:1300,gap:[1800,2800], swamp:.45, retry:true},
  pair:   {type:Pair, zones:['wild'],   first:700, gap:[1300,2200], retry:true},
  pike:   {type:Pike, zones:['wild','swamp','village'],first:2000,gap:[2400,3600], retry:true},
  gull:   {type:Gull,   first:1000,gap:[1700,2700], swamp:.6, retry:true},
  fox:    {type:Fox, zones:['wild'],    first:1700,gap:[2200,3400], retry:true},
  wreck:  {type:Wreck, zones:['city'],  first:1900, gap:[2600,3600],  retry:true},
  oil:    {type:Oil,   zones:['city'],  first:2300,gap:[1100,1700],  retry:true},
  toxic:  {type:Toxic, zones:['city'],  first:1500,gap:[2600,3800],  retry:true},
  nest:   {type:Nest, zones:['wild','swamp','village'],   first:1100,gap:[2200,3200], retry:true},
  snack:  {type:Snack, zones:['village','city'],  first:420, gap:[760,1300],   city:.7},
};
