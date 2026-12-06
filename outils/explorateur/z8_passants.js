/* =====================================================================================
   LES PERSONNAGES QUI ARRIVENT ET QUI REPARTENT
   - Kael n'est qu'à UN endroit à la fois : là où l'histoire l'a mené. Plus de Kael resté
     dans les anciennes villes quand on revient en arrière.
   - Un personnage « de passage » (def.passant) qu'on voit pour la première fois à un endroit
     y arrive en marchant depuis un côté de l'écran ; quand il n'a plus rien à faire là,
     il repart à pied (par la sortie la plus proche) au lieu de disparaître d'un coup.
   ===================================================================================== */
function etapeKael(){
  const d = D.drapeaux;
  if (d.fin) return d.kaelSommetQuitte ? 'kaelFestin' : 'kaelSommet';
  if (d.vandaarVu) return 'kaelSommet';
  if (d.vu_glacis) return 'kaelGlacis';
  if (d.vu_festin || d.kaelPassageVu) return 'kaelFestin';
  if (d.vu_passage) return 'kaelPassage';
  if (d.sable2) return 'kaelAllie';
  if (escouades()) return 'kaelCime';
  return null;
}
/* les parties déjà commencées : ce qu'on a forcément vu, d'après l'histoire */
function deduireLieuxVus(){
  const d = D.drapeaux;
  if (d.ambroise || d.dinerServi || d.citadelle || d.rosaFini || d.gaminFini || d.vandaarVu || d.fin) d.vu_festin = d.vu_passage = true;
  if (d.vandaarVu || d.fin) d.vu_glacis = true;
  if (D.zone) d['vu_' + D.zone] = true;
}
// chaque Kael de l'histoire : visible seulement s'il est à cette étape-là
(function(){
  const etapes = ['kaelCime', 'kaelAllie', 'kaelPassage', 'kaelFestin', 'kaelGlacis', 'kaelSommet'];
  for (const z of Object.values(ZONES)) for (const p of (z.pnj || [])){
    if (!/^kael/.test(p.id)) continue;
    p.passant = true;
    if (etapes.includes(p.id)){ p.arrive = true; p.visible = ()=> etapeKael() === p.id; }
    else { const avant = p.visible; p.visible = ()=> etapeKael() === null && (!avant || avant()); if (p.id === 'kaelR5') p.arrive = true; }   // tour, forge, route 5 : avant la Cime seulement
  }
  // le passage : une fois qu'il a dit « on se retrouve à Festin », il y va
  const kp = ZONES.passage && ZONES.passage.pnj.find(p=> p.id === 'kaelPassage');
  if (kp){ const lignes = kp.parler; kp.parler = async ()=>{ await parle(lignes); if (!D.drapeaux.kaelPassageVu){ D.drapeaux.kaelPassageVu = true; sauver(); majPersonnages(); } }; }
})();

/* ---- marcher vers une case, pas à pas ---- */
async function marcherVers(p, x, y, maxPas){
  const ch = cheminVers([[x, y]], [p.cx, p.cy]); if (!ch) return false;
  for (const d of ch.slice(0, maxPas || 60)){ if (!avancer(p, d, false)) return false; while (p.t < 1) await prochaineImage(); }
  return true;
}
/* les cases accessibles depuis une case, avec leur distance (en pas) */
function distancesDepuis(x0, y0, max){
  const dist = new Map([[x0 + ',' + y0, 0]]), file = [[x0, y0]];
  while (file.length){ const [x, y] = file.shift(), d = dist.get(x + ',' + y); if (d >= max) continue;
    for (const [dx, dy] of Object.values(DIRS)){ const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (dist.has(k) || !passable(nx, ny) || eviterEn(nx, ny)) continue; dist.set(k, d + 1); file.push([nx, ny]); } }
  return dist;
}
/* ARRIVÉE : il part d'une case à 5-8 pas de sa place, du côté opposé à toi, et marche jusqu'à elle */
async function faireArriver(p){
  const ox = p.ox, oy = p.oy, dirFinal = p.def.dir || p.dir;
  const dist = distancesDepuis(ox, oy, 9); let mieux = null, score = -1;
  for (const [k, d] of dist){ if (d < 4) continue; const [x, y] = k.split(',').map(Number);
    const s = Math.min(d, 8) * 10 + Math.abs(x - joueur.cx) + Math.abs(y - joueur.cy); if (s > score){ score = s; mieux = [x, y]; } }
  if (!mieux) return;
  p.cx = p.vx = mieux[0]; p.cy = p.vy = mieux[1]; p.t = 1;
  await marcherVers(p, ox, oy, 12);
  p.cx = p.vx = ox; p.cy = p.vy = oy; p.t = 1; p.dir = dirFinal;
}
/* DÉPART : vers la sortie la plus proche (porte ou bord de carte), sinon le plus loin possible de toi */
async function faireRepartir(p){
  p.partant = true; majPersonnages();
  try {
    const buts = (zone.sorties || []).map(s=> [Math.max(0, Math.min(zone.L - 1, s.x)), Math.max(0, Math.min(zone.H - 1, s.y))])
      .concat((zone.batiments || []).map(b=> [b.x + b.porte, b.y + 4]));
    const dist = distancesDepuis(p.cx, p.cy, 30); let but = null, db = 1e9;
    for (const [x, y] of buts){ const d = dist.get(x + ',' + y); if (d != null && d < db){ db = d; but = [x, y]; } }
    if (!but || db > 22){ let loin = -1; for (const [k, d] of dist){ const [x, y] = k.split(',').map(Number), s = Math.abs(x - joueur.cx) + Math.abs(y - joueur.cy); if (d <= 10 && s > loin){ loin = s; but = [x, y]; } } }
    if (but) await marcherVers(p, but[0], but[1], 30);
  } finally { p.partant = false; p.parti = true; p.cx = p.vx = p.ox; p.cy = p.vy = p.oy; p.t = 1; majPersonnages(); }
}
/* majPersonnages : un passant qui devient invisible alors qu'on le voyait s'en va à pied */
const majPersonnagesSec = majPersonnages;
majPersonnages = function(){
  const avant = (typeof personnages !== 'undefined' && personnages) ? personnages.filter(p=> p.def && p.def.passant) : [];
  personnages = [joueur].concat(zone.pnjVivants.filter(p=> p.partant || !p.def.visible || p.def.visible())).concat(zone.jumeauPerso ? [zone.jumeauPerso] : []);
  for (const p of zone.pnjVivants) if (p.parti && personnages.includes(p)) p.parti = false;   // revenu pour de bon
  for (const p of avant){ if (!p.partant && !p.parti && zone.pnjVivants.includes(p) && !personnages.includes(p)) { personnages.push(p); faireRepartir(p); } }
};
/* en entrant dans un lieu : ceux qu'on y voit pour la première fois arrivent à pied */
const changerZoneSansPassants = changerZone;
changerZone = async function(s){
  const venantDe = zone.id;
  if (s.vers) D.drapeaux['vu_' + s.vers] = true;   // avant d'entrer : on sait déjà qui doit être là
  if (venantDe === 'citadelle3' && D.drapeaux.fin) D.drapeaux.kaelSommetQuitte = true;
  await changerZoneSansPassants(s);
  const nouveaux = personnages.filter(p=> p.def && p.def.arrive && !D.drapeaux['la_' + p.def.id]);
  if (!nouveaux.length) return;
  nouveaux.forEach(p=> D.drapeaux['la_' + p.def.id] = true); sauver();
  await scene(async ()=>{ await Promise.all(nouveaux.map(p=> faireArriver(p))); });
};
/* le Kael des scènes (bourg, forêt, ville, port) repart lui aussi à pied */
kaelPart = function(k){ k.def.passant = true; k.def.visible = ()=> false; k.ox = k.cx; k.oy = k.cy;
  faireRepartir(k).then(()=>{ const i = zone.pnjVivants.indexOf(k); if (i >= 0) zone.pnjVivants.splice(i, 1); majPersonnages(); }); };
