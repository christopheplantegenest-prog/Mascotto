
/* =====================================================================================
   CHAPITRE 3 — LE CONSORTIUM ET AURUM, LA CITÉ DE L'AVARICE
   Une colonie qui tourne aux cristaux de péché. Le Consortium Halcyon les arrache aux robots
   (« la moisson ») : un robot vidé de son cristal devient une coque vide. La Directrice Vandaar
   prépare le Projet Couronne : réunir sept cristaux purs, un par péché, gardés par les arènes.
   ===================================================================================== */
COUL.extracteur = { peau:'#e8c0a0', peau2:'#c89878', cheveux:'#202028', casquette:'#202028', visiere:'#e03040', blanc:'#e03040', haut:'#24242c', haut2:'#c02838', pantalon:'#18181e', chaussure:'#30303a' };
COUL.extractrice = { peau:'#d8a880', peau2:'#b88860', cheveux:'#e8e8f0', casquette:'#202028', visiere:'#e03040', blanc:'#e03040', haut:'#24242c', haut2:'#c02838', pantalon:'#18181e', chaussure:'#30303a' };
COUL.corvin = { peau:'#f0d0b0', peau2:'#d0a888', cheveux:'#b8b8c0', casquette:'#40404c', visiere:'#e03040', blanc:'#c0c4d0', haut:'#4a4c58', haut2:'#c02838', pantalon:'#2a2a32', chaussure:'#18181e' };
COUL.orsolya = { peau:'#c88a60', peau2:'#a86a40', cheveux:'#f0d070', casquette:'#f0d070', visiere:'#d0a020', blanc:'#ffffff', haut:'#f4f0e4', haut2:'#d0a020', pantalon:'#2a2a32', chaussure:'#d0a020' };
COUL.courtier = { peau:'#f0c8a0', peau2:'#d0a880', cheveux:'#3a2a1a', casquette:'#3a2a1a', visiere:'#202028', blanc:'#ffffff', haut:'#2e3a5a', haut2:'#d0a020', pantalon:'#22283a', chaussure:'#18181e' };
COUL.vandaar = { peau:'#f4dcc8', peau2:'#d8b8a0', cheveux:'#18181e', casquette:'#18181e', visiere:'#e03040', blanc:'#e8e8f0', haut:'#e8e8f0', haut2:'#c02838', pantalon:'#24242c', chaussure:'#18181e' };

/* les badges sont rangés dans l'ordre du voyage */
const BADGES = [['volta', 'Badge Frisson'], ['marine', 'Badge Torpeur'], ['orsolya', 'Badge Lingot']];
async function carteDresseur(){
  const badges = BADGES.filter(([d])=> D.drapeaux[d]).map(([, n])=> n).join(', ') || 'aucun';
  const pris = ORDRE_DEX.filter(e=> (D.capt || {})[e]).length;
  await parle(['CARTE DE DRESSEUR', 'Crédits : ' + (D.argent || 0) + ' · Robodex : ' + pris + ' attrapés.', 'Badges : ' + badges + '.']);
}

/* --- Port-Galet : les Extracteurs occupent le ponton --- */
const extracteursPartis = ()=> D.drapeaux.extA && D.drapeaux.extB;
ZONES.port.pnj.push(
  { id:'extA', x:11, y:13, coul:'extracteur', dir:'droite', vue:2, visible: ()=> !extracteursPartis(), dresseur:{ nom:'Extracteur', drapeau:'extA',
      avant:['Circulez. Opération du Consortium Halcyon.', 'Tu veux voir ce qu\'on fait aux robots qui posent des questions ?'],
      perdu:['Tch… Ton robot a encore tout son cristal. Pour l\'instant.'], gain:{ argent:1200 },
      apres:['On ne fait que récolter. Les cristaux font tourner la colonie. Sans eux, tout s\'éteint.'], robots:[['sangsue', 22], ['rafleur', 23]] } },
  { id:'extB', x:13, y:13, coul:'extractrice', dir:'gauche', vue:2, visible: ()=> !extracteursPartis(), dresseur:{ nom:'Extractrice', drapeau:'extB',
      avant:['Le vieux nous devait un quota de cristaux.', 'On s\'est servis sur son robot. Tu veux être le suivant ?'],
      perdu:['Rapport à la Directrice Vandaar… Elle ne va pas aimer ton nom.'], gain:{ argent:1200 },
      apres:['Le Consortium garde la colonie en vie. Toi, tu ne fais que du bruit.'], robots:[['assecheur', 23], ['detrousseur', 24]] } },
  { id:'nils', x:14, y:16, coul:'gaston', dir:'gauche', parler: ()=> queteNils() },
);
/* Loïc emmène à Aurum quand le ponton est libre */
ZONES.port.pnj.find(p=> p.id === 'loic').parler = async ()=>{
  if (!D.drapeaux.marine){ await parle(['Capitaine Loïc : Bienvenue à Port-Galet.', 'Mon bateau ne part que pour ceux qui ont fait leurs preuves à l\'arène. Va voir Marine.']); return; }
  if (!extracteursPartis()){ await parle(['Capitaine Loïc : Ces Extracteurs bloquent mon ponton depuis ce matin.', 'Le Consortium fait la loi ici, depuis que les cristaux valent plus que les gens.']); return; }
  await parle(['Capitaine Loïc : Tu les as chassés. Je te dois une traversée.', 'Ma navette file au ras de l\'eau jusqu\'à Aurum, la cité de l\'Avarice. C\'est là que le Consortium a sa tour.']);
  if (await question('On part pour Aurum ?') === 0){ await traversee(); await changerZone({ vers:'aurum', ax:12, ay:18, dir:'haut' }); }
};
async function traversee(){ await cinematiqueNavette(true); }

/* --- Aurum, la cité de l'Avarice --- */
ZONES.aurum = {
  nom:'Aurum', bord:'T', exterieur:true, musique:'ville',
  plan:['TTTTTTTTTTTTTTTTTTTTTTTTTT', 'T........................T', 'T........................T', 'T........................T', 'T........................T', 'T........................T', 'T........................T', 'T=========================', 'T...........=P...........T', 'T...........=............T', 'T...........=............T', 'T...........=............T', 'T"""""""....=............T', 'T"""""""....=............T', 'T"""""""....=............T', 'T"""""""....=............T', 'T...........=............T', 'T.........=====..........T', 'T.........=====..........T', 'T~~~~~~~~~~===~~~~~~~~~~~T', 'T~~~~~~~~~~===~~~~~~~~~~~T', 'T~~~~~~~~~~~~~~~~~~~~~~~~T'],
  batiments:[ { x:2, y:2, cases:5, porte:2, vers:'centre3', ax:4, ay:7, hd:'centreOr' },
              { x:8, y:2, cases:5, porte:2, vers:'boutique3', ax:4, ay:7, hd:'boutiqueOr' },
              { x:15, y:1, cases:9, porte:4, vers:'tour', ax:7, ay:10, labo:true, toit:['#c02838','#801828','#ff6070'], hd:'tourHalcyon' },
              { x:16, y:11, cases:7, porte:3, vers:'arene3', ax:6, ay:12, labo:true, toit:['#d8a820','#a07810','#f8d860'], hd:'areneOr' },
              { x:2, y:8, cases:5, porte:2, vers:'maisonAurum', ax:4, ay:7, hd:'maisonOr' } ],
  sorties:[ { x:26, y:7, vers:'route4', ax:0, ay:7, dir:'droite' } ],
  panneaux:{ '13,8':['AURUM', 'La cité de l\'Avarice. Ici, tout a un prix.', 'Nord : Tour Halcyon. Est : arène. Sud : le port.'] },
  meubles:[ { d:'statueArene', x:4, y:14, l:1, h:1, hd:'statueFondateur', lire:['Aurelio Vance, fondateur d\'Aurum.', 'Il a fait fortune en vendant les premiers cristaux de la colonie.', 'Sous la statue, quelqu\'un a gravé : « Et les robots, qui les a payés ? »'] } ],
  accessoires:[ ['lampadaireOr', 11, 6], ['lampadaireOr', 14, 6], ['lampadaireOr', 11, 16], ['lampadaireOr', 14, 16], ['fontaine', 7, 9], ['sapin', 24, 1], ['buisson', 8, 15], ['rocher', 23, 16] ],
  objets:[ { id:'au-ct', x:24, y:17, quoi:'ct_eboulement', n:1 } ],
  caches:[ { id:'au-cache', x:1, y:16, quoi:'totalsoin', n:2 } ],
  rencontres:{ taux:0.1, liste:[['rafleur', 24, 27, 30], ['thesauriseur', 24, 27, 25], ['voleur', 25, 27, 15], ['coffre_fort', 26, 28, 15], ['usurier', 27, 28, 10], ['mecene', 27, 28, 5]],
               nuit:[['vampire', 25, 27, 30], ['voleur', 25, 27, 25], ['rafleur', 24, 27, 25], ['banquier', 32, 33, 5], ['thesauriseur', 24, 27, 15]] },
  peche:[['tempo', 24, 27, 60], ['panne_seche', 26, 28, 30], ['endormeur', 26, 28, 10]],
  pnj:[
    { id:'loicAurum', x:12, y:19, coul:'loic', dir:'haut', parler: async ()=>{
        await parle(['Capitaine Loïc : Prêt à rentrer à Port-Galet ?']);
        if (await question('On rentre ?') === 0){ await cinematiqueNavette(false); await changerZone({ vers:'port', ax:12, ay:15, dir:'haut' }); } } },
    { id:'courtierAurum', x:16, y:8, coul:'courtier', dir:'bas', bouge:[2, 1], parler: ()=> D.sac.carteAcces || D.drapeaux.corvin
        ? ['Ici, tout se vend. Les robots, les cristaux…', 'Les gens aussi, si le prix est bon.']
        : ['La Tour Halcyon ? On n\'y entre pas sans badge.', 'Il y a bien une ancienne ingénieure de la Tour qui vit dans l\'immeuble, à l\'ouest de la place. Elle a claqué la porte, paraît-il.'] },
    { id:'saisie', x:9, y:16, coul:'rando', dir:'gauche', parler: ()=> quetteLena() },
    { id:'enfantAurum', x:20, y:9, coul:'lou', dir:'bas', bouge:[2, 2], parler: ['Ma mère travaille à la Tour Halcyon.', 'Elle dit que les robots vides, ça ne souffre pas.', 'Mais alors pourquoi ils regardent toujours le ciel ?'] },
    { id:'gardeRoute4', x:24, y:7, coul:'extracteur', dir:'gauche', visible: ()=> !(D.drapeaux.orsolya && D.drapeaux.corvin), parler: ()=> D.drapeaux.orsolya
        ? ['Route 4 fermée. Ordre direct du Lieutenant Corvin, à la Tour Halcyon.', 'Tant qu\'il est là-haut, personne ne passe.']
        : ['Route 4 fermée. Ordre de la Directrice Vandaar.', 'Au-delà, ce sont les Hauts-Fourneaux. Le Consortium y a ses usines.', 'Reviens avec le badge de la championne d\'Aurum. Et encore.'] },
  ],
};
ZONES.centre3 = copieInterieur(ZONES.centre, { x:4, y:8, vers:'aurum', ax:4, ay:6, dir:'bas' });
ZONES.boutique3 = copieInterieur(ZONES.boutique, { x:4, y:8, vers:'aurum', ax:10, ay:6, dir:'bas' });
ZONES.boutique3.meubles.find(m=> m.d === 'comptoir').action = ()=> ouvrirBoutique(['supercapsule', 'superhuile', 'totalsoin', 'ether', 'rappel', 'restes', 'griffeRapide', 'peauMetal', 'becPointu', 'pierreDure', 'ct_eboulement', 'ct_aeropique']);
Object.assign(PRIX, { restes:2000, griffeRapide:1500, peauMetal:800, becPointu:800, pierreDure:800, ct_eboulement:3000 });
ZONES.maisonAurum = copieInterieur(ZONES.maison, { x:4, y:8, vers:'aurum', ax:4, ay:12, dir:'bas' }, {
  nom:'Appartement d\'Aurum',
  pnj:[{ id:'ingenieure', x:6, y:3, coul:'mira', dir:'gauche', parler: async ()=>{
    if (!D.drapeaux.corvin && !D.sac.carteAcces){ D.sac.carteAcces = 1; sauver(); sfx('ramasse');
      await parle(['Ilka, ingénieure cristal. Enfin… ancienne.', 'Un jour, j\'ai vu ce qu\'on faisait aux robots dans les étages du haut. J\'ai démissionné le soir même.', 'Tu veux monter là-haut ? Prends mon badge. Ils ont oublié de l\'annuler.', 'Tu reçois la Carte d\'accès !', 'Au deuxième étage, les téléporteurs mènent partout. Les labos ne sont pas faits pour qu\'on s\'y retrouve.']); return; }
    if (!D.drapeaux.corvin){ await parle(['Au troisième, la sécurité coupe les couloirs avec des barrières rouges et bleues.', 'Un interrupteur en bas, un autre plus loin. Elles ne sont jamais ouvertes en même temps.']); return; }
    if (!D.drapeaux.cadeauIngenieure){ D.drapeaux.cadeauIngenieure = true; donner('restes', 1); sauver(); sfx('ramasse');
      await parle(['Tu as battu Corvin ? Alors quelqu\'un a enfin dit non.', 'Tiens. Des Restes : ça garde un robot en vie quand tout s\'acharne contre lui.', 'Tu reçois Restes !']); return; }
    await parle(['Le Projet Couronne… sept cristaux purs, un par péché.', 'Personne ne sait ce que Vandaar veut en faire. Moi, j\'ai peur de le deviner.']); } }],
});

/* la Tour Halcyon (4 étages) et l'arène d'Aurum sont dans r_halcyon.js */
/* --- La Route 4, vers les Hauts-Fourneaux (la suite du voyage, au prochain chapitre) --- */
ZONES.route4 = {
  nom:'Route 4', bord:'T', exterieur:true, musique:'route',
  plan:[ 'TTTTTTTTTTTTTTTTTTTT', 'T..................T', 'T..""""""..........T', 'T..""""""....""""..T', 'T..""""""....""""..T', 'T............""""..T', 'T..................T', '===================T', 'T..................T', 'T....""""""""......T', 'T....""""""""......T', 'T..................T', 'TTTTTTTTTTTTTTTTTTTT' ],
  sorties:[ { x:-1, y:7, vers:'aurum', ax:25, ay:7, dir:'gauche' } ],
  panneaux:{},
  accessoires:[ ['rocher', 17, 7], ['sapin', 18, 6], ['sapin', 18, 8], ['buisson', 10, 6] ],
  rencontres:{ taux:0.12, liste:[['provocateur', 27, 30, 25], ['bruleur', 27, 30, 25], ['tout_ou_rien', 28, 30, 15], ['kamikaze', 27, 29, 10], ['riposteur', 30, 31, 10], ['tellurique', 28, 30, 15]],
               nuit:[['vampire', 28, 30, 30], ['tellurique', 28, 30, 30], ['bruleur', 27, 30, 25], ['berserk', 30, 31, 15]] },
  pnj:[
    { id:'eboulement', x:17, y:6, coul:'extracteur', dir:'gauche', parler: ['Éboulement. Les Hauts-Fourneaux sont coupés du reste de la colonie.', 'Le Consortium dit que la route rouvrira bientôt.', 'Il fait chaud, par ici. Les robots de la Colère adorent ça.'] },
    { id:'ranger4', x:8, y:3, coul:'pyro', dir:'droite', vue:3, dresseur:{ nom:'Forgeron Ulric', drapeau:'ulric',
        avant:['Les usines crachent du feu jour et nuit. Mes robots aussi !'], perdu:['Refroidi…'], gain:{ argent:2000 },
        apres:['Les Hauts-Fourneaux, c\'est la ville de la Colère. Ça va chauffer.'], robots:[['bruleur', 28], ['provocateur', 28], ['artilleur', 30]] } },
  ],
};
