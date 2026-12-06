
/* =====================================================================================
   LE GRAND AJOUT « OR ET ARGENT » : 4 nouveaux types de robots (Feu, Eau, Roche, Vol),
   brûlure et confusion, la pêche, les robots brillants, la Route 2 et la Grotte Grondante.
   ===================================================================================== */
Object.assign(ATTAQUES, {
  flammeche:  { nom:'Flammèche', type:'Feu', puis:40, prec:100, statut:['brulure',0.1] },
  lanceflamme:{ nom:'Lance-Flamme', type:'Feu', puis:85, prec:90, statut:['brulure',0.15] },
  feufollet:  { nom:'Feu Follet', type:'Feu', puis:0, prec:85, statut:['brulure',1] },
  bulles:     { nom:'Bulles', type:'Eau', puis:40, prec:100 },
  jetdeau:    { nom:'Jet d\'eau', type:'Eau', puis:55, prec:100 },
  hydrocanon: { nom:'Hydrocanon', type:'Eau', puis:90, prec:80 },
  jetpierres: { nom:'Jet-Pierres', type:'Roche', puis:50, prec:90 },
  eboulement: { nom:'Éboulement', type:'Roche', puis:75, prec:90 },
  carapace:   { nom:'Carapace', type:'Roche', puis:0, prec:100, soi:['def',1] },
  picpic:     { nom:'Picpic', type:'Vol', puis:35, prec:100 },
  tornade:    { nom:'Tornade', type:'Vol', puis:40, prec:100, statut:['confusion',0.2] },
  aeropique:  { nom:'Aéropique', type:'Vol', puis:60, prec:100 },
  ondefolie:  { nom:'Onde Folie', type:'Neutre', puis:0, prec:100, statut:['confusion',1] },
  hate:       { nom:'Hâte', type:'Vol', puis:0, prec:100, soi:['vit',2] },
});
['flammeche','lanceflamme','feufollet','bulles','jetdeau','hydrocanon','jetpierres','eboulement','carapace','picpic','tornade','aeropique','ondefolie','hate']
  .forEach(k=>{ const a = ATTAQUES[k]; a.pp = a.puis === 0 ? 20 : a.puis <= 40 ? 30 : a.puis <= 65 ? 15 : 8; });
NOMS_STATUTS.brulure = 'brûlé'; COURTS_STATUTS.brulure = 'BRU';
NOMS_STATUTS.confusion = 'confus';


Object.assign(OBJETS, {
  canne: { nom:'Canne à pêche', aide:'Touche l\'eau pour pêcher.', cle:true },
});
COUL.pyro    = { peau:'#e8b088', peau2:'#c89070', cheveux:'#202020', casquette:'#e05020', visiere:'#a03010', blanc:'#ffffff', haut:'#f08030', haut2:'#c05818', pantalon:'#383838', chaussure:'#202020' };
COUL.hector  = { peau:'#d09870', peau2:'#b07850', cheveux:'#5a3a20', casquette:'#6a8a40', visiere:'#4a6a28', blanc:'#ffffff', haut:'#8a6a40', haut2:'#6a4a28', pantalon:'#505868', chaussure:'#302018' };
COUL.aviatrice = { peau:'#f8c8a0', peau2:'#e0a080', cheveux:'#f0f0f0', casquette:'#5080e0', visiere:'#3060c0', blanc:'#ffffff', haut:'#e0e8f8', haut2:'#a0b0d0', pantalon:'#5080e0', chaussure:'#ffffff' };

/* --- Gaston donne la canne à pêche --- */
ZONES.bourg.pnj.find(p=> p.id === 'gaston').parler = async ()=>{
  if (!D.sac.canne){
    await parle(['Ah, l\'étang… Quand j\'étais jeune, on y pêchait des robots aquatiques.', 'Tiens, prends ma vieille canne à pêche. Moi, je n\'y vois plus assez.']);
    D.sac.canne = 1; sauver(); sfx('ramasse');
    await parle(['Tu reçois la Canne à pêche !', 'Approche-toi de l\'eau et touche-la pour lancer ta ligne.']);
    return;
  }
  await parle(['Ça mord ? Les robots de la Paresse aiment les étangs calmes.', 'Certains ne sortent que dans les eaux profondes, loin d\'ici…']);
};
/* --- pêche : quels robots dans quelle eau --- */
ZONES.bourg.peche = [['tempo', 4, 7, 100]];
ZONES.route1.peche = [['tempo', 6, 9, 100]];
ZONES.foret.peche = [['tempo', 8, 11, 100]];
ZONES.ville.peche = [['tempo', 11, 14, 85], ['endormeur', 16, 17, 15]];

/* --- les dresseurs regardent devant eux : s'ils te voient, ils viennent te défier --- */
ZONES.route1.pnj.find(p=> p.id === 'leo').vue = 3;
ZONES.ville.pnj.find(p=> p.id === 'nina').vue = 3;
ZONES.arene.pnj.find(p=> p.id === 'eleve1').vue = 3;
ZONES.arene.pnj.find(p=> p.id === 'eleve2').vue = 3;

/* --- Ville-Haute s'ouvre vers l'est : la Route 2 --- */
ZONES.ville.plan[14] = 'TT...===================';
ZONES.ville.sorties.push({ x:24, y:14, vers:'route2', ax:0, ay:6, dir:'droite' });
ZONES.ville.panneaux['20,8'] = ['VILLE-HAUTE', 'Arène au nord. Soin à gauche, boutique à droite. Route 2 à l\'est.'];

ZONES.route2 = {
  nom:'Route 2', bord:'T', exterieur:true, musique:'route',
  plan:[
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T.""""""""...T..............TT',
    'T."""""""".,................TT',
    'T."""""""".......,..........TT',
    'T.""""""""..................TT',
    'T...........................TT',
    '==========================..TT',
    'T..P........................TT',
    'T...""""""""".......,.......TT',
    'T...""""""o""..."""""""..~~~TT',
    'TT..""""""""".T.""""""".~~~~TT',
    'TT..""""""""".T.""""""".~~~.TT',
    'T..o....,......."""""""o....TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  batiments:[ { x:23, y:2, cases:5, porte:2, vers:'grotte', ax:10, ay:14, grotte:true } ],
  sorties:[ { x:-1, y:6, vers:'ville', ax:23, ay:14, dir:'gauche' } ],
  panneaux:{ '3,7':['ROUTE 2', 'À l\'est : la Grotte Grondante. Attention aux éboulements.'] },
  accessoires:[ ['arbreBaies', 15, 2, 'baie-route2b'], ['sapin', 21, 2], ['buisson', 14, 5], ['rocher', 26, 12], ['grandArbre', 16, 2] ],
  objets:[ { id:'r2-sc', x:26, y:8, quoi:'supercapsule', n:1 } ],
  caches:[ { id:'r2-cache', x:2, y:12, quoi:'ether', n:1 } ],
  rencontres:{ taux:0.1, liste:[['bruleur',12,15,35],['copieur',12,15,35],['chapardeur',13,15,15],['sangsue',13,15,15]],
               nuit:[['copieur',13,16,35],['endormeuse',13,16,30],['bruleur',12,15,20],['nuit_de_folie',14,16,15]] },
  peche:[['tempo', 12, 15, 85], ['endormeur', 17, 18, 15]],
  pnj:[
    { id:'pyro', x:12, y:5, coul:'pyro', dir:'bas', vue:3, dresseur:{ nom:'Cracheur Pyro', drapeau:'pyro',
        avant:['Ma Colère va tout réduire en cendres !'], perdu:['Pfff… Éteint.'], gain:{ argent:500 },
        apres:['La Colère craint la Gourmandise. Tout le monde le sait… sauf moi, apparemment.'], robots:[['bruleur',14],['bruleur',15]] } },
    { id:'aviatrice', x:19, y:7, coul:'aviatrice', dir:'haut', vue:2, dresseur:{ nom:'Aviatrice Zoé', drapeau:'zoe',
        avant:['Tu marches sur MA route. On décolle ?'], perdu:['Atterrissage forcé…'], gain:{ argent:550 },
        apres:['Mes robots de l\'Envie volent tout… sauf face à l\'Orgueil.'], robots:[['copieur',14],['endormeuse',15]] } },
    { id:'hector2', x:21, y:4, coul:'hector', dir:'bas', parler: ()=> ['La Grotte Grondante est pleine de robots de l\'Orgueil et de la Paresse.', 'Au fond, un énorme rocher bloque un passage… Personne ne sait ce qu\'il y a derrière.'] },
  ],
};
ZONES.grotte = {
  nom:'Grotte Grondante', bord:'R', obscur:true, musique:'grotte', partout:true,
  plan:[
    'RRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRR',
    'RRRRgggggggRRg~~~~~~gR',
    'RggggggggggRRg~~~~~~gR',
    'RggggRRggggRRg~~~~~~gR',
    'RggggRRggggRRg~~~~~~gR',
    'RggogRRggggRRggggggggR',
    'RggggRRggggggggggggggR',
    'RggggRRggoggggggRRRggR',
    'RggggRRggggggggRRRgggR',
    'RggggggggggggggRRRgggR',
    'RgggggggRRgggggggggggR',
    'RgogggggRRgggoggggoggR',
    'RgggggggRRgggggggggggR',
    'RgggggggggxxgggggggggR',
    'RRRRRRRRRRRRRRRRRRRRRR',
  ],
  sorties:[ { x:10, y:15, vers:'route2', ax:25, ay:6, dir:'bas' }, { x:11, y:15, vers:'route2', ax:25, ay:6, dir:'bas' } ],
  meubles:[ { d:'grosRocher', x:1, y:3, l:2, h:2, lire:['Un énorme rocher bloque un passage.', 'Il faudrait une technique spéciale pour le briser… (la suite, plus tard !)'] } ],
  objets:[ { id:'g-sc', x:20, y:2, quoi:'supercapsule', n:2 }, { id:'g-rappel', x:20, y:13, quoi:'rappel', n:1 } ],
  caches:[ { id:'g-cache', x:1, y:13, quoi:'superhuile', n:2 } ],
  rencontres:{ taux:0.07, liste:[['brute',13,16,50],['assecheur',13,15,25],['tirelire',14,16,15],['garde_royale',18,19,10]] },
  peche:[['tempo', 14, 17, 80], ['endormeur', 18, 20, 20]],
  pnj:[
    { id:'hector', x:7, y:10, coul:'hector', dir:'droite', vue:4, dresseur:{ nom:'Montagnard Hector', drapeau:'hector',
        avant:['Ho ho ! Un visiteur ! Mes robots sont durs comme le roc !'], perdu:['Ho ho… Tu les as concassés !'], gain:{ argent:700, ether:1 },
        apres:['L\'Orgueil tombe devant la Colère. Retiens bien ça.'], robots:[['brute',15],['brute',16],['coffre_fort',17]] } },
  ],
};
ZONES.bourg.musique = 'bourg'; ZONES.maison.musique = 'maison'; ZONES.labo.musique = 'maison'; ZONES.route1.musique = 'route';
ZONES.foret.musique = 'foret'; ZONES.ville.musique = 'ville'; ZONES.centre.musique = 'centre'; ZONES.boutique.musique = 'centre'; ZONES.arene.musique = 'ville';
PRIX.supercapsule = 180;
