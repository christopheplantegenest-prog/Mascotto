/* =====================================================================================
   CHAPITRE 6 — LA ROUTE DE L'ASCENSION ET HAUTECIME, LA CITÉ DE L'ORGUEIL
   La route grimpe dans la neige jusqu'à un poste du Consortium. Hautecime est assiégée :
   Vandaar veut le cristal de l'Orgueil « de force ». Trois escouades, puis la Commandante
   Sable ; Kael refuse de t'affronter et change de camp. Le comte Valère, trop fier pour
   avoir demandé de l'aide, garde une arène de glace : on glisse jusqu'au premier obstacle.
   L'énigme de glace a été vérifiée au solveur (9 coups au plus court, aucune impasse).
   ===================================================================================== */

/* ---------- Les personnages ---------- */
COUL.valere = { peau:'#f4e0d0', peau2:'#d8c0b0', cheveux:'#f0e0a0', casquette:'#f0e0a0', visiere:'#d0a020', blanc:'#ffffff', haut:'#f4f4f8', haut2:'#d0a020', pantalon:'#2a3a6a', chaussure:'#d0a020' };
COUL.anouk = { peau:'#d8a880', peau2:'#b88860', cheveux:'#8a4a2a', casquette:'#e04040', visiere:'#202028', blanc:'#ffffff', haut:'#e04040', haut2:'#ffffff', pantalon:'#2a3a5a', chaussure:'#4a3a2a' };
COUL.deserteur = Object.assign({}, COUL.soldat, { casquette:'#3a2a1a', cheveux:'#3a2a1a', visiere:'#202028' });
COUL.noble = { peau:'#f4dccc', peau2:'#d8bcac', cheveux:'#c8a060', casquette:'#c8a060', visiere:'#d0a020', blanc:'#ffffff', haut:'#3a4a8a', haut2:'#d0a020', pantalon:'#e8e8f0', chaussure:'#18181e' };
BADGES.push(['valere', 'Badge Cime']);
Object.assign(OBJETS, {
  corde: { nom:'Corde d\'escalade', aide:'La corde d\'Anouk, la guide de l\'Ascension.', cle:true },
  ration:{ nom:'Ration de montagne', aide:'Un repas chaud en boîte. Quelqu\'un en a sûrement besoin.' },
});
PRIX.ration = 400;

/* ---------- Les tuiles : neige, herbe enneigée, glace ---------- */
(function(){
  [0, 1, 2].forEach(i=>{ const t = canevas(T, T), g = t.getContext('2d'); px(g, 0, 0, T, T, '#eef2fa'); const r = hasard(i * 11 + 2);
    for (let k = 0; k < 5; k++) px(g, Math.floor(r() * 15), Math.floor(r() * 15), 1, 1, k % 2 ? '#c8d4ea' : '#ffffff'); TUILES['neige' + i] = t; });
  const h = canevas(T, T), g = h.getContext('2d'); px(g, 0, 0, T, T, '#dfe8f4');
  for (let x = 1; x < 16; x += 3){ px(g, x, 6, 1, 8, '#6a9a8a'); px(g, x + 1, 9, 1, 5, '#4a7a6a'); px(g, x, 5, 1, 1, '#ffffff'); } TUILES.herbeNeige = h;
  const rn = canevas(T, T), q = rn.getContext('2d'); px(q, 0, 0, T, T, '#e4ecf8'); ellipse(q, 8, 9, 7, 6, '#7a8698'); ellipse(q, 7, 8, 5, 4, '#9aa6b8'); px(q, 4, 4, 6, 2, '#ffffff'); px(q, 10, 11, 3, 1, '#5a6678'); TUILES.rocheNeige = rn;
  const c = canevas(T, T), k = c.getContext('2d'); px(k, 0, 0, T, T, '#a8d8f0'); px(k, 0, 0, T, 1, '#d8f0ff'); px(k, 2, 3, 5, 1, '#ffffff'); px(k, 3, 4, 2, 1, '#ffffff'); px(k, 9, 10, 4, 1, '#e8f8ff'); px(k, 0, 15, T, 1, '#88b8d8'); TUILES.glace = c;
})();

/* ---------- La glace : on glisse tout droit jusqu'au premier obstacle (ou jusqu'à la neige) ---------- */
const surPasAvantCime = surPasZone;
surPasZone = function(){
  if (surPasAvantCime()) return true;
  if (tuile(joueur.cx, joueur.cy) !== '*') return false;
  const d = joueur.dir, [dx, dy] = DIRS[d];
  if (estBloque(joueur.cx + dx, joueur.cy + dy)) return false;   // déjà contre un obstacle : on reste là
  scene(async ()=>{
    for (let n = 0; n < 30; n++){
      if (tuile(joueur.cx, joueur.cy) !== '*' || estBloque(joueur.cx + dx, joueur.cy + dy)) break;
      avancer(joueur, d, true); joueur.dir = d;
      while (joueur.t < 1) await prochaineImage();
    }
  });
  return true;
};
const eviterAvantCime = eviterEn;
eviterEn = function(x, y){ return eviterAvantCime(x, y) || tuile(x, y) === '*'; };

/* =========================== LA ROUTE DE L'ASCENSION =========================== */
const ASCENSION = [
  'RRRRRRRRRRRnRRRRRRRRRR', 'RnnnnnnnnnnnnnnnnnnnnR', 'RnnnnnnnnnnnnnnnnnnnnR', 'RnnnRRRnnnnnnnnRRRnnnR', 'RnnnnnnnnnnnnnnnnnnnnR', 'RnnnnnnnnnnnnnnnnnnnnR',
  'RRRRRRRRRRRRRRRRRRnnRR', 'RnnnnnnnnnnnnnnnnnnnnR', 'R¨¨¨¨nnnnnnnn*****o**R', 'R¨¨¨¨nnnnnnnn*o******R', 'R¨¨¨¨nnnnnnnn*****o**R', 'Rnnnnnnnnnnnn***o****R',
  'RnnnnnnnnnnnnnnnnnnnnR', 'RRnnRRRRRRRRRRRRRRRRRR', 'RnnnnnnnnnnnnnnnnnnnnR', 'Rnnnnn¨¨¨¨¨nnnnnnnnnnR', 'RnnRRR¨¨¨¨¨nnnnRRRnnnR', 'Rnnnnn¨¨¨¨¨nnnnnnnnnnR',
  'RnnnnnnnnnnnnnnnnnnnnR', 'RnnnnnnnnnnnnnnnnnnnnR', 'RRRRRRRRRRRRRRRRRnnRRR', 'RnnnnnnnnnnnnnnnnnnnnR', 'Rnn¨¨¨¨nnnnnnnnn¨¨¨¨nR', 'Rnn¨¨¨¨nnnnnnnnn¨¨¨¨nR',
  'RnnnnnnnnnnnnnnnnnnnnR', 'RnnnnnnnnnnnnnnnnnnnnR', 'RnnnnnnnnnnnnnnnnnnnnR', 'RRRRRRRRRRRnRRRRRRRRRR' ];
ZONES.ascension = {
  nom:'Route de l\'Ascension', bord:'R', exterieur:true, musique:'route', fond:'neige',
  plan: ASCENSION,
  sorties:[ { x:11, y:28, vers:'mirage', ax:11, ay:1, dir:'bas' }, { x:11, y:-1, vers:'hautecime', ax:11, ay:20, dir:'haut' } ],
  accessoires:[ ['sapin', 2, 2], ['sapin', 19, 2], ['sapin', 8, 7], ['sapin', 20, 14], ['sapin', 1, 21], ['sapin', 20, 25], ['rocher', 9, 18], ['rocher', 13, 24] ],
  meubles:[ { d:'barricade', x:9, y:1, l:1, h:1, lire:['« POSTE DE CONTRÔLE — CONSORTIUM HALCYON. Hautecime est en zone d\'opération. »'] },
            { d:'barricade', x:13, y:1, l:1, h:1, lire:['Une barricade du Consortium. Derrière, la ville fume.'] } ],
  objets:[ { id:'as-corde', x:19, y:9, quoi:'corde', n:1 }, { id:'as-a', x:1, y:12, quoi:'totalsoin', n:2 }, { id:'as-b', x:20, y:21, quoi:'supercapsule', n:3 }, { id:'as-c', x:1, y:1, quoi:'ether', n:2 } ],
  rencontres:{ taux:0.12, liste:[['brute', 38, 40, 20], ['garde_royale', 39, 41, 15], ['miroitier', 38, 40, 20], ['glouton', 38, 40, 20], ['cantinier', 38, 40, 15], ['vampire', 39, 41, 10]] },
  pnj:[
    { id:'anouk', x:12, y:12, coul:'anouk', dir:'haut', parler: ()=> queteAnouk() },
    { id:'alpiniste', x:3, y:15, coul:'anouk', dir:'droite', vue:3, dresseur:{ nom:'Alpiniste Brune', drapeau:'brune',
        avant:['Là-haut, l\'air est rare. Les robots aussi.'], perdu:['Je redescends… à pied.'], gain:{ argent:3000 },
        apres:['Hautecime est assiégée depuis trois jours. On entend les canons du Consortium jusqu\'ici.'], robots:[['brute', 39], ['glouton', 40]] } },
    { id:'skieuse', x:14, y:18, coul:'pia', dir:'gauche', vue:3, dresseur:{ nom:'Skieuse Mai', drapeau:'mai',
        avant:['Hors de ma piste !'], perdu:['Gamelle.'], gain:{ argent:3000 },
        apres:['Sur la glace, on ne choisit que la direction. Le reste, c\'est l\'obstacle qui décide.'], robots:[['miroitier', 40], ['plein_regime', 40]] } },
    { id:'moine', x:8, y:24, coul:'gaston', dir:'bas', vue:2, dresseur:{ nom:'Moine Oswin', drapeau:'oswin',
        avant:['L\'Orgueil est le premier des péchés, dit-on. Voyons le tien.'], perdu:['Humble défaite. C\'est bon pour l\'âme.'], gain:{ argent:3000 },
        apres:['Le comte Valère n\'a jamais demandé d\'aide à personne. Même assiégé.'], robots:[['cantinier', 40], ['sentence', 41]] } },
    { id:'skieur', x:15, y:4, coul:'leo', dir:'gauche', vue:4, dresseur:{ nom:'Skieur Tao', drapeau:'tao',
        avant:['Le dernier virage avant le poste ! Prêt ?'], perdu:['Trop rapide pour moi.'], gain:{ argent:3200 },
        apres:['Les soldats du poste ne laissent passer personne. Sauf ceux qui gagnent.'], robots:[['garde_royale', 41], ['vampire', 41]] } },
    { id:'poste1', x:10, y:2, coul:'soldat', dir:'bas', vue:3, dresseur:{ nom:'Soldat Varn', drapeau:'varn',
        avant:['Halte ! Hautecime est en zone d\'opération.'], perdu:['Repli ! Repli !'], gain:{ argent:3500 },
        apres:['La Commandante Sable dirige le siège en personne. Avec le gamin aux cheveux rouges.'], robots:[['berserk', 41], ['artilleur', 41]] } },
    { id:'poste2', x:12, y:2, coul:'soldat', dir:'bas', vue:3, dresseur:{ nom:'Soldate Ekko', drapeau:'ekko',
        avant:['Encore toi ? Toute l\'armée connaît ta tête.'], perdu:['Je ne suis payée pas assez pour ça.'], gain:{ argent:3500 },
        apres:['Le comte refuse de se rendre. Il dit que son arène n\'a jamais été prise.'], robots:[['geolier', 41], ['riposteur', 42]] } },
  ],
};
/* Mirage : la route de l'Ascension s'ouvre après la victoire contre Céleste */
(function(){ const m = ZONES.mirage;
  m.meubles.find(x=> x.d === 'barricade').visible = ()=> !D.drapeaux.ascension;
  m.sorties.push({ x:11, y:0, vers:'ascension', ax:11, ay:27, dir:'haut' }); })();

/* =========================== HAUTECIME, LA CITÉ ASSIÉGÉE =========================== */
const CIME = (()=>{ const p = ['R'.repeat(24)];
  for (let y = 1; y <= 20; y++){ let l = 'R' + 'n'.repeat(22) + 'R';
    if (y >= 5) l = l.slice(0, 11) + '=' + l.slice(12);
    if (y === 12) l = 'R' + '='.repeat(22) + 'R';
    if (y === 6) l = l.slice(0, 13) + 'P' + l.slice(14);
    p.push(l); }
  p.push('R'.repeat(11) + 'n' + 'R'.repeat(12)); return p; })();
const escouades = ()=> D.drapeaux.esc1 && D.drapeaux.esc2 && D.drapeaux.esc3;
const escouade = (id, x, y, dir, nom, robots, avant, apres)=> ({ id, x, y, coul:'soldat', dir, vue:4, visible: ()=> !D.drapeaux[id],
  dresseur:{ nom, drapeau:id, avant, perdu:['Escouade, repli !'], gain:{ argent:3800 }, apres, robots, ensuite: async ()=>{ majPersonnages();
    const n = ['esc1', 'esc2', 'esc3'].filter(k=> D.drapeaux[k]).length;
    await parle(n < 3 ? 'L\'escouade bat en retraite. (' + n + ' sur 3)' : ['La dernière escouade recule vers le palais.', 'Devant l\'arène, une voix glaciale donne des ordres : la Commandante Sable.']); majPersonnages(); } } });
ZONES.hautecime = {
  nom:'Hautecime', bord:'R', exterieur:true, musique:'ville', fond:'neige',
  plan: CIME,
  batiments:[ { x:8, y:1, cases:7, porte:3, vers:'arene6', ax:6, ay:14, labo:true, toit:['#f0f0f8', '#c0c8e0', '#ffd060'], hd:'areneCime' },
              { x:2, y:8, cases:5, porte:2, vers:'centre6', ax:4, ay:7, hd:'centreCime' },
              { x:17, y:8, cases:5, porte:2, vers:'boutique6', ax:4, ay:7, hd:'boutiqueCime' },
              { x:2, y:14, cases:5, porte:2, vers:'maison6', ax:4, ay:7, hd:'maisonCime' } ],
  sorties:[ { x:11, y:21, vers:'ascension', ax:11, ay:1, dir:'bas' } ],
  panneaux:{ '13,6':['HAUTECIME', 'La cité de l\'Orgueil, sur le toit de la colonie.', 'Au sommet : le palais du comte Valère, qui sert d\'arène.'] },
  meubles:[ { d:'barricade', x:10, y:16, l:1, h:1, visible: ()=> !D.drapeaux.esc1, lire:['Une barricade du Consortium.'] },
            { d:'barricade', x:6, y:11, l:1, h:1, visible: ()=> !D.drapeaux.esc2, lire:['Une barricade du Consortium.'] },
            { d:'barricade', x:16, y:6, l:1, h:1, visible: ()=> !D.drapeaux.esc3, lire:['Une barricade du Consortium.'] } ],
  accessoires:[ ['sapin', 1, 1], ['sapin', 22, 1], ['sapin', 1, 20], ['sapin', 22, 20], ['lampadaireOr', 10, 5], ['lampadaireOr', 13, 5], ['fontaine', 18, 16] ],
  pnj:[
    escouade('esc1', 11, 16, 'bas', 'Escouade du Consortium', [['berserk', 42], ['artilleur', 42], ['geolier', 42]], ['Tu as passé le poste ? Pas nous.'], ['Le palais tombera ce soir.']),
    escouade('esc2', 7, 12, 'droite', 'Escouade du Consortium', [['provocateur', 42], ['sangsue', 42], ['detourneur', 43]], ['La place est à nous. Recule.'], ['…']),
    escouade('esc3', 15, 7, 'gauche', 'Escouade du Consortium', [['tellurique', 43], ['chef_de_guerre', 43]], ['Dernière ligne avant le palais. Tu ne passeras pas.'], ['…']),
    { id:'gardesPalais', x:11, y:5, coul:'soldat', dir:'bas', visible: ()=> !D.drapeaux.sable2, parler: ()=> escouades()
        ? ['Soldat : La Commandante t\'attend. Juste là.'] : ['Soldat : Le palais est encerclé. Personne n\'entre, personne ne sort.'] },
    { id:'sable2', x:10, y:6, coul:'sable', dir:'bas', visible: ()=> escouades() && !D.drapeaux.sable2, parler: ()=> combatSable() },
    { id:'kaelCime', x:12, y:6, coul:'kaelH', dir:'bas', visible: ()=> escouades() && !D.drapeaux.sable2 },
    { id:'kaelAllie', x:13, y:9, coul:'kael', dir:'bas', visible: ()=> !!D.drapeaux.sable2, parler: ()=> D.drapeaux.valere
        ? ['Kael : Six badges. Bon. Ça devient sérieux.', 'Kael : La dernière arène est à Festin, de l\'autre côté du col. Vandaar l\'a coupé, mais je connais un passage.', 'Kael : Repose-toi. Quand tu seras prêt, on y va. Ensemble, cette fois.']
        : ['Kael : J\'ai jeté leur manteau dans la neige. Il était trop blanc pour moi, de toute façon.', 'Kael : Va voir Valère. Il ne te remerciera pas. Il ne remercie jamais personne.'] },
    { id:'noble1', x:20, y:4, coul:'noble', dir:'bas', parler: ()=> D.drapeaux.sable2
        ? ['Nous aurions très bien pu repousser ces soldats nous-mêmes.', '… Enfin. Merci. Ne le répétez pas.']
        : ['Un siège ? À Hautecime ? Quelle vulgarité.', 'Le comte a refusé de demander des renforts. Nous sommes au-dessus de ça.'] },
    { id:'enfant6', x:5, y:18, coul:'milo', dir:'droite', bouge:[2, 1], parler: ['Mon père dit que le comte est trop fier pour avoir peur.', 'Moi, j\'ai peur. Ça doit vouloir dire que je ne suis pas noble.'] },
  ],
};
ZONES.centre6 = copieInterieur(ZONES.centre, { x:4, y:8, vers:'hautecime', ax:4, ay:12, dir:'bas' });
ZONES.centre6.pnj.push({ id:'cs6', x:1, y:5, coul:'anouk', dir:'droite', parler: ['Des blessés du siège, partout. Robots et gens.', 'Contre l\'Orgueil, la Colère : elle ne respecte rien, et surtout pas les titres.'] });
ZONES.boutique6 = copieInterieur(ZONES.boutique, { x:4, y:8, vers:'hautecime', ax:19, ay:12, dir:'bas' });
ZONES.boutique6.meubles.find(m=> m.d === 'comptoir').action = ()=> ouvrirBoutique(['supercapsule', 'superhuile', 'totalsoin', 'ether', 'rappel', 'ration', 'restes', 'griffeRapide', 'ct_eboulement', 'ct_lanceflamme']);
ZONES.maison6 = copieInterieur(ZONES.maison, { x:4, y:8, vers:'hautecime', ax:4, ay:18, dir:'bas' }, { nom:'Maison abandonnée',
  pnj:[{ id:'deserteur', x:6, y:3, coul:'deserteur', dir:'gauche', parler: ()=> queteDeserteur() }] });

async function combatSable(){
  await parle(['Sable : Encore toi. Tu es partout où je perds.', 'Sable : Kael. Finis-le-moi.', 'Kael ne bouge pas.', 'Kael : Non.',
    'Sable : Pardon ?', 'Kael : J\'ai vu les camions, sur la Route 5. Les robots vidés, empilés. Je ne me battrai plus pour ça.', 'Sable : Alors tu iras avec eux. Après lui.']);
  const ok = await combattre([['berserk', 44], ['tout_ou_rien', 44], ['geolier', 45], ['artilleur', 45], ['chef_de_guerre', 46]].map(([e, n])=> nouveauRobot(e, n)), { nom:'Commandante Sable', coul:'sable' });
  if (!ok){ await parle('Sable : Le siège continue. Reviens si tu oses.'); return; }
  D.drapeaux.sable2 = true; donner('argent', 6000); donner('totalsoin', 3); sauver(); majPersonnages();
  await parle(['Sable : … Repli général. Le palais n\'en vaut pas la peine.', 'Les soldats lèvent le siège. Sable lance un dernier regard à Kael.', 'Sable : La Directrice saura qui l\'a trahie.',
    'Kael enlève son manteau blanc et le laisse tomber dans la neige.', 'Kael : Qu\'elle le sache.', 'Tu reçois 6000 crédits et 3 Total Soins !']);
}

/* --- l'arène de Valère : un palais de glace --- */
const GLACE = [ '#.....M.....#', '#...........#', '#*****####**#', '#*****#**####', '#*#**#******#', '##***#******#', '#*********###', '#*#******#**#', '#*#*#*#*****#', '#**#********#', '#*#*********#', '#...........#', '#...........#', '######x######' ];
ZONES.arene6 = {
  nom:'Palais de Hautecime', bord:' ', musique:'ville', fond:'neige', apres: decorsVivants,
  plan:[ 'Y'.repeat(13), 'y'.repeat(13), ...GLACE.map(l=> l.replace(/#/g, 'o').replace(/[.M]/g, ';')) ],
  sorties:[ { x:6, y:16, vers:'hautecime', ax:11, ay:5, dir:'bas' } ],
  meubles:[ { d:'statueArene', x:1, y:2, l:1, h:1, lire: ()=> ['PALAIS DE HAUTECIME', 'Champion : le comte Valère.' + (D.drapeaux.valere ? ' Vainqueur : toi !' : ''), 'Sur la glace, on ne s\'arrête que contre un obstacle.'] },
            { d:'statueArene', x:11, y:2, l:1, h:1, lire:['Une statue de Valère. Plus grande que nature. Évidemment.'] } ],
  pnj:[
    { id:'majordome', x:2, y:14, coul:'noble', dir:'droite', parler: ['Majordome : Monsieur le comte vous recevra… s\'il le juge utile.', 'La glace, c\'est son idée. « Celui qui veut me voir doit savoir où il va. »'] },
    { id:'courtisan', x:10, y:3, coul:'noble', dir:'gauche', vue:2, dresseur:{ nom:'Courtisan Aldric', drapeau:'aldric',
        avant:['On ne parle pas au comte sans être présenté. Par moi.'], perdu:['Très bien… je vous présente.'], gain:{ argent:4000 },
        apres:['Le comte envoie toujours son Souverain en dernier. Il trouve ça… approprié.'], robots:[['capitaine', 43], ['miroitier', 43], ['garde_royale', 44]] } },
    { id:'valere', x:6, y:2, coul:'valere', dir:'bas', dresseur:{ nom:'Comte Valère', drapeau:'valere',
        avant:['Le comte Valère, champion de Hautecime.', 'On me dit que tu as chassé le Consortium de ma ville. Je n\'avais rien demandé.', 'Mais puisque tu es là, autant te montrer ce que vaut un vrai champion.'],
        perdu:['… Personne ne m\'avait battu dans ce palais.', 'Prends le Badge Cime. Et… merci. Pour la ville. Ne le répète à personne.'], gain:{ argent:8000, supercapsule:5, ct_plaquage:1 },
        apres:['Mon cristal pur est intact. Tu as sauvé la fierté de cette ville, et la mienne avec.', 'Vandaar n\'en a qu\'un. Elle va frapper la dernière arène : Festin, la cité de la Gourmandise, derrière le col.'],
        robots:[['sentence', 44], ['garde_royale', 45], ['plein_regime', 45], ['souverain', 47]],
        ensuite: async ()=>{ D.drapeaux.festin = true; sauver(); await parle(['En sortant, Kael t\'attend sur la place. Il a l\'air d\'avoir un plan.']); } } },
  ],
};

/* =========================== LES QUÊTES =========================== */
async function queteAnouk(){
  if (D.drapeaux.anoukFini){ await parle(['Anouk : Avec ma corde, je peux de nouveau guider les gens jusqu\'en haut.', 'Merci, petit. La montagne s\'en souviendra.']); return; }
  if (D.sac.corde){ delete D.sac.corde; D.drapeaux.anoukFini = true; donner('totalsoin', 3); donner('superhuile', 3); sauver(); sfx('soin');
    await parle(['Anouk : Ma corde ! Tu as glissé jusqu\'à elle ?', 'Anouk : Prends ça. Pour la route : 3 Total Soins et 3 Super-Huiles.', 'Tu reçois 3 Total Soins et 3 Super-Huiles !']); return; }
  await parle(['Anouk : J\'ai lâché ma corde sur l\'étang gelé, là-haut à droite.', 'Anouk : Sur la glace, tu glisses tout droit jusqu\'à ce que quelque chose t\'arrête. La corde elle-même t\'arrêtera.', 'Anouk : Choisis bien d\'où tu pars.']);
}
async function queteDeserteur(){
  if (D.drapeaux.deserteurFini){ await parle(['Ancien soldat : Je rentre chez moi dès que le col rouvre. Bonne chance contre elle.']); return; }
  if (D.sac.ration){ D.sac.ration--; if (!D.sac.ration) delete D.sac.ration; D.drapeaux.deserteurFini = true; donner('argent', 5000); donner('ct_eboulement', 1); sauver(); sfx('soin');
    await parle(['Ancien soldat : Un repas chaud… Merci.', 'Ancien soldat : Écoute. La Citadelle de Vandaar est au-delà de Festin. Elle y a construit une machine : la Couronne.',
      'Ancien soldat : Avec sept cristaux purs, elle dit qu\'elle chauffera la colonie pour cent ans. Mais elle doit vider tous les robots de la colonie pour la faire tourner.',
      'Ancien soldat : C\'est pour ça que j\'ai déserté. Prends ça, je n\'en ai plus besoin.', 'Tu reçois 5000 crédits et une CT Décret !']); return; }
  await parle(['Un soldat du Consortium, sans casque, caché dans une maison vide.', 'Ancien soldat : Ne crie pas. J\'ai déserté pendant le siège.', 'Ancien soldat : Je n\'ai rien mangé depuis deux jours. La boutique vend des rations…']);
}

/* =========================== LES BÂTIMENTS DE HAUTECIME =========================== */
Object.assign(VARIANTES_HD, {
  centreCime:   ['centre', (s)=> dorer(s, '#d0e0ff', 0.4)],
  boutiqueCime: ['boutique', (s)=> dorer(s, '#d0e0ff', 0.4)],
  maisonCime:   ['maison', (s)=> dorer(s, '#c0d0f0', 0.45)],
  areneCime:    ['arene', (s)=> dorer(s, '#f0e8c0', 0.6)],
});
(function relancerCime(){ let reste = 0; for (const [cle, [src, f]] of Object.entries(VARIANTES_HD)){ if (DECOR_HD[cle]) continue; if (DECOR_HD[src]) DECOR_HD[cle] = f(DECOR_HD[src]); else reste++; } if (reste) setTimeout(relancerCime, 400); })();
