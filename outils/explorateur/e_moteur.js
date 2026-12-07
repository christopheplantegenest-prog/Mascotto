
/* ---------- L'état de la partie (sauvegardé dans le téléphone) ---------- */
const CLE_SAUVEGARDE = 'explorateur-partie-1';
let D = null;
function partieNeuve(){ return { zone:'maison', x:2, y:5, dir:'haut', equipe:[], sac:{ capsule:0, huile:0 }, drapeaux:{}, pris:{}, argent:200, soin:{ zone:'maison', x:4, y:6 }, nouvelle:true }; }
function sauver(){
  if (!D || !joueur) return;
  D.x = joueur.cx; D.y = joueur.cy; D.dir = joueur.dir; D.zone = zone.id;
  try { localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(D)); } catch(e){}
}
function charger(){
  try { const s = JSON.parse(localStorage.getItem(CLE_SAUVEGARDE) || 'null'); if (s && ZONES[s.zone]){ s.argent = s.argent || 0; s.soin = s.soin || { zone:'maison', x:4, y:6 }; return s; } } catch(e){}
  return partieNeuve();
}

/* ---------- Les entrées ---------- */
/* dir : direction tenue ; impulsion : un appui (même très bref) qui n'a pas encore servi ;
   dirAppui / aAppui / bAppui : « on vient d'appuyer », pour les menus et les dialogues. */
const entree = { dir:null, depuis:0, impulsion:null, dirAppui:null, a:false, b:false, aAppui:false, bAppui:false, menuAppui:false };
function poserDir(d){
  if (d === entree.dir) return;
  if (d){ chemin = []; auBout = null; }
  entree.dir = d; entree.depuis = performance.now();
  if (d){ entree.impulsion = d; entree.dirAppui = d; }
}
function poserA(v){ if (v && !entree.a) entree.aAppui = true; entree.a = v; }
function poserB(v){ if (v && !entree.b) entree.bAppui = true; entree.b = v; }
/* ---------- Le toucher : on touche l'écran pour aller quelque part ----------
   - toucher une case : le personnage y va tout seul en contournant les obstacles (il court si c'est loin) ;
   - toucher un habitant, un panneau, un objet, un meuble : il va à côté, se tourne et interagit ;
   - toucher une maison : il va à sa porte et entre ; toucher le bord d'un chemin qui sort : il sort ;
   - garder le doigt posé et le déplacer : le personnage suit le doigt ;
   - pendant un texte : toucher n'importe où fait avancer ; dans un menu : on touche le choix, ou à côté pour revenir. */
let viser = null;                    // { x, y } case touchée, en coordonnées de la carte
let doigtPose = false, doigtGlisse = false, doigtDepart = { x:0, y:0 };
const ecranEl = document.getElementById('ecran');
function caseSousLeDoigt(e){
  const r = cv.getBoundingClientRect(), k = LARG / r.width;
  return { x: Math.floor(((e.clientX - r.left) * k + cam.x) / T), y: Math.floor(((e.clientY - r.top) * k + cam.y) / T) };
}
ecranEl.addEventListener('pointerdown', (e)=>{
  if (e.target.closest('#menu') || e.target.closest('#boutonMenu')) return;
  e.preventDefault();
  if (performance.now() < gardeJusqua) return;          // ce toucher vient juste de servir : il ne déclenche rien d'autre
  const o = pile[pile.length - 1];
  if (o){ if (o.annuler && performance.now() - o.ouvertA > 300){ gardeJusqua = performance.now() + 250; o.annuler(); } return; }
  if (dialogue){ if (performance.now() - dialogue.ouvertA > 150){ gardeJusqua = performance.now() + 120; entree.aAppui = true; } return; }
  if (mode !== 'monde' || occupe) return;
  doigtPose = true; doigtGlisse = false; doigtDepart = { x:e.clientX, y:e.clientY }; viser = caseSousLeDoigt(e);
  if (modeTrace){ traceDebut(viser); return; }
  planifier(viser);
});
ecranEl.addEventListener('pointermove', (e)=>{
  if (!doigtPose || mode !== 'monde' || occupe || dialogue || pile.length) return;
  // le doigt doit vraiment glisser (plus d'une demi-case) : un doigt qu'on lève en tremblant ne change pas la cible
  if (!doigtGlisse){ if (Math.hypot(e.clientX - doigtDepart.x, e.clientY - doigtDepart.y) < 24) return; doigtGlisse = true; }
  const c = caseSousLeDoigt(e);
  if (modeTrace){ traceAjoute(c); return; }
  if (!viser || c.x !== viser.x || c.y !== viser.y){ viser = c; planifier(c); }
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev=> ecranEl.addEventListener(ev, ()=>{ const etait = doigtPose; doigtPose = false; if (etait && modeTrace) traceFin(); }));
document.getElementById('boutonMenu').addEventListener('pointerdown', (e)=>{ e.preventDefault(); e.stopPropagation(); entree.menuAppui = true; });

/* le trajet : une liste de directions, plus ce qu'on fait en arrivant */
let chemin = [], auBout = null, cheminCourse = false;
function estHerbe(t){ return t === '"' || t === '¨'; }   // l'herbe haute, et sa version enneigée
function interactifEn(x, y){
  if (suiveurEn(x, y)){ const [dx, dy] = DIRS[joueur.dir]; return joueur.cx + dx === x && joueur.cy + dy === y; }
  if (persoEn(x, y) || objetEn(x, y)) return true;
  if ((zone.starters || []).some(s=> s.x === x && s.y === y && D.drapeaux.starter !== s.esp)) return true;
  if (tuile(x, y) === 'P' && (zone.panneaux || {})[x + ',' + y]) return true;
  if (tuile(x, y) === '~' && D.sac.canne && zone.peche) return true;
  const dc = decorEn(x, y); return !!(dc && (dc.lire || dc.action));
}
function passable(x, y){
  if (estBloque(x, y)) return false;
  if (estHerbe(tuile(x, y)) && !D.equipe.length) return false;
  return true;
}
/* plus court chemin (case par case) vers une des cases d'arrivée */
/* d'où part le trajet : la case où le personnage arrive s'il est en train de marcher */
function origine(){ return joueur.t < 1 ? [joueur.vx, joueur.vy] : [joueur.cx, joueur.cy]; }
function cheminVers(arrivees, depuis){
  const [ORX, ORY] = depuis || origine();
  const cle = (x, y)=> x + ',' + y, buts = new Set(arrivees.map(([x, y])=> cle(x, y)));
  const depart = cle(ORX, ORY);
  if (buts.has(depart)) return [];
  const prec = new Map([[depart, null]]), file = [[ORX, ORY]];
  while (file.length){
    const [x, y] = file.shift();
    for (const [d, [dx, dy]] of Object.entries(DIRS)){
      const nx = x + dx, ny = y + dy, k = cle(nx, ny);
      if (prec.has(k) || !passable(nx, ny) || (eviterEn(nx, ny) && !buts.has(k))) continue;   // on ne traverse pas un téléporteur par hasard
      prec.set(k, [cle(x, y), d]);
      if (buts.has(k)){
        const dirs = []; let c = k;
        while (prec.get(c)){ const [p, dd] = prec.get(c); dirs.unshift(dd); c = p; }
        return dirs;
      }
      if (prec.size > 4000) return null;
      file.push([nx, ny]);
    }
  }
  return null;
}
function voisines(x, y){ return Object.entries(DIRS).map(([d, [dx, dy]])=> [x - dx, y - dy, d]); }   // case d'à côté + direction pour regarder (x,y)
function planifier(c){
  chemin = []; auBout = null;
  const [ORX, ORY] = origine();
  let { x, y } = c;
  // une maison : on vise sa porte
  const bat = (zone.batiments || []).find(b=> x >= b.x && x < b.x + b.cases && y >= b.y && y < b.y + 4);
  if (bat){ x = bat.x + bat.porte; y = bat.y + 3; }
  if (estHerbe(tuile(x, y)) && !D.equipe.length){ scene(()=> parle(['Des robots sauvages vivent dans les hautes herbes.', 'Il te faut d\'abord un robot à toi !'])); return; }
  const s = sortieEn(x, y);
  if (s){ const v = voisines(x, y).filter(([vx, vy])=> passable(vx, vy) || (vx === ORX && vy === ORY));
    const ch = cheminVers(v.map(([a, b])=> [a, b])); if (ch === null) return;
    const fin = v.find(([a, b])=>{ let px = ORX, py = ORY; ch.forEach(d=>{ px += DIRS[d][0]; py += DIRS[d][1]; }); return a === px && b === py; });
    chemin = ch.concat(fin ? [fin[2]] : []); cheminCourse = chemin.length > 6; return; }
  if (interactifEn(x, y)){
    const v = voisines(x, y).filter(([vx, vy])=> passable(vx, vy) || (vx === ORX && vy === ORY));
    const ch = cheminVers(v.map(([a, b])=> [a, b])); if (ch === null) return;
    let px = ORX, py = ORY; ch.forEach(d=>{ px += DIRS[d][0]; py += DIRS[d][1]; });
    const fin = v.find(([a, b])=> a === px && b === py);
    chemin = ch; auBout = { regarde: fin ? fin[2] : joueur.dir, x, y }; cheminCourse = chemin.length > 6; return;
  }
  // une case au bord d'une sortie de la carte (chemin qui part) : on y va, puis on sort
  const ch = cheminVers([[x, y]]);
  if (ch === null){
    // case inaccessible (eau, arbre…) : on se tourne simplement vers elle si elle est juste à côté
    const v = voisines(x, y).find(([a, b])=> a === ORX && b === ORY); if (v) joueur.dir = v[2];
    return;
  }
  chemin = ch; cheminCourse = chemin.length > 6;
  const sortieBord = Object.entries(DIRS).find(([d, [dx, dy]])=>{ const ss = sortieEn(x + dx, y + dy); return ss && !ss.porte && (x + dx < 0 || y + dy < 0 || x + dx >= zone.L || y + dy >= zone.H); });
  if (sortieBord) chemin.push(sortieBord[0]);
}
/* un pas du trajet ; rend true si le personnage est parti */
function pasDuChemin(){
  if (!chemin.length){
    if (auBout && auBout.toucher){ const c = auBout.toucher; auBout = null; trace = []; planifier(c); return chemin.length ? pasDuChemin() : false; }
    if (auBout){ const a = auBout; auBout = null; joueur.dir = a.regarde; interagir(); }
    return false;
  }
  const d = chemin.shift();
  if (essayerPas(d, cheminCourse)) return true;
  // bloqué (un habitant passait, une sortie, de l'herbe sans robot) : on arrête là
  if (zone && chemin.length && viser){ const v = viser; chemin = []; const a = auBout; setTimeout(()=>{ if (!occupe && !dialogue && joueur.t >= 1){ planifier(v); if (!auBout) auBout = a; } }, 120); }
  else chemin = [];
  return false;
}

const TOUCHES = { ArrowUp:'haut', ArrowDown:'bas', ArrowLeft:'gauche', ArrowRight:'droite', z:'haut', s:'bas', q:'gauche', d:'droite' };
const tenues = [];
addEventListener('keydown', (e)=>{
  if (e.repeat) return;
  const d = TOUCHES[e.key];
  if (d){ tenues.push(d); poserDir(d); e.preventDefault(); }
  if (e.key === ' ' || e.key === 'Enter' || e.key === 'a') poserA(true);
  if (e.key === 'Shift' || e.key === 'b') poserB(true);
  if (e.key === 'Escape' || e.key === 'm') entree.menuAppui = true;
});
addEventListener('keyup', (e)=>{
  const d = TOUCHES[e.key];
  if (d){ const i = tenues.lastIndexOf(d); if (i >= 0) tenues.splice(i, 1); poserDir(tenues.length ? tenues[tenues.length - 1] : null); }
  if (e.key === ' ' || e.key === 'Enter' || e.key === 'a') poserA(false);
  if (e.key === 'Shift' || e.key === 'b') poserB(false);
});
let manette = { a:false, b:false, start:false, dir:null };
function lireManette(){
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const m = Array.from(pads || []).find(Boolean); if (!m) return;
  const btn = (i)=> !!(m.buttons[i] && m.buttons[i].pressed);
  const ax = m.axes[0] || 0, ay = m.axes[1] || 0;
  let d = btn(12) ? 'haut' : btn(13) ? 'bas' : btn(14) ? 'gauche' : btn(15) ? 'droite' : null;
  if (!d && Math.hypot(ax, ay) > 0.5) d = Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'droite' : 'gauche') : (ay > 0 ? 'bas' : 'haut');
  if (d !== manette.dir){ manette.dir = d; poserDir(d); }
  const a = btn(0), b = btn(1) || btn(2), st = btn(9);
  if (a !== manette.a){ manette.a = a; poserA(a); }
  if (b !== manette.b){ manette.b = b; poserB(b); }
  if (st && !manette.start) entree.menuAppui = true; manette.start = st;
}

/* ---------- Petits outils d'attente (les scènes s'écrivent comme une histoire) ---------- */
const attendre = (ms)=> new Promise(r=> setTimeout(r, ms));
const prochaineImage = ()=> new Promise(r=> requestAnimationFrame(()=> r()));
let occupe = 0;               // une scène est en cours : le joueur ne bouge pas
async function scene(f){ occupe++; try { await f(); } finally { occupe--; } }

/* ---------- La bulle de texte ---------- */
const bulle = document.getElementById('bulle'), texteEl = document.getElementById('texte'), suiteEl = bulle.querySelector('.suite');
let dialogue = null;
function dire(lignes, ensuite){ dialogue = { lignes: lignes.slice(), i:0, n:0, ensuite, ouvertA: performance.now() }; bulle.style.display = 'block'; texteEl.textContent = ''; }
const parle = (lignes)=> new Promise(r=> dire(Array.isArray(lignes) ? lignes : [lignes], r));
function majDialogue(dt){
  const l = dialogue.lignes[dialogue.i];
  if (dialogue.n < l.length) dialogue.n = Math.min(l.length, dialogue.n + dt * (entree.a || entree.b ? 0.14 : 0.05));
  if (Math.floor(dialogue.n) > texteEl.textContent.length && l[Math.floor(dialogue.n) - 1] !== ' ') sfx('texte');
  texteEl.textContent = l.slice(0, Math.floor(dialogue.n));
  suiteEl.style.visibility = dialogue.n >= l.length ? 'visible' : 'hidden';
  if (entree.aAppui || entree.bAppui){
    entree.aAppui = entree.bAppui = false;
    if (dialogue.n < l.length) dialogue.n = l.length;
    else if (++dialogue.i < dialogue.lignes.length) dialogue.n = 0;
    else { const f = dialogue.ensuite; dialogue = null; bulle.style.display = 'none'; if (f) f(); }
  }
}

/* ---------- Les menus (croix + A, B pour revenir ; on peut aussi toucher un choix) ---------- */
const menuEl = document.getElementById('menu'), pile = [];
function ouvrirMenu(o){ o.sel = o.sel || 0; o.ouvertA = performance.now(); pile.push(o); rendreMenu(); }
function fermerMenu(){ pile.pop(); rendreMenu(); }
function rendreMenu(){
  const o = pile[pile.length - 1];
  if (!o){ menuEl.style.display = 'none'; return; }
  menuEl.style.display = 'block';
  menuEl.className = 'cadre' + (o.large ? ' large' : '') + (o.haut ? ' haut' : '');
  menuEl.innerHTML = (o.titre ? '<div class="titre">' + o.titre + '</div>' : '') +
    '<div class="grille" style="grid-template-columns:repeat(' + (o.cols || 1) + ',1fr)">' +
    o.items.map((it, i)=> '<div class="choix' + (i === o.sel ? ' sel' : '') + (it.off ? ' off' : '') + '" data-i="' + i + '">' + (it.html || it.t) + '</div>').join('') + '</div>' +
    (o.annuler ? '<div class="retour">Retour</div>' : '');
  const sel = menuEl.querySelector('.choix.sel'); if (sel && sel.scrollIntoView) sel.scrollIntoView({ block:'nearest' });
}
/* UN TOUCHER = UNE SEULE ACTION. Un choix ne se valide qu'au moment où le doigt se lève, et seulement si ce
   même doigt s'était posé sur ce même choix, dans ce même menu, après son ouverture. Ainsi, le toucher qui ferme
   un texte ou un menu ne peut jamais valider le bouton qui apparaît dessous. */
let appuiMenu = null, gardeJusqua = 0;
menuEl.addEventListener('pointerdown', (e)=>{
  e.preventDefault(); e.stopPropagation();
  const o = pile[pile.length - 1];
  if (!o || performance.now() < gardeJusqua || performance.now() - o.ouvertA < 120){ appuiMenu = null; return; }
  const c = e.target.closest('.choix, .retour');
  appuiMenu = c ? { menu:o, el:c, id:e.pointerId } : null;
  if (c && c.classList.contains('choix') && !c.classList.contains('off')){ o.sel = +c.dataset.i; menuEl.querySelectorAll('.choix').forEach(x=> x.classList.toggle('sel', x === c)); }
});
menuEl.addEventListener('pointerup', (e)=>{
  e.preventDefault(); e.stopPropagation();
  const a = appuiMenu; appuiMenu = null;
  const o = pile[pile.length - 1];
  if (!a || a.menu !== o || a.id !== e.pointerId) return;
  const sous = document.elementFromPoint(e.clientX, e.clientY);
  if (!sous || !a.el.contains(sous)) return;           // le doigt a glissé hors du choix : rien
  gardeJusqua = performance.now() + 250;
  if (a.el.classList.contains('retour')){ sfx('retour'); if (o.annuler) o.annuler(); return; }
  choisirMenu(o);
});
menuEl.addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); });
function choisirMenu(o){ const it = o.items[o.sel]; if (!it || it.off){ sfx('bloque'); return; } sfx('choix'); if (it.f) it.f(); }
function majMenu(){
  const o = pile[pile.length - 1];
  const d = entree.dirAppui; entree.dirAppui = null;
  const cols = o.cols || 1, n = o.items.length;
  if (d){
    let s = o.sel;
    if (d === 'haut') s -= cols; else if (d === 'bas') s += cols;
    else if (d === 'gauche' && cols > 1 && s % cols) s--; else if (d === 'droite' && cols > 1 && s % cols < cols - 1) s++;
    if (s >= 0 && s < n && s !== o.sel){ o.sel = s; rendreMenu(); sfx('menu'); }
  }
  if (entree.aAppui){ entree.aAppui = false; choisirMenu(o); }
  else if (entree.bAppui){ entree.bAppui = false; if (o.annuler) o.annuler(); }
}
/* demander : ouvre un menu et rend le numéro choisi (-1 si on annule avec B) */
function demander(items, opts){
  opts = opts || {};
  return new Promise(res=>{
    ouvrirMenu(Object.assign({}, opts, {
      items: items.map((it, i)=> Object.assign({}, typeof it === 'string' ? { t:it } : it, { f: ()=>{ fermerMenu(); res(i); } })),
      annuler: opts.sansRetour ? null : ()=>{ fermerMenu(); res(-1); },
    }));
  });
}
/* une question posée dans la bulle, avec Oui / Non à côté */
async function question(texte, choix){
  bulle.style.display = 'block'; texteEl.textContent = texte; suiteEl.style.visibility = 'hidden';
  const r = await demander(choix || ['Oui', 'Non'], { haut:true });
  bulle.style.display = 'none';
  return r;
}

/* ---------- La zone en cours ---------- */
const DIRS = { haut:[0,-1], bas:[0,1], gauche:[-1,0], droite:[1,0] };
const OPPOSE = { haut:'bas', bas:'haut', gauche:'droite', droite:'gauche' };
let zone = null, joueur = null, personnages = [];
const spritesPnj = {};
function nouveauPerso(x, y, coul, dir){ return { coul, cx:x, cy:y, vx:x, vy:y, dir:dir || 'bas', t:1, duree:DUREE_MARCHE, pied:0, sprites: spritesPnj[coul] || (spritesPnj[coul] = dessinerPerso(COUL[coul])) }; }
/* les bâtiments qui reprennent l'image dessinée d'un autre (même modèle, autre ville) */
const HD_BATIMENT = { centre2:'centrePort', boutique2:'boutiquePort', arene2:'arenePort', maisonPecheur:'maisonPort', pension:'maison' };
function preparerZone(id){
  const z = ZONES[id];
  if (!z.pret){
    z.id = id; z.L = z.plan[0].length; z.H = z.plan.length;
    z.plan.forEach((l, i)=>{ if (l.length !== z.L) console.warn('ligne', i, 'de', id, 'a', l.length, 'cases au lieu de', z.L); });
    z.decors = [];
    (z.batiments || []).forEach(b=>{
      b.img = b.grotte ? DECORS.entreeGrotte : dessinerBatiment(b.cases, b.toit || (b.labo ? ['#4a78c8','#305aa0','#80a8e8'] : [P.toit, P.toit2, P.toit3]), b.porte, b.labo);
      z.decors.push({ x:b.x, y:b.y, l:b.cases, h:4, img:b.img, hd: b.hd || (b.grotte ? 'entreeGrotte' : HD_BATIMENT[b.vers] || b.vers) });
      (z.sorties = z.sorties || []).push({ x:b.x + b.porte, y:b.y + 3, vers:b.vers, ax:b.ax, ay:b.ay, dir:'haut', porte:true });
    });
    (z.meubles || []).forEach(m=> z.decors.push(Object.assign({}, m, { img: DECORS[m.d], hd: m.hd || m.d })));
    /* le décor dehors : grand arbre, sapin, buisson, rocher, lampadaire, fontaine (bloquent leur place) */
    (z.accessoires || []).forEach(([d, x, y, id])=>{ const t = TAILLES_ACCESSOIRES[d]; z.decors.push({ d, x, y, l:t[0], h:t[1], img: DECORS[d], hd: d, action: d === 'arbreBaies' ? ()=> cueillirBaie(id) : null }); });
    z.pnjVivants = (z.pnj || []).map(p=>{ const v = nouveauPerso(p.x, p.y, p.coul, p.dir); v.def = p; v.ox = p.x; v.oy = p.y; v.prochainPas = 0; return v; });
    if (z.apres) z.apres(z);
    z.pret = true;
  }
  return z;
}
function tuile(x, y){ return (x < 0 || y < 0 || x >= zone.L || y >= zone.H) ? zone.bord : zone.plan[y][x]; }
function decorEn(x, y){ return zone.decors.find(d=> x >= d.x && x < d.x + d.l && y >= d.y && y < d.y + d.h && (!d.visible || d.visible())); }
function objetEn(x, y){ return (zone.objets || []).find(o=> o.x === x && o.y === y && !D.pris[o.id]); }
function persoEn(x, y){ return personnages.find(p=> p !== joueur && ((p.cx === x && p.cy === y) || (p.vx === x && p.vy === y))); }
function estBloque(x, y){
  if (x < 0 || y < 0 || x >= zone.L || y >= zone.H) return true;
  if ('TF~#oPWwVvRKkYy%|Q '.includes(tuile(x, y))) return true;
  return !!(decorEn(x, y) || objetEn(x, y) || persoEn(x, y));
}
function sortieEn(x, y){ return (zone.sorties || []).find(s=> s.x === x && s.y === y); }
function majPersonnages(){ personnages = [joueur].concat(zone.pnjVivants.filter(p=> !p.def.visible || p.def.visible())).concat(zone.jumeauPerso ? [zone.jumeauPerso] : []); }
function entrerZone(id, x, y, dir){
  zone = preparerZone(id);
  joueur.cx = joueur.vx = x; joueur.cy = joueur.vy = y; joueur.t = 1; if (dir) joueur.dir = dir;
  majPersonnages(); placerSuiveur();
  D.zone = id;
  if (zone.surEntree) zone.surEntree();
}
const fondu = document.getElementById('fondu'), nomZoneEl = document.getElementById('nomZone');
let minuterieNom = null;
async function changerZone(s){
  await scene(async ()=>{
    sfx('porte');
    // plus d'écran noir : un cercle qui se referme sur toi (une porte), ou un balayage dans le sens de la marche (un bord de carte)
    const genre = s.porte || !zone.exterieur || !(ZONES[s.vers] || {}).exterieur ? 'iris' : 'balayage', sens = joueur.dir;
    await voiler(genre, sens);
    const venantDe = zone.id;
    entrerZone(s.vers, s.ax, s.ay, s.dir);
    sauver();
    devoiler(genre, sens);
    if (zone.exterieur){ nomZoneEl.textContent = zone.nom; nomZoneEl.style.display = 'block'; clearTimeout(minuterieNom);
      minuterieNom = setTimeout(()=> nomZoneEl.style.display = 'none', 1800); }
    else nomZoneEl.style.display = 'none';
    await attendre(120);
    musique(zone.musique);
    if (zone.entree) await zone.entree(venantDe);
  });
}

/* ---------- Déplacement ---------- */
function positionPixel(p){ const k = Math.min(1, p.t); return { x:(p.cx + (p.vx - p.cx) * k) * T, y:(p.cy + (p.vy - p.cy) * k) * T }; }
function avancer(p, dir, course){
  p.dir = dir;
  const [dx, dy] = DIRS[dir], nx = p.cx + dx, ny = p.cy + dy;
  if (estBloque(nx, ny)) return false;
  p.vx = nx; p.vy = ny; p.t = 0; p.duree = course ? DUREE_COURSE : DUREE_MARCHE; p.pied ^= 1;
  if (p === joueur){ suivreJoueur(p.cx, p.cy, p.duree); bougerJumeau(dir); }   // et son reflet, dans les salles à miroir
  return true;
}
function arriver(p){ p.cx = p.vx; p.cy = p.vy; p.t = 1; }
let avertiHerbe = false;
/* le joueur essaie de faire un pas : sortie, herbe interdite sans robot, ou pas normal */
function essayerPas(dir, course){
  joueur.dir = dir;
  const [dx, dy] = DIRS[dir], nx = joueur.cx + dx, ny = joueur.cy + dy;
  if (pousserRocher(nx, ny, dir)) return false;   // un rocher poussé : on le suit au pas suivant
  const s = sortieEn(nx, ny);
  if (s){
    if (s.si && !s.si()){ scene(()=> parle(s.refus || 'C\'est fermé.')); return false; }
    if (s.robot && !D.equipe.length){ scene(()=> parle(['Lou : Hé ! Ne pars pas sans robot !', 'Va voir la professeure Cassis, au labo.'])); return false; }
    changerZone(s); return false;
  }
  if (estHerbe(tuile(nx, ny)) && !D.equipe.length && !estBloque(nx, ny)){
    if (!avertiHerbe){ avertiHerbe = true; scene(()=> parle(['Des robots sauvages vivent dans les hautes herbes.', 'Il te faut d\'abord un robot à toi !'])); }
    return false;
  }
  return avancer(joueur, dir, course || entree.b);
}
const herbeAgitee = new Map();
let pivotJusqua = 0;
function majJoueur(dt, maintenant){
  if (joueur.t < 1){
    joueur.t += dt / joueur.duree;
    if (joueur.t < 1) return;
    const reste = (joueur.t - 1) * joueur.duree;
    arriver(joueur);
    if (aChaquePas() || surPasZone()){ entree.impulsion = null; chemin = []; auBout = null; return; }
    const surHerbe = estHerbe(tuile(joueur.cx, joueur.cy));
    if (surHerbe) herbeAgitee.set(joueur.cx + ',' + joueur.cy, maintenant);
    if ((surHerbe || zone.partout) && D.equipe.some(r=> r.pv > 0) && zone.rencontres && Math.random() < zone.rencontres.taux){ entree.impulsion = null; chemin = []; auBout = null; lancerRencontre(); return; }
    if (dresseurQuiVoit()){ chemin = []; auBout = null; return; }
    if (joueur.duree === DUREE_COURSE) poussieres.push({ x:joueur.cx * T + 8 - DIRS[joueur.dir][0] * 6, y:joueur.cy * T + 14, t:maintenant });
    // on enchaîne le pas suivant sans perdre le temps déjà écoulé : la marche reste régulière
    if (chemin.length || auBout){ if (pasDuChemin()) joueur.t = Math.min(0.95, reste / joueur.duree); return; }
    const d = entree.dir || entree.impulsion; entree.impulsion = null;
    if (d && essayerPas(d)) joueur.t = Math.min(0.95, reste / joueur.duree);
    return;
  }
  if (regardAVerifier && !occupe && !dialogue && !pile.length && mode === 'monde'){ regardAVerifier = false; if (dresseurQuiVoit()){ chemin = []; auBout = null; return; } }
  if (entree.menuAppui){ entree.menuAppui = false; chemin = []; auBout = null; ouvrirMenuPrincipal(); return; }
  if (chemin.length || auBout){ pasDuChemin(); return; }
  if (entree.aAppui){ entree.aAppui = false; interagir(); return; }
  const d = entree.dir || entree.impulsion;
  if (!d) return;
  if (joueur.dir !== d){
    // nouvelle direction : on se tourne tout de suite ; si le doigt reste appuyé, on part juste après
    joueur.dir = d; entree.impulsion = null; pivotJusqua = maintenant + DELAI_PIVOT; return;
  }
  if (entree.dir && maintenant < pivotJusqua) return;
  entree.impulsion = null;
  essayerPas(d);
}
function majPnj(dt, maintenant){
  zone.pnjVivants.forEach(p=>{
    if (p.t < 1){ p.t += dt / p.duree; if (p.t >= 1) arriver(p); return; }
    if (!p.def.bouge || dialogue || pile.length || occupe || maintenant < p.prochainPas) return;
    p.prochainPas = maintenant + 900 + Math.random() * 2200;
    const d = Object.keys(DIRS)[Math.floor(Math.random() * 4)], [dx, dy] = DIRS[d], nx = p.cx + dx, ny = p.cy + dy;
    if (Math.abs(nx - p.ox) > p.def.bouge[0] || Math.abs(ny - p.oy) > p.def.bouge[1] || (joueur.cx === nx && joueur.cy === ny) || (joueur.vx === nx && joueur.vy === ny) || estHerbe(tuile(nx, ny))){ p.dir = d; return; }
    avancer(p, d, false);
  });
}

/* ---------- Interagir (bouton A face à quelque chose) ---------- */
function donner(quoi, n){ if (quoi === 'argent'){ D.argent = (D.argent || 0) + n; return; } D.sac[quoi] = (D.sac[quoi] || 0) + n; }
function nomObjet(quoi, n){ return quoi === 'argent' ? n + ' crédits' : (n > 1 ? n + ' ' : 'une ') + OBJETS[quoi].nom + (n > 1 ? 's' : ''); }
function interagir(){
  const [dx, dy] = DIRS[joueur.dir], x = joueur.cx + dx, y = joueur.cy + dy;
  const p = persoEn(x, y);
  if (p && p.t >= 1 && p.def){ p.dir = OPPOSE[joueur.dir]; scene(()=> parlerA(p)); return; }
  if (suiveurEn(x, y)){ suiveur.dir = OPPOSE[joueur.dir]; scene(()=> parlerSuiveur()); return; }
  if (tuile(x, y) === '~' && D.sac.canne && zone.peche){ scene(()=> pecher()); return; }
  const o = objetEn(x, y);
  if (o){ scene(async ()=>{ D.pris[o.id] = true; donner(o.quoi, o.n); sauver(); sfx('ramasse');
    await parle('Tu ramasses ' + nomObjet(o.quoi, o.n) + ' !'); }); return; }
  const st = (zone.starters || []).find(s=> s.x === x && s.y === y);
  if (st){ scene(()=> choisirStarter(st)); return; }
  const dc = decorEn(x, y);
  if (dc && dc.action){ scene(()=> dc.action()); return; }
  if (dc && dc.lire){ scene(()=> parle(typeof dc.lire === 'function' ? dc.lire() : dc.lire)); return; }
  if (tuile(x, y) === 'P'){ const t = (zone.panneaux || {})[x + ',' + y]; if (t) scene(()=> parle(t)); return; }
  const c = (zone.caches || []).find(c=> c.x === x && c.y === y && !D.pris[c.id]);
  if (c){ scene(async ()=>{ D.pris[c.id] = true; donner(c.quoi, c.n); sauver(); sfx('ramasse');
    await parle(['Il y a quelque chose de caché ici…', 'Tu trouves ' + nomObjet(c.quoi, c.n) + ' !']); }); }
}
async function parlerA(p){
  const def = p.def;
  if (def.dresseur){
    const dr = def.dresseur;
    if (D.drapeaux[dr.drapeau]){ if (dr.cadeauApres) await dr.cadeauApres(); await parle(dr.apres); return; }
    if (!D.equipe.some(r=> r.pv > 0)){ await parle([dr.nom + ' : Reviens quand tes robots seront en forme !']); return; }
    await parle(dr.avant);
    if (!dr.coul) dr.coul = def.coul;
    const gagne = await combattre(dr.robots.map(([e, n])=> nouveauRobot(e, n)), dr);
    if (gagne){
      D.drapeaux[dr.drapeau] = true;
      await parle(dr.perdu);
      for (const [quoi, n] of Object.entries(dr.gain)){ donner(quoi, n); await parle('Tu reçois ' + nomObjet(quoi, n) + ' !'); }
      sauver();
      if (dr.ensuite) await dr.ensuite();
      majPersonnages();   // un dresseur de passage (Kael…) peut s'en aller
    }
    return;
  }
  /* parler peut être une liste de répliques, ou une petite scène (maman qui soigne, la professeure…) */
  const r = typeof def.parler === 'function' ? def.parler() : def.parler;
  if (r && typeof r.then === 'function') await r; else await parle(r);
}
function soignerEquipe(){ D.equipe.forEach(r=>{ if (estOeuf(r)) return; completerRobot(r); r.pv = stats(r).pvMax; r.pvAff = r.pv; r.statut = null; r.att.forEach(a=> r.pp[a] = ATTAQUES[a].pp); }); }
async function parlerMaman(){
  if (!D.equipe.length){ await parle(['Maman : Tu es enfin réveillé !', 'La professeure Cassis te cherchait. Son labo est juste à droite, en sortant.']); return; }
  const fatigues = D.equipe.some(r=> !estOeuf(r) && r.pv < stats(r).pvMax);
  if (!fatigues){ await parle(['Maman : Tes robots ont l\'air en pleine forme !', 'Fais attention à toi dans les hautes herbes.']); return; }
  await parle('Maman : Oh, tes robots sont tout abîmés ! Laisse-moi faire…');
  const f = document.getElementById('flash'); for (let i = 0; i < 3; i++){ f.style.opacity = '0.8'; await attendre(110); f.style.opacity = '0'; await attendre(110); }
  soignerEquipe(); sauver(); sfx('soin');
  await parle('Voilà ! Ils sont comme neufs.');
}
async function parlerCassis(){
  if (!D.equipe.length){ await parle(['Cassis : Ah, te voilà ! Je suis la professeure Cassis. J\'étudie les robots de la région.',
    'Sur la table, trois robots attendent un dresseur.', 'Duelliste (Orgueil), Kamikaze (Colère) ou Affamé (Gourmandise) : approche-toi et choisis !']); return; }
  const vus = new Set(D.equipe.filter(r=> !estOeuf(r)).map(r=> r.esp)).size;
  if (vus >= 4 && !D.drapeaux.cassisCadeau){
    D.drapeaux.cassisCadeau = true; donner('supercapsule', 3); donner('superhuile', 2); sauver();
    await parle(['Cassis : Quatre espèces différentes ! Tu progresses vite.', 'Tiens, 3 Super-Capsules et 2 Super-Huiles. Va voir plus loin, au nord du bois !']); return;
  }
  await parle(['Cassis : Ton équipe compte ' + D.equipe.length + ' robot' + (D.equipe.length > 1 ? 's' : '') + ', de ' + vus + ' espèce' + (vus > 1 ? 's' : '') + ' différente' + (vus > 1 ? 's' : '') + '.',
    'Affaiblis un robot sauvage avant de lancer une Capsule : il aura moins de force pour s\'en échapper.']);
}
async function choisirStarter(st){
  if (D.drapeaux.starter){
    if (D.drapeaux.starter === st.esp) return;
    await parle('Cassis garde ce robot pour un autre dresseur.'); return;
  }
  const e = ESPECES[st.esp];
  const r = await question('Choisir ' + e.nom + ', le robot ' + e.type + ' ?');
  if (r !== 0) return;
  D.drapeaux.starter = st.esp;
  const rob = nouveauRobot(st.esp, 5); rob.lien = 120; D.equipe.push(rob); noterVu(st.esp, true);
  donner('capsule', 5); donner('huile', 2); sauver();
  await parle(['Tu reçois ' + e.nom + ' !', 'Cassis : Excellent choix ! Tiens, prends aussi 5 Capsules et 2 Huiles.',
    'Les hautes herbes, au nord du bourg, sont pleines de robots sauvages. Bonne exploration !']);
}

/* ---------- Le menu principal (bouton MENU) ---------- */
function barreHtml(r){
  const m = stats(r).pvMax, k = Math.max(0, r.pv / m), cl = k > 0.5 ? '' : (k > 0.2 ? 'moyen' : 'bas');
  return '<div class="barre"><i class="' + cl + '" style="width:' + (k * 100).toFixed(1) + '%"></i></div>';
}
async function ouvrirMenuPrincipal(){
  await scene(async ()=>{
    for (;;){
      const h = new Date();
      const c = await demander(['ÉQUIPE', 'SAC', 'ROBODEX', 'CARTE', 'SON : ' + (SON.actif ? 'OUI' : 'NON'), 'NOUVELLE PARTIE', 'DÉPLACEMENT : ' + (modeTrace ? 'TRACÉ' : 'TOUCHER')].concat(peutInstaller() ? ['INSTALLER LE JEU'] : [], ['FERMER']), { haut:true,
        titre: String(h.getHours()).padStart(2, '0') + ':' + String(h.getMinutes()).padStart(2, '0') + (estNuit() ? ' · nuit' : ' · jour') });
      if (c === 0) await menuEquipe(false);
      else if (c === 1) await menuSac(false);
      else if (c === 2) await menuRobodex();
      else if (c === 3) await carteDresseur();
      else if (c === 4){ basculerSon(); if (SON.actif) musique(zone.musique, true); }
      else if (c === 5){ if (await question('Tout effacer et recommencer ?', ['Non', 'Oui']) === 1){ D = partieNeuve(); demarrerPartie(); return; } }
      else if (c === 7 && peutInstaller()){ await installerJeu(); }
      else if (c === 6){ basculerTrace(); await parle(modeTrace ? ['Déplacement au tracé : dessine le chemin du doigt, ton personnage le suit.', 'Un simple toucher marche toujours pour aller quelque part ou parler.'] : ['Déplacement au toucher : touche une case, ton personnage y va tout seul.']); }
      else return;
    }
  });
}

/* ---------- Robodex, carte du dresseur ---------- */
function noterVu(esp, attrape){ D.vus = D.vus || {}; D.capt = D.capt || {}; D.vus[esp] = true; if (attrape) D.capt[esp] = true; }
const ORDRE_DEX = [];   /* rempli par l_peches.js */
async function menuRobodex(){
  const vus = ORDRE_DEX.filter(e=> (D.vus || {})[e]).length, pris = ORDRE_DEX.filter(e=> (D.capt || {})[e]).length;
  const i = await demander(ORDRE_DEX.map((e, n)=>{
    const vu = (D.vus || {})[e], pr = (D.capt || {})[e];
    return { html: '<div class="ligneRobot"><img src="' + urlRobot(e) + '" style="' + (vu ? '' : 'filter:brightness(0);opacity:.35') + '"><div class="col">' +
      String(n + 1).padStart(3, '0') + ' ' + (vu ? ESPECES[e].nom : '?????') + (pr ? ' <small style="display:inline;color:#d84a3a">●</small>' : '') +
      '<small>' + (vu ? ESPECES[e].type : '') + '</small></div></div>', off: !vu };
  }), { large:true, haut:true, titre: 'Robodex · vus ' + vus + ' · attrapés ' + pris + ' / ' + ORDRE_DEX.length });
  if (i < 0) return;
  const e = ESPECES[ORDRE_DEX[i]];
  const ou = Object.values(ZONES).filter(z=> z.rencontres && (z.rencontres.liste.concat(z.rencontres.nuit || [])).some(l=> l[0] === ORDRE_DEX[i])).map(z=> z.nom + ((z.rencontres.nuit || []).some(l=> l[0] === ORDRE_DEX[i]) && !z.rencontres.liste.some(l=> l[0] === ORDRE_DEX[i]) ? ' (la nuit)' : ''));
  await parle([e.nom + ' — type ' + e.type + '.', ou.length ? 'On le trouve : ' + ou.join(', ') + '.' : (e.evo ? 'Il évolue au niveau ' + e.evo[1] + '.' : 'On ne le trouve pas dans les hautes herbes.')]);
}
async function carteDresseur(){
  const badges = [D.drapeaux.volta && 'Badge Frisson', D.drapeaux.marine && 'Badge Torpeur'].filter(Boolean).join(', ') || 'aucun';
  const pris = ORDRE_DEX.filter(e=> (D.capt || {})[e]).length;
  await parle(['CARTE DE DRESSEUR', 'Crédits : ' + (D.argent || 0) + ' · Robodex : ' + pris + ' attrapés.', 'Badges : ' + badges + '.']);
}

/* ---------- Les arbres à baies : une baie par jour ---------- */
function aujourdhui(){ const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
async function cueillirBaie(id){
  D.baies = D.baies || {};
  if (D.baies[id] === aujourdhui()){ await parle('Plus aucune baie mûre. Elles repoussent demain.'); return; }
  D.baies[id] = aujourdhui(); donner('baie', 1); sauver(); sfx('ramasse');
  await parle(['Tu secoues l\'arbre…', 'Une Baie tombe ! Tu la ramasses.']);
}

/* ---------- La réserve (au centre de soin) : au-delà de 6 robots, ils y vont ---------- */
async function gererReserve(){
  D.reserve = D.reserve || [];
  for (;;){
    const c = await demander(['Déposer un robot', 'Reprendre un robot', 'Fini'], { haut:true, titre:'Réserve · ' + D.reserve.length + ' robot' + (D.reserve.length > 1 ? 's' : '') });
    if (c === 0){
      if (D.equipe.length <= 1){ await parle('Il te faut au moins un robot avec toi.'); continue; }
      const i = await demander(D.equipe.map(r=> ({ html: ligneRobot(r), off: estOeuf(r) })), { large:true, haut:true, titre:'Déposer qui ?' });
      if (i >= 0){ const r = D.equipe.splice(i, 1)[0]; D.reserve.push(r); sauver(); await parle(nomR(r) + ' part dans la réserve.'); }
    } else if (c === 1){
      if (!D.reserve.length){ await parle('La réserve est vide.'); continue; }
      if (D.equipe.length >= 6){ await parle('Ton équipe est complète. Dépose d\'abord un robot.'); continue; }
      const i = await demander(D.reserve.map(r=> ({ html: ligneRobot(r) })), { large:true, haut:true, titre:'Reprendre qui ?' });
      if (i >= 0){ const r = D.reserve.splice(i, 1)[0]; completerRobot(r); r.pv = stats(r).pvMax; r.pvAff = r.pv; r.statut = null; r.att.forEach(a=> r.pp[a] = ATTAQUES[a].pp); D.equipe.push(r); sauver(); await parle(nomR(r) + ' rejoint ton équipe, en pleine forme.'); }
    } else return;
  }
}

/* une attaque en une ligne : pastille du péché, nom, puissance, et ce qu'elle fait */
function carteAttaque(id, pp, eff){
  const A = ATTAQUES[id];
  return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + COULEUR_TYPE[A.type] + '"></span>' + A.nom + (eff || '') +
    ' <small style="display:inline">' + A.type + (A.puis ? ' · ' + A.puis : ' · soutien') + (pp || '') + '</small><small>' + decrireAttaque(A) + '</small>';
}
/* ---------- Apprendre une attaque : s'il en a déjà 4, on choisit laquelle oublier ---------- */
async function apprendre(r, a){
  completerRobot(r);
  if (r.att.includes(a)) return;
  if (r.att.length < 4){ r.att.push(a); r.pp[a] = ATTAQUES[a].pp; await parle(nomR(r) + ' apprend ' + ATTAQUES[a].nom + ' !'); return; }
  const nouvelle = ATTAQUES[a];
  await parle([nomR(r) + ' veut apprendre ' + nouvelle.nom + '.', 'Mais il connaît déjà 4 attaques.']);
  const i = await demander(r.att.map(x=> ({ html: carteAttaque(x) })).concat([{ html:'<b>Garder mes 4 attaques</b><small>Nouvelle : ' + carteAttaque(a) + '</small>' }]),
    { large:true, haut:true, titre:'Pour ' + nouvelle.nom + ', oublier :', sansRetour:true });
  if (i < 0 || i >= 4){ await parle(nomR(r) + ' n\'apprend pas ' + nouvelle.nom + '.'); return; }
  const vieille = r.att[i]; r.att[i] = a; delete r.pp[vieille]; r.pp[a] = nouvelle.pp;
  await parle(['1, 2, et… hop !', nomR(r) + ' oublie ' + ATTAQUES[vieille].nom + ' et apprend ' + nouvelle.nom + ' !']);
}

/* ---------- Kael, le rival : il prend toujours le robot qui bat le tien ---------- */
const CONTRE = { duelliste:'kamikaze', kamikaze:'affame', affame:'duelliste' };
const EVOLUE = { duelliste:'capitaine', kamikaze:'berserk', affame:'glouton' };
function kaelPnj(x, y, dir){ const p = nouveauPerso(x, y, 'kael', dir); p.def = { id:'kael-scene' }; p.ox = x; p.oy = y; p.prochainPas = Infinity; return p; }
async function kaelArrive(x, y, versDir, pas){
  const k = kaelPnj(x, y, versDir); zone.pnjVivants.push(k); majPersonnages();
  for (let i = 0; i < pas; i++){ if (!avancer(k, versDir, false)) break; while (k.t < 1) await prochaineImage(); }
  return k;
}
function kaelPart(k){ zone.pnjVivants.splice(zone.pnjVivants.indexOf(k), 1); majPersonnages(); }
async function duelKael(etape, robots, avant, apresGagne, apresPerdu, gain){
  await parle(avant);
  const ok = await combattre(robots.map(([e, n])=> nouveauRobot(e, n)), { nom:'Kael', coul:'kael' });
  D.drapeaux['kael' + etape] = true;
  if (ok){ donner('argent', gain); await parle(apresGagne.concat(['Tu reçois ' + gain + ' crédits.'])); }
  else await parle(apresPerdu);
  sauver();
  return ok;
}
async function entreeBourg(venantDe){
  if (venantDe !== 'labo' || !D.drapeaux.starter || D.drapeaux.kael1) return;
  const mien = D.drapeaux.starter, sien = CONTRE[mien];
  const k = await kaelArrive(joueur.cx, joueur.cy + 4, 'haut', 3);
  joueur.dir = 'bas';
  await duelKael(1, [[sien, 5]],
    ['??? : Hé, toi ! C\'est toi qui viens d\'avoir un robot chez Cassis ?', 'Moi, c\'est Kael. J\'en ai pris un aussi… celui qui bat le tien. Montre-moi ce que tu vaux !'],
    ['Kael : Pff… Coup de chance. La prochaine fois, je t\'écrase.'], ['Kael : Ha ! Trop facile. Entraîne-toi, tu en as besoin.'], 300);
  if (zone.id === 'bourg'){ await parle('Kael s\'éloigne en courant vers le nord.'); kaelPart(k); }
}
async function entreeForet(){
  if (!D.drapeaux.kael1 || D.drapeaux.kael2 || D.drapeaux.gardien) return;
  const sien = CONTRE[D.drapeaux.starter] || 'duelliste';
  const k = await kaelArrive(joueur.cx, joueur.cy - 5, 'bas', 3);
  joueur.dir = 'haut';
  await duelKael(2, [['assecheur', 8], [sien, 9]],
    ['Kael : Encore toi ? Ce vieux robot couvert de mousse ne veut même pas bouger pour moi.', 'Il paraît qu\'il faut trois types de robots… Moi, je préfère la force. En garde !'],
    ['Kael : Grr… Ok, ok. Tu progresses.', 'Ce gardien… si tu le réveilles, je veux le voir.'], ['Kael : Tu vois ? La force, rien d\'autre.'], 600);
  if (zone.id === 'foret'){ kaelPart(k); }
}
async function entreeVille(){
  if (!D.drapeaux.volta || D.drapeaux.kael3) return;
  const sien = EVOLUE[CONTRE[D.drapeaux.starter] || 'duelliste'];
  const k = await kaelArrive(joueur.cx, joueur.cy - 5, 'bas', 3);
  joueur.dir = 'haut';
  await duelKael(3, [['endormeuse', 17], ['coffre_fort', 17], [sien, 19]],
    ['Kael : Alors c\'est vrai, tu as battu Volta…', 'Moi aussi, je veux ce badge. Mais d\'abord, je veux te battre, toi. Pour de vrai, cette fois !'],
    ['Kael : … Je n\'y crois pas.', 'Tu es vraiment fort. Un jour, on se reverra, et ce jour-là, je gagnerai.'], ['Kael : Enfin ! Je savais que j\'étais le meilleur.'], 1200);
  if (zone.id === 'ville'){ kaelPart(k); }
}

// un objet qui ne soigne, ne capture ni ne s'apprend : il sert à quelqu'un (une quête), pas à un robot
function sansEffet(ob){ return !(ob.soin || ob.rappel || ob.statut || ob.pp || ob.capture || ob.ct || ob.tenu || ob.boost); }
async function menuSac(enCombat){
  // en combat : seulement ce qui sert en combat (pas les CT, pas les objets rares)
  const ids = Object.keys(OBJETS).filter(k=> D.sac[k] > 0 && (!enCombat || !(OBJETS[k].ct || OBJETS[k].cle || tenuSeul(OBJETS[k]) || sansEffet(OBJETS[k]))));
  if (!ids.length){ await parle(enCombat ? 'Rien d\'utile dans ton sac.' : 'Ton sac est vide.'); return null; }
  const i = await demander(ids.map(k=> ({ html: OBJETS[k].nom + ' <small style="display:inline">× ' + D.sac[k] + '</small><small>' + OBJETS[k].aide + '</small>' })),
    { large:true, haut:true, titre:'Sac · ' + (D.argent || 0) + ' crédits' });
  if (i < 0) return null;
  const quoi = ids[i], ob = OBJETS[quoi];
  if (enCombat) return quoi;
  if (ob.capture){ await parle('Une Capsule se lance pendant un combat contre un robot sauvage.'); return null; }
  if (ob.ct){ await utiliserCT(quoi); return null; }
  if (ob.cle || sansEffet(ob)){ await parle(ob.aide); return null; }   // un objet à donner à quelqu'un (la ration) ne s'utilise pas sur un robot
  if (tenuSeul(ob)){ await donnerATenir(quoi); return null; }
  if (ob.tenu){ const u = await demander(['Utiliser', 'Faire tenir'], { haut:true, titre: ob.nom }); if (u < 0) return null; if (u === 1){ await donnerATenir(quoi, true); return null; } }
  const utile = (r)=> !estOeuf(r) && ob.rappel ? r.pv <= 0 : ob.statut ? (r.pv > 0 && !!r.statut) : ob.pp ? r.pv > 0 : (r.pv > 0 && r.pv < stats(r).pvMax);
  const j = await demander(D.equipe.map(r=> ({ html: ligneRobot(r), off: !utile(r) })), { large:true, haut:true, titre: ob.rappel ? 'Remettre debout qui ?' : 'Sur qui ?' });
  if (j < 0) return null;
  await utiliserSoin(D.equipe[j], quoi);
  return null;
}
/* Huile, Super-Huile, Rappel : un seul endroit pour tous les soins */
async function utiliserSoin(r, quoi){
  const ob = OBJETS[quoi], m = stats(r).pvMax, avant = r.pv;
  D.sac[quoi]--;
  if (ob.statut){ const st = r.statut; r.statut = null; sauver(); if (combat) combat.infosSales = true; await parle(nomR(r) + (st ? ' n\'est plus ' + NOMS_STATUTS[st] + '.' : ' va très bien.')); return; }
  if (ob.pp){ completerRobot(r); r.att.forEach(a=> r.pp[a] = Math.min(ATTAQUES[a].pp, r.pp[a] + ob.pp)); sauver(); await parle('Les attaques de ' + nomR(r) + ' retrouvent de l\'énergie.'); return; }
  if (ob.rappel) r.pv = Math.ceil(m / 2); else r.pv = Math.min(m, r.pv + ob.soin);
  if (!combat) r.pvAff = r.pv;
  sauver();
  if (combat && combat.joueur === r) await attendreBarres();
  await parle(ob.rappel ? nomR(r) + ' est de nouveau debout !' : nomR(r) + ' récupère ' + (r.pv - avant) + ' PV.');
}

/* ---------- Ville-Haute : centre de soin, boutique, le gardien du bois ---------- */
async function soignerAuCentre(){
  await parle('Iris : Bienvenue au Centre de soin !');
  const choix = await question('Que veux-tu faire ?', ['Soigner mes robots', 'Gérer la réserve', 'Rien, merci']);
  if (choix === 1){ await gererReserve(); return; }
  if (choix !== 0){ await parle('Iris : À bientôt !'); return; }
  await parle('Iris : Je m\'occupe de tes robots.');
  const f = document.getElementById('flash'); for (let i = 0; i < 3; i++){ f.style.opacity = '0.8'; await attendre(110); f.style.opacity = '0'; await attendre(110); }
  soignerEquipe(); D.soin = { zone:zone.id, x:4, y:5 }; sauver(); sfx('soin');
  await parle(['Voilà, ils sont en pleine forme !', 'Si tu perds un combat, tu reviendras ici.']);
}
async function ouvrirBoutique(liste){
  await parle('Marchand : Bienvenue ! Qu\'est-ce qui te ferait plaisir ?');
  for (;;){
    const ids = liste || ['capsule','supercapsule','huile','superhuile','totalsoin','ether','rappel'];
    const i = await demander(ids.map(k=> ({ html: OBJETS[k].nom + ' <small style="display:inline">· ' + PRIX[k] + ' crédits</small><small>' + OBJETS[k].aide + ' (tu en as ' + (D.sac[k] || 0) + ')</small>',
      off: (D.argent || 0) < PRIX[k] })), { large:true, haut:true, titre:'Boutique · tu as ' + (D.argent || 0) + ' crédits' });
    if (i < 0){ await parle('Marchand : À bientôt !'); return; }
    const k = ids[i];
    const combien = await demander(['× 1', '× 5', '× 10'].map((t, n)=> ({ t: t + ' : ' + PRIX[k] * [1, 5, 10][n] + ' crédits', off: (D.argent || 0) < PRIX[k] * [1, 5, 10][n] })), { haut:true, titre: OBJETS[k].nom });
    if (combien < 0) continue;
    const n = [1, 5, 10][combien];
    D.argent -= PRIX[k] * n; donner(k, n); sauver(); sfx('achat');
    await parle('Et voilà ' + nomObjet(k, n) + ' ! Merci !');
  }
}
async function reveillerGardien(){
  const types = new Set(D.equipe.filter(r=> !estOeuf(r)).map(r=> ESPECES[r.esp].type));
  if (types.size < 3){
    await parle(D.drapeaux.mira
      ? ['Le vieux robot couvert de mousse bloque le chemin du nord.', 'Son œil clignote plus fort quand tu t\'approches… Il attend quelque chose.']
      : ['Un vieux robot couvert de mousse bloque le chemin du nord.', 'Une petite lumière clignote dans son œil.']);
    return;
  }
  await parle(['Les robots de ton équipe se mettent à briller : trois péchés différents…', 'Le vieux gardien tremble. La mousse tombe de ses épaules !']);
  const f = document.getElementById('flash'); for (let i = 0; i < 4; i++){ f.style.opacity = '0.9'; await attendre(90); f.style.opacity = '0'; await attendre(90); }
  await parle('SYLVATEK, le gardien du bois, se réveille !');
  const g = nouveauRobot('geolier', 11);
  await combattre([g], null, { intro:'Le Geôlier, gardien du bois, te barre la route !' });
  if (g.pv <= 0 || D.equipe.includes(g)){
    D.drapeaux.gardien = true; sauver();
    await parle(D.equipe.includes(g)
      ? ['Le Geôlier a rejoint ton équipe !', 'Le chemin du nord est libre : Ville-Haute t\'attend.']
      : ['Le Geôlier s\'incline et s\'écarte du chemin.', 'Le chemin du nord est libre : Ville-Haute t\'attend.']);
  }
}

/* ---------- La pêche ---------- */
async function pecher(){
  sfx('peche');
  await parle('Tu lances ta ligne…');
  bulle.style.display = 'block'; suiteEl.style.visibility = 'hidden';
  const attente = 900 + Math.random() * 1600;
  for (let t = 0; t < attente; t += 300){ texteEl.textContent = '…'.repeat(1 + Math.floor(t / 300) % 3); await attendre(300); }
  bulle.style.display = 'none';
  if (Math.random() < 0.3){ await parle('Rien ne mord…'); return; }
  sfx('mord');
  await parle('Oh ! Ça mord !');
  const l = zone.peche, total = l.reduce((s, x)=> s + x[3], 0);
  let k = Math.random() * total, ch = l[0]; for (const x of l){ if ((k -= x[3]) < 0){ ch = x; break; } }
  const bonus = D.sac.supercanne ? 4 : 0;
  if (D.sac.supercanne && Math.random() < 0.35){ const fort = l.find(x=> x[0] === 'endormeur'); if (fort) ch = fort; }
  const r = nouveauRobot(ch[0], ch[1] + bonus + Math.floor(Math.random() * (ch[2] - ch[1] + 1)));
  if (Math.random() < 1 / 64) r.brillant = true;
  await combattre([r], null);
}

/* ---------- Les dresseurs qui regardent : « ! », ils viennent à toi, puis le duel ---------- */
let exclamation = null;
function dresseurQuiVoit(){
  for (const p of zone.pnjVivants){
    const def = p.def, dr = def && def.dresseur;
    if (!dr || !def.vue || D.drapeaux[dr.drapeau] || p.t < 1) continue;
    const [dx, dy] = DIRS[p.dir];
    for (let n = 1; n <= def.vue; n++){
      const x = p.cx + dx * n, y = p.cy + dy * n;
      if (x === joueur.cx && y === joueur.cy){ scene(()=> defiParRegard(p, n)); return true; }
      if ((estBloque(x, y) || padEn(x, y)) && !(x === joueur.cx && y === joueur.cy)) break;
    }
  }
  return false;
}
async function defiParRegard(p, distance){
  sfx('exclamation');
  exclamation = { p, jusqua: performance.now() + 700 };
  await attendre(750);
  let pas = 0;
  for (let i = 1; i < distance; i++){ if (!avancer(p, p.dir, false)) break; pas++; while (p.t < 1) await prochaineImage(); }
  joueur.dir = OPPOSE[p.dir];
  await parlerA(p);
  // il retourne à sa place : il ne doit jamais rester planté sur un passage (téléporteur, couloir)
  const d = p.dir, retour = OPPOSE[d];
  for (let i = 0; i < pas; i++){ if (!avancer(p, retour, false)) break; while (p.t < 1) await prochaineImage(); }
  p.dir = d;
  regardAVerifier = true;   // un second dresseur te voit peut-être déjà, sans que tu aies bougé
}
let regardAVerifier = false;
const poussieres = [];
