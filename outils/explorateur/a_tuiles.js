/* ---------- Palette ---------- */
const P = {
  /* une planète-colonie : sol turquoise, hautes herbes violettes à pointes lumineuses, chemins en dalles de métal,
     arbres aux feuilles mauves, bâtiments blancs à toits de panneaux bleus (ambiance futuriste, robots et cristaux) */
  herbe:'#4aa894', herbe2:'#368a7c', herbe3:'#7cdcc4', hauteHerbe:'#7448c0', hauteHerbe2:'#45287e', hauteHerbe3:'#c09cff',
  chemin:'#c4c9d6', chemin2:'#959cb2', chemin3:'#eef1f8', eau:'#2f8cd8', eau2:'#2160b0', eau3:'#9ef4ff',
  tronc:'#4e4470', tronc2:'#342c52', feuille:'#9050d8', feuille2:'#6334a8', feuille3:'#cfa2ff', contour:'#161a2c',
  toit:'#3a86d8', toit2:'#285aa0', toit3:'#86d0ff', mur:'#eceff6', mur2:'#b6bed2', vitre:'#5cecff', porte:'#4a5068',
  bois:'#b4bccc', bois2:'#767e94', fleurR:'#ff5ab4', fleurJ:'#5af2ff', blanc:'#ffffff', roche:'#a8a8b0', roche2:'#78788a',
};

/* ---------- Petit outil : dessiner dans un canevas 16×16 ---------- */
function canevas(l, h){ const c = document.createElement('canvas'); c.width = l; c.height = h; return c; }
function px(g, x, y, l, h, coul){ g.fillStyle = coul; g.fillRect(x, y, l, h); }
function hasard(seed){ let s = seed >>> 0; return ()=>{ s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
/* contour sombre automatique autour des pixels opaques (le trait des jeux de cette époque) */
function avecContour(src){
  const l = src.width, h = src.height, c = canevas(l, h), g = c.getContext('2d');
  const d = src.getContext('2d').getImageData(0, 0, l, h).data;
  const op = (x, y)=> x >= 0 && y >= 0 && x < l && y < h && d[(y * l + x) * 4 + 3] > 0;
  g.fillStyle = P.contour;
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++)
    if (!op(x, y) && (op(x-1,y) || op(x+1,y) || op(x,y-1) || op(x,y+1))) g.fillRect(x, y, 1, 1);
  g.drawImage(src, 0, 0);
  return c;
}

/* ---------- Les tuiles du sol ---------- */
const TUILES = {};
function tuileHerbe(seed, fleurs, phase){
  const c = canevas(T, T), g = c.getContext('2d'), r = hasard(seed);
  px(g, 0, 0, T, T, P.herbe);
  for (let i = 0; i < 6; i++){ const x = Math.floor(r() * 14), y = Math.floor(r() * 14);
    px(g, x, y + 1, 1, 2, P.herbe2); px(g, x + 1, y, 1, 2, P.herbe2); px(g, x + 1, y, 1, 1, P.herbe3); }
  if (fleurs){
    [[3,4,P.fleurR],[10,10,P.fleurJ]].forEach(([x,y,coul], k)=>{
      const dy = ((phase + k) % 2) ? 0 : -1;
      px(g, x - 1, y + dy, 3, 1, coul); px(g, x, y - 1 + dy, 1, 3, coul); px(g, x, y + dy, 1, 1, P.blanc); px(g, x, y + 2, 1, 2, P.herbe2);
    });
  }
  return c;
}
function tuileHauteHerbe(phase){
  const c = canevas(T, T), g = c.getContext('2d');
  px(g, 0, 0, T, T, P.hauteHerbe2);
  for (let k = 0; k < 4; k++){
    const bx = (k % 2) * 8 + (phase && k % 2 ? 1 : 0), by = Math.floor(k / 2) * 8;
    px(g, bx + 1, by + 3, 6, 5, P.hauteHerbe);
    px(g, bx + 1, by + 1, 1, 3, P.hauteHerbe3); px(g, bx + 3, by, 1, 4, P.hauteHerbe3); px(g, bx + 5, by + 1, 1, 3, P.hauteHerbe3);
    px(g, bx + 2, by + 2, 1, 3, P.hauteHerbe); px(g, bx + 4, by + 1, 1, 4, P.hauteHerbe);
  }
  return c;
}
function tuileChemin(seed){
  const c = canevas(T, T), g = c.getContext('2d'), r = hasard(seed);
  px(g, 0, 0, T, T, P.chemin);
  for (let i = 0; i < 4; i++){ const x = Math.floor(r() * 15), y = Math.floor(r() * 15); px(g, x, y, 2, 1, P.chemin2); px(g, x, y - 1, 1, 1, P.chemin3); }
  return c;
}
function tuileEau(phase){
  const c = canevas(T, T), g = c.getContext('2d');
  px(g, 0, 0, T, T, P.eau);
  for (let y = 0; y < T; y += 4){
    const dec = (phase * 2 + y) % 16;
    px(g, dec, y + 1, 5, 1, P.eau3); px(g, (dec + 9) % 16, y + 3, 3, 1, P.eau2);
  }
  return c;
}
function tuileArbre(){
  const s = canevas(T, T), g = s.getContext('2d');
  px(g, 6, 11, 4, 5, P.tronc); px(g, 6, 11, 1, 5, P.tronc2);
  px(g, 2, 2, 12, 9, P.feuille); px(g, 1, 4, 14, 6, P.feuille); px(g, 4, 1, 8, 1, P.feuille);
  px(g, 2, 8, 12, 3, P.feuille2); px(g, 4, 3, 4, 2, P.feuille3); px(g, 9, 5, 2, 2, P.feuille3); px(g, 3, 6, 2, 1, P.feuille3);
  const c = canevas(T, T), cg = c.getContext('2d');
  cg.drawImage(tuileHerbe(7, false, 0), 0, 0);
  cg.drawImage(avecContour(s), 0, 0);
  return c;
}
function tuileBarriere(){
  const c = canevas(T, T), g = c.getContext('2d');
  g.drawImage(tuileHerbe(11, false, 0), 0, 0);
  const s = canevas(T, T), sg = s.getContext('2d');
  px(sg, 1, 4, 3, 10, P.bois); px(sg, 12, 4, 3, 10, P.bois); px(sg, 0, 6, 16, 2, P.bois); px(sg, 0, 10, 16, 2, P.bois);
  px(sg, 1, 4, 3, 1, P.chemin3); px(sg, 12, 4, 3, 1, P.chemin3); px(sg, 0, 7, 16, 1, P.bois2); px(sg, 0, 11, 16, 1, P.bois2);
  g.drawImage(avecContour(s), 0, 0);
  return c;
}
function tuileRoche(){
  const c = canevas(T, T), g = c.getContext('2d');
  g.drawImage(tuileHerbe(13, false, 0), 0, 0);
  const s = canevas(T, T), sg = s.getContext('2d');
  px(sg, 3, 6, 10, 8, P.roche); px(sg, 4, 5, 8, 1, P.roche); px(sg, 3, 11, 10, 3, P.roche2); px(sg, 5, 7, 3, 2, P.blanc);
  g.drawImage(avecContour(s), 0, 0);
  return c;
}
function tuilePanneau(){
  const c = canevas(T, T), g = c.getContext('2d');
  g.drawImage(tuileHerbe(17, false, 0), 0, 0);
  const s = canevas(T, T), sg = s.getContext('2d');
  px(sg, 7, 9, 2, 6, P.bois2); px(sg, 2, 3, 12, 7, P.bois); px(sg, 3, 4, 10, 1, P.chemin3);
  px(sg, 4, 6, 8, 1, P.bois2); px(sg, 4, 8, 6, 1, P.bois2);
  g.drawImage(avecContour(s), 0, 0);
  return c;
}
