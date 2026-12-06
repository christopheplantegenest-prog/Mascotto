
/* ---------- Les combats ---------- */
let mode = 'monde', combat = null;
const infoE = document.getElementById('infoE'), infoJ = document.getElementById('infoJ');
function majInfos(){
  if (!combat) return;
  const e = combat.ennemi, j = combat.joueur;
  const barre = (r)=>{ const m = stats(r).pvMax, k = Math.max(0, r.pvAff / m), kf = Math.max(k, (r.pvFant ?? r.pvAff) / m), cl = k > 0.5 ? '' : (k > 0.2 ? 'moyen' : 'bas');
    return '<div class="barre"><span class="pvl">PV</span><b style="width:' + (kf * 100).toFixed(1) + '%"></b><i class="' + cl + '" style="width:' + (k * 100).toFixed(1) + '%"></i></div>'; };
  infoE.style.display = combat.montrerE ? 'block' : 'none';
  infoJ.style.display = combat.montrerJ ? 'block' : 'none';
  const badge = (r)=> r.statut ? ' <span style="background:' + ({para:'#e0b000',poison:'#9040c0',sommeil:'#708090',brulure:'#e05020'})[r.statut] + ';color:#fff;border-radius:4px;padding:0 4px;font-size:.75em">' + COURTS_STATUTS[r.statut] + '</span>' : '';
  const peche = (r)=>{ const t = ESPECES[r.esp].type; return ' <span style="background:' + COULEUR_TYPE[t] + ';color:#fff;border-radius:4px;padding:0 4px;font-size:.68em;vertical-align:middle">' + t.toUpperCase() + '</span>'; };
  infoE.innerHTML = '<div class="nom"><span>' + (e.brillant ? '<span style="color:#e8a000">★</span>' : '') + nomR(e) + peche(e) + badge(e) + '</span><span>Nv' + e.niv + '</span></div>' + barre(e);
  const xp0 = j.niv ** 3, xp1 = (j.niv + 1) ** 3, kx = Math.max(0, Math.min(1, (j.xp - xp0) / (xp1 - xp0)));
  infoJ.innerHTML = '<div class="nom"><span>' + (j.brillant ? '<span style="color:#e8a000">★</span>' : '') + nomR(j) + peche(j) + badge(j) + '</span><span>Nv' + j.niv + '</span></div>' + barre(j) +
    '<div class="pvtxt">' + Math.ceil(j.pvAff) + ' / ' + stats(j).pvMax + '</div><div class="xp"><i style="width:' + (kx * 100).toFixed(1) + '%"></i></div>';
}
/* les barres de PV descendent doucement ; on attend qu'elles soient arrivées */
function majBarres(dt){
  if (!combat) return;
  let bouge = false, bougeFant = false;
  [combat.ennemi, combat.joueur].forEach(r=>{
    // la trace rouge des dégâts : elle attend un instant, puis rejoint la barre
    if (r.pvFant === undefined || r.pvFant < r.pvAff) r.pvFant = r.pvAff;
    else if (r.pvFant > r.pvAff){ r.attFant = (r.attFant || 0) + dt; if (r.attFant > 350){ r.pvFant = Math.max(r.pvAff, r.pvFant - stats(r).pvMax * dt / 1400); bougeFant = true; } }
    else r.attFant = 0;
    if (r.pvAff === r.pv) return;
    const pas = stats(r).pvMax * dt / 900;
    r.pvAff = r.pvAff > r.pv ? Math.max(r.pv, r.pvAff - pas) : Math.min(r.pv, r.pvAff + pas);
    bouge = true;
  });
  if (bouge || bougeFant || combat.infosSales){ combat.infosSales = false; majInfos(); }
}
async function attendreBarres(){ while (combat && (combat.ennemi.pvAff !== combat.ennemi.pv || combat.joueur.pvAff !== combat.joueur.pv)) await prochaineImage(); }
/* une petite animation jouée dans le dessin du combat */
function anim(type, duree, extra){ return new Promise(r=>{ combat.fx = Object.assign({ type, debut:performance.now(), duree, fin:r }, extra || {}); }); }

function lancerRencontre(){
  const liste = (estNuit() && zone.rencontres.nuit) || zone.rencontres.liste, total = liste.reduce((s, l)=> s + l[3], 0);
  let k = Math.random() * total, choix = liste[0];
  for (const l of liste){ if ((k -= l[3]) < 0){ choix = l; break; } }
  const niv = choix[1] + Math.floor(Math.random() * (choix[2] - choix[1] + 1));
  const r = nouveauRobot(choix[0], niv); if (Math.random() < 1 / 64) r.brillant = true;
  if (SAUVAGES_TIENNENT[r.esp] && Math.random() < 0.1) r.objet = SAUVAGES_TIENNENT[r.esp];
  scene(()=> combattre([r], null));
}
async function flashEntree(dresseur){
  sfx('rencontre'); musique(dresseur ? 'dresseur' : 'combat');
  const f = document.getElementById('flash');
  for (let n = 0; n < 4; n++){ f.style.opacity = n % 2 ? '0' : '0.85'; await attendre(70); }
  f.style.opacity = '0';
  await new Promise(r=>{ transition = { debut:performance.now(), duree:620, fin:r }; });
}
function premierVivant(){ return D.equipe.find(r=> r.pv > 0); }

/* le combat complet ; rend true si on gagne, false si on fuit ou si on perd */
async function combattre(ennemis, dresseur, opts){
  occupe++;
  try {
    await flashEntree(dresseur);
    mode = 'combat'; transition = null;
    combat = { ennemis, idx:0, ennemi:ennemis[0], joueur:premierVivant(), dresseur, fx:null, montrerE:false, montrerJ:false,
               ennemiVu:true, joueurVu:true, entree:performance.now(), participants:new Set(), mods:new Map(), dr: dresseur ? 'la' : null };
    ennemis.forEach(completerRobot); noterVu(ennemis[0].esp); combat.confus = new Map();
    combat.participants.add(combat.joueur);
    nomZoneEl.style.display = 'none';
    await attendre(450);
    if (dresseur){   // comme dans Pokémon : le dresseur se montre, puis s'écarte et lance son robot
      await parle(dresseur.nom + ' veut se battre !');
      await anim('drPart', 420); combat.dr = null;
      await anim('entreeE', 380);
    }
    combat.montrerE = true; combat.infosSales = true;
    if (combat.ennemi.brillant){ sfx('brillant'); await anim('brille', 700); }
    await parle(opts && opts.intro ? opts.intro : dresseur ? dresseur.nom + ' envoie ' + nomR(combat.ennemi) + ' !' : 'Un ' + nomR(combat.ennemi) + ' sauvage surgit !');
    combat.montrerJ = true; combat.infosSales = true;
    await parle('Vas-y, ' + nomR(combat.joueur) + ' !');
    for (;;){
      const action = await choisirAction();
      const fin = await jouerTour(action);
      if (fin){ return fin === 'gagne'; }
    }
  } finally {
    infoE.style.display = infoJ.style.display = 'none';
    mode = 'monde'; combat = null; occupe--; devoiler('iris');
    if (SON.piste === 'victoire') setTimeout(()=>{ if (SON.piste === 'victoire' && mode === 'monde') musique(zone.musique); }, 3200);
    else musique(zone.musique);
    sauver();
  }
}
async function choisirAction(){
  for (;;){
    const c = await demander(['ATTAQUE', 'SAC', 'ÉQUIPE', 'FUITE'], { cols:2, sansRetour:true });
    if (c === 0){
      const j = completerRobot(combat.joueur);
      if (j.att.every(id=> j.pp[id] <= 0)){ await parle(nomR(j) + ' n\'a plus d\'énergie pour ses attaques ! Il se lance de toutes ses forces.'); return { type:'attaque', id:'lutte' }; }
      const tE = ESPECES[combat.ennemi.esp].type;
      const a = await demander(j.att.map(id=>{ const A = ATTAQUES[id], k = A.puis ? efficacite(A.type, tE) : 1;
        const eff = k > 1 ? ' <b style="color:#18a048;font-size:.8em">▲ FORT</b>' : k < 1 ? ' <b style="color:#d03040;font-size:.8em">▼ FAIBLE</b>' : '';
        return { off: j.pp[id] <= 0, html: carteAttaque(id, ' · PP ' + j.pp[id] + '/' + A.pp, eff) }; }), { large:true });
      if (a >= 0) return { type:'attaque', id:j.att[a] };
    } else if (c === 1){
      const quoi = await menuSac(true);
      if (!quoi) continue;
      const ob = OBJETS[quoi];
      if (ob.capture && combat.dresseur){ await parle('On ne capture pas le robot d\'un autre dresseur !'); continue; }
      if (ob.capture) return { type:'objet', quoi };
      // soin : sur qui ?
      const utile = (r)=> !estOeuf(r) && (ob.rappel ? r.pv <= 0 : ob.statut ? (r.pv > 0 && !!r.statut) : ob.pp ? r.pv > 0 : (r.pv > 0 && r.pv < stats(r).pvMax));
      const cibles = D.equipe.map(r=> ({ html: ligneRobot(r), off: !utile(r) }));
      if (cibles.every(c=> c.off)){ await parle('Personne n\'en a besoin.'); continue; }
      const k = await demander(cibles, { large:true, haut:true, titre:'Sur qui ?' });
      if (k < 0) continue;
      return { type:'objet', quoi, robot: D.equipe[k] };
    } else if (c === 2){
      const i = await menuEquipe(true);
      if (i < 0) continue;
      const r = D.equipe[i];
      if (r === combat.joueur){ await parle(nomR(r) + ' est déjà au combat !'); continue; }
      if (r.pv <= 0){ await parle(nomR(r) + ' est hors service.'); continue; }
      return { type:'changer', robot:r };
    } else {
      if (combat.dresseur){ await parle('Impossible de fuir un duel !'); continue; }
      return { type:'fuite' };
    }
  }
}
/* ---------- Modificateurs du combat (Blindage, Rugissement…) : -6 à +6, remis à zéro quand le robot sort ---------- */
function mods(r){ if (!combat.mods.has(r)) combat.mods.set(r, { att:0, def:0, vit:0 }); return combat.mods.get(r); }
const facteur = (n)=> n >= 0 ? (2 + n) / 2 : 2 / (2 - n);
function statCombat(r, k){ let v = stats(r)[k] * facteur(mods(r)[k]); if (k === 'vit' && r.statut === 'para') v /= 2; return v; }
function degats(att, def, id){
  const a = ATTAQUES[id];
  let d = Math.floor(((2 * att.niv / 5 + 2) * a.puis * statCombat(att, 'att') / statCombat(def, 'def')) / 50) + 2;
  if (att.statut === 'brulure') d = Math.floor(d / 2);
  const eff = efficacite(a.type, ESPECES[def.esp].type), meme = a.type === ESPECES[att.esp].type ? 1.25 : 1;
  const crit = Math.random() < ((att.lien || 0) >= 200 && D.equipe.includes(att) ? 1 / 8 : 1 / 16);
  const boost = att.objet && OBJETS[att.objet] && OBJETS[att.objet].boost === a.type ? 1.2 : 1;
  const facile = D.equipe.includes(att) ? 1 : 0.85;   // les adversaires frappent un peu moins fort
  d = Math.max(1, Math.floor(d * eff * meme * boost * facile * bonusPeche(att, def, a) * (crit ? 1.5 : 1) * (0.85 + Math.random() * 0.15)));
  return { d, eff, crit };
}
const leNom = (r, estJ)=> estJ || combat.dresseur ? nomR(r) : 'Le ' + nomR(r) + ' sauvage';
const NOMS_STATS = { att:'L\'attaque', def:'La défense', vit:'La vitesse' };
async function changerStat(r, estJ, k, n){
  const m = mods(r), avant = m[k]; m[k] = Math.max(-6, Math.min(6, m[k] + n));
  if (m[k] === avant){ await parle('Rien ne se passe… ' + NOMS_STATS[k].toLowerCase() + ' ne peut plus changer.'); return; }
  await parle(NOMS_STATS[k] + ' de ' + (estJ || combat.dresseur ? nomR(r) : nomR(r) + ' sauvage') + (n > 0 ? ' augmente !' : ' baisse !'));
}
async function poserStatut(cible, estJcible, st){
  if (st === 'confusion'){
    if (cible.pv <= 0 || combat.confus.get(cible)) return false;
    combat.confus.set(cible, 2 + Math.floor(Math.random() * 4)); sfx('statut'); await anim(estJcible ? 'statutJ' : 'statutE', 450);
    await parle(leNom(cible, estJcible) + ' est confus !'); return true;
  }
  if (cible.pv <= 0 || cible.statut) return false;
  sfx('statut'); await anim(estJcible ? 'statutJ' : 'statutE', 450);
  cible.statut = st; if (st === 'sommeil') cible.dodo = 1 + Math.floor(Math.random() * 3);
  combat.infosSales = true;
  await parle(leNom(cible, estJcible) + ' est ' + NOMS_STATUTS[st] + ' !');
  await baieStatutAuto(cible, estJcible);
  return true;
}
async function attaquer(qui, cible, id, estJoueur){
  const a = ATTAQUES[id];
  completerRobot(qui);
  // avant d'agir : sommeil, paralysie
  if (qui.statut === 'sommeil'){
    if (--qui.dodo > 0){ await parle(leNom(qui, estJoueur) + ' dort profondément…'); return; }
    qui.statut = null; combat.infosSales = true; await parle(leNom(qui, estJoueur) + ' se réveille !');
  }
  if (qui.statut === 'para' && Math.random() < 0.25){ await parle(leNom(qui, estJoueur) + ' est paralysé ! Il ne peut pas bouger.'); return; }
  const tours = combat.confus.get(qui);
  if (tours){
    if (tours <= 1){ combat.confus.delete(qui); await parle(leNom(qui, estJoueur) + ' n\'est plus confus !'); }
    else {
      combat.confus.set(qui, tours - 1);
      await parle(leNom(qui, estJoueur) + ' est confus…');
      if (Math.random() < 1 / 3){
        const d = Math.max(1, Math.floor(((2 * qui.niv / 5 + 2) * 40 * statCombat(qui, 'att') / statCombat(qui, 'def')) / 50) + 2);
        sfx('coup'); await anim(estJoueur ? 'toucheJ' : 'toucheE', 300, { typeAtt:'Neutre' });
        qui.pv = Math.max(0, qui.pv - d); await attendreBarres();
        await parle('Il se blesse dans sa confusion !'); return;
      }
    }
  }
  if (estJoueur && id !== 'lutte') qui.pp[id] = Math.max(0, (qui.pp[id] || 0) - 1);
  await parle(leNom(qui, estJoueur) + ' utilise ' + a.nom + ' !');
  await anim(estJoueur ? 'elanJ' : 'elanE', 220);
  if (Math.random() * 100 >= a.prec){ await parle('Mais ça rate !'); return; }
  // attaques de soutien
  if (!a.puis){
    if (a.vole){ sfx('baisse'); await anim(estJoueur ? 'baisseE' : 'baisseJ', 600); await changerStat(cible, !estJoueur, a.vole, -1); await changerStat(qui, estJoueur, a.vole, 1); return; }
    if (a.soi){ sfx('soutien'); await anim(estJoueur ? 'hausseJ' : 'hausseE', 600); await changerStat(qui, estJoueur, a.soi[0], a.soi[1]); return; }
    if (a.baisse){ sfx('baisse'); await anim(estJoueur ? 'baisseE' : 'baisseJ', 600); await changerStat(cible, !estJoueur, a.baisse[0], -a.baisse[1]); return; }
    if (a.soin){ const m = stats(qui).pvMax; if (qui.pv >= m){ await parle('Mais ses PV sont déjà au maximum.'); return; } sfx('soin'); await anim(estJoueur ? 'hausseJ' : 'hausseE', 600); const av = qui.pv; qui.pv = Math.min(m, qui.pv + Math.ceil(m * a.soin)); chiffre(qui.pv - av, !estJoueur, 'soin'); await attendreBarres(); await parle(leNom(qui, estJoueur) + ' se régénère !'); return; }
    if (a.statut){ if (!(await poserStatut(cible, !estJoueur, a.statut[0]))) await parle('Mais ça n\'a aucun effet.'); return; }
    return;
  }
  const { d, eff, crit } = degats(qui, cible, id);
  sfx(eff > 1 || crit ? 'coupFort' : eff < 1 ? 'coupFaible' : 'coup');
  await anim(estJoueur ? 'toucheE' : 'toucheJ', 520, { typeAtt:a.type, fort: eff > 1 || crit });
  const tient = cible.pv > 1 && cible.pv - d <= 0 && D.equipe.includes(cible) && lien(cible) >= 200 && Math.random() < 0.15;
  const avant = cible.pv;
  cible.pv = tient ? 1 : Math.max(0, cible.pv - d);
  chiffre(avant - cible.pv, estJoueur, eff > 1 ? 'fort' : eff < 1 ? 'faible' : crit ? 'fort' : '');
  await attendreBarres();
  if (tient) await parle(nomR(cible) + ' tient bon pour ne pas te décevoir !');
  if (crit) await parle('Coup critique !');
  if (eff > 1) await parle('C\'est super efficace !');
  else if (eff < 1) await parle('Ce n\'est pas très efficace…');
  // effets secondaires
  if (cible.pv > 0 && a.statut && Math.random() < a.statut[1]) await poserStatut(cible, !estJoueur, a.statut[0]);
  if (cible.pv > 0 && a.baisse && Math.random() < a.baisse[1]) await changerStat(cible, !estJoueur, a.baisse[0], -1);
  await apresPeche(qui, cible, a, d, estJoueur);
  await baieAuto(cible, !estJoueur);
}
/* l'adversaire choisit : pas d'attaque de statut sur un robot déjà touché, pas de soin à pleine vie */
function choixEnnemi(e, j){
  const possibles = e.att.filter(id=>{ const a = ATTAQUES[id];
    if (!a.puis && a.statut && (a.statut[0] === 'confusion' ? combat.confus.get(j) : j.statut)) return false;
    if (!a.puis && a.soin && e.pv > stats(e).pvMax * 0.6) return false;
    if (!a.puis && a.soi && mods(e)[a.soi[0]] >= 2) return false;
    return true; });
  const l = possibles.length ? possibles : e.att;
  // les dresseurs préfèrent ce qui fait mal
  if (combat.dresseur && Math.random() < 0.5){ let best = l[0], m = -1; l.forEach(id=>{ const a = ATTAQUES[id]; const v = a.puis * efficacite(a.type, ESPECES[j.esp].type); if (v > m){ m = v; best = id; } }); return best; }
  return l[Math.floor(Math.random() * l.length)];
}
/* fin du tour : le poison ronge */
async function finDeTour(){
  for (const [r, estJ] of [[combat.joueur, true], [combat.ennemi, false]]){
    if (r.pv > 0 && (r.statut === 'poison' || r.statut === 'brulure')){
      r.pv = Math.max(0, r.pv - Math.max(1, Math.floor(stats(r).pvMax / (r.statut === 'poison' ? 8 : 16))));
      await attendreBarres(); await parle(leNom(r, estJ) + (r.statut === 'poison' ? ' souffre du poison !' : ' souffre de sa brûlure !'));
      const fin = await verifierKO(); if (fin !== undefined) return fin;
    }
    await tenusFinDeTour(r, estJ);
  }
}
async function jouerTour(action){
  const j = combat.joueur, e = combat.ennemi;
  const attE = choixEnnemi(e, j);
  if (action.type === 'fuite'){ await parle('Tu prends la fuite !'); return 'fuite'; }
  if (action.type === 'changer'){
    await parle('Reviens, ' + nomR(j) + ' !');
    combat.mods.delete(j); combat.confus.delete(j);
    combat.joueur = action.robot; combat.participants.add(action.robot); combat.infosSales = true;
    await anim('entreeJ', 300);
    await parle('Vas-y, ' + nomR(action.robot) + ' !');
    await attaquer(e, combat.joueur, attE, false);
    const fin = await verifierKO(); if (fin !== undefined) return fin;
    return await finDeTour();
  }
  if (action.type === 'objet'){
    if (OBJETS[action.quoi].capture){
      D.sac[action.quoi]--;
      const pris = await lancerCapsule(OBJETS[action.quoi].capture);
      if (pris) return 'gagne';
    } else {
      await parle('Tu utilises ' + OBJETS[action.quoi].nom + '.');
      await utiliserSoin(action.robot, action.quoi);
    }
    await attaquer(e, j, attE, false);
    const fin = await verifierKO(); if (fin !== undefined) return fin;
    return await finDeTour();
  }
  // deux attaques : le plus rapide frappe en premier
  const sj = statCombat(j, 'vit'), se = statCombat(e, 'vit');
  let joueurDabord = sj > se || (sj === se && Math.random() < 0.5);
  if (j.objet === 'griffeRapide' && Math.random() < 0.2) joueurDabord = true;
  else if (e.objet === 'griffeRapide' && Math.random() < 0.2) joueurDabord = false;
  const ordre = joueurDabord ? [[j, e, action.id, true], [e, j, attE, false]] : [[e, j, attE, false], [j, e, action.id, true]];
  for (const [qui, cible, id, estJ] of ordre){
    await attaquer(qui, cible, id, estJ);
    const fin = await verifierKO();
    if (fin !== undefined) return fin;
    if (qui.pv <= 0 || cible.pv <= 0) return;   // un robot vient d'être remplacé : le tour s'arrête là
  }
  return await finDeTour();
}
/* après chaque coup : robot hors service ? remplaçant ? fin du combat ? */
async function verifierKO(){
  const e = combat.ennemi, j = combat.joueur;
  if (e.pv <= 0){
    sfx('ko'); await anim('koE', 400); combat.ennemiVu = false; combat.montrerE = false; combat.infosSales = true;
    await parle((combat.dresseur ? '' : 'Le ') + nomR(e) + (combat.dresseur ? '' : ' sauvage') + ' est hors service !');
    if (!(combat.dresseur && combat.idx < combat.ennemis.length - 1)) musique('victoire');
    await gagnerXP(e);
    if (combat.dresseur && combat.idx < combat.ennemis.length - 1){
      combat.idx++; combat.ennemi = combat.ennemis[combat.idx]; combat.ennemiVu = true; noterVu(combat.ennemi.esp);
      await anim('entreeE', 350); combat.montrerE = true; combat.infosSales = true;
      await parle(combat.dresseur.nom + ' envoie ' + nomR(combat.ennemi) + ' !');
      return null;
    }
    if (combat.dresseur){ combat.dr = 'retour'; await anim('drRevient', 450); await parle('Tu as battu ' + combat.dresseur.nom + ' !'); }
    return 'gagne';
  }
  if (j.pv <= 0){
    sfx('ko'); await anim('koJ', 400); combat.joueurVu = false; combat.confus.delete(j); combat.montrerJ = false; combat.infosSales = true;
    ajouterLien(j, -1);
    await parle(nomR(j) + ' est hors service !');
    const suivant = premierVivant();
    if (!suivant){
      await parle(['Tu n\'as plus aucun robot en état de se battre…', 'Tu rentres en courant à la maison.']);
      await defaite();
      return 'perdu';
    }
    let r = null;
    while (!r){ const i = await menuEquipe(true); const c = D.equipe[i]; if (c && c.pv > 0) r = c; }
    combat.joueur = r; combat.participants.add(r); combat.joueurVu = true;
    await anim('entreeJ', 300); combat.montrerJ = true; combat.infosSales = true;
    await parle('Vas-y, ' + nomR(r) + ' !');
    return null;
  }
}
async function gagnerXP(vaincu){
  const gain = Math.floor(ESPECES[vaincu.esp].xp * vaincu.niv / 5 * (combat.dresseur ? 1.5 : 1) * 1.25);
  const vivants = Array.from(combat.participants).filter(r=> r.pv > 0 && D.equipe.includes(r));
  if (!vivants.length) return;
  const part = Math.max(1, Math.floor(gain / vivants.length));
  const parts = vivants.map(r=> [r, part]);
  D.equipe.forEach(r=>{ if (r.objet === 'multiExp' && r.pv > 0 && !estOeuf(r) && !vivants.includes(r)) parts.push([r, Math.max(1, Math.floor(gain / 2))]); });
  for (const [r, part] of parts){
    r.xp += part;
    if (r === combat.joueur) combat.infosSales = true;
    await parle(nomR(r) + ' gagne ' + part + ' points d\'expérience !');
    while (r.niv < 100 && r.xp >= (r.niv + 1) ** 3){
      const avant = stats(r).pvMax; r.niv++;
      const apres = stats(r).pvMax; r.pv += apres - avant; r.pvAff = r.pv; combat.infosSales = true;
      sfx('niveau'); ajouterLien(r, 3); await parle(nomR(r) + ' passe au niveau ' + r.niv + ' !');
      for (const [n, a] of ESPECES[r.esp].appris){
        if (n !== r.niv || r.att.includes(a)) continue;
        await apprendre(r, a);
      }
      const evo = ESPECES[r.esp].evo;
      if (evo && r.niv >= evo[1]) await evoluer(r, evo[0]);
      else if (ESPECES[r.esp].evoLien && lien(r) >= 220) await evoluer(r, ESPECES[r.esp].evoLien);
    }
  }
}
async function lancerCapsule(force){
  const e = combat.ennemi, m = stats(e).pvMax;
  await parle('Tu lances une Capsule !');
  sfx('lancer'); await anim('lancer', 450);
  combat.ennemiVu = false;
  await anim('aspire', 250);
  const chance = Math.min(0.95, ESPECES[e.esp].taux * 1.25 * (force || 1) * (e.statut ? 1.5 : 1) * (1 - 0.7 * e.pv / m) + 0.05);
  const pris = Math.random() < chance;
  const secousses = pris ? 3 : Math.floor(Math.random() * 3);
  for (let i = 0; i < secousses; i++){ sfx('secousse'); await anim('secousse', 420); await attendre(160); }
  if (pris){
    sfx('capture'); await anim('pris', 300);
    await parle('Et hop ! ' + nomR(e) + ' est capturé !');
    e.pvAff = e.pv; combat.fx = null; noterVu(e.esp, true);
    if (D.equipe.length < 6){ D.equipe.push(e); await parle(nomR(e) + ' rejoint ton équipe.'); }
    else { (D.reserve = D.reserve || []).push(e); await parle([nomR(e) + ' est envoyé dans la réserve.', 'Tu pourras le reprendre au centre de soin.']); }
    return true;
  }
  combat.ennemiVu = true; combat.fx = null;
  await parle(secousses >= 2 ? 'Raté, c\'était presque !' : 'Oh non ! Le robot s\'est échappé !');
  return false;
}
async function defaite(){
  fondu.style.opacity = '1'; await attendre(300);
  infoE.style.display = infoJ.style.display = 'none';
  mode = 'monde'; combat = null;
  entrerZone(D.soin.zone, D.soin.x, D.soin.y, 'bas');
  soignerEquipe(); sauver();
  await attendre(100); fondu.style.opacity = '0'; await attendre(150);
  await parle(D.soin.zone === 'maison' ? ['Maman : Te voilà tout essoufflé !', 'Je me suis occupée de tes robots. Ils sont de nouveau en forme.']
    : ['Iris : Tu es arrivé épuisé !', 'Tes robots sont soignés. Courage !']);
}

/* ---------- Dessin du combat ---------- */
function dessinerCombat(t){
  const W = LARG, H = HAUT, fx = combat.fx;
  let k = 0; if (fx){ k = Math.max(0, Math.min(1, (t - fx.debut) / fx.duree)); }   // l'image peut dater d'un poil avant le début de l'effet : jamais de k négatif
  // secousse de l'écran quand un coup porte
  let secX = 0, secY = 0;
  if (fx && (fx.type === 'toucheE' || fx.type === 'toucheJ') && k < 0.55){ const a = (fx.fort ? 3.5 : 1.5) * (1 - k / 0.55); secX = (Math.random() * 2 - 1) * a; secY = (Math.random() * 2 - 1) * a; }
  ctx.save(); ctx.translate(secX, secY);
  // fond : selon le lieu (grotte, bois, dehors de jour ou de nuit)
  const nuit = zone.exterieur && estNuit(), grotte = zone.obscur;
  const lieu = lieuCombat(), C = PLATEAUX[lieu];
  fondCombat(t, W, H, lieu);
  const plate = (cx, cy, rx, ry)=>{ ctx.fillStyle = C[4]; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C[5]; ctx.beginPath(); ctx.ellipse(cx, cy - 2, rx - 4, ry - 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(110,240,255,' + (0.45 + 0.25 * Math.sin(t / 300)) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, cy - 2, rx - 7, ry - 5, 0, 0, Math.PI * 2); ctx.stroke(); };   // un plateau de combat qui luit
  const ex = Math.round(W * 0.70), ey = Math.round(H * 0.40), jx = Math.round(W * 0.27), jy = Math.round(H * 0.66);
  // glissade d'entrée
  const ke = Math.min(1, (t - combat.entree) / 450), glisse = Math.round((1 - ke) * W * 0.8);
  plate(ex + glisse, ey, 46, 11); plate(jx - glisse, jy, 58, 13);
  // robot ennemi
  const sE = 2, sJ = 3;
  let dxE = glisse, dyE = 0, visE = combat.ennemiVu;
  if (fx){
    if (fx.type === 'elanE') dxE -= Math.round(Math.sin(k * Math.PI) * 10);
    if (fx.type === 'toucheE') combat.blancE = k < 0.6 && Math.floor(k * 7) % 2 === 0;
    if (fx.type === 'koE') dyE = Math.round(k * 50);
    if (fx.type === 'entreeE') dxE += Math.round((1 - k) * W * 0.5);
  }
  if (combat.dr){   // le dresseur adverse, debout sur le plateau, et ses capsules
    let dxD = glisse;
    if (fx && fx.type === 'drPart') dxD += Math.round(k * k * W * 0.6);
    if (fx && fx.type === 'drRevient') dxD += Math.round((1 - k) * W * 0.5);
    dessinerDresseur(combat.dresseur.coul, ex + dxD, ey + 4);
    if (combat.dr === 'la' && !(fx && fx.type === 'drPart')){
      const n = combat.ennemis.length, caps = DECORS.capsule;
      for (let i = 0; i < 6; i++){ const x = ex - 42 + i * 15 + dxD, y = ey + 14;
        ctx.globalAlpha = i < n ? 1 : 0.25; ctx.drawImage(caps, x, y, 12, 12); }
      ctx.globalAlpha = 1;
    }
  }
  if (visE && !combat.dr && !(fx && fx.type === 'koE' && k >= 1)){
    const img = imageRobot(combat.ennemi.esp, false, combat.ennemi.brillant), l = 32 * sE;
    ctx.save(); if (fx && fx.type === 'koE'){ ctx.beginPath(); ctx.rect(0, 0, W, ey + 4); ctx.clip(); }
    dessinerRobotCombat(img, ex + dxE, ey + 6 + dyE, l, fx && fx.type === 'toucheE' && combat.blancE, t, 0, !(fx && fx.type === 'koE')); ctx.restore();
  }
  // robot du joueur (de dos)
  let dxJ = -glisse, dyJ = 0, visJ = combat.joueurVu;
  if (fx){
    if (fx.type === 'elanJ') dxJ += Math.round(Math.sin(k * Math.PI) * 12);
    if (fx.type === 'toucheJ') combat.blancJ = k < 0.6 && Math.floor(k * 7) % 2 === 0;
    if (fx.type === 'koJ') dyJ = Math.round(k * 70);
    if (fx.type === 'entreeJ') dxJ -= Math.round((1 - k) * W * 0.5);
  }
  if (visJ){
    const img = imageRobot(combat.joueur.esp, true, combat.joueur.brillant), l = 32 * sJ;
    ctx.save(); if (fx && fx.type === 'koJ'){ ctx.beginPath(); ctx.rect(0, 0, W, jy + 6); ctx.clip(); }
    dessinerRobotCombat(img, jx + dxJ, jy + 8 + dyJ, l, fx && fx.type === 'toucheJ' && combat.blancJ, t, 1.7, !(fx && fx.type === 'koJ')); ctx.restore();
  }
  // la capsule
  const caps = DECORS.capsule;
  if (fx && fx.type === 'lancer'){
    const x = jx + (ex - jx) * k, y = jy - 40 + (ey - 20 - (jy - 40)) * k - Math.sin(k * Math.PI) * 50;
    ctx.drawImage(caps, Math.round(x - 10), Math.round(y - 10), 20, 20);
  } else if (fx && (fx.type === 'aspire' || fx.type === 'secousse' || fx.type === 'pris') || (combat.ennemiVu === false && combat.ennemi.pv > 0 && !(fx && fx.type === 'koE'))){
    if (fx && fx.type === 'aspire'){ ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, ey - 26, 26 * (1 - k), 26 * (1 - k), 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    const ang = fx && fx.type === 'secousse' ? Math.sin(k * Math.PI * 2) * 0.5 : 0;
    ctx.save(); ctx.translate(ex, ey - 4); ctx.rotate(ang); ctx.drawImage(caps, -10, -20, 20, 20); ctx.restore();
    if (fx && fx.type === 'pris'){ ctx.fillStyle = '#ffe860'; [[-16,-24],[14,-26],[0,-34]].forEach(([a, b])=> ctx.fillRect(ex + a, ey + b - Math.round(k * 6), 3, 3)); }
  }
  // effets : particules selon le type de l'attaque, hausses et baisses, statuts, robot brillant
  if (fx){
    const surE = /E$/.test(fx.type), cx = surE ? ex : jx, cy = surE ? ey - 30 : jy - 44, sc = surE ? 1 : 1.35;
    if (/^touche/.test(fx.type) && fx.typeAtt){ anneauImpact(fx.typeAtt, cx, cy, k, sc, fx.fort); particules(fx.typeAtt, cx, cy, k, fx.fort, sc, t); }
    if (/^hausse/.test(fx.type) || /^baisse/.test(fx.type)){
      const monte = /^hausse/.test(fx.type);
      ctx.fillStyle = monte ? 'rgba(120,200,255,0.9)' : 'rgba(255,90,120,0.9)';
      for (let i = 0; i < 8; i++){ const r = hasard(i * 7 + 1), x = cx + (r() - 0.5) * 50 * sc, d = ((k * 1.4 + r()) % 1);
        const y = monte ? cy + 26 * sc - d * 60 * sc : cy - 30 * sc + d * 60 * sc;
        ctx.beginPath(); ctx.moveTo(x, y + (monte ? -4 : 4)); ctx.lineTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.fill(); ctx.fillRect(x - 1, y + (monte ? 0 : -5), 2, 5); }
    }
    if (/^statut/.test(fx.type)){
      ctx.strokeStyle = 'rgba(180,90,230,0.85)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++){ ctx.beginPath(); ctx.arc(cx, cy, (10 + i * 7) * sc * (0.6 + k * 0.6), k * 8 + i, k * 8 + i + 3.5); ctx.stroke(); }
    }
    if (fx.type === 'brille'){
      for (let i = 0; i < 7; i++){ const a = i / 7 * Math.PI * 2 + k * 3, r = 18 + k * 18, x = ex + Math.cos(a) * r, y = ey - 30 + Math.sin(a) * r * 0.8;
        ctx.fillStyle = i % 2 ? '#fff6a0' : '#ffffff'; ctx.fillRect(x - 1, y - 3, 2, 6); ctx.fillRect(x - 3, y - 1, 6, 2); }
    }
  }
  dessinerNombres(t, ex, ey, jx, jy);
  ctx.restore();
  if (fx && fx.fort && /^touche/.test(fx.type) && k < 0.12){ ctx.fillStyle = 'rgba(255,255,255,' + (0.5 * (1 - k / 0.12)) + ')'; ctx.fillRect(0, 0, W, H); }
  if (fx && k >= 1){ const f = fx.fin; combat.fx = null; f(); }
}
/* un dresseur en grand, pieds en (x, y) : son image si elle existe, sinon son petit dessin agrandi */
function dessinerDresseur(coul, x, y){
  const hd = PERSO_HD[coul + ':bas'];
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y - 2, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (hd){ const h = 70, l = Math.round(h * hd.width / hd.height); ctx.imageSmoothingEnabled = true; ctx.drawImage(hd, Math.round(x - l / 2), Math.round(y - h), l, h); ctx.imageSmoothingEnabled = false; return; }
  const sp = (spritesPnj[coul] || (spritesPnj[coul] = dessinerPerso(COUL[coul] || COUL.joueur))).bas[0];
  ctx.drawImage(sp, Math.round(x - 16), Math.round(y - 40), 32, 40);   // petit dessin : taille ×2, pour rester net
}
/* les particules d'une attaque, dessinées sur la cible */
function particules(type, cx, cy, k, fort, sc, t){
  const n = fort ? 1.5 : 1, R = (i)=> hasard(i * 37 + 11);
  ctx.save();
  if (type === 'Gourmandise' || type === 'Envie'){ particulesPeche(type, cx, cy, k, n, sc, t); ctx.restore(); return; }
  type = { 'Colère':'Feu' }[type] || type;
  if (type === 'Avarice'){   // des pièces d'or qui volent
    for (let i = 0; i < 9 * n; i++){ const r = R(i), a = i / (9 * n) * 6.28 + r() * 0.6, d = k * 42 * sc, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d - Math.sin(k * 3.14) * 12 * sc, w = Math.abs(Math.cos(t / 80 + i)) * 4 * sc + 1;
      ctx.fillStyle = '#f0c030'; ctx.beginPath(); ctx.ellipse(x, y, w, 4 * sc, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff0a0'; ctx.fillRect(x - 0.5, y - 2 * sc, 1, 2 * sc); }
  } else if (type === 'Orgueil'){   // un éclat royal violet et or
    const r0 = (fort ? 34 : 26) * sc * Math.sin(Math.min(1, k * 1.6) * Math.PI);
    for (let b = 0; b < 2; b++){ ctx.fillStyle = b ? 'rgba(255,230,120,0.95)' : 'rgba(150,90,220,0.85)'; ctx.beginPath();
      for (let i = 0; i < 10; i++){ const a = i / 10 * 6.28 + k * 2, rr = (i % 2 ? 0.4 : 1) * r0 * (b ? 0.55 : 1); ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ctx.fill(); }
  } else if (type === 'Luxure'){   // des cœurs roses qui s'envolent
    for (let i = 0; i < 7 * n; i++){ const r = R(i), x = cx + (r() - 0.5) * 46 * sc, ph = (k * 1.3 + r() * 0.5) % 1, y = cy + 16 * sc - ph * 48 * sc, s = (3 + r() * 2) * sc * (1 - ph * 0.5);
      ctx.fillStyle = i % 2 ? '#ff70b0' : '#ffb0d8'; ctx.beginPath(); ctx.arc(x - s / 2, y, s / 2, 3.14, 0); ctx.arc(x + s / 2, y, s / 2, 3.14, 0); ctx.lineTo(x, y + s * 1.1); ctx.closePath(); ctx.fill(); }
  } else if (type === 'Paresse'){   // des Z qui montent, une brume bleue
    ctx.fillStyle = 'rgba(120,150,220,' + (0.35 * (1 - k)) + ')'; ctx.beginPath(); ctx.arc(cx, cy, 30 * sc * k + 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8f0ff'; ctx.strokeStyle = '#5070b0'; ctx.lineWidth = 2; ctx.font = 'bold ' + Math.round(11 * sc) + 'px system-ui';
    for (let i = 0; i < 3 * n; i++){ const ph = (k + i / (3 * n)) % 1, x = cx + 10 * sc + i * 6 * sc, y = cy - ph * 40 * sc; ctx.strokeText('Z', x, y); ctx.fillText('Z', x, y); }
  } else if (type === 'Élec'){
    for (let b = 0; b < 3 * n; b++){ if ((Math.floor(t / 50) + b) % 3 === 0) continue;
      const r = hasard(b * 17 + Math.floor(t / 60)); let x = cx + (r() - 0.5) * 36 * sc, y = cy - 30 * sc;
      ctx.strokeStyle = '#fff8b0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++){ x += (r() - 0.5) * 14 * sc; y += 12 * sc; ctx.lineTo(x, y); } ctx.stroke();
      ctx.strokeStyle = '#f0c020'; ctx.lineWidth = 1; ctx.stroke(); }
  } else if (type === 'Plante'){
    for (let i = 0; i < 8 * n; i++){ const r = R(i), a = i / (8 * n) * 6.28 + r() * 0.5, d = (1 - k) * 40 * sc;
      ctx.fillStyle = i % 2 ? '#58c048' : '#a0e070'; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4, 2, a + k * 6, 0, 7); ctx.fill(); }
  } else if (type === 'Feu'){
    for (let i = 0; i < 10 * n; i++){ const r = R(i), x = cx + (r() - 0.5) * 40 * sc, ph = (k * 1.5 + r()) % 1, y = cy + 20 * sc - ph * 50 * sc, rr = (1 - ph) * 6 * sc;
      ctx.fillStyle = ph < 0.4 ? '#fff0a0' : ph < 0.7 ? '#ffa030' : '#e04020'; ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, rr), 0, 7); ctx.fill(); }
  } else if (type === 'Eau'){
    for (let i = 0; i < 9 * n; i++){ const r = R(i), a = i / (9 * n) * 6.28 + r() * 0.5, d = k * 34 * sc, rr = 2 + r() * 4;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      ctx.strokeStyle = 'rgba(90,170,255,' + (1 - k) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.fillRect(x - rr / 2, y - rr / 2, 1.5, 1.5); }
  } else if (type === 'Roche'){
    for (let i = 0; i < 6 * n; i++){ const r = R(i), x = cx + (r() - 0.5) * 44 * sc, ph = Math.min(1, k * 1.6 - r() * 0.4), y = cy - 60 * sc + Math.max(0, ph) * 70 * sc;
      if (ph <= 0) continue; ctx.fillStyle = '#8a7258'; ctx.beginPath(); ctx.ellipse(x, y, 5 * sc, 4 * sc, r(), 0, 7); ctx.fill(); ctx.fillStyle = '#b09878'; ctx.fillRect(x - 2, y - 2, 2, 2); }
  } else if (type === 'Vol'){
    ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k * 0.7) + ')'; ctx.lineWidth = 2;
    for (let i = 0; i < 3 * n; i++){ ctx.beginPath(); ctx.arc(cx - 30 * sc + k * 60 * sc, cy - 10 + i * 10, 16 * sc, -0.9, 0.9); ctx.stroke(); }
  } else if (type === 'Métal'){
    for (let i = 0; i < 10 * n; i++){ const r = R(i), a = i / (10 * n) * 6.28 + r() * 0.4, d = k * 40 * sc;
      ctx.fillStyle = i % 2 ? '#e8f0ff' : '#98a8c0'; ctx.save(); ctx.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d); ctx.rotate(a); ctx.fillRect(-4, -1, 8, 2); ctx.restore(); }
    if (k < 0.3){ ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, (1 - k / 0.3) * 12 * sc, 0, 7); ctx.fill(); }
  } else {
    const r0 = (fort ? 22 : 16) * sc * Math.sin(Math.min(1, k * 2) * Math.PI);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath();
    for (let i = 0; i < 16; i++){ const a = i / 16 * 6.28, r = i % 2 ? r0 * 0.45 : r0; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.fill();
  }
  ctx.restore();
}

/* ---------- Évolution ---------- */
async function evoluer(r, vers){
  const avantNom = nomR(r), dejaJoueur = combat && combat.joueur === r;
  await parle('Quoi ? ' + avantNom + ' évolue !'); sfx('evolution');
  const f = document.getElementById('flash');
  for (let i = 0; i < 6; i++){ f.style.opacity = '0.95'; await attendre(70 + i * 15); f.style.opacity = '0'; await attendre(70 + i * 15); }
  const m0 = stats(r).pvMax; r.esp = vers; const m1 = stats(r).pvMax; r.pv = Math.max(1, r.pv + (m1 - m0)); r.pvAff = r.pv;
  noterVu(vers, true);
  for (const [n, a] of ESPECES[vers].appris) if (n === r.niv && !r.att.includes(a)) await apprendre(r, a);
  if (dejaJoueur) combat.infosSales = true;
  await parle(avantNom + ' est devenu ' + ESPECES[vers].nom + ' !');
}
