
/* ---------- Dessins en plus : forêt, intérieurs, meubles, objets ---------- */
Object.assign(P, {
  fSombre:'#2a6a3a', fSombre2:'#1c4a2a', fSombre3:'#4a9a4a',
  papier:'#f0e0c0', papier2:'#d8c49c', papier3:'#c0a878', parquet:'#c89058', parquet2:'#a87040', parquet3:'#dca870',
  labMur:'#e8f0f8', labMur2:'#b8c8e0', labMur3:'#8098c0', carrelage:'#e0e4ec', carrelage2:'#c8ceda',
  metal:'#a0a8b8', metal2:'#6a7288', metal3:'#d0d8e8', ecran:'#40e0c0', ecran2:'#208870', rouge:'#d83838', vide:'#101420',
  livres:['#d84848','#4878d8','#48a860','#e0a030','#8858c8'],
});
function ellipse(g, cx, cy, rx, ry, coul){
  g.fillStyle = coul;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) g.fillRect(x, y, 1, 1);
  }
}
function tuileArbreSombre(){
  const s = canevas(T, T), g = s.getContext('2d');
  px(g, 6, 11, 4, 5, P.tronc2);
  px(g, 3, 1, 10, 4, P.fSombre); px(g, 2, 4, 12, 4, P.fSombre); px(g, 1, 7, 14, 4, P.fSombre);
  px(g, 1, 9, 14, 2, P.fSombre2); px(g, 6, 2, 3, 2, P.fSombre3); px(g, 4, 5, 2, 2, P.fSombre3); px(g, 10, 7, 2, 1, P.fSombre3);
  const c = canevas(T, T), cg = c.getContext('2d');
  px(cg, 0, 0, T, T, '#3c7a34'); cg.drawImage(avecContour(s), 0, 0);
  return c;
}
function tuileMur(haut, coul, coul2, coul3, motif){
  const c = canevas(T, T), g = c.getContext('2d');
  if (haut){ px(g, 0, 0, T, T, coul3); px(g, 0, 12, T, 4, coul2); px(g, 0, 15, T, 1, P.contour); return c; }
  px(g, 0, 0, T, T, coul); px(g, 0, 13, T, 3, coul2); px(g, 0, 15, T, 1, coul3);
  if (motif) for (let x = 2; x < T; x += 8) px(g, x, 2, 1, 9, coul2);
  return c;
}
function tuileParquet(v){
  const c = canevas(T, T), g = c.getContext('2d');
  px(g, 0, 0, T, T, P.parquet);
  for (let y = 0; y < T; y += 4){ px(g, 0, y + 3, T, 1, P.parquet2); px(g, ((y * 5 + v * 7) % 12) + 2, y, 1, 3, P.parquet2); px(g, 0, y, T, 1, P.parquet3); }
  return c;
}
function tuileCarrelage(){
  const c = canevas(T, T), g = c.getContext('2d');
  px(g, 0, 0, T, T, P.carrelage); px(g, 0, 0, 8, 8, P.carrelage2); px(g, 8, 8, 8, 8, P.carrelage2);
  px(g, 0, 0, T, 1, P.blanc); px(g, 0, 0, 1, T, P.blanc);
  return c;
}
function tuileTapis(fond){
  const c = canevas(T, T), g = c.getContext('2d');
  g.drawImage(fond, 0, 0); px(g, 2, 4, 12, 9, '#c84848'); px(g, 3, 5, 10, 7, '#e86060'); px(g, 3, 8, 10, 1, '#c84848');
  return c;
}
/* meubles et objets : de petits canevas posés sur la carte, triés de haut en bas */
function sprite(l, h, f){ const s = canevas(l, h), g = s.getContext('2d'); f(g); return avecContour(s); }
const DECORS = {};
function preparerDecors(){
  DECORS.etagere = sprite(32, 32, g=>{
    px(g, 1, 0, 30, 32, P.bois2); px(g, 3, 2, 26, 28, P.bois);
    [4, 14, 24].forEach((y, k)=>{ px(g, 3, y + 6, 26, 2, P.bois2);
      for (let x = 4, i = k; x < 27; x += 3, i++){ const h = 5 + ((i * 7) % 3); px(g, x, y + 6 - h, 2, h, P.livres[i % 5]); } });
  });
  DECORS.tele = [0, 1].map(f=> sprite(16, 18, g=>{
    px(g, 1, 10, 14, 8, P.bois); px(g, 1, 10, 14, 2, P.bois2); px(g, 2, 1, 12, 10, '#383848');
    px(g, 3, 2, 10, 7, f ? '#80c0f0' : '#60a0e0'); px(g, 4, 3, 3, 2, P.blanc);
  }));
  DECORS.table = sprite(32, 20, g=>{
    px(g, 1, 2, 30, 9, P.bois); px(g, 1, 2, 30, 2, P.chemin3); px(g, 1, 10, 30, 2, P.bois2);
    px(g, 3, 12, 3, 8, P.bois2); px(g, 26, 12, 3, 8, P.bois2); px(g, 12, 4, 8, 4, P.blanc); px(g, 14, 3, 4, 2, P.fleurR);
  });
  DECORS.tableLabo = sprite(48, 20, g=>{
    px(g, 1, 2, 46, 9, P.metal); px(g, 1, 2, 46, 2, P.metal3); px(g, 1, 10, 46, 2, P.metal2);
    px(g, 3, 12, 3, 8, P.metal2); px(g, 42, 12, 3, 8, P.metal2);
  });
  DECORS.plante = sprite(16, 22, g=>{
    px(g, 4, 15, 8, 7, '#c86a3a'); px(g, 4, 15, 8, 2, '#e88a5a');
    ellipse(g, 8, 9, 6, 6, P.feuille); ellipse(g, 5, 7, 3, 3, P.feuille3); ellipse(g, 11, 11, 3, 3, P.feuille2);
  });
  DECORS.lit = sprite(16, 32, g=>{
    px(g, 0, 0, 16, 32, P.bois2); px(g, 1, 2, 14, 28, P.blanc); px(g, 2, 3, 12, 6, '#e8e8f0');
    px(g, 1, 11, 14, 19, '#d84848'); px(g, 1, 11, 14, 2, '#f07070');
  });
  DECORS.machine = [0, 1].map(f=> sprite(32, 32, g=>{
    px(g, 1, 2, 30, 30, P.metal); px(g, 1, 2, 30, 3, P.metal3); px(g, 1, 28, 30, 4, P.metal2);
    px(g, 4, 7, 16, 11, '#203040'); px(g, 5, 8, 14, 9, f ? P.ecran : P.ecran2);
    for (let x = 6; x < 18; x += 3) px(g, x, 10 + ((x + f * 3) % 5), 2, 1, P.blanc);
    px(g, 23, 8, 4, 4, f ? '#f04848' : '#702020'); px(g, 23, 14, 4, 4, f ? '#702020' : '#40d040');
    px(g, 4, 21, 24, 3, P.metal2);
  }));
  DECORS.ordi = [0, 1].map(f=> sprite(16, 20, g=>{
    px(g, 0, 10, 16, 10, P.metal2); px(g, 0, 10, 16, 2, P.metal3);
    px(g, 3, 1, 10, 9, '#283040'); px(g, 4, 2, 8, 6, f ? P.ecran : '#30b098'); px(g, 7, 8, 2, 2, '#283040');
  }));
  DECORS.comptoir = sprite(48, 22, g=>{
    px(g, 0, 2, 48, 20, P.bois2); px(g, 0, 2, 48, 5, P.bois); px(g, 0, 2, 48, 1, P.chemin3); px(g, 2, 9, 44, 11, P.bois); px(g, 2, 18, 44, 2, P.bois2);
    px(g, 6, 11, 10, 6, P.bois2); px(g, 32, 11, 10, 6, P.bois2);
  });
  DECORS.comptoirSoin = sprite(48, 22, g=>{
    px(g, 0, 2, 48, 20, '#c84858'); px(g, 0, 2, 48, 5, '#f0f0f4'); px(g, 0, 2, 48, 1, P.blanc); px(g, 2, 9, 44, 11, '#e06070');
    px(g, 21, 11, 6, 6, P.blanc); px(g, 23, 9, 2, 10, P.blanc); px(g, 19, 13, 10, 2, P.blanc);
  });
  DECORS.rayon = sprite(32, 32, g=>{
    px(g, 1, 0, 30, 32, P.metal2); px(g, 3, 2, 26, 28, P.metal);
    [4, 14, 24].forEach((y, k)=>{ px(g, 3, y + 6, 26, 2, P.metal2);
      for (let x = 5, i = k; x < 26; x += 6, i++){ px(g, x, y + 1, 4, 5, ['#d83838','#40a0f0','#40c060','#f0c020'][i % 4]); px(g, x, y + 1, 4, 1, P.blanc); } });
  });
  DECORS.statueArene = sprite(16, 30, g=>{ px(g, 3, 22, 10, 8, P.roche2); px(g, 2, 20, 12, 3, P.roche); ellipse(g, 8, 12, 6, 8, '#f0c020'); px(g, 7, 2, 2, 4, '#f0c020'); px(g, 6, 10, 4, 3, '#c08a10'); });
  /* le décor dehors, en attendant la planche ChatGPT */
  DECORS.grandArbre = sprite(32, 40, g=>{ px(g, 13, 26, 6, 14, P.tronc2); px(g, 14, 26, 2, 14, P.tronc);
    ellipse(g, 16, 15, 15, 13, P.feuille2); ellipse(g, 15, 13, 13, 11, P.feuille); ellipse(g, 10, 9, 5, 4, P.feuille3); ellipse(g, 21, 16, 4, 3, P.feuille3); });
  DECORS.sapin = sprite(16, 30, g=>{ px(g, 7, 25, 3, 5, P.tronc2); for (let i = 0; i < 4; i++){ const y = 2 + i * 6, w = 4 + i * 3; px(g, 8 - w / 2, y, w, 7, i % 2 ? P.fSombre : P.fSombre2); } px(g, 7, 1, 2, 3, P.fSombre3); });
  DECORS.buisson = sprite(16, 14, g=>{ ellipse(g, 8, 8, 7.5, 6, P.feuille2); ellipse(g, 7, 7, 6, 5, P.feuille); px(g, 4, 5, 2, 2, P.fleurR); px(g, 10, 8, 2, 2, P.fleurJ); px(g, 7, 3, 2, 2, P.fleurR); });
  DECORS.rocher = sprite(16, 14, g=>{ ellipse(g, 8, 8, 7.5, 6, P.roche2); ellipse(g, 7, 7, 6, 5, P.roche); px(g, 4, 4, 3, 2, P.blanc); });
  DECORS.lampadaire = sprite(10, 30, g=>{ px(g, 4, 8, 2, 20, '#384050'); px(g, 2, 27, 6, 3, '#384050'); px(g, 1, 2, 8, 7, '#384050'); px(g, 2, 3, 6, 5, '#fff0a0'); });
  DECORS.fontaine = sprite(32, 30, g=>{ ellipse(g, 16, 20, 15, 9, P.roche2); ellipse(g, 16, 19, 13, 7, P.eau); ellipse(g, 16, 18, 9, 4, P.eau2 || '#80c8f8');
    px(g, 14, 6, 4, 13, P.roche); px(g, 12, 6, 8, 3, P.roche2); px(g, 15, 1, 2, 6, '#c8e8ff'); px(g, 11, 4, 2, 4, '#c8e8ff'); px(g, 19, 4, 2, 4, '#c8e8ff'); });
  DECORS.arbreBaies = sprite(16, 24, g=>{ px(g, 7, 16, 3, 8, P.tronc2); ellipse(g, 8, 9, 7.5, 8, P.feuille2); ellipse(g, 8, 8, 6.5, 7, P.feuille);
    [[4,6],[10,5],[7,10],[11,11],[3,11]].forEach(([x, y])=>{ px(g, x, y, 3, 3, '#d02848'); px(g, x, y, 1, 1, '#ff98a8'); }); });
  DECORS.grosRocher = sprite(32, 30, g=>{ ellipse(g, 16, 17, 15, 12, '#6a5a4a'); ellipse(g, 15, 15, 13, 10, '#8a7a68'); ellipse(g, 11, 10, 5, 3, '#a89880'); px(g, 18, 14, 1, 8, '#4a3a2a'); px(g, 10, 19, 6, 1, '#4a3a2a'); });
  DECORS.entreeGrotte = sprite(80, 64, g=>{
    ellipse(g, 40, 40, 39, 30, '#7a6a58'); ellipse(g, 40, 36, 36, 26, '#9a8a74'); ellipse(g, 30, 22, 12, 6, '#b8a890'); ellipse(g, 58, 30, 8, 5, '#b8a890');
    ellipse(g, 40, 56, 11, 12, '#1a1418'); px(g, 29, 56, 22, 8, '#1a1418'); ellipse(g, 40, 52, 8, 8, '#2a2228');
    px(g, 14, 44, 6, 2, '#5a4a3a'); px(g, 62, 40, 6, 2, '#5a4a3a'); ellipse(g, 12, 58, 6, 4, P.feuille2); ellipse(g, 70, 58, 6, 4, P.feuille2); });
  DECORS.capsule = sprite(10, 10, g=>{ ellipse(g, 5, 5, 4.5, 4.5, P.rouge); px(g, 0, 5, 10, 5, P.blanc); ellipse(g, 5, 7, 4, 3, P.blanc); px(g, 1, 5, 8, 1, '#383848'); px(g, 4, 4, 2, 2, P.blanc); });
  DECORS.objetSol = [0, 1].map(f=> { const c = canevas(16, 16), g = c.getContext('2d'); g.drawImage(DECORS.capsule, 3, 4);
    if (f){ px(g, 12, 2, 1, 3, P.blanc); px(g, 11, 3, 3, 1, P.blanc); } return c; });
  DECORS.statue = sprite(32, 36, g=>{
    ellipse(g, 16, 22, 13, 12, '#7a8a70'); ellipse(g, 16, 25, 12, 9, '#5a6a54'); ellipse(g, 12, 16, 5, 4, '#9aa890');
    px(g, 8, 18, 5, 4, '#2a3028'); px(g, 19, 18, 5, 4, '#2a3028'); px(g, 20, 19, 2, 2, '#e0f080');
    px(g, 15, 3, 2, 8, '#5a6a54'); ellipse(g, 16, 3, 3, 3, '#7a8a70');
    ellipse(g, 9, 11, 4, 2, P.feuille); ellipse(g, 24, 28, 5, 3, P.feuille); ellipse(g, 6, 30, 4, 2, P.feuille2); px(g, 22, 9, 3, 2, P.feuille3);
  });
}
/* les maisons : largeur 4 ou 6 cases, la porte au milieu d'UNE case (on s'aligne facilement) */
function dessinerBatiment(cases, toit, colPorte, labo){
  const L = cases * T, H = 4 * T, s = canevas(L, H), g = s.getContext('2d');
  px(g, 2, 2, L - 4, 26, toit[0]); px(g, 0, 22, L, 8, toit[1]);
  for (let y = 6; y < 22; y += 5) px(g, 4, y, L - 8, 1, toit[1]);
  px(g, 6, 3, L - 12, 2, toit[2]);
  if (!labo){ px(g, L - 20, 0, 8, 10, P.mur2); px(g, L - 20, 0, 8, 2, P.roche2); }
  else { px(g, L / 2 - 10, 8, 20, 10, P.blanc); px(g, L / 2 - 8, 10, 16, 6, P.ecran2); px(g, L / 2 - 3, 11, 6, 4, P.ecran); }
  px(g, 3, 30, L - 6, 34, labo ? P.labMur : P.mur); px(g, 3, 58, L - 6, 6, labo ? P.labMur2 : P.mur2);
  const xp = colPorte * T;
  for (let k = 0; k < cases; k++){ if (k === colPorte) continue; const x = k * T + 4; if (x + 9 > L - 3) continue;
    px(g, x, 36, 9, 10, P.vitre); px(g, x, 36, 9, 1, P.blanc); px(g, x + 4, 36, 1, 10, P.mur2); px(g, x, 40, 9, 1, P.mur2); }
  px(g, xp + 3, 42, 10, 22, labo ? P.metal2 : P.porte); px(g, xp + 4, 43, 8, 2, labo ? P.metal3 : P.bois); px(g, xp + 10, 53, 1, 2, P.fleurJ);
  return avecContour(s);
}

/* ---------- Les robots (32 × 32), de face et de dos, fabriqués à partir d'une petite fiche ---------- */
function dessinerRobot(e, dos){
  const d = e.dessin, s = canevas(32, 32), g = s.getContext('2d');
  const [c1, c2, c3] = d.coul;
  if (d.ailes){ ellipse(g, 7, 11, 6, 4, '#e8f4ff'); ellipse(g, 25, 11, 6, 4, '#e8f4ff'); ellipse(g, 7, 11, 4, 2, '#c8e0f8'); ellipse(g, 25, 11, 4, 2, '#c8e0f8'); }
  if (d.pattes === 'insecte') [6, 12, 20, 26].forEach(x=>{ px(g, x, 24, 2, 6, c2); px(g, x - 1, 29, 3, 1, c2); });
  else if (d.pattes === 'roue'){ ellipse(g, 16, 27, 7, 4, '#383848'); ellipse(g, 16, 27, 3, 2, P.metal); }
  else if (d.pattes){ px(g, 10, 24, 4, 6, c2); px(g, 18, 24, 4, 6, c2); px(g, 9, 29, 6, 2, '#383848'); px(g, 17, 29, 6, 2, '#383848'); }
  if (d.antenne){ px(g, 15, 2, 2, 7, P.metal2); ellipse(g, 16, 3, 2.5, 2.5, d.antenne); }
  if (d.corps === 'boite'){
    px(g, 6, 8, 20, 18, c1); px(g, 7, 7, 18, 1, c1); px(g, 6, 20, 20, 6, c2); px(g, 8, 9, 6, 2, c3);
  } else if (d.corps === 'goutte'){
    ellipse(g, 16, 19, 10, 8, c1); ellipse(g, 16, 13, 6, 6, c1); ellipse(g, 16, 23, 9, 4, c2); ellipse(g, 12, 13, 2.5, 2.5, c3);
  } else {
    ellipse(g, 16, 17, d.rx || 11, d.ry || 10, c1); ellipse(g, 16, 22, (d.rx || 11) - 2, 4, c2); ellipse(g, 11, 12, 3, 2, c3);
  }
  if (d.flamme){ px(g, 13, 1, 6, 6, '#ffd040'); px(g, 11, 3, 3, 5, '#ff8020'); px(g, 18, 2, 3, 6, '#ff8020'); px(g, 14, 0, 3, 3, '#fff0a0'); px(g, 15, 4, 2, 4, '#fff0a0'); }
  if (d.nageoire){ px(g, 14, 2, 4, 6, c2); px(g, 15, 1, 2, 2, c2); ellipse(g, 4, 20, 3, 5, c2); ellipse(g, 28, 20, 3, 5, c2); }
  if (d.cornes){ px(g, 7, 4, 3, 5, c2); px(g, 22, 4, 3, 5, c2); px(g, 7, 3, 2, 1, c3); px(g, 23, 3, 2, 1, c3); }
  if (d.grandesFeuilles){ ellipse(g, 4, 16, 4, 7, P.feuille); ellipse(g, 28, 16, 4, 7, P.feuille); ellipse(g, 4, 14, 2, 4, P.feuille3); ellipse(g, 28, 14, 2, 4, P.feuille3); }
  if (d.feuille){ ellipse(g, 12, 5, 5, 2.5, P.feuille3); ellipse(g, 20, 6, 4, 2, P.feuille); px(g, 15, 6, 2, 4, P.feuille2); }
  if (d.eclair){ px(g, 15, 16, 3, 3, P.fleurJ); px(g, 13, 19, 3, 3, P.fleurJ); px(g, 16, 13, 3, 3, P.fleurJ); }
  if (d.fissures){ px(g, 9, 11, 1, 5, c2); px(g, 10, 15, 3, 1, c2); px(g, 22, 18, 1, 4, c2); px(g, 19, 21, 3, 1, c2); px(g, 24, 10, 2, 2, c3); }
  if (dos){
    px(g, 11, 13, 10, 7, c2); px(g, 12, 14, 1, 1, c3); px(g, 19, 14, 1, 1, c3); px(g, 12, 18, 1, 1, c3); px(g, 19, 18, 1, 1, c3);
  } else if (d.visiere){
    px(g, 9, 13, 14, 4, '#202830'); px(g, 11, 14, 10, 2, d.oeil);
  } else {
    [11, 21].forEach(x=>{ ellipse(g, x, 14, 3, 3.2, P.blanc); px(g, x - 1, 13, 2, 3, d.oeil); px(g, x - 1, 13, 1, 1, P.blanc); });
    if (d.bec){ px(g, 14, 17, 4, 2, '#f0a020'); px(g, 15, 19, 2, 1, '#c07010'); } else px(g, 14, 19, 4, 1, c2);
  }
  return avecContour(s);
}
const imagesRobots = {};
/* Les robots dessinés par ChatGPT : posés dans Mascotto (🧰 À finir → 🎮 Explorateur), le jeu les découpe
   en carrés de 96 px. Le mini-jeu, ouvert depuis Mascotto, les demande à la page qui l'a ouvert. Un robot
   qui a son image la montre (de dos : retournée) ; les autres gardent leur dessin en code. */
const robotsHD = {};
/* même chose pour le décor (bâtiments, arbres, meubles…) : DECOR_HD[clé] = image détaillée */
const DECOR_HD = {};
/* les personnages dessinés : PERSO_HD['joueur:bas'] (bas = de face, haut = de dos, gauche, droite) */
const PERSO_HD = {};
const COUL_VERS_PERSO = { prof:'prof' };
/* place maximale d'une image dessinée, en cases [largeur, hauteur] : l'image y entre en gardant ses proportions,
   posée en bas et centrée sur sa place. Un lampadaire fin reste à hauteur d'homme, un buisson large n'est pas écrasé. */
const CADRE_HD = {
  grandArbre:[2.4, 3], sapin:[1.4, 2.4], buisson:[1.5, 1.2], rocher:[1.3, 1.1], lampadaire:[0.9, 2.2], fontaine:[2.4, 2],
  etagere:[2, 2.6], lit:[1, 2.2], table:[2, 1.6], machine:[2, 2.6], comptoir:[3, 1.6], plante:[1, 1.6],
};
const TAILLES_ACCESSOIRES = { arbreBaies:[1, 1], grandArbre:[2, 2], sapin:[1, 1], buisson:[1, 1], rocher:[1, 1], lampadaire:[1, 1], fontaine:[2, 2] };
function poserImageDecor(cle, src){
  const im = new Image();
  im.onload = ()=>{ const c = canevas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); c.hd = true; DECOR_HD[cle] = c; };
  im.src = src;
}
function poserImageRobot(id, src){
  const im = new Image();
  im.onload = ()=>{ const c = canevas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); c.hd = true; robotsHD[id] = c;
    const d = canevas(im.width, im.height), g = d.getContext('2d'); g.translate(im.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0); d.hd = true; robotsHD[id + ':dos'] = d;
    delete urlsRobots[id]; };
  im.src = src;
}
/* un robot de Mascotto (image de face, image de dos) : on coupe le vide autour, puis on le pose dans un carré, les pieds en bas */
function chargerImage(src){ return new Promise(res=>{ if (!src) return res(null); const im = new Image(); im.onload = ()=> res(im); im.onerror = ()=> res(null); im.src = src; }); }
function auCarre(im){
  const l = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k0 = Math.min(1, 400 / Math.max(l, h));
  const s = canevas(Math.max(1, Math.round(l * k0)), Math.max(1, Math.round(h * k0))), g = s.getContext('2d');
  g.drawImage(im, 0, 0, s.width, s.height);
  let x0 = s.width, y0 = s.height, x1 = -1, y1 = -1;
  try { const d = g.getImageData(0, 0, s.width, s.height).data;
    for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) if (d[(y * s.width + x) * 4 + 3] > 16){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  } catch(e){}
  if (x1 < 0){ x0 = 0; y0 = 0; x1 = s.width - 1; y1 = s.height - 1; }
  const w = x1 - x0 + 1, hh = y1 - y0 + 1, C = 160, k = (C - 6) / Math.max(w, hh);
  const c = canevas(C, C), gc = c.getContext('2d'); gc.imageSmoothingEnabled = true; gc.imageSmoothingQuality = 'high';
  gc.drawImage(s, x0, y0, w, hh, Math.round((C - w * k) / 2), Math.round(C - 3 - hh * k), Math.round(w * k), Math.round(hh * k));
  c.hd = true; return c;
}
function miroir(c){ const d = canevas(c.width, c.height), g = d.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); d.hd = true; return d; }
function oublierRobot(id){ delete urlsRobots[id]; delete urlsRobots[id + '*']; Object.keys(imagesRobots).forEach(k=>{ if (k === id + ':brillant:hd' || k === id + ':dos:brillant:hd' || k.startsWith(id + ':brillant') || k.startsWith(id + ':dos:brillant')) delete imagesRobots[k]; }); }
async function poserModeleRobot(id, face, dos){
  const [f, d] = await Promise.all([chargerImage(face), chargerImage(dos)]);
  if (!f) return;
  const cf = auCarre(f); robotsHD[id] = cf; robotsHD[id + ':dos'] = d ? auCarre(d) : miroir(cf); oublierRobot(id);
}
async function chargerRobotsHD(){
  /* les images viennent des fichiers du mini-jeu (l_peches.js) ; Mascotto ne complète que ce qui manque
     (une planche de décor ou de personnages posée depuis le dernier export) */
  try {
    const P = window.parent;
    if (!P || P === window) return;
    /* les fichiers du mini-jeu (export rangé par Claude, profils corrigés) passent d'abord ;
       Mascotto ne complète que ce qu'ils n'ont pas encore */
    if (typeof P.explorateurImagesDecor === 'function'){ const dec = await P.explorateurImagesDecor(); Object.entries(dec || {}).forEach(([k, src])=>{ if (!FICHIERS_DECOR[k]) poserImageDecor(k, src); }); }
    if (typeof P.explorateurImagesPersos === 'function'){ const ps = await P.explorateurImagesPersos(); Object.entries(ps || {}).forEach(([k, src])=>{ if (FICHIERS_PERSOS[k]) return; const im = new Image(); im.onload = ()=>{ const c = canevas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); PERSO_HD[k] = c; }; im.src = src; }); }
  } catch(e){}
}
function imageRobot(id, dos, brillant){
  const k = id + (dos ? ':dos' : '');
  const base = robotsHD[k] || imagesRobots[k] || (imagesRobots[k] = dessinerRobot(ESPECES[id], dos));
  if (!brillant) return base;
  const kb = k + ':brillant' + (robotsHD[k] ? ':hd' : '');
  return imagesRobots[kb] || (imagesRobots[kb] = teinteBrillante(base));
}
/* un robot BRILLANT (1 chance sur 64) : mêmes formes, couleurs tournées sur la roue des couleurs */
function teinteBrillante(src){
  const c = canevas(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4){
    if (!d[i + 3]) continue;
    const r = d[i] / 255, v = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, v, b), mn = Math.min(r, v, b), l = (mx + mn) / 2;
    if (mx - mn < 0.08) continue;                 // gris, noir, blanc : inchangés
    let h; const s = l > 0.5 ? (mx - mn) / (2 - mx - mn) : (mx - mn) / (mx + mn);
    if (mx === r) h = (v - b) / (mx - mn) + (v < b ? 6 : 0); else if (mx === v) h = (b - r) / (mx - mn) + 2; else h = (r - v) / (mx - mn) + 4;
    h = (h / 6 + 0.42) % 1;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const t = (x)=>{ x = (x + 1) % 1; return x < 1/6 ? p + (q - p) * 6 * x : x < 1/2 ? q : x < 2/3 ? p + (q - p) * (2/3 - x) * 6 : p; };
    d[i] = t(h + 1/3) * 255; d[i + 1] = t(h) * 255; d[i + 2] = t(h - 1/3) * 255;
  }
  g.putImageData(im, 0, 0); c.hd = src.hd; return c;
}
const urlsRobots = {};
function urlRobot(id, brillant){ const k = id + (brillant ? '*' : ''); if (urlsRobots[k]) return urlsRobots[k]; const im = imageRobot(id, false, brillant); return (urlsRobots[k] = im.toDataURL ? im.toDataURL() : im.src); }
