/* =====================================================================================
   CHAPITRE 4 — LES HAUTS-FOURNEAUX, LA VILLE DE LA COLÈRE
   La Route 4 s'enfonce dans la Mine de Cendre (rochers à pousser dans les trous).
   Les Hauts-Fourneaux : des ouvriers en grève, une championne enlevée par le Consortium,
   une fonderie aux chaînes de production (tapis roulants), l'arène de la forge
   (des jets de vapeur qui soufflent un pas sur trois), et en dessous, le cœur de la forge,
   où Kael — passé au Consortium — arrache le premier cristal pur : Projet Couronne, 1 / 7.
   ===================================================================================== */

/* ---------- Les personnages ---------- */
COUL.tamsin = { peau:'#8a5634', peau2:'#6a3c20', cheveux:'#ff6a20', casquette:'#ff6a20', visiere:'#202028', blanc:'#ffd060', haut:'#3a2a24', haut2:'#ff6a20', pantalon:'#2a2024', chaussure:'#5a5a68' };
COUL.ouvrier = { peau:'#e8b890', peau2:'#c89870', cheveux:'#3a2a1a', casquette:'#f0a020', visiere:'#202028', blanc:'#f0a020', haut:'#6a6a74', haut2:'#f07020', pantalon:'#4a4a54', chaussure:'#2a2a30' };
COUL.sable = { peau:'#f0d4c0', peau2:'#d0b4a0', cheveux:'#f0f0f4', casquette:'#202028', visiere:'#e03040', blanc:'#e03040', haut:'#1a1a20', haut2:'#e03040', pantalon:'#2a2a30', chaussure:'#101014' };
COUL.kaelH = Object.assign({}, COUL.kael, { haut:'#e8e8f0', haut2:'#c02838', pantalon:'#24242c' });
COUL.milo = { peau:'#c08a60', peau2:'#a06a40', cheveux:'#1a1a20', casquette:'#f07020', visiere:'#ffd060', blanc:'#ffffff', haut:'#f07020', haut2:'#ffd060', pantalon:'#3a4a6a', chaussure:'#202028' };
BADGES.push(['tamsin', 'Badge Braise']);
const FINAL = { duelliste:'souverain', kamikaze:'chef_de_guerre', affame:'increvable' };
Object.assign(OBJETS, {
  liquide: { nom:'Liquide de refroidissement', aide:'Un bidon bleu de la fonderie. Calme un robot qui surchauffe.', cle:true },
});

/* ---------- Les tuiles et les décors ---------- */
(function(){
  [0, 1, 2].forEach(i=>{ const t = canevas(T, T), g = t.getContext('2d'); px(g, 0, 0, T, T, '#c83810');
    const r = hasard(i * 7 + 3); for (let k = 0; k < 9; k++){ px(g, Math.floor(r() * 14), Math.floor(r() * 14), 3, 2, k % 3 ? '#ff8a20' : '#ffd060'); } px(g, 0, 0, T, 1, '#801808'); TUILES['lave' + i] = t; });
  // un pilier de fonte : dessus clair, face sombre, quatre rivets (rien d'orange, pour ne pas le confondre avec une grille)
  const p = canevas(T, T), g = p.getContext('2d'); px(g, 0, 0, T, T, '#1a1416'); px(g, 1, 0, 14, 7, '#8a8088'); px(g, 2, 1, 12, 5, '#a8a0a8');
  px(g, 1, 7, 14, 8, '#4a4248'); px(g, 1, 14, 14, 2, '#141012'); [[3, 9], [12, 9], [3, 12], [12, 12]].forEach(([x, y])=> px(g, x, y, 1, 1, '#c8c0c8')); TUILES.pilier = p;
})();
DECORS.rocherP = sprite(16, 16, g=>{ ellipse(g, 8, 9, 7, 6, '#7a6a62'); ellipse(g, 7, 8, 5, 4, '#9a8a80'); px(g, 5, 6, 2, 1, '#c0b0a8'); px(g, 9, 10, 3, 1, '#5a4a44'); px(g, 10, 7, 1, 3, '#5a4a44'); });
DECORS.trou = (()=>{ const c = canevas(T, T), g = c.getContext('2d'); ellipse(g, 8, 9, 7, 6, '#1a1210'); ellipse(g, 8, 10, 5, 4, '#060404'); px(g, 3, 4, 10, 1, '#4a3a34'); return c; })();
DECORS.vapeur = [0, 1, 2].map(f=> (()=>{ const c = canevas(16, 30), g = c.getContext('2d');
  for (let i = 0; i < 7; i++){ const y = 26 - i * 4, l = 6 + i + (f + i) % 3; g.fillStyle = 'rgba(255,255,255,' + (0.9 - i * 0.09) + ')'; g.beginPath(); g.ellipse(8 + ((f + i) % 3 - 1), y, l / 2, 3, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,140,40,0.8)'; g.fillRect(3, 27, 10, 3); return c; })());
DECORS.barricade = sprite(16, 16, g=>{ px(g, 1, 4, 14, 5, '#e8e8f0'); [1, 6, 11].forEach(x=> px(g, x, 4, 3, 5, '#c02838')); px(g, 2, 9, 2, 7, '#3a3a44'); px(g, 12, 9, 2, 7, '#3a3a44'); px(g, 7, 0, 2, 4, '#ff3050'); });
DECORS.petard = sprite(14, 14, g=>{ ellipse(g, 7, 8, 6, 5, '#c04020'); px(g, 4, 6, 2, 2, '#ffd060'); px(g, 8, 6, 2, 2, '#ffd060'); px(g, 6, 0, 2, 4, '#3a3a44'); px(g, 5, 0, 4, 1, '#ff8a20'); });
DECORS.grilleFermee = sprite(16, 16, g=>{ px(g, 0, 0, 16, 16, '#3a2e30'); [1, 5, 9, 13].forEach(x=> px(g, x, 0, 2, 16, '#8a7a70')); px(g, 0, 7, 16, 2, '#8a7a70'); });

/* ---------- Les rochers à pousser et les trous à combler ----------
   zone.rochers = [[x, y], …], zone.trous = [[x, y], …]. Un rocher tombé dans un trou y reste
   (le trou devient du sol). Les autres reprennent leur place quand on revient dans la zone. */
function preparerRochers(z){
  z.rocObjs = (z.rochers || []).map(([x, y], i)=>{
    const r = { d:'rocherP', x, y, x0:x, y0:y, l:1, h:1, img: DECORS.rocherP, i, lire:['Un rocher. Il bouge un peu quand on le pousse.'] };
    r.visible = ()=> !D.drapeaux['roc:' + z.id + ':' + i];
    r.action = ()=> pousserRocher(r.x, r.y, joueur.dir) ? undefined : parle('Le rocher ne bouge pas : quelque chose le bloque derrière.');
    z.decors.push(r); return r; });
  (z.trous || []).forEach(([x, y])=> z.decors.push({ d:'trou', x, y, l:1, h:1, img: DECORS.trou,
    visible: ()=> !D.drapeaux['trou:' + z.id + ':' + x + ',' + y], lire:['Un trou profond. Un rocher le comblerait.'] }));
}
function remettreRochers(){ (zone.rocObjs || []).forEach(r=>{ r.x = r.x0; r.y = r.y0; }); }
function pousserRocher(nx, ny, dir){
  const r = (zone.rocObjs || []).find(o=> o.x === nx && o.y === ny && o.visible());
  if (!r) return false;
  const [dx, dy] = DIRS[dir], bx = nx + dx, by = ny + dy;
  const trou = (zone.trous || []).find(([a, b])=> a === bx && b === by) && !D.drapeaux['trou:' + zone.id + ':' + bx + ',' + by];
  if (trou){ D.drapeaux['trou:' + zone.id + ':' + bx + ',' + by] = true; D.drapeaux['roc:' + zone.id + ':' + r.i] = true; sfx('ko'); sauver();
    scene(()=> parle('Le rocher bascule dans le trou. Le passage est comblé !')); return true; }
  if (estBloque(bx, by) || sortieEn(bx, by) || padEn(bx, by)) return true;   // il ne bouge pas
  r.x = bx; r.y = by; sfx('choix'); return true;
}

/* ---------- Les jets de vapeur : un jet souffle un pas sur trois (selon ton nombre de pas) ----------
   zone.jets = [[x, y, groupe], …]. On ne peut pas entrer dans un jet qui souffle ;
   si un jet se met à souffler sous tes pieds, la vapeur te renvoie à l'entrée. */
const phaseVapeur = ()=> (D.pas || 0) % 3;
const jetEn = (x, y)=> (zone.jets || []).find(([a, b])=> a === x && b === y);
function preparerJets(z){ (z.jets || []).forEach(([x, y, gr])=> z.decors.push({ d:'vapeur', x, y, l:1, h:1, img: DECORS.vapeur, visible: ()=> phaseVapeur() === gr,
  lire:['De la vapeur brûlante. Le jet souffle un pas sur trois.'] })); }
const surPasAvantForge = surPasZone;
surPasZone = function(){
  if (surPasAvantForge()) return true;
  const j = jetEn(joueur.cx, joueur.cy);
  if (j && phaseVapeur() === j[2]){
    scene(async ()=>{ sfx('ko'); const f = document.getElementById('flash'); f.style.background = '#ffffff'; f.style.opacity = '0.9'; await attendre(140);
      joueur.cx = joueur.vx = zone.depart[0]; joueur.cy = joueur.vy = zone.depart[1]; joueur.t = 1; joueur.dir = 'haut'; placerSuiveur();
      f.style.opacity = '0'; await attendre(160); f.style.background = '';
      await parle('Pschhh ! La vapeur te renvoie à l\'entrée.'); });
    return true;
  }
  return false;
};
/* les chemins tout faits (toucher l'écran) évitent les téléporteurs, les tapis et les jets */
function eviterEn(x, y){ return !!(padEn(x, y) || tapisEn(x, y) || jetEn(x, y)); }
const solPlusAvantForge = dessinerSolPlus;
dessinerSolPlus = function(temps, camX, camY){
  solPlusAvantForge(temps, camX, camY);
  // les grilles des jets : elles rougeoient juste avant de souffler
  const prochaine = ((D.pas || 0) + 1) % 3;
  for (const [x, y, gr] of (zone.jets || [])){ const sx = x * T - camX, sy = y * T - camY;
    ctx.fillStyle = '#1a1214'; ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
    ctx.fillStyle = gr === prochaine ? 'rgba(255,' + (110 + Math.round(60 * Math.sin(temps / 90))) + ',30,0.95)' : '#5a4a48';
    for (let i = 0; i < 3; i++) ctx.fillRect(sx + 4, sy + 4 + i * 3, T - 8, 1.5); }
  // les trous comblés : un peu d'éboulis
  for (const [x, y] of (zone.trous || [])) if (D.drapeaux['trou:' + zone.id + ':' + x + ',' + y]){ const sx = x * T - camX, sy = y * T - camY;
    ctx.fillStyle = '#5a4a44'; ctx.beginPath(); ctx.ellipse(sx + 8, sy + 9, 6, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#7a6a62'; ctx.fillRect(sx + 5, sy + 7, 3, 2); ctx.fillRect(sx + 9, sy + 10, 2, 2); }
};
function preparerForge(z){ decorsVivants(z); preparerRochers(z); preparerJets(z); }

/* =========================== LA ROUTE 4 : L'ENTRÉE DE LA MINE =========================== */
ZONES.route4.plan[3] = 'T..""""""..........T'; ZONES.route4.plan[4] = 'T..""""""..........T';
ZONES.route4.batiments = [{ x:14, y:1, cases:5, porte:2, vers:'mine', ax:10, ay:12, grotte:true }];
ZONES.route4.pnj.find(p=> p.id === 'eboulement').parler = ['Éboulement. La route des Hauts-Fourneaux est coupée.', 'Les ouvriers passent par la Mine de Cendre, au nord. Il y a des rochers à pousser, là-dedans.', 'Il fait chaud, par ici. Les robots de la Colère adorent ça.'];

/* =========================== LA MINE DE CENDRE =========================== */
ZONES.mine = {
  nom:'Mine de Cendre', bord:'R', musique:'grotte', partout:true, fond:'grotte', apres: preparerForge, surEntree: remettreRochers,
  plan:[ 'R'.repeat(20), 'R'.repeat(20), 'R'.repeat(13) + 'g'.repeat(6) + 'R', 'R'.repeat(13) + 'g'.repeat(7), 'R'.repeat(13) + 'g'.repeat(6) + 'R',
         'R'.repeat(15) + 'g' + 'RRRR', 'R' + 'g'.repeat(16) + 'RRR', 'R' + 'g'.repeat(8) + 'RRRRR' + 'ggg' + 'RRR', 'R' + 'g'.repeat(9) + 'RRRR' + 'ggg' + 'RRR',
         'R' + 'g'.repeat(9) + 'R'.repeat(10), 'R' + 'g'.repeat(16) + 'RRR', 'R' + 'g'.repeat(9) + 'R'.repeat(6) + 'g' + 'RRR', 'R' + 'g'.repeat(9) + 'xx' + 'R'.repeat(8), 'R'.repeat(20) ],
  sorties:[ { x:10, y:13, vers:'route4', ax:16, ay:5, dir:'bas' }, { x:11, y:13, vers:'route4', ax:16, ay:5, dir:'bas' }, { x:20, y:3, vers:'hautsFourneaux', ax:0, ay:7, dir:'droite' } ],
  rochers:[ [3, 8], [6, 8], [5, 10] ], trous:[ [10, 6], [11, 6] ],
  meubles:[ { d:'petard', x:16, y:11, l:1, h:1, visible: ()=> !D.drapeaux.petardTrouve, action: async ()=>{
    D.drapeaux.petardTrouve = true; sauver(); sfx('ramasse');
    await parle(['Un petit Kamikaze tremble au fond du cul-de-sac. Il porte un collier : « Pétard — Milo, Hauts-Fourneaux ».', 'Il te renifle… puis file vers la sortie, rassuré.']); } } ],
  objets:[ { id:'mi-huile', x:15, y:8, quoi:'superhuile', n:2 }, { id:'mi-ct', x:18, y:2, quoi:'ct_lanceflamme', n:1 } ],
  caches:[ { id:'mi-cache', x:1, y:12, quoi:'totalsoin', n:2 } ],
  rencontres:{ taux:0.07, liste:[['kamikaze', 30, 32, 25], ['bruleur', 30, 32, 25], ['provocateur', 31, 33, 20], ['tellurique', 31, 33, 15], ['piegeur', 30, 32, 10], ['berserk', 33, 34, 5]] },
  pnj:[
    { id:'mineur', x:3, y:12, coul:'ouvrier', dir:'droite', parler: ()=> D.drapeaux['trou:mine:11,6']
        ? ['Les deux trous sont bouchés ? Bien joué. La sortie des Hauts-Fourneaux est au nord-est.']
        : ['Le couloir du haut est coupé par deux trous.', 'Pousse les rochers dedans. Monte-les d\'abord dans le couloir, puis pousse-les vers la droite.', 'Si un rocher se coince, sors et reviens : ils reprennent leur place. Sauf ceux qui sont tombés.'] },
    { id:'mineurDresseur', x:14, y:7, coul:'ouvrier', dir:'bas', vue:2, dresseur:{ nom:'Mineur Gorran', drapeau:'gorran',
        avant:['Hé ! C\'est ma galerie, ici !'], perdu:['Bon, bon… fouille si tu veux.'], gain:{ argent:1800 },
        apres:['Avant, on extrayait du minerai. Maintenant le Consortium veut qu\'on fouille sous l\'arène. Ils cherchent quelque chose.'], robots:[['tellurique', 31], ['kamikaze', 31], ['bruleur', 32]] } },
  ],
};

/* =========================== LES HAUTS-FOURNEAUX =========================== */
const HF = (()=>{ const p = []; const L = 26;
  p.push('R'.repeat(L)); for (let i = 1; i <= 6; i++) p.push('R' + 'g'.repeat(24) + 'R'); p.push('='.repeat(L));
  for (let y = 8; y <= 18; y++){ let l = 'R' + 'g'.repeat(11) + '=' + 'g'.repeat(12) + 'R'; if (y === 9 || y === 10) l = 'R' + 'gggg' + '%%%%' + 'ggg' + '=' + 'g'.repeat(12) + 'R'; if (y === 8) l = l.slice(0, 13) + 'P' + l.slice(14); p.push(l); }
  p.push('R' + '%'.repeat(24) + 'R'); p.push('R' + '%'.repeat(24) + 'R'); p.push('R'.repeat(L)); return p; })();
const tamsinLibre = ()=> !!D.drapeaux.sable;
ZONES.hautsFourneaux = {
  nom:'Hauts-Fourneaux', bord:'R', exterieur:true, musique:'ville', fond:'forge',
  plan: HF,
  batiments:[ { x:2, y:2, cases:5, porte:2, vers:'centre4', ax:4, ay:7, hd:'centreForge' },
              { x:8, y:2, cases:5, porte:2, vers:'boutique4', ax:4, ay:7, hd:'boutiqueForge' },
              { x:15, y:1, cases:9, porte:4, vers:'usine', ax:7, ay:14, labo:true, toit:['#5a2a20', '#3a1a14', '#ff7020'], hd:'usineForge' },
              { x:16, y:12, cases:7, porte:3, vers:'arene4', ax:6, ay:13, labo:true, toit:['#c03010', '#801808', '#ff8040'], hd:'areneForge' },
              { x:2, y:12, cases:5, porte:2, vers:'maisonHF', ax:4, ay:7, hd:'maisonForge' } ],
  sorties:[ { x:-1, y:7, vers:'mine', ax:19, ay:3, dir:'gauche' } ],
  panneaux:{ '13,8':['HAUTS-FOURNEAUX', 'La ville de la Colère. Ici, on forge tout ce que la colonie utilise.', 'Nord : la fonderie du Consortium. Sud-est : l\'arène.'] },
  meubles:[ { d:'barricade', x:24, y:7, l:1, h:1, lire:['Barricade du Consortium. « Route 5 — zone militaire. Accès interdit. »'] },
            { d:'machine', x:21, y:9, l:2, h:1, lire:['Une forge publique. Le métal chauffe encore. Une affiche : « Grève ! Nos robots ne sont pas du charbon ! »'] } ],
  accessoires:[ ['rocher', 1, 17], ['rocher', 24, 2], ['rocher', 9, 13], ['lampadaireOr', 11, 6], ['lampadaireOr', 13, 6], ['lampadaireOr', 11, 17], ['lampadaireOr', 13, 17] ],
  objets:[ { id:'hf-sc', x:23, y:17, quoi:'supercapsule', n:3 } ],
  pnj:[
    { id:'gardeR5', x:24, y:6, coul:'extracteur', dir:'gauche', parler: ['Route 5 fermée. Zone militaire du Consortium.', 'La Directrice y fait passer ses convois. Personne n\'entre.'] },
    { id:'greviste1', x:18, y:17, coul:'ouvrier', dir:'droite', visible: ()=> !tamsinLibre(), parler: ['Grève ! Le Consortium a emmené Tamsin, notre championne, dans sa fonderie.', 'Tant qu\'elle n\'est pas libre, l\'arène reste fermée et les fours restent froids.'] },
    { id:'greviste2', x:20, y:17, coul:'ouvrier', dir:'gauche', visible: ()=> !tamsinLibre(), parler: ['La fonderie a une porte de service. Les gardes sont occupés avec nous, dehors.', 'Si quelqu\'un pouvait entrer…'] },
    { id:'porteArene', x:19, y:16, coul:'ouvrier', dir:'bas', visible: ()=> !tamsinLibre(), parler: ['Arène fermée. La championne n\'est pas là.', 'Elle a refusé de vendre le cristal de la forge. Le lendemain, des Extracteurs sont venus la chercher.'] },
    { id:'bram', x:14, y:11, coul:'ouvrier', dir:'gauche', parler: ()=> queteBram() },
    { id:'milo', x:8, y:16, coul:'milo', dir:'bas', bouge:[2, 1], parler: ()=> queteMilo() },
    { id:'vieilleHF', x:6, y:7, coul:'gaston', dir:'bas', parler: ['Quand j\'étais jeune, chaque forge avait son robot de la Colère.', 'On les nourrissait de charbon et de disputes. Ils travaillaient pour nous, pas pour une Directrice.'] },
  ],
};
ZONES.centre4 = copieInterieur(ZONES.centre, { x:4, y:8, vers:'hautsFourneaux', ax:4, ay:6, dir:'bas' });
ZONES.centre4.pnj.push({ id:'cs4', x:1, y:5, coul:'ouvrier', dir:'droite', parler: ['Ici, on soigne surtout des robots brûlés.', 'Contre la Colère, prends la Gourmandise : elle encaisse et elle se soigne.'] });
ZONES.boutique4 = copieInterieur(ZONES.boutique, { x:4, y:8, vers:'hautsFourneaux', ax:10, ay:6, dir:'bas' });
ZONES.boutique4.meubles.find(m=> m.d === 'comptoir').action = ()=> ouvrirBoutique(['supercapsule', 'superhuile', 'totalsoin', 'ether', 'rappel', 'restes', 'griffeRapide', 'ct_hydrocanon', 'ct_lanceflamme']);
ZONES.maisonHF = copieInterieur(ZONES.maison, { x:4, y:8, vers:'hautsFourneaux', ax:4, ay:16, dir:'bas' }, { nom:'Maison de Milo',
  pnj:[{ id:'mereMilo', x:6, y:3, coul:'nina', dir:'gauche', parler: ()=> D.drapeaux.petardTrouve
    ? ['Pétard est rentré tout seul, couvert de cendre ! Milo n\'arrête pas de sourire.']
    : ['Milo cherche son Kamikaze partout. Il a filé dans la Mine de Cendre quand les machines du Consortium ont commencé à creuser.'] }] });

/* =========================== LA FONDERIE DU CONSORTIUM =========================== */
/* grille vérifiée au solveur : 27 coups au plus court, aucune impasse (. sol, ~ métal en fusion, L R U D tapis) */
const FONDERIE = [
  '~~~~...M.~~~~~~', '~~~~.....~~~~~~', 'L~~R~UDU~~URU.R', '.~...R...D.RU.R', 'DR..D.U~LL.D..U', '~UU.UL.D.D..UUU',
  'D.~~L..~R~L.D.U', '~...U..U.U~.U..', 'UUD.L~.DL...~~.', 'U~.~.~D.LL..~U.', '~~~~.~.UU...LUD', 'UU.~~.R.RRLRU.U', '...............', '.......x.......' ];
const tapisFonderie = {};
FONDERIE.forEach((l, y)=> [...l].forEach((c, x)=>{ if (SENS[c]) tapisFonderie[x + ',' + (y + 2)] = SENS[c]; }));
ZONES.usine = {
  nom:'Fonderie du Consortium', bord:' ', musique:'grotte', fond:'forge', apres: preparerForge,
  plan:[ 'K'.repeat(15), 'k'.repeat(15), ...FONDERIE.map(l=> l.replace(/[.LRUDM]/g, ':').replace(/~/g, '%')) ],
  tapis: tapisFonderie,
  sorties:[ { x:7, y:16, vers:'hautsFourneaux', ax:19, ay:5, dir:'bas' } ],
  meubles:[ { d:'laserRouge', x:4, y:3, l:1, h:1, visible: ()=> !D.drapeaux.sable, lire:['Un champ de force enferme Tamsin. Il dépend de la Commandante.'] },
            { d:'machine', x:10, y:2, l:2, h:1, lire:['Plan de forage : « Cible : cristal pur de la forge, sous l\'arène. Équipe : K. — Priorité absolue. »'] } ],
  objets:[ { id:'us-liquide', x:2, y:15, quoi:'liquide', n:1 } ],
  pnj:[
    { id:'extUs1', x:11, y:12, coul:'extracteur', dir:'gauche', vue:2, dresseur:{ nom:'Extracteur Doss', drapeau:'doss',
        avant:['Personne ne passe la chaîne de production. Surtout pas toi.'], perdu:['La chaîne… t\'a laissé passer ?'], gain:{ argent:2000 },
        apres:['Les tapis ne s\'arrêtent jamais. Il faut savoir où ils t\'emmènent avant de monter dessus.'], robots:[['artilleur', 33], ['sangsue', 32], ['tout_ou_rien', 33]] } },
    { id:'extUs2', x:10, y:7, coul:'extractrice', dir:'bas', vue:2, dresseur:{ nom:'Extractrice Rhea', drapeau:'rhea',
        avant:['La Commandante a dit : aucun témoin.'], perdu:['Elle va me faire vider moi aussi…'], gain:{ argent:2000 },
        apres:['Ils creusent sous l\'arène. Un garçon aux cheveux rouges dirige le forage. Il porte notre blanc, maintenant.'], robots:[['riposteur', 33], ['geolier', 33]] } },
    { id:'tamsinCage', x:4, y:2, coul:'tamsin', dir:'bas', visible: ()=> !D.drapeaux.sable, parler: ['Tamsin : Toi ! Ne reste pas planté là.', 'Bats Sable, la Commandante. Son robot de tête coupe le champ de force.'] },
    { id:'sable', x:7, y:2, coul:'sable', dir:'bas', dresseur:{ nom:'Commandante Sable', drapeau:'sable',
        avant:['Commandante Sable. Tu as traversé ma chaîne de production. Joli.', 'Tamsin refuse de vendre le cristal de sa forge. Alors nous le prendrons pendant qu\'elle est ici.', 'Le Projet Couronne n\'attend pas les championnes têtues.'],
        perdu:['… Tch. Peu importe.', 'Le forage est déjà sous l\'arène. Tu arrives trop tard, de toute façon.'], gain:{ argent:4000, supercapsule:5, totalsoin:3 },
        apres:['Le cristal de la Colère sera à nous avant la nuit.'], robots:[['berserk', 34], ['artilleur', 34], ['tout_ou_rien', 35], ['chef_de_guerre', 36]],
        ensuite: async ()=>{ majPersonnages();
          await parle(['Le champ de force grésille et s\'éteint.', 'Tamsin : Enfin ! Des jours que j\'écoute leurs machines creuser.', 'Tamsin : Si ce qu\'elle dit est vrai, ils sont sous mon arène. Rejoins-moi là-bas. Et prépare-toi à te brûler.']);
          D.drapeaux.tamsinParti = true; sauver(); majPersonnages(); } } },
  ],
};

/* =========================== L'ARÈNE DE LA FORGE =========================== */
/* grille vérifiée au solveur, depuis chacune des trois phases : 23 coups au plus court
   (. sol, | pilier, 0 1 2 jets de vapeur : chacun souffle quand (pas % 3) vaut son chiffre) */
const FORGE = [ '###...M...###', '###.......###', '.0.1.#.0#..##', '10.####..##.#', '2.0##.0....##', '...1#2021.1.#', '.........###.',
  '.#.#2#2#.21#0', '0..2.#2.0.#..', '.1...0#.2.0.#', '#....####2..#', '.............', '......x......' ];
const jetsForge = [];
FORGE.forEach((l, y)=> [...l].forEach((c, x)=>{ if ('012'.includes(c)) jetsForge.push([x, y + 2, +c]); }));
ZONES.arene4 = {
  nom:'Arène des Hauts-Fourneaux', bord:' ', musique:'ville', fond:'forge', apres: preparerForge,
  plan:[ 'K'.repeat(13), 'k'.repeat(13), ...FORGE.map(l=> l.replace(/#/g, '|').replace(/[.M012]/g, ':')) ],
  jets: jetsForge, depart:[6, 13],
  sorties:[ { x:6, y:15, vers:'hautsFourneaux', ax:19, ay:16, dir:'bas' }, { x:3, y:1, vers:'coeurForge', ax:5, ay:7, dir:'haut' } ],
  escaliers:[ { x:3, y:1, monte:false } ],
  meubles:[ { d:'grilleFermee', x:3, y:2, l:1, h:1, visible: ()=> !D.drapeaux.tamsin, lire:['Une grille scellée. En dessous, on entend des machines creuser.'] },
            { d:'statueArene', x:9, y:2, l:1, h:1, lire: ()=> ['ARÈNE DES HAUTS-FOURNEAUX', 'Championne : Tamsin Ferro.' + (D.drapeaux.tamsin ? ' Vainqueur : toi !' : ''), 'Regarde les grilles : celles qui rougeoient vont souffler au prochain pas.'] } ],
  pnj:[
    { id:'forgeron1', x:2, y:5, coul:'ouvrier', dir:'droite', vue:1, dresseur:{ nom:'Forgeron Hal', drapeau:'hal',
        avant:['Tu marches trop vite. La vapeur, elle, attend son tour.'], perdu:['Ouf. Chaud.'], gain:{ argent:2200 },
        apres:['Les grilles rouges soufflent au prochain pas. Parfois, il faut faire un pas en arrière pour laisser passer le jet.'], robots:[['bruleur', 33], ['provocateur', 34]] } },
    { id:'forgeron2', x:8, y:9, coul:'ouvrier', dir:'gauche', vue:1, dresseur:{ nom:'Fondeuse Ida', drapeau:'ida',
        avant:['La Colère, c\'est de l\'énergie. Encore faut-il la diriger.'], perdu:['Bien dirigée, la tienne.'], gain:{ argent:2200 },
        apres:['Tamsin envoie toujours son Chef de guerre en dernier. Un robot de la Gourmandise tiendra le choc.'], robots:[['kamikaze', 34], ['riposteur', 34]] } },
    { id:'tamsin', x:6, y:2, coul:'tamsin', dir:'bas', visible: ()=> D.drapeaux.sable, dresseur:{ nom:'Tamsin Ferro', drapeau:'tamsin',
        avant:['Tamsin Ferro, championne des Hauts-Fourneaux.', 'Merci de m\'avoir sortie de là. Mais ici, personne n\'a de dette envers personne.', 'La Colère, ce n\'est pas crier. C\'est refuser. Montre-moi ce que tu refuses, toi.'],
        perdu:['… Voilà une colère bien placée.', 'Prends le Badge Braise.'], gain:{ argent:5000, supercapsule:5, ct_lanceflamme:1 },
        apres:['Le cristal de la forge est sous nos pieds. Descends voir s\'il y est encore. J\'ai peur que non.'],
        robots:[['provocateur', 34], ['tellurique', 35], ['artilleur', 35], ['chef_de_guerre', 38]],
        ensuite: async ()=>{ await parle(['Le sol tremble. Sous l\'arène, une foreuse hurle.', 'Tamsin : La grille ! Ils sont dans le cœur de la forge. Vas-y, je te suis !']); } } },
  ],
};

/* =========================== LE CŒUR DE LA FORGE =========================== */
ZONES.coeurForge = {
  nom:'Cœur de la forge', bord:' ', musique:'grotte', fond:'forge', apres: decorsVivants,
  plan:[ 'K'.repeat(11), 'k'.repeat(11), '::%%%%%%%::', ':::%%:%%:::', ':::::::::::', ':::::::::::', ':::::::::::', ':::::::::::', ':::::x:::::' ],
  sorties:[ { x:5, y:9, vers:'arene4', ax:3, ay:2, dir:'bas' } ],
  meubles:[ { d:'machine', x:1, y:2, l:1, h:1, lire:['Une foreuse du Consortium, encore brûlante. Son logo : un H couronné.'] },
            { d:'machine', x:9, y:2, l:1, h:1, lire:['Une caisse vide, capitonnée. Elle avait la forme d\'un cristal.'] } ],
  pnj:[ { id:'kael6', x:5, y:4, coul:'kaelH', dir:'bas', visible: ()=> !D.drapeaux.kael6, parler: ()=> sceneKaelCoeur() } ],
  entree: async ()=>{ if (!D.drapeaux.kael6) await sceneKaelCoeur(); },
};
async function sceneKaelCoeur(){
  const kael = zone.pnjVivants.find(p=> p.def.id === 'kael6'); if (kael) kael.dir = 'bas';
  joueur.dir = 'haut';
  const sien = FINAL[CONTRE[D.drapeaux.starter]] || 'souverain';
  const ok = await duelKael(6, [['miroir', 36], ['endormeur', 36], ['garde_royale', 37], [sien, 39]],
    ['Kael : Tu arrives toujours un peu trop tard.', 'Il porte le manteau blanc du Consortium. Dans sa main, un cristal rouge pulse comme un cœur.',
     'Kael : Le premier cristal pur. La Colère. Vandaar avait raison : les champions dormaient dessus.',
     'Kael : Tu veux me l\'arracher ? Alors bats-moi. Pour une fois, ça comptera vraiment.'],
    ['Kael : … Ça ne change rien.', 'Une navette du Consortium descend dans le puits de forage, sirène hurlante. Kael saute à bord.',
     'Kael : Le cristal part chez Vandaar. Tu as gagné le combat. Pas la guerre.'],
    ['Kael : Tu vois ? Même toi, tu ne peux plus m\'arrêter.', 'Une navette du Consortium l\'emporte par le puits de forage.'], 4000);
  D.drapeaux.couronne = 1; sauver(); majPersonnages();
  const f = document.getElementById('flash'); f.style.background = '#ff3050';
  for (let i = 0; i < 2; i++){ f.style.opacity = '0.5'; await attendre(90); f.style.opacity = '0'; await attendre(90); }
  f.style.background = '';
  await parle(['Sur la foreuse, un écran s\'allume. La silhouette rouge de Vandaar.',
    'Vandaar : Projet Couronne : un cristal sur sept. Merci, Kael.',
    'Vandaar : Et merci à toi aussi, petit. Chaque championne que tu affaiblis me facilite la tâche.',
    'L\'écran s\'éteint. Tamsin descend l\'escalier en courant.',
    'Tamsin : Ils l\'ont pris… Alors il va falloir aller le chercher. Route 5, la zone militaire. Pas tout de suite : soigne-toi d\'abord.']);
  if (!ok) return;
}

/* =========================== LES QUÊTES =========================== */
async function queteBram(){
  if (D.drapeaux.bramFini){ await parle(['Bram : Mon Berserk refroidit enfin la nuit. Il ronronne comme une forge éteinte.']); return; }
  if (D.sac.liquide){ delete D.sac.liquide; D.drapeaux.bramFini = true; donner('ct_lanceflamme', 1); donner('argent', 2000); sauver(); sfx('soin');
    await parle(['Bram : Du liquide de la fonderie ? Tu l\'as volé au Consortium ? J\'adore.', 'Il le verse dans le radiateur de son Berserk. Le robot cesse de trembler.', 'Bram : Prends ça. Une CT Rage aveugle et 2000 crédits. Tu les as mérités.', 'Tu reçois une CT Rage aveugle et 2000 crédits !']); return; }
  await parle(['Bram : Mon Berserk surchauffe. Le Consortium nous a fait travailler nos robots jour et nuit.', 'Leur cristal de Colère s\'emballe. Il faudrait du liquide de refroidissement… La fonderie en est pleine.']);
}
async function queteMilo(){
  if (D.drapeaux.miloFini){ await parle(['Milo : Pétard ne me quitte plus ! Il a peur des machines, maintenant.']); return; }
  if (D.drapeaux.petardTrouve){ D.drapeaux.miloFini = true; donner('supercapsule', 5); donner('rappel', 2); sauver(); sfx('soin');
    await parle(['Milo : PÉTARD ! Il est rentré ! Il dit que c\'est toi qui l\'as trouvé !', 'Milo : Tiens, c\'est mes économies de capsules. Et deux Rappels.', 'Tu reçois 5 Super-Capsules et 2 Rappels !']); return; }
  await parle(['Milo : Mon Kamikaze, Pétard, a eu peur des foreuses. Il s\'est enfui dans la Mine de Cendre.', 'Il est tout petit. Il a dû se cacher tout au fond…']);
}

/* =========================== LES BÂTIMENTS DE LA FORGE =========================== */
Object.assign(VARIANTES_HD, {
  centreForge:   ['centre', (s)=> dorer(s, '#c05030', 0.4)],
  boutiqueForge: ['boutique', (s)=> dorer(s, '#c05030', 0.45)],
  maisonForge:   ['maison', (s)=> dorer(s, '#8a5040', 0.5)],
  areneForge:    ['arene', (s)=> dorer(s, '#ff5010', 0.75)],
  usineForge:    ['labo', (s)=> usineForge(s)],
});
CADRE_HD.usineForge = [9, 7];
function usineForge(src){
  const base = dorer(src, '#6a3020', 0.8), w = src.width, h = src.height, H = Math.round(h * 1.6);
  const c = canevas(w, H), g = c.getContext('2d'), top = H - h;
  [[0.18, 0.1], [0.42, 0.13], [0.7, 0.1]].forEach(([x, l], i)=>{ const cx = w * x, lw = w * l, ht = top + h * 0.3 - i * h * 0.05;
    g.fillStyle = '#2a1410'; g.fillRect(cx, H - h * 0.7 - ht, lw, ht + 2); g.fillStyle = '#ff7020'; g.fillRect(cx, H - h * 0.7 - ht, lw, h * 0.03);
    g.fillStyle = 'rgba(60,40,40,0.55)'; for (let k = 0; k < 4; k++){ g.beginPath(); g.arc(cx + lw / 2 + k * w * 0.02, H - h * 0.7 - ht - h * (0.06 + k * 0.07), w * (0.03 + k * 0.012), 0, 7); g.fill(); } });
  g.drawImage(base, 0, top); c.hd = true; return c;
}
(function relancerVariantes(){ let reste = 0; for (const [cle, [src, f]] of Object.entries(VARIANTES_HD)){ if (DECOR_HD[cle]) continue; if (DECOR_HD[src]) DECOR_HD[cle] = f(DECOR_HD[src]); else reste++; } if (reste) setTimeout(relancerVariantes, 400); })();
