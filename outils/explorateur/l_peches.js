
/* =====================================================================================
   LES SEPT PÉCHÉS : tes robots Mascotto (m_robots.js), la roue des péchés à la place des
   éléments, des attaques au style de chaque péché, les images chargées depuis les fichiers.
   ===================================================================================== */
/* --- la roue : chaque péché en bat un autre (×1,5) et craint celui qui le bat (×0,67) --- */
const ROUE = { 'Avarice':'Paresse', 'Envie':'Avarice', 'Orgueil':'Envie', 'Colère':'Orgueil', 'Gourmandise':'Colère', 'Luxure':'Gourmandise', 'Paresse':'Luxure' };
TYPES.splice(0, TYPES.length, 'Neutre', ...Object.keys(ROUE));
Object.keys(FORT).forEach(k=> delete FORT[k]); Object.keys(FAIBLE).forEach(k=> delete FAIBLE[k]);
Object.keys(ROUE).forEach(v=>{ FORT[v] = [ROUE[v]]; FAIBLE[v] = Object.keys(ROUE).filter(x=> ROUE[x] === v); });
function efficacite(tA, tD){ if (ROUE[tA] === tD) return 1.5; if (ROUE[tD] === tA) return 0.67; return 1; }
Object.keys(COULEUR_TYPE).forEach(k=> delete COULEUR_TYPE[k]);
Object.assign(COULEUR_TYPE, { 'Neutre':'#a8a8a0', 'Avarice':'#d8a820', 'Envie':'#48b050', 'Orgueil':'#9058d0', 'Colère':'#e04030', 'Gourmandise':'#f08830', 'Luxure':'#e050a0', 'Paresse':'#5880c0' });

/* --- les attaques : le style de chaque péché ---
   cumul : plus forte à chaque utilisation d'affilée (l'Avarice amasse)   vole : prend une stat à la cible
   jaloux : +60 % si la cible a un bonus                                   fier : +30 % en pleine forme
   rage : +60 % sous la moitié des PV                                       recul : l'attaquant se blesse
   drain : rend une part des dégâts                                         controle : +60 % sur une cible gênée */
Object.keys(ATTAQUES).forEach(k=>{ if (!['charge','griffe','plaquage','grincement','rugissement','lutte'].includes(k)) delete ATTAQUES[k]; });
Object.assign(ATTAQUES, {
  piece:       { nom:'Pièce lancée', type:'Avarice', puis:40, prec:100 },
  epargne:     { nom:'Épargne', type:'Avarice', puis:0, prec:100, soi:['def',1] },
  interets:    { nom:'Intérêts', type:'Avarice', puis:35, prec:100, cumul:true },
  rafle:       { nom:'Rafle', type:'Avarice', puis:60, prec:95, vole:'att' },
  coffre:      { nom:'Coffre-fort', type:'Avarice', puis:0, prec:100, soi:['def',2] },
  krach:       { nom:'Krach', type:'Avarice', puis:90, prec:85 },
  chaparder:   { nom:'Chaparder', type:'Envie', puis:40, prec:100, vole:'att' },
  regardNoir:  { nom:'Regard noir', type:'Envie', puis:0, prec:100, baisse:['def',1] },
  pickpocket:  { nom:'Pickpocket', type:'Envie', puis:55, prec:100, vole:'vit' },
  jalousie:    { nom:'Jalousie', type:'Envie', puis:65, prec:100, jaloux:true },
  convoitise:  { nom:'Convoitise', type:'Envie', puis:0, prec:90, vole:'att' },
  spoliation:  { nom:'Spoliation', type:'Envie', puis:85, prec:90, vole:'def' },
  frappeRoyale:{ nom:'Frappe royale', type:'Orgueil', puis:50, prec:100, fier:true },
  fierte:      { nom:'Fierté', type:'Orgueil', puis:0, prec:100, soi:['att',1] },
  coupMaitre:  { nom:'Coup de maître', type:'Orgueil', puis:70, prec:95, fier:true },
  mepris:      { nom:'Mépris', type:'Orgueil', puis:0, prec:100, baisse:['att',1] },
  decret:      { nom:'Décret', type:'Orgueil', puis:95, prec:80 },
  triomphe:    { nom:'Triomphe', type:'Orgueil', puis:100, prec:80, fier:true },
  coupSang:    { nom:'Coup de sang', type:'Colère', puis:45, prec:100 },
  fureur:      { nom:'Fureur', type:'Colère', puis:0, prec:100, soi:['att',2] },
  brasier:     { nom:'Brasier', type:'Colère', puis:55, prec:100, statut:['brulure',0.2] },
  represailles:{ nom:'Représailles', type:'Colère', puis:60, prec:100, rage:true },
  rage:        { nom:'Rage aveugle', type:'Colère', puis:85, prec:95, recul:0.25 },
  explosion:   { nom:'Explosion de colère', type:'Colère', puis:120, prec:90, recul:0.33 },
  grignotage:  { nom:'Grignotage', type:'Gourmandise', puis:40, prec:100, drain:0.5 },
  festin:      { nom:'Festin', type:'Gourmandise', puis:0, prec:100, soin:0.5 },
  aspiration:  { nom:'Aspiration', type:'Gourmandise', puis:65, prec:100, drain:0.5 },
  indigestion: { nom:'Indigestion', type:'Gourmandise', puis:0, prec:85, statut:['poison',1] },
  gavage:      { nom:'Gavage', type:'Gourmandise', puis:85, prec:90, drain:0.3 },
  banquet:     { nom:'Banquet', type:'Gourmandise', puis:100, prec:85, drain:0.4 },
  frisson:     { nom:'Frisson', type:'Luxure', puis:40, prec:100, statut:['para',0.2] },
  clinOeil:    { nom:'Clin d\'œil', type:'Luxure', puis:0, prec:100, baisse:['att',1] },
  vertige:     { nom:'Vertige', type:'Luxure', puis:60, prec:100, statut:['confusion',0.2] },
  envoutement: { nom:'Envoûtement', type:'Luxure', puis:0, prec:75, statut:['confusion',1] },
  extase:      { nom:'Extase', type:'Luxure', puis:85, prec:90, statut:['para',0.2] },
  passion:     { nom:'Passion', type:'Luxure', puis:100, prec:85, statut:['confusion',0.3] },
  coupCalcule: { nom:'Coup calculé', type:'Paresse', puis:45, prec:100, controle:true },
  torpeur:     { nom:'Torpeur', type:'Paresse', puis:0, prec:100, baisse:['vit',1] },
  engourdir:   { nom:'Engourdir', type:'Paresse', puis:50, prec:100, baisse:['vit',0.5] },
  baillement:  { nom:'Bâillement', type:'Paresse', puis:0, prec:70, statut:['sommeil',1] },
  sieste:      { nom:'Sieste', type:'Paresse', puis:0, prec:100, soin:0.5 },
  etouffoir:   { nom:'Étouffoir', type:'Paresse', puis:85, prec:100, controle:true },
  eclateroc:   { nom:'Éclate-Roc', type:'Neutre', puis:60, prec:100 },
  /* une attaque de plus par péché, et des neutres : les robots d'un même péché n'ont plus la même main */
  saisie:      { nom:'Saisie', type:'Avarice', puis:75, prec:95, vole:'def' },
  coupBas:     { nom:'Coup bas', type:'Envie', puis:50, prec:100, jaloux:true },
  hauteur:     { nom:'De haut', type:'Orgueil', puis:60, prec:100, baisse:['att',0.3] },
  emportement: { nom:'Emportement', type:'Colère', puis:70, prec:100, rage:true },
  bouchee:     { nom:'Bouchée', type:'Gourmandise', puis:55, prec:100, drain:0.3 },
  sortilege:   { nom:'Sortilège', type:'Luxure', puis:70, prec:95, statut:['para',0.1] },
  poidsMort:   { nom:'Poids mort', type:'Paresse', puis:70, prec:95, baisse:['vit',0.3] },
  lourdeur:    { nom:'Lourdeur', type:'Paresse', puis:95, prec:85, controle:true },
  balayage:    { nom:'Balayage', type:'Neutre', puis:75, prec:90 },
  impulsion:   { nom:'Impulsion', type:'Neutre', puis:50, prec:100 },
  calibrage:   { nom:'Calibrage', type:'Neutre', puis:0, prec:100, soi:['vit',2] },
  reparation:  { nom:'Réparation', type:'Neutre', puis:0, prec:100, soin:0.5 },
});
Object.values(ATTAQUES).forEach(a=>{ if (!a.pp) a.pp = a.puis === 0 ? 20 : a.puis <= 45 ? 30 : a.puis <= 65 ? 15 : 8; });
const ATTAQUES_PECHE = {
  'Avarice':['piece','epargne','interets','rafle','coffre','krach'], 'Envie':['chaparder','regardNoir','pickpocket','jalousie','convoitise','spoliation'],
  'Orgueil':['frappeRoyale','fierte','coupMaitre','mepris','decret','triomphe'], 'Colère':['coupSang','fureur','brasier','represailles','rage','explosion'],
  'Gourmandise':['grignotage','festin','aspiration','indigestion','gavage','banquet'], 'Luxure':['frisson','clinOeil','vertige','envoutement','extase','passion'],
  'Paresse':['coupCalcule','torpeur','engourdir','baillement','sieste','etouffoir'] };

/* --- ce que fait chaque attaque, en une phrase courte (écrite d'après ses effets) --- */
const NOM_STAT_CIBLE = { att:'l\'attaque', def:'la défense', vit:'la vitesse' };
const VERBE_STATUT = { para:'paralyser', poison:'empoisonner', sommeil:'endormir', brulure:'brûler', confusion:'rendre confuse' };
function decrireAttaque(a){
  if (a.desc) return a.desc;
  const p = [];
  if (a.puis){
    p.push(a.puis >= 95 ? 'Frappe très fort' : a.puis >= 70 ? 'Frappe fort' : a.puis >= 50 ? 'Frappe' : 'Petite frappe');
    if (a.vole) p.push('et vole un peu de ' + NOM_STAT_CIBLE[a.vole] + ' de la cible');
    if (a.drain) p.push('et te rend ' + (a.drain >= 0.5 ? 'la moitié' : a.drain >= 0.4 ? 'près de la moitié' : 'un tiers') + ' des dégâts en PV');
    if (a.recul) p.push('mais te blesse aussi');
    if (a.statut) p.push(', ' + Math.round(a.statut[1] * 100) + ' % de chance de ' + VERBE_STATUT[a.statut[0]] + ' la cible');
    if (a.baisse) p.push(', peut baisser ' + NOM_STAT_CIBLE[a.baisse[0]] + ' de la cible');
    if (a.cumul) p.push(', plus forte à chaque fois d\'affilée');
    if (a.fier) p.push(', +30 % si tu as tous tes PV');
    if (a.rage) p.push(', +60 % si tu as perdu la moitié de tes PV');
    if (a.controle) p.push(', +60 % si la cible est déjà gênée (état ou stat baissée)');
    if (a.jaloux) p.push(', +60 % si la cible a un bonus');
  } else {
    if (a.soi) p.push('Augmente ' + NOM_STAT_CIBLE[a.soi[0]].replace('l\'', 'ton ').replace('la ', 'ta ') + (a.soi[1] > 1 ? ' (beaucoup)' : ''));
    if (a.baisse) p.push('Baisse ' + NOM_STAT_CIBLE[a.baisse[0]] + ' de la cible');
    if (a.vole) p.push('Vole un peu de ' + NOM_STAT_CIBLE[a.vole] + ' à la cible');
    if (a.soin) p.push('Rend la moitié de tes PV');
    if (a.statut) p.push(VERBE_STATUT[a.statut[0]].charAt(0).toUpperCase() + VERBE_STATUT[a.statut[0]].slice(1) + ' la cible');
  }
  let t = p.join(' ').replace(/ ,/g, ',') + '.';
  if (a.prec < 100) t += ' Réussit ' + a.prec + ' % du temps.';
  return t;
}
ATTAQUES.lutte.desc = 'Quand il n\'y a plus de PP : frappe, mais te blesse un peu.';

/* --- la main de chaque robot : bâtie d'après son rôle (ses stats) et un tirage fixe propre à lui ---
   frappeur (grosse attaque) : plus de coups ; rempart (PV, défense) : soins et protections ;
   rapide : états et baisses. Chacun reçoit aussi une attaque d'un autre péché contre celui qui le bat. */
const PLUS_PECHE = { 'Avarice':'saisie', 'Envie':'coupBas', 'Orgueil':'hauteur', 'Colère':'emportement', 'Gourmandise':'bouchee', 'Luxure':'sortilege', 'Paresse':'poidsMort' };
function mainDe(id, r){
  let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  const pick = (l, k)=> l[(h >> k) % l.length];
  const peche = r.type, liste = ATTAQUES_PECHE[peche].concat([PLUS_PECHE[peche]], peche === 'Paresse' ? ['lourdeur'] : []);
  const coups = liste.filter(a=> ATTAQUES[a].puis > 0).sort((a, b)=> ATTAQUES[a].puis - ATTAQUES[b].puis);
  const soutiens = liste.filter(a=> !ATTAQUES[a].puis);
  const menace = Object.keys(ROUE).find(v=> ROUE[v] === peche);          // le péché qui le bat
  const parade = Object.keys(ROUE).find(v=> ROUE[v] === menace);          // celui qui bat sa menace
  const couverture = ATTAQUES_PECHE[parade].concat([PLUS_PECHE[parade]]).filter(a=> ATTAQUES[a].puis > 0).sort((a, b)=> ATTAQUES[a].puis - ATTAQUES[b].puis);
  const b = r.base, role = b.att >= Math.max(b.def, b.pv) && b.att >= b.vit ? 'frappeur' : b.vit > b.att && b.vit >= b.def ? 'rapide' : 'rempart';
  const etats = soutiens.filter(a=> ATTAQUES[a].statut || ATTAQUES[a].baisse || ATTAQUES[a].vole);
  const pourSoi = soutiens.filter(a=> ATTAQUES[a].soi || ATTAQUES[a].soin);
  const sout1 = role === 'rapide' ? (etats[0] || soutiens[0]) : role === 'rempart' ? (pourSoi[0] || soutiens[0]) : pick(soutiens, 1);
  const sout2 = role === 'frappeur' ? pick(['balayage', 'impulsion', 'eclateroc'], 2) : role === 'rapide' ? pick(['calibrage', soutiens.find(a=> a !== sout1) || 'grincement'], 3) : pick(['reparation', soutiens.find(a=> a !== sout1) || 'rugissement'], 3);
  const m = coups.length, milieu = coups.slice(m > 4 ? 2 : 1, m - 1);
  const c1 = milieu[(h >> 4) % milieu.length], c2 = milieu.filter(a=> a !== c1)[(h >> 5) % Math.max(1, milieu.length - 1)] || coups[m - 2];
  const main = [[1, pick(['griffe', 'charge', 'impulsion'], 0)], [1, coups[0]], [4, pick(['grincement', 'rugissement'], 6)], [7, sout1],
    [10, c1], [14, sout2], [18, couverture[(h >> 7) % 2]], [22, c2], [26, role === 'rempart' ? pick(pourSoi.length ? pourSoi : ['reparation'], 8) : pick(['plaquage', 'balayage'], 8)],
    [role === 'frappeur' ? 30 : role === 'rapide' ? 33 : 36, coups[m - 1]], [38, couverture[couverture.length - 1]]];
  return main.filter(([, a], i)=> a && ATTAQUES[a] && main.findIndex(([, x])=> x === a) === i);
}
/* --- tes robots deviennent les espèces du jeu --- */
Object.keys(ESPECES).forEach(k=> delete ESPECES[k]);
Object.entries(ROBOTS_MASCOTTO).forEach(([id, r], n)=>{
  const p = ATTAQUES_PECHE[r.type], c = COULEUR_TYPE[r.type];
  ESPECES[id] = { nom:r.nom, type:r.type, base:r.base, xp:r.xp, taux:r.taux, evo:r.evo, phrase:r.phrase, vues:r.vues,
    appris: mainDe(id, r),
    dessin:{ corps:'rond', coul:[c, '#404050', '#f0f0f0'], oeil:'#ffffff' } };
});
/* Nuit de folie renaît en Phénix quand il t'adore (attachement), plus par le niveau */
delete ESPECES.nuit_de_folie.evo; ESPECES.nuit_de_folie.evoLien = 'phenix';
Object.keys(PREVO).forEach(k=> delete PREVO[k]);
Object.entries(ESPECES).forEach(([id, e])=>{ if (e.evo) PREVO[e.evo[0]] = id; if (e.evoLien) PREVO[e.evoLien] = id; });
/* le Robodex suit les familles d'évolution, péché par péché */
ORDRE_DEX.length = 0;
Object.keys(ROUE).forEach(v=> Object.keys(ESPECES).filter(id=> ESPECES[id].type === v && !PREVO[id]).forEach(id=>{
  for (let x = id; x && !ORDRE_DEX.includes(x); x = ESPECES[x].evo ? ESPECES[x].evo[0] : ESPECES[x].evoLien) ORDRE_DEX.push(x);
}));

/* --- objets tenus et CT : aux couleurs des péchés --- */
[['peauMetal','Pièce d\'or','Tenue : attaques de l\'Avarice plus fortes.','Avarice'], ['becPointu','Œil jaloux','Tenu : attaques de l\'Envie plus fortes.','Envie'],
 ['pierreDure','Couronne','Tenue : attaques de l\'Orgueil plus fortes.','Orgueil'], ['charbon','Charbon ardent','Tenu : attaques de la Colère plus fortes.','Colère'],
 ['graineMiracle','Bonbon','Tenu : attaques de la Gourmandise plus fortes.','Gourmandise'], ['aimant','Parfum','Tenu : attaques de la Luxure plus fortes.','Luxure'],
 ['eauMystique','Oreiller','Tenu : attaques de la Paresse plus fortes.','Paresse']].forEach(([k, nom, aide, v])=> Object.assign(OBJETS[k], { nom, aide, boost:v }));
Object.assign(OBJETS.cs_eclateroc, { types:'tous' });
Object.assign(OBJETS.ct_eclair,      { nom:'CT Extase', aide:'Apprend Extase (Luxure, 85). Luxure, Envie, Paresse.', ct:'extase', types:['Luxure','Envie','Paresse'] });
Object.assign(OBJETS.ct_lanceflamme, { nom:'CT Rage aveugle', aide:'Apprend Rage aveugle (Colère, 85). Colère, Orgueil, Avarice.', ct:'rage', types:['Colère','Orgueil','Avarice'] });
Object.assign(OBJETS.ct_hydrocanon,  { nom:'CT Gavage', aide:'Apprend Gavage (Gourmandise, 85). Gourmandise, Paresse, Luxure.', ct:'gavage', types:['Gourmandise','Paresse','Luxure'] });
Object.assign(OBJETS.ct_aeropique,   { nom:'CT Spoliation', aide:'Apprend Spoliation (Envie, 85). Envie, Avarice, Orgueil.', ct:'spoliation', types:['Envie','Avarice','Orgueil'] });
Object.assign(OBJETS.ct_eboulement,  { nom:'CT Décret', aide:'Apprend Décret (Orgueil, 95). Orgueil, Colère, Envie.', ct:'decret', types:['Orgueil','Colère','Envie'] });

/* --- les bâtiments : toits en panneaux, aux couleurs de la colonie (le centre vert, la boutique orange, les arènes violettes) --- */
(function(){
  const TOITS = { centre:['#2fb08a','#1e8068','#7ae8c8'], boutique:['#e88a30','#b06020','#ffc080'], arene:['#7a4ad0','#5530a0','#b890ff'] };
  Object.values(ZONES).forEach(z=> (z.batiments || []).forEach(b=>{ if (b.grotte) return; const k = /centre/.test(b.vers) ? 'centre' : /boutique/.test(b.vers) ? 'boutique' : /arene/.test(b.vers) ? 'arene' : null; b.toit = k ? TOITS[k] : null; }));
})();
/* --- les champions jouent un péché --- */
(function(){
  const dr = (z, id)=> ((ZONES[z].pnj || []).find(p=> p.id === id) || {}).dresseur;
  const volta = dr('arene', 'volta'); if (volta) volta.robots = [['charmeuse', 12], ['endormeuse', 13], ['nuit_de_folie', 15]];
  const marine = dr('arene2', 'marine'); if (marine) marine.robots = [['tempo', 21], ['assecheur', 21], ['chape', 22], ['endormeur', 24]];
})();
/* --- tous tes robots se rencontrent quelque part --- */
(function(){
  const plus = (z, jour, nuit)=>{ const r = ZONES[z] && ZONES[z].rencontres; if (!r) return; r.liste.push(...jour); if (nuit) (r.nuit = r.nuit || r.liste.slice()).push(...nuit); };
  plus('route1', [['thesauriseur', 3, 4, 12]], [['vampire', 3, 4, 8]]);
  plus('foret', [['charmeuse', 6, 8, 10], ['piegeur', 7, 8, 6]], [['vampire', 7, 9, 12]]);
  plus('route2', [['provocateur', 13, 15, 12], ['rafleur', 13, 15, 10], ['voleur', 14, 15, 5]], [['tellurique', 14, 16, 8]]);
  plus('grotte', [['piegeur', 14, 16, 15], ['chape', 14, 16, 15], ['thesauriseur', 15, 17, 10], ['miroitier', 15, 16, 8]]);
  plus('route3', [['venin', 17, 19, 12], ['tout_ou_rien', 17, 19, 10], ['bon_samaritain', 17, 19, 10], ['plein_regime', 18, 20, 6]], [['detourneur', 18, 20, 10]]);
  ['route3', 'port', 'foret', 'route1'].forEach(z=>{ const p = ZONES[z] && ZONES[z].peche; if (p) p.push(['panne_seche', p[0][1], p[0][2] + 1, 15]); });
})();

/* --- les mécaniques des péchés, appelées par le combat --- */
function bonusPeche(att, def, a){
  let k = 1;
  const gene = (r)=> r.statut || combat.confus.get(r) || Object.values(mods(r)).some(v=> v < 0);
  if (a.fier && att.pv >= stats(att).pvMax) k *= 1.3;
  if (a.rage && att.pv <= stats(att).pvMax / 2) k *= 1.6;
  if (a.controle && gene(def)) k *= 1.6;
  if (a.jaloux && Object.values(mods(def)).some(v=> v > 0)) k *= 1.6;
  if (a.cumul){ const p = (combat.cumul || new Map()).get(att); if (p && p.a === a) k *= 1 + 0.5 * Math.min(4, p.n); }
  return k;
}
async function apresPeche(qui, cible, a, d, estJoueur){
  combat.cumul = combat.cumul || new Map();
  const p = combat.cumul.get(qui);
  if (a.cumul){ const n = p && p.a === a ? p.n + 1 : 1; combat.cumul.set(qui, { a, n }); if (n > 1) await parle('Les intérêts grossissent !'); }
  else combat.cumul.delete(qui);
  if (a.drain && qui.pv > 0 && d > 0){ const m = stats(qui).pvMax; if (qui.pv < m){ qui.pv = Math.min(m, qui.pv + Math.max(1, Math.floor(d * a.drain))); sfx('soin'); await attendreBarres(); await parle(leNom(qui, estJoueur) + ' se régale et récupère des PV !'); } }
  if (a.recul && qui.pv > 0){ qui.pv = Math.max(0, qui.pv - Math.max(1, Math.floor(d * a.recul))); await attendreBarres(); await parle(leNom(qui, estJoueur) + ' se blesse dans sa colère !'); }
  if (a.vole && cible.pv > 0){ await parle(leNom(qui, estJoueur) + ' vole ' + NOMS_STATS[a.vole].toLowerCase() + ' de sa cible !'); await changerStat(cible, !estJoueur, a.vole, -1); await changerStat(qui, estJoueur, a.vole, 1); }
}

/* --- les images : des fichiers du mini-jeu, chargés d'un coup avant de jouer --- */
const MARCHE = { bas:'mf', haut:'md', gauche:'mp' };
function imageMarche(id, dir, brillant){
  const k = id + ':m:' + dir;
  const base = robotsHD[k]; if (!base) return null;
  if (!brillant) return base;
  return imagesRobots[k + ':brillant'] || (imagesRobots[k + ':brillant'] = teinteBrillante(base));
}
const DEHORS_A_REFAIRE = ['maison', 'labo', 'centre', 'boutique', 'arene', 'grandArbre', 'sapin', 'buisson', 'rocher', 'lampadaire', 'fontaine'];
function chargerImagesFichiers(){
  const espace = typeof DECOR_ESPACE !== 'undefined' ? DECOR_ESPACE : [];   // les planches refaites en style espace
  DEHORS_A_REFAIRE.forEach(k=>{ if (!espace.includes(k)) delete FICHIERS_DECOR[k]; });
  const taches = [];
  const charger = (src, faire)=> taches.push(()=> chargerImage('img/' + src).then(im=>{ if (im) faire(im); }));
  Object.entries(ESPECES).forEach(([id, e])=>{
    const v = e.vues || {};
    // img/c : les robots déjà détourés et mis au carré (gen_carres.py) — rien à recalculer au démarrage
    const carre = (f)=> f.replace(/^r\//, 'c/'), hd = (im)=>{ im.hd = true; return im; };
    if (v.face) charger(carre(v.face), (im)=>{ robotsHD[id] = hd(im); });
    if (v.dos) charger(carre(v.dos), (im)=>{ robotsHD[id + ':dos'] = hd(im); });
    if (v.mf) charger(carre(v.mf), (im)=>{ robotsHD[id + ':m:bas'] = hd(im); });
    if (v.md) charger(carre(v.md), (im)=>{ robotsHD[id + ':m:haut'] = hd(im); });
    if (v.mp){ charger(carre(v.mp), (im)=>{ robotsHD[id + ':m:gauche'] = hd(im); }); charger(carre(v.mp).replace('_mp.webp', '_mpm.webp'), (im)=>{ robotsHD[id + ':m:droite'] = hd(im); }); }
  });
  // les images servent telles quelles (pas de copie : moins de mémoire, le téléphone garde le jeu en vie plus longtemps)
  Object.entries(FICHIERS_DECOR).forEach(([k, src])=> charger(src, (im)=>{ im.hd = true; DECOR_HD[k] = im; }));
  Object.entries(FICHIERS_PERSOS).forEach(([k, src])=> charger(src, (im)=>{ PERSO_HD[k] = im; }));
  // un écran clair avec une barre, jamais un écran noir
  const ecranC = document.createElement('div');
  ecranC.style.cssText = 'position:fixed; inset:0; z-index:50; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; background:#e8f4e0; font:600 18px system-ui, sans-serif; color:#305030;';
  ecranC.innerHTML = '<div>Explorateur</div><div style="width:60%; max-width:260px; height:10px; border-radius:5px; background:#c8dcc0; overflow:hidden;"><div data-barre style="height:100%; width:0; background:#58a048; transition:width .15s;"></div></div>';
  document.body.appendChild(ecranC);
  const barre = ecranC.querySelector('[data-barre]');
  let fait = 0;
  const total = taches.length || 1;
  // 8 téléchargements à la fois
  const file = taches.slice();
  const ouvrier = async ()=>{ while (file.length){ await file.shift()(); fait++; barre.style.width = Math.round(fait / total * 100) + '%'; } };
  return Promise.race([Promise.all(Array.from({ length:8 }, ouvrier)), new Promise(r=> setTimeout(r, 20000))]).then(()=>{
    Object.keys(urlsRobots).forEach(k=> delete urlsRobots[k]);
    ecranC.style.transition = 'opacity .3s'; ecranC.style.opacity = '0'; setTimeout(()=> ecranC.remove(), 350);
  });
}

/* --- les parties commencées avec les anciens robots passent aux nouveaux --- */
const ANCIENS = { boulon:'duelliste', boulonar:'capitaine', brindille:'affame', sylvebranche:'glouton', etincel:'kamikaze', volturion:'berserk', rouillard:'tirelire', rouillatank:'coffre_fort', voltmouche:'chapardeur', voltfrelon:'detrousseur', poussebot:'soigneur', arbobot:'cantinier', lumen:'nuit_de_folie', astralis:'phenix', ferrox:'assecheur', ronceau:'sangsue', cumulo:'endormeuse', sylvatek:'geolier', braisette:'bruleur', fournaise:'artilleur', bulleau:'tempo', hydrobot:'endormeur', cailloubot:'brute', rocheron:'garde_royale', plumetal:'copieur', aeroplume:'miroir' };
function attaquesAuNiveau(esp, niv){ const l = []; ESPECES[esp].appris.forEach(([n, a])=>{ if (n <= niv && !l.includes(a)) l.push(a); }); return l.slice(-4); }
function migrerPeches(){
  const passer = (r)=>{
    if (!r) return;
    if (ANCIENS[r.esp]) r.esp = ANCIENS[r.esp];
    if (r.oeuf || !ESPECES[r.esp]) return;
    if (!r.att || !r.att.length || r.att.some(a=> !ATTAQUES[a])){ r.att = attaquesAuNiveau(r.esp, r.niv); r.pp = {}; r.att.forEach(a=> r.pp[a] = ATTAQUES[a].pp); }
    if (r.objet && !OBJETS[r.objet]) r.objet = null;
  };
  (D.equipe || []).forEach(passer); (D.reserve || []).forEach(passer); (D.pension || []).forEach(passer);
  if (D.drapeaux && ANCIENS[D.drapeaux.starter]) D.drapeaux.starter = ANCIENS[D.drapeaux.starter];
  if (D.oeufPret && ANCIENS[D.oeufPret]) D.oeufPret = ANCIENS[D.oeufPret];
  ['vus', 'capt'].forEach(k=>{ const o = D[k] || {}; Object.keys(o).forEach(e=>{ if (ANCIENS[e]){ o[ANCIENS[e]] = o[e]; delete o[e]; } }); });
  D.equipe = (D.equipe || []).filter(r=> r.oeuf || ESPECES[r.esp]); D.reserve = (D.reserve || []).filter(r=> ESPECES[r.esp]);
}
