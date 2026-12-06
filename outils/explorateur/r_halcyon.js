/* =====================================================================================
   CHAPITRE 3, LA SUITE : la Tour Halcyon en vrai donjon (4 étages, badges, téléporteurs,
   barrières rouges et bleues, ascenseur), l'arène de l'Avarice (péages et coffres-pièges),
   la traversée en navette, Aurum en or, et deux quêtes : le cristal de Nils, le robot de Léna.
   ===================================================================================== */

/* ---------- Les objets de quête ---------- */
Object.assign(OBJETS, {
  carteAcces:    { nom:'Carte d\'accès', aide:'Le badge d\'Ilka. Ouvre la barrière du hall de la Tour Halcyon.', cle:true },
  carteDirection:{ nom:'Carte Direction', aide:'Ouvre l\'ascenseur de la Direction, au sommet de la Tour.', cle:true },
  cristalAmbre:  { nom:'Cristal ambré', aide:'Un cristal de Paresse, étiqueté « Port-Galet — Tempo ».', cle:true },
  jeton:         { nom:'Jeton d\'or', aide:'Ouvre un péage de l\'arène d\'Aurum.', cle:true },
});
COUL.chercheur = { peau:'#f0d0b0', peau2:'#d0a888', cheveux:'#c8c8d0', casquette:'#c8c8d0', visiere:'#e03040', blanc:'#e03040', haut:'#f0f0f4', haut2:'#c02838', pantalon:'#3a3a44', chaussure:'#18181e' };

/* ---------- Les tuiles en plus : la tour (métal sombre et rouge), l'arène (or) ---------- */
(function(){
  const sol = (a, b, c)=>{ const t = canevas(T, T), g = t.getContext('2d'); px(g, 0, 0, T, T, a); px(g, 0, 0, T, 1, b); px(g, 0, 0, 1, T, b); px(g, 7, 7, 2, 2, c); return t; };
  TUILES.solTour = sol('#2a2830', '#3a3844', '#c02838');
  TUILES.solOr0 = sol('#e8c868', '#f8e8a8', '#c89828'); TUILES.solOr1 = sol('#dcb850', '#f8e8a8', '#c89828');
  TUILES.tourHaut = tuileMur(true, '#3a2a34', '#2a1a24', '#1a1018'); TUILES.tourMur = tuileMur(false, '#4a3440', '#802838', '#1a1018', true);
  TUILES.orHaut = tuileMur(true, '#b08820', '#806010', '#504008'); TUILES.orMur = tuileMur(false, '#f0e0b0', '#d0a020', '#806010', true);
})();

/* ---------- Les décors dessinés en code ---------- */
function laserImg(coul, f){ const c = canevas(T, T), g = c.getContext('2d');
  px(g, 0, 3, 2, 12, '#4a4a58'); px(g, 14, 3, 2, 12, '#4a4a58'); px(g, 0, 3, 2, 2, coul); px(g, 14, 3, 2, 2, coul);
  [5, 9, 13].forEach((y, i)=>{ g.globalAlpha = 0.35; px(g, 2, y - 1, 12, 3, coul); g.globalAlpha = (i + f) % 2 ? 1 : 0.7; px(g, 2, y, 12, 1, '#ffffff'); g.globalAlpha = 1; });
  return c; }
DECORS.laserRouge = [laserImg('#ff3050', 0), laserImg('#ff3050', 1)];
DECORS.laserBleu = [laserImg('#3890ff', 0), laserImg('#3890ff', 1)];
DECORS.laserCarte = [laserImg('#f0c020', 0), laserImg('#f0c020', 1)];
DECORS.cuve = sprite(16, 30, g=>{ px(g, 1, 0, 14, 4, '#5a5a68'); px(g, 1, 26, 14, 4, '#5a5a68'); px(g, 2, 4, 12, 22, '#ff6078');
  px(g, 3, 5, 10, 20, '#e83050'); px(g, 5, 9, 6, 5, '#401018'); px(g, 4, 14, 8, 7, '#401018'); px(g, 6, 11, 1, 1, '#ff9030'); px(g, 9, 11, 1, 1, '#ff9030');
  px(g, 3, 5, 2, 20, 'rgba(255,255,255,0.35)'); px(g, 7, 7, 1, 1, '#ffb0c0'); px(g, 10, 18, 1, 1, '#ffb0c0'); });
DECORS.barreOr = sprite(16, 18, g=>{ px(g, 0, 2, 16, 2, '#c89828'); px(g, 0, 14, 16, 2, '#c89828'); [1, 5, 9, 13].forEach(x=>{ px(g, x, 0, 2, 18, '#f0c840'); px(g, x, 0, 1, 18, '#fff0a0'); }); });
DECORS.porteOr = [0, 1].map(f=> sprite(16, 20, g=>{ px(g, 0, 0, 16, 20, '#c89828'); px(g, 1, 1, 14, 18, '#f0c840'); px(g, 3, 3, 10, 14, '#e0b030');
  px(g, 6, 7, 4, 6, '#402800'); px(g, 7, 8, 2, 4, f ? '#ffe860' : '#c8a000'); px(g, 1, 1, 14, 1, '#fff0a0'); }));
const interImg = (coul)=> sprite(10, 20, g=>{ px(g, 2, 6, 6, 14, '#4a4a58'); px(g, 1, 0, 8, 8, '#2a2a34'); px(g, 2, 1, 6, 6, coul); px(g, 3, 2, 2, 2, '#ffffff'); });
DECORS.interRouge = interImg('#ff3050'); DECORS.interBleu = interImg('#3890ff');
DECORS.coffreFerme = sprite(16, 14, g=>{ px(g, 0, 4, 16, 10, '#a87018'); px(g, 0, 0, 16, 5, '#c88a20'); px(g, 0, 4, 16, 1, '#604008'); px(g, 6, 3, 4, 5, '#f0d040'); px(g, 7, 5, 2, 2, '#604008'); });
DECORS.coffreOuvert = sprite(16, 14, g=>{ px(g, 0, 5, 16, 9, '#a87018'); px(g, 1, 6, 14, 3, '#301800'); px(g, 0, 0, 16, 3, '#c88a20'); px(g, 0, 3, 16, 2, '#604008'); });
DECORS.ascenseur = sprite(32, 32, g=>{ px(g, 0, 0, 32, 32, '#5a5a68'); px(g, 3, 4, 26, 28, '#8a8a98'); px(g, 4, 5, 11, 27, '#b8bcc8'); px(g, 17, 5, 11, 27, '#b8bcc8');
  px(g, 15, 5, 2, 27, '#3a3a44'); px(g, 12, 0, 8, 3, '#1a1a20'); px(g, 14, 1, 4, 1, '#ff4060'); px(g, 5, 6, 1, 25, '#e0e4f0'); px(g, 18, 6, 1, 25, '#e0e4f0'); });
DECORS.bureau = sprite(48, 18, g=>{ px(g, 0, 2, 48, 6, '#2a2a34'); px(g, 0, 0, 48, 3, '#c02838'); px(g, 2, 8, 4, 10, '#1a1a20'); px(g, 42, 8, 4, 10, '#1a1a20'); px(g, 18, 3, 12, 4, '#ff6078'); });
DECORS.holo = [0, 1].map(f=> sprite(16, 26, g=>{ g.globalAlpha = f ? 0.75 : 0.55; px(g, 4, 2, 8, 7, '#ff6078'); px(g, 3, 9, 10, 12, '#ff3050'); px(g, 5, 4, 1, 2, '#ffffff'); px(g, 10, 4, 1, 2, '#ffffff');
  g.globalAlpha = 1; px(g, 1, 22, 14, 4, '#3a3a44'); px(g, 3, 21, 10, 1, '#ff6078'); }));

/* ---------- Les mécanismes ---------- */
/* téléporteurs : zone.pads = [[x, y, x2, y2], …] (marcher dessus envoie sur l'autre, dans les deux sens) */
function padEn(x, y){ for (const [a, b, c, d] of (zone.pads || [])){ if (a === x && b === y) return [c, d]; if (c === x && d === y) return [a, b]; } return null; }
function surPasZone(){
  const v = padEn(joueur.cx, joueur.cy);
  if (!v) return false;
  scene(async ()=>{ sfx('porte'); const f = document.getElementById('flash');
    f.style.background = '#80f0ff'; f.style.opacity = '0.8'; await attendre(160);
    joueur.cx = joueur.vx = v[0]; joueur.cy = joueur.vy = v[1]; joueur.t = 1; placerSuiveur();
    f.style.opacity = '0'; await attendre(160); f.style.background = ''; });
  return true;
}
/* barrières rouges et bleues : D.drapeaux['etat:' + zone] vaut 'rouge' ou 'bleu' = la couleur allumée */
const etatLaser = (id, defaut)=> D.drapeaux['etat:' + id] || defaut;
function laser(x, y, coul, idZone, defaut){ return { d: coul === 'rouge' ? 'laserRouge' : 'laserBleu', x, y, l:1, h:1, visible: ()=> etatLaser(idZone, defaut) === coul,
  lire: ['Une barrière ' + coul + '. Elle s\'éteint quand l\'autre couleur s\'allume.'] }; }
function interrupteur(x, y, idZone, defaut){ return { d:'interRouge', x, y, l:1, h:1, imgEtat: ()=> etatLaser(idZone, defaut) === 'rouge' ? DECORS.interRouge : DECORS.interBleu,
  action: async ()=>{ D.drapeaux['etat:' + idZone] = etatLaser(idZone, defaut) === 'rouge' ? 'bleu' : 'rouge'; sfx('choix'); sauver();
    await parle(['Clac ! Les barrières ' + D.drapeaux['etat:' + idZone] + 's s\'allument.']); } }; }
function coffre(id, x, y, contenu){ return { d:'coffreFerme', x, y, l:1, h:1, imgEtat: ()=> D.drapeaux['coffre:' + id] ? DECORS.coffreOuvert : DECORS.coffreFerme,
  action: async ()=>{
    if (D.drapeaux['coffre:' + id]){ await parle('Le coffre est vide.'); return; }
    if (contenu[0] === 'piege'){ await parle(['Le coffre s\'ouvre… et se déplie !', 'C\'était un robot !']);
      const ok = await combattre([nouveauRobot(contenu[1], contenu[2])], null, { intro:'Un ' + ESPECES[contenu[1]].nom + ' gardait le coffre !' });
      if (ok){ D.drapeaux['coffre:' + id] = true; sauver(); } return; }
    D.drapeaux['coffre:' + id] = true; donner(contenu[0], contenu[1]); sauver(); sfx('ramasse');
    await parle('Tu trouves ' + nomObjet(contenu[0], contenu[1]) + ' !'); } }; }
function peage(id, x, y, prix, regle){ return { d:'porteOr', x, y, l:1, h:1, visible: ()=> !D.drapeaux['peage:' + id],
  action: async ()=>{
    if (regle){ const ok = regle(); if (ok !== true){ await parle(ok); return; } D.drapeaux['peage:' + id] = true; sfx('porte'); sauver(); await parle('Le péage s\'ouvre.'); return; }
    if (D.sac.jeton){ if (await question('Péage : ' + prix + ' crédits. Utiliser un Jeton d\'or ?') === 0){ D.sac.jeton--; D.drapeaux['peage:' + id] = true; sfx('porte'); sauver(); await parle('Le jeton tombe dans la fente. Le péage s\'ouvre.'); } return; }
    if ((D.argent || 0) < prix){ await parle(['Péage : ' + prix + ' crédits.', 'Tu n\'as que ' + (D.argent || 0) + ' crédits. Les coffres de l\'arène en cachent peut-être.']); return; }
    if (await question('Péage : ' + prix + ' crédits. Payer ?') === 0){ D.argent -= prix; D.drapeaux['peage:' + id] = true; sfx('porte'); sauver(); await parle('Le péage s\'ouvre. À Aurum, tout a un prix.'); } } }; }
/* l'ascenseur de la tour : on choisit l'étage parmi ceux qu'on connaît */
function ascenseur(x, y, ici){ return { d:'ascenseur', x, y, l:2, h:2, action: async ()=>{
  const etages = [['tour', 'Hall', 11, 2], ['tour3', 'Sécurité', 12, 2], ['tour4', 'Direction', 5, 2]]
    .filter(([z])=> z !== ici && (z === 'tour' || D.sac.carteDirection));
  if (!D.sac.carteDirection && ici === 'tour'){ await parle(['Ascenseur de la Direction.', 'Un lecteur rouge clignote : « Carte Direction requise ».']); return; }
  const k = await demander(etages.map(e=> e[1]).concat(['Rester ici']), { haut:true, titre:'Ascenseur' });
  if (k < 0 || k >= etages.length) return;
  const [z, , ax, ay] = etages[k];
  await changerZone({ vers:z, ax, ay, dir:'bas' }); } }; }

/* les images qui changent selon l'état (interrupteur, coffre), posées une fois la zone prête */
function decorsVivants(z){ z.decors.forEach(d=>{ if (d.imgEtat) Object.defineProperty(d, 'img', { get: d.imgEtat }); }); }

/* le sol en plus : téléporteurs et escaliers */
function dessinerSolPlus(temps, camX, camY){
  for (const [a, b, c, d] of (zone.pads || [])) [[a, b], [c, d]].forEach(([x, y])=>{
    const cx = x * T + T / 2 - camX, cy = y * T + T / 2 - camY, k = (Math.sin(temps / 220 + x + y) + 1) / 2;
    ctx.fillStyle = '#2a3a4a'; ctx.beginPath(); ctx.ellipse(cx, cy + 1, 7, 5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(120,240,255,' + (0.5 + 0.5 * k) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, cy + 1, 5, 3.5, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(160,250,255,' + (0.25 + 0.3 * k) + ')'; ctx.fillRect(cx - 1, cy - 6 - k * 3, 2, 5); });
  for (const s of (zone.escaliers || [])){
    const x = s.x * T - camX, y = s.y * T - camY;
    ctx.fillStyle = '#100c14'; ctx.fillRect(x + 2, y, T - 4, T);
    for (let i = 0; i < 4; i++){ ctx.fillStyle = ['#5a5060', '#4a4250', '#3a3440', '#2a2430'][i]; ctx.fillRect(x + 3, y + T - 3 - i * 3, T - 6, 2); }
    ctx.fillStyle = s.monte ? '#80f0ff' : '#f0c040'; const a = s.monte ? -1 : 1;
    ctx.beginPath(); ctx.moveTo(x + T / 2, y + 4 + (a < 0 ? 0 : 4)); ctx.lineTo(x + T / 2 - 3, y + 4 + (a < 0 ? 3 : 1)); ctx.lineTo(x + T / 2 + 3, y + 4 + (a < 0 ? 3 : 1)); ctx.fill();
  }
}

/* =========================== LA TOUR HALCYON =========================== */
const MURS = (L, n)=> ['K'.repeat(L), 'k'.repeat(L)];
const SOL = (L)=> ':'.repeat(L);
const cuveLue = (t)=> ({ d:'cuve', l:1, h:1, lire:t });
function cuve(x, y, t){ return Object.assign(cuveLue(t || ['Une cuve d\'extraction. Un robot y flotte, immobile.']), { x, y }); }

/* --- Hall --- */
ZONES.tour = {
  nom:'Tour Halcyon — Hall', bord:' ', musique:'grotte', apres: decorsVivants,
  plan:[ ...MURS(15), ...Array(9).fill(SOL(15)), ':::::::x:::::::' ],
  sorties:[ { x:7, y:12, vers:'aurum', ax:19, ay:5, dir:'bas' }, { x:2, y:1, vers:'tour2', ax:7, ay:12, dir:'haut' } ],
  escaliers:[ { x:2, y:1, monte:true } ],
  meubles:[ { d:'laserCarte', x:2, y:2, l:1, h:1, visible: ()=> !D.sac.carteAcces, lire:['Barrière de sécurité.', 'Un lecteur de badge clignote : « Personnel uniquement ».'] },
            ascenseur(11, 0, 'tour'),
            { d:'comptoir', x:6, y:4, l:3, h:1, lire:['Un comptoir d\'accueil en verre fumé. Le logo du Consortium tourne en hologramme : un H couronné.'] },
            cuve(0, 3, ['Une cuve d\'exposition. Une plaque : « Le cristal, l\'énergie de demain. »', 'Le robot à l\'intérieur ne bouge pas.']),
            cuve(14, 3, ['Une cuve d\'exposition. Une plaque : « Chaque robot donne le meilleur de lui-même. »']),
            cuve(0, 7), cuve(14, 7),
            { d:'plante', x:0, y:10, l:1, h:1 }, { d:'plante', x:14, y:10, l:1, h:1 } ],
  pnj:[
    { id:'accueil', x:7, y:3, coul:'courtier', dir:'bas', parler: ()=> D.sac.carteAcces
        ? ['Accueil : Votre badge est… valide ? Bien. Bonne journée au Consortium Halcyon.', 'Les labos sont au premier étage. La Direction, par l\'ascenseur, sur carte uniquement.']
        : ['Accueil : Bienvenue au Consortium Halcyon.', 'Les étages sont réservés au personnel. Sans badge, je ne peux rien pour vous.'] },
    { id:'mara', x:3, y:7, coul:'extractrice', dir:'droite', vue:4, dresseur:{ nom:'Extractrice Mara', drapeau:'mara',
        avant:['Pas de badge sur la veste ? Alors tu ne vas pas plus loin.'], perdu:['Les gardes du hall dormaient, ou quoi ?'], gain:{ argent:1500 },
        apres:['Chaque étage traite cent robots par jour. On appelle ça « la moisson ».'], robots:[['rafleur', 26], ['sangsue', 26]] } },
    { id:'sven', x:11, y:6, coul:'extracteur', dir:'gauche', vue:4, dresseur:{ nom:'Extracteur Sven', drapeau:'sven',
        avant:['Encore un héros. On en vide un par semaine.'], perdu:['… Tu frappes plus fort que les autres.'], gain:{ argent:1500 },
        apres:['Les cristaux d\'Avarice paient le mieux. Plus un robot désire, plus son cristal brille.'], robots:[['coffre_fort', 27], ['assecheur', 26], ['contagieux', 27]] } },
  ],
};

/* --- 1er étage : les laboratoires, un labyrinthe de téléporteurs --- */
ZONES.tour2 = {
  nom:'Tour Halcyon — Laboratoires', bord:' ', musique:'grotte', apres: decorsVivants,
  plan:[ ...MURS(15), SOL(15), SOL(15), SOL(15), ...MURS(15), SOL(15), SOL(15), ...MURS(15), SOL(15), SOL(15), ':::::::x:::::::' ],
  sorties:[ { x:7, y:14, vers:'tour', ax:2, ay:2, dir:'bas' }, { x:13, y:1, vers:'tour3', ax:7, ay:11, dir:'haut' } ],
  escaliers:[ { x:13, y:1, monte:true } ],
  pads:[ [2, 11, 1, 8], [12, 11, 13, 8], [5, 7, 7, 11], [3, 7, 1, 2], [9, 7, 4, 4], [11, 7, 8, 4] ],
  meubles:[ cuve(6, 2), cuve(6, 3), cuve(6, 4), cuve(7, 7), cuve(7, 8),
            { d:'cuve', id:'lot4471', x:5, y:2, l:1, h:1, action: ()=> libererLena() },
            { d:'machine', x:9, y:2, l:2, h:1, lire:['Un écran de suivi : « Projet Couronne — cristaux purs : 0 / 7 ».', '« Priorité : les arènes. Elles gardent les cristaux purs depuis la fondation de la colonie. »'] },
            cuve(0, 11, ['Des coques vides attendent d\'être revendues. Une étiquette : « recyclage — poids du métal ».']), cuve(14, 11),
            { d:'ordi', x:3, y:12, l:1, h:1, lire:['Journal du labo : « Les téléporteurs relient les salles. Les nouveaux s\'y perdent. C\'est voulu. »'] } ],
  objets:[ { id:'t2-cristal', x:2, y:3, quoi:'cristalAmbre', n:1 }, { id:'t2-huile', x:13, y:3, quoi:'superhuile', n:2 } ],
  pnj:[
    { id:'chercheur1', x:6, y:8, coul:'chercheur', dir:'gauche', vue:3, dresseur:{ nom:'Chercheur Odran', drapeau:'odran',
        avant:['Un intrus dans mon labo ? Parfait. Il me manquait un cristal de plus.'], perdu:['Mes mesures… faussées.'], gain:{ argent:1600 },
        apres:['Un cristal arraché garde la forme du péché. Il ne garde pas le robot.'], robots:[['copieur', 25], ['tempo', 25], ['vampire', 26]] } },
    { id:'chercheur2', x:12, y:7, coul:'chercheur', dir:'gauche', vue:2, dresseur:{ nom:'Chercheuse Vell', drapeau:'vell',
        avant:['Ne marche pas sur mes plateformes ! Elles sont calibrées.'], perdu:['Tu les as décalibrées. Bravo.'], gain:{ argent:1600 },
        apres:['Le Projet Couronne ? Sept cristaux purs, réunis dans une seule machine.', 'Ce qu\'elle produira, seule la Directrice le sait.'], robots:[['charmeuse', 25], ['piegeur', 26]] } },
    { id:'extTour2', x:11, y:3, coul:'extracteur', dir:'gauche', vue:3, dresseur:{ nom:'Extracteur Hask', drapeau:'hask',
        avant:['Tu as trouvé le bon téléporteur. Dommage pour toi.'], perdu:['L\'étage de la sécurité va te ralentir, crois-moi.'], gain:{ argent:1700 },
        apres:['Au-dessus, les barrières rouges et bleues ne s\'ouvrent jamais ensemble.'], robots:[['tellurique', 27], ['voleur', 27]] } },
  ],
};

/* --- 2e étage : la sécurité, des barrières rouges et bleues --- */
const T3 = 'tour3', T3D = 'bleu';
ZONES.tour3 = {
  nom:'Tour Halcyon — Sécurité', bord:' ', musique:'grotte', apres:(z)=>{ decorsVivants(z); },
  plan:[ ...MURS(15), ...Array(10).fill(SOL(15)), ':::::::x:::::::' ],
  sorties:[ { x:7, y:12, vers:'tour2', ax:13, ay:2, dir:'bas' } ],
  meubles:[
    ...[0, 1, 2, 3, 4, 5, 6].map(x=> laser(x, 5, 'bleu', T3, T3D)), ...[8, 9, 10, 11, 12, 13, 14].map(x=> laser(x, 5, 'rouge', T3, T3D)),
    ...[0, 1, 2, 3, 4, 5, 6].map(x=> laser(x, 8, 'rouge', T3, T3D)), ...[8, 9, 10, 11, 12, 13, 14].map(x=> laser(x, 8, 'bleu', T3, T3D)),
    cuve(7, 5), cuve(7, 6), cuve(7, 7), cuve(7, 8),
    interrupteur(3, 10, T3, T3D), interrupteur(13, 6, T3, T3D),
    ascenseur(12, 0, 'tour3'),
    { d:'ordi', x:4, y:2, l:1, h:1, lire:['Consigne de sécurité : « Une seule couleur allumée à la fois. Interrupteurs : hall bas et couloir est. »'] } ],
  objets:[ { id:'t3-carte', x:1, y:2, quoi:'carteDirection', n:1 }, { id:'t3-huile', x:1, y:6, quoi:'superhuile', n:1 }, { id:'t3-rappel', x:14, y:3, quoi:'rappel', n:1 } ],
  pnj:[
    { id:'garde3a', x:5, y:7, coul:'extracteur', dir:'gauche', vue:4, dresseur:{ nom:'Garde Ruben', drapeau:'ruben',
        avant:['Tu t\'es trompé de couloir. Ce côté-là ne mène nulle part.'], perdu:['Bon… ça ne mène toujours nulle part.'], gain:{ argent:1700 },
        apres:['Les deux barrières de ce côté ne s\'éteignent jamais ensemble. Il faut passer par l\'est.'], robots:[['brute', 27], ['provocateur', 27]] } },
    { id:'garde3b', x:9, y:6, coul:'extractrice', dir:'droite', vue:3, dresseur:{ nom:'Garde Ines', drapeau:'ines',
        avant:['Tu as compris le truc des interrupteurs ? Pas pour longtemps.'], perdu:['Le chef ne va pas apprécier.'], gain:{ argent:1700 },
        apres:['Le chef de la sécurité garde la Carte Direction. Enfin, il la gardait.'], robots:[['envouteuse', 28], ['chape', 27]] } },
    { id:'chefSecu', x:7, y:3, coul:'corvin', dir:'bas', vue:1, dresseur:{ nom:'Chef de la sécurité Brandt', drapeau:'brandt',
        avant:['Personne n\'a jamais passé mes barrières. Personne.'], perdu:['… Prends la carte. Je démissionne demain.'], gain:{ argent:2500 },
        apres:['L\'ascenseur, là-bas, monte à la Direction. Le Lieutenant Corvin t\'attend sûrement.'], robots:[['geolier', 28], ['detourneur', 28], ['garde_royale', 29]] } },
  ],
};

/* --- 3e étage : la Direction --- */
ZONES.tour4 = {
  nom:'Tour Halcyon — Direction', bord:' ', musique:'grotte', apres: decorsVivants,
  plan:[ ...MURS(13), ...Array(8).fill(SOL(13)) ],
  sorties:[],
  meubles:[ ascenseur(5, 0, 'tour4'),
            { d:'bureau', x:5, y:7, l:3, h:1, lire:['Le bureau de Corvin. Un écran affiche une carte de la colonie : sept arènes, sept points rouges.'] },
            { d:'holo', x:2, y:7, l:1, h:1, visible: ()=> D.drapeaux.corvin, lire: ()=> ['Le projecteur est éteint. Il sent le métal chaud.'] },
            cuve(0, 2), cuve(12, 2), { d:'plante', x:0, y:8, l:1, h:1 }, { d:'plante', x:12, y:8, l:1, h:1 },
            { d:'machine', x:10, y:2, l:2, h:1, lire:['Rapport : « Arène d\'Aurum : la championne refuse de vendre. Prévoir une autre approche. »'] } ],
  pnj:[
    { id:'corvin', x:6, y:6, coul:'corvin', dir:'haut', dresseur:{ nom:'Lieutenant Corvin', drapeau:'corvin',
        avant:['Lieutenant Corvin. Tu as traversé toute ma tour. Je suis presque impressionné.', 'Tu crois défendre les robots ? Ils ont été construits pour servir. Leur cristal est un carburant, rien de plus.',
               'La Directrice Vandaar a un plan : le Projet Couronne. Sept cristaux purs, un pour chaque péché.', 'Avec eux, la colonie n\'aura plus jamais froid. Et toi, tu es sur le chemin.'],
        perdu:['… Impressionnant.', 'Garde ta victoire. Le Projet Couronne avance sans moi.'], gain:{ argent:3500, supercapsule:5, totalsoin:3 },
        apres:['Les champions gardent les cristaux purs, sans même le savoir.', 'Vandaar viendra les chercher. Un par un.'],
        robots:[['usurier', 28], ['detrousseur', 28], ['garde_royale', 28], ['banquier', 32]],
        ensuite: ()=> hologrammeVandaar() } },
    { id:'kael5', x:3, y:4, coul:'kael', dir:'droite', visible: ()=> D.drapeaux.corvin && !D.drapeaux.kael5, dresseur:{ nom:'Kael', drapeau:'kael5',
        avant:['Kael : Toi aussi, tu es monté jusqu\'ici.', 'Vandaar m\'a reçu ce matin. Elle m\'a proposé un poste. Des robots plus forts que tout ce que tu as vu.', 'Je n\'ai pas encore dit oui. Montre-moi que ta façon de faire vaut mieux que la sienne.'],
        perdu:['Kael : … D\'accord. Tu as gagné.', 'Je vais réfléchir à sa proposition. Seul.'], gain:{ argent:3000 },
        apres:['Kael : Je n\'ai pas encore décidé. Laisse-moi.'],
        get robots(){ const s = EVOLUE[CONTRE[D.drapeaux.starter] || 'duelliste']; return [['miroir', 28], ['endormeur', 28], ['garde_royale', 29], [s, 31]]; } } },
  ],
};
async function hologrammeVandaar(){
  const f = document.getElementById('flash'); f.style.background = '#ff3050';
  for (let i = 0; i < 2; i++){ f.style.opacity = '0.5'; await attendre(90); f.style.opacity = '0'; await attendre(90); }
  f.style.background = '';
  await parle(['Un projecteur s\'allume près du bureau. Une silhouette rouge se dessine.',
    'Directrice Vandaar : Corvin. Vous avez perdu contre un enfant.',
    'Vandaar : Et toi… Tu crois avoir gagné quelque chose ? Cette tour n\'était qu\'un entrepôt.',
    'Vandaar : La colonie meurt de froid depuis cent ans. Les champions dorment sur des cristaux purs qui pourraient la sauver.',
    'Vandaar : Je ne vole personne. Je rends à tous ce que sept arènes gardent pour elles.',
    'La projection s\'éteint.']);
  D.drapeaux.vandaarVue = true; sauver();
  majPersonnages();   // Kael attendait dans l'ombre
  await parle(['Des pas derrière toi. Kael était là depuis le début.']);
}

/* =========================== L'ARÈNE DE L'AVARICE =========================== */
const SOLOR = (L)=> ';'.repeat(L);
ZONES.arene3 = {
  nom:'Arène d\'Aurum', bord:' ', musique:'ville', apres: decorsVivants,
  plan:[ 'Y'.repeat(13), 'y'.repeat(13), ...Array(11).fill(SOLOR(13)), ';;;;;;x;;;;;;' ],
  sorties:[ { x:6, y:14, vers:'aurum', ax:19, ay:15, dir:'bas' } ],
  meubles:[
    { d:'statueArene', x:1, y:2, l:1, h:1, lire: ()=> ['ARÈNE D\'AURUM', 'Championne : Orsolya Vance.' + (D.drapeaux.orsolya ? ' Vainqueur : toi !' : '')] },
    { d:'statueArene', x:11, y:2, l:1, h:1, lire: ()=> ['ARÈNE D\'AURUM', 'Ici, chaque porte a un prix. Payer, ou trouver mieux.'] },
    // rangée haute : deux péages
    ...[0, 1, 2, 4, 5, 6, 7, 8, 10, 11, 12].map(x=> ({ d:'barreOr', x, y:5, l:1, h:1 })),
    peage('A', 3, 5, 1500), peage('B', 9, 5, 800),
    // rangée basse : un péage payé en victoire, un payé en crédits
    ...[0, 1, 2, 3, 4, 5, 7, 8, 9, 11, 12].map(x=> ({ d:'barreOr', x, y:9, l:1, h:1 })),
    peage('C', 6, 9, 0, ()=> D.drapeaux.basile ? true : ['Péage : une victoire.', 'Bats le Courtier Basile, et la porte s\'ouvre d\'elle-même.']),
    peage('D', 10, 9, 300),
    coffre('a1', 1, 11, ['jeton', 1]), coffre('a2', 11, 11, ['argent', 1000]), coffre('a3', 3, 12, ['piege', 'tirelire', 27]),
    coffre('a4', 1, 7, ['piege', 'coffre_fort', 28]), coffre('a5', 11, 7, ['superhuile', 2]), coffre('a6', 9, 12, ['piege', 'voleur', 27]) ],
  pnj:[
    { id:'basile', x:8, y:10, coul:'courtier', dir:'gauche', vue:2, dresseur:{ nom:'Courtier Basile', drapeau:'basile',
        avant:['Le droit de passage, c\'est une victoire. Ou tes économies.'], perdu:['Mauvais placement… La porte est à toi.'], gain:{ argent:1800 },
        apres:['Les coffres ? Certains paient. D\'autres mordent. Comme les placements.'], robots:[['tirelire', 26], ['coffre_fort', 27]] } },
    { id:'clemence', x:6, y:7, coul:'nina', dir:'bas', vue:1, dresseur:{ nom:'Héritière Clémence', drapeau:'clemence',
        avant:['Mes robots ont coûté plus cher que ta maison.'], perdu:['L\'argent ne fait pas tout. Je viens de l\'apprendre.'], gain:{ argent:1800 },
        apres:['L\'Avarice craint l\'Envie : elle prend ce que l\'Avarice amasse.', 'Le péage de gauche accepte les Jetons d\'or. Il y en a un dans un coffre, en bas.'], robots:[['thesauriseur', 27], ['mecene', 28]] } },
    { id:'orsolya', x:6, y:2, coul:'orsolya', dir:'bas', dresseur:{ nom:'Orsolya Vance', drapeau:'orsolya',
        avant:['Orsolya Vance, championne d\'Aurum.', 'Tu as payé pour arriver jusqu\'ici. Ou tu as triché. Les deux me conviennent.', 'Ici, on mesure la valeur d\'un robot à ce qu\'il rapporte. Voyons combien vaut le tien.'],
        perdu:['Je ne perds jamais d\'argent… sauf aujourd\'hui.', 'Prends le Badge Lingot. Tu l\'as payé cher.'], gain:{ argent:4500, supercapsule:5, ct_eboulement:1 },
        apres:['Le Consortium m\'a fait une offre pour le cristal pur que garde cette arène.', 'J\'ai refusé. Pour l\'instant. À Aurum, tout a un prix.'],
        robots:[['usurier', 29], ['coffre_fort', 29], ['mecene', 30], ['banquier', 33]] } },
  ],
};

/* =========================== LES QUÊTES =========================== */
async function queteNils(){
  if (D.drapeaux.nilsFini){ await parle(['Nils : Mon Tempo dort au soleil toute la journée. Comme avant.', 'Il est paresseux. C\'est ce que je préfère chez lui.']); return; }
  if (D.sac.cristalAmbre){
    delete D.sac.cristalAmbre; D.drapeaux.nilsFini = true; donner('griffeRapide', 1); donner('superhuile', 3); sauver(); sfx('soin');
    await parle(['Nils : C\'est… son cristal ! L\'étiquette porte encore son nom.', 'Le cristal se remet à briller au contact du Tempo. Le robot bâille, s\'étire… et pose la tête sur la jambe de Nils.',
      'Nils : Il me reconnaît. Il me reconnaît !', 'Nils : Prends ça. Une Griffe Rapide, et de quoi soigner tes robots. Ce n\'est rien à côté de ce que tu m\'as rendu.', 'Tu reçois Griffe Rapide et 3 Super-Huiles !']);
    return; }
  if (!extracteursPartis()){ await parle(['Nils : Ils ont arraché le cristal de mon Tempo…', 'Il respire encore, mais il ne me reconnaît plus. C\'est une coque vide.']); return; }
  await parle(['Nils : Merci d\'avoir fait fuir ces charognards.', 'Ils ont emporté le cristal de mon Tempo. Sûrement à leur tour, à Aurum.', 'Si tu le trouves… un cristal ambré, étiqueté « Port-Galet ». Je t\'en prie.']);
}
async function quetteLena(){
  if (D.drapeaux.lenaFini){ await parle(['Léna : Il ne me quitte plus d\'une semelle. Et il a un sacré appétit.', 'Merci encore.']); return; }
  if (D.drapeaux.lenaLibere){
    D.drapeaux.lenaFini = true; donner('supercapsule', 5); donner('multiExp', 1); sauver(); sfx('soin');
    await parle(['Léna : Il est revenu ! Il a marché tout seul depuis la Tour, son cristal toujours dans le ventre.', 'Ils ne l\'avaient pas encore vidé… Tu es arrivé à temps.', 'Léna : Prends ça. Je les gardais pour le racheter.', 'Tu reçois 5 Super-Capsules et un Multi Exp !']);
    return; }
  await parle(['Léna : Mon robot a été saisi pour dettes. Le Consortium appelle ça « recouvrement ».', 'Il est quelque part dans la Tour Halcyon, numéroté comme une marchandise.', 'Lot 4471. Si jamais tu le croises…']);
}
async function libererLena(){
  if (D.drapeaux.lenaLibere){ await parle('La cuve est vide. Une étiquette pend encore : « Lot 4471 ».'); return; }
  await parle(['Une cuve étiquetée « Lot 4471 — saisie — Aurum ».', 'À l\'intérieur, un petit robot frappe doucement contre la vitre. Son cristal brille encore.']);
  if (await question('Ouvrir la cuve ?') !== 0) return;
  D.drapeaux.lenaLibere = true; sfx('porte'); sauver();
  await parle(['Le liquide se vide en sifflant. Le robot sort, te regarde… puis file vers l\'escalier.', 'Il rentre sûrement chez quelqu\'un.']);
}

/* =========================== AURUM EN OR =========================== */
/* les images des bâtiments, reprises et dorées ; la tour, rehaussée d'une flèche de verre rouge */
const VARIANTES_HD = {
  centreOr:   ['centre', (s)=> dorer(s, '#e0b030', 0.45)],
  boutiqueOr: ['boutique', (s)=> dorer(s, '#e0b030', 0.5)],
  maisonOr:   ['maison', (s)=> dorer(s, '#f0d070', 0.4)],
  areneOr:    ['arene', (s)=> dorer(s, '#f0c020', 0.7)],
  tourHalcyon:['labo', (s)=> tourHalcyon(s)],
  lampadaireOr:['lampadaire', (s)=> dorer(s, '#f0c020', 0.7)],
};
TAILLES_ACCESSOIRES.lampadaireOr = TAILLES_ACCESSOIRES.lampadaire;
CADRE_HD.tourHalcyon = [9, 8.5];
function dorer(src, coul, a){
  const c = canevas(src.width, src.height), g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'color'; g.globalAlpha = a; g.fillStyle = coul; g.fillRect(0, 0, c.width, c.height);
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(src, 0, 0); c.hd = true; return c;
}
function tourHalcyon(src){
  const base = dorer(src, '#a01830', 0.75), w = src.width, h = src.height, H = Math.round(h * 2.1);
  const c = canevas(w, H), g = c.getContext('2d'), top = H - h, cx = w / 2;
  // la flèche : un fût de verre sombre qui s'affine, quadrillé de fenêtres rouges
  const bas = w * 0.56, haut = w * 0.26;
  const grad = g.createLinearGradient(cx - bas / 2, 0, cx + bas / 2, 0); grad.addColorStop(0, '#1a0c14'); grad.addColorStop(0.45, '#4a1828'); grad.addColorStop(1, '#12080e');
  g.fillStyle = grad; g.beginPath(); g.moveTo(cx - bas / 2, top + h * 0.15); g.lineTo(cx - haut / 2, h * 0.12); g.lineTo(cx + haut / 2, h * 0.12); g.lineTo(cx + bas / 2, top + h * 0.15); g.closePath(); g.fill();
  const r = hasard(7);
  for (let y = h * 0.16; y < top + h * 0.1; y += h * 0.045){ const k = (y - h * 0.12) / (top - h * 0.02), lg = haut + (bas - haut) * k;
    for (let x = cx - lg / 2 + w * 0.02; x < cx + lg / 2 - w * 0.03; x += w * 0.035) if (r() < 0.6){ g.fillStyle = r() < 0.85 ? '#ff3050' : '#ffd060'; g.fillRect(x, y, w * 0.018, h * 0.02); } }
  g.fillStyle = '#d0a020'; g.fillRect(cx - haut / 2 - w * 0.02, h * 0.1, haut + w * 0.04, h * 0.03);   // l'anneau doré
  g.fillStyle = '#2a1018'; g.fillRect(cx - w * 0.008, 0, w * 0.016, h * 0.11); g.fillStyle = '#ff3050'; g.beginPath(); g.arc(cx, h * 0.01, w * 0.02, 0, 7); g.fill();
  // l'emblème : un H couronné
  g.fillStyle = '#ffd060'; const ey = h * 0.35, s = w * 0.05;
  g.fillRect(cx - s, ey, s * 0.5, s * 2); g.fillRect(cx + s * 0.5, ey, s * 0.5, s * 2); g.fillRect(cx - s, ey + s * 0.8, s * 2, s * 0.4);
  g.beginPath(); g.moveTo(cx - s, ey - s * 0.3); g.lineTo(cx - s * 0.5, ey - s); g.lineTo(cx, ey - s * 0.4); g.lineTo(cx + s * 0.5, ey - s); g.lineTo(cx + s, ey - s * 0.3); g.closePath(); g.fill();
  g.drawImage(base, 0, top); c.hd = true; return c;
}
(function fabriquer(){
  let reste = 0;
  if (!DECORS.lampadaireOr){ if (DECORS.lampadaire) DECORS.lampadaireOr = DECORS.lampadaire; else reste++; }
  for (const [cle, [src, f]] of Object.entries(VARIANTES_HD)){ if (DECOR_HD[cle]) continue; if (DECOR_HD[src]) DECOR_HD[cle] = f(DECOR_HD[src]); else reste++; }
  if (DECOR_HD.statueArene && !DECOR_HD.statueFondateur) DECOR_HD.statueFondateur = DECOR_HD.statueArene;
  if (reste) setTimeout(fabriquer, 400);
})();

/* =========================== LA TRAVERSÉE EN NAVETTE =========================== */
let cine = null;
async function cinematiqueNavette(versAurum){
  occupe++;
  try {
    sfx('porte'); fondu.style.opacity = '1'; await attendre(200);
    mode = 'cine'; cine = { debut: performance.now(), duree: 5600, versAurum };
    fondu.style.opacity = '0';
    await new Promise(r=> cine.fin = r);
    fondu.style.opacity = '1'; await attendre(220);
  } finally { mode = 'monde'; cine = null; occupe--; fondu.style.opacity = '0'; }
}
function dessinerCine(t){
  if (!cine) return;
  const W = LARG, H = HAUT, k = Math.max(0, Math.min(1, (t - cine.debut) / cine.duree)), hz = H * 0.46, nuit = estNuit();
  // le ciel et la mer
  const ciel = ctx.createLinearGradient(0, 0, 0, hz);
  (nuit ? ['#04041a', '#1a1450', '#40307a'] : ['#2a3a8c', '#8a6ac8', '#f4b0c0']).forEach((c, i, a)=> ciel.addColorStop(i / (a.length - 1), c));
  ctx.fillStyle = ciel; ctx.fillRect(0, 0, W, hz + 1);
  for (let i = 0; i < 30; i++){ const r = hasard(i * 13 + 5); ctx.fillStyle = 'rgba(255,255,255,' + (nuit ? 0.8 : 0.35) * r() + ')'; ctx.fillRect(r() * W, r() * hz * 0.8, 1, 1); }
  ctx.fillStyle = nuit ? '#e8dcff' : 'rgba(255,240,250,0.85)'; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.12, 9, 0, 7); ctx.fill();
  const mer = ctx.createLinearGradient(0, hz, 0, H); mer.addColorStop(0, nuit ? '#1a2a60' : '#5a7ad0'); mer.addColorStop(1, nuit ? '#060a20' : '#1a3070');
  ctx.fillStyle = mer; ctx.fillRect(0, hz, W, H - hz);
  // le reflet de la lune et les vagues qui défilent (plus vite près de l'écran)
  for (let j = 0; j < 14; j++){ const y = hz + 3 + Math.pow(j / 14, 1.6) * (H - hz), v = 20 + j * 12, l = 4 + j * 2;
    ctx.fillStyle = 'rgba(200,230,255,' + (0.12 + j * 0.015) + ')';
    for (let x = -((t / 1000 * v) % 40); x < W; x += 40) ctx.fillRect(x + (j * 17) % 40, y, l, 1); }
  // le port s'éloigne à gauche, la ville arrive à droite
  const depart = cine.versAurum ? 'port' : 'aurum', arrivee = cine.versAurum ? 'aurum' : 'port';
  silhouetteVille(depart, -k * W * 0.9, hz, nuit, 1);
  silhouetteVille(arrivee, W * (1.15 - Math.min(1, k * 1.25) * 0.75), hz, nuit, 0.35 + 0.65 * k);
  // la navette : elle file en rasant l'eau
  const x = W * 0.38, y = hz + (H - hz) * 0.42 + Math.sin(t / 260) * 2;
  // le sillage
  for (let i = 0; i < 18; i++){ const d = i * 6 + ((t / 30) % 6); ctx.fillStyle = 'rgba(230,245,255,' + (0.55 - i * 0.03) + ')'; ctx.fillRect(x - 30 - d, y + 10 + Math.sin(i + t / 90) * 1.5, 6, 2); }
  ctx.save(); ctx.translate(x, y); ctx.scale(1.6, 1.6);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 10, 22, 3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8ecf4'; ctx.beginPath(); ctx.moveTo(-20, 4); ctx.lineTo(18, 4); ctx.lineTo(26, 0); ctx.lineTo(10, -6); ctx.lineTo(-16, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a6ad0'; ctx.fillRect(-20, 2, 40, 2);
  ctx.fillStyle = '#80e8ff'; ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(10, -6); ctx.lineTo(16, -2); ctx.lineTo(2, -2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8ccd8'; ctx.fillRect(-14, -10, 10, 4); ctx.fillStyle = '#ff5070'; ctx.fillRect(-13, -12, 2, 2);
  const f = 0.6 + 0.4 * Math.sin(t / 40); ctx.fillStyle = 'rgba(120,230,255,' + f + ')'; ctx.fillRect(-26, -3, 6, 4); ctx.fillStyle = 'rgba(255,255,255,' + f + ')'; ctx.fillRect(-23, -2, 3, 2);
  ctx.restore();
  // le nom de la destination, à la fin
  if (k > 0.72){ const a = Math.min(1, (k - 0.72) / 0.12);
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, H * 0.12, W, 16);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(cine.versAurum ? 'AURUM' : 'PORT-GALET', W / 2, H * 0.12 + 11.5); ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
  if (k >= 1 && cine.fin){ const r = cine.fin; cine.fin = null; r(); }
}
function silhouetteVille(quoi, x0, hz, nuit, a){
  ctx.save(); ctx.globalAlpha = a;
  if (quoi === 'aurum'){
    const r = hasard(31);
    for (let i = 0; i < 9; i++){ const l = 8 + r() * 10, h = 12 + r() * 26, x = x0 + i * 14;
      ctx.fillStyle = nuit ? '#2a2040' : '#b89848'; ctx.fillRect(x, hz - h, l, h);
      ctx.fillStyle = nuit ? '#ffd060' : '#fff0b0'; for (let y = hz - h + 3; y < hz - 2; y += 4) for (let xx = x + 2; xx < x + l - 2; xx += 3) if (r() < 0.4) ctx.fillRect(xx, y, 1, 1); }
    // la Tour Halcyon, rouge, au-dessus de tout
    const tx = x0 + 60; ctx.fillStyle = nuit ? '#3a1020' : '#6a1828'; ctx.beginPath(); ctx.moveTo(tx - 8, hz); ctx.lineTo(tx - 3, hz - 70); ctx.lineTo(tx + 3, hz - 70); ctx.lineTo(tx + 8, hz); ctx.fill();
    ctx.fillStyle = '#ff3050'; for (let y = hz - 64; y < hz - 4; y += 5) ctx.fillRect(tx - 1, y, 2, 2); ctx.fillRect(tx - 0.5, hz - 78, 1, 8);
  } else {
    ctx.fillStyle = nuit ? '#1a2440' : '#8a98c0';
    [[0, 10, 14], [16, 14, 10], [32, 12, 18], [48, 8, 12]].forEach(([dx, l, h])=>{ ctx.beginPath(); ctx.arc(x0 + dx + l / 2, hz, l / 2 + 2, Math.PI, 0); ctx.fill(); ctx.fillRect(x0 + dx, hz - h, 2, h); });
    ctx.fillStyle = '#ffd060'; ctx.fillRect(x0 + 70, hz - 22, 2, 22); ctx.fillRect(x0 + 68, hz - 24, 6, 3);   // le phare
  }
  ctx.restore();
}
