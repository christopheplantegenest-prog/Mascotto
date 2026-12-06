
/* =====================================================================================
   OBJETS TENUS, ATTACHEMENT, PENSION ET ŒUFS, ROBOT QUI TE SUIT
   ===================================================================================== */
/* --- les objets qu'un robot peut tenir pendant les combats --- */
Object.assign(OBJETS, {
  restes:      { nom:'Restes', aide:'Tenu : rend un peu de PV à la fin de chaque tour.', tenu:true },
  griffeRapide:{ nom:'Griffe Rapide', aide:'Tenu : permet parfois d\'attaquer en premier.', tenu:true },
  multiExp:    { nom:'Multi Exp', aide:'Tenu : le robot gagne de l\'expérience même sans combattre.', tenu:true },
  grelot:      { nom:'Grelot Coque', aide:'Tenu : le robot s\'attache à toi plus vite.', tenu:true },
  baieStatut:  { nom:'Baie Remède', aide:'Tenue : guérit tout seul un état (poison, sommeil…). Une fois.', tenu:true, statut:true },
  charbon:     { nom:'Charbon', aide:'Tenu : attaques Feu plus fortes.', tenu:true, boost:'Feu' },
  eauMystique: { nom:'Eau Mystique', aide:'Tenue : attaques Eau plus fortes.', tenu:true, boost:'Eau' },
  aimant:      { nom:'Aimant', aide:'Tenu : attaques Élec plus fortes.', tenu:true, boost:'Élec' },
  graineMiracle:{ nom:'Graine Miracle', aide:'Tenue : attaques Plante plus fortes.', tenu:true, boost:'Plante' },
  pierreDure:  { nom:'Pierre Dure', aide:'Tenue : attaques Roche plus fortes.', tenu:true, boost:'Roche' },
  becPointu:   { nom:'Bec Pointu', aide:'Tenu : attaques Vol plus fortes.', tenu:true, boost:'Vol' },
  peauMetal:   { nom:'Peau Métal', aide:'Tenue : attaques Métal plus fortes.', tenu:true, boost:'Métal' },
});
OBJETS.baie.tenu = true; OBJETS.baie.aide = 'Rend 15 PV. Tenue : mangée toute seule quand les PV baissent.';
Object.assign(PRIX, { charbon:600, eauMystique:600, aimant:600, graineMiracle:600, baieStatut:150 });
ZONES.boutique2.meubles.find(m=> m.d === 'comptoir').action = ()=> ouvrirBoutique(['capsule','supercapsule','huile','superhuile','totalsoin','ether','rappel','baieStatut','charbon','eauMystique','aimant','graineMiracle','ct_eclair','ct_lanceflamme','ct_hydrocanon','ct_aeropique']);
ZONES.grotte.caches.push({ id:'g-restes', x:20, y:7, quoi:'restes', n:1 });
ZONES.route3.objets.push({ id:'r3-griffe', x:2, y:2, quoi:'griffeRapide', n:1 });
ZONES.route2.caches.push({ id:'r2-pierre', x:27, y:12, quoi:'pierreDure', n:1 });
ZONES.foret.objets.push({ id:'f-graine', x:3, y:10, quoi:'graineMiracle', n:1 });
ZONES.route1.caches.push({ id:'r1-bec', x:17, y:2, quoi:'becPointu', n:1 });
ZONES.ville.caches.push({ id:'v-peau', x:21, y:12, quoi:'peauMetal', n:1 });
const SAUVAGES_TIENNENT = { tirelire:'peauMetal', thesauriseur:'peauMetal', chapardeur:'becPointu', copieur:'becPointu', brute:'pierreDure', miroitier:'pierreDure', bruleur:'charbon', provocateur:'charbon', soigneur:'baie', affame:'baie', vampire:'restes', charmeuse:'aimant', endormeuse:'baieStatut', tempo:'eauMystique', assecheur:'eauMystique' };

/* --- attachement (0 à 255) : marcher ensemble, gagner des niveaux, tenir un Grelot ; perdre le fait baisser --- */
function lien(r){ return r.lien === undefined ? (r.lien = 70) : r.lien; }
function ajouterLien(r, n){ if (estOeuf(r)) return; r.lien = Math.max(0, Math.min(255, lien(r) + (n > 0 && r.objet === 'grelot' ? n * 2 : n))); }
function coeurs(r){ const l = lien(r); return l >= 220 ? 'Il t\'adore. Il ferait tout pour toi !' : l >= 160 ? 'Il t\'aime beaucoup.' : l >= 100 ? 'Il t\'apprécie.' : l >= 50 ? 'Il ne te connaît pas encore très bien.' : 'Il ne t\'aime pas beaucoup…'; }

/* --- les œufs --- */
const PREVO = {}; Object.entries(ESPECES).forEach(([id, e])=>{ if (e.evo) PREVO[e.evo[0]] = id; if (e.evoLien) PREVO[e.evoLien] = id; });
function formeDeBase(id){ while (PREVO[id]) id = PREVO[id]; return id; }
function estOeuf(r){ return !!(r && r.oeuf); }
function nouvelOeuf(esp){ return { oeuf:true, esp:formeDeBase(esp), niv:1, xp:0, att:[], pp:{}, pv:0, pvAff:0, statut:null, pas: 500 + Math.floor(Math.random() * 300) }; }
let urlOeuf = null;
function imageOeuf(){
  if (urlOeuf) return urlOeuf;
  const s = canevas(32, 32), g = s.getContext('2d');
  ellipse(g, 16, 18, 10, 13, '#f8f4e8'); ellipse(g, 13, 13, 3, 4, '#ffffff');
  [[11, 20, '#58b048'], [19, 14, '#f0c020'], [18, 24, '#3890f0'], [13, 9, '#f06830']].forEach(([x, y, c])=> ellipse(g, x, y, 2.5, 2, c));
  return (urlOeuf = avecContour(s).toDataURL());
}

/* --- le menu de l'équipe, plus riche : résumé, objet tenu --- */
async function menuEquipe(enCombat){
  if (!D.equipe.length){ await parle('Tu n\'as pas encore de robot.'); return -1; }
  for (;;){
    const i = await demander(D.equipe.map(r=> ({ html: ligneRobot(r), off: enCombat && (estOeuf(r) || r.pv <= 0 || (combat && r === combat.joueur)) })), { large:true, haut:true, titre: enCombat ? 'Qui envoyer ?' : 'Ton équipe' });
    if (i < 0) return -1;
    const r = D.equipe[i];
    if (enCombat) return i;
    if (estOeuf(r)){ await parle(r.pas > 300 ? 'Un œuf. Il va falloir marcher encore longtemps avant qu\'il éclose.' : r.pas > 100 ? 'On entend des petits bruits à l\'intérieur !' : 'Il bouge ! Il va bientôt éclore !'); continue; }
    const c = await demander(['Mettre en tête', 'Résumé', 'Attaques', r.objet ? 'Reprendre l\'objet' : 'Donner un objet'], { haut:true });
    if (c === 0){ D.equipe.splice(i, 1); D.equipe.unshift(r); sauver(); }
    else if (c === 1){
      const s = stats(r);
      await parle([nomR(r) + (r.brillant ? ' ★' : '') + ' — Nv' + r.niv + ', type ' + ESPECES[r.esp].type + '.',
        'PV ' + r.pv + '/' + s.pvMax + ' · Attaque ' + s.att + ' · Défense ' + s.def + ' · Vitesse ' + s.vit + '.',
        'Objet : ' + (r.objet ? OBJETS[r.objet].nom : 'aucun') + '.', coeurs(r)]);
    }
    else if (c === 2) await parle(r.att.map(a=> ATTAQUES[a].nom + ' (' + ATTAQUES[a].type + ', PP ' + r.pp[a] + '/' + ATTAQUES[a].pp + ') : ' + decrireAttaque(ATTAQUES[a])));
    else if (c === 3){
      if (r.objet){ donner(r.objet, 1); await parle('Tu reprends ' + OBJETS[r.objet].nom + '.'); r.objet = null; sauver(); continue; }
      const ids = Object.keys(OBJETS).filter(k=> OBJETS[k].tenu && D.sac[k] > 0);
      if (!ids.length){ await parle('Tu n\'as aucun objet à faire tenir.'); continue; }
      const k = await demander(ids.map(x=> ({ html: OBJETS[x].nom + ' <small style="display:inline">× ' + D.sac[x] + '</small><small>' + OBJETS[x].aide + '</small>' })), { large:true, haut:true, titre:'Donner quoi à ' + nomR(r) + ' ?' });
      if (k >= 0){ r.objet = ids[k]; D.sac[ids[k]]--; sauver(); sfx('choix'); await parle(nomR(r) + ' tient maintenant ' + OBJETS[ids[k]].nom + '.'); }
    }
  }
}
function ligneRobot(r){
  if (estOeuf(r)) return '<div class="ligneRobot"><img src="' + imageOeuf() + '"><div class="col"><div>Œuf</div><small>' + (r.pas > 300 ? 'Encore loin d\'éclore' : r.pas > 100 ? 'Ça bouge un peu…' : 'Va bientôt éclore !') + '</small></div></div>';
  // le péché du robot, et en combat : est-il fort ou faible contre le robot d'en face ?
  const t = ESPECES[r.esp].type, tE = typeof combat !== 'undefined' && combat && combat.ennemi ? ESPECES[combat.ennemi.esp].type : null;
  const face = !tE ? '' : efficacite(t, tE) > 1 ? ' <b style="color:#18a048;font-size:.75em">▲ FORT</b>' : efficacite(tE, t) > 1 ? ' <b style="color:#d03040;font-size:.75em">▼ FAIBLE</b>' : '';
  const peche = ' <span style="background:' + COULEUR_TYPE[t] + ';color:#fff;border-radius:4px;padding:0 4px;font-size:.62em;vertical-align:middle">' + t.toUpperCase() + '</span>';
  return '<div class="ligneRobot"><img src="' + urlRobot(r.esp, r.brillant) + '"><div class="col"><div>' + nomR(r) + peche + face + ' <small style="display:inline">Nv' + r.niv + (r.objet ? ' · ' + OBJETS[r.objet].nom : '') + '</small></div>' +
    barreHtml(r) + '<small>' + (r.pv > 0 ? r.pv + ' / ' + stats(r).pvMax + ' PV' + (r.statut ? ' · ' + NOMS_STATUTS[r.statut] : '') : 'Hors service') + '</small></div></div>';
}

/* --- à chaque pas : attachement, œufs qui éclosent, pension qui entraîne --- */
function aChaquePas(){
  D.pas = (D.pas || 0) + 1;
  if (D.pas % 64 === 0) D.equipe.forEach(r=> ajouterLien(r, 1));
  // pension : +1 point d'expérience par pas à chaque robot gardé ; parfois un œuf
  (D.pension || []).forEach(r=>{ r.xp += 1; while (r.niv < 100 && r.xp >= (r.niv + 1) ** 3){ const m0 = stats(r).pvMax; r.niv++; r.pv += stats(r).pvMax - m0;
    ESPECES[r.esp].appris.forEach(([n, a])=>{ if (n === r.niv && !r.att.includes(a)){ if (r.att.length >= 4) delete r.pp[r.att.shift()]; r.att.push(a); r.pp[a] = ATTAQUES[a].pp; } }); } });
  if ((D.pension || []).length === 2 && !D.oeufPret && D.pas % 128 === 0 && Math.random() < 0.5){
    const [a, b] = D.pension; if (ESPECES[a.esp].type === ESPECES[b.esp].type) D.oeufPret = formeDeBase(Math.random() < 0.5 ? a.esp : b.esp);
  }
  // œufs : il faut marcher pour les faire éclore
  const o = D.equipe.find(x=> estOeuf(x) && --x.pas <= 0);
  if (D.pas % 16 === 0) sauver();
  if (o){ scene(()=> eclosion(o)); return true; }
  return false;
}
async function eclosion(o){
  await scene(async ()=>{
    await parle('Oh ? L\'œuf bouge !');
    const f = document.getElementById('flash');
    for (let i = 0; i < 5; i++){ sfx('secousse'); f.style.opacity = '0.5'; await attendre(90); f.style.opacity = '0'; await attendre(160); }
    const r = nouveauRobot(o.esp, 5);
    if (Math.random() < 1 / 64) r.brillant = true;
    r.lien = 120;
    D.equipe[D.equipe.indexOf(o)] = r; noterVu(r.esp, true); sauver();
    sfx('capture');
    await parle(['Un ' + nomR(r) + (r.brillant ? ' brillant' : '') + ' est sorti de l\'œuf !', 'Il te regarde, tout content.']);
  });
}

/* --- la pension, sur la Route 3 --- */
ZONES.route3.plan[1] = 'TTTTTTTTTTTTT.....TTTTTTTT';
ZONES.route3.accessoires = ZONES.route3.accessoires.filter(a=> !(a[1] === 16 && a[2] === 3)).concat([['buisson', 21, 4]]);
ZONES.route3.batiments = [{ x:13, y:1, cases:5, porte:2, vers:'pension', ax:4, ay:7, toit:['#c07838','#905020','#e0a060'] }];
ZONES.route3.pnj.push({ id:'papyPension', x:18, y:4, coul:'gaston', dir:'bas', parler: parlerPapyPension });
ZONES.pension = copieInterieur(ZONES.maison, { x:4, y:8, vers:'route3', ax:15, ay:5, dir:'bas' }, {
  nom:'Pension',
  pnj:[{ id:'mamyPension', x:6, y:3, coul:'mamy', dir:'gauche', parler: parlerMamyPension }],
});
COUL.mamy = { peau:'#f0c8a8', peau2:'#d8a888', cheveux:'#e8e8e8', casquette:'#e8e8e8', visiere:'#c8c8c8', blanc:'#e8e8e8', haut:'#a06aa8', haut2:'#804a88', pantalon:'#584878', chaussure:'#383848' };
async function parlerMamyPension(){
  D.pension = D.pension || [];
  await parle('Mamie : Bonjour ! Ici, on garde tes robots. Ils s\'entraînent pendant que tu marches.');
  for (;;){
    const c = await question('Que veux-tu ?', ['Confier un robot', 'Reprendre un robot', 'Rien, merci']);
    if (c === 0){
      if (D.pension.length >= 2){ await parle('Mamie : Je garde déjà deux robots. C\'est le maximum !'); continue; }
      const ok = D.equipe.filter(r=> !estOeuf(r));
      if (ok.length <= 1){ await parle('Mamie : Garde au moins un robot avec toi, voyons.'); continue; }
      const i = await demander(D.equipe.map(r=> ({ html: ligneRobot(r), off: estOeuf(r) })), { large:true, haut:true, titre:'Confier qui ?' });
      if (i < 0) continue;
      const r = D.equipe.splice(i, 1)[0]; r.depose = r.niv; D.pension.push(r); sauver();
      await parle('Mamie : Je m\'occupe bien de ton ' + nomR(r) + ' !');
      if (D.pension.length === 2) await parle(ESPECES[D.pension[0].esp].type === ESPECES[D.pension[1].esp].type
        ? 'Mamie : Oh, ces deux-là ont l\'air de bien s\'entendre…' : 'Mamie : Hum, ces deux-là ne s\'intéressent pas l\'un à l\'autre.');
    } else if (c === 1){
      if (!D.pension.length){ await parle('Mamie : Je ne garde aucun robot pour toi.'); continue; }
      if (D.equipe.length >= 6){ await parle('Mamie : Ton équipe est complète !'); continue; }
      const i = await demander(D.pension.map(r=> ({ html: ligneRobot(r) + '<small>Pris ' + (r.niv - r.depose) + ' niveau' + (r.niv - r.depose > 1 ? 'x' : '') + ' · ' + prixPension(r) + ' crédits</small>' })), { large:true, haut:true, titre:'Reprendre qui ?' });
      if (i < 0) continue;
      const r = D.pension[i], p = prixPension(r);
      if ((D.argent || 0) < p){ await parle('Mamie : Ça fait ' + p + ' crédits, et tu ne les as pas.'); continue; }
      D.argent -= p; D.pension.splice(i, 1); delete r.depose; r.pv = stats(r).pvMax; r.pvAff = r.pv; D.equipe.push(r); sauver(); sfx('achat');
      await parle('Mamie : Voilà ' + nomR(r) + ', en pleine forme. Ça fait ' + p + ' crédits.');
    } else { await parle('Mamie : À bientôt !'); return; }
  }
}
function prixPension(r){ return 100 + 100 * Math.max(0, r.niv - (r.depose || r.niv)); }
async function parlerPapyPension(){
  if (D.oeufPret){
    await parle('Papi : Ah, te voilà ! Pendant que tu te promenais, on a trouvé un œuf chez tes robots.');
    if (D.equipe.length >= 6){ await parle('Papi : Mais ton équipe est complète. Fais de la place et reviens !'); return; }
    if (await question('Tu prends l\'œuf ?') !== 0){ await parle('Papi : Bon, je le garde au chaud.'); return; }
    D.equipe.push(nouvelOeuf(D.oeufPret)); D.oeufPret = null; sauver(); sfx('ramasse');
    await parle(['Tu reçois un Œuf !', 'Papi : Garde-le dans ton équipe et marche beaucoup : il finira par éclore.']); return;
  }
  const n = (D.pension || []).length;
  await parle(n === 2 ? 'Papi : Tes deux robots sont dans le jardin. ' + (ESPECES[D.pension[0].esp].type === ESPECES[D.pension[1].esp].type ? 'Ils jouent ensemble, c\'est mignon.' : 'Ils s\'ignorent un peu.')
    : n === 1 ? 'Papi : Ton robot s\'entraîne tout seul dans le jardin.' : ['Papi : Ma femme garde des robots à la pension.', 'Deux robots du même type qui s\'entendent bien… parfois, ils laissent un œuf !']);
}
/* Madame Lien, à Port-Galet : elle te dit si ton robot t'aime, et donne un Grelot */
ZONES.port.pnj.push({ id:'mmeLien', x:20, y:15, coul:'mamy', dir:'gauche', parler: async ()=>{
  const r = D.equipe.find(x=> !estOeuf(x));
  if (!r){ await parle('Mme Lien : Reviens avec un robot, mon petit.'); return; }
  await parle(['Mme Lien : Montre-moi ton ' + nomR(r) + '…', coeurs(r)]);
  if (!D.drapeaux.grelot){ D.drapeaux.grelot = true; donner('grelot', 1); sauver(); sfx('ramasse'); await parle(['Tiens, prends ce Grelot Coque.', 'Fais-le tenir à un robot : il s\'attachera à toi plus vite.']); }
  if (r.esp === 'nuit_de_folie') await parle('Un Nuit de folie qui t\'adore… on dit qu\'il renaît alors en phénix.');
} });
/* Cassis : une Multi Exp quand tu as attrapé 8 espèces */
const parlerCassisAvant = parlerCassis;
ZONES.labo.pnj.find(p=> p.id === 'cassis').parler = async ()=>{
  const pris = ORDRE_DEX.filter(e=> (D.capt || {})[e]).length;
  if (pris >= 8 && !D.drapeaux.multiExp){ D.drapeaux.multiExp = true; donner('multiExp', 1); sauver(); sfx('ramasse');
    await parle(['Cassis : ' + pris + ' espèces attrapées ! Impressionnant.', 'Tiens, la Multi Exp : le robot qui la tient progresse même sans combattre.']); return; }
  await parlerCassisAvant();
};

/* --- le robot de tête te suit --- */
const suiveur = { cx:0, cy:0, vx:0, vy:0, t:1, dir:'bas', duree:DUREE_MARCHE, visible:false };
function placerSuiveur(){ suiveur.cx = suiveur.vx = joueur.cx; suiveur.cy = suiveur.vy = joueur.cy; suiveur.t = 1; suiveur.visible = false; suiveur.dir = joueur.dir; }
function suivreJoueur(deX, deY, duree){
  if (zone.jumeau){ suiveur.visible = false; return; }   // dans les salles à miroir, ton robot attend dehors : rien ne gêne tes pas
  // le suiveur prend la case que le joueur vient de quitter
  suiveur.cx = suiveur.vx; suiveur.cy = suiveur.vy;
  if (!suiveur.visible){ suiveur.cx = suiveur.vx = deX; suiveur.cy = suiveur.vy = deY; suiveur.visible = true; suiveur.t = 1; return; }
  const dx = deX - suiveur.cx, dy = deY - suiveur.cy;
  if (Math.abs(dx) + Math.abs(dy) !== 1){ suiveur.cx = suiveur.vx = deX; suiveur.cy = suiveur.vy = deY; suiveur.t = 1; return; }
  suiveur.dir = dx > 0 ? 'droite' : dx < 0 ? 'gauche' : dy > 0 ? 'bas' : 'haut';
  suiveur.vx = deX; suiveur.vy = deY; suiveur.t = 0; suiveur.duree = duree;
}
function robotDeTete(){ return D.equipe.find(r=> !estOeuf(r) && r.pv > 0); }
async function parlerSuiveur(){
  const r = robotDeTete(); if (!r) return;
  const l = lien(r), nuit = estNuit();
  const phrases = l >= 220 ? [nomR(r) + ' se blottit contre toi. Il a l\'air si heureux !', nomR(r) + ' danse de joie autour de toi !']
    : l >= 150 ? [nomR(r) + ' te regarde avec confiance.', nomR(r) + ' fredonne un petit air.']
    : l >= 90 ? [nomR(r) + ' regarde autour de lui avec curiosité.', nomR(r) + ' fait des petits bips.']
    : [nomR(r) + ' détourne le regard…', nomR(r) + ' semble un peu distant.'];
  if (r.pv < stats(r).pvMax / 3) phrases.push(nomR(r) + ' a l\'air fatigué…');
  if (nuit) phrases.push(nomR(r) + ' observe les étoiles.');
  await parle(phrases[Math.floor(Math.random() * phrases.length)]);
}

function suiveurEn(x, y){ return suiveur.visible && suiveur.t >= 1 && suiveur.cx === x && suiveur.cy === y && !!robotDeTete() && !(x === joueur.cx && y === joueur.cy); }
function majSuiveur(dt){ if (suiveur.t < 1){ suiveur.t += dt / suiveur.duree; if (suiveur.t >= 1){ suiveur.t = 1; suiveur.cx = suiveur.vx; suiveur.cy = suiveur.vy; } } }
function dessinerSuiveur(objets, camX, camY, temps){
  const r = robotDeTete(); if (!r || !suiveur.visible) return;
  const pos = positionPixel(suiveur);
  if (Math.abs(pos.x - joueur.cx * T) + Math.abs(pos.y - joueur.cy * T) < 2 && joueur.t >= 1) return;
  const marche = imageMarche(r.esp, suiveur.dir, r.brillant);
  const img = marche || imageRobot(r.esp, suiveur.dir === 'haut', r.brillant);
  const h = T * (marche ? 1.4 : img.hd ? 1.15 : 1), w = img.width * h / img.height;
  const sx = Math.round(pos.x) - camX, sy = Math.round(pos.y) - camY, bond = suiveur.t < 1 ? Math.abs(Math.sin(suiveur.t * Math.PI)) * 2 : Math.abs(Math.sin(temps / 300)) * 0.8;
  objets.push({ y:pos.y + T - 0.5, f:()=>{
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(sx + T / 2, sy + T - 2, 5, 2, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.imageSmoothingEnabled = !!img.hd;
    if (suiveur.dir === 'droite' && !marche){ ctx.translate(sx + T, 0); ctx.scale(-1, 1); ctx.drawImage(img, (T - w) / 2, sy + T - h - bond, w, h); }
    else ctx.drawImage(img, sx + (T - w) / 2, sy + T - h - bond, w, h);
    ctx.restore();
    const ty = Math.round(pos.y / T), tx = Math.round(pos.x / T);
    if (tuile(tx, ty) === '"') ctx.drawImage(TUILES.hauteDessus, tx * T - camX, ty * T - camY);
  }});
}
/* objets tenus : utilitaires du combat */
function tenuSeul(ob){ return !!(ob && ob.tenu && !ob.soin && !ob.statut); }
async function donnerATenir(quoi, sansAide){
  if (!sansAide) await parle(OBJETS[quoi].aide);
  const i = await demander(D.equipe.map(r=> ({ html: ligneRobot(r), off: estOeuf(r) })), { large:true, haut:true, titre:'Le donner à qui ?' });
  if (i < 0) return;
  const r = D.equipe[i];
  if (r.objet) donner(r.objet, 1);
  r.objet = quoi; D.sac[quoi]--; sauver(); sfx('choix');
  await parle(nomR(r) + ' tient maintenant ' + OBJETS[quoi].nom + '.');
}
async function baieAuto(r, estJ){
  if (r.objet !== 'baie' || r.pv <= 0 || r.pv > stats(r).pvMax / 2) return;
  r.objet = null; sfx('soin'); r.pv = Math.min(stats(r).pvMax, r.pv + 15); await attendreBarres();
  await parle(leNom(r, estJ) + ' mange sa Baie et récupère des PV !');
}
async function baieStatutAuto(r, estJ){
  if (r.objet !== 'baieStatut' || !r.statut) return;
  r.objet = null; r.statut = null; combat.infosSales = true; sfx('soin');
  await parle(leNom(r, estJ) + ' mange sa Baie Remède et va mieux !');
}
async function tenusFinDeTour(r, estJ){
  if (r.pv <= 0 || combat.ennemi !== r && combat.joueur !== r) return;
  if (r.objet === 'restes' && r.pv < stats(r).pvMax){
    r.pv = Math.min(stats(r).pvMax, r.pv + Math.max(1, Math.floor(stats(r).pvMax / 16))); await attendreBarres();
    await parle(leNom(r, estJ) + ' grignote ses Restes et récupère un peu de PV.');
  }
  await baieAuto(r, estJ);
}
