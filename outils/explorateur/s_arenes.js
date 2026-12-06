/* =====================================================================================
   LOT 4 : chaque arène a son énigme, au style de son péché.
   - Volta (Luxure), « le cabaret » : la barrière rose s'éteint avec deux interrupteurs cachés
     dans les projecteurs. Le second est toujours juste à côté du premier ; une erreur, et tout
     se remet à zéro (le premier change de place).
   - Marine (Paresse), « le bassin des courants » : des tapis roulants t'emportent jusqu'à ce
     qu'un obstacle t'arrête. Il faut trouver le bon enchaînement (vérifié par un solveur :
     aucune case ne bloque le joueur pour de bon).
   ===================================================================================== */

/* ---------- Les décors ---------- */
DECORS.laserRose = [laserImg('#ff60c0', 0), laserImg('#ff60c0', 1)];
DECORS.projecteur = [0, 1].map(f=> sprite(14, 24, g=>{ px(g, 6, 10, 2, 12, '#3a3a48'); px(g, 3, 21, 8, 3, '#2a2a34');
  px(g, 2, 2, 10, 8, '#4a4a58'); px(g, 3, 3, 8, 6, f ? '#ffb0e8' : '#ff70c8'); px(g, 4, 4, 3, 2, '#ffffff'); px(g, 1, 0, 12, 2, '#2a2a34'); }));

/* ---------- Les tapis roulants : zone.tapis = { 'x,y': 'haut' | 'bas' | 'gauche' | 'droite' } ---------- */
const tapisEn = (x, y)=> (zone.tapis || {})[x + ',' + y];
const surPasPads = surPasZone;
surPasZone = function(){
  if (surPasPads()) return true;
  if (!tapisEn(joueur.cx, joueur.cy)) return false;
  scene(async ()=>{
    sfx('choix');
    for (let n = 0; n < 40; n++){
      const d = tapisEn(joueur.cx, joueur.cy); if (!d) break;
      const [dx, dy] = DIRS[d];
      if (estBloque(joueur.cx + dx, joueur.cy + dy)) break;
      const dirAvant = joueur.dir; avancer(joueur, d, true); joueur.dir = dirAvant;   // il glisse sans se retourner
      while (joueur.t < 1) await prochaineImage();
    }
  });
  return true;
};
function dessinerTapis(temps, camX, camY){
  for (const [cle, d] of Object.entries(zone.tapis || {})){
    const [x, y] = cle.split(',').map(Number), sx = x * T - camX, sy = y * T - camY;
    if (sx < -T || sy < -T || sx > LARG || sy > HAUT) continue;
    ctx.fillStyle = '#3a5a8a'; ctx.fillRect(sx + 1, sy + 1, T - 2, T - 2);
    ctx.fillStyle = '#4a72a8'; ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
    const [dx, dy] = DIRS[d], k = (temps / 400) % 1;
    ctx.fillStyle = '#a8e8ff';
    for (let i = 0; i < 2; i++){
      const p = ((i * 0.5 + k) % 1) - 0.5, cx = sx + T / 2 + dx * p * 10, cy = sy + T / 2 + dy * p * 10;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.atan2(dy, dx));
      ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(-2, -4); ctx.lineTo(-2, -2); ctx.lineTo(0, 0); ctx.lineTo(-2, 2); ctx.lineTo(-2, 4); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
}
/* le cabaret de Volta : des taches de lumière rose qui dansent sur le sol */
function dessinerSpots(temps, camX, camY){
  if (!zone.spots) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++){
    const x = (zone.L / 2 + Math.sin(temps / (1700 + i * 300) + i * 2) * zone.L * 0.4) * T - camX, y = (7 + Math.cos(temps / (2100 + i * 250) + i) * 4) * T - camY;
    const g = ctx.createRadialGradient(x, y, 2, x, y, T * 1.8); g.addColorStop(0, i % 2 ? 'rgba(255,90,200,0.22)' : 'rgba(160,110,255,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - T * 2, y - T * 2, T * 4, T * 4);
  }
  ctx.restore();
}
const solPlusAvant = dessinerSolPlus;
dessinerSolPlus = function(temps, camX, camY){ dessinerTapis(temps, camX, camY); solPlusAvant(temps, camX, camY); dessinerSpots(temps, camX, camY); };

/* =========================== L'ARÈNE DE VOLTA : LE CABARET =========================== */
const PROJ_X = [1, 3, 5, 7, 9, 11], PROJ_Y = [6, 8, 10];
const PROJECTEURS = PROJ_Y.flatMap(y=> PROJ_X.map(x=> [x, y]));
const voisinsProj = (i)=>{ const [x, y] = PROJECTEURS[i]; return PROJECTEURS.map((p, j)=> j).filter(j=>{ const [a, b] = PROJECTEURS[j]; return Math.abs(a - x) + Math.abs(b - y) === 2 && (a === x || b === y); }); };
const cabaret = { premier: null, trouve: false };
function melangerCabaret(){ cabaret.premier = Math.floor(Math.random() * PROJECTEURS.length); cabaret.trouve = false;
  const v = voisinsProj(cabaret.premier); cabaret.second = v[Math.floor(Math.random() * v.length)]; }
async function fouillerProjecteur(i){
  if (D.drapeaux.cabaretOuvert){ await parle('Le projecteur balaie la scène de rose. La barrière est éteinte.'); return; }
  if (cabaret.premier === null) melangerCabaret();
  if (!cabaret.trouve){
    if (i === cabaret.premier){ cabaret.trouve = true; sfx('choix'); await parle(['Clic ! Un interrupteur caché dans le projecteur.', 'La barrière rose vacille… Il en manque un, tout près.']); return; }
    await parle(['Un projecteur rose. Il chauffe et ronronne.', 'Rien de caché dedans.']); return;
  }
  if (i === cabaret.premier){ await parle('Cet interrupteur-là est déjà enclenché.'); return; }
  if (i === cabaret.second){ D.drapeaux.cabaretOuvert = true; sfx('porte'); sauver(); await parle(['Clic ! Le second interrupteur !', 'La barrière rose s\'éteint dans un soupir électrique.']); return; }
  melangerCabaret(); sfx('rencontre');
  await parle(['Bzzzt ! Mauvais projecteur.', 'Les interrupteurs se sont remis à zéro… et le premier a changé de place.']);
}
const VW = 13;
ZONES.arene = {
  nom:'Arène de Ville-Haute', bord:' ', musique:'ville', spots:true,
  plan:[ 'V'.repeat(VW), 'v'.repeat(VW), ...Array(11).fill('-'.repeat(VW)), '------x------' ],
  sorties:[ { x:6, y:14, vers:'ville', ax:11, ay:6, dir:'bas' } ],
  meubles:[
    { d:'statueArene', x:1, y:2, l:1, h:1, lire: ()=> ['ARÈNE DE VILLE-HAUTE', 'Champion : Volta.' + (D.drapeaux.volta ? ' Vainqueur : toi !' : '')] },
    { d:'statueArene', x:11, y:2, l:1, h:1, lire: ()=> ['ARÈNE DE VILLE-HAUTE', 'Volta adore les secrets. Ses interrupteurs vont toujours par deux, côte à côte.'] },
    ...Array.from({ length:VW }, (_, x)=> ({ d:'laserRose', x, y:4, l:1, h:1, visible: ()=> !D.drapeaux.cabaretOuvert,
      lire:['Une barrière rose. Deux interrupteurs l\'éteignent, cachés dans les projecteurs.'] })),
    ...PROJECTEURS.map(([x, y], i)=> ({ d:'projecteur', x, y, l:1, h:1, action: ()=> fouillerProjecteur(i) })) ],
  pnj:[
    { id:'eleve1', x:0, y:9, coul:'leo', dir:'droite', vue:2, dresseur:{ nom:'Élève Tom', drapeau:'tom',
        avant:['Tu cherches les interrupteurs ? Moi aussi, depuis trois jours.'], perdu:['Bzzt… court-circuité.'], gain:{ argent:250 },
        apres:['Le second interrupteur est toujours collé au premier. Juste à côté, pas en diagonale.'], robots:[['chapardeur', 11], ['endormeuse', 11]] } },
    { id:'eleve2', x:12, y:7, coul:'nina', dir:'gauche', vue:2, dresseur:{ nom:'Élève Léa', drapeau:'lea',
        avant:['Tu sens cette électricité dans l\'air ?'], perdu:['Bon… vas-y, Volta t\'attend.'], gain:{ argent:250 },
        apres:['Contre la Luxure, prends un robot de la Paresse.', 'Si tu te trompes de projecteur, tout recommence. Volta trouve ça drôle.'], robots:[['kamikaze', 12]] } },
    { id:'volta', x:6, y:2, coul:'volta', dir:'bas', dresseur:{ nom:'Volta', drapeau:'volta',
        avant:['Je suis Volta, champion de Ville-Haute !', 'Tu as trouvé mes deux secrets. J\'aime les gens patients.', 'Mes robots sont plus rapides que l\'éclair. Prêt à prendre la foudre ?'],
        perdu:['Incroyable… tu as éteint mes robots.', 'Tu mérites le Badge Frisson !'], gain:{ argent:1000, supercapsule:3 },
        apres:['Avec le Badge Frisson, tous les robots te respecteront.', 'D\'autres arènes t\'attendent, plus loin… un jour.'],
        robots:[['detrousseur', 14], ['endormeuse', 14], ['nuit_de_folie', 16]] } },
  ],
};
ZONES.ville.batiments.find(b=> b.vers === 'arene').ax = 6; ZONES.ville.batiments.find(b=> b.vers === 'arene').ay = 12;
/* la barrière se rallume si on revient sans l'avoir éteinte : on repart d'un tirage neuf */
const changerZoneAvant = changerZone;
changerZone = async function(s){ if (s.vers === 'arene' && !D.drapeaux.cabaretOuvert) cabaret.premier = null; return changerZoneAvant(s); };

/* =========================== L'ARÈNE DE MARINE : LE BASSIN DES COURANTS =========================== */
/* grille vérifiée au solveur (17 coups au plus court, 90 positions, aucune impasse définitive) :
   . sol   ~ eau   L R U D tapis vers la gauche, la droite, le haut, le bas   M Marine */
const BASSIN = [
  '~~~~..M..~~~~',
  '~~~~.....~~~~',
  '~.U~~ULU.DU.~',
  'L..UR~~LU..L.',
  '~.L.DU~~U....',
  'L...RR..DULDR',
  '.UU~UD~LR~.R.',
  'R.U.R~D..D~..',
  '~UU.L..~~D...',
  'DD...D....U.U',
  '.UUDRR~.D~RU.',
  '.............',
  '......x......' ];
const SENS = { L:'gauche', R:'droite', U:'haut', D:'bas' };
const tapisMarine = {};
BASSIN.forEach((l, y)=> [...l].forEach((c, x)=>{ if (SENS[c]) tapisMarine[x + ',' + (y + 2)] = SENS[c]; }));
ZONES.arene2 = {
  nom:'Arène de Port-Galet', bord:' ', musique:'ville',
  plan:[ 'V'.repeat(13), 'v'.repeat(13), ...BASSIN.map(l=> l.replace(/[.LRUDM]/g, '-')) ],
  tapis: tapisMarine,
  sorties:[ { x:6, y:15, vers:'port', ax:18, ay:6, dir:'bas' } ],
  meubles:[ { d:'statueArene', x:4, y:2, l:1, h:1, lire: ()=> ['ARÈNE DE PORT-GALET', 'Championne : Marine.' + (D.drapeaux.marine ? ' Vainqueur : toi !' : '')] },
            { d:'statueArene', x:8, y:2, l:1, h:1, lire: ()=> ['ARÈNE DE PORT-GALET', 'Ici, c\'est le courant qui décide. Toi, tu choisis seulement où tu montes.'] },
            { d:'plante', x:0, y:13, l:1, h:1 }, { d:'plante', x:12, y:13, l:1, h:1 } ],
  peche:[['tempo', 20, 22, 60], ['endormeur', 22, 24, 40]],
  pnj:[
    { id:'nageur1', x:10, y:5, coul:'nageur', dir:'bas', vue:2, dresseur:{ nom:'Nageur Théo', drapeau:'theo',
        avant:['Plouf ! Le courant t\'a amené jusqu\'à moi ? Pas de chance !'], perdu:['Je bois la tasse…'], gain:{ argent:900 },
        apres:['Les tapis ne s\'arrêtent que contre un obstacle. Parfois, il faut se laisser emporter loin pour revenir mieux placé.'], robots:[['tempo', 21], ['tempo', 22]] } },
    { id:'nageur2', x:11, y:6, coul:'nageur', dir:'gauche', vue:2, dresseur:{ nom:'Nageuse Sara', drapeau:'sara',
        avant:['Tu as l\'air sec. Ça va changer !'], perdu:['Bravo, tu flottes bien.'], gain:{ argent:900 },
        apres:['Le chemin de Marine passe par le bord droit du bassin. Je n\'en dis pas plus.'], robots:[['endormeuse', 22], ['endormeur', 22]] } },
    { id:'marine', x:6, y:2, coul:'marine', dir:'bas', dresseur:{ nom:'Marine', drapeau:'marine',
        avant:['Je suis Marine, championne de Port-Galet.', 'Tu as laissé le courant travailler pour toi. C\'est ça, la Paresse bien comprise.', 'Mes robots sont calmes comme la mer… et dangereux comme la tempête. Prêt ?'],
        perdu:['La marée a tourné…', 'Tu mérites le Badge Torpeur !'], gain:{ argent:2500, supercapsule:5, ct_hydrocanon:1 },
        apres:['Le Badge Torpeur prouve que tu sais garder ton calme.', 'Le Capitaine Loïc, au bout du ponton, peut t\'emmener plus loin.'],
        robots:[['tempo', 23], ['endormeuse', 23], ['endormeur', 26]] } },
  ],
};
ZONES.port.batiments.find(b=> b.vers === 'arene2').ax = 6; ZONES.port.batiments.find(b=> b.vers === 'arene2').ay = 13;
