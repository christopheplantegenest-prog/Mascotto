/* =====================================================================================
   CHAPITRE 7 — LE PASSAGE DES CONTREBANDIERS ET FESTIN, LA CITÉ DE LA GOURMANDISE
   Kael connaît un passage dans la montagne : une galerie obscure de contrebandiers.
   À Festin, on fête le « Grand Banquet » du Consortium : la ville a faim, et son champion,
   le chef Ambroise, a promis le cristal de la Gourmandise contre des cargaisons de vivres.
   Dans les cuisines (des tapis roulants vérifiés au solveur), l'Intendant Moreau signe l'échange.
   L'arène : un dîner à servir dans l'ordre. Une cloche soulevée hors du menu, et tout recommence.
   ===================================================================================== */

/* ---------- Les personnages ---------- */
COUL.ambroise = { peau:'#8a5a3a', peau2:'#6a4020', cheveux:'#f0f0f4', casquette:'#ffffff', visiere:'#e04040', blanc:'#ffffff', haut:'#f8f8fc', haut2:'#e04040', pantalon:'#2a2a34', chaussure:'#18181e' };
COUL.moreau = { peau:'#f0d0b8', peau2:'#d0b098', cheveux:'#5a4a3a', casquette:'#4a4c58', visiere:'#d0a020', blanc:'#d0a020', haut:'#4a4c58', haut2:'#d0a020', pantalon:'#2a2a30', chaussure:'#18181e' };
COUL.rosa = { peau:'#e8b890', peau2:'#c89870', cheveux:'#c03040', casquette:'#f0a020', visiere:'#202028', blanc:'#f0a020', haut:'#f0a020', haut2:'#c03040', pantalon:'#3a2a4a', chaussure:'#2a1a1a' };
COUL.contrebandier = { peau:'#d0a080', peau2:'#b08060', cheveux:'#2a2a2a', casquette:'#3a3a2a', visiere:'#80ff80', blanc:'#80ff80', haut:'#3a3a2a', haut2:'#6a6a3a', pantalon:'#2a2a20', chaussure:'#1a1a14' };
BADGES.push(['ambroise', 'Badge Festin']);
Object.assign(OBJETS, { carnet:{ nom:'Carnet de recettes', aide:'Le carnet de Rosa, couvert de taches de sauce.', cle:true } });

/* ---------- Les cloches du dîner ---------- */
DECORS.cloche = sprite(16, 16, g=>{ px(g, 0, 12, 16, 4, '#8a2020'); px(g, 1, 12, 14, 1, '#c04040'); ellipse(g, 8, 12, 7, 2, '#a86a20');
  ellipse(g, 8, 8, 6, 5, '#d89a30'); ellipse(g, 7, 7, 4, 3, '#f0c060'); px(g, 7, 1, 2, 2, '#a86a20'); px(g, 5, 5, 2, 1, '#fff0c0'); });
DECORS.assiette = sprite(16, 14, g=>{ px(g, 0, 10, 16, 4, '#8a2020'); ellipse(g, 8, 11, 8, 3, '#f4f4f8'); ellipse(g, 8, 10, 5, 2, '#e8a040'); px(g, 6, 8, 3, 2, '#c04020'); px(g, 9, 9, 2, 1, '#60a040'); });

/* =========================== HAUTECIME : LE PASSAGE DE KAEL =========================== */
(function(){ const h = ZONES.hautecime;
  h.plan[12] = 'R' + '='.repeat(23);
  h.sorties.push({ x:24, y:12, vers:'passage', ax:0, ay:7, dir:'droite', si: ()=> !!D.drapeaux.festin,
    refus:['Un sentier de chèvres file vers l\'est, entre deux falaises.', 'Kael : Pas par là tout seul. Va d\'abord voir Valère.'] });
})();

/* =========================== LE PASSAGE DES CONTREBANDIERS =========================== */
ZONES.passage = {
  nom:'Passage des Contrebandiers', bord:'R', obscur:true, musique:'grotte', partout:true,
  plan:[ 'RRRRRRRRRRRRRRRRRRRRRRRRR', 'RgggggggggRgggggggRgggggR', 'RRRgRgRgRgRgRgRRRgRgRRRgR', 'RgggRgRgRgggRgRgRgggRgggR', 'RgRRRgRRRRRRRgRgRRRRRgRRR',
         'RgRgRgggRgggggRgggggRgRgR', 'RgRgRRRgRgRRRRRRRRRgRgggR', 'ggRgggggRgggggggggRgggggg', 'RRRgRRRRRgRRRRRRRgRgRRRgR', 'RgggRgggRgRgggRgggRgRgggR',
         'RgRRRgggRRRgRgRgRRRgRgRgR', 'RgggggRgggggRgRgggRgggggR', 'RRRRgRRRRRRRRgRRRgRRRRRgR', 'RgggggggggggggggggRgggggR', 'RRRRRRRRRRRRRRRRRRRRRRRRR' ],
  sorties:[ { x:-1, y:7, vers:'hautecime', ax:23, ay:12, dir:'gauche' }, { x:25, y:7, vers:'festin', ax:0, ay:8, dir:'droite' } ],
  objets:[ { id:'pa-a', x:1, y:1, quoi:'totalsoin', n:2 }, { id:'pa-b', x:15, y:3, quoi:'supercapsule', n:4 }, { id:'pa-c', x:1, y:13, quoi:'rappel', n:2 }, { id:'pa-d', x:19, y:13, quoi:'ether', n:3 } ],
  rencontres:{ taux:0.06, liste:[['vampire', 42, 44, 25], ['glouton', 42, 44, 25], ['tellurique', 42, 44, 15], ['berserk', 43, 45, 15], ['piegeur', 42, 44, 10], ['intendant', 44, 45, 10]] },
  pnj:[
    { id:'kaelPassage', x:3, y:5, coul:'kael', dir:'bas', parler: ['Kael : Les contrebandiers passaient par ici pour vendre des cristaux volés.', 'Kael : C\'est noir comme un four. Reste près des murs, et ne te fie pas aux bruits.', 'Kael : Je passe devant. On se retrouve à Festin.'] },
    { id:'contre1', x:7, y:3, coul:'contrebandier', dir:'bas', vue:3, dresseur:{ nom:'Contrebandier Fosco', drapeau:'fosco',
        avant:['On ne passe pas sans payer le péage. En robots.'], perdu:['Bon, bon. Passe.'], gain:{ argent:4200 },
        apres:['À Festin, le Consortium paie en nourriture. Là-bas, c\'est plus précieux que les crédits.'], robots:[['vampire', 43], ['detrousseur', 43]] } },
    { id:'contre2', x:17, y:9, coul:'contrebandier', dir:'haut', vue:2, dresseur:{ nom:'Contrebandière Nell', drapeau:'nell',
        avant:['Tu as une lampe ? Non ? Moi non plus. Ça va être drôle.'], perdu:['Je n\'ai rien vu venir. Littéralement.'], gain:{ argent:4200 },
        apres:['Le chef Ambroise a passé un marché avec le Consortium. Toute la ville le sait. Personne n\'en parle.'], robots:[['glouton', 44], ['tellurique', 44]] } },
    { id:'contre3', x:23, y:5, coul:'contrebandier', dir:'gauche', vue:1, dresseur:{ nom:'Contrebandier Ugo', drapeau:'ugo',
        avant:['La sortie est juste là. Dommage pour toi.'], perdu:['Allez, file.'], gain:{ argent:4500 },
        apres:['Ce soir, c\'est le Grand Banquet. Le cristal change de mains au dessert.'], robots:[['intendant', 44], ['berserk', 45]] } },
  ],
};

/* =========================== FESTIN =========================== */
const FESTIN = (()=>{ const p = ['T'.repeat(24)];
  for (let y = 1; y <= 18; y++){ let l = 'T' + '.'.repeat(22) + 'T';
    if (y === 8) l = '='.repeat(23) + 'T';
    if (y > 8) l = l.slice(0, 11) + '=' + l.slice(12);
    if (y === 9) l = l.slice(0, 12) + 'P' + l.slice(13);
    if (y >= 15 && y <= 17) l = 'T' + ',,,,' + l.slice(5);
    p.push(l); }
  p.push('T'.repeat(24)); return p; })();
const banquetFini = ()=> !!D.drapeaux.moreau;
ZONES.festin = {
  nom:'Festin', bord:'T', exterieur:true, musique:'ville',
  plan: FESTIN,
  batiments:[ { x:2, y:2, cases:5, porte:2, vers:'centre7', ax:4, ay:7, hd:'centreFestin' },
              { x:8, y:2, cases:5, porte:2, vers:'boutique7', ax:4, ay:7, hd:'boutiqueFestin' },
              { x:14, y:1, cases:9, porte:4, vers:'cuisines', ax:6, ay:13, labo:true, toit:['#e04040', '#a02020', '#ffd060'], hd:'palaisFestin' },
              { x:15, y:12, cases:7, porte:3, vers:'arene7', ax:6, ay:12, labo:true, toit:['#f0a020', '#b07010', '#ffe080'], hd:'areneFestin' },
              { x:2, y:11, cases:5, porte:2, vers:'maison7', ax:4, ay:7, hd:'maisonFestin' } ],
  sorties:[ { x:-1, y:8, vers:'passage', ax:24, ay:7, dir:'gauche' } ],
  panneaux:{ '12,9':['FESTIN', 'La cité de la Gourmandise. Ici, on ne dit pas bonjour : on dit « tu as mangé ? »', 'Nord-est : le palais du Banquet. Sud-est : l\'arène du chef Ambroise.'] },
  meubles:[ { d:'comptoir', x:5, y:9, l:3, h:1, action: ()=> parle(['Un étal vide. Une pancarte : « Plus rien avant la prochaine livraison du Consortium. »']) },
            { d:'comptoir', x:16, y:9, l:3, h:1, action: ()=> parle(['Des montagnes de fruits… sous cloche de verre. « Réservé au Banquet ».']) } ],
  accessoires:[ ['fontaine', 7, 13], ['lampadaire', 10, 7], ['lampadaire', 12, 7], ['sapin', 22, 18], ['buisson', 1, 1] ],
  pnj:[
    { id:'kaelFestin', x:3, y:8, coul:'kael', dir:'droite', parler: ()=> D.drapeaux.ambroise
        ? ['Kael : Sept badges. Il n\'en manque plus qu\'un… et ce n\'est pas un badge.', 'Kael : La Citadelle. On y va quand tu veux. Prépare ton équipe : c\'est la dernière fois qu\'on recule.']
        : ['Kael : Regarde-les. Les étals sont vides, et le palais déborde.', 'Kael : Le Consortium nourrit la ville… et en échange, il veut le cristal. Le chef a dit oui.'] },
    { id:'rosa', x:6, y:10, coul:'rosa', dir:'haut', parler: ()=> queteRosa() },
    { id:'gamin7', x:3, y:16, coul:'milo', dir:'droite', parler: ()=> queteGamin() },
    { id:'gardeArene7', x:18, y:16, coul:'soldat', dir:'bas', visible: ()=> !banquetFini(), parler: ['Arène fermée ce soir. Le chef Ambroise cuisine pour le Grand Banquet.', 'Si tu veux le voir, il faudra passer par les cuisines du palais.'] },
    { id:'convive', x:19, y:6, coul:'noble', dir:'bas', parler: ['Je suis invité au Banquet ! Le Consortium a fait venir des fruits de trois planètes.', 'En bas de la ville, on mange des racines. Mais ce n\'est pas mon problème, si ?'] },
    { id:'vieux7', x:9, y:16, coul:'gaston', dir:'gauche', bouge:[1, 1], parler: ['Ambroise a grandi dans la ville basse. Il sait ce que c\'est, d\'avoir faim.', 'C\'est pour ça qu\'il a dit oui au Consortium. Pas par gourmandise. Par peur.'] },
  ],
};
ZONES.centre7 = copieInterieur(ZONES.centre, { x:4, y:8, vers:'festin', ax:4, ay:6, dir:'bas' });
ZONES.centre7.pnj.push({ id:'cs7', x:1, y:5, coul:'rosa', dir:'droite', parler: ['Contre la Gourmandise, la Luxure : elle charme, elle distrait, elle fait oublier de manger.', 'Et méfie-toi des robots qui se soignent en te mordant.'] });
ZONES.boutique7 = copieInterieur(ZONES.boutique, { x:4, y:8, vers:'festin', ax:10, ay:6, dir:'bas' });
ZONES.boutique7.meubles.find(m=> m.d === 'comptoir').action = ()=> ouvrirBoutique(['supercapsule', 'superhuile', 'totalsoin', 'ether', 'rappel', 'ration', 'restes', 'griffeRapide', 'ct_eclair', 'ct_plaquage']);
ZONES.maison7 = copieInterieur(ZONES.maison, { x:4, y:8, vers:'festin', ax:4, ay:15, dir:'bas' }, { nom:'Maison de la ville basse',
  pnj:[{ id:'mere7', x:6, y:3, coul:'nina', dir:'gauche', parler: ['On partage une ration à quatre. Mon fils fait semblant de ne pas avoir faim.', 'Le Banquet ? On l\'entend d\'ici. Ça rit très fort, là-haut.'] }] });

/* =========================== LES CUISINES DU PALAIS =========================== */
/* grille vérifiée au solveur (15 coups au plus court, aucune impasse) : | fourneaux, L R U D tapis */
const CUISINES = [ '~~~~..M..~~~~', '~~~~.....~~~~', '..U.U.L..L...', '~~UUD.~R~.~U~', 'U...RR~...D.U', '...RDLRL..~~U', '~~D~.U..R~R..',
  '~.~..DD...~.~', 'DDD.~DU~U....', '...DLR..~.U..', '~.~.U.~.~.L~U', '.............', '......x......' ];
const tapisCuisines = {};
CUISINES.forEach((l, y)=> [...l].forEach((c, x)=>{ if (SENS[c]) tapisCuisines[x + ',' + (y + 2)] = SENS[c]; }));
ZONES.cuisines = {
  nom:'Cuisines du palais', bord:' ', musique:'grotte', apres: decorsVivants,
  plan:[ 'V'.repeat(13), 'v'.repeat(13), ...CUISINES.map(l=> l.replace(/~/g, '|').replace(/[.LRUDM]/g, '-')) ],
  tapis: tapisCuisines,
  sorties:[ { x:6, y:15, vers:'festin', ax:18, ay:5, dir:'bas' } ],
  meubles:[ { d:'machine', x:1, y:2, l:2, h:1, lire:['Un bon de livraison du Consortium : « 40 tonnes de vivres. En échange : un (1) cristal pur, Gourmandise. »'] },
            { d:'machine', x:10, y:2, l:2, h:1, lire:['Le menu du Banquet. Tout en bas, en rouge : « Dessert — remise du cristal à l\'Intendant ».'] } ],
  objets:[ { id:'cu-carnet', x:1, y:14, quoi:'carnet', n:1 }, { id:'cu-huile', x:12, y:14, quoi:'superhuile', n:2 } ],
  pnj:[
    { id:'commis1', x:5, y:12, coul:'ouvrier', dir:'haut', vue:2, dresseur:{ nom:'Commis Lino', drapeau:'lino',
        avant:['Personne ne traverse ma chaîne pendant le service !'], perdu:['Mes sauces… sont tombées.'], gain:{ argent:4500 },
        apres:['Les tapis montent les plats vers la salle. Laisse-les te porter, mais choisis où tu montes.'], robots:[['cantinier', 45], ['glouton', 45]] } },
    { id:'commis2', x:9, y:12, coul:'rosa', dir:'haut', vue:2, dresseur:{ nom:'Pâtissière Ada', drapeau:'ada',
        avant:['Tu veux goûter mon dessert ? Il mord.'], perdu:['Trop cuit…'], gain:{ argent:4500 },
        apres:['Le chef n\'a pas souri depuis qu\'il a signé avec eux.'], robots:[['soigneur', 45], ['vampire', 46]] } },
    { id:'ambroiseCuisine', x:4, y:2, coul:'ambroise', dir:'bas', visible: ()=> !D.drapeaux.moreau, parler: ['Ambroise : Pas maintenant. Je cuisine.', 'Ambroise : … Tu crois que j\'ai le choix ? La ville basse n\'a plus rien. Eux, ils ont des camions entiers.'] },
    { id:'moreau', x:6, y:2, coul:'moreau', dir:'bas', dresseur:{ nom:'Intendant Moreau', drapeau:'moreau',
        avant:['Intendant Moreau, logistique du Consortium. Vous êtes en retard pour le dîner.', 'Tout est une question d\'échange. Ils ont faim, nous avons des vivres. Ils ont un cristal, nous en avons besoin.', 'Vous voulez être le héros qui affame une ville ?'],
        perdu:['… Comptablement, c\'est une perte.', 'Gardez votre cristal. Les camions repartiront vides.'], gain:{ argent:6000, supercapsule:5, totalsoin:3 },
        apres:['La Directrice n\'aime pas les pertes.'], robots:[['glouton', 46], ['intendant', 46], ['vampire', 47], ['increvable', 47]],
        ensuite: async ()=>{ majPersonnages(); await parle(['Ambroise pose sa louche.', 'Ambroise : Les camions repartent vides… et la ville basse aura toujours faim demain.',
          'Kael (entrant par la porte de service) : Pas si on ouvre les réserves du palais. Il y a de quoi nourrir tout le monde pendant un mois.',
          'Ambroise : … Un mois. Ça me laisse le temps de trouver mieux qu\'un marché avec le diable.', 'Ambroise : Rejoins-moi à l\'arène. Un chef ne donne son badge qu\'après le dîner.']); } } },
  ],
};

/* =========================== L'ARÈNE DU CHEF : LE DÎNER DANS L'ORDRE =========================== */
const MENU = ['entree', 'plat', 'fromage', 'dessert', 'digestif'];
const CLOCHES = { entree:[10, 10, 'Un velouté de racines de la ville basse. L\'entrée.'], plat:[2, 6, 'Un rôti de lune-bœuf, fumant. Le plat.'],
  fromage:[6, 8, 'Une tomme des cratères, coulante. Le fromage.'], dessert:[10, 6, 'Un sorbet d\'étoile filante. Le dessert.'], digestif:[2, 10, 'Un petit verre d\'élixir de fenouil. Le digestif.'] };
const servis = ()=> MENU.filter(m=> D.drapeaux['servi:' + m]).length;
async function souleverCloche(plat){
  if (D.drapeaux.dinerServi || D.drapeaux['servi:' + plat]){ await parle(CLOCHES[plat][2]); return; }
  const n = servis();
  if (MENU[n] === plat){ D.drapeaux['servi:' + plat] = true; sfx('choix'); sauver();
    await parle([CLOCHES[plat][2], n + 1 < 5 ? 'Bien. (' + (n + 1) + ' sur 5)' : 'Le dîner est servi dans l\'ordre !']);
    if (n + 1 === 5){ D.drapeaux.dinerServi = true; sfx('porte'); sauver(); await parle('Le rideau doré devant la table du chef se lève.'); }
    return; }
  MENU.forEach(m=> delete D.drapeaux['servi:' + m]); sauver(); sfx('rencontre');
  await parle([CLOCHES[plat][2], 'Le chef, de loin : « HORS D\'ORDRE ! »', 'Toutes les cloches retombent… et un Glouton saute sur la table !']);
  await combattre([nouveauRobot('glouton', 45)], null, { intro:'Un Glouton défend le dîner !' });
}
ZONES.arene7 = {
  nom:'Arène de Festin', bord:' ', musique:'ville', apres: decorsVivants,
  plan:[ 'V'.repeat(13), 'v'.repeat(13), ...Array(11).fill('-'.repeat(13)), '------x------' ],
  sorties:[ { x:6, y:14, vers:'festin', ax:18, ay:16, dir:'bas' } ],
  meubles:[
    ...Array.from({ length:13 }, (_, x)=> ({ d:'laserCarte', x, y:4, l:1, h:1, visible: ()=> !D.drapeaux.dinerServi, lire:['Un rideau de lumière dorée. Il se lèvera quand le dîner sera servi dans l\'ordre.'] })),
    ...Object.entries(CLOCHES).map(([plat, [x, y]])=> ({ d:'cloche', x, y, l:1, h:1, imgEtat: ()=> D.drapeaux['servi:' + plat] || D.drapeaux.dinerServi ? DECORS.assiette : DECORS.cloche, action: ()=> souleverCloche(plat) })),
    { d:'ordi', x:6, y:11, l:1, h:1, lire:['LE MENU DU CHEF', 'Entrée, plat, fromage, dessert, digestif. Dans cet ordre. Toujours.', 'Une cloche soulevée hors du menu, et tout est à recommencer.'] },
    { d:'statueArene', x:1, y:2, l:1, h:1, lire: ()=> ['ARÈNE DE FESTIN', 'Champion : le chef Ambroise.' + (D.drapeaux.ambroise ? ' Vainqueur : toi !' : '')] } ],
  pnj:[
    { id:'serveur1', x:4, y:7, coul:'noble', dir:'droite', vue:2, dresseur:{ nom:'Maître d\'hôtel Gaspard', drapeau:'gaspard',
        avant:['Monsieur a réservé ?'], perdu:['Monsieur est servi.'], gain:{ argent:5000 },
        apres:['Un indice, pour Monsieur : l\'entrée se sert toujours près de la porte, côté droit.'], robots:[['cantinier', 46], ['soigneur', 46]] } },
    { id:'serveur2', x:8, y:9, coul:'rosa', dir:'gauche', vue:2, dresseur:{ nom:'Sommelière Lise', drapeau:'lise',
        avant:['Un verre de défaite ?'], perdu:['Cuvée amère.'], gain:{ argent:5000 },
        apres:['Le digestif attend près de la porte, côté gauche. Le fromage, lui, trône au milieu de la table.'], robots:[['vampire', 46], ['glouton', 47]] } },
    { id:'serveur3', x:8, y:12, coul:'ouvrier', dir:'haut', parler: ['Serveur : Le plat et le dessert sont servis au fond de la salle.', 'Le plat à gauche, le dessert à droite. Comme chez ma grand-mère.'] },
    { id:'ambroise', x:6, y:2, coul:'ambroise', dir:'bas', visible: ()=> banquetFini(), dresseur:{ nom:'Chef Ambroise', drapeau:'ambroise',
        avant:['Chef Ambroise, champion de Festin.', 'La Gourmandise, ce n\'est pas manger trop. C\'est ne jamais se sentir rassasié.', 'J\'ai failli vendre ma ville pour ne plus jamais avoir peur de manquer. Montre-moi ce que tu as dans le ventre.'],
        perdu:['… Repu. Pour la première fois depuis longtemps.', 'Prends le Badge Festin. Tu l\'as mérité, et pas qu\'un peu.'], gain:{ argent:9000, supercapsule:5, totalsoin:3 },
        apres:['Mon cristal reste à Festin. La ville basse mange au palais ce soir.', 'Kael t\'attend sur la place. Il dit que la Citadelle s\'est mise à briller.'],
        robots:[['cantinier', 47], ['vampire', 48], ['intendant', 48], ['increvable', 50]],
        ensuite: async ()=>{ D.drapeaux.citadelle = true; sauver();
          await parle(['Au loin, derrière la montagne, une lueur rouge monte dans le ciel.', 'Elle pulse lentement. Comme un cœur.']); } } },
  ],
};

/* =========================== LES QUÊTES =========================== */
async function queteRosa(){
  if (D.drapeaux.rosaFini){ await parle(['Rosa : Mes recettes nourrissent la ville basse, maintenant. Avec les réserves du palais.']); return; }
  if (D.sac.carnet){ delete D.sac.carnet; D.drapeaux.rosaFini = true; donner('restes', 1); donner('supercapsule', 5); sauver(); sfx('soin');
    await parle(['Rosa : Mon carnet ! Ils l\'avaient confisqué pour « standardiser les menus ».', 'Rosa : Des Restes, pour ton robot, et des Super-Capsules. C\'est tout ce que j\'ai.', 'Tu reçois Restes et 5 Super-Capsules !']); return; }
  await parle(['Rosa : J\'avais l\'étal le plus couru de Festin. Le Consortium a pris mon carnet de recettes.', 'Rosa : Il doit traîner dans les cuisines du palais. Si tu passes par là…']);
}
async function queteGamin(){
  if (D.drapeaux.gaminFini){ await parle(['Le gamin : J\'ai mangé au palais ! Il y avait des fruits de trois planètes !']); return; }
  if (D.sac.ration){ D.sac.ration--; if (!D.sac.ration) delete D.sac.ration; D.drapeaux.gaminFini = true; donner('rappel', 3); donner('ct_eclair', 1); sauver(); sfx('soin');
    await parle(['Le gamin dévore la ration… puis en garde la moitié pour sa mère.', 'Le gamin : Tiens. C\'est ce que j\'ai trouvé dans la décharge. Ça a l\'air important.', 'Tu reçois 3 Rappels et une CT Extase !']); return; }
  await parle(['Le gamin : Tu n\'aurais pas quelque chose à manger ?', 'Le gamin : Même une ration. Ils en vendent à la boutique, mais c\'est trop cher pour nous.']);
}

/* =========================== LES BÂTIMENTS DE FESTIN =========================== */
Object.assign(VARIANTES_HD, {
  centreFestin:   ['centre', (s)=> dorer(s, '#f0a060', 0.4)],
  boutiqueFestin: ['boutique', (s)=> dorer(s, '#f0a060', 0.4)],
  maisonFestin:   ['maison', (s)=> dorer(s, '#c08050', 0.45)],
  areneFestin:    ['arene', (s)=> dorer(s, '#f0a020', 0.65)],
  palaisFestin:   ['labo', (s)=> dorer(s, '#e04040', 0.55)],
});
(function relancerFestin(){ let reste = 0; for (const [cle, [src, f]] of Object.entries(VARIANTES_HD)){ if (DECOR_HD[cle]) continue; if (DECOR_HD[src]) DECOR_HD[cle] = f(DECOR_HD[src]); else reste++; } if (reste) setTimeout(relancerFestin, 400); })();
