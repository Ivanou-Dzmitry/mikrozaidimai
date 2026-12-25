// Префабы зверей (assets/*.prefab.json). game: в какой прямоугольник игры ложится префаб.
const ART={duck:loadPrefab({{prefab:duck}}),drake:loadPrefab({{prefab:drake}}),duckling:loadPrefab({{prefab:duckling}}),
  gull:loadPrefab({{prefab:gull}}),fox:loadPrefab({{prefab:fox}}),cat:loadPrefab({{prefab:cat}}),
  catfish:loadPrefab({{prefab:catfish}}),
  owl:loadPrefab({{prefab:owl}})};
const catfishSheet=document.createElement('canvas');
/** нарисовать зверя вокруг (0,0) текущей системы координат */
function creatureArt(name,st,phase=0){const pf=ART[name],r=pf.game;g.save();g.translate(r.x,r.y);g.scale(r.w/pf.w,r.h/pf.h);drawPrefab(g,pf,S.t+phase,st);g.restore()}
