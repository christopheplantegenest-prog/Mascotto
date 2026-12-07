/* =====================================================================================
   LES MODULES D'EXPLORATION — des appareils qu'on garde (pas des attaques à apprendre).
   Chaque champion en donne un ; chacun ouvre des passages dans des zones déjà connues.
     Brise-roc (Volta)  · Hydroglisseur (Marine) · Scanner (Orsolya)
     Balise de saut (Tamsin) · Grappin magnétique (Céleste)
   ===================================================================================== */
const MODULES = [
  { id:'briseRoc', nom:'Brise-roc',          de:'volta',   zone:'arene',  aide:'Brise les rochers fissurés.' },
  { id:'hydro',    nom:'Hydroglisseur',      de:'marine',  zone:'arene2', aide:'Glisse sur l\'eau calme.' },
  { id:'scanner',  nom:'Scanner',            de:'orsolya', zone:'arene3', aide:'Éclaire les grottes. Montre les objets cachés.' },
  { id:'balise',   nom:'Balise de saut',     de:'tamsin',  zone:'arene4', aide:'Te ramène dans une ville déjà visitée.' },
  { id:'grappin',  nom:'Grappin magnétique', de:'celeste', zone:'arene5', aide:'Relie deux pylônes, par-dessus les obstacles.' },
];
const aModule = (id)=> !!(D && D.drapeaux && D.drapeaux['mod_' + id]);
// chaque champion le donne après sa victoire
for (const m of MODULES){
  const p = (ZONES[m.zone].pnj || []).find(q=> q.id === m.de); if (!p) continue;
  const avant = p.dresseur.ensuite;
  p.dresseur.ensuite = async ()=>{
    if (avant) await avant();
    if (aModule(m.id)) return;
    D.drapeaux['mod_' + m.id] = true; sauver(); sfx('ramasse');
    await parle(['Tu reçois le module ' + m.nom + ' !', m.aide]);
  };
}
// les parties déjà avancées : les modules des champions déjà battus sont là
{ const avantModules = deduireLieuxVus; deduireLieuxVus = function(){ avantModules(); for (const m of MODULES) if (D.drapeaux[m.de]) D.drapeaux['mod_' + m.id] = true; }; }

/* ---------- les dessins ---------- */
DECORS.rocFissure = (()=>{ const c = canevas(16, 16), g = c.getContext('2d');
  g.fillStyle = '#5a4c40'; g.beginPath(); g.ellipse(8, 9, 7.5, 6.5, 0, 0, 7); g.fill();
  g.fillStyle = '#8a7a68'; g.beginPath(); g.ellipse(7, 8, 6, 5, 0, 0, 7); g.fill();
  g.strokeStyle = '#2e241c'; g.lineWidth = 1; g.beginPath(); g.moveTo(5, 4); g.lineTo(8, 8); g.lineTo(6, 12); g.moveTo(8, 8); g.lineTo(11, 10); g.stroke(); return c; })();
DECORS.pylone = [0, 1].map(f=>{ const c = canevas(16, 32), g = c.getContext('2d');
  g.fillStyle = '#3a4252'; g.fillRect(6, 8, 4, 22); g.fillRect(3, 28, 10, 4);
  g.fillStyle = '#5a6478'; g.fillRect(7, 8, 1, 20);
  g.strokeStyle = f ? '#7af0ff' : '#3ab8d8'; g.lineWidth = 2; g.beginPath(); g.ellipse(8, 6, 6, 4, 0, 0, 7); g.stroke();
  g.fillStyle = f ? '#c8fbff' : '#7ad8f0'; g.fillRect(7, 5, 2, 2); return c; });
DECORS.epave = (()=>{ const c = canevas(48, 26), g = c.getContext('2d');
  g.fillStyle = '#3a3e48'; g.beginPath(); g.moveTo(2, 14); g.lineTo(46, 10); g.lineTo(40, 24); g.lineTo(8, 24); g.closePath(); g.fill();
  g.fillStyle = '#5a6070'; g.fillRect(8, 12, 30, 3); g.fillStyle = '#d87a30'; g.fillRect(14, 15, 6, 4);
  g.fillStyle = '#7ad8f0'; g.fillRect(26, 15, 4, 3); g.fillRect(32, 14, 4, 3);
  g.strokeStyle = '#2a2e36'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, 12); g.lineTo(30, 1); g.stroke(); return c; })();
TAILLES_ACCESSOIRES.rocFissure = [1, 1];

/* ---------- Brise-roc ---------- */
async function eclaterRoc(drapeau, message){
  if (!aModule('briseRoc') && !D.equipe.some(r=> r.att.includes('eclateroc'))){ await parle(['Un rocher fissuré.', 'Il faudrait de quoi le briser…']); return false; }
  sfx('coupFort');
  const f = document.getElementById('flash'); for (let i = 0; i < 3; i++){ f.style.opacity = '0.7'; await attendre(70); f.style.opacity = '0'; await attendre(70); }
  D.drapeaux[drapeau] = true; sauver();
  await parle(message || 'Le Brise-roc fait voler le rocher en éclats !');
  return true;
}
// le gros rocher de la grotte : le module suffit (plus besoin d'apprendre Éclate-Roc)
briserRocher = async function(){ await eclaterRoc('rocherBrise', 'Le rocher vole en éclats ! Un passage s\'ouvre vers l\'ouest.'); };
ZONES.grotte.meubles.forEach(m=>{ if (m.d === 'grosRocher') m.action = ()=> briserRocher(); });

/* ---------- Hydroglisseur : marcher sur l'eau des zones « surf » ---------- */
let surfPossible = false;
const estBloqueSansSurf = estBloque;
estBloque = function(x, y){
  if (surfPossible && zone.surf && x >= 0 && y >= 0 && x < zone.L && y < zone.H && tuile(x, y) === '~' && !decorEn(x, y) && !objetEn(x, y) && !persoEn(x, y)) return false;
  return estBloqueSansSurf(x, y);
};
{ const avancerSansSurf = avancer;
  avancer = function(p, d, ...r){ if (p !== joueur) return avancerSansSurf(p, d, ...r); surfPossible = aModule('hydro'); try { return avancerSansSurf(p, d, ...r); } finally { surfPossible = false; } }; }
{ const cheminSansSurf = cheminVers;
  cheminVers = function(...a){ surfPossible = aModule('hydro'); try { return cheminSansSurf(...a); } finally { surfPossible = false; } }; }
const surLEau = ()=> zone.surf && tuile(joueur.cx, joueur.cy) === '~';
// les robots qui vivent sur l'eau
{ const surPasZoneSansEau = surPasZone;
  surPasZone = function(){
    if (surPasZoneSansEau()) return true;
    if (surLEau() && !D.drapeaux.vuSurf){ D.drapeaux.vuSurf = true; sauver(); scene(()=> parle(['L\'Hydroglisseur se déploie sous tes pieds.'])); return true; }
    if (surLEau() && zone.rencontresEau && D.equipe.some(r=> r.pv > 0) && Math.random() < zone.rencontresEau.taux){
      const avant = zone.rencontres; zone.rencontres = zone.rencontresEau; try { lancerRencontre(); } finally { zone.rencontres = avant; } return true; }
    return false;
  }; }

/* ---------- Scanner : plus de lumière dans le noir, les objets cachés clignotent ---------- */
const lumiereGrotte = ()=> aModule('scanner') ? [3.4, 7.5] : [1.6, 4.2];
{ const solAvantScanner = dessinerSolPlus;
  dessinerSolPlus = function(temps, camX, camY){
    solAvantScanner(temps, camX, camY);
    // la planche de l'hydroglisseur sous tes pieds
    if (surLEau()){ const p = positionPixel(joueur), x = p.x + 8 - camX, y = p.y + 14 - camY, o = Math.sin(temps / 220) * 1.2;
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 2 + o, 11, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a9ad8'; ctx.beginPath(); ctx.ellipse(x, y + o, 9, 3.2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#9ae8ff'; ctx.fillRect(x - 5, y - 1 + o, 10, 1); }
    if (!aModule('scanner')) return;
    for (const c of (zone.caches || [])){ if (D.pris[c.id]) continue;
      const a = 0.45 + 0.4 * Math.sin(temps / 260 + c.x), x = c.x * T + 8 - camX, y = c.y * T + 8 - camY;
      ctx.strokeStyle = 'rgba(90,230,255,' + a.toFixed(2) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 6, y); ctx.closePath(); ctx.stroke(); }
  }; }

/* ---------- Grappin magnétique : d'un pylône à l'autre ---------- */
function pylone(x, y, versX, versY, id){
  return { d:'pylone', x, y, l:1, h:1, hd:'pylone', action: async ()=>{
    if (!aModule('grappin')){ await parle(['Un pylône magnétique, relié à un autre plus loin.', 'Il faudrait un grappin pour s\'y accrocher.']); return; }
    sfx('porte');
    const x0 = joueur.cx, y0 = joueur.cy, n = Math.max(Math.abs(versX - x0), Math.abs(versY - y0)) * 3;
    for (let i = 1; i <= n; i++){ const k = i / n; joueur.cx = joueur.vx = Math.round(x0 + (versX - x0) * k); joueur.cy = joueur.vy = Math.round(y0 + (versY - y0) * k); joueur.t = 1; await prochaineImage(); }
    joueur.cx = joueur.vx = versX; joueur.cy = joueur.vy = versY; joueur.t = 1; placerSuiveur();
    if (!D.drapeaux['grappin_' + id]){ D.drapeaux['grappin_' + id] = true; sauver(); }
  } };
}

/* ---------- Balise de saut : MENU → BALISE ---------- */
const VILLES_BALISE = [
  ['bourg', 'Bourg-Origine', ()=> true], ['ville', 'Ville-Haute', ()=> D.drapeaux.vu_ville || D.drapeaux.volta],
  ['port', 'Port-Galet', ()=> D.drapeaux.vu_port || D.drapeaux.marine], ['aurum', 'Aurum', ()=> D.drapeaux.vu_aurum || D.drapeaux.orsolya || D.drapeaux.navetteAurum],
  ['hautsFourneaux', 'Hauts-Fourneaux', ()=> D.drapeaux.vu_hautsFourneaux || D.drapeaux.tamsin], ['mirage', 'Mirage', ()=> D.drapeaux.vu_mirage || D.drapeaux.celeste],
  ['hautecime', 'Hautecime', ()=> D.drapeaux.vu_hautecime || D.drapeaux.valere], ['festin', 'Festin', ()=> D.drapeaux.vu_festin || D.drapeaux.ambroise],
];
function arriveeBalise(id){
  const z = ZONES[id]; const b = (z.batiments || []).find(b=> /^centre/.test(b.vers)) || (z.batiments || [])[0];
  if (b) return [b.x + b.porte, b.y + 4];
  for (let y = 0; y < z.plan.length; y++){ const x = z.plan[y].indexOf('='); if (x >= 0) return [x, y]; }
  return [1, 1];
}
async function utiliserBalise(){
  const villes = VILLES_BALISE.filter(([id, , vu])=> ZONES[id] && vu());
  const c = await demander(villes.map(v=> v[1]), { titre:'Balise de saut' });
  if (c < 0 || !villes[c]) return false;
  const [id] = villes[c]; const [x, y] = arriveeBalise(id);
  if (typeof COTE_AURUM !== 'undefined' && D.drapeaux.marine) D.drapeaux.navetteAurum = COTE_AURUM.has(id);
  await changerZone({ vers:id, ax:x, ay:y, dir:'bas', porte:true });
  return true;
}
async function menuModules(){
  for (;;){
    const mien = MODULES.filter(m=> aModule(m.id));
    const c = await demander(mien.map(m=> ({ html:'<b>' + m.nom + '</b><br><small>' + m.aide + '</small>' })).concat(['RETOUR']), { titre:'Modules' });
    if (c < 0 || c >= mien.length) return false;
    if (mien[c].id === 'balise'){ if (await utiliserBalise()) return true; }
    else await parle(mien[c].nom + ' : ' + mien[c].aide + (mien[c].id === 'balise' ? '' : ' Il marche tout seul quand il le faut.'));
  }
}
// le MENU : MODULES s'ajoute après SAC dès qu'on en a un
ouvrirMenuPrincipal = async function(){
  await scene(async ()=>{
    for (;;){
      const h = new Date(), mods = MODULES.some(m=> aModule(m.id));
      const libelles = ['ÉQUIPE', 'SAC'].concat(mods ? ['MODULES'] : [], ['ROBODEX', 'CARTE', 'SON : ' + (SON.actif ? 'OUI' : 'NON'), 'NOUVELLE PARTIE', 'DÉPLACEMENT : ' + (modeTrace ? 'TRACÉ' : 'TOUCHER')], peutInstaller() ? ['INSTALLER LE JEU'] : [], ['FERMER']);
      const c = await demander(libelles, { haut:true, titre: String(h.getHours()).padStart(2, '0') + ':' + String(h.getMinutes()).padStart(2, '0') + (estNuit() ? ' · nuit' : ' · jour') });
      const l = libelles[c] || 'FERMER';
      if (l === 'ÉQUIPE') await menuEquipe(false);
      else if (l === 'SAC') await menuSac(false);
      else if (l === 'MODULES'){ if (await menuModules()) return; }
      else if (l === 'ROBODEX') await menuRobodex();
      else if (l === 'CARTE') await carteDresseur();
      else if (l.startsWith('SON')){ basculerSon(); if (SON.actif) musique(zone.musique, true); }
      else if (l === 'NOUVELLE PARTIE'){ if (await question('Tout effacer et recommencer ?', ['Non', 'Oui']) === 1){ D = partieNeuve(); demarrerPartie(); return; } }
      else if (l === 'INSTALLER LE JEU') await installerJeu();
      else if (l.startsWith('DÉPLACEMENT')){ basculerTrace(); await parle(modeTrace ? ['Déplacement au tracé : dessine le chemin du doigt.'] : ['Déplacement au toucher : touche une case pour y aller.']); }
      else return;
    }
  });
};

/* =====================================================================================
   LES NOUVEAUX PASSAGES, dans des zones déjà connues
   ===================================================================================== */
// eau calme où l'on peut glisser
for (const id of ['route1', 'route3', 'port', 'aurum', 'bourg', 'route2', 'foret']) if (ZONES[id]) ZONES[id].surf = true;
// --- Hydroglisseur : des îlots ---
retoucherPlan('route1', [[15, 11]], '.');
ZONES.route1.objets.push({ id:'mod-r1', x:15, y:11, quoi:'ct_hydrocanon', n:1 });
retoucherPlan('route3', [[4, 9]], '.');
ZONES.route3.objets.push({ id:'mod-r3', x:4, y:9, quoi:'supercapsule', n:3 });
// la baie de Port-Galet : un îlot avec une épave, et des robots qui vivent dans l'eau
retoucherPlan('port', [[29, 19], [30, 19], [31, 19], [32, 19], [29, 20], [30, 20], [31, 20], [32, 20]], '.');
(ZONES.port.meubles = ZONES.port.meubles || []).push({ d:'epave', x:30, y:19, l:3, h:1, hd:'epave', lire:['Une vieille navette échouée. Le moteur est encore tiède…'] });
ZONES.port.objets.push({ id:'mod-p1', x:29, y:20, quoi:'multiExp', n:1 }, { id:'mod-p2', x:32, y:20, quoi:'superhuile', n:3 });
ZONES.port.rencontresEau = { taux:0.08, liste:[['endormeur', 24, 28, 40], ['tempo', 24, 28, 30], ['panne_seche', 25, 29, 25], ['phenix', 30, 30, 5]] };
// les canaux d'Aurum : un îlot au trésor
retoucherPlan('aurum', [[20, 20], [21, 20], [22, 20]], '.');
ZONES.aurum.objets.push({ id:'mod-a1', x:20, y:20, quoi:'peauMetal', n:1 }, { id:'mod-a2', x:22, y:20, quoi:'jeton', n:5 });
ZONES.aurum.rencontresEau = { taux:0.08, liste:[['tempo', 30, 34, 40], ['endormeur', 30, 34, 30], ['contagieux', 31, 35, 25], ['phenix', 36, 36, 5]] };
// --- Brise-roc : des rochers fissurés devant des recoins ---
for (const [z, y, quoi, n] of [['route1', 15, 'ether', 2], ['bourg', 12, 'rappel', 2], ['foret', 15, 'graineMiracle', 1]]){
  retoucherPlan(z, [[0, y], [1, y]], '.');
  (ZONES[z].meubles = ZONES[z].meubles || []).push({ d:'rocFissure', x:1, y, l:1, h:1, hd:'rocFissure', visible: ()=> !D.drapeaux['roc_' + z], action: ()=> eclaterRoc('roc_' + z) });
  ZONES[z].objets.push({ id:'roc-' + z, x:0, y, quoi, n });
}
// --- Grappin : une salle cachée dans la mine, une clairière dans la forêt ---
retoucherPlan('mine', [[2, 2], [3, 2], [4, 2], [2, 3], [3, 3], [4, 3], [2, 4], [3, 4], [4, 4]], 'g');
(ZONES.mine.meubles = ZONES.mine.meubles || []).push(pylone(1, 7, 3, 3, 'mineA'), pylone(4, 4, 2, 6, 'mineB'));
ZONES.mine.objets.push({ id:'mod-m1', x:2, y:2, quoi:'ct_eboulement', n:1 }, { id:'mod-m2', x:4, y:2, quoi:'pierreDure', n:1 });
retoucherPlan('foret', [[1, 3], [2, 3], [1, 4], [2, 4], [1, 5], [2, 5]], '.');
ZONES.foret.meubles = ZONES.foret.meubles || [];
ZONES.foret.meubles.push(pylone(5, 4, 2, 4, 'foretA'), pylone(1, 3, 6, 4, 'foretB'));
ZONES.foret.objets.push({ id:'mod-f1', x:1, y:5, quoi:'restes', n:1 });
// --- Scanner : des objets cachés un peu partout (on ne les voit qu'avec lui… ou par chance) ---
for (const [z, x, y, quoi, n] of [['route2', 27, 12, 'totalsoin', 1], ['ville', 2, 2, 'supercapsule', 2], ['route3', 24, 10, 'ct_aeropique', 1],
  ['hautecime', 33, 2, 'ct_lanceflamme', 1], ['mirage', 2, 2, 'grelot', 1], ['passage', 1, 1, 'totalsoin', 2], ['grotte', 20, 2, 'ct_eclair', 1]])
  if (ZONES[z]) (ZONES[z].caches = ZONES[z].caches || []).push({ id:'scan-' + z, x, y, quoi, n });

/* ---------- Correctifs (retours du 07/12) ---------- */
// 1) toucher une case : le trajet tient compte de l'eau quand on a l'Hydroglisseur (avant, les objets
//    posés sur un îlot n'avaient aucune case « accessible » autour d'eux, on ne pouvait pas les ramasser)
{ const planifierSansSurf = planifier;
  planifier = function(...a){ surfPossible = aModule('hydro'); try { return planifierSansSurf(...a); } finally { surfPossible = false; } }; }
// 2) avec l'Hydroglisseur, toucher l'eau fait glisser dessus, au lieu de sortir la canne à pêche
const sansCanneSurLEau = (f)=> function(...a){
  if (D.sac.canne && zone && zone.surf && aModule('hydro')){ const c = D.sac.canne; D.sac.canne = 0; try { return f.apply(this, a); } finally { D.sac.canne = c; } }
  return f.apply(this, a); };
interactifEn = sansCanneSurLEau(interactifEn);
interagir = sansCanneSurLEau(interagir);
// 3) un robot abîmé par un objet sans effet (la ration utilisée sur lui) : on le remet d'aplomb au chargement
{ const deduireAvantReparer = deduireLieuxVus;
  deduireLieuxVus = function(...a){
    const r0 = deduireAvantReparer.apply(this, a);
    for (const r of [].concat(D.equipe || [], D.reserve || [])){
      if (!r || estOeuf(r)) continue;
      if (!Number.isFinite(r.pv)){ r.pv = stats(r).pvMax; r.pvAff = r.pv; }
      if (!Number.isFinite(r.pvAff)) r.pvAff = r.pv;
    }
    return r0; }; }
