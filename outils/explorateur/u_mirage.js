/* =====================================================================================
   CHAPITRE 5 — LA ROUTE 5 (ZONE MILITAIRE) ET MIRAGE, LA CITÉ DE L'ENVIE
   Route 5 : des sentinelles du Consortium tournent sur elles-mêmes tous les deux pas ;
   si l'une d'elles te voit, on te reconduit à l'entrée. Kael, escorte du convoi, te laisse passer.
   Mirage : la championne Céleste n'est pas celle qu'on croit. La vraie est enfermée dans la
   Galerie des Reflets, où ton reflet bouge en miroir de toi. L'imposteure s'appelle Nyx.
   Toutes les énigmes ont été vérifiées au solveur (pas d'impasse, une solution à chaque fois).
   ===================================================================================== */

/* ---------- Les personnages ---------- */
COUL.celeste = { peau:'#f4dccc', peau2:'#d8bcac', cheveux:'#d8e4f4', casquette:'#d8e4f4', visiere:'#80e8ff', blanc:'#ffffff', haut:'#c8d8f0', haut2:'#80e8ff', pantalon:'#6a7aa8', chaussure:'#e8f0ff' };
COUL.nyx = { peau:'#e8ccbc', peau2:'#c8ac9c', cheveux:'#18181e', casquette:'#18181e', visiere:'#a040ff', blanc:'#a040ff', haut:'#1a1a24', haut2:'#a040ff', pantalon:'#14141a', chaussure:'#0a0a10' };
COUL.soldat = { peau:'#e0c0a0', peau2:'#c0a080', cheveux:'#3a3a44', casquette:'#4a4c58', visiere:'#e03040', blanc:'#e03040', haut:'#5a5c68', haut2:'#c02838', pantalon:'#3a3c48', chaussure:'#1a1a20' };
COUL.collectionneur = { peau:'#f0d0b0', peau2:'#d0b090', cheveux:'#a8a8b0', casquette:'#6a3a8a', visiere:'#d0a020', blanc:'#ffffff', haut:'#6a3a8a', haut2:'#d0a020', pantalon:'#2a2a3a', chaussure:'#18181e' };
COUL.pia = { peau:'#a87050', peau2:'#885030', cheveux:'#40e0d0', casquette:'#40e0d0', visiere:'#202028', blanc:'#40e0d0', haut:'#2a3a4a', haut2:'#40e0d0', pantalon:'#1a2a3a', chaussure:'#202028' };
BADGES.push(['celeste', 'Badge Reflet']);

/* ---------- Les décors et la tuile de vitrine ---------- */
(function(){ const c = canevas(T, T), g = c.getContext('2d'); px(g, 0, 0, T, T, '#b8d8e8'); px(g, 1, 1, 14, 10, '#d8f0ff'); px(g, 2, 2, 3, 6, '#ffffff');
  px(g, 0, 11, T, 5, '#6a8aa8'); px(g, 0, 15, T, 1, '#3a5a78'); px(g, 9, 4, 4, 1, '#ffffff'); TUILES.vitrine = c; })();
DECORS.camera = sprite(10, 12, g=>{ px(g, 4, 6, 2, 6, '#3a3a44'); px(g, 0, 1, 10, 5, '#2a2a34'); px(g, 1, 2, 3, 3, '#a040ff'); px(g, 2, 3, 1, 1, '#ffffff'); px(g, 8, 0, 2, 2, '#ff3050'); });
DECORS.porteVerre = [laserImg('#80e8ff', 0), laserImg('#80e8ff', 1)];

/* =========================== LES SENTINELLES =========================== */
/* pnj.sentinelle = ['bas', 'gauche', …] : la sentinelle change de direction tous les deux pas, et voit à 4 cases */
const dirSentinelle = (p)=> p.def.sentinelle[Math.floor((D.pas || 0) / 2) % p.def.sentinelle.length];
function casesVues(p){
  const [dx, dy] = DIRS[dirSentinelle(p)], v = []; let x = p.cx, y = p.cy;
  for (let k = 0; k < 4; k++){ x += dx; y += dy; if (x === joueur.cx && y === joueur.cy){ v.push([x, y]); break; } if (estBloque(x, y)) break; v.push([x, y]); }
  return v;
}
const surPasAvantMirage = surPasZone;
surPasZone = function(){
  if (surPasAvantMirage()) return true;
  for (const p of (zone.pnjVivants || [])){ if (!p.def.sentinelle) continue; p.dir = dirSentinelle(p);
    if (casesVues(p).some(([x, y])=> x === joueur.cx && y === joueur.cy)){
      scene(async ()=>{ exclamation = { p, jusqua: performance.now() + 700 }; sfx('rencontre'); await attendre(500);
        await parle(['Sentinelle : Halte ! Zone militaire !', 'Les soldats te raccompagnent à l\'entrée de la route.']);
        fondu.style.opacity = '1'; await attendre(200);
        joueur.cx = joueur.vx = zone.depart[0]; joueur.cy = joueur.vy = zone.depart[1]; joueur.t = 1; joueur.dir = 'droite'; placerSuiveur();
        await attendre(60); fondu.style.opacity = '0'; });
      return true; }
  }
  if (zone.jumeau) verifierJumeau();
  return false;
};

/* =========================== LE REFLET (salles à miroir) ===========================
   zone.jumeau = { depart:[x, y], rect:[x1, y1, x2, y2], miroir:'h' (gauche/droite inversés) ou 'v' (haut/bas), A:[x, y], B:[x, y] }
   Le reflet fait le même pas que toi, en miroir, s'il le peut. Toi sur A et lui sur B : la porte s'ouvre. */
const jumeauResolu = (z)=> !!D.drapeaux['jumeau:' + z.id];
function placerJumeau(){
  const z = zone; if (!z.jumeau) return;
  if (jumeauResolu(z)){ z.jumeauPerso = null; majPersonnages(); return; }
  if (!z.jumeauPerso){ z.jumeauPerso = nouveauPerso(z.jumeau.depart[0], z.jumeau.depart[1], 'joueur', 'bas'); z.jumeauPerso.fantome = true; }
  const j = z.jumeauPerso; j.cx = j.vx = z.jumeau.depart[0]; j.cy = j.vy = z.jumeau.depart[1]; j.t = 1; j.dir = 'bas';
  majPersonnages();
}
function bougerJumeau(dir){
  const z = zone, j = z.jumeauPerso; if (!j || !z.jumeau) return;
  if (j.t < 1) arriver(j);
  const m = z.jumeau.miroir; let d = dir;
  if (m.includes('h')) d = { gauche:'droite', droite:'gauche' }[d] || d;
  if (m.includes('v')) d = { haut:'bas', bas:'haut' }[d] || d;
  const [dx, dy] = DIRS[d], nx = j.cx + dx, ny = j.cy + dy, [x1, y1, x2, y2] = z.jumeau.rect;
  j.dir = d;
  if (nx < x1 || nx > x2 || ny < y1 || ny > y2 || estBloque(nx, ny)) return;
  j.vx = nx; j.vy = ny; j.t = 0; j.duree = joueur.duree; j.pied ^= 1;
}
function verifierJumeau(){
  const z = zone, j = z.jumeauPerso; if (!j || jumeauResolu(z)) return;
  if (joueur.cx === z.jumeau.A[0] && joueur.cy === z.jumeau.A[1] && j.vx === z.jumeau.B[0] && j.vy === z.jumeau.B[1]){
    D.drapeaux['jumeau:' + z.id] = true; sauver(); sfx('porte');
    scene(async ()=>{ await attendre(250); await parle(['Les deux plaques s\'allument en même temps.', 'Ton reflet te fait un petit signe… et s\'efface. Quelque chose s\'est ouvert.']); placerJumeau(); });
  }
}
const solPlusAvantMirage = dessinerSolPlus;
dessinerSolPlus = function(temps, camX, camY){
  solPlusAvantMirage(temps, camX, camY);
  // le reflet suit le rythme de tes pas
  const j = zone.jumeauPerso; if (j && j.t < 1){ j.t = joueur.t >= 1 ? 1 : joueur.t; if (j.t >= 1) arriver(j); }
  // les plaques du reflet
  if (zone.jumeau && !jumeauResolu(zone)) [[zone.jumeau.A, '#40e0ff'], [zone.jumeau.B, '#ff60d0']].forEach(([[x, y], c])=>{
    const sx = x * T - camX, sy = y * T - camY, k = (Math.sin(temps / 250) + 1) / 2;
    ctx.fillStyle = '#2a2a3a'; ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4); ctx.fillStyle = c; ctx.globalAlpha = 0.55 + 0.45 * k; ctx.fillRect(sx + 4, sy + 4, T - 8, T - 8); ctx.globalAlpha = 1; });
  // les sentinelles : leur regard au sol, en rouge
  for (const p of (zone.pnjVivants || [])){ if (!p.def.sentinelle) continue; p.dir = dirSentinelle(p);
    if (p.def.visible && !p.def.visible()) continue;
    ctx.fillStyle = 'rgba(255,40,60,' + (0.22 + 0.08 * Math.sin(temps / 160)) + ')';
    for (const [x, y] of casesVues(p)) ctx.fillRect(x * T - camX + 1, y * T - camY + 1, T - 2, T - 2); }
  // les portes de verre fermées des galeries
  for (const s of (zone.sorties || [])) if (s.si && !s.si() && s.verre){ const sx = s.x * T - camX, sy = s.y * T - camY;
    ctx.drawImage(DECORS.porteVerre[Math.floor(temps / 300) % 2], sx, sy); }
};

/* =========================== LA ROUTE 5 : ZONE MILITAIRE =========================== */
const ROUTE5 = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT', 'T............o.......o.......T', 'T..oooo......o...o...o...oo..T', 'T..o.........o...o.......o...T',
  'T..o...oooo......o...ooo.o...T', 'T......o.....ooooo.......o...T', '.......o...............o......', 'T..ooooo...oooo...oooo.o.....T',
  'T..........o.........o.......T', 'T""oo..o...o..ooooo..o..ooo..T', 'T""....o......o...........o..T', 'T""....o......o...........o..T', 'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT' ];
const SENTINELLES = [ [22, 3, ['droite', 'bas', 'haut', 'gauche']], [20, 5, ['bas', 'droite']], [24, 6, ['haut', 'droite']], [6, 8, ['gauche', 'bas', 'droite', 'haut']], [19, 6, ['droite', 'gauche']], [10, 6, ['gauche', 'droite']] ];
ZONES.route5 = {
  nom:'Route 5 — Zone militaire', bord:'T', exterieur:true, musique:'route', depart:[0, 6],
  plan: ROUTE5,
  sorties:[ { x:-1, y:6, vers:'hautsFourneaux', ax:23, ay:7, dir:'gauche' }, { x:30, y:6, vers:'mirage', ax:0, ay:7, dir:'droite' } ],
  panneaux:{},
  meubles:[ { d:'barricade', x:3, y:1, l:1, h:1, lire:['« ZONE MILITAIRE — CONSORTIUM HALCYON. Toute personne repérée sera reconduite. »'] } ],
  objets:[ { id:'r5-a', x:28, y:11, quoi:'totalsoin', n:2 }, { id:'r5-b', x:15, y:1, quoi:'supercapsule', n:3 }, { id:'r5-c', x:1, y:1, quoi:'rappel', n:1 } ],
  rencontres:{ taux:0.12, liste:[['chapardeur', 34, 36, 25], ['copieur', 34, 36, 20], ['sangsue', 35, 36, 15], ['brute', 34, 36, 20], ['miroitier', 35, 37, 15], ['plein_regime', 36, 37, 5]] },
  pnj:[
    ...SENTINELLES.map(([x, y, dirs], i)=> ({ id:'sent' + i, x, y, coul:'soldat', dir:dirs[0], sentinelle:dirs,
      parler:['Sentinelle : … Tu n\'as rien à faire ici.', 'Je tourne la tête tous les deux pas. Ordre de la Commandante.'] })),
    { id:'soldat5', x:2, y:5, coul:'soldat', dir:'bas', parler:['Soldat : Les sentinelles changent de direction tous les deux pas.', 'Regarde le sol : le rouge, c\'est là qu\'elles regardent. Attends le bon moment.'] },
    { id:'kaelR5', x:28, y:5, coul:'kaelH', dir:'gauche', visible: ()=> !D.drapeaux.kaelR5, parler: async ()=>{
      await parle(['Kael : …', 'Kael : Le convoi est passé hier soir. Avec le cristal de la Colère.', 'Kael : Tu sais ce que j\'ai vu, dans les camions ? Des robots vidés, empilés comme des pièces détachées. Vandaar appelle ça « l\'effort de guerre ».',
        'Kael : Je ne t\'ai pas vu. Va à Mirage. On dit que la championne de là-bas a changé, ces temps-ci.']);
      D.drapeaux.kaelR5 = true; sauver(); majPersonnages(); } },
  ],
};
/* la barricade des Hauts-Fourneaux s'ouvre après le cœur de la forge */
(function(){ const hf = ZONES.hautsFourneaux;
  hf.meubles.find(m=> m.d === 'barricade').visible = ()=> !D.drapeaux.kael6;
  hf.pnj.find(p=> p.id === 'gardeR5').visible = ()=> !D.drapeaux.kael6;
  hf.sorties.push({ x:26, y:7, vers:'route5', ax:0, ay:6, dir:'droite' });
  hf.plan[7] = '='.repeat(26); })();

/* =========================== MIRAGE =========================== */
const MIRAGE = (()=>{ const p = ['T'.repeat(24)]; for (let i = 1; i <= 6; i++) p.push('T' + '.'.repeat(22) + 'T'); p.push('='.repeat(23) + 'T');
  for (let y = 8; y <= 17; y++){ let l = 'T' + '.'.repeat(10) + '=' + '.'.repeat(11) + 'T'; if (y === 8) l = l.slice(0, 12) + 'P' + l.slice(13); p.push(l); }
  p.push('T' + '.'.repeat(22) + 'T'); p.push('T'.repeat(24)); return p; })();
const nyxBattue = ()=> !!D.drapeaux.nyx;
ZONES.mirage = {
  nom:'Mirage', bord:'T', exterieur:true, musique:'ville', fond:'villeNuit',
  plan: MIRAGE,
  batiments:[ { x:2, y:2, cases:5, porte:2, vers:'centre5', ax:4, ay:7, hd:'centreMirage' },
              { x:8, y:2, cases:5, porte:2, vers:'boutique5', ax:4, ay:7, hd:'boutiqueMirage' },
              { x:14, y:1, cases:9, porte:4, vers:'galerie1', ax:5, ay:12, labo:true, toit:['#80e8ff', '#4090c0', '#e0ffff'], hd:'galerieMirage' },
              { x:15, y:11, cases:7, porte:3, vers:'arene5', ax:6, ay:14, labo:true, toit:['#a040ff', '#6020a0', '#e0a0ff'], hd:'areneMirage' },
              { x:2, y:11, cases:5, porte:2, vers:'maison5', ax:4, ay:7, hd:'maisonMirage' } ],
  sorties:[ { x:-1, y:7, vers:'route5', ax:29, ay:6, dir:'gauche' } ],
  panneaux:{ '12,8':['MIRAGE', 'La cité de l\'Envie. Ici, tout le monde ressemble à quelqu\'un.', 'Nord-est : la Galerie des Reflets. Sud-est : l\'arène.'] },
  meubles:[ { d:'camera', x:7, y:9, l:1, h:1, visible: ()=> !D.drapeaux.cam1, action: ()=> debrancher('cam1') },
            { d:'camera', x:22, y:9, l:1, h:1, visible: ()=> !D.drapeaux.cam2, action: ()=> debrancher('cam2') },
            { d:'camera', x:13, y:17, l:1, h:1, visible: ()=> !D.drapeaux.cam3, action: ()=> debrancher('cam3') },
            { d:'barricade', x:11, y:1, l:1, h:1, lire:['« Route de l\'Ascension — fermée par ordre du Consortium. »', 'Au-delà, la montagne et la Citadelle de la Directrice.'] } ],
  accessoires:[ ['fontaine', 6, 9], ['lampadaire', 7, 6], ['lampadaire', 13, 6], ['lampadaire', 10, 17], ['lampadaire', 12, 17], ['buisson', 21, 17], ['buisson', 1, 17] ],
  pnj:[
    { id:'fausseCeleste', x:18, y:15, coul:'celeste', dir:'bas', visible: ()=> !nyxBattue(), parler: ()=> parlerFausseCeleste() },
    { id:'pia', x:6, y:7, coul:'pia', dir:'bas', parler: ()=> quetePia() },
    { id:'ferdinand', x:16, y:8, coul:'collectionneur', dir:'gauche', parler: ()=> queteFerdinand() },
    { id:'fille5', x:9, y:16, coul:'lou', dir:'droite', bouge:[2, 1], parler: ()=> D.drapeaux.celesteTrouvee
        ? ['La vraie Céleste a un petit miroir épinglé sur le cœur. L\'autre n\'en avait pas.', 'Je le savais !']
        : ['La championne Céleste porte des gants, maintenant. Elle n\'en portait jamais.', 'Et elle ne se souvient plus de mon prénom. Elle le connaissait par cœur.'] },
    { id:'homme5', x:20, y:7, coul:'courtier', dir:'bas', parler: ['À Mirage, on s\'achète des visages holographiques pour ressembler aux gens célèbres.', 'Le plus demandé cette année ? Celui de la championne.'] },
  ],
};
ZONES.centre5 = copieInterieur(ZONES.centre, { x:4, y:8, vers:'mirage', ax:4, ay:6, dir:'bas' });
ZONES.centre5.pnj.push({ id:'cs5', x:1, y:5, coul:'nina', dir:'droite', parler: ['Contre l\'Envie, l\'Orgueil. Un robot fier ne jalouse personne.', 'Et les robots de l\'Envie copient tes forces : ne leur laisse pas le temps.'] });
ZONES.boutique5 = copieInterieur(ZONES.boutique, { x:4, y:8, vers:'mirage', ax:10, ay:6, dir:'bas' });
ZONES.boutique5.meubles.find(m=> m.d === 'comptoir').action = ()=> ouvrirBoutique(['supercapsule', 'superhuile', 'totalsoin', 'ether', 'rappel', 'restes', 'griffeRapide', 'ct_eclair', 'ct_aeropique', 'ct_plaquage']);
ZONES.maison5 = copieInterieur(ZONES.maison, { x:4, y:8, vers:'mirage', ax:4, ay:15, dir:'bas' }, { nom:'Appartement de Mirage',
  pnj:[{ id:'voisine5', x:6, y:3, coul:'rando', dir:'gauche', parler: ['Ma voisine de palier ressemble trait pour trait à une actrice. Elle a payé pour.', 'Moi, j\'ai gardé ma tête. C\'est la seule chose à moi qui ne soit pas à crédit.'] }] });

/* --- la Galerie des Reflets : deux salles à miroir, puis la prisonnière ---
   Ton reflet est dans la moitié haute, toi dans la moitié basse. Une fois les deux plaques allumées,
   la porte de verre du milieu s'ouvre et tu traverses la moitié du reflet jusqu'à l'escalier. */
function salleMiroir(id, grille, miroir, A, B, vers, ax, ay, retour){
  return { nom:'Galerie des Reflets', bord:' ', musique:'grotte', apres: decorsVivants, surEntree: placerJumeau,
    plan:[ 'V'.repeat(11), 'v'.repeat(11), ...grille.map((l, i)=> i === 5 ? 'QQQQQ-QQQQQ' : l.replace(/#/g, 'Q').replace(/[.AB]/g, '-')), 'QQQQQxQQQQQ' ],
    jumeau:{ depart:[5, 2], rect:[1, 2, 9, 6], miroir, A, B },
    sorties:[ { x:5, y:14, vers: retour[0], ax: retour[1], ay: retour[2], dir:'bas' }, { x:5, y:1, vers, ax, ay, dir:'haut' } ],
    escaliers:[ { x:5, y:1, monte:true } ],
    meubles:[ { d:'porteVerre', x:5, y:7, l:1, h:1, visible: ()=> !D.drapeaux['jumeau:' + id], lire:['Une porte de verre. Elle s\'ouvre quand les deux plaques s\'allument ensemble : la bleue pour toi, la rose pour ton reflet.'] } ] };
}
ZONES.galerie1 = salleMiroir('galerie1', [ '#.....#.B.#', '#...#.....#', '#.##..#...#', '#...#.....#', '##.......##', '###########', '#.........#', '#.........#', '#.........#', '#...A.#...#', '##.......##' ],
  'h', [4, 11], [8, 2], 'galerie2', 5, 12, ['mirage', 18, 5]);
ZONES.galerie1.meubles.push({ d:'ordi', x:0, y:9, l:1, h:1, lire:['Cartel : « Le Reflet. Il fait tout comme toi… sauf qu\'il prend la gauche pour la droite. »'] });
ZONES.galerie2 = salleMiroir('galerie2', [ '#.........#', '#.........#', '#.#.......#', '#..#...#..#', '#...#...B.#', '###########', '#.......#.#', '#.#.#.....#', '#..A.....##', '#...#.....#', '#.#.......#' ],
  'hv', [3, 10], [8, 6], 'galerie3', 5, 7, ['galerie1', 5, 2]);
ZONES.galerie2.meubles.push({ d:'ordi', x:0, y:10, l:1, h:1, lire:['Cartel : « Le Reflet inversé. Ici, il prend aussi le haut pour le bas. »'] });
ZONES.galerie3 = {
  nom:'Galerie des Reflets — Réserve', bord:' ', musique:'grotte', apres: decorsVivants,
  plan:[ 'V'.repeat(11), 'v'.repeat(11), '-'.repeat(11), '-'.repeat(11), '-'.repeat(11), '-'.repeat(11), '-'.repeat(11), '-'.repeat(11), '-----x-----' ],
  sorties:[ { x:5, y:9, vers:'galerie2', ax:5, ay:2, dir:'bas' } ],
  meubles:[ ...[4, 5, 6].map(x=> ({ d:'laserRouge', x, y:3, l:1, h:1, visible: ()=> !(D.drapeaux.agent1 && D.drapeaux.agent2), lire:['Un champ de force. Les deux agents en ont les clés.'] })),
            { d:'machine', x:9, y:2, l:1, h:1, lire:['Un projecteur de visage. Sur l\'écran : « Modèle : Céleste. Porteuse : N. »'] } ],
  pnj:[
    { id:'agent1', x:2, y:5, coul:'nyx', dir:'droite', vue:3, dresseur:{ nom:'Agente Lyra', drapeau:'agent1',
        avant:['Personne ne devait trouver la réserve.'], perdu:['Nyx va me faire disparaître…'], gain:{ argent:2500 },
        apres:['Nyx porte le visage de la championne depuis une semaine. Ce soir, elle ouvre l\'arène et prend le cristal.'], robots:[['copieur', 37], ['detourneur', 38]] } },
    { id:'agent2', x:8, y:5, coul:'nyx', dir:'gauche', vue:3, dresseur:{ nom:'Agent Oren', drapeau:'agent2',
        avant:['Encore un admirateur de la championne ? Elle est… indisponible.'], perdu:['Bon. Libère-la, si tu veux. Il est trop tard.'], gain:{ argent:2500 },
        apres:['Le champ de force est coupé. Fais ce que tu veux.'], robots:[['sangsue', 37], ['bon_samaritain', 38]] } },
    { id:'celesteVraie', x:5, y:2, coul:'celeste', dir:'bas', visible: ()=> !D.drapeaux.celesteTrouvee, parler: async ()=>{
      if (!(D.drapeaux.agent1 && D.drapeaux.agent2)){ await parle(['Céleste : Tu me vois ? Vraiment moi ?', 'Bats les deux agents : ils tiennent le champ de force.']); return; }
      await parle(['Céleste : Merci. Une semaine dans cette réserve, à regarder mon propre visage passer à la télévision.',
        'Céleste : Celle qui porte mon visage s\'appelle Nyx. Une espionne du Consortium.', 'Céleste : Ce soir, elle ouvrira mon arène et prendra le cristal de l\'Envie. Il faut l\'arrêter avant.',
        'Céleste : Va la démasquer devant l\'arène. Moi, je rentre par la porte de derrière. Je t\'attends dedans.']);
      D.drapeaux.celesteTrouvee = true; donner('totalsoin', 2); sauver(); majPersonnages(); await parle('Céleste te glisse 2 Total Soins.'); } },
  ],
};

/* --- l'imposteure devant l'arène --- */
async function parlerFausseCeleste(){
  if (!D.drapeaux.celesteTrouvee){
    await parle(['« Céleste » : Bienvenue à Mirage ! Je suis la championne.', '« Céleste » : L\'arène est fermée pour travaux. Reviens plus tard.',
      '« Céleste » : Oh, tu as des badges ? Combien ? Tu pourrais… me les montrer de plus près ?', 'Elle ajuste ses gants. Son sourire ne bouge pas d\'un millimètre.']); return; }
  await parle(['« Céleste » : Encore toi ? L\'arène est fermée, je t\'ai dit.', 'Tu lui dis que la vraie Céleste est libre.', 'Son visage grésille. Le sourire se fige… puis se déchire en pixels violets.',
    'Nyx : Bon. Tu as gâché une semaine de travail.', 'Nyx : Tu sais ce qui est drôle ? À Mirage, personne n\'a remarqué. Tout le monde voulait juste lui ressembler.']);
  const ok = await combattre([['copieur', 39], ['detrousseur', 39], ['contagieux', 40], ['miroir', 41]].map(([e, n])=> nouveauRobot(e, n)), { nom:'Nyx', coul:'nyx' });
  if (!ok){ await parle('Nyx : Reviens quand tu sauras te battre. Je garde ce visage encore un peu.'); return; }
  D.drapeaux.nyx = true; donner('argent', 4000); sauver(); majPersonnages();
  await parle(['Nyx : … Tch.', 'Elle active un boîtier à sa ceinture et disparaît dans un éclat de lumière violette.', 'Nyx (sa voix, de nulle part) : Dis à Vandaar que c\'est toi qui as tout gâché. Elle adorera.', 'Tu reçois 4000 crédits !']);
}

/* --- l'arène de Céleste : le reflet dans le sol (haut et bas inversés) --- */
const ARENE5 = [ '#...........#', '#....#B#.#..#', '#...........#', '#......#.##.#', '#....#......#', '#############', '#...........#', '#.#...##..#.#', '#.#.......#.#', '#.........A.#' ];
ZONES.arene5 = {
  nom:'Arène de Mirage', bord:' ', musique:'ville', fond:'villeNuit', apres: decorsVivants, surEntree: placerJumeau,
  plan:[ 'V'.repeat(13), 'v'.repeat(13), '-'.repeat(13), '-'.repeat(13), '-'.repeat(13), ...ARENE5.map(l=> l.replace(/#/g, 'Q').replace(/[.AJBT]/g, '-')).map((l, i)=> i === 5 ? 'QQQQQQ-QQQQQQ' : l), '------x------' ],
  jumeau:{ depart:[6, 5], rect:[1, 5, 11, 9], miroir:'v', A:[10, 14], B:[6, 6] },
  sorties:[ { x:6, y:16, vers:'mirage', ax:18, ay:15, dir:'bas' } ],
  meubles:[ { d:'porteVerre', x:6, y:10, l:1, h:1, visible: ()=> !jumeauResolu(ZONES.arene5), lire:['Une porte de verre. Ton reflet, de l\'autre côté, doit trouver la plaque rose pendant que tu tiens la bleue.'] },
            { d:'statueArene', x:1, y:2, l:1, h:1, lire: ()=> ['ARÈNE DE MIRAGE', 'Championne : Céleste.' + (D.drapeaux.celeste ? ' Vainqueur : toi !' : ''), 'Ici, ton reflet monte quand tu descends.'] } ],
  pnj:[
    { id:'reflet1', x:2, y:3, coul:'celeste', dir:'droite', vue:3, visible: ()=> D.drapeaux.celesteTrouvee, dresseur:{ nom:'Imitatrice Zoé', drapeau:'zoe',
        avant:['Je m\'habille comme Céleste depuis dix ans. Tu as un problème ?'], perdu:['Bon… je vais peut-être essayer d\'être moi.'], gain:{ argent:2800 },
        apres:['Contre l\'Envie, l\'Orgueil. Mais Céleste garde un Miroir pour la fin : il copie ce que tu fais de mieux.'], robots:[['copieur', 38], ['chapardeur', 38], ['sangsue', 39]] } },
    { id:'reflet2', x:10, y:3, coul:'collectionneur', dir:'gauche', vue:3, visible: ()=> D.drapeaux.celesteTrouvee, dresseur:{ nom:'Esthète Marius', drapeau:'marius',
        avant:['Ton robot est plus beau que le mien. Je le déteste déjà.'], perdu:['… Il est vraiment plus beau.'], gain:{ argent:2800 },
        apres:['La jalousie, c\'est un moteur. Céleste dit que tout dépend de ce qu\'on en fait.'], robots:[['detourneur', 39], ['bon_samaritain', 39]] } },
    { id:'celeste', x:6, y:2, coul:'celeste', dir:'bas', visible: ()=> D.drapeaux.celesteTrouvee && nyxBattue(), dresseur:{ nom:'Céleste', drapeau:'celeste',
        avant:['Céleste, championne de Mirage. La vraie, cette fois.', 'L\'Envie, ce n\'est pas vouloir ce que l\'autre a. C\'est oublier ce qu\'on a soi-même.', 'Tu m\'as rendu mon visage. Voyons si tu sais garder le tien.'],
        perdu:['Tu ne copies personne. C\'est rare, ici.', 'Prends le Badge Reflet.'], gain:{ argent:6000, supercapsule:5, ct_eclair:1 },
        apres:['Le cristal de l\'Envie reste ici, dans mon arène. Grâce à toi.', 'Vandaar n\'en a qu\'un sur sept. Elle va devenir dangereuse. Les gens comme elle ne supportent pas de perdre.'],
        robots:[['detourneur', 40], ['contagieux', 40], ['bon_samaritain', 41], ['miroir', 43]],
        ensuite: async ()=>{ const f = document.getElementById('flash'); f.style.background = '#ff3050';
          for (let i = 0; i < 2; i++){ f.style.opacity = '0.5'; await attendre(90); f.style.opacity = '0'; await attendre(90); } f.style.background = '';
          await parle(['L\'écran géant de l\'arène s\'allume tout seul. La silhouette rouge de Vandaar.', 'Vandaar : Nyx a échoué. Peu importe.', 'Vandaar : Le cristal de la Colère me suffit pour finir la Couronne… à moitié. L\'autre moitié, je la prendrai de force.',
            'Vandaar : À tous les champions qui regardent : je viendrai. Et toi, petit… la route de l\'Ascension t\'attend. Si tu oses.', 'L\'écran s\'éteint. Dans le silence, Céleste serre son miroir épinglé.']);
          D.drapeaux.ascension = true; sauver(); } } },
    { id:'celesteAttend', x:6, y:2, coul:'celeste', dir:'bas', visible: ()=> D.drapeaux.celesteTrouvee && !nyxBattue(), parler: ['Céleste : Nyx est toujours dehors, avec mon visage. Démasque-la d\'abord.'] },
  ],
};

/* =========================== LES QUÊTES =========================== */
async function debrancher(c){
  D.drapeaux[c] = true; sauver(); sfx('choix');
  const n = ['cam1', 'cam2', 'cam3'].filter(k=> D.drapeaux[k]).length;
  await parle(['Une caméra du Consortium, cachée dans le décor. Tu la débranches.', n < 3 ? 'Caméras débranchées : ' + n + ' sur 3.' : 'C\'était la dernière ! Va voir Pia.']);
}
async function quetePia(){
  const n = ['cam1', 'cam2', 'cam3'].filter(k=> D.drapeaux[k]).length;
  if (D.drapeaux.piaFini){ await parle(['Pia : Plus aucune caméra violette. La ville respire.']); return; }
  if (n >= 3){ D.drapeaux.piaFini = true; donner('restes', 1); donner('rappel', 3); sauver(); sfx('soin');
    await parle(['Pia : Les trois ? Tu es plus douée que moi !', 'Pia : C\'est avec elles que Nyx apprenait à imiter Céleste. Sa voix, ses gestes, tout.', 'Pia : Prends ça : des Restes et 3 Rappels.', 'Tu reçois Restes et 3 Rappels !']); return; }
  await parle(['Pia : Je répare les hologrammes de la ville. Et j\'ai trouvé des caméras qui ne sont pas à nous.', 'Pia : Violettes, petites, cachées. Il y en a trois. Tu peux les débrancher ? (' + n + ' sur 3)']);
}
async function queteFerdinand(){
  if (D.drapeaux.ferdinandFini){ await parle(['Ferdinand : Quatre péchés dans une seule équipe… Je n\'en dors plus. C\'est merveilleux.']); return; }
  const types = new Set(D.equipe.map(r=> ESPECES[r.esp].type));
  if (types.size >= 4){ D.drapeaux.ferdinandFini = true; donner('ct_eclair', 1); donner('supercapsule', 5); donner('argent', 3000); sauver(); sfx('soin');
    await parle(['Ferdinand : Montre… Oh. ' + types.size + ' péchés différents dans une seule équipe.', 'Ferdinand : Je suis vert de jalousie. Prends ça avant que je change d\'avis.', 'Tu reçois une CT Extase, 5 Super-Capsules et 3000 crédits !']); return; }
  await parle(['Ferdinand : Je collectionne les robots. Enfin, je collectionne surtout la jalousie des autres.', 'Ferdinand : Reviens avec au moins quatre péchés différents dans ton équipe. Là, tu m\'intéresseras.', 'Ton équipe en a ' + types.size + '.']);
}

/* =========================== LES BÂTIMENTS DE MIRAGE =========================== */
Object.assign(VARIANTES_HD, {
  centreMirage:   ['centre', (s)=> dorer(s, '#80d0ff', 0.45)],
  boutiqueMirage: ['boutique', (s)=> dorer(s, '#c080ff', 0.45)],
  maisonMirage:   ['maison', (s)=> dorer(s, '#a0b0ff', 0.4)],
  areneMirage:    ['arene', (s)=> dorer(s, '#a040ff', 0.7)],
  galerieMirage:  ['labo', (s)=> dorer(s, '#60e0ff', 0.65)],
});
(function relancerMirage(){ let reste = 0; for (const [cle, [src, f]] of Object.entries(VARIANTES_HD)){ if (DECOR_HD[cle]) continue; if (DECOR_HD[src]) DECOR_HD[cle] = f(DECOR_HD[src]); else reste++; } if (reste) setTimeout(relancerMirage, 400); })();
