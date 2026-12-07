/* =====================================================================================
   LE ROBOT-JOUEUR — la partie « cerveau », injectée dans la page du jeu par joueur.py.
   Il joue une partie complète comme un joueur : il marche, parle, combat, capture,
   change de zone… et note tout ce qui cloche dans ROBOT.problemes.
   ===================================================================================== */
(()=>{
const R = window.ROBOT = { problemes:[], vus:new Set(), combats:[], journal:[], parles:new Set(), essais:new Map(),
  pasTotal:0, lu:[], vides:new Set(), debut:performance.now(), soinsRaccourci:0, lignes:0, fini:false, etapes:[] };
const cle = (...a)=> a.join('|');
function probleme(genre, texte, info){
  const k = cle(genre, texte); if (R.vus.has(k)) return; R.vus.add(k);
  R.problemes.push({ genre, texte, info: info || '', zone: (typeof zone !== 'undefined' && zone) ? zone.id : '', drapeaux: Object.keys(D.drapeaux || {}).filter(x=> D.drapeaux[x]).length });
}
R.probleme = probleme;
const note = (t)=>{ R.journal.push(Math.round((performance.now() - R.debut) / 1000) + ' s · ' + (zone ? zone.id : '') + ' · ' + t); if (R.journal.length > 4000) R.journal.splice(0, 1000); };
R.note = note;
window.addEventListener('error', (e)=> probleme('erreur', String(e.message), (e.error && e.error.stack || '').slice(0, 400)));
window.addEventListener('unhandledrejection', (e)=> probleme('erreur', 'promesse : ' + String(e.reason && e.reason.message || e.reason), (e.reason && e.reason.stack || '').slice(0, 400)));
const ceOrig = console.error.bind(console);
console.error = (...a)=>{ probleme('erreur', 'console : ' + a.map(String).join(' ').slice(0, 200)); ceOrig(...a); };

const attendreImage = ()=> new Promise(r=> requestAnimationFrame(()=> r()));
const dodo = (ms)=> new Promise(r=> setTimeout(r, ms));
const texteDe = (it)=> typeof it === 'string' ? it : (it.t || (it.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
const vivants = ()=> D.equipe.filter(r=> !estOeuf(r) && r.pv > 0);
const niveauMoyen = ()=>{ const l = D.equipe.filter(r=> !estOeuf(r)); return l.length ? Math.round(l.reduce((s, r)=> s + r.niv, 0) / l.length) : 0; };
const niveauMax = ()=> Math.max(0, ...D.equipe.filter(r=> !estOeuf(r)).map(r=> r.niv));

/* ---------- 1. Vérifications de l'écran : rien ne doit cacher un menu ou une bulle ---------- */
function verifierEcran(quoi){
  for (const id of ['menu', 'bulle']){
    const el = document.getElementById(id); if (!el || getComputedStyle(el).display === 'none') continue;
    const r = el.getBoundingClientRect(); if (r.width < 10 || r.height < 10) continue;
    for (const [fx, fy] of [[0.2, 0.3], [0.5, 0.5], [0.8, 0.7], [0.5, 0.2], [0.3, 0.8]]){
      const x = r.left + r.width * fx, y = r.top + r.height * fy;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight){ probleme('écran', '#' + id + ' sort de l\'écran (' + quoi + ')'); continue; }
      const dessus = document.elementFromPoint(x, y);
      if (dessus && !el.contains(dessus) && dessus !== el){
        probleme('écran', 'quelque chose passe par-dessus #' + id + ' : ' + (dessus.id || dessus.className || dessus.tagName), quoi); }
    }
  }
  const t = document.getElementById('texte');
  if (t && getComputedStyle(document.getElementById('bulle')).display !== 'none' && t.scrollHeight > t.clientHeight + 3)
    probleme('texte', 'texte trop long pour la bulle : « ' + t.textContent.slice(0, 80) + '… »');
}
R.verifierEcran = verifierEcran;

/* ---------- 2. Les menus : le robot choisit comme un joueur (et explore les choix au fil du temps) ---------- */
const DANGER = /relâch|libér|jeter|vendre|déposer|confier|pension|échang|oubli|supprim|effac|recommencer/i;
const vuMenus = new Map();
function politique(items, opts){
  const t = items.map(texteDe), sig = t.join(' / ').slice(0, 120), bulleTxt = (document.getElementById('texte') || {}).textContent || '';
  const n = (vuMenus.get(sig) || 0) + 1; vuMenus.set(sig, n);
  if (n > 40 && !opts.sansRetour){ return -1; }
  if (R.choixVoulu){ const i = t.findIndex(x=> x.includes(R.choixVoulu)); if (i >= 0) return i; }
  if (t.some(x=> /Garder mes 4 attaques/.test(x))){   // remplacer la plus faible (une CS doit pouvoir s'apprendre)
    const r = R.robotApprend; if (!r || !r.att) return t.length - 1;
    let k = -1, p = 1e9; r.att.forEach((id, i)=>{ const v = (ATTAQUES[id] || {}).puis || 0; if (v < p){ p = v; k = i; } });
    return k >= 0 ? k : t.length - 1; }
  if (t.length === 2 && /^oui$/i.test(t[0]) && /^non$/i.test(t[1])) return DANGER.test(bulleTxt) ? 1 : 0;
  // une liste de robots (remplacer un robot hors service, choisir sur qui…) : le meilleur encore debout
  if (items.length && items.every(it=> it.html && /PV|Nv/.test(it.html)) && items.length <= D.equipe.length + 1){
    let mieux = 0, score = -1; items.forEach((it, i)=>{ const r = D.equipe[i]; if (!r || it.off || estOeuf(r) || r.pv <= 0) return; const s = r.niv * 10 + r.pv / stats(r).pvMax; if (s > score){ score = s; mieux = i; } });
    return mieux;
  }
  // le reste : on fait le tour des choix sans danger, une fois chacun
  const surs = t.map((x, i)=> [x, i]).filter(([x, i])=> !DANGER.test(x) && !(items[i] && items[i].off));
  if (!surs.length) return opts.sansRetour ? 0 : -1;
  return surs[(n - 1) % surs.length][1];
}
const demanderJeu = demander;
demander = function(items, opts){
  const p = demanderJeu(items, opts); const choix = politique(items, opts || {});
  setTimeout(()=>{ verifierEcran('menu « ' + texteDe(items[0] || '').slice(0, 30) + ' »');
    const o = pile[pile.length - 1]; if (!o) return;
    if (choix >= 0 && o.items[choix]) o.items[choix].f(); else if (o.annuler) o.annuler(); else o.items[0].f(); }, 40);
  return p;
};

const apprendreJeu = apprendre;
apprendre = async function(r, id){ R.robotApprend = r; try { return await apprendreJeu(r, id); } finally { R.robotApprend = null; } };
/* les CS (Éclate-Roc…) et CT : un joueur les apprend à un robot qui peut */
async function utiliserCapsulesTechniques(){
  for (const k of Object.keys(D.sac)){
    const ob = OBJETS[k]; if (!ob || !ob.ct || !(D.sac[k] > 0)) continue;
    if (D.equipe.some(r=> r.att.includes(ob.ct))) continue;
    if (!D.equipe.some(r=> !estOeuf(r) && peutApprendre(r, ob))) continue;
    if (R.vus.has('ct|' + k + '|' + D.equipe.length)) continue; R.vus.add('ct|' + k + '|' + D.equipe.length);
    note('apprend ' + ATTAQUES[ob.ct].nom); await scene(()=> utiliserCT(k)); await calme();
  }
}
/* ---------- 3. Le combat : la meilleure attaque, une capsule quand c'est le moment, un soin s'il le faut ---------- */
const OBJ_CAPTURE = ()=> Object.keys(D.sac).filter(k=> D.sac[k] > 0 && OBJETS[k] && (OBJETS[k].capture || k === 'capsule'));
const OBJ_SOIN = ()=> Object.keys(D.sac).filter(k=> D.sac[k] > 0 && OBJETS[k] && OBJETS[k].soin);
let tours = 0;
choisirAction = async function(){
  await attendreImage(); verifierEcran('combat'); tours++;
  const j = completerRobot(combat.joueur), e = combat.ennemi, sj = stats(j), se = stats(e);
  if (j.att.every(id=> j.pp[id] <= 0)) return { type:'attaque', id:'lutte' };
  const nonOeufs = D.equipe.filter(r=> !estOeuf(r)).length;
  const typesEquipe = new Set(D.equipe.filter(r=> !estOeuf(r)).map(r=> ESPECES[r.esp].type));
  const veut = !combat.dresseur && (nonOeufs < 4 || (nonOeufs < 6 && !typesEquipe.has(ESPECES[e.esp].type))) && OBJ_CAPTURE().length && !D.capt[e.esp];
  if (veut && e.pv / se.pvMax >= 0.45){   // l'affaiblir sans le mettre hors service
    let doux = null, dd = -1; for (const id of j.att){ if (j.pp[id] <= 0 || !ATTAQUES[id].puis) continue; let s = 0; for (let i = 0; i < 3; i++) s += degats(j, e, id).d; s /= 3; if (s * 1.3 < e.pv && s > dd){ dd = s; doux = id; } }
    if (doux) return { type:'attaque', id:doux };
  }
  if (veut) return { type:'objet', quoi: OBJ_CAPTURE().sort((a, b)=> (OBJETS[b].capture || 1) - (OBJETS[a].capture || 1))[0] };
  if (j.pv / sj.pvMax < 0.25 && OBJ_SOIN().length && combat.dresseur) return { type:'objet', quoi: OBJ_SOIN()[0], robot:j };
  // changer pour un robot plus fort contre cet adversaire, si le nôtre est faible
  const valeur = (r)=> Math.max(0, ...completerRobot(r).att.filter(id=> r.pp[id] > 0 && ATTAQUES[id].puis).map(id=> ATTAQUES[id].puis * efficacite(ATTAQUES[id].type, ESPECES[e.esp].type) * (ATTAQUES[id].type === ESPECES[r.esp].type ? 1.25 : 1) * r.niv));
  const autre = vivants().filter(r=> r !== j).sort((a, b)=> valeur(b) - valeur(a))[0];
  if (autre && valeur(autre) > valeur(j) * 2.5 && j.pv / sj.pvMax > 0.3 && combat.__change !== e){ combat.__change = e; return { type:'changer', robot:autre }; }
  let mieux = null, dmax = -1;
  for (const id of j.att){ if (j.pp[id] <= 0) continue; const A = ATTAQUES[id]; let d = 0;
    if (A.puis){ let s = 0; for (let i = 0; i < 3; i++) s += degats(j, e, id).d; d = s / 3 * ((A.prec || 100) / 100); } else d = 1 + Math.random();
    if (d > dmax){ dmax = d; mieux = id; } }
  return { type:'attaque', id:mieux };
};
const combattreJeu = combattre;
combattre = async function(ennemis, dresseur, opts){
  const avant = { equipe: D.equipe.filter(r=> !estOeuf(r)).map(r=> r.esp + ' ' + r.niv), moyen: niveauMoyen(), max: niveauMax() };
  tours = 0; const t0 = performance.now(), zoneCombat = zone.id;
  const ok = await combattreJeu(ennemis, dresseur, opts);
  const rec = { zone: zoneCombat, dresseur: dresseur ? dresseur.nom : null, ennemis: ennemis.map(r=> r.esp + ' ' + r.niv), niveauEnnemi: Math.max(...ennemis.map(r=> r.niv)),
    equipe: avant.equipe, moyen: avant.moyen, max: avant.max, gagne: !!ok, tours, duree: Math.round((performance.now() - t0) / 1000) };
  if (dresseur || !ok) R.combats.push(rec);
  if (dresseur) note((ok ? 'gagne contre ' : 'PERD contre ') + dresseur.nom + ' (' + rec.ennemis.join(', ') + ') équipe ' + avant.equipe.join(', '));
  return ok;
};

/* ---------- 4. Les dialogues : on avance, on vérifie que le texte tient dans la bulle ---------- */
setInterval(()=>{
  if (typeof dialogue === 'undefined' || !dialogue) return;
  const l = dialogue.lignes[dialogue.i];
  if (l && dialogue.n >= l.length){ R.lignes++; if (R.lu[R.lu.length - 1] !== l) R.lu.push(l); if (R.lu.length > 50) R.lu.shift(); verifierEcran('dialogue'); entree.aAppui = true; }
  else entree.aAppui = true;
}, 30);

/* ---------- 5. Ce qui reste à faire dans le monde (sans y aller) ---------- */
// ce dont dépend un dialogue : les drapeaux cités dans le code de sa fonction
function sourceProfonde(f, prof){ let s = f.toString(); if (prof <= 0) return s;
  for (const [, n] of s.matchAll(/\b([a-zA-Z_][a-zA-Z0-9_]{3,})\(/g)){ const g = window[n]; if (typeof g === 'function' && g !== f && !/^(parle|question|demander|combattre|nouveauRobot|donner|sauver|attendre|sfx)$/.test(n)) s += sourceProfonde(g, prof - 1); }
  return s; }
function dependances(f){ if (typeof f !== 'function') return ''; const s = sourceProfonde(f, 2); const m = s.match(/drapeaux\.([a-zA-Z0-9_]+)/g) || []; return [...new Set(m)].map(x=> x.slice(9)).sort().map(k=> k + '=' + !!D.drapeaux[k]).join(',') + '#' + (s.length % 97); }
const CHAMPIONS = ['volta', 'marine', 'orsolya', 'tamsin', 'celeste', 'valere', 'ambroise', 'corvin', 'kael5', 'kael6', 'sable', 'sable2', 'fin'];
const avancee = ()=> CHAMPIONS.filter(k=> D.drapeaux[k]).length;   // une fonction peut en cacher une autre : on reparle à chaque grande étape
function signaturePnj(z, p){ return cle('p', z.id || '', p.id, dependances(p.parler) + (typeof p.parler === 'function' ? '~' + avancee() : ''), p.dresseur ? (D.drapeaux[p.dresseur.drapeau] ? 'battu' : 'àbattre') : ''); }
function signatureMeuble(z, m, i){ return cle('m', z.id || '', i, 'etat=' + (D.drapeaux['etat:' + z.id] || ''), dependances(m.action) + dependances(m.lire), m.action ? [...new Set(D.equipe.filter(r=> !estOeuf(r)).map(r=> ESPECES[r.esp].type))].sort().join('+') + ':' + Math.floor(niveauMax() / 10) : ''); }
// les voyages qui ne passent pas par une sortie (la navette de Loïc…)
const LIENS = [ { de:'port', pnj:'loic', vers:'aurum', si: ()=> !!D.drapeaux.marine }, { de:'aurum', pnj:'loicAurum', vers:'port', si: ()=> true } ];
// l'ascenseur de la Tour Halcyon
for (const [de, vers, choix] of [['tour', 'tour3', 'Sécurité'], ['tour', 'tour4', 'Direction'], ['tour3', 'tour', 'Hall'], ['tour3', 'tour4', 'Direction'], ['tour4', 'tour', 'Hall'], ['tour4', 'tour3', 'Sécurité']])
  LIENS.push({ de, vers, meuble:'ascenseur', choix, si: ()=> !!D.sac.carteDirection });
function aFaireDans(id){
  const z = ZONES[id]; if (!z) return [];
  const out = [];
  for (const p of (z.pnj || [])){
    if (p.visible && !safe(()=> p.visible())) continue;
    if (p.sentinelle) continue;
    if (LIENS.some(l=> l.de === id && l.pnj === p.id)) continue;   // un passeur (bateau…) : seulement pour voyager
    const s = signaturePnj(Object.assign({ id }, z), p);
    if (p.dresseur && !D.drapeaux[p.dresseur.drapeau]) { if (!R.parles.has(s + '@' + D.equipe.length)) out.push({ genre:'pnj', id:p.id, s:s + '@' + D.equipe.length, prio:3 }); continue; }
    if (!R.parles.has(s)) out.push({ genre:'pnj', id:p.id, s, prio: p.dresseur ? 0 : 2 });
  }
  for (const o of (z.objets || [])) if (!D.pris[o.id]) out.push({ genre:'objet', id:o.id, s:'o|' + o.id, prio:1 });
  (z.meubles || []).forEach((m, i)=>{ if (!(m.action || m.lire) || (m.visible && !safe(()=> m.visible()))) return; const s = signatureMeuble({ id }, m, i); if (!R.parles.has(s)) out.push({ genre:'meuble', i, s, prio:1 }); });
  if ((z.starters || []).length && !D.equipe.length) out.push({ genre:'starter', s:'starter', prio:4 });
  return out;
}
const safe = (f)=>{ try { return f(); } catch(e){ return false; } };
R.aFaireDans = aFaireDans; R.cheminGlisseTest = (b)=> cheminGlisse(b); R.cheminTest = (b)=> [cheminVers(b), cheminGlisse(b), cheminRochers(b), cheminJets(b)]; R.cheminRochersTest = (b)=> cheminRochers(b);
// le graphe des zones : sorties ouvertes
function voisins(id){
  const z = (typeof preparerZone === 'function' && ZONES[id]) ? ZONES[id] : null; if (!z) return [];
  const so = (z.sorties || []).concat((z.batiments || []).map(b=> ({ vers:b.vers, porte:true })));
  const liens = LIENS.filter(l=> l.de === id && l.si() && (l.meuble || (ZONES[id].pnj || []).some(p=> p.id === l.pnj && (!p.visible || safe(()=> p.visible()))))).map(l=> l.vers);
  return so.filter(s=> ZONES[s.vers] && (!s.si || safe(()=> s.si())) && !(s.robot && !D.equipe.length)).map(s=> s.vers).concat(liens);
}
const bloques = new Set();   // passages qu'on n'a pas réussi à atteindre dans l'état actuel
const etatMonde = ()=> Object.keys(D.drapeaux).filter(k=> D.drapeaux[k]).length + ':' + D.equipe.length + ':' + Object.keys(D.pris || {}).length;
function prochaineZone(){
  const dep = zone.id, prec = new Map([[dep, null]]), file = [dep];
  while (file.length){ const z = file.shift();
    if (z !== dep && !R.vides.has(cle(etatMonde(), z)) && aFaireDans(z).filter(c=> (R.essais.get(c.s) || 0) < 3).length){ let c = z; while (prec.get(c) !== dep) c = prec.get(c); return { but:z, par:c }; }
    for (const v of voisins(z)){ if (prec.has(v) || bloques.has(cle(etatMonde(), z, v))) continue; prec.set(v, z); file.push(v); } }
  return null;
}

/* ---------- 6. Marcher ---------- */
async function calme(maxMs){
  const t0 = performance.now(); let dernier = '';
  while (true){
    const ok = mode === 'monde' && !occupe && !dialogue && !pile.length && joueur.t >= 1;
    if (ok) return true;
    // en vol (phase spatiale) : le robot-joueur ne pilote pas ; il revient se poser à Aurum
    if (mode === 'espace' && typeof ESPACE !== 'undefined' && ESPACE.actif){ ESPACE._t.construireSysteme('colonie'); ESPACE._t.placer('planete'); await ESPACE._t.accoster(); continue; }
    const etat = cle(mode, occupe, !!dialogue, pile.length, dialogue ? dialogue.i : '', combat ? combat.ennemi && combat.ennemi.pv : '');
    if (etat !== dernier){ dernier = etat; R.dernierChangement = performance.now(); }
    if (performance.now() - (R.dernierChangement || t0) > (maxMs || 60000)){
      probleme('bloqué', 'le jeu ne répond plus (' + etat + ')', (document.getElementById('texte') || {}).textContent);
      // on tente de débloquer comme un joueur : appuyer, revenir
      entree.aAppui = true; entree.bAppui = true; if (pile.length && pile[pile.length - 1].annuler) pile[pile.length - 1].annuler();
      R.dernierChangement = performance.now();
      if (performance.now() - t0 > 3 * (maxMs || 60000)) return false;
    }
    await dodo(40);
  }
}
R.calme = calme;
async function suivre(dirs, zoneDepart){
  for (const d of dirs){
    if (!await calme()) return false;
    if (zone.id !== zoneDepart) return true;
    const avant = [joueur.cx, joueur.cy];
    essayerPas(d); R.pasTotal++;
    await attendreImage();
    if (!await calme()) return false;
    if (zone.id !== zoneDepart || mode !== 'monde') return true;
    if (joueur.cx === avant[0] && joueur.cy === avant[1]){ const [dx, dy] = DIRS[d]; const roc = (zone.rocObjs || []).some(r=> r.visible() && r.x === avant[0] + 2 * dx && r.y === avant[1] + 2 * dy) || (zone.trous || []).length;
      if (!roc) return false; }   // pas refusé (quelqu'un sur le chemin…) — sauf un rocher qu'on vient de pousser
  }
  return true;
}
/* les sols qui font glisser (tapis roulants, glace) : un joueur prévoit où il va atterrir */
/* les salles à miroir : ton reflet fait le même pas, en miroir — on cherche ensemble toi sur A et lui sur B */
function cheminJumeau(){
  const z = zone, J = z.jumeau, j = z.jumeauPerso; if (!J || !j || jumeauResolu(z)) return null;
  const [x1, y1, x2, y2] = J.rect, m = J.miroir;
  const libre = (x, y)=>{ if (x < 0 || y < 0 || x >= z.L || y >= z.H) return false; if ('TF~#oPWwVvRKkYy%|Q '.includes(tuile(x, y))) return false;
    if (decorEn(x, y)) return false; const p = persoEn(x, y); return !p || p === joueur || p === j; };
  const k = (a, b, c, d)=> a + ',' + b + ',' + c + ',' + d;
  const depart = [joueur.cx, joueur.cy, j.vx, j.vy], prec = new Map([[k(...depart), null]]), file = [depart];
  while (file.length){ const [px, py, jx, jy] = file.shift();
    if (px === J.A[0] && py === J.A[1] && jx === J.B[0] && jy === J.B[1]){ const dirs = []; let w = k(px, py, jx, jy); while (prec.get(w)){ const [pp, dd] = prec.get(w); dirs.unshift(dd); w = pp; } return dirs; }
    for (const [d, [dx, dy]] of Object.entries(DIRS)){ const nx = px + dx, ny = py + dy;
      if (!libre(nx, ny) || (nx === jx && ny === jy) || sortieEn(nx, ny)) continue;
      let dd = d; if (m.includes('h')) dd = { gauche:'droite', droite:'gauche' }[dd] || dd; if (m.includes('v')) dd = { haut:'bas', bas:'haut' }[dd] || dd;
      const [ex, ey] = DIRS[dd]; let ax = jx + ex, ay = jy + ey;
      if (ax < x1 || ax > x2 || ay < y1 || ay > y2 || !libre(ax, ay) || (ax === nx && ay === ny)){ ax = jx; ay = jy; }
      const c = k(nx, ny, ax, ay); if (prec.has(c)) continue; prec.set(c, [k(px, py, jx, jy), d]); file.push([nx, ny, ax, ay]); } }
  return null;
}
function chemin(buts){ if (zone.jumeau && zone.jumeauPerso && !jumeauResolu(zone)){ const cj = cheminJumeau(); if (cj) return cj; }
  const sent = (zone.pnjVivants || []).some(p=> p.def.sentinelle && personnages.includes(p));
  return (sent ? cheminSentinelles(buts) : null) || cheminVers(buts) || cheminGlisse(buts) || cheminRochers(buts) || cheminJets(buts); }
/* les sentinelles : elles tournent la tête tous les deux pas et voient à 4 cases — on passe quand elles regardent ailleurs */
function cheminSentinelles(buts){
  const sents = (zone.pnjVivants || []).filter(p=> p.def.sentinelle && personnages.includes(p)); if (!sents.length) return null;
  const k = (x, y)=> x + ',' + y, vises = new Set(buts.map(([x, y])=> k(x, y)));
  const M = 2 * sents.reduce((m, p)=> m * (m % p.def.sentinelle.length ? p.def.sentinelle.length : 1), 1);
  const bloque = (x, y)=> !(x === joueur.cx && y === joueur.cy) && estBloque(x, y);
  const vu = (x, y, pas)=> sents.some(p=>{ const [dx, dy] = DIRS[p.def.sentinelle[Math.floor(pas / 2) % p.def.sentinelle.length]]; let a = p.cx, b = p.cy;
    for (let i = 0; i < 4; i++){ a += dx; b += dy; if (a === x && b === y) return true; if (bloque(a, b)) return false; } return false; });
  const p0 = D.pas || 0, cle = (x, y, t)=> x + ',' + y + ',' + (t % M);
  const prec = new Map([[cle(joueur.cx, joueur.cy, p0), null]]), file = [[joueur.cx, joueur.cy, p0]];
  while (file.length){ const [x, y, t] = file.shift();
    for (const [d, [dx, dy]] of Object.entries(DIRS)){ const nx = x + dx, ny = y + dy, t2 = t + 1;
      if (bloque(nx, ny) || (eviterEn(nx, ny) && !vises.has(k(nx, ny))) || vu(nx, ny, t2)) continue;
      const c = cle(nx, ny, t2); if (prec.has(c)) continue; prec.set(c, [cle(x, y, t), d]);
      if (vises.has(k(nx, ny))){ const dirs = []; let w = c; while (prec.get(w)){ const [pp, dd] = prec.get(w); dirs.unshift(dd); w = pp; } return dirs; }
      file.push([nx, ny, t2]); }
    if (prec.size > 50000) return null; }
  return null;
}
/* les jets de vapeur : chacun souffle un pas sur trois — on compte ses pas */
function cheminJets(buts){
  const jets = zone.jets || []; if (!jets.length) return null;
  const jet = (x, y)=> jets.find(([a, b])=> a === x && b === y);
  const k = (x, y)=> x + ',' + y, vises = new Set(buts.map(([x, y])=> k(x, y)));
  const fixe = (x, y)=>{ if (x < 0 || y < 0 || x >= zone.L || y >= zone.H) return true; if ('TF~#oPWwVvRKkYy%|Q '.includes(tuile(x, y))) return true;
    const d = decorEn(x, y); if (d && d.d !== 'vapeur') return true; const p = persoEn(x, y); return !!(p && p !== joueur); };
  const p0 = D.pas || 0, cle = (x, y, ph)=> x + ',' + y + ',' + ph;
  const prec = new Map([[cle(joueur.cx, joueur.cy, p0 % 3), null]]), file = [[joueur.cx, joueur.cy, p0 % 3]];
  while (file.length){ const [x, y, ph] = file.shift();
    for (const [d, [dx, dy]] of Object.entries(DIRS)){ const nx = x + dx, ny = y + dy, j = jet(nx, ny), q = (ph + 1) % 3;
      if (fixe(nx, ny) || (j && j[2] === ph) || (sortieEn(nx, ny) && !vises.has(k(nx, ny))) || padEn(nx, ny) || tapisEn(nx, ny)) continue;
      let [fx, fy] = [nx, ny];
      if (j && j[2] === q){ if (!zone.depart) continue; [fx, fy] = zone.depart; }   // la vapeur renvoie à l'entrée : parfois, c'est la seule issue
      const c = cle(fx, fy, q); if (prec.has(c)) continue; prec.set(c, [cle(x, y, ph), d]);
      if (vises.has(k(fx, fy))){ const dirs = []; let w = c; while (prec.get(w)){ const [pp, dd] = prec.get(w); dirs.unshift(dd); w = pp; } return dirs; }
      file.push([fx, fy, q]); } }
  return null;
}
/* les rochers à pousser (et les trous à combler) : un petit casse-tête façon Sokoban, résolu à l'avance */
function cheminRochers(buts){
  const rocs = (zone.rocObjs || []).filter(r=> r.visible()); if (!rocs.length) return null;
  const k = (x, y)=> x + ',' + y, xy = (c)=> c.split(',').map(Number), vises = new Set(buts.map(([x, y])=> k(x, y)));
  const fixe = (x, y)=>{ if (x < 0 || y < 0 || x >= zone.L || y >= zone.H) return true; if ('TF~#oPWwVvRKkYy%|Q '.includes(tuile(x, y))) return true;
    const d = decorEn(x, y); if (d && d.d !== 'rocherP' && d.d !== 'trou') return true; const p = persoEn(x, y); return !!(p && p !== joueur); };
  // où le joueur peut marcher sans rien pousser, et par quel chemin
  const marche = (px, py, R, Tr)=>{ const prec = new Map([[k(px, py), null]]), file = [[px, py]];
    while (file.length){ const [x, y] = file.shift(); for (const [d, [dx, dy]] of Object.entries(DIRS)){ const nx = x + dx, ny = y + dy, c = k(nx, ny);
      if (prec.has(c) || fixe(nx, ny) || R.has(c) || Tr.has(c) || (sortieEn(nx, ny) && !vises.has(c))) continue; prec.set(c, [k(x, y), d]); file.push([nx, ny]); } }
    return prec; };
  const chemin = (prec, c)=>{ const dirs = []; while (prec.get(c)){ const [p, d] = prec.get(c); dirs.unshift(d); c = p; } return dirs; };
  const depart = { p:k(joueur.cx, joueur.cy), R:new Set(rocs.map(r=> k(r.x, r.y))), T:new Set((zone.trous || []).filter(([x, y])=> !D.drapeaux['trou:' + zone.id + ':' + x + ',' + y]).map(([x, y])=> k(x, y))), dirs:[] };
  const vus = new Set(); const file = [depart]; let n = 0;
  // le plus prometteur d'abord : moins de trous ouverts, rochers près des trous, chemin court
  const cout = (e)=>{ let d = 0; for (const r of e.R){ const [rx, ry] = xy(r); let m = 99; for (const t of e.T){ const [tx, ty] = xy(t); m = Math.min(m, Math.abs(tx - rx) + Math.abs(ty - ry)); } d += m === 99 ? 0 : m; } return e.T.size * 200 + d * 3 + e.dirs.length * 0.1; };
  while (file.length && n++ < 20000){ let bi = 0, bc = 1e9; for (let i = 0; i < file.length; i++){ const c = file[i].c ?? (file[i].c = cout(file[i])); if (c < bc){ bc = c; bi = i; } } const e = file.splice(bi, 1)[0]; const [px, py] = xy(e.p); const prec = marche(px, py, e.R, e.T);
    const atteint = [...prec.keys()].find(c=> vises.has(c)); if (atteint) return e.dirs.concat(chemin(prec, atteint));
    const canon = [...prec.keys()].sort()[0] + '|' + [...e.R].sort().join(';') + '|' + [...e.T].sort().join(';'); if (vus.has(canon)) continue; vus.add(canon);
    for (const r of e.R){ const [rx, ry] = xy(r);
      for (const [d, [dx, dy]] of Object.entries(DIRS)){ const derriere = k(rx - dx, ry - dy); if (!prec.has(derriere)) continue;
        const bx = rx + dx, by = ry + dy, b = k(bx, by); const R2 = new Set(e.R), T2 = new Set(e.T); R2.delete(r);
        if (e.T.has(b)) T2.delete(b); else if (fixe(bx, by) || e.R.has(b) || sortieEn(bx, by) || padEn(bx, by)) continue; else R2.add(b);
        file.push({ p:derriere, R:R2, T:T2, dirs: e.dirs.concat(chemin(prec, derriere), [d]) }); } } }
  R.dbgRoc = { n, vus: vus.size, file: file.length };
  return null;
}
function cheminGlisse(buts){
  const tapis = (x, y)=> (zone.tapis || {})[x + ',' + y];
  const aGlisse = Object.keys(zone.tapis || {}).length || (zone.pads || []).length || (zone.plan || []).some(l=> l.includes('*'));
  if (!aGlisse) return null;
  const bloque = (x, y)=> !(x === joueur.cx && y === joueur.cy) && estBloque(x, y);
  const k = (x, y)=> x + ',' + y, vises = new Set(buts.map(([x, y])=> k(x, y)));
  const glisse = (x, y, d)=>{ for (let n = 0; n < 60; n++){ const t = tapis(x, y); let dd = t || (tuile(x, y) === '*' ? d : null); if (!dd) break; const [dx, dy] = DIRS[dd]; if (bloque(x + dx, y + dy)) break; x += dx; y += dy; } return [x, y]; };
  const prec = new Map([[k(joueur.cx, joueur.cy), null]]), file = [[joueur.cx, joueur.cy]];
  while (file.length){ const [x, y] = file.shift();
    for (const [d, [dx, dy]] of Object.entries(DIRS)){ const nx = x + dx, ny = y + dy;
      if (bloque(nx, ny) || (sortieEn(nx, ny) && !vises.has(k(nx, ny)))) continue;
      const pad = padEn(nx, ny);   // un téléporteur : on ressort sur l'autre
      const [fx, fy] = pad ? pad : glisse(nx, ny, d), c = k(fx, fy); if (prec.has(c)) continue; prec.set(c, [k(x, y), d]);
      if (vises.has(c)){ const dirs = []; let q = c; while (prec.get(q)){ const [p, dd] = prec.get(q); dirs.unshift(dd); q = p; } return dirs; }
      file.push([fx, fy]); } if (prec.size > 6000) return null; }
  return null;
}
function casesAutour(x, y){ return Object.entries(DIRS).map(([d, [dx, dy]])=> [x - dx, y - dy, d]).filter(([a, b])=> a >= 0 && b >= 0 && a < zone.L && b < zone.H && (passable(a, b) || (a === joueur.cx && b === joueur.cy))); }
async function allerParler(x, y){
  const autour = casesAutour(x, y); if (!autour.length) return false;
  for (let essai = 0; essai < 3; essai++){
    const ici = autour.find(([a, b])=> a === joueur.cx && b === joueur.cy);
    if (ici){ joueur.dir = ici[2]; await attendreImage(); interagir(); await attendreImage(); await calme(); return true; }
    const ch = chemin(autour.map(([a, b])=> [a, b])); if (!ch) return false;
    await suivre(ch, zone.id);
    if (mode !== 'monde') await calme();
  }
  return false;
}
async function prendreSortie(vers){
  const lien = LIENS.find(l=> l.de === zone.id && l.vers === vers && l.si());
  if (lien && !(zone.sorties || []).some(s=> s.vers === vers)){
    if (lien.meuble){ const m = (zone.meubles || []).find(m=> m.d === lien.meuble); if (!m) return false; R.choixVoulu = lien.choix; const z = zone.id;
      for (let dx = 0; dx < (m.l || 1) && zone.id === z; dx++) for (let dy = 0; dy < (m.h || 1) && zone.id === z; dy++) if (await allerParler(m.x + dx, m.y + dy)) break;
      R.choixVoulu = null; await calme(); return zone.id !== z; }
    const p = zone.pnjVivants.find(q=> q.def.id === lien.pnj && personnages.includes(q)); if (!p) return false;
    const z = zone.id; await allerParler(p.cx, p.cy); await calme(); return zone.id !== z; }
  const so = (zone.sorties || []).filter(s=> s.vers === vers && (!s.si || safe(()=> s.si())));
  for (const s of so){
    const x = Math.max(0, Math.min(zone.L - 1, s.x)), y = Math.max(0, Math.min(zone.H - 1, s.y)), dehors = x !== s.x || y !== s.y;
    const depart = zone.id;
    // case d'où l'on entre : la case de bord (bord de carte) ou une voisine de la porte
    const buts = dehors ? [[x, y]] : casesAutour(s.x, s.y).map(([a, b])=> [a, b]);
    const ch = chemin(buts); if (!ch) continue;
    await suivre(ch, depart); if (zone.id !== depart) return true;
    await calme();
    const dir = Object.entries(DIRS).find(([d, [dx, dy]])=> joueur.cx + dx === s.x && joueur.cy + dy === s.y);
    if (dir){ essayerPas(dir[0]); await attendreImage(); await calme(); await dodo(60); await calme(); if (zone.id !== depart) return true; }
  }
  return false;
}

/* ---------- 7. Vérifications d'une zone, à la première visite ---------- */
const zonesVerifiees = new Set();
function verifierZone(){
  if (zonesVerifiees.has(zone.id)) return; zonesVerifiees.add(zone.id);
  const bloqueSol = (x, y)=> x < 0 || y < 0 || x >= zone.L || y >= zone.H || 'TF~#oPWwVvRKkYy%|Q '.includes(tuile(x, y));
  for (const p of zone.pnjVivants) if (bloqueSol(p.ox, p.oy)) probleme('carte', zone.id + ' : ' + p.def.id + ' est posé sur un obstacle (' + p.ox + ',' + p.oy + ' « ' + tuile(p.ox, p.oy) + ' »)');
  for (const o of (zone.objets || [])) if (bloqueSol(o.x, o.y)) probleme('carte', zone.id + ' : l\'objet ' + o.id + ' est sur un obstacle');
  for (const s of (zone.sorties || [])){
    const dz = ZONES[s.vers]; if (!dz){ probleme('carte', zone.id + ' : une sortie mène vers « ' + s.vers + ' », qui n\'existe pas'); continue; }
    if (s.ax != null && dz.plan){ const ch = (dz.plan[s.ay] || '')[s.ax]; if (ch === undefined || 'TF~#oPWwVvRKkYy%|Q '.includes(ch)) probleme('carte', zone.id + ' → ' + s.vers + ' : on arrive sur un obstacle (' + s.ax + ',' + s.ay + ' « ' + ch + ' »)'); }
  }
  // un dresseur qui regarde le mur (on pourrait l'éviter sans combat)
  for (const p of zone.pnjVivants){ const def = p.def; if (!def.dresseur || !def.vue || def.sentinelle) continue; const [dx, dy] = DIRS[def.dir || 'bas'];
    if (bloqueSol(p.ox + dx, p.oy + dy) || (decorEn(p.ox + dx, p.oy + dy) && !/vapeur|laser/i.test(decorEn(p.ox + dx, p.oy + dy).d))) probleme('cohérence', zone.id + ' : le dresseur ' + def.id + ' regarde le mur'); }
  // les personnages qui n'ont pas d'image dessinée
  for (const p of zone.pnjVivants){ const c = p.def.coul; if (c && typeof PERSO_HD !== 'undefined' && !PERSO_HD[c + ':bas'] && !R.vus.has('img|' + c)){ R.vus.add('img|' + c); (R.sansImage = R.sansImage || []).push(c); } }
}
// un même personnage visible à deux endroits en même temps
const ROLES = /^(soldat|sentinelle|garde|vendeu|infirmi|dresseu|gamin|fille|garçon|pêcheu|marin|ouvrier|touriste|passant|enfant|serveu|cuisinier|mineur|grimpeu|scientifique|agent|contrebandier|escouade|habitant|vieil|homme|femme|employ|guide)/i;
function nomDe(p){ const l = Array.isArray(p.parler) ? p.parler[0] : (typeof p.parler === 'function' ? ((p.parler.toString().match(/'([A-ZÉÈ][\wéèêàçîïô\- ]{1,20}) : /) || [])[1] || '') : ''); const m = typeof l === 'string' ? l.match(/^([A-ZÉÈ][\wéèêàçîïô\- ]{1,20}) : / ) : null; return (m ? m[1] : l) || (p.dresseur && p.dresseur.nom) || ''; }
function verifierDoublons(){
  const ou = new Map();
  for (const [id, z] of Object.entries(ZONES)) for (const p of (z.pnj || [])){
    if (p.visible && !safe(()=> p.visible())) continue;
    const n = nomDe(p).replace(/^(Chef|Champion|Championne|Professeure|Directrice|Capitaine) /, ''); if (!n || ROLES.test(n) || n.length < 3) continue;
    (ou.get(n) || ou.set(n, []).get(n)).push(id + ':' + p.id);
  }
  for (const [n, l] of ou) if (l.length > 1) probleme('cohérence', n + ' est visible à ' + l.length + ' endroits en même temps : ' + l.join(', '));
}
R.verifierDoublons = verifierDoublons; R.verifierZoneTest = ()=> verifierZone();

/* ---------- 8. La boucle de jeu du robot ---------- */
const MAX_LIGNES = 3;
async function faire(c){
  if (c.genre === 'pnj'){
    const p = zone.pnjVivants.find(q=> q.def.id === c.id && personnages.includes(q)); if (!p) return false;
    const ok = await allerParler(p.cx, p.cy); if (ok){ R.parles.add(c.s); note('parle à ' + c.id); } return ok;
  }
  if (c.genre === 'objet'){ const o = (zone.objets || []).find(o=> o.id === c.id); if (!o) return false; const ok = await allerParler(o.x, o.y); if (ok && D.pris[o.id]) note('ramasse ' + o.quoi); return ok && !!D.pris[o.id]; }
  if (c.genre === 'meuble'){ const m = zone.meubles[c.i]; const l = m.l || 1, h = m.h || 1; const cases = []; for (let dx = 0; dx < l; dx++) for (let dy = 0; dy < h; dy++) cases.push([m.x + dx, m.y + dy]);
    for (const [x, y] of cases){ const n0 = R.lu.length; if (await allerParler(x, y)){ R.parles.add(c.s); note('regarde ' + (m.d || 'meuble'));
        // comme un joueur : on lit ce qui s'affiche. « tout près » → on cherche à côté ; « remis à zéro » → on recommence le tour
        const dit = R.lu.slice(n0).join(' ');
        if (/tout près|juste à côté|à côté/i.test(dit)){ R.indice = { zone: zone.id, x: m.x, y: m.y }; for (const k of [...R.parles]) if (k.startsWith('m|' + zone.id + '|') && k !== c.s) R.parles.delete(k); }
        if (/remis à zéro|recommence|a changé de place/i.test(dit)){ R.indice = null; for (const k of [...R.parles]) if (k.startsWith('m|' + zone.id + '|')) R.parles.delete(k); }
        return true; } } return false; }
  if (c.genre === 'starter'){ const st = zone.starters[0]; const ok = await allerParler(st.x, st.y); return ok && D.equipe.length > 0; }
  return false;
}
async function soignerSiBesoin(){
  const l = D.equipe.filter(r=> !estOeuf(r)); if (!l.length) return;
  const tot = l.reduce((s, r)=> s + r.pv, 0), max = l.reduce((s, r)=> s + stats(r).pvMax, 0);
  if (tot / max < 0.45){ soignerEquipe(); R.soinsRaccourci++; }
}
async function sEntrainer(niveauVise, limite){
  // dans les herbes de la zone (ou d'une voisine), jusqu'au niveau voulu
  const herbes = []; for (let y = 0; y < zone.H; y++) for (let x = 0; x < zone.L; x++) if (estHerbe(tuile(x, y)) && passable(x, y)) herbes.push([x, y]);
  if (!herbes.length || !zone.rencontres) return false;
  note('entraînement jusqu\'au niveau ' + niveauVise);
  const t0 = performance.now();
  while (niveauMoyen() < niveauVise && performance.now() - t0 < limite){
    await soignerSiBesoin();
    const [x, y] = herbes[Math.floor(Math.random() * herbes.length)];
    const ch = cheminVers([[x, y]]); if (ch) await suivre(ch.slice(0, 12), zone.id); else return false;
    await calme();
  }
  return true;
}
R.jouer = async function(minutes){
  const fin = performance.now() + minutes * 60000; let rien = 0, derniereZone = '';
  while (performance.now() < fin && !R.fini){
    if (!await calme(90000)){ probleme('bloqué', 'le robot n\'arrive plus à reprendre la main'); break; }
    if ((typeof cine !== 'undefined' && cine && cine.credits) || (D.drapeaux.fin && R.vuFin !== false)){ if (!R.departFin) R.departFin = !!D.drapeaux.fin; if (!R.departFin){ R.fini = true; note('GÉNÉRIQUE DE FIN'); break; } }
    if (zone.id !== derniereZone){ derniereZone = zone.id; verifierZone(); verifierDoublons(); note('entre dans ' + zone.id); R.etapes.push(zone.id); }
    await soignerSiBesoin(); await utiliserCapsulesTechniques();
    // un dresseur qu'on vient de perdre : on s'entraîne d'abord
    const der = R.combats[R.combats.length - 1];
    if (der && !der.gagne && !der.entraine){ der.entraine = true; for (const k of [...R.parles]) if (k.startsWith('m|')) R.parles.delete(k);   // on retentera ce qu'on avait essayé
      // entraînement accéléré : un joueur passerait du temps dans les herbes ; le robot, lui, saute cette étape
      const vise = der.niveauEnnemi + 2; D.equipe.filter(r=> !estOeuf(r)).sort((a, b)=> b.niv - a.niv).slice(0, 3).forEach(r=>{ while (r.niv < vise){ r.niv++; } r.xp = r.niv ** 3; completerRobot(r); r.pv = stats(r).pvMax; });
      R.entrainements = (R.entrainements || 0) + 1; note('entraînement accéléré jusqu\'au niveau ' + vise); continue; }
    const rate = (c)=> R.essais.get(c.s) || 0;   // ce qu'on vient de rater passe après le reste (on cherche d'abord ailleurs)
    const ici = aFaireDans(zone.id).filter(c=> rate(c) < 3).sort((a, b)=> (rate(a) > 0) - (rate(b) > 0) || b.prio - a.prio);
    if (R.indice && R.indice.zone === zone.id){ const d = (c)=> c.genre === 'meuble' ? Math.abs(zone.meubles[c.i].x - R.indice.x) + Math.abs(zone.meubles[c.i].y - R.indice.y) : 99;
      ici.sort((a, b)=> (b.prio - a.prio) || (d(a) - d(b))); const m = ici.findIndex(c=> c.genre === 'meuble'); if (m > 0 && d(ici[m]) <= 3) ici.unshift(ici.splice(m, 1)[0]); }
    if (R.bavard) note('à faire ici : ' + ici.map(c=> c.genre + ':' + (c.id || c.i)).join(', ') + ' · tous : ' + aFaireDans(zone.id).length);
    if (ici.length){
      const c = ici[0]; const ok = await faire(c); if (R.bavard) note(' → ' + c.genre + ':' + (c.id || c.i) + ' ' + ok);
      if (!ok){ R.essais.set(c.s, (R.essais.get(c.s) || 0) + 1);
        if (R.essais.get(c.s) >= 3){
          // une énigme à interrupteurs (projecteurs, leviers…) : on refait le tour des meubles de la salle, plusieurs fois
          R.relances = R.relances || {}; const n = R.relances[zone.id] = (R.relances[zone.id] || 0) + 1;
          if (c.genre === 'pnj' && n < 40){ R.essais.delete(c.s); for (const k of [...R.parles]) if (k.startsWith('m|' + zone.id + '|')) R.parles.delete(k); for (const k of [...R.essais.keys()]) if (k.startsWith('m|' + zone.id + '|')) R.essais.delete(k); }
          else { R.parles.add(c.s); probleme('accès', zone.id + ' : impossible d\'atteindre ' + c.genre + ' ' + (c.id || c.i), 'état ' + etatMonde()); } } }
      rien = 0; continue;
    }
    R.vides.add(cle(etatMonde(), zone.id));   // rien à faire ici dans cet état : on ne fera pas d'aller-retour pour ça
    const pz = prochaineZone(); if (R.bavard) note('prochaine zone : ' + JSON.stringify(pz));
    if (pz){ const ok = await prendreSortie(pz.par);
      if (!ok){ const k = cle(etatMonde(), zone.id, pz.par), n = (R.essais.get(k) || 0) + 1; R.essais.set(k, n); await dodo(1500);   // quelqu'un était peut-être devant la porte
        if (n >= 4){ bloques.add(k); note('passage vers ' + pz.par + ' inaccessible'); } }
      rien = 0; continue; }
    // plus rien d'évident à faire
    rien++;
    if (rien === 1){ if (!OBJ_CAPTURE().length){ D.sac.capsule = (D.sac.capsule || 0) + 5; note('5 capsules (achat simulé)'); } await sEntrainer(niveauMax() + 2, 3 * 60000); continue; }
    if (rien === 2 && R.dernierBoost !== etatMonde()){ R.dernierBoost = etatMonde(); D.equipe.filter(r=> !estOeuf(r)).forEach(r=>{ r.niv += 3; r.xp = r.niv ** 3; completerRobot(r); }); R.entrainements = (R.entrainements || 0) + 1; continue; }
    if (R.secondeChance !== etatMonde()){ R.secondeChance = etatMonde(); R.essais.clear(); R.vides.clear(); bloques.clear(); R.relances = {}; for (const k of [...R.parles]) if (k.startsWith('m|') || /àbattre/.test(k)) R.parles.delete(k); rien = 0; note('seconde chance : on retente tout'); continue; }
    probleme('progression', 'plus rien à faire nulle part et l\'histoire n\'est pas finie', 'zone ' + zone.id + ', état ' + etatMonde());
    break;
  }
  return R.fini;
};
R.rapport = ()=> ({ problemes: R.problemes, combats: R.combats, journal: R.journal.slice(-400), pas: R.pasTotal, lignes: R.lignes, soins: R.soinsRaccourci,
  sansImage: R.sansImage || [], zones: [...zonesVerifiees], fini: R.fini, equipe: D.equipe.map(r=> r.esp + ' ' + r.niv), drapeaux: Object.keys(D.drapeaux).filter(k=> D.drapeaux[k]).length, zone: zone.id });
})();
