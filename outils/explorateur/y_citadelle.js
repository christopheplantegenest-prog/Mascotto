/* =====================================================================================
   CHAPITRE 8 — LA CITADELLE DE VANDAAR (FIN DE L'HISTOIRE)
   Le Glacis : la dernière route, entre les coulées de lave, gardée par l'élite et par Nyx.
   La Citadelle, comme un examen final des énigmes du voyage :
     1. la Cour, gardée par des sentinelles (vérifiée au solveur : 36 pas au plus court) ;
     2. la Salle des machines, des jets de vapeur (vérifiée : 15 pas, depuis chaque phase), et Sable ;
     3. le Sommet : la Couronne, Vandaar, et la fin.
   ===================================================================================== */

/* ---------- La sortie de Festin vers le Glacis ---------- */
(function(){ const f = ZONES.festin, W = f.plan[0].length;
  f.plan[8] = f.plan[8].slice(0, W - 1) + '=';
  f.sorties.push({ x:W, y:8, vers:'glacis', ax:0, ay:7, dir:'droite', si: ()=> !!D.drapeaux.citadelle,
    refus:['La route de l\'est grimpe vers une lueur rouge.', 'Kael : Pas encore. Finis ce que tu as à faire à Festin.'] });
})();

/* ---------- La Couronne : une machine de verre et de métal, sept logements à cristal ---------- */
DECORS.couronne = [0, 1].map(f=> sprite(48, 40, g=>{
  px(g, 4, 30, 40, 10, '#2a1a24'); px(g, 6, 28, 36, 3, '#c02838');
  px(g, 14, 6, 20, 24, '#3a2a34'); px(g, 16, 8, 16, 20, '#5a2a3a');
  [[8, 4], [16, 0], [24, -2], [32, 0], [40, 4]].forEach(([x, y], i)=>{ px(g, x - 2, y + 6, 4, 10, '#d0a020'); px(g, x - 1, y + 4, 2, 3, i === 2 ? (f ? '#ff3050' : '#ff8090') : '#3a3a44'); });
  px(g, 20, 14, 8, 8, f ? '#ff3050' : '#ff6070'); px(g, 22, 16, 4, 4, '#ffd0d8');
  px(g, 0, 34, 4, 6, '#3a3a44'); px(g, 44, 34, 4, 6, '#3a3a44'); }));

/* =========================== LE GLACIS =========================== */
const GLACIS = (()=>{ const p = ['R'.repeat(24)];
  for (let y = 1; y <= 12; y++){ let l = 'R' + 'g'.repeat(22) + 'R';
    if (y <= 5) l = l.slice(0, 7) + '%%' + l.slice(9);
    if (y >= 9) l = l.slice(0, 15) + '%%' + l.slice(17);
    if (y === 7) l = '='.repeat(24);
    p.push(l); }
  p.push('R'.repeat(24)); return p; })();
ZONES.glacis = {
  nom:'Le Glacis', bord:'R', exterieur:true, musique:'route', fond:'forge',
  plan: GLACIS,
  sorties:[ { x:-1, y:7, vers:'festin', ax:W_FESTIN(), ay:8, dir:'gauche' }, { x:24, y:7, vers:'citadelle1', ax:10, ay:10, dir:'haut' } ],
  accessoires:[ ['rocher', 3, 2], ['rocher', 20, 11], ['rocher', 12, 3], ['rocher', 4, 11] ],
  objets:[ { id:'gl-a', x:1, y:1, quoi:'totalsoin', n:3 }, { id:'gl-b', x:22, y:12, quoi:'rappel', n:3 }, { id:'gl-c', x:12, y:12, quoi:'ether', n:3 } ],
  rencontres:{ taux:0.1, liste:[['chef_de_guerre', 46, 48, 15], ['souverain', 46, 48, 10], ['banquier', 46, 48, 15], ['enchanteresse', 46, 48, 15], ['briseur', 46, 48, 15], ['increvable', 46, 48, 15], ['detourneur', 46, 48, 15]] },
  partout:true,
  pnj:[
    { id:'kaelGlacis', x:2, y:6, coul:'kael', dir:'droite', parler: ['Kael : Voilà. La Citadelle.', 'Kael : Tout ce qu\'on a traversé — les téléporteurs, les barrières, les sentinelles, la vapeur — c\'est elle qui l\'a construit.', 'Kael : Elle teste les gens comme on teste des robots. Montre-lui que ça ne marche pas sur toi.'] },
    { id:'elite1', x:5, y:4, coul:'soldat', dir:'bas', vue:3, dresseur:{ nom:'Garde d\'élite Rook', drapeau:'rook',
        avant:['Plus un pas. La Directrice ne reçoit pas.'], perdu:['Elle… ne pardonnera pas.'], gain:{ argent:6000 },
        apres:['La Couronne est presque pleine. Il ne lui manque que des cristaux… et du courage.'], robots:[['chef_de_guerre', 47], ['geolier', 47], ['banquier', 48]] } },
    { id:'elite2', x:11, y:10, coul:'soldat', dir:'haut', vue:3, dresseur:{ nom:'Garde d\'élite Vela', drapeau:'vela',
        avant:['Tu as fait tomber Sable deux fois. Pas trois.'], perdu:['…'], gain:{ argent:6000 },
        apres:['Sable t\'attend dans la salle des machines. Elle a demandé à être là.'], robots:[['enchanteresse', 48], ['increvable', 48]] } },
    { id:'elite3', x:18, y:4, coul:'soldat', dir:'bas', vue:3, dresseur:{ nom:'Garde d\'élite Strand', drapeau:'strand',
        avant:['La colonie a froid. Toi, tu as chaud au cœur. C\'est mignon.'], perdu:['Bon. C\'est mignon et efficace.'], gain:{ argent:6000 },
        apres:['On croyait servir la colonie. On sert une machine.'], robots:[['briseur', 48], ['souverain', 48]] } },
    { id:'nyxGlacis', x:21, y:6, coul:'nyx', dir:'bas', vue:1, dresseur:{ nom:'Nyx', drapeau:'nyx2',
        avant:['Nyx : Tu me reconnais ? Cette fois, c\'est mon vrai visage.', 'Nyx : J\'ai passé ma vie à ressembler à d\'autres. La Directrice m\'a promis que, dans le monde de la Couronne, je n\'en aurais plus besoin.'],
        perdu:['Nyx : … Alors, c\'est moi. Juste moi.', 'Nyx : Va. Je ne te retiendrai pas. Je ne sais même plus pourquoi je le ferais.'], gain:{ argent:7000 },
        apres:['Nyx : Dis à Céleste… non. Ne lui dis rien.'], robots:[['copieur', 48], ['detourneur', 48], ['contagieux', 49], ['miroir', 50]] } },
  ],
};
function W_FESTIN(){ return ZONES.festin.plan[0].length - 1; }

/* =========================== LA COUR =========================== */
const COUR = [ 'KKKKKKKKKKKKKKKKKKKKKK', 'k::::::::::::::::::::k', 'k|||||||::|||||||||::k', 'k::::::::::::::::::::k', 'k::|||||||||||::||||:k', 'k::::::::::::::::::::k',
  'k||||::||||||||::||||k', 'k::::::::::::::::::::k', 'k:||||||||::||||||||:k', 'k::::::::::::::::::::k', 'k::::::::::::::::::::k', 'kkkkkkkkkkx:kkkkkkkkkk' ];
const SENT_COUR = [ [18, 5, ['bas', 'haut', 'gauche', 'droite']], [15, 5, ['bas', 'haut']], [18, 3, ['gauche', 'haut']], [1, 3, ['droite', 'bas']], [20, 5, ['haut', 'bas']], [8, 7, ['gauche', 'droite', 'bas', 'haut']] ];
ZONES.citadelle1 = {
  nom:'Citadelle — La Cour', bord:' ', musique:'grotte', fond:'tour', depart:[10, 10],
  plan: COUR.map((l, y)=> y === 0 ? l.slice(0, 10) + 'k' + l.slice(11) : l),
  sorties:[ { x:10, y:12, vers:'glacis', ax:23, ay:7, dir:'bas' }, { x:10, y:0, vers:'citadelle2', ax:6, ay:13, dir:'haut' } ],
  escaliers:[ { x:10, y:0, monte:true } ],
  pnj:[ ...SENT_COUR.map(([x, y, dirs], i)=> ({ id:'sc' + i, x, y, coul:'soldat', dir:dirs[0], sentinelle:dirs, parler:['Sentinelle : … La Directrice voit tout ce que je vois.'] })) ],
};

/* =========================== LA SALLE DES MACHINES =========================== */
const MACHINES = [ '###...M...###', '###.......###', '.2#..#....#2.', '#1##20#.#10.#', '.#..#..#.12#.', '.0#..#.#....1', '##1.###0...#.',
  '..#.#20.##22#', '..1.#.#..0.#.', '..1...#.1.#.2', '...1#..##1...', '.............', '......x......' ];
const jetsMachines = [];
MACHINES.forEach((l, y)=> [...l].forEach((c, x)=>{ if ('012'.includes(c)) jetsMachines.push([x, y + 2, +c]); }));
ZONES.citadelle2 = {
  nom:'Citadelle — Salle des machines', bord:' ', musique:'grotte', fond:'forge', apres: preparerForge, depart:[6, 13],
  plan:[ 'K'.repeat(13), 'k'.repeat(13), ...MACHINES.map(l=> l.replace(/#/g, '|').replace(/[.M012]/g, ':')) ],
  jets: jetsMachines,
  sorties:[ { x:6, y:15, vers:'citadelle1', ax:10, ay:1, dir:'bas' }, { x:4, y:1, vers:'citadelle3', ax:6, ay:10, dir:'haut' } ],
  escaliers:[ { x:4, y:1, monte:true } ],
  meubles:[ { d:'machine', x:8, y:2, l:1, h:1, lire:['Un tableau de pression. « Couronne : 1 cristal sur 7. Rendement : insuffisant. Solution retenue : extraction de masse. »'] } ],
  pnj:[ { id:'sable3', x:4, y:2, coul:'sable', dir:'bas', visible: ()=> !D.drapeaux.sable3, dresseur:{ nom:'Commandante Sable', drapeau:'sable3',
      avant:['Sable : Troisième fois. J\'ai demandé à être ici.', 'Sable : Pas pour t\'arrêter. Pour comprendre comment un gamin a pu défaire tout ce que j\'ai construit.', 'Sable : Montre-moi. Une dernière fois.'],
      perdu:['Sable : … Je comprends.', 'Sable : Tu n\'as jamais traité tes robots comme du carburant. Moi, si. Voilà la différence.', 'Sable : L\'escalier est libre. Elle t\'attend au Sommet.'], gain:{ argent:8000, totalsoin:3 },
      apres:[''], robots:[['berserk', 49], ['tout_ou_rien', 49], ['geolier', 50], ['artilleur', 50], ['chef_de_guerre', 51]] } } ],
};

/* =========================== LE SOMMET =========================== */
ZONES.citadelle3 = {
  nom:'Citadelle — Le Sommet', bord:' ', musique:'grotte', fond:'tour', apres: decorsVivants,
  plan:[ 'K'.repeat(13), 'k'.repeat(13), ...Array(9).fill(':'.repeat(13)), '::::::x::::::' ],
  sorties:[ { x:6, y:12, vers:'citadelle2', ax:4, ay:2, dir:'bas' } ],
  meubles:[ { d:'couronne', x:5, y:2, l:3, h:2, lire: ()=> D.drapeaux.fin
      ? ['La Couronne est éteinte. Dans son logement central, le cristal de la Colère dort, tiède.']
      : ['LA COURONNE.', 'Sept logements. Un seul cristal, rouge, qui pulse comme un cœur.', 'Des câbles descendent vers des centaines de cuves vides. Elles attendent des robots.'] } ],
  pnj:[
    { id:'vandaar', x:6, y:5, coul:'vandaar', dir:'bas', visible: ()=> !D.drapeaux.fin, parler: ()=> combatVandaar() },
    { id:'kaelSommet', x:4, y:9, coul:'kael', dir:'haut', parler: ()=> D.drapeaux.fin
        ? ['Kael : C\'est fini. Bizarre, hein ? J\'ai l\'impression qu\'on vient juste de commencer.']
        : ['Kael : Je suis là. Je ne me battrai pas à ta place. Mais je suis là.'] },
    { id:'tamsinFin', x:2, y:6, coul:'tamsin', dir:'droite', visible: ()=> !!D.drapeaux.fin, parler: ['Tamsin : Le cristal de la Colère retourne à la forge. Mais la forge, cette fois, chauffera toute la colonie.'] },
    { id:'valereFin', x:10, y:6, coul:'valere', dir:'gauche', visible: ()=> !!D.drapeaux.fin, parler: ['Valère : Sept champions qui partagent la chaleur de leurs arènes… Quelle idée absurde.', 'Valère : J\'aurais dû l\'avoir moi-même.'] },
    { id:'celesteFin', x:9, y:9, coul:'celeste', dir:'haut', visible: ()=> !!D.drapeaux.fin, parler: ['Céleste : Nyx est venue me voir, en bas. Avec son vrai visage.', 'Céleste : Je crois que je vais lui apprendre à être quelqu\'un.'] },
  ],
  entree: async ()=>{ if (D.drapeaux.fin || D.drapeaux.vandaarVu) return; D.drapeaux.vandaarVu = true; sauver();
    await parle(['Le Sommet. Le vent hurle contre les vitres. Au centre, la Couronne.', 'Directrice Vandaar : Te voilà. Je t\'ai regardé depuis la Tour d\'Aurum, tu sais.',
      'Vandaar : Je ne suis pas un monstre. Je suis née dans une cabane de Port-Galet. J\'ai vu ma mère geler un hiver où les cristaux ont manqué.',
      'Vandaar : La colonie meurt de froid depuis cent ans. Sept champions dorment sur sept cristaux purs, et chacun garde sa chaleur pour lui.',
      'Vandaar : La Couronne réunira les sept. Il lui faut aussi l\'énergie de tous les robots de la colonie. Oui. De tous.',
      'Vandaar : Quelques millions de machines contre des gens qui ne geleront plus jamais. Dis-moi que c\'est un mauvais calcul.']); },
};
async function combatVandaar(){
  await parle(['Vandaar : Tu as fait ton choix en venant jusqu\'ici. Voyons s\'il tient.']);
  const ok = await combattre([['banquier', 52], ['enchanteresse', 52], ['briseur', 53], ['increvable', 53], ['chef_de_guerre', 54], ['souverain', 55]].map(([e, n])=> nouveauRobot(e, n)), { nom:'Directrice Vandaar', coul:'vandaar' });
  if (!ok){ await parle(['Vandaar : Va te reposer. La Couronne, elle, ne se repose jamais.']); return; }
  const f = document.getElementById('flash'); f.style.background = '#ff3050';
  for (let i = 0; i < 3; i++){ f.style.opacity = '0.6'; await attendre(110); f.style.opacity = '0'; await attendre(110); }
  f.style.background = '';
  await parle(['Vandaar recule contre la Couronne. Derrière elle, la machine se met à vibrer.', 'Vandaar : Non… Elle aspire. Sans les six autres cristaux, elle tire sur le seul qu\'elle a.',
    'Kael : Le cristal de la Colère est en train de brûler ! S\'il casse, la Citadelle saute avec nous !']);
  const c = await question('Que fais-tu ?', ['Arracher le cristal', 'Couper la machine']);
  if (c === 0) await parle(['Tu plonges la main dans le logement central. Le cristal est brûlant, vivant.', 'Il se détache. La Couronne hurle, puis s\'éteint d\'un seul coup.', 'Dans ta main, le cristal de la Colère pulse doucement. Il n\'a plus peur.']);
  else await parle(['Kael et toi tirez ensemble sur le grand levier rouge.', 'Les câbles se détachent un à un. La Couronne s\'éteint dans un long soupir.', 'Le cristal de la Colère, libéré, roule jusqu\'à tes pieds.']);
  await parle(['Des pas dans l\'escalier. Tamsin, Valère, Céleste… puis Marine, Volta, Orsolya, Ambroise.', 'Tamsin : On a vu la lueur s\'éteindre depuis la plaine.',
    'Vandaar, à genoux : Et maintenant ? La colonie aura toujours froid.', 'Ambroise : Alors on partagera. Sept arènes, sept cristaux, une seule colonie.',
    'Valère : Chaque arène chauffera la ville voisine. Sans vider personne.', 'Orsolya : Je ferai les comptes. Gratuitement. Pour une fois.',
    'Vandaar ferme les yeux. Pour la première fois, elle a l\'air simplement fatiguée.', 'Vandaar : … J\'aurais aimé que quelqu\'un me le propose, il y a vingt ans.',
    'Kael : On te le propose maintenant.']);
  D.drapeaux.fin = true; D.drapeaux.couronne = 0; donner('argent', 20000); sauver(); majPersonnages();
  await generique();
  await parle(['Tu reçois 20000 crédits.', 'Les champions vont et viennent au Sommet. Tu peux leur parler, ou repartir explorer la colonie.']);
}

/* =========================== LE GÉNÉRIQUE =========================== */
const CREDITS = [ 'LA COURONNE ÉTEINTE', '', 'Une aventure de la colonie', '', 'Les champions', 'Volta — la Luxure', 'Marine — la Paresse', 'Orsolya Vance — l\'Avarice',
  'Tamsin Ferro — la Colère', 'Céleste — l\'Envie', 'Le comte Valère — l\'Orgueil', 'Le chef Ambroise — la Gourmandise', '', 'Le rival', 'Kael', '',
  'Le Consortium Halcyon', 'Directrice Ilse Vandaar', 'Lieutenant Corvin', 'Commandante Sable', 'Nyx', 'Intendant Moreau', '',
  'Et tous les robots', 'qui n\'ont jamais été du carburant.', '', '', 'FIN', '', 'Merci d\'avoir joué.' ];
async function generique(){
  occupe++;
  try {
    fondu.style.opacity = '1'; await attendre(400);
    mode = 'cine'; cine = { debut: performance.now(), duree: 26000, credits: true };
    fondu.style.opacity = '0';
    await new Promise(r=> cine.fin = r);
    fondu.style.opacity = '1'; await attendre(400);
  } finally { mode = 'monde'; cine = null; occupe--; fondu.style.opacity = '0'; }
}
const dessinerCineAvantFin = dessinerCine;
dessinerCine = function(t){
  if (!cine || !cine.credits) return dessinerCineAvantFin(t);
  const W = LARG, H = HAUT, k = Math.max(0, Math.min(1, (t - cine.debut) / cine.duree));
  ctx.fillStyle = '#05040f'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++){ const r = hasard(i * 7 + 1), y = (r() * H + t / (60 + r() * 80)) % H; ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + r() * 0.6) + ')'; ctx.fillRect(r() * W, y, 1, 1); }
  // la colonie, au loin, qui se rallume ville par ville
  for (let i = 0; i < 7; i++){ const x = W * (0.1 + i * 0.13), on = k > 0.1 + i * 0.1;
    ctx.fillStyle = on ? ['#ff60c0', '#60a0ff', '#f0c040', '#ff6020', '#a040ff', '#f0f0ff', '#f0a020'][i] : '#2a2a3a';
    ctx.globalAlpha = on ? 0.9 : 0.6; ctx.beginPath(); ctx.arc(x, H - 18, on ? 3 + Math.sin(t / 300 + i) : 2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.textAlign = 'center';
  const ks = Math.min(1, k / 0.9), y0 = H * 0.75 - ks * (H * 0.30 + (CREDITS.length - 3) * 16);   // le texte monte, puis « FIN » reste au milieu
  CREDITS.forEach((l, i)=>{ const y = y0 + i * 16; if (y < -10 || y > H - 30) return;
    ctx.font = (l === 'FIN' || i === 0 ? 'bold 11px' : '8px') + ' sans-serif'; ctx.fillStyle = l === 'FIN' ? '#ffd060' : '#e8e8f8'; ctx.fillText(l, W / 2, y); });
  ctx.textAlign = 'left';
  if (k >= 1 && cine.fin){ const r = cine.fin; cine.fin = null; r(); }
};

/* ---------- après la fin : Kael à Festin parle de la suite ---------- */
ZONES.festin.pnj.find(p=> p.id === 'kaelFestin').parler = ()=> D.drapeaux.fin
  ? ['Kael : Tu sais ce qui me manque ? Les combats.', 'Kael : Les champions parlent de se retrouver tous ensemble, un jour. Une sorte de Ligue. Ça te tente ?']
  : D.drapeaux.ambroise
    ? ['Kael : Sept badges. Il n\'en manque plus qu\'un… et ce n\'est pas un badge.', 'Kael : La Citadelle, à l\'est. On y va quand tu veux. Prépare ton équipe : c\'est la dernière fois qu\'on recule.']
    : ['Kael : Regarde-les. Les étals sont vides, et le palais déborde.', 'Kael : Le Consortium nourrit la ville… et en échange, il veut le cristal. Le chef a dit oui.'];
