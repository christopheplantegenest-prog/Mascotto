
/* =====================================================================================
   LA SUITE : CT et CS (Éclate-Roc), le rocher de la grotte, la Route 3, Port-Galet,
   sa deuxième arène (Eau) et la Super Canne.
   ===================================================================================== */
ATTAQUES.eclateroc = { nom:'Éclate-Roc', type:'Roche', puis:60, prec:100, pp:15 };
/* CT : une seule utilisation ; CS : réutilisable, et sert aussi hors combat */
Object.assign(OBJETS, {
  cs_eclateroc: { nom:'CS Éclate-Roc', aide:'Apprend Éclate-Roc (brise les gros rochers). Réutilisable.', ct:'eclateroc', cs:true, types:['Roche','Métal','Feu','Eau','Neutre','Plante'] },
  ct_plaquage:  { nom:'CT Plaquage', aide:'Apprend Plaquage (Neutre, 60). Tous les robots.', ct:'plaquage', types:'tous' },
  ct_eclair:    { nom:'CT Éclair', aide:'Apprend Éclair (Élec, 55). Robots Élec, Métal, Vol.', ct:'eclair', types:['Élec','Métal','Vol'] },
  ct_lanceflamme:{ nom:'CT Lance-Flamme', aide:'Apprend Lance-Flamme (Feu, 85). Robots Feu, Métal, Roche.', ct:'lanceflamme', types:['Feu','Métal','Roche'] },
  ct_hydrocanon:{ nom:'CT Hydrocanon', aide:'Apprend Hydrocanon (Eau, 90). Robots Eau, Plante, Roche.', ct:'hydrocanon', types:['Eau','Plante','Roche'] },
  ct_aeropique: { nom:'CT Aéropique', aide:'Apprend Aéropique (Vol, 60). Robots Vol, Élec, Plante.', ct:'aeropique', types:['Vol','Élec','Plante'] },
  ct_eboulement:{ nom:'CT Éboulement', aide:'Apprend Éboulement (Roche, 75). Robots Roche, Métal, Feu.', ct:'eboulement', types:['Roche','Métal','Feu'] },
  supercanne:   { nom:'Super Canne', aide:'Pêche des robots plus forts, dans les eaux profondes.', cle:true },
});
function peutApprendre(r, ob){ return ob.types === 'tous' || ob.types.includes(ESPECES[r.esp].type); }
async function utiliserCT(quoi){
  const ob = OBJETS[quoi];
  const i = await demander(D.equipe.map(r=> ({ html: ligneRobot(r), off: estOeuf(r) || !peutApprendre(r, ob) || r.att.includes(ob.ct) })), { large:true, haut:true, titre:'Apprendre ' + ATTAQUES[ob.ct].nom + ' à qui ?' });
  if (i < 0) return;
  const r = D.equipe[i], avant = r.att.slice();
  await apprendre(r, ob.ct);
  if (!ob.cs && r.att.includes(ob.ct) && !avant.includes(ob.ct)){ D.sac[quoi]--; }
  sauver();
}

/* --- Volta donne la CS Éclate-Roc (aussi après coup, pour les parties déjà avancées) --- */
(function(){
  const volta = ZONES.arene.pnj.find(p=> p.id === 'volta').dresseur;
  volta.gain.cs_eclateroc = 1;
  volta.cadeauApres = async ()=>{
    if (D.sac.cs_eclateroc) return;
    D.sac.cs_eclateroc = 1; sauver(); sfx('ramasse');
    await parle(['Volta : Ah, j\'oubliais ! Prends ceci.', 'Tu reçois la CS Éclate-Roc !', 'Apprends-la à un robot : il pourra briser les gros rochers, même hors combat.']);
  };
  volta.apres = volta.apres.concat(['Éclate-Roc brise le rocher de la Grotte Grondante. Derrière, il y a la mer… et Port-Galet.']);
})();

/* --- le rocher de la grotte, et le passage vers la Route 3 --- */
ZONES.grotte.plan[3] = 'gggggggggggRRg~~~~~~gR';
ZONES.grotte.sorties.push({ x:-1, y:3, vers:'route3', ax:25, ay:5, dir:'gauche' });
ZONES.grotte.meubles = [{ d:'grosRocher', x:1, y:3, l:2, h:2, visible: ()=> !D.drapeaux.rocherBrise, action: briserRocher }];
async function briserRocher(){
  const r = D.equipe.find(x=> x.att.includes('eclateroc'));
  if (!r){ await parle(['Un énorme rocher bloque un passage.', D.sac.cs_eclateroc ? 'Un robot qui connaît Éclate-Roc pourrait le briser.' : 'Il faudrait une technique spéciale pour le briser…']); return; }
  if (await question('Un énorme rocher. ' + nomR(r) + ' peut utiliser Éclate-Roc. On y va ?') !== 0) return;
  await parle(nomR(r) + ' utilise Éclate-Roc !');
  sfx('coupFort');
  const f = document.getElementById('flash'); for (let i = 0; i < 3; i++){ f.style.opacity = '0.7'; await attendre(70); f.style.opacity = '0'; await attendre(70); }
  D.drapeaux.rocherBrise = true; sauver();
  await parle('Le rocher vole en éclats ! Un passage s\'ouvre vers l\'ouest.');
}

COUL.marine  = { peau:'#c88a60', peau2:'#a86a40', cheveux:'#2860c0', casquette:'#2860c0', visiere:'#1840a0', blanc:'#2860c0', haut:'#40b0e0', haut2:'#2888c0', pantalon:'#f0f0f0', chaussure:'#2860c0' };
COUL.loic    = { peau:'#e0a878', peau2:'#c08858', cheveux:'#f0f0f0', casquette:'#ffffff', visiere:'#202838', blanc:'#ffffff', haut:'#283868', haut2:'#182850', pantalon:'#283868', chaussure:'#202020' };
COUL.nageur  = { peau:'#e8b088', peau2:'#c89070', cheveux:'#e0a030', casquette:'#e0a030', visiere:'#c08020', blanc:'#e0a030', haut:'#f0c8a0', haut2:'#d8a880', pantalon:'#3080e0', chaussure:'#e8b088' };

ZONES.route3 = {
  nom:'Route 3', bord:'T', exterieur:true, musique:'route',
  plan:[
    'TTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T..""""""""..,........~~~T',
    'T.."""""""".o.....o...~~~T',
    'T..""""""""..............T',
    '==========================',
    'T...........P............T',
    'T.......,.....""""""""...T',
    'T.~~~~~.......""""""""...T',
    'T.~~~~~..o....""""""""...T',
    'T.~~~~~..................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  sorties:[ { x:26, y:5, vers:'grotte', ax:0, ay:3, dir:'droite' }, { x:-1, y:5, vers:'port', ax:25, ay:9, dir:'gauche' } ],
  panneaux:{ '12,6':['ROUTE 3', 'Ouest : Port-Galet. Est : Grotte Grondante.'] },
  accessoires:[ ['arbreBaies', 20, 3, 'baie-route3'], ['buisson', 16, 3], ['sapin', 4, 6], ['rocher', 22, 9] ],
  objets:[ { id:'r3-ct', x:24, y:9, quoi:'ct_eboulement', n:1 } ],
  caches:[ { id:'r3-cache', x:1, y:4, quoi:'superhuile', n:2 } ],
  rencontres:{ taux:0.1, liste:[['copieur',16,19,30],['endormeuse',17,19,25],['bruleur',16,18,25],['sangsue',16,18,20]],
               nuit:[['nuit_de_folie',17,19,30],['endormeuse',17,19,30],['copieur',16,19,25],['chapardeur',17,19,15]] },
  peche:[['tempo', 16, 19, 80], ['endormeur', 20, 21, 20]],
  pnj:[
    { id:'pecheur3', x:7, y:7, coul:'loic', dir:'bas', vue:2, dresseur:{ nom:'Pêcheur Gilles', drapeau:'gilles',
        avant:['Tu as fait fuir mon poisson ! Tu vas me le payer !'], perdu:['Bon… la pêche, c\'est mieux.'], gain:{ argent:800 },
        apres:['Avec une Super Canne, on attrape des robots bien plus forts.'], robots:[['tempo',18],['tempo',18],['endormeur',20]] } },
    { id:'nageuse3', x:17, y:6, coul:'nageur', dir:'haut', vue:1, dresseur:{ nom:'Nageuse Léna', drapeau:'lena',
        avant:['Je m\'entraîne pour l\'arène de Port-Galet ! Combat ?'], perdu:['Tu nages mieux que moi…'], gain:{ argent:800 },
        apres:['Marine, la championne, joue la Paresse : elle endort, ralentit, contrôle. L\'Avarice la dérange.'], robots:[['tempo',19],['copieur',19]] } },
  ],
};

ZONES.port = {
  nom:'Port-Galet', bord:'T', exterieur:true, musique:'ville', entree: entreePort,
  plan:[
    'TTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T........................T',
    'T.,....................,.T',
    'T........................T',
    'T........................T',
    'T........................T',
    'T........................T',
    'T........................T',
    'T.....P..................T',
    'T.========================',
    'T...........=............T',
    'T...........=............T',
    'T...........=............T',
    'T...........=............T',
    'T.,.........=..........,.T',
    'T...........=............T',
    'T..........===...........T',
    'T~~~~~~~~~~===~~~~~~~~~~~T',
    'T~~~~~~~~~~===~~~~~~~~~~~T',
    'T~~~~~~~~~~===~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~T',
  ],
  batiments:[ { x:2, y:4, cases:5, porte:2, vers:'centre2', ax:4, ay:7, toit:['#e04858','#b03040','#ff8090'] },
              { x:8, y:4, cases:5, porte:2, vers:'boutique2', ax:4, ay:7, toit:['#3a9a60','#287040','#70d090'] },
              { x:15, y:2, cases:7, porte:3, vers:'arene2', ax:5, ay:11, toit:['#3080d0','#1858a0','#70b0f0'], labo:true },
              { x:17, y:11, cases:5, porte:2, vers:'maisonPecheur', ax:4, ay:7, toit:['#6a8090','#4a6070','#a0b0c0'] } ],
  sorties:[ { x:26, y:9, vers:'route3', ax:0, ay:5, dir:'droite' } ],
  panneaux:{ '6,8':['PORT-GALET', 'La ville des marins. Arène au nord-est, maison du pêcheur au sud.'] },
  accessoires:[ ['lampadaire', 11, 10], ['lampadaire', 13, 10], ['lampadaire', 11, 15], ['lampadaire', 13, 15], ['fontaine', 4, 12], ['sapin', 1, 1], ['sapin', 24, 1], ['buisson', 7, 13], ['arbreBaies', 23, 14, 'baie-port'] ],
  objets:[ { id:'p-ct', x:24, y:7, quoi:'ct_plaquage', n:1 } ],
  caches:[ { id:'p-cache', x:2, y:15, quoi:'rappel', n:1 } ],
  peche:[['tempo', 18, 22, 70], ['endormeur', 22, 24, 30]],
  pnj:[
    { id:'loic', x:12, y:16, coul:'loic', dir:'bas', parler: ()=> ['Capitaine Loïc : Bienvenue à Port-Galet, moussaillon !', 'Mon bateau part bientôt vers d\'autres îles… mais pas encore. Reviens plus tard !'] },
    { id:'enfantPort', x:6, y:11, coul:'lou', dir:'droite', bouge:[2,2], parler: ()=> D.drapeaux.marine ? ['Tu as battu Marine ?! Personne n\'y arrive jamais !'] : ['L\'arène de Marine est pleine d\'eau ! Il faut slalomer entre les bassins.'] },
    { id:'marchandPort', x:20, y:7, coul:'marchand', dir:'gauche', parler: ()=> ['La boutique d\'ici vend des CT. Une CT apprend une attaque à un robot, mais elle ne sert qu\'une fois !'] },
  ],
};
/* intérieurs de Port-Galet : mêmes pièces que Ville-Haute, sorties vers le port */
function copieInterieur(src, sortie, extra){
  const z = JSON.parse(JSON.stringify({ plan:src.plan, nom:src.nom, bord:src.bord }));
  return Object.assign(z, { musique:src.musique, meubles:(src.meubles || []).map(m=> Object.assign({}, m)), pnj:(src.pnj || []).map(p=> Object.assign({}, p)), sorties:[sortie] }, extra || {});
}
ZONES.centre2 = copieInterieur(ZONES.centre, { x:4, y:8, vers:'port', ax:4, ay:8, dir:'bas' });
ZONES.boutique2 = copieInterieur(ZONES.boutique, { x:4, y:8, vers:'port', ax:10, ay:8, dir:'bas' });
ZONES.boutique2.meubles.find(m=> m.d === 'comptoir').action = ()=> ouvrirBoutique(['capsule','supercapsule','huile','superhuile','totalsoin','ether','rappel','ct_eclair','ct_lanceflamme','ct_hydrocanon','ct_aeropique']);
Object.assign(PRIX, { ct_eclair:1500, ct_lanceflamme:2500, ct_hydrocanon:2500, ct_aeropique:1500 });
ZONES.maisonPecheur = copieInterieur(ZONES.maison, { x:4, y:8, vers:'port', ax:19, ay:15, dir:'bas' }, {
  nom:'Maison du pêcheur',
  pnj:[{ id:'vieuxPecheur', x:6, y:3, coul:'gaston', dir:'gauche', parler: async ()=>{
    if (D.sac.supercanne){ await parle(['Les gros Endormeur vivent au bout du ponton. Bonne pêche !']); return; }
    if (!D.sac.canne){ await parle(['Tu n\'as même pas de canne ? Va voir Gaston, à Bourg-des-Pins.']); return; }
    await parle(['Une vieille canne ? Pfff. Avec ça, tu n\'attraperas que du menu fretin.', 'Tiens, prends ma Super Canne !']);
    D.sac.supercanne = 1; sauver(); sfx('ramasse');
    await parle(['Tu reçois la Super Canne !', 'Les robots pêchés sont plus forts, et les Endormeur plus fréquents.']); } }],
});
ZONES.maisonPecheur.meubles = ZONES.maisonPecheur.meubles.filter(m=> m.d !== 'lit');
ZONES.arene2 = {
  nom:'Arène de Port-Galet', bord:' ', musique:'ville',
  plan:[ 'VVVVVVVVVVV', 'vvvvvvvvvvv', '-----------', '-~~~---~~~-', '-~~~---~~~-', '-----------', '--~~~-~~~--', '--~~~-~~~--', '-----------', '-----------', '-----------', '-----x-----' ],
  sorties:[ { x:5, y:12, vers:'port', ax:18, ay:6, dir:'bas' } ],
  meubles:[ { d:'statueArene', x:1, y:2, l:1, h:1, lire: ()=> ['ARÈNE DE PORT-GALET', 'Championne : Marine.' + (D.drapeaux.marine ? ' Vainqueur : toi !' : '')] },
            { d:'statueArene', x:9, y:2, l:1, h:1, lire: ()=> ['ARÈNE DE PORT-GALET', 'Championne : Marine.' + (D.drapeaux.marine ? ' Vainqueur : toi !' : '')] },
            { d:'plante', x:0, y:10, l:1, h:1 }, { d:'plante', x:10, y:10, l:1, h:1 } ],
  peche:[['tempo', 20, 22, 60], ['endormeur', 22, 24, 40]],
  pnj:[
    { id:'nageur1', x:0, y:5, coul:'nageur', dir:'droite', vue:4, dresseur:{ nom:'Nageur Théo', drapeau:'theo',
        avant:['Plouf ! On ne passe pas sans se mouiller !'], perdu:['Je bois la tasse…'], gain:{ argent:900 },
        apres:['Marine envoie son Endormeur en dernier. Il frappe fort.'], robots:[['tempo',21],['tempo',22]] } },
    { id:'nageur2', x:10, y:8, coul:'nageur', dir:'gauche', vue:4, dresseur:{ nom:'Nageuse Sara', drapeau:'sara',
        avant:['Tu as l\'air sec. Ça va changer !'], perdu:['Bravo, tu flottes bien.'], gain:{ argent:900 },
        apres:['Un bon robot de l\'Avarice, et c\'est gagné d\'avance… ou presque.'], robots:[['endormeuse',22],['endormeur',22]] } },
    { id:'marine', x:5, y:2, coul:'marine', dir:'bas', dresseur:{ nom:'Marine', drapeau:'marine',
        avant:['Je suis Marine, championne de Port-Galet.', 'Mes robots sont calmes comme la mer… et dangereux comme la tempête. Prêt ?'],
        perdu:['La marée a tourné…', 'Tu mérites le Badge Torpeur !'], gain:{ argent:2500, supercapsule:5, ct_hydrocanon:1 },
        apres:['Le Badge Torpeur prouve que tu sais garder ton calme.', 'Le Capitaine Loïc, au bout du ponton, peut t\'emmener plus loin.'],
        robots:[['tempo',23],['endormeuse',23],['endormeur',26]] } },
  ],
};
/* Kael t'attend à l'entrée de Port-Galet (après ton premier badge) */
async function entreePort(){
  if (!D.drapeaux.kael1 || D.drapeaux.kael4 || !D.drapeaux.volta) return;
  const sien = EVOLUE[CONTRE[D.drapeaux.starter] || 'duelliste'];
  const k = await kaelArrive(joueur.cx - 4, joueur.cy, 'droite', 3);
  joueur.dir = 'gauche';
  await duelKael(4, [['miroir', 22], ['endormeur', 22], ['garde_royale', 23], [sien, 25]],
    ['Kael : Te revoilà. J\'ai traversé la grotte avant toi, tu sais.', 'Mon équipe est complète maintenant. Cette fois, tu ne m\'échapperas pas !'],
    ['Kael : … Encore ?!', 'Je vais m\'entraîner jour et nuit. La prochaine fois sera la bonne.'], ['Kael : Ha ! Je suis enfin devant toi.'], 2000);
  if (zone.id === 'port') kaelPart(k);
}
ORDRE_DEX.length;   // (rien à ajouter au Robodex : les robots de Port-Galet existent déjà)
