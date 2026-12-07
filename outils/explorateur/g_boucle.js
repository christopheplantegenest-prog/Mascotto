
/* ---------- Dessin du monde ---------- */
const cv = document.getElementById('c'), ctx = cv.getContext('2d', { alpha:false });
cv.width = LARG; cv.height = HAUT; ctx.imageSmoothingEnabled = false;
function imageSol(ch, x, y, temps){
  switch (ch){
    case '"': return TUILES.haute0;
    case ',': return TUILES['fleurs' + (Math.floor(temps / 500) % 2)];
    case '=': return TUILES['chemin' + ((x * 7 + y * 13) % 3)];
    case '~': return TUILES['eau' + (Math.floor(temps / 180 + x + y) % 8)];
    case 'T': return TUILES.arbre;
    case 'F': return TUILES.arbreSombre;
    case '#': return TUILES.barriere;
    case 'o': return zone.id === 'grotte' ? TUILES.rocheGrotte : zone.fond === 'neige' ? TUILES.rocheNeige : TUILES.roche;
    case 'P': return TUILES.panneau;
    case 'W': return TUILES.murHaut; case 'w': return TUILES.mur;
    case 'V': return TUILES.laboHaut; case 'v': return TUILES.laboMur;
    case '_': return TUILES['parquet' + ((x + y) % 2)];
    case 'R': return TUILES.murGrotte;
    case 'g': return TUILES['solGrotte' + ((x * 5 + y * 3) % 3)];
    case '-': return TUILES.carrelage;
    case ':': return TUILES.solTour; case ';': return TUILES['solOr' + ((x + y) % 2)];
    case 'K': return TUILES.tourHaut; case 'k': return TUILES.tourMur;
    case 'Y': return TUILES.orHaut; case 'y': return TUILES.orMur;
    case '%': return TUILES['lave' + (Math.floor(temps / 300 + x * 0.7 + y) % 3)]; case '|': return TUILES.pilier; case 'Q': return TUILES.vitrine; case 'n': return TUILES['neige' + ((x * 7 + y * 3) % 3)]; case '¨': return TUILES.herbeNeige; case '*': return TUILES.glace;
    case 'x': return zone.id === 'labo' ? TUILES.tapisLabo : zone.id === 'grotte' ? TUILES.solGrotte0 : TUILES.tapis;
    case ' ': return null;
    default: return TUILES['herbe' + ((x * 3 + y * 5) % 4)];
  }
}
function imageDecor(d, temps){ const i = d.img; return Array.isArray(i) ? i[Math.floor(temps / 450) % i.length] : i; }
const cam = { x:0, y:0 };
let ECHELLE = 1;
function dessinerMonde(temps){
  const pj = positionPixel(joueur);
  // dans une salle à miroir, la caméra se place entre toi et ton reflet : on voit les deux
  const pr = zone.jumeauPerso ? positionPixel(zone.jumeauPerso) : null, foc = pr ? { x:(pj.x + pr.x) / 2, y:(pj.y + pr.y) / 2 } : pj;
  const camX = Math.round(foc.x + T / 2 - LARG / 2), camY = Math.round(foc.y + T / 2 - HAUT / 2);
  cam.x = camX; cam.y = camY;
  const x0 = Math.floor(camX / T), y0 = Math.floor(camY / T);
  ctx.fillStyle = P.vide; ctx.fillRect(0, 0, LARG, HAUT);
  for (let y = y0; y <= y0 + Math.ceil(HAUT / T) + 1; y++) for (let x = x0; x <= x0 + Math.ceil(LARG / T) + 1; x++){
    let img = imageSol(tuile(x, y), x, y, temps);
    if (!img) continue;
    const agite = herbeAgitee.get(x + ',' + y);
    if (tuile(x, y) === '"' && agite && temps - agite < 300) img = TUILES.haute1;
    ctx.drawImage(img, x * T - camX, y * T - camY);
  }
  // la case visée (petit repère qui pulse)
  if (viser && (chemin.length || auBout)){ const k = (Math.sin(temps / 120) + 1) / 2, m = 2 + Math.round(k * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; ctx.strokeRect(viser.x * T - camX + m + 0.5, viser.y * T - camY + m + 0.5, T - 2 * m - 1, T - 2 * m - 1); }
  dessinerSolPlus(temps, camX, camY); dessinerTrace(temps, camX, camY);
  // objets, meubles, bâtiments et personnages, triés de haut en bas
  const objets = [];
  zone.decors.forEach(d=>{ if (d.visible && !d.visible()) return;
    const hd = d.hd && DECOR_HD[d.hd];
    if (hd){
      /* image dessinée : elle prend la largeur de sa place, posée en bas, avec tous ses détails */
      const cadre = CADRE_HD[d.hd] || [d.l, d.h + 1.2];          // bâtiments : toute leur largeur
      const k = Math.min(cadre[0] * T / hd.width, cadre[1] * T / hd.height), w = hd.width * k, h = hd.height * k;
      const x = d.x * T + (d.l * T - w) / 2;
      objets.push({ y:(d.y + d.h) * T, f:()=>{ ctx.imageSmoothingEnabled = true; ctx.drawImage(hd, x - camX, (d.y + d.h) * T - h - camY, w, h); ctx.imageSmoothingEnabled = false; } });
      return;
    }
    const img = imageDecor(d, temps);
    objets.push({ y:(d.y + d.h) * T, f:()=> ctx.drawImage(img, d.x * T + Math.round((d.l * T - img.width) / 2) - camX, (d.y + d.h) * T - img.height - camY) }); });
  (zone.starters || []).forEach(s=>{ if (D.drapeaux.starter === s.esp) return;
    objets.push({ y:(s.y + 1) * T + 1, f:()=> ctx.drawImage(DECORS.capsule, s.x * T + 3 - camX, s.y * T + 1 - camY) }); });
  (zone.objets || []).forEach(o=>{ if (D.pris[o.id]) return;
    objets.push({ y:(o.y + 1) * T, f:()=> ctx.drawImage(DECORS.objetSol[Math.floor(temps / 400) % 2], o.x * T - camX, o.y * T - camY) }); });
  personnages.forEach(p=>{
    const pos = positionPixel(p), sx = Math.round(pos.x) - camX, sy = Math.round(pos.y) - camY;
    const enMarche = p.t < 1, pose = enMarche && p.t < 0.5 ? (p.pied ? 1 : 2) : 0;
    const hd = PERSO_HD[p.coul + ':' + p.dir];
    objets.push({ y:pos.y + T, f:()=>{
      if (p.fantome) ctx.globalAlpha = 0.55 + 0.15 * Math.sin(temps / 200);
      ctx.drawImage(p.sprites.ombre, sx, sy + 12);
      if (hd){
        /* personnage dessiné : 1,6 case de haut, les pieds sur la case ; il rebondit un peu en marchant */
        const h = T * 1.6, w = hd.width * h / hd.height, bond = enMarche ? Math.abs(Math.sin(p.t * Math.PI)) * 1.5 : 0;
        ctx.imageSmoothingEnabled = true; ctx.drawImage(hd, sx + (T - w) / 2, sy + T + 1 - h - bond, w, h); ctx.imageSmoothingEnabled = false;
      } else ctx.drawImage(p.sprites[p.dir][pose], sx, sy - 6);
      const ty = Math.round(pos.y / T), tx = Math.round(pos.x / T);
      if (tuile(tx, ty) === '"' && (!enMarche || p.t > 0.5)) ctx.drawImage(TUILES.hauteDessus, tx * T - camX, ty * T - camY);
      ctx.globalAlpha = 1;
    }});
  });
  dessinerSuiveur(objets, camX, camY, temps);
  objets.sort((a, b)=> a.y - b.y).forEach(o=> o.f());
  // petits nuages de poussière quand on court
  for (let i = poussieres.length - 1; i >= 0; i--){ const q = poussieres[i], k = (temps - q.t) / 320; if (k >= 1){ poussieres.splice(i, 1); continue; }
    ctx.fillStyle = 'rgba(240,230,210,' + (0.7 * (1 - k)) + ')'; const r = 1.5 + k * 3; ctx.beginPath(); ctx.arc(q.x - camX, q.y - camY - k * 3, r, 0, 7); ctx.fill(); }
  // « ! » au-dessus du dresseur qui t'a vu
  if (exclamation && temps < exclamation.jusqua){ const pp = positionPixel(exclamation.p), bx = pp.x - camX + 3, by = pp.y - camY - 18 - Math.max(0, 4 - (temps - (exclamation.jusqua - 700)) / 30);
    ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, 10, 12); ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, 9, 11);
    ctx.fillStyle = '#d83030'; ctx.fillRect(bx + 4, by + 2, 2, 5); ctx.fillRect(bx + 4, by + 8, 2, 2); }
  // grotte : seule la lumière autour de toi
  if (zone.obscur){ const pj2 = positionPixel(joueur), cx = pj2.x + 8 - camX, cy = pj2.y + 8 - camY;
    const [l1, l2] = typeof lumiereGrotte === 'function' ? lumiereGrotte() : [1.6, 4.2], g = ctx.createRadialGradient(cx, cy, T * l1, cx, cy, T * l2); g.addColorStop(0, 'rgba(8,6,14,0)'); g.addColorStop(1, 'rgba(8,6,14,0.93)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, LARG, HAUT); }
  /* la nuit (20 h – 6 h, heure du téléphone) : le dehors s'assombrit, les lampadaires éclairent */
  if (zone.exterieur && estNuit()){
    ctx.fillStyle = 'rgba(14,10,60,0.45)'; ctx.fillRect(0, 0, LARG, HAUT);
    ctx.globalCompositeOperation = 'lighter';
    zone.decors.forEach(d=>{ if (d.d !== 'lampadaire') return;
      const x = d.x * T + T / 2 - camX, y = d.y * T - T * 0.9 - camY, g = ctx.createRadialGradient(x, y, 1, x, y, T * 2.2);
      g.addColorStop(0, 'rgba(90,230,255,0.55)'); g.addColorStop(1, 'rgba(90,230,255,0)');
      ctx.fillStyle = g; ctx.fillRect(x - T * 2.2, y - T * 2.2, T * 4.4, T * 4.4);
      const s2 = ctx.createRadialGradient(x, d.y * T + T - camY, 1, x, d.y * T + T - camY, T * 1.6);
      s2.addColorStop(0, 'rgba(200,120,255,0.3)'); s2.addColorStop(1, 'rgba(200,120,255,0)');
      ctx.fillStyle = s2; ctx.fillRect(x - T * 1.6, d.y * T + T - camY - T * 1.6, T * 3.2, T * 3.2); });
    ctx.globalCompositeOperation = 'source-over';
  }
  if (zone.sombre){ ctx.fillStyle = 'rgba(20,40,60,0.18)'; ctx.fillRect(0, 0, LARG, HAUT);
    // les lucioles
    for (let i = 0; i < 14; i++){ const r = hasard(i * 97 + 5), bx = r() * zone.L * T, by = r() * zone.H * T, ph = r() * 6;
      const x = Math.round(bx + Math.sin(temps / 900 + ph) * 10) - camX, y = Math.round(by + Math.cos(temps / 1100 + ph) * 8) - camY;
      if (Math.sin(temps / 400 + ph * 3) > 0.2){ ctx.fillStyle = i % 2 ? '#7af4ff' : '#ff8ae0'; ctx.fillRect(x, y, 2, 2); ctx.fillStyle = i % 2 ? 'rgba(120,240,255,0.3)' : 'rgba(255,140,224,0.3)'; ctx.fillRect(x - 1, y - 1, 4, 4); } }
  }
  dessinerAmbiance(temps, camX, camY);
}

/* ---------- Mise à l'échelle : pixels entiers, nets ---------- */
function ajuster(){
  const dpr = window.devicePixelRatio || 1;
  const devL = Math.round(Math.min(innerWidth, 720) * dpr), devH = Math.round(innerHeight * dpr);
  const k = Math.max(1, Math.floor(devL / (VUE_L * T)));
  LARG = Math.floor(devL / k); HAUT = Math.floor(devH / k);
  /* HAUTE RÉSOLUTION : le canevas a la taille réelle de l'écran ; on dessine toujours en points du jeu
     (×ECHELLE). Le sol et les personnages restent en gros pixels nets, les images dessinées gardent leur détail. */
  ECHELLE = k;
  cv.width = LARG * k; cv.height = HAUT * k; ctx.imageSmoothingEnabled = false;
  cv.style.width = (LARG * k / dpr) + 'px'; cv.style.height = (HAUT * k / dpr) + 'px';
}
addEventListener('resize', ajuster);

/* ---------- Images par seconde (toucher le coin haut-gauche de l'écran) ---------- */
const fpsEl = document.getElementById('fps'); let fpsVisible = false, images = 0, fpsDepuis = performance.now(), pireImage = 0;
addEventListener('keydown', (e)=>{ if (e.key === 'f'){ fpsVisible = !fpsVisible; fpsEl.style.display = fpsVisible ? 'block' : 'none'; } });

/* ---------- Boucle ---------- */
let avant = performance.now();
let transition = null;
const boutonMenuEl = document.getElementById('boutonMenu');
function boucle(maintenant){
  const dt = Math.min(50, maintenant - avant); avant = maintenant;
  pireImage = Math.max(pireImage, dt);
  lireManette();
  if (pile.length) majMenu();
  else if (dialogue) majDialogue(dt);
  else if (mode === 'monde' && !occupe) majJoueur(dt, maintenant);
  else if (mode === 'monde' && joueur.t < 1){ joueur.t = Math.min(1, joueur.t + dt / joueur.duree); if (joueur.t >= 1) arriver(joueur); }
  if (mode === 'monde') majSuiveur(dt);
  // un appui qui n'a servi à rien ne doit pas ressortir plus tard
  if (pile.length || dialogue || occupe){ entree.impulsion = null; entree.menuAppui = false; }
  entree.dirAppui = null; entree.aAppui = false; entree.bAppui = false;
  boutonMenuEl.classList.toggle('cache', mode !== 'monde' || !!dialogue || pile.length > 0);
  ctx.setTransform(ECHELLE, 0, 0, ECHELLE, 0, 0); ctx.imageSmoothingEnabled = false;
  if (mode === 'monde'){ majPnj(dt, maintenant); dessinerMonde(maintenant); }
  else if (mode === 'cine') dessinerCine(maintenant);
  else if (mode === 'espace'){ /* le vol se dessine sur son propre écran, par-dessus */ }
  else { majBarres(dt); dessinerCombat(maintenant); }
  if (transition){ const k = Math.max(0, Math.min(1, (maintenant - transition.debut) / transition.duree)), n = 10, h = HAUT / n;
    for (let i = 0; i < n; i++){ const w = LARG * Math.min(1, k * 1.6 - (i % 2) * 0.25); if (w <= 0) continue;   // des bandes de couleur, pas du noir
      const x = i % 2 ? LARG - w : 0; ctx.fillStyle = i % 2 ? '#3a2a8a' : '#1e4a9a'; ctx.fillRect(x, i * h, w, h + 1);
      ctx.fillStyle = 'rgba(140,230,255,0.9)'; ctx.fillRect(i % 2 ? x : x + w - 2, i * h, 2, h + 1); }
    if (k >= 1 && transition.fin){ const f = transition.fin; transition.fin = null; f(); } }
  dessinerVoile(maintenant);
  images++;
  if (maintenant - fpsDepuis >= 1000){
    if (fpsVisible) fpsEl.textContent = images + ' img/s · pire ' + Math.round(pireImage) + ' ms';
    images = 0; fpsDepuis = maintenant; pireImage = 0;
  }
  requestAnimationFrame(boucle);
}

/* ---------- Démarrage ---------- */
function preparerTuilesEnPlus(){
  TUILES.arbreSombre = tuileArbreSombre();
  TUILES.murHaut = tuileMur(true, P.papier, P.papier2, P.bois2); TUILES.mur = tuileMur(false, P.papier, P.papier2, P.papier3, true);
  TUILES.laboHaut = tuileMur(true, P.labMur, P.labMur2, P.labMur3); TUILES.laboMur = tuileMur(false, P.labMur, P.labMur2, P.labMur3, false);
  TUILES.parquet0 = tuileParquet(0); TUILES.parquet1 = tuileParquet(1); TUILES.carrelage = tuileCarrelage();
  TUILES.tapis = tuileTapis(TUILES.parquet0);
  TUILES.rocheGrotte = (()=>{ const c = canevas(T, T), g = c.getContext('2d'); px(g, 0, 0, T, T, '#6a5e58'); ellipse(g, 8, 9, 7, 6, '#3a3036'); ellipse(g, 8, 8, 6, 5, '#8a7e76'); ellipse(g, 6, 6, 2, 1.5, '#aaa096'); return c; })();
  TUILES.murGrotte = (()=>{ const c = canevas(T, T), g = c.getContext('2d'); px(g, 0, 0, T, T, '#3a3038'); px(g, 0, 12, T, 4, '#2a2228'); px(g, 2, 2, 5, 3, '#4a4048'); px(g, 9, 6, 5, 3, '#4a4048'); px(g, 3, 9, 3, 2, '#4a4048'); return c; })();
  [0, 1, 2].forEach(v=>{ const c = canevas(T, T), g = c.getContext('2d'); px(g, 0, 0, T, T, '#6a5e58'); const r = hasard(v * 31 + 7);
    for (let i = 0; i < 6; i++) px(g, Math.floor(r() * 15), Math.floor(r() * 15), 2, 1, i % 2 ? '#5a4e48' : '#7a6e66'); TUILES['solGrotte' + v] = c; }); TUILES.tapisLabo = tuileTapis(TUILES.carrelage);
}
function demarrerPartie(){
  Object.values(ZONES).forEach(z=>{ if (z.pret) z.pnjVivants.forEach(p=>{ p.cx = p.vx = p.ox; p.cy = p.vy = p.oy; p.t = 1; p.dir = p.def.dir || 'bas'; }); });
  D.equipe.forEach(r=>{ completerRobot(r); r.pvAff = r.pv; }); (D.reserve = D.reserve || []).forEach(completerRobot);
  D.vus = D.vus || {}; D.capt = D.capt || {}; D.equipe.forEach((r, i)=>{ if (estOeuf(r)) return; noterVu(r.esp, true); if (r.lien === undefined) r.lien = i === 0 ? 120 : 70; }); D.pension = D.pension || [];
  joueur = joueur || nouveauPerso(0, 0, 'joueur', 'bas');
  entrerZone(D.zone, D.x, D.y, D.dir);
  musique(zone.musique);
  if (D.nouvelle){
    D.nouvelle = false; sauver();
    scene(()=> parle(['Bienvenue dans Explorateur !', 'Touche l\'écran pour aller quelque part, ou touche quelqu\'un pour lui parler.', 'MENU, en haut : ton équipe et ton sac. Va parler à ta mère !']));
  }
}
/* une erreur de dessin ne doit jamais figer le jeu : on la note et l'image suivante repart */
const boucleBrute = boucle;
let erreursDessin = 0;
boucle = function(t){ try { boucleBrute(t); } catch(e){ if (erreursDessin++ < 5) console.error('dessin :', e); try { ctx.restore(); } catch(_){} ctx.globalAlpha = 1; requestAnimationFrame(boucle); } };
preparerTuiles();
preparerTuilesEnPlus();
preparerDecors();
chargerImagesFichiers().then(()=>{
  D = charger(); deduireLieuxVus();
  migrerPeches();
  ajuster();
  demarrerPartie();
  requestAnimationFrame(boucle);
  partieLancee = true;
  chargerRobotsHD();
});
