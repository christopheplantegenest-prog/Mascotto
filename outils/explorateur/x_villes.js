/* =====================================================================================
   DES VILLES PLUS GRANDES : chaque ville gagne un quartier à l'est (12 colonnes).
   Le paysage du bord est prolongé (herbe, neige, cendre, eau, lave), la grande rue aussi ;
   on y pose deux maisons habitées (aucune porte qui ne mène nulle part), une petite place
   avec fontaine, arbres et fleurs, des passants, et un objet à trouver.
   Les sorties est, les arrivées depuis l'est et ce qui était posé au bord sont décalés.
   ===================================================================================== */
const QUARTIER = 12;
function agrandirVille(id, o){
  const z = ZONES[id], W = z.plan[0].length, H = z.plan.length, K = QUARTIER, X0 = W - 1;
  const sol = o.sol || '.';
  z.plan = z.plan.map((l, y)=>{
    const bord = l[W - 1];
    if (y === 0 || y === H - 1) return l.slice(0, W - 1) + bord.repeat(K) + bord;
    let c = l[W - 2]; if ('TRF'.includes(c)) c = l[W - 3]; if ('TRF|P'.includes(c) || !c) c = sol;
    if (c === '=' && y !== o.rue) c = sol;
    if (y === o.rue) c = '=';
    return l.slice(0, W - 1) + c.repeat(K) + (bord === '=' ? '=' : bord);
  });
  // ce qui était collé au bord est poussé au bout du nouveau quartier
  const pousse = (e)=>{ if (e && e.x >= W - 2) e.x += K; };
  (z.sorties || []).forEach(s=>{ if (s.x >= W - 1) s.x += K; });
  (z.pnj || []).forEach(pousse); (z.meubles || []).forEach(pousse); (z.objets || []).forEach(pousse);
  (z.accessoires || []).forEach(a=>{ if (a[1] >= W - 2) a[1] += K; });
  Object.values(ZONES).forEach(autre=> (autre.sorties || []).forEach(s=>{ if (s.vers === id && s.ax >= W - 3) s.ax += K; }));
  // deux maisons habitées
  const r = o.rue, maisons = [ [X0 + 1, r - 5], [X0 + 6, r + 2] ];
  o.maisons.forEach((m, i)=>{
    const [bx, by] = maisons[i], idM = id + 'Q' + i;
    for (let y = by; y <= by + 4; y++) for (let x = bx; x < bx + 5; x++){ const row = z.plan[y]; if (row && '~%'.includes(row[x])) z.plan[y] = row.slice(0, x) + sol + row.slice(x + 1); }
    z.batiments.push({ x:bx, y:by, cases:5, porte:2, vers:idM, ax:4, ay:7, hd:(i === 0 && o.hd2) || o.hd || 'maison' });
    ZONES[idM] = copieInterieur(ZONES.maison, { x:4, y:8, vers:id, ax:bx + 2, ay:by + 4, dir:'bas' }, { nom:m.nom,
      pnj:[{ id:idM + 'h', x:6, y:3, coul:m.coul, dir:'gauche', parler:m.texte }] });
  });
  // la petite place : fontaine, arbres, fleurs (ou buissons dans la neige et la cendre)
  const fx = X0 + 8, fy = r - 4;
  (z.accessoires = z.accessoires || []).push(['fontaine', fx, fy], [o.arbre || 'sapin', X0 + 11, r - 6], [o.arbre || 'sapin', X0 + 1, r + 6], ['lampadaire', X0 + 6, r - 1], ['lampadaire', X0 + 10, r + 1]);
  if (o.fleurs !== false) for (let y = r - 2; y <= r - 1; y++) for (let x = X0 + 7; x <= X0 + 10; x++){ const row = z.plan[y]; if (row && row[x] === sol) z.plan[y] = row.slice(0, x) + ',' + row.slice(x + 1); }
  // des passants et un objet
  o.passants.forEach((p, i)=> z.pnj.push({ id:id + 'P' + i, x:[X0 + 4, X0 + 9][i], y:[r + 1, r - 1][i], coul:p.coul, dir:'bas', bouge:[2, 1], parler:p.texte }));
  (z.objets = z.objets || []).push({ id:id + 'Qo', x:X0 + 11, y:r + 3, quoi:o.objet[0], n:o.objet[1] });
}

agrandirVille('ville', { rue:14, sol:'.',
  maisons:[ { nom:'Maison des Verrier', coul:'nina', texte:['Mon mari répare les capsules des dresseurs. Il dit que la moitié sont des copies du Consortium.', 'Les vraies, elles, sont faites ici, à Ville-Haute.'] },
            { nom:'Atelier d\'Oskar', coul:'gaston', texte:['Je construisais des robots, avant. Des petits, pour les enfants.', 'Leurs cristaux étaient si faibles qu\'on n\'arrivait même pas à dire de quel péché ils étaient.'] } ],
  passants:[ { coul:'leo', texte:['Le nouveau quartier a une fontaine qui chante la nuit. Enfin, elle grince.'] }, { coul:'lou', texte:['Volta est mon idole ! Il a des projecteurs partout chez lui, paraît-il.'] } ],
  objet:['superhuile', 2] });
agrandirVille('port', { rue:9, sol:'.', hd:'maisonPort', hd2:'maisonPort2',
  maisons:[ { nom:'Cabane du pêcheur', coul:'gaston', texte:['La nuit, la mer brille des cristaux tombés des vieux vaisseaux de colons.', 'Mon grand-père disait que c\'étaient les âmes des premiers robots.'] },
            { nom:'Maison de la capitainerie', coul:'aviatrice', texte:['Je tiens le registre des bateaux. Depuis un mois, les navettes du Consortium ne déclarent plus leur cargaison.', 'Elles repartent lourdes. Et elles reviennent vides.'] } ],
  passants:[ { coul:'nageur', texte:['Tu as essayé le bassin de Marine ? Les courants ne m\'ont jamais emmené où je voulais.'] }, { coul:'rando', texte:['Le vent tourne. Demain, il y aura de la brume sur le ponton.'] } ],
  objet:['totalsoin', 1] });
agrandirVille('aurum', { rue:7, sol:'.', hd:'maisonOr', hd2:'maisonOr2',
  maisons:[ { nom:'Résidence dorée', coul:'courtier', texte:['J\'ai acheté cet appartement avec les primes du Consortium.', 'Ma voisine a perdu son robot pour dettes. Je n\'arrive plus à la regarder dans les yeux.'] },
            { nom:'Maison du prêteur', coul:'noble', texte:['Tout le monde me doit quelque chose, à Aurum.', 'Même moi, je dois quelque chose à quelqu\'un. C\'est ça, la ville.'] } ],
  passants:[ { coul:'courtier', texte:['Le cours du cristal d\'Avarice a doublé depuis que la Tour a fermé ses étages.'] }, { coul:'lou', texte:['Les robots dorés brillent plus fort quand on les félicite. C\'est vrai !'] } ],
  objet:['supercapsule', 3] });
agrandirVille('hautsFourneaux', { rue:7, sol:'g', hd:'maisonForge', hd2:'maisonForge2', arbre:'rocher', fleurs:false,
  maisons:[ { nom:'Maison des fondeurs', coul:'ouvrier', texte:['Trois générations de fondeurs dans cette maison.', 'Mon fils veut être dresseur. Je lui ai dit : apprends d\'abord à te mettre en colère pour les bonnes raisons.'] },
            { nom:'Dortoir des grévistes', coul:'ouvrier', texte:['On a tenu douze jours de grève. Douze.', 'Le Consortium croyait qu\'on plierait. La Colère, ça se garde au chaud.'] } ],
  passants:[ { coul:'ouvrier', texte:['Le vent du soir sent le métal chaud. Moi, j\'adore.'] }, { coul:'milo', texte:['Pétard a peur des foreuses. Moi aussi, un peu.'] } ],
  objet:['ether', 2] });
agrandirVille('mirage', { rue:7, sol:'.', hd:'maisonMirage', hd2:'maisonMirage2',
  maisons:[ { nom:'Studio d\'hologrammes', coul:'pia', texte:['Ici, on fabrique des visages. Celui de ton choix, pour une soirée.', 'Depuis Nyx, plus personne ne veut celui de la championne.'] },
            { nom:'Maison des jumelles', coul:'celeste', texte:['Ma sœur et moi, on s\'habille pareil depuis vingt ans.', 'Elle dit qu\'elle est l\'originale. Moi aussi. On a arrêté d\'en parler.'] } ],
  passants:[ { coul:'collectionneur', texte:['La Galerie des Reflets a rouvert. Mon reflet m\'a fait un clin d\'œil. Je ne l\'ai pas trouvé drôle.'] }, { coul:'lou', texte:['Quand je serai grande, je ressemblerai à personne.'] } ],
  objet:['rappel', 2] });
agrandirVille('hautecime', { rue:12, sol:'n', hd:'maisonCime', hd2:'maisonCime2', fleurs:false,
  maisons:[ { nom:'Manoir des Valcourt', coul:'noble', texte:['Nous avons repoussé le siège. Enfin… le jeune homme l\'a repoussé.', 'Nous, nous avons tenu bon. Derrière nos rideaux.'] },
            { nom:'Refuge des guides', coul:'anouk', texte:['Les guides dorment ici entre deux ascensions.', 'La montagne ne pardonne pas l\'orgueil. On le répète à chaque client. Ils n\'écoutent jamais.'] } ],
  passants:[ { coul:'noble', texte:['Quel froid. Quel standing. Quelle ville.'] }, { coul:'milo', texte:['Je fais un bonhomme de neige qui ressemble au comte. Il a le nez en l\'air.'] } ],
  objet:['totalsoin', 2] });
agrandirVille('festin', { rue:8, sol:'.', hd:'maisonFestin', hd2:'maisonFestin2',
  maisons:[ { nom:'Maison de la ville basse', coul:'nina', texte:['Depuis que le palais a ouvert ses réserves, mes enfants dorment le ventre plein.', 'Je n\'avais pas entendu ce silence depuis longtemps.'] },
            { nom:'Cave du fromager', coul:'gaston', texte:['Mes tommes des cratères vieillissent dix ans dans le noir.', 'La patience, c\'est le contraire de la gourmandise. Ou alors c\'est la meilleure.'] } ],
  passants:[ { coul:'rosa', texte:['Ça sent le pain, ce matin. Le vrai.'] }, { coul:'milo', texte:['J\'ai mangé trois desserts au palais. Je regrette rien.'] } ],
  objet:['superhuile', 3] });
