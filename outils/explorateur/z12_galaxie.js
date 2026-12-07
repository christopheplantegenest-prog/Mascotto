/* =====================================================================================
   LA GALAXIE À PIED — lot 2
   Halo-7 : quai d'amarrage + guilde + promenade marchande + bar « Le Trou Noir ».
   Halo IV : grande plaine gelée + cavernes (journal des colons).
   Braise : station Forge-Braise (quai + fonderie) et planète Braise III (épave de l'Aube).
   La piste des colons : stèle de Halo IV → journal des cavernes → épave de l'Aube sur Braise III.
   ===================================================================================== */

/* ---------- petits outils pour dessiner les plans ---------- */
function planVide(L, H, sol, bord){ const p = []; for (let y = 0; y < H; y++) p.push(y === 0 || y === H - 1 ? bord.repeat(L) : bord + sol.repeat(L - 2) + bord); return p; }
function poseCase(p, x, y, c){ if (y < 0 || y >= p.length || x < 0 || x >= p[y].length) return; p[y] = p[y].slice(0, x) + c + p[y].slice(x + 1); }
function remplirPlan(p, x0, y0, x1, y1, c){ for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) poseCase(p, x, y, c); }
// une pièce de station : deux rangées de mur en haut (portes 'x' dedans), sol, et une porte en bas
function pieceStation(L, H, portesHaut, porteBas){
  const p = ['K'.repeat(L), 'k'.repeat(L)]; for (let y = 2; y < H; y++) p.push(':'.repeat(L));
  for (const x of portesHaut) poseCase(p, x, 1, 'x');
  if (porteBas !== undefined) poseCase(p, porteBas, H - 1, 'x');
  return p; }
async function soignerIci(qui, zoneId, x, y){
  await parle(qui + ' : Pose tes robots ici, je m\'en occupe.');
  const f = document.getElementById('flash'); for (let i = 0; i < 3; i++){ f.style.opacity = '0.8'; await attendre(110); f.style.opacity = '0'; await attendre(110); }
  soignerEquipe(); D.soin = { zone:zoneId, x, y }; sauver(); sfx('soin');
  await parle('Voilà, ils sont en pleine forme.'); }
const sas = (x, y, sys)=> ({ d:'porteVerre', x, y, l:2, h:1, action: async ()=>{ if (await question('Retourner à la Libellule ?', ['Décoller', 'Rester']) === 0) await ESPACE.decoller(sys, 'station'); } });
const vaisseauPose = (x, y, sys)=> ({ d:'epave', x, y, l:3, h:1, action: async ()=>{ if (await question('Remonter dans la Libellule ?', ['Décoller', 'Rester']) === 0) await ESPACE.decoller(sys, 'planete'); } });
// la capsule de la guilde : vendue dans les stations, faite pour les robots des autres planètes
OBJETS.hypercapsule = { nom:'Hyper-Capsule', aide:'La capsule de la guilde. Attrape très facilement.', capture:2.6 };
PRIX.hypercapsule = 450;
const BOUTIQUE_ESPACE = ()=> ['supercapsule', 'hypercapsule', 'superhuile', 'totalsoin', 'ether', 'rappel'].filter(k=> OBJETS[k] && PRIX[k]);

/* =====================================================================================
   HALO-7
   ===================================================================================== */
ZONES.stationHalo = (()=>{ const p = pieceStation(22, 14, [4, 11, 17]);
  remplirPlan(p, 10, 2, 11, 13, '-'); poseCase(p, 10, 13, 'x'); poseCase(p, 11, 13, 'x');
  [[6, 6], [15, 6], [6, 10], [15, 10]].forEach(([x, y])=> poseCase(p, x, y, '|'));
  return {
  nom:'Halo-7 — Quai d\'amarrage', bord:' ', musique:'ville', fond:'tour', plan:p,
  sorties:[ { x:4, y:1, vers:'stationHaloGuilde', ax:8, ay:10, dir:'haut' },
            { x:11, y:1, vers:'stationHaloMarche', ax:11, ay:12, dir:'haut' },
            { x:17, y:1, vers:'stationHaloBar', ax:8, ay:10, dir:'haut' } ],
  meubles:[ sas(10, 13, 'halo'),
    { d:'tele', x:2, y:1, l:2, h:1, anime:true, lire:['GUILDE DES CHASSEURS — contrats, primes, exploration.'] },
    { d:'tele', x:8, y:1, l:2, h:1, anime:true, lire:['PROMENADE — minerai, boutique, infirmerie.'] },
    { d:'tele', x:19, y:1, l:2, h:1, anime:true, lire:['LE TROU NOIR — bar. « Ce qui tombe ici ne ressort pas. »'] },
    { d:'machine', x:0, y:3, l:1, h:2, anime:true }, { d:'machine', x:21, y:3, l:1, h:2, anime:true },
    { d:'cuve', x:0, y:8, l:1, h:2 }, { d:'cuve', x:21, y:8, l:1, h:2 },
    { d:'holo', x:13, y:4, l:1, h:1, anime:true, lire:['Départs : Givre, Braise, Voile. Arrivées : la Colonie (nouveau !).'] },
    { d:'plante', x:2, y:12, l:1, h:1 }, { d:'plante', x:19, y:12, l:1, h:1 }, { d:'plante', x:8, y:12, l:1, h:1 }, { d:'plante', x:13, y:12, l:1, h:1 } ],
  pnj:[
    { id:'quaiHalo1', x:4, y:8, coul:'nageur', dir:'droite', bouge:[2, 1], parler:['Mon cargo part pour Kessra. Les mineurs y paient bien le fer et le cristal.'] },
    { id:'quaiHalo2', x:17, y:9, coul:'lou', dir:'gauche', parler:['Une Libellule ! On n\'en voit plus beaucoup. Elle est à toi ?'] },
    { id:'quaiHalo3', x:13, y:7, coul:'aviatrice', dir:'bas', parler:['Douane de Halo-7. Bienvenue.', 'Les portes du haut : la guilde à gauche, la promenade au milieu, le bar à droite.'] },
  ] }; })();

ZONES.stationHaloGuilde = (()=>{ const p = pieceStation(18, 12, [], 8);
  remplirPlan(p, 6, 6, 11, 9, '-');
  return {
  nom:'Halo-7 — Guilde des chasseurs', bord:' ', musique:'grotte', fond:'tour', plan:p,
  sorties:[ { x:8, y:11, vers:'stationHalo', ax:4, ay:2, dir:'bas' } ],
  meubles:[
    { d:'comptoir', x:6, y:4, l:5, h:1, action: ()=> ESPACE.panneauStation('halo', ['guilde'], true) },
    { d:'holo', x:2, y:2, l:1, h:1, anime:true, lire:['Tableau des primes : « Vask le Borgne — vu près d\'Ombre. Képi Rouge — vu partout, attrapé nulle part. »'] },
    { d:'ordi', x:15, y:2, l:1, h:1, lire:['Registre de la guilde : « Primes violettes = chefs pirates. Payer double, prévenir les novices. »'] },
    { d:'cuve', x:0, y:3, l:1, h:2, lire:['Un trophée : le casque fendu d\'un pirate. Étiquette : « La Veuve, la première du nom ».'] },
    { d:'cuve', x:17, y:3, l:1, h:2, lire:['Un trophée : un moteur de chasseur pirate, encore chaud au toucher.'] },
    { d:'table', x:3, y:8, l:1, h:1 }, { d:'table', x:14, y:8, l:1, h:1 },
    { d:'plante', x:0, y:10, l:1, h:1 }, { d:'plante', x:17, y:10, l:1, h:1 } ],
  pnj:[
    { id:'guildeHalo', x:8, y:3, coul:'hector', dir:'bas', parler:['Approche du comptoir : la guilde a toujours des contrats.'] },
    { id:'chasseurHalo', x:13, y:7, coul:'pyro', dir:'gauche', dresseur:{ nom:'Chasseur de primes Dax', drapeau:'dax',
        avant:['Dax : Un nouveau ? La guilde n\'aime pas les touristes.', 'Dax : Montre-moi tes robots.'],
        perdu:['Dax : … D\'accord. Tu n\'es pas un touriste.'], gain:{ argent:9000, totalsoin:2 },
        apres:['Dax : Les primes violettes sont les pires : des chefs pirates, plus coriaces. Vise-les de loin.'],
        robots:[['capitaine', 54], ['detrousseur', 54], ['artilleur', 55], ['sentence', 56]] } },
    { id:'chasseuse2', x:4, y:7, coul:'rando', dir:'droite', parler: ()=> D.drapeaux.dax
        ? ['Tu as battu Dax ? Il va bouder une semaine.']
        : ['Dax teste tous les nouveaux. Il n\'a jamais perdu contre un colon.'] },
  ] }; })();

ZONES.stationHaloMarche = (()=>{ const p = pieceStation(24, 14, [], 11);
  remplirPlan(p, 9, 6, 14, 10, '-');
  return {
  nom:'Halo-7 — Promenade', bord:' ', musique:'ville', fond:'tour', plan:p,
  sorties:[ { x:11, y:13, vers:'stationHalo', ax:11, ay:2, dir:'bas' } ],
  meubles:[
    { d:'comptoir', x:2, y:4, l:4, h:1, action: ()=> ESPACE.panneauStation('halo', ['commerce'], true) },
    { d:'comptoir', x:18, y:4, l:4, h:1, action: ()=> ouvrirBoutique(BOUTIQUE_ESPACE()) },
    { d:'comptoirSoin', x:2, y:10, l:4, h:1, action: ()=> soignerIci('Infirmière', 'stationHaloMarche', 4, 12) },
    { d:'machine', x:0, y:2, l:1, h:2, anime:true }, { d:'machine', x:23, y:2, l:1, h:2, anime:true },
    { d:'holo', x:11, y:8, l:1, h:1, anime:true, lire:['Une carte holographique de Halo : la station, la planète gelée, et deux ceintures d\'astéroïdes.'] },
    { d:'tele', x:10, y:1, l:2, h:1, anime:true, lire:['« Cours du jour : le fer baisse, l\'or monte. Comme d\'habitude. »'] },
    { d:'plante', x:7, y:7, l:1, h:1 }, { d:'plante', x:16, y:7, l:1, h:1 }, { d:'plante', x:7, y:11, l:1, h:1 }, { d:'plante', x:16, y:11, l:1, h:1 },
    { d:'table', x:19, y:9, l:1, h:1 }, { d:'table', x:21, y:11, l:1, h:1 } ],
  pnj:[
    { id:'minerai', x:3, y:3, coul:'marchand', dir:'bas', parler:['Je rachète le minerai. Fer, cristal, or : chaque station a ses prix.'] },
    { id:'vendeuseHalo', x:19, y:3, coul:'leo', dir:'bas', parler:['Capsules et soins, au prix de la station.'] },
    { id:'infirmiereHalo', x:3, y:9, coul:'iris', dir:'bas', parler:['Approche du comptoir, je soigne tes robots.'] },
    { id:'promHalo1', x:13, y:5, coul:'noble', dir:'bas', bouge:[2, 1], parler:['Les colons de ta planète ont des robots que personne n\'a jamais vus ici.', 'Ils valent une fortune. Ne les vends pas.'] },
    { id:'promHalo2', x:20, y:10, coul:'gaston', dir:'gauche', parler:['Moi, je mine dans la ceinture du nord depuis quarante ans.', 'Astuce : les astéroïdes dorés, c\'est de l\'or. Tire dessus d\'abord.'] },
  ] }; })();

ZONES.stationHaloBar = (()=>{ const p = pieceStation(18, 12, [], 8);
  remplirPlan(p, 1, 2, 16, 4, '-');
  return {
  nom:'Halo-7 — Le Trou Noir', bord:' ', musique:'grotte', fond:'tour', plan:p,
  sorties:[ { x:8, y:11, vers:'stationHalo', ax:17, ay:2, dir:'bas' } ],
  meubles:[
    { d:'comptoir', x:4, y:4, l:8, h:1, lire:['Le barman pousse un verre vers toi : « Le premier est offert aux pilotes. Le deuxième, jamais. »'] },
    { d:'tele', x:15, y:1, l:2, h:1, anime:true, lire:['Le juke-box joue une vieille chanson de colons. Personne ne sait plus les paroles.'] },
    { d:'table', x:2, y:7, l:1, h:1, lire:['Gravé dans la table : « Abysse = or. Et la mort. »'] },
    { d:'table', x:6, y:8, l:1, h:1 }, { d:'table', x:11, y:8, l:1, h:1 }, { d:'table', x:15, y:7, l:1, h:1 },
    { d:'plante', x:0, y:10, l:1, h:1 }, { d:'plante', x:17, y:10, l:1, h:1 } ],
  pnj:[
    { id:'barman', x:7, y:3, coul:'pyro', dir:'bas', parler: ()=> D.drapeaux.braiseAube
        ? ['Barman : L\'Aube ? Le vaisseau des colons ? Sur Braise III ?', 'Barman : Alors la Voile… Les vieux disaient que les colons venaient de là-bas. Personne n\'y croyait.']
        : D.drapeaux.haloJournal
        ? ['Barman : Un journal de colons, dans les cavernes de Halo IV ? Et il parle de Braise ?', 'Barman : Les forgerons de Braise racontent qu\'une vieille épave dort au fond de leurs coulées.']
        : ['Barman : Ici, on parle de tout. Des pirates, des primes, et des colons.', 'Barman : Si tu cherches des histoires, descends sur Halo IV. Il y a des ruines.'] },
    { id:'barHalo1', x:3, y:6, coul:'rando', dir:'droite', parler:['Tu viens de la Colonie ? Vous êtes restés coupés du reste pendant cent ans.', 'Ici, on vous croyait morts de froid. Content de s\'être trompé.'] },
    { id:'barHalo2', x:12, y:7, coul:'nageur', dir:'gauche', parler:['Ombre, c\'est le repaire des pirates. Ils ont même une station, et ils y vendent.', 'Mais l\'or y paie mal : ils en ont déjà trop.'] },
    { id:'barHalo3', x:7, y:9, coul:'gaston', dir:'haut', parler: ()=> D.drapeaux.haloRuines
        ? ['Tu as vu les ruines de Halo IV ? Alors c\'est vrai… les colons se sont arrêtés là, avant ta planète.']
        : ['Sur Halo IV, il y a des ruines plus vieilles que la station.', 'Personne ne sait qui les a construites. Les robots qui vivent là-bas sont… différents.'] },
    { id:'joueuseBar', x:15, y:8, coul:'noble', dir:'gauche', dresseur:{ nom:'Joueuse Sélène', drapeau:'selene',
        avant:['Sélène : Une partie ? Mes robots contre les tiens. Le perdant paie la tournée.'],
        perdu:['Sélène : Bon. La tournée est pour moi.'], gain:{ argent:6000, ether:2 },
        apres:['Sélène : Reviens quand tu veux. J\'aime perdre contre des gens intéressants. Rarement.'],
        robots:[['envouteuse', 53], ['amante', 53], ['miroir', 54]] } },
  ] }; })();

/* =====================================================================================
   HALO IV : la plaine gelée (grande) et ses cavernes
   ===================================================================================== */
ZONES.haloIV = (()=>{ const L = 46, H = 32, p = planVide(L, H, 'n', 'R');
  // prairies de givre (robots), lacs gelés, rochers, chemins
  remplirPlan(p, 3, 3, 13, 9, '¨'); remplirPlan(p, 30, 4, 42, 10, '¨'); remplirPlan(p, 18, 20, 30, 27, '¨'); remplirPlan(p, 36, 18, 43, 28, '¨');
  remplirPlan(p, 16, 4, 24, 8, '*'); remplirPlan(p, 4, 14, 10, 19, '*'); remplirPlan(p, 33, 13, 38, 16, '*');
  // une crête rocheuse qui coupe la plaine, avec deux passages
  for (let x = 1; x < L - 1; x++) if (x !== 14 && x !== 15 && x !== 34 && x !== 35) poseCase(p, x, 12, 'R');
  // les ruines : une enceinte de piliers, ouverte au sud
  remplirPlan(p, 20, 14, 28, 18, ':'); for (let x = 19; x <= 29; x++) poseCase(p, x, 13, '|');
  for (let y = 14; y <= 18; y++){ poseCase(p, 19, y, '|'); poseCase(p, 29, y, '|'); } poseCase(p, 20, 18, '|'); poseCase(p, 28, 18, '|');
  // l'entrée des cavernes, au nord
  remplirPlan(p, 25, 1, 27, 2, 'g'); poseCase(p, 26, 0, 'g');
  [[2, 22], [10, 28], [41, 3], [16, 25], [7, 11], [31, 29], [43, 15], [12, 2]].forEach(([x, y])=> poseCase(p, x, y, 'o'));
  return {
  nom:'Halo IV — Plaine gelée', bord:'R', exterieur:true, musique:'route', fond:'neige', plan:p,
  sorties:[ { x:26, y:0, vers:'haloIVGrotte', ax:14, ay:20, dir:'haut' } ],
  accessoires:[ ['sapin', 2, 2], ['sapin', 44, 9], ['sapin', 13, 27], ['sapin', 28, 3], ['sapin', 39, 23], ['rocher', 35, 25], ['rocher', 8, 24] ],
  meubles:[ vaisseauPose(4, 25, 'halo'),
    { d:'statue', x:24, y:15, l:1, h:1, lire: ()=>{ D.drapeaux.haloRuines = true; sauver();
        return ['Une stèle couverte de givre. On y devine une carte : neuf soleils, et une flèche vers le plus petit.',
          'Gravé dans la langue des colons : « Halo IV n\'a pas voulu de nous. Nous repartons vers le froid. Que nos enfants nous pardonnent. »',
          'Ta colonie. Ils se sont arrêtés ici, avant elle.']; } },
    { d:'machine', x:21, y:14, l:1, h:2, anime:true, lire:['Une machine des colons. Elle ronronne encore, après cent ans.'] },
    { d:'cuve', x:27, y:14, l:1, h:2, lire:['Une cuve vide. Sur la vitre, l\'empreinte d\'une petite main de robot.'] },
    { d:'table', x:40, y:30, l:1, h:1, lire:['Le carnet du xénologue : « Les robots de Halo IV fuient la lumière des cavernes. Pourquoi ? »'] },
    { d:'machine', x:42, y:29, l:1, h:2, anime:true } ],
  objets:[ { id:'h4-a', x:24, y:17, quoi:'totalsoin', n:3 }, { id:'h4-b', x:40, y:5, quoi:'rappel', n:2 }, { id:'h4-c', x:5, y:15, quoi:'ether', n:3 },
           { id:'h4-d', x:20, y:26, quoi:'supercapsule', n:5 }, { id:'h4-e', x:42, y:20, quoi:'multiExp', n:1 } ],
  rencontres:{ taux:0.12, liste:[['detrousseur', 50, 54, 22], ['capitaine', 50, 54, 18], ['amante', 50, 54, 18], ['affame', 50, 54, 18], ['sentence', 52, 55, 14], ['envouteuse', 52, 55, 10]] },
  pnj:[
    { id:'xeno', x:39, y:28, coul:'rando', dir:'gauche', parler: ()=> D.drapeaux.haloJournal
        ? ['Xénologue : Le journal du capitaine des colons ? Dans les cavernes ? Fais voir…', 'Xénologue : « Braise ». Ils sont passés par Braise avant d\'arriver ici. Le chemin se remonte à l\'envers.']
        : D.drapeaux.haloRuines
        ? ['Xénologue : Tu as lu la stèle ? Neuf soleils… Ta colonie n\'était pas le but du voyage, seulement le dernier arrêt.', 'Xénologue : Les cavernes, au nord, gardent peut-être la suite.']
        : ['Xénologue : J\'étudie les robots d\'ici. Aucun n\'existe ailleurs.', 'Xénologue : Et les ruines, au milieu de la plaine… va voir la stèle.'] },
    { id:'mineurH4', x:36, y:7, coul:'marchand', dir:'bas', bouge:[2, 2], parler:['Il gèle à pierre fendre. Mais les cavernes du nord sont pleines de cristal.'] },
  ] }; })();

ZONES.haloIVGrotte = (()=>{ const L = 30, H = 22, p = planVide(L, H, 'g', 'R');
  // des galeries : murs de roche intérieurs
  remplirPlan(p, 1, 6, 10, 7, 'R'); remplirPlan(p, 14, 6, 28, 7, 'R'); poseCase(p, 12, 6, 'g');
  remplirPlan(p, 6, 13, 22, 14, 'R'); remplirPlan(p, 20, 9, 21, 13, 'R');
  remplirPlan(p, 3, 2, 8, 4, '*'); remplirPlan(p, 23, 16, 27, 19, '*');
  remplirPlan(p, 14, 20, 15, 21, 'g');
  // la chambre du capitaine, au fond
  remplirPlan(p, 22, 1, 28, 4, ':');
  return {
  nom:'Halo IV — Cavernes', bord:'R', musique:'grotte', fond:'grotte', partout:true, plan:p,
  sorties:[ { x:14, y:21, vers:'haloIV', ax:26, ay:1, dir:'bas' }, { x:15, y:21, vers:'haloIV', ax:26, ay:1, dir:'bas' } ],
  meubles:[
    { d:'ordi', x:26, y:1, l:1, h:1, lire: ()=>{ D.drapeaux.haloJournal = true; sauver();
        return ['Un terminal de colon, alimenté par un cristal. Le journal du capitaine s\'allume :',
          '« Jour 412. Braise nous a coûté l\'Aube, notre premier vaisseau. Nous l\'avons laissée dans la lave, avec ses morts. »',
          '« Halo IV refuse de nous nourrir. Il reste un monde froid, plus loin, que personne ne voudra nous prendre. Nous partons. »']; } },
    { d:'cuve', x:23, y:1, l:1, h:2, lire:['Des couchettes de colons, rangées comme dans un vaisseau.'] },
    { d:'machine', x:28, y:2, l:1, h:2, anime:true } ],
  objets:[ { id:'h4g-a', x:4, y:3, quoi:'hypercapsule', n:2 }, { id:'h4g-b', x:25, y:18, quoi:'totalsoin', n:2 }, { id:'h4g-c', x:2, y:19, quoi:'rappel', n:2 } ],
  rencontres:{ taux:0.1, liste:[['sentence', 52, 56, 25], ['envouteuse', 52, 56, 25], ['detrousseur', 52, 56, 25], ['miroir', 53, 56, 25]] },
  pnj:[] }; })();

/* =====================================================================================
   BRAISE : la station Forge-Braise et la planète Braise III
   ===================================================================================== */
ZONES.forgeQuai = (()=>{ const p = pieceStation(22, 14, [6, 15]);
  remplirPlan(p, 10, 2, 11, 13, '-'); poseCase(p, 10, 13, 'x'); poseCase(p, 11, 13, 'x');
  [[4, 6], [17, 6], [4, 10], [17, 10]].forEach(([x, y])=> poseCase(p, x, y, '|'));
  return {
  nom:'Forge-Braise — Quai', bord:' ', musique:'ville', fond:'forge', plan:p,
  sorties:[ { x:6, y:1, vers:'forgeGuilde', ax:8, ay:10, dir:'haut' }, { x:15, y:1, vers:'forgeFonderie', ax:11, ay:12, dir:'haut' } ],
  meubles:[ sas(10, 13, 'braise'),
    { d:'tele', x:3, y:1, l:2, h:1, anime:true, lire:['GUILDE — section de Braise.'] },
    { d:'tele', x:17, y:1, l:2, h:1, anime:true, lire:['FONDERIE — minerai, boutique, infirmerie.'] },
    { d:'machine', x:0, y:3, l:1, h:2, anime:true }, { d:'machine', x:21, y:3, l:1, h:2, anime:true },
    { d:'cuve', x:0, y:9, l:1, h:2, lire:['Du métal en fusion refroidit dans une cuve. Ça sent le fer chaud.'] }, { d:'cuve', x:21, y:9, l:1, h:2 },
    { d:'holo', x:13, y:5, l:1, h:1, anime:true, lire:['« Braise achète le cristal au meilleur prix de la galaxie. Le fer, elle en a trop. »'] } ],
  pnj:[
    { id:'quaiBraise1', x:7, y:8, coul:'pyro', dir:'droite', parler:['Bienvenue à Forge-Braise. Ici, on fond tout ce qui passe.', 'Ton cristal nous intéresse. Ton fer, beaucoup moins.'] },
    { id:'quaiBraise2', x:15, y:9, coul:'gaston', dir:'gauche', bouge:[1, 1], parler: ()=> D.drapeaux.haloJournal && !D.drapeaux.braiseAube
        ? ['Une épave de colons ? Oui, l\'Aube. Elle est en bas, sur Braise III, au bord de la grande coulée.', 'On n\'y descend pas. Les robots du coin sont nerveux.']
        : ['Sur Braise III, la lave coule comme des rivières. Mais il y a du minerai partout.'] },
  ] }; })();

ZONES.forgeGuilde = (()=>{ const p = pieceStation(18, 12, [], 8);
  return {
  nom:'Forge-Braise — Guilde', bord:' ', musique:'grotte', fond:'forge', plan:p,
  sorties:[ { x:8, y:11, vers:'forgeQuai', ax:6, ay:2, dir:'bas' } ],
  meubles:[
    { d:'comptoir', x:6, y:4, l:5, h:1, action: ()=> ESPACE.panneauStation('braise', ['guilde'], true) },
    { d:'comptoirSoin', x:13, y:8, l:4, h:1, action: ()=> soignerIci('Soigneur', 'forgeGuilde', 14, 10) },
    { d:'holo', x:1, y:2, l:1, h:1, anime:true, lire:['« Prime spéciale : Orlo Sans-Feu. Il a volé une cargaison entière de cristal. »'] },
    { d:'cuve', x:0, y:6, l:1, h:2 }, { d:'machine', x:17, y:2, l:1, h:2, anime:true } ],
  pnj:[
    { id:'guildeBraise', x:8, y:3, coul:'hector', dir:'bas', parler:['Section de Braise. Mêmes règles, plus de lave.'] },
    { id:'soigneurBraise', x:14, y:7, coul:'iris', dir:'bas', parler:['Approche, je soigne tes robots.'] },
    { id:'forgeronne', x:4, y:8, coul:'pyro', dir:'droite', dresseur:{ nom:'Forgeronne Ilka', drapeau:'ilka',
        avant:['Ilka : Tes robots viennent d\'une planète gelée ? Voyons s\'ils fondent.'],
        perdu:['Ilka : Ils ne fondent pas. Je retiens.'], gain:{ argent:10000, hypercapsule:2 },
        apres:['Ilka : L\'épave des colons, sur Braise III ? Prends de quoi soigner. Beaucoup.'],
        robots:[['artilleur', 56], ['duelliste', 56], ['geolier', 57], ['capitaine', 57]] } },
  ] }; })();

ZONES.forgeFonderie = (()=>{ const p = pieceStation(24, 14, [], 11);
  remplirPlan(p, 9, 6, 14, 10, '-');
  return {
  nom:'Forge-Braise — Fonderie', bord:' ', musique:'ville', fond:'forge', plan:p,
  sorties:[ { x:11, y:13, vers:'forgeQuai', ax:15, ay:2, dir:'bas' } ],
  meubles:[
    { d:'comptoir', x:2, y:4, l:4, h:1, action: ()=> ESPACE.panneauStation('braise', ['commerce'], true) },
    { d:'comptoir', x:18, y:4, l:4, h:1, action: ()=> ouvrirBoutique(BOUTIQUE_ESPACE()) },
    { d:'cuve', x:9, y:2, l:1, h:2, anime:true, lire:['Une cuve de fonte. Le métal y bouillonne en orange.'] }, { d:'cuve', x:14, y:2, l:1, h:2 },
    { d:'machine', x:0, y:7, l:1, h:2, anime:true }, { d:'machine', x:23, y:7, l:1, h:2, anime:true },
    { d:'table', x:4, y:10, l:1, h:1 }, { d:'table', x:19, y:10, l:1, h:1 } ],
  pnj:[
    { id:'mineraiBraise', x:3, y:3, coul:'marchand', dir:'bas', parler:['Le cristal, je le paie très cher. Le fer, à peine.'] },
    { id:'boutiqueBraise', x:19, y:3, coul:'leo', dir:'bas', parler:['Capsules et soins.'] },
    { id:'fondeur', x:12, y:8, coul:'rando', dir:'bas', bouge:[2, 1], parler:['Les colons de l\'Aube ? Ma grand-mère disait qu\'ils venaient de la Voile.', 'Une nébuleuse violette, au nord. Il n\'y a plus rien là-bas, paraît-il.'] },
  ] }; })();

ZONES.braiseIII = (()=>{ const L = 44, H = 32, p = planVide(L, H, 'g', 'R');
  // des rivières de lave, avec des gués de pierre
  for (let y = 1; y < H - 1; y++){ const x = 14 + Math.round(Math.sin(y / 4) * 2); if (y !== 8 && y !== 22){ poseCase(p, x, y, '%'); poseCase(p, x + 1, y, '%'); } }
  for (let x = 16; x < L - 1; x++){ const y = 13 + Math.round(Math.sin(x / 5) * 2); if (x !== 24 && x !== 38){ poseCase(p, x, y, '%'); poseCase(p, x, y + 1, '%'); } }
  // des champs de cendre et des rochers
  [[3, 3], [8, 18], [30, 4], [36, 24], [22, 27], [40, 9], [5, 10], [27, 19]].forEach(([x, y])=> poseCase(p, x, y, 'o'));
  // l'épave de l'Aube, au bord de la grande coulée (en haut à droite)
  remplirPlan(p, 30, 2, 41, 7, ':');
  return {
  nom:'Braise III', bord:'R', exterieur:true, musique:'route', fond:'forge', partout:true, plan:p,
  sorties:[],
  accessoires:[ ['rocher', 10, 6], ['rocher', 20, 3], ['rocher', 33, 27], ['rocher', 6, 26], ['rocher', 42, 17] ],
  meubles:[ vaisseauPose(3, 28, 'braise'),
    { d:'epave', x:33, y:3, l:3, h:1, lire:['L\'Aube. Un vaisseau de colons, à moitié fondu dans la roche. Son nom est encore lisible sur la coque.'] },
    { d:'ordi', x:37, y:4, l:1, h:1, lire: ()=>{ D.drapeaux.braiseAube = true; sauver();
        return ['Le dernier journal de l\'Aube, gravé sur une plaque qui a résisté à la lave :',
          '« Nous venons de la Voile. Nous fuyions quelque chose qui y dort. Nous l\'appelions le Premier Péché. »',
          '« Si nos enfants lisent ceci : ne retournez pas dans la Voile. Ou alors, allez-y armés. »']; } },
    { d:'cuve', x:31, y:3, l:1, h:2, lire:['Une cuve de transport. À l\'intérieur, des noyaux de robots éteints, alignés avec soin.'] },
    { d:'machine', x:40, y:3, l:1, h:2, anime:true, lire:['Un moteur de l\'Aube. Il tourne encore, au ralenti, depuis cent ans.'] } ],
  objets:[ { id:'b3-a', x:35, y:6, quoi:'hypercapsule', n:3 }, { id:'b3-b', x:8, y:5, quoi:'totalsoin', n:3 }, { id:'b3-c', x:25, y:25, quoi:'rappel', n:3 },
           { id:'b3-d', x:41, y:28, quoi:'multiExp', n:1 }, { id:'b3-e', x:20, y:9, quoi:'ether', n:3 } ],
  rencontres:{ taux:0.08, liste:[['artilleur', 54, 58, 20], ['duelliste', 54, 58, 20], ['geolier', 55, 58, 15], ['miroir', 54, 58, 15], ['affame', 54, 58, 15], ['capitaine', 54, 58, 15]] },
  pnj:[
    { id:'prospecteur', x:9, y:25, coul:'marchand', dir:'droite', parler: ()=> D.drapeaux.braiseAube
        ? ['Tu as trouvé l\'Aube ? Et sa plaque parle de la Voile ?', 'Je n\'irais pas là-bas pour tout l\'or d\'Abysse.']
        : ['Prospecteur : L\'épave ? Au nord-est, derrière les deux coulées. Les gués de pierre sont les seuls passages.'] },
  ] }; })();
