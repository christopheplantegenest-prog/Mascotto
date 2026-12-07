/* =====================================================================================
   LA PHASE SPATIALE — LOT 1
   Après la fin de l'histoire, la pilote Aya, à Aurum, confie un vaisseau au joueur.
   - Le vol : écran à part (au-dessus du jeu), joystick, laser sur la cible touchée, minage,
     pirates, carburant, carte de la galaxie, suivi du contrat en cours.
   - La station Halo-7 se visite à pied (guilde, marchand de minerai, boutique, infirmerie,
     bar, chasseur de primes). Les autres stations s'utilisent depuis le vaisseau.
   - On se pose sur la Colonie (retour à Aurum) et sur Halo IV (zone à explorer, ruines).
   La guilde et le commerce passent par le même panneau, en vol comme à pied.
   L'état est dans D.espace ; les crédits sont ceux du jeu (D.argent).
   ===================================================================================== */
const ESPACE = (()=>{

/* ---------- la galaxie ---------- */
const MINERAIS = {
  fer:     { nom:'Fer',     coul:'#d9a46a', roc:['#9a8470', '#3a2e26'] },
  cristal: { nom:'Cristal', coul:'#5ff3ff', roc:['#8d8aa0', '#2b2a3a'] },
  or:      { nom:'Or',      coul:'#ffd24a', roc:['#a89a6a', '#3a3220'] },
};
// sol : la zone où l'on arrive en se posant ou en s'amarrant (case et direction)
const SYSTEMES = [
  { id:'colonie', nom:'La Colonie', x:560, y:650, soleil:'#ffe6a0', planete:['#9fe08a', '#2f6a5a'], danger:1, min:{ fer:.7, cristal:.3 }, station:null,
    pose:{ zone:'aurum', x:14, y:16, dir:'bas' }, planeteNom:'La Colonie' },
  { id:'halo',   nom:'Halo',   x:500, y:520, soleil:'#ffcf6a', planete:['#7fd6c8', '#2f7d9a'], danger:1, min:{ fer:.6, cristal:.4 }, station:'Halo-7', achat:{ fer:110, cristal:160, or:300 },
    amarre:{ zone:'stationHalo', x:9, y:12, dir:'haut' }, pose:{ zone:'haloIV', x:5, y:18, dir:'haut' }, planeteNom:'Halo IV' },
  { id:'braise', nom:'Braise', x:670, y:420, soleil:'#ff7a3a', planete:['#ffb07a', '#8a3a22'], danger:2, min:{ fer:.55, or:.45 }, station:'Forge-Braise',  achat:{ fer:70,  cristal:270, or:250 } },
  { id:'givre',  nom:'Givre',  x:330, y:400, soleil:'#bfe6ff', planete:['#e8f6ff', '#5a86b0'], danger:1, min:{ cristal:.8, fer:.2 },  station:'Givre-Nord',    achat:{ fer:180, cristal:90,  or:380 } },
  { id:'kessra', nom:'Kessra', x:740, y:700, soleil:'#ffe08a', planete:['#c8e07a', '#4a6a2a'], danger:2, min:{ fer:.5, cristal:.5 },  station:'Marché Kessra', achat:{ fer:150, cristal:210, or:320 } },
  { id:'voile',  nom:'Voile',  x:470, y:250, soleil:'#d58aff', planete:['#e0b0ff', '#5a2a8a'], danger:2, min:{ cristal:.5, or:.5 },   station:'Observatoire',  achat:{ fer:200, cristal:140, or:270 } },
  { id:'nadir',  nom:'Nadir',  x:330, y:780, soleil:'#ffd0a0', planete:['#d8c8a8', '#6a5a3a'], danger:1, min:{ fer:.7, or:.3 },      station:'Nadir-Port',    achat:{ fer:100, cristal:230, or:350 } },
  { id:'ombre',  nom:'Ombre',  x:150, y:560, soleil:'#ff4a6a', planete:['#6a4a5a', '#1a0a14'], danger:3, min:{ or:.6, cristal:.4 },   station:'Repaire',       achat:{ fer:230, cristal:250, or:200 } },
  { id:'abysse', nom:'Abysse', x:860, y:290, soleil:'#7affd8', planete:['#4affc8', '#0a3a3a'], danger:3, min:{ or:.7, cristal:.3 },   station:null },
];
const SYS = id=> SYSTEMES.find(s=> s.id === id);
const PORTEE_SAUT = 270, MONDE = 5200, SOUTE_MAX = 30, PORTEE = 420;
const coutSaut = (a, b)=> Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 9);
const PIRATES_NOMMES = ['Vask le Borgne', 'Mira Dent-Noire', 'Le Collecteur', 'Orlo Sans-Feu', 'Képi Rouge', 'La Veuve'];
const rnd = (a, b)=> a + Math.random() * (b - a), pick = a=> a[Math.floor(Math.random() * a.length)];
const dist = (a, b)=> Math.hypot(a.x - b.x, a.y - b.y);

/* ---------- l'état gardé dans la sauvegarde ---------- */
function E(){
  if (!D.espace) D.espace = { carb:100, soute:{ fer:0, cristal:0, or:0 }, sys:'colonie', vus:['colonie'], missions:[], offres:{}, vol:null };
  return D.espace; }
const vu = id=> E().vus.includes(id);
const charge = ()=> { const s = E().soute; return s.fer + s.cristal + s.or; };
const argent = ()=> D.argent || 0;

/* ---------- l'écran du vol (et le panneau des stations) ---------- */
const style = document.createElement('style');
style.textContent = `
#espaceVol{position:fixed;inset:0;z-index:9000;display:none;background:#05070f;touch-action:none;-webkit-user-select:none;user-select:none;font-family:system-ui,sans-serif}
#espaceVol canvas{display:block;width:100vw;height:100vh}
#espaceVol .eb{position:fixed;border-radius:50%;border:3px solid #fff;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13px;box-shadow:0 4px 14px rgba(0,0,0,.6)}
#eViser{right:22px;bottom:34px;width:84px;height:84px;background:rgba(220,40,70,.85)}
#eViser.actif{background:#ff3d6a;transform:scale(.94)}
#eAmarrer{right:120px;bottom:40px;width:78px;height:78px;background:rgba(30,150,240,.95);display:none}
#eCarte{position:fixed;right:14px;top:142px;padding:9px 14px;border-radius:12px;border:2px solid #fff;background:rgba(5,10,20,.85);color:#fff;font-weight:800;font-size:13px}
#eInfo{position:fixed;left:50%;top:22%;transform:translateX(-50%);background:#fff;color:#111;padding:10px 16px;border-radius:16px;font-size:15px;font-weight:600;max-width:80vw;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.5);transition:opacity .5s;pointer-events:none;opacity:0}
#espacePanneau{position:fixed;inset:0;z-index:9100;display:none;align-items:flex-end;justify-content:center;background:linear-gradient(180deg,rgba(5,7,15,0) 25%,rgba(5,7,15,.88));padding-bottom:24px;font-family:system-ui,sans-serif}
#espacePanneau .bulle{background:#fff;color:#111;border-radius:18px;padding:14px 16px;width:min(90vw,380px);box-shadow:0 8px 30px rgba(0,0,0,.6);max-height:72vh;overflow:auto}
#espacePanneau h2{margin:0 0 8px;font-size:18px}
#espacePanneau .sous{color:#555;font-size:13px;margin:-4px 0 8px}
#espacePanneau .onglets{display:flex;gap:6px;margin-bottom:10px}
#espacePanneau .onglets button{flex:1;border:0;border-radius:10px;padding:9px;font-weight:800;font-size:14px;background:#e4e8ef;color:#333}
#espacePanneau .onglets button.on{background:#123;color:#fff}
#espacePanneau .rang{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #eee;font-size:15px}
#espacePanneau .rang .nom{flex:1}
#espacePanneau .rang small{display:block;color:#666;font-size:12px}
#espacePanneau .pastille{width:12px;height:12px;border-radius:3px;transform:rotate(45deg);flex:none}
#espacePanneau button.a{border:0;border-radius:10px;padding:9px 12px;font-size:14px;font-weight:800;color:#fff;background:#0c8a5a}
#espacePanneau button.a.o{background:#d77a12}#espacePanneau button.a.g{background:#334}#espacePanneau button.a.r{background:#c0283f}
#espacePanneau button:disabled{opacity:.35}
#espacePanneau .ligne{display:flex;gap:10px;margin-top:10px}#espacePanneau .ligne button{flex:1;padding:12px 6px;font-size:15px}`;
document.head.appendChild(style);
const racine = document.createElement('div'); racine.id = 'espaceVol';
racine.innerHTML = '<canvas></canvas><div class="eb" id="eViser">VISER</div><div class="eb" id="eAmarrer">AMARRER</div><button id="eCarte">CARTE</button><div id="eInfo"></div>';
const panneau = document.createElement('div'); panneau.id = 'espacePanneau'; panneau.innerHTML = '<div class="bulle"></div>';
document.body.appendChild(racine); document.body.appendChild(panneau);
const cv = racine.querySelector('canvas'), cx = cv.getContext('2d'), bulleP = panneau.querySelector('.bulle');
const btnViser = racine.querySelector('#eViser'), btnAmarrer = racine.querySelector('#eAmarrer'), btnCarte = racine.querySelector('#eCarte'), info = racine.querySelector('#eInfo');
let W = 0, H = 0;
function taille(){ const k = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; cx.setTransform(k, 0, 0, k, 0, 0); }
addEventListener('resize', ()=>{ if (actif) taille(); });
const ZOOM = ()=> Math.min(1, Math.max(.62, Math.min(W, H) / 620));
let infoT = 0;
function annonce(txt, s = 2.6){ info.innerHTML = txt; info.style.opacity = 1; infoT = s; }

/* ---------- le système courant ---------- */
const V = { x:0, y:0, vx:0, vy:0, a:-Math.PI / 2, boucl:100 };
let soleil, planete, station, rocs = [], cristaux = [], tirs = [], parts = [], pirates = [], cible = null;
function formeRoc(r){ const n = 9 + Math.floor(Math.random() * 5), p = [];
  for (let i = 0; i < n; i++){ const t = i / n * Math.PI * 2; p.push([Math.cos(t) * r * rnd(.72, 1.08), Math.sin(t) * r * rnd(.72, 1.08)]); } return p; }
function tirerMinerai(s){ let t = Math.random(); for (const [k, v] of Object.entries(s.min)){ if ((t -= v) <= 0) return k; } return 'fer'; }
function nouveauRoc(x, y, r, type){ rocs.push({ x, y, r, vx:rnd(-8, 8), vy:rnd(-8, 8), rot:rnd(0, 6), vr:rnd(-.3, .3), pv:r * 1.4, forme:formeRoc(r), type }); }
function nouveauPirate(nom){ const s = SYS(E().sys), d = s.danger, chef = !!nom, x = rnd(600, MONDE - 600), y = rnd(600, MONDE - 600);
  const p = { x, y, vx:0, vy:0, a:0, pvMax:(chef ? 150 : 60) * (1 + .3 * (d - 1)), vivant:true, reapp:0, cad:0, patrX:x, patrY:y, t:rnd(0, 9), nom:nom || null, degat:7 + d * 2 + (chef ? 4 : 0) };
  p.pv = p.pvMax; return p; }
function construireSysteme(id){
  const s = SYS(id), e = E(); e.sys = id; if (!vu(id)) e.vus.push(id);
  soleil = { x:rnd(400, 900), y:rnd(400, 900), r:180, coul:s.soleil };
  planete = { x:3700, y:3600, r:id === 'colonie' ? 420 : rnd(270, 360), ang:0, c:s.planete };
  station = s.station ? { x:2500, y:2400, r:120, ang:0, nom:s.station } : null;
  rocs = []; cristaux = []; tirs = []; parts = []; pirates = []; cible = null;
  const ceintures = [[rnd(3000, 4200), rnd(900, 1600)], [rnd(900, 1600), rnd(3000, 4200)]].concat(s.danger >= 3 ? [[rnd(800, 1500), rnd(900, 1500)]] : []);
  for (const [x0, y0] of ceintures){ const n = s.station ? 40 : 52; for (let i = 0; i < n; i++){ const t = rnd(0, 6.28), d = rnd(0, 520);
    nouveauRoc(x0 + Math.cos(t) * d * 1.5, y0 + Math.sin(t) * d, rnd(22, 62), tirerMinerai(s)); } }
  if (id !== 'colonie') for (let i = 0; i < s.danger; i++) pirates.push(nouveauPirate());
  for (const m of e.missions) if (m.type === 'prime' && m.sys === id && !m.fait){ const p = nouveauPirate(m.cible); p.mission = m; pirates.push(p); }
  for (const m of e.missions) if (m.type === 'explo' && m.sys === id && !m.fait){ m.fait = true; D.argent = argent() + m.prime; annonce(s.nom + ' cartographié : +' + m.prime + ' crédits', 3.5); }
  e.missions = e.missions.filter(m=> !m.fait);
}
// où l'on apparaît : devant la station, au-dessus de la planète, ou au milieu
function placer(ou){
  if (ou === 'station' && station){ V.x = station.x; V.y = station.y + station.r + 90; V.a = Math.PI / 2; }
  else if (ou === 'planete'){ V.x = planete.x - planete.r - 120; V.y = planete.y - planete.r * .3; V.a = Math.PI; }
  else { V.x = station ? station.x : 2600; V.y = station ? station.y + station.r + 90 : 2600; }
  V.vx = V.vy = 0; }

/* ---------- commandes ---------- */
const manche = { actif:false, id:null, ox:0, oy:0, dx:0, dy:0 };
function versMonde(sx, sy){ const z = ZOOM(); return { x:(sx - W / 2) / z + V.x, y:(sy - H / 2) / z + V.y }; }
function cibleSous(sx, sy){ const p = versMonde(sx, sy);
  for (const q of pirates) if (q.vivant && dist(q, p) < 48) return q;
  let best = null, bd = 1e9; for (const r of rocs){ const d = dist(r, p); if (d < r.r + 22 && d < bd){ bd = d; best = r; } } return best; }
let carteOuverte = false, saut = null, choixCarte = null;
function debutDoigt(id, x, y){
  if (panneauOuvert) return;
  if (carteOuverte){ toucherCarte(x, y); return; }
  const c = cibleSous(x, y); if (c){ cible = c; return; }
  if (!manche.actif){ manche.actif = true; manche.id = id; manche.ox = x; manche.oy = y; manche.dx = manche.dy = 0; } }
cv.addEventListener('touchstart', e=>{ for (const t of e.changedTouches) debutDoigt(t.identifier, t.clientX, t.clientY); e.preventDefault(); }, { passive:false });
cv.addEventListener('touchmove', e=>{ for (const t of e.changedTouches) if (t.identifier === manche.id){ manche.dx = t.clientX - manche.ox; manche.dy = t.clientY - manche.oy; } e.preventDefault(); }, { passive:false });
const finManche = e=>{ if (manche.id === 'm') return; if (![...e.touches].some(t=> t.identifier === manche.id)){ manche.actif = false; manche.id = null; manche.dx = manche.dy = 0; } };
cv.addEventListener('touchend', finManche); cv.addEventListener('touchcancel', finManche);
cv.addEventListener('mousedown', e=>{ if (panneauOuvert) return; if (carteOuverte){ toucherCarte(e.clientX, e.clientY); return; } const c = cibleSous(e.clientX, e.clientY); if (c){ cible = c; return; }
  manche.actif = true; manche.id = 'm'; manche.ox = e.clientX; manche.oy = e.clientY; manche.dx = manche.dy = 0; });
addEventListener('mousemove', e=>{ if (manche.id === 'm'){ manche.dx = e.clientX - manche.ox; manche.dy = e.clientY - manche.oy; } });
addEventListener('mouseup', ()=>{ if (manche.id === 'm'){ manche.actif = false; manche.id = null; manche.dx = manche.dy = 0; } });
function viserProche(){ let best = null, bd = PORTEE; for (const q of pirates) if (q.vivant && dist(q, V) < bd){ bd = dist(q, V); best = q; }
  if (!best) for (const r of rocs){ const d = dist(r, V) - r.r; if (d < bd){ bd = d; best = r; } } if (best) cible = best; }
const appui = v=> e=>{ btnViser.classList.toggle('actif', v); if (v) viserProche(); e.preventDefault(); };
btnViser.addEventListener('touchstart', appui(true), { passive:false }); btnViser.addEventListener('touchend', appui(false)); btnViser.addEventListener('mousedown', appui(true));
btnAmarrer.addEventListener('click', ()=> accoster());
btnCarte.addEventListener('click', ()=>{ if (saut || panneauOuvert) return; carteOuverte = !carteOuverte; choixCarte = null; fermerPanneau(); manche.actif = false; });

/* ---------- le panneau : commerce, guilde, saut ---------- */
let panneauOuvert = false, fermeturePanneau = null;
function ouvrirPanneau(html, clic){ panneauOuvert = true; bulleP.innerHTML = html; bulleP.onclick = clic; panneau.style.display = 'flex'; }
function fermerPanneau(){ if (!panneauOuvert) return; panneauOuvert = false; panneau.style.display = 'none'; bulleP.onclick = null; const f = fermeturePanneau; fermeturePanneau = null; if (f) f(); }
function genererOffres(id){
  const voisins = (()=>{ const vus = new Set([id]); let front = [id];
    for (let k = 0; k < 2; k++){ const n = []; for (const f of front) for (const s of SYSTEMES) if (!vus.has(s.id) && Math.hypot(s.x - SYS(f).x, s.y - SYS(f).y) <= PORTEE_SAUT){ vus.add(s.id); n.push(s.id); } front = n; }
    vus.delete(id); vus.delete('colonie'); return [...vus]; })();
  const l = [], avecStation = voisins.filter(x=> SYS(x).station);
  const sp = pick(voisins); if (sp) l.push({ type:'prime', sys:sp, cible:pick(PIRATES_NOMMES), prime:2500 + SYS(sp).danger * 1500 });
  const dst = pick(avecStation); if (dst){ const mi = pick(Object.keys(MINERAIS)), n = Math.floor(rnd(5, 11)); l.push({ type:'livraison', sys:dst, minerai:mi, n, prime:Math.round(n * SYS(dst).achat[mi] * 1.7) }); }
  const inconnus = voisins.filter(x=> !vu(x)), ex = pick(inconnus.length ? inconnus : voisins);
  if (ex) l.push({ type:'explo', sys:ex, prime:vu(ex) ? 900 : 1800 });
  E().offres[id] = l; }
function texteMission(m){ const s = SYS(m.sys), nomS = vu(m.sys) ? s.nom : 'système inconnu';
  if (m.type === 'prime') return ['Prime : ' + m.cible, 'Pirate recherché · ' + nomS];
  if (m.type === 'livraison') return ['Livrer ' + m.n + ' ' + MINERAIS[m.minerai].nom, 'À ' + s.station + ' · ' + nomS];
  return ['Exploration', 'Cartographier · ' + nomS]; }
// onglets : 'commerce', 'guilde' ; quand on est à pied, un seul onglet, et « Fermer » au lieu de « Repartir »
function panneauStation(sysId, onglets, aPied){
  const s = SYS(sysId), e = E(); let onglet = onglets[0];
  if (!e.offres[sysId]) genererOffres(sysId);
  const dessin = ()=>{ const prixPlein = Math.ceil(100 - e.carb) * 20;
    let h = '<h2>' + (aPied ? (onglet === 'guilde' ? 'Guilde des chasseurs' : 'Comptoir du minerai') : s.station) + '</h2><div class="sous">' + s.station + ' · <b>' + argent() + ' crédits</b> · soute ' + charge() + '/' + SOUTE_MAX + '</div>';
    if (onglets.length > 1) h += '<div class="onglets">' + onglets.map(o=> '<button data-o="' + o + '" class="' + (o === onglet ? 'on' : '') + '">' + (o === 'commerce' ? 'Commerce' : 'Guilde') + '</button>').join('') + '</div>';
    if (onglet === 'commerce'){
      for (const [k, m] of Object.entries(MINERAIS)){ const n = e.soute[k], p = s.achat[k], bon = p >= Math.max(...SYSTEMES.filter(x=> x.achat).map(x=> x.achat[k])) * .85;
        h += '<div class="rang"><span class="pastille" style="background:' + m.coul + '"></span><span class="nom">' + m.nom + ' × ' + n + '<small>' + p + ' crédits l\'unité' + (bon ? ' · bon prix ici' : '') + '</small></span><button class="a" data-vendre="' + k + '" ' + (n ? '' : 'disabled') + '>Vendre</button></div>'; }
      h += '<div class="ligne"><button class="a o" data-plein="1" ' + (prixPlein && argent() >= prixPlein ? '' : 'disabled') + '>Plein · ' + prixPlein + ' crédits</button></div>';
    } else {
      if (e.missions.length){ h += '<div class="sous" style="margin-top:4px">En cours</div>';
        e.missions.forEach((m, i)=>{ const [t, st] = texteMission(m), livrable = m.type === 'livraison' && m.sys === sysId && e.soute[m.minerai] >= m.n;
          h += '<div class="rang"><span class="nom">' + t + '<small>' + st + (m.type === 'livraison' ? ' · tu en as ' + e.soute[m.minerai] : '') + ' · ' + m.prime + ' crédits</small></span>' + (livrable ? '<button class="a" data-livrer="' + i + '">Livrer</button>' : '') + '</div>'; }); }
      const of = e.offres[sysId] || [];
      h += '<div class="sous" style="margin-top:10px">Contrats' + (e.missions.length >= 3 ? ' (3 en cours au maximum)' : '') + '</div>';
      if (!of.length) h += '<div class="rang"><span class="nom"><small>Plus de contrats pour l\'instant. Reviens plus tard.</small></span></div>';
      of.forEach((m, i)=>{ const [t, st] = texteMission(m); h += '<div class="rang"><span class="nom">' + t + '<small>' + st + ' · ' + m.prime + ' crédits</small></span><button class="a o" data-prendre="' + i + '" ' + (e.missions.length >= 3 ? 'disabled' : '') + '>Prendre</button></div>'; });
    }
    h += '<div class="ligne"><button class="a g" data-fin="1">' + (aPied ? 'Fermer' : 'Repartir') + '</button></div>';
    bulleP.innerHTML = h; };
  return new Promise(res=>{
    fermeturePanneau = res;
    ouvrirPanneau('', ev=>{ const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
      if (d.o) onglet = d.o;
      else if (d.vendre){ D.argent = argent() + e.soute[d.vendre] * s.achat[d.vendre]; e.soute[d.vendre] = 0; sfx('ramasse'); }
      else if (d.plein){ const p = Math.ceil(100 - e.carb) * 20; if (argent() >= p){ D.argent -= p; e.carb = 100; } }
      else if (d.prendre){ const m = e.offres[sysId].splice(+d.prendre, 1)[0]; e.missions.push(m); }
      else if (d.livrer){ const m = e.missions[+d.livrer]; e.soute[m.minerai] -= m.n; D.argent = argent() + m.prime; e.missions.splice(+d.livrer, 1); sfx('soin');
        if (!e.offres[sysId].length) genererOffres(sysId); }
      else if (d.fin){ sauver(); fermerPanneau(); return; }
      sauver(); dessin(); });
    dessin(); });
}

/* ---------- la carte de la galaxie ---------- */
function carteVersEcran(s){ const m = Math.min(W, H * .72) * .9, ox = (W - m) / 2, oy = Math.max(150, (H * .72 - m) / 2 + 60); return { x:ox + s.x / 1000 * m, y:oy + s.y / 1000 * m, m }; }
function toucherCarte(x, y){ let best = null, bd = 40; for (const s of SYSTEMES){ const p = carteVersEcran(s), d = Math.hypot(p.x - x, p.y - y); if (d < bd){ bd = d; best = s; } }
  if (best && best.id !== E().sys){ choixCarte = best; ouvrirSaut(); } }
function ouvrirSaut(){ const s = choixCarte, ici = SYS(E().sys), d = Math.hypot(s.x - ici.x, s.y - ici.y), c = coutSaut(s, ici), connu = vu(s.id);
  const loin = d > PORTEE_SAUT, manque = E().carb < c, ms = E().missions.filter(m=> m.sys === s.id).map(m=> texteMission(m)[0]);
  ouvrirPanneau('<h2>' + (connu ? s.nom : 'Système inconnu') + '</h2><div class="sous">' + (connu ? (s.station ? 'Station ' + s.station : 'Aucune station') + ' · danger ' + '▲'.repeat(s.danger) : 'Jamais visité') + (ms.length ? '<br>Contrat : ' + ms.join(', ') : '') + '</div>'
    + '<div class="rang"><span class="nom">Carburant du saut<small>' + (loin ? 'Trop loin : passe par un système plus proche' : manque ? 'Pas assez de carburant' : 'Il te restera ' + Math.floor(E().carb - c)) + '</small></span><b>' + c + '</b></div>'
    + '<div class="ligne"><button class="a g" data-non="1">Fermer</button><button class="a" data-oui="1" ' + (loin || manque ? 'disabled' : '') + '>Sauter</button></div>',
    ev=>{ const b = ev.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.non){ choixCarte = null; fermerPanneau(); }
      if (b.dataset.oui){ E().carb -= c; const vers = choixCarte.id; choixCarte = null; fermerPanneau(); carteOuverte = false; saut = { t:0, vers }; sfx('porte'); } }); }
function panneauPanne(){ ouvrirPanneau('<h2>En panne sèche</h2><div class="sous">Pas assez de carburant pour sauter, et aucune station ici.</div><div class="ligne"><button class="a g" data-non="1">Fermer</button><button class="a r" data-rem="1">Remorqueur · moitié des crédits</button></div>',
  ev=>{ const b = ev.target.closest('button'); if (!b) return; fermerPanneau(); if (b.dataset.rem){ carteOuverte = false; remorquer(); } }); }
function remorquer(msg){ D.argent = Math.floor(argent() / 2); E().carb = 40; construireSysteme('colonie'); placer('planete'); sauver();
  annonce(msg || 'Remorqué jusqu\'à la Colonie. Le remorqueur a pris la moitié de tes crédits.', 4); }

/* ---------- s'amarrer, se poser, décoller ---------- */
let actif = false, finVol = null, dernierSauve = 0;
function quitterVol(){ actif = false; racine.style.display = 'none'; fermerPanneau(); E().vol = null; mode = 'monde'; const f = finVol; finVol = null; if (f) f(); }
async function accoster(){
  if (panneauOuvert || saut) return;
  const s = SYS(E().sys);
  if (station && dist(V, station) < station.r + 130){
    if (s.amarre){ const a = s.amarre; quitterVol(); await changerZone({ vers:a.zone, ax:a.x, ay:a.y, dir:a.dir, porte:true }); return; }
    V.vx = V.vy = 0; V.boucl = 100; cible = null; await panneauStation(s.id, ['commerce', 'guilde'], false); placer('station'); return; }
  if (s.pose && dist(V, planete) < planete.r + 160){ const p = s.pose; quitterVol();
    if (p.zone === 'aurum') D.drapeaux.navetteAurum = true;
    await changerZone({ vers:p.zone, ax:p.x, ay:p.y, dir:p.dir, porte:true }); return; }
}
// décoller depuis le sol : on part de la station ou de la planète du système
function decoller(sysId, depuis){
  if (actif) return Promise.resolve();
  const e = E(); taille(); construireSysteme(sysId || e.sys); placer(depuis);
  e.vol = { sys:e.sys, x:V.x, y:V.y }; sauver();
  actif = true; racine.style.display = 'block'; mode = 'espace'; avant = performance.now(); infoT = 0; info.style.opacity = 0;
  if (!D.drapeaux.volVu){ D.drapeaux.volVu = true; annonce('Glisse le doigt pour piloter.<br>Touche un astéroïde ou un pirate pour tirer.', 6); }
  else annonce(SYS(e.sys).nom, 2);
  requestAnimationFrame(boucle);
  return new Promise(r=> finVol = r);
}
// reprise après un rechargement en plein vol
function reprendre(){ const v = E().vol; if (!v || actif) return; taille(); construireSysteme(v.sys); V.x = v.x; V.y = v.y; V.vx = V.vy = 0;
  actif = true; racine.style.display = 'block'; mode = 'espace'; avant = performance.now(); requestAnimationFrame(boucle); }

/* ---------- le suivi du contrat ---------- */
function objectif(){
  const e = E(), m = e.missions[0]; if (!m) return null; const ici = e.sys;
  if (m.sys !== ici) return { texte:(m.type === 'prime' ? 'Prime' : m.type === 'livraison' ? 'Livraison' : 'Exploration') + ' : saute vers ' + (vu(m.sys) ? SYS(m.sys).nom : 'le système marqué') + ' (CARTE)' };
  if (m.type === 'prime'){ const p = pirates.find(q=> q.mission === m && q.vivant); return { texte:'Abats ' + m.cible, vers:p }; }
  if (m.type === 'livraison'){ const n = e.soute[m.minerai]; return n >= m.n ? { texte:'Livre ton ' + MINERAIS[m.minerai].nom + ' à la station', vers:station } : { texte:'Mine du ' + MINERAIS[m.minerai].nom + ' : ' + n + '/' + m.n }; }
  return null; }

/* ---------- la boucle du vol ---------- */
let avant = 0, laserFin = null;
const cibleVivante = ()=> !!cible && (cible.pvMax !== undefined ? cible.vivant : rocs.includes(cible));
function etincelles(x, y, n, coul, v = 120, vie = .5){ for (let i = 0; i < n; i++){ const t = rnd(0, 6.28), s = rnd(.2, 1) * v; parts.push({ x, y, vx:Math.cos(t) * s, vy:Math.sin(t) * s, vie, v0:vie, coul, t:rnd(1.5, 3) }); } }
function explosion(x, y){ etincelles(x, y, 40, '#ffb347', 260, .9); etincelles(x, y, 24, '#fff', 160, .5); etincelles(x, y, 20, '#ff4d4d', 200, .8); }
function casserRoc(r){ rocs.splice(rocs.indexOf(r), 1); etincelles(r.x, r.y, 18, MINERAIS[r.type].coul, 180, .6);
  const n = Math.max(1, Math.round(r.r / 14));
  for (let i = 0; i < n; i++){ const t = rnd(0, 6.28), s = rnd(40, 120); cristaux.push({ x:r.x, y:r.y, vx:Math.cos(t) * s, vy:Math.sin(t) * s, t:0, type:r.type }); }
  if (r.r > 34) for (let k = 0; k < 2; k++) nouveauRoc(r.x + rnd(-12, 12), r.y + rnd(-12, 12), r.r * .55, r.type);
  let best = null, bd = 160; for (const q of rocs){ const d = dist(q, r); if (d < bd){ bd = d; best = q; } } cible = best; }
function mortPirate(p){ p.vivant = false; p.reapp = p.nom ? 1e9 : 40; explosion(p.x, p.y); cible = null; sfx('porte');
  const d = SYS(E().sys).danger, gain = 400 * d; D.argent = argent() + gain;
  if (p.mission){ D.argent += p.mission.prime; E().missions = E().missions.filter(m=> m !== p.mission); annonce(p.nom + ' est neutralisé : prime de ' + p.mission.prime + ' crédits', 3.5); }
  else annonce('Pirate abattu : +' + gain + ' crédits');
  for (let i = 0; i < 5; i++){ const t = rnd(0, 6.28), v = rnd(40, 120); cristaux.push({ x:p.x, y:p.y, vx:Math.cos(t) * v, vy:Math.sin(t) * v, t:0, type:pick(['fer', 'cristal', 'or']) }); }
  sauver(); }
function majPirate(p, dt){
  if (!p.vivant){ p.reapp -= dt; if (p.reapp <= 0) Object.assign(p, nouveauPirate()); return; }
  p.t += dt; const d = dist(p, V), alerte = p.nom ? 900 : 760; let tx, ty;
  if (d < alerte){ const ang = Math.atan2(p.y - V.y, p.x - V.x) + .6; tx = V.x + Math.cos(ang) * 280; ty = V.y + Math.sin(ang) * 280;
    p.cad -= dt; if (p.cad <= 0 && d < 620){ p.cad = p.nom ? .8 : 1.1; const a = Math.atan2(V.y - p.y, V.x - p.x) + rnd(-.08, .08);
      tirs.push({ x:p.x, y:p.y, vx:Math.cos(a) * 390, vy:Math.sin(a) * 390, vie:2, deg:p.degat }); } }
  else { tx = p.patrX + Math.cos(p.t * .3) * 380; ty = p.patrY + Math.sin(p.t * .3) * 240; }
  const ax = tx - p.x, ay = ty - p.y, l = Math.hypot(ax, ay) || 1; p.vx += ax / l * 300 * dt; p.vy += ay / l * 300 * dt;
  p.vx *= Math.exp(-1.2 * dt); p.vy *= Math.exp(-1.2 * dt); p.x += p.vx * dt; p.y += p.vy * dt;
  const va = d < alerte ? Math.atan2(V.y - p.y, V.x - p.x) : Math.atan2(p.vy, p.vx); let da = va - p.a; da = Math.atan2(Math.sin(da), Math.cos(da)); p.a += da * Math.min(1, 4 * dt);
  if (Math.random() < .5) parts.push({ x:p.x - Math.cos(p.a) * 18, y:p.y - Math.sin(p.a) * 18, vx:-Math.cos(p.a) * 120, vy:-Math.sin(p.a) * 120, vie:.25, v0:.25, coul:p.nom ? '#c86bff' : '#ff4d6d', t:2.5 }); }
function maj(dt){
  const e = E();
  if (infoT > 0){ infoT -= dt; if (infoT <= 0) info.style.opacity = 0; }
  if (station) station.ang += dt * .25; planete.ang += dt * .02;
  if (saut){ saut.t += dt; if (saut.t > 1.3 && !saut.fait){ saut.fait = true; construireSysteme(saut.vers); placer(); const s = SYS(saut.vers); annonce(s.nom + (s.station ? '' : ' · aucune station ici'), 2.5); sauver(); } if (saut.t > 1.9) saut = null; return; }
  if (carteOuverte || panneauOuvert) return;
  let mx = manche.actif ? manche.dx : 0, my = manche.actif ? manche.dy : 0;
  const m = Math.min(1, Math.hypot(mx, my) / 60), VMAX = e.carb > 0 ? 430 : 90; let pousse = 0, cvx = 0, cvy = 0;
  if (m > .12){ const c = Math.atan2(my, mx); pousse = m; cvx = Math.cos(c) * VMAX * m; cvy = Math.sin(c) * VMAX * m;
    let d = c - V.a; d = Math.atan2(Math.sin(d), Math.cos(d)); V.a += Math.max(-9 * dt, Math.min(9 * dt, d)); }
  else if (cibleVivante()){ const c = Math.atan2(cible.y - V.y, cible.x - V.x); let d = c - V.a; d = Math.atan2(Math.sin(d), Math.cos(d)); V.a += Math.max(-6 * dt, Math.min(6 * dt, d)); }
  const k = 1 - Math.exp(-(pousse > 0 ? 7 : 9) * dt); V.vx += (cvx - V.vx) * k; V.vy += (cvy - V.vy) * k;
  if (Math.hypot(V.vx, V.vy) < 4){ V.vx = 0; V.vy = 0; }
  if (pousse > 0){ e.carb = Math.max(0, e.carb - .9 * pousse * dt);
    if (Math.random() < .9) parts.push({ x:V.x - Math.cos(V.a) * 26, y:V.y - Math.sin(V.a) * 26, vx:-Math.cos(V.a + rnd(-.25, .25)) * rnd(140, 240) + V.vx, vy:-Math.sin(V.a + rnd(-.25, .25)) * rnd(140, 240) + V.vy, vie:.35, v0:.35, coul:Math.random() < .5 ? '#ffcf5a' : '#ff7a2a', t:rnd(2, 4) }); }
  const v = Math.hypot(V.vx, V.vy);
  V.x = Math.max(60, Math.min(MONDE - 60, V.x + V.vx * dt)); V.y = Math.max(60, Math.min(MONDE - 60, V.y + V.vy * dt));
  if (e.carb === 0 && pousse > 0 && infoT <= 0) annonce(station ? 'Plus de carburant : retourne à la station.' : 'Plus de carburant. Ouvre la CARTE pour appeler un remorqueur.');
  for (const r of rocs){ const d = dist(V, r); if (d < r.r + 16){ const nx = (V.x - r.x) / d, ny = (V.y - r.y) / d; V.x = r.x + nx * (r.r + 16); V.y = r.y + ny * (r.r + 16);
    const vn = V.vx * nx + V.vy * ny; if (vn < 0){ V.vx -= 1.3 * vn * nx; V.vy -= 1.3 * vn * ny; } } }
  // le laser tire tout seul sur la cible verrouillée, à portée
  laserFin = null; if (!cibleVivante()) cible = null;
  if (cible){ const rr = cible.pvMax !== undefined ? 22 : cible.r * .85, d = dist(V, cible);
    if (d - rr <= PORTEE){ laserFin = { x:cible.x - (cible.x - V.x) / d * rr, y:cible.y - (cible.y - V.y) / d * rr };
      if (Math.random() < .6) etincelles(laserFin.x, laserFin.y, 1, cible.pvMax !== undefined ? '#ff6b6b' : MINERAIS[cible.type].coul, 150, .35);
      if (cible.pvMax !== undefined){ cible.pv -= 34 * dt; if (cible.pv <= 0) mortPirate(cible); } else { cible.pv -= 42 * dt; if (cible.pv <= 0) casserRoc(cible); } } }
  for (const r of rocs){ r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt; }
  for (let i = cristaux.length - 1; i >= 0; i--){ const c = cristaux[i]; c.t += dt; const d = dist(c, V), place = charge() < SOUTE_MAX;
    if (d < 180 && place){ c.vx += (V.x - c.x) / d * 900 * dt; c.vy += (V.y - c.y) / d * 900 * dt; }
    c.vx *= Math.exp(-1.5 * dt); c.vy *= Math.exp(-1.5 * dt); c.x += c.vx * dt; c.y += c.vy * dt;
    if (d < 26 && place){ e.soute[c.type]++; cristaux.splice(i, 1); if (charge() === SOUTE_MAX) annonce('Soute pleine : va vendre dans une station.'); }
    else if (c.t > 45) cristaux.splice(i, 1); }
  for (const p of pirates) majPirate(p, dt);
  for (let i = tirs.length - 1; i >= 0; i--){ const t = tirs[i]; t.x += t.vx * dt; t.y += t.vy * dt; t.vie -= dt;
    if (dist(t, V) < 22){ V.boucl -= t.deg; etincelles(t.x, t.y, 8, '#ff5a5a', 140, .4); tirs.splice(i, 1); continue; } if (t.vie <= 0) tirs.splice(i, 1); }
  if (V.boucl <= 0){ explosion(V.x, V.y); V.boucl = 100; e.soute = { fer:0, cristal:0, or:0 }; V.vx = V.vy = 0;
    if (station){ placer('station'); annonce('Bouclier à plat. Remorqué à la station, cargaison perdue.', 3.5); }
    else remorquer('Bouclier à plat. Un remorqueur t\'a ramené à la Colonie, cargaison perdue.'); }
  V.boucl = Math.min(100, V.boucl + 2 * dt);
  for (let i = parts.length - 1; i >= 0; i--){ const p = parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= dt; if (p.vie <= 0) parts.splice(i, 1); }
  // le bouton d'amarrage (station) ou d'atterrissage (planète)
  const s = SYS(e.sys), presStation = station && dist(V, station) < station.r + 130, presPlanete = s.pose && dist(V, planete) < planete.r + 160;
  btnAmarrer.style.display = (presStation || presPlanete) && v < 170 ? 'flex' : 'none';
  btnAmarrer.textContent = presStation ? 'AMARRER' : 'SE POSER';
  // on garde la position de temps en temps
  const t = performance.now(); if (t - dernierSauve > 4000){ dernierSauve = t; e.vol = { sys:e.sys, x:V.x, y:V.y }; sauver(); }
}

/* ---------- dessin ---------- */
const couches = [{ f:.15, n:140, t:[.6, 1.2] }, { f:.35, n:110, t:[.9, 1.7] }, { f:.6, n:60, t:[1.3, 2.4] }]
  .map(c=> ({ f:c.f, e:Array.from({ length:c.n }, ()=> ({ x:Math.random(), y:Math.random(), t:rnd(c.t[0], c.t[1]), l:rnd(.4, 1) })) }));
const nebs = {};
function nebuleuse(s){ if (nebs[s.id]) return nebs[s.id]; const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), teinte = [s.soleil, s.planete[1], '#3a1a6a', '#14507a'];
  for (let i = 0; i < 5; i++){ const x = rnd(100, 900), y = rnd(100, 900), r = rnd(260, 460), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, teinte[i % 4] + '40'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); }
  return nebs[s.id] = c; }
function dVaisseau(x, y, a){ cx.save(); cx.translate(x, y); cx.rotate(a); cx.scale(1.35, 1.35); cx.shadowColor = '#5fd8ff'; cx.shadowBlur = 14;
  cx.fillStyle = '#e9f4ff'; cx.beginPath(); cx.moveTo(26, 0); cx.lineTo(-6, -9); cx.lineTo(-18, -20); cx.lineTo(-14, -6); cx.lineTo(-18, 0); cx.lineTo(-14, 6); cx.lineTo(-18, 20); cx.lineTo(-6, 9); cx.closePath(); cx.fill();
  cx.shadowBlur = 0; cx.fillStyle = '#2a9fd8'; cx.beginPath(); cx.moveTo(-6, -9); cx.lineTo(-18, -20); cx.lineTo(-12, -8); cx.closePath(); cx.fill(); cx.beginPath(); cx.moveTo(-6, 9); cx.lineTo(-18, 20); cx.lineTo(-12, 8); cx.closePath(); cx.fill();
  cx.fillStyle = '#0b2b44'; cx.beginPath(); cx.ellipse(8, 0, 7, 3.6, 0, 0, 6.28); cx.fill(); cx.fillStyle = '#7fe7ff'; cx.beginPath(); cx.ellipse(10, -1, 3, 1.4, 0, 0, 6.28); cx.fill(); cx.restore(); }
function dPirate(p){ cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); const c = p.nom ? '#c86bff' : '#ff3d5e'; cx.shadowColor = c; cx.shadowBlur = 16; if (p.nom) cx.scale(1.3, 1.3);
  cx.fillStyle = p.nom ? '#1e0f2b' : '#2b0f18'; cx.strokeStyle = c; cx.lineWidth = 2.5;
  cx.beginPath(); cx.moveTo(24, 0); cx.lineTo(4, -8); cx.lineTo(-4, -24); cx.lineTo(-16, -10); cx.lineTo(-12, 0); cx.lineTo(-16, 10); cx.lineTo(-4, 24); cx.lineTo(4, 8); cx.closePath(); cx.fill(); cx.stroke();
  cx.shadowBlur = 0; cx.fillStyle = '#ffd0e0'; cx.beginPath(); cx.arc(6, 0, 3.5, 0, 6.28); cx.fill(); cx.restore();
  cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(p.x - 26, p.y - 42, 52, 6); cx.fillStyle = c; cx.fillRect(p.x - 26, p.y - 42, 52 * Math.max(0, p.pv) / p.pvMax, 6);
  if (p.nom){ cx.font = '800 15px system-ui'; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.strokeStyle = '#000'; cx.lineWidth = 3; cx.strokeText(p.nom, p.x, p.y - 50); cx.fillText(p.nom, p.x, p.y - 50); } }
function dRoc(r){ const m = MINERAIS[r.type]; cx.save(); cx.translate(r.x, r.y); cx.rotate(r.rot);
  const g = cx.createRadialGradient(-r.r * .35, -r.r * .35, r.r * .1, 0, 0, r.r * 1.1); g.addColorStop(0, m.roc[0]); g.addColorStop(1, m.roc[1]);
  cx.fillStyle = g; cx.beginPath(); r.forme.forEach(([px, py], i)=> i ? cx.lineTo(px, py) : cx.moveTo(px, py)); cx.closePath(); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.12)'; cx.lineWidth = 1.5; cx.stroke();
  cx.shadowColor = m.coul; cx.shadowBlur = 10; cx.fillStyle = m.coul;
  for (let k = 0; k < 3; k++){ const t = k * 2.1 + .4, d = r.r * .45, X = Math.cos(t) * d, Y = Math.sin(t) * d; cx.beginPath(); cx.moveTo(X, Y - 5); cx.lineTo(X + 3, Y); cx.lineTo(X, Y + 5); cx.lineTo(X - 3, Y); cx.fill(); }
  cx.restore(); }
function dStation(s){ cx.save(); cx.translate(s.x, s.y);
  const g = cx.createRadialGradient(0, 0, 0, 0, 0, s.r * 2.2); g.addColorStop(0, 'rgba(80,170,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, s.r * 2.2, 0, 6.28); cx.fill();
  cx.rotate(s.ang); cx.lineWidth = 18; cx.strokeStyle = '#5d6b80'; cx.beginPath(); cx.arc(0, 0, s.r, 0, 6.28); cx.stroke(); cx.lineWidth = 6; cx.strokeStyle = '#c8d6e8'; cx.beginPath(); cx.arc(0, 0, s.r + 8, 0, 6.28); cx.stroke();
  for (let k = 0; k < 4; k++){ cx.rotate(Math.PI / 2); cx.fillStyle = '#7d8ba0'; cx.fillRect(-6, 0, 12, s.r); }
  for (let k = 0; k < 12; k++){ const t = k / 12 * 6.28, on = (Math.floor(performance.now() / 400) + k) % 3 === 0; cx.fillStyle = on ? '#7ff0ff' : '#24506a'; cx.beginPath(); cx.arc(Math.cos(t) * s.r, Math.sin(t) * s.r, 4, 0, 6.28); cx.fill(); }
  cx.rotate(-s.ang * 2); cx.fillStyle = '#dfe8f5'; cx.beginPath(); cx.arc(0, 0, 34, 0, 6.28); cx.fill(); cx.fillStyle = '#2a9fd8'; cx.beginPath(); cx.arc(0, 0, 16, 0, 6.28); cx.fill(); cx.restore();
  cx.font = '800 16px system-ui'; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.strokeStyle = '#000'; cx.lineWidth = 3; cx.strokeText(s.nom, s.x, s.y - s.r - 26); cx.fillText(s.nom, s.x, s.y - s.r - 26); }
function dPlanete(p, nom){ cx.save(); cx.translate(p.x, p.y);
  const halo = cx.createRadialGradient(0, 0, p.r * .9, 0, 0, p.r * 1.35); halo.addColorStop(0, p.c[0] + '55'); halo.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = halo; cx.beginPath(); cx.arc(0, 0, p.r * 1.35, 0, 6.28); cx.fill();
  const lx = soleil.x - p.x, ly = soleil.y - p.y, l = Math.hypot(lx, ly), g = cx.createRadialGradient(lx / l * p.r * .5, ly / l * p.r * .5, p.r * .1, 0, 0, p.r);
  g.addColorStop(0, p.c[0]); g.addColorStop(.55, p.c[1]); g.addColorStop(1, '#060a14'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, p.r, 0, 6.28); cx.fill();
  cx.save(); cx.clip(); cx.rotate(p.ang); cx.globalAlpha = .22; cx.fillStyle = '#fff'; for (let k = -3; k <= 3; k++){ cx.beginPath(); cx.ellipse(0, k * p.r * .28, p.r * 1.1, p.r * .05, 0, 0, 6.28); cx.fill(); } cx.restore();
  cx.rotate(-.35); cx.strokeStyle = 'rgba(220,200,160,.5)'; cx.lineWidth = 14; cx.beginPath(); cx.ellipse(0, 0, p.r * 1.7, p.r * .38, 0, Math.PI * 1.02, Math.PI * 1.98, true); cx.stroke(); cx.restore();
  if (nom){ cx.font = '800 16px system-ui'; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.strokeStyle = '#000'; cx.lineWidth = 3; cx.strokeText(nom, p.x, p.y - p.r - 30); cx.fillText(nom, p.x, p.y - p.r - 30); } }
function dSoleil(s){ const g = cx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4); g.addColorStop(0, '#fffbe8'); g.addColorStop(.12, s.coul); g.addColorStop(.3, s.coul + '55'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(s.x, s.y, s.r * 4, 0, 6.28); cx.fill(); }
function fleche(o, coul){ const z = ZOOM(), sx = (o.x - V.x) * z + W / 2, sy = (o.y - V.y) * z + H / 2, m = 34; if (sx > m && sx < W - m && sy > m && sy < H - m) return;
  const a = Math.atan2(sy - H / 2, sx - W / 2), rx = W / 2 - m, ry = H / 2 - m, k = Math.min(Math.abs(rx / Math.cos(a)), Math.abs(ry / Math.sin(a)));
  cx.save(); cx.translate(W / 2 + Math.cos(a) * k, H / 2 + Math.sin(a) * k); cx.rotate(a); cx.fillStyle = coul; cx.strokeStyle = '#000'; cx.lineWidth = 2;
  cx.beginPath(); cx.moveTo(14, 0); cx.lineTo(-8, -10); cx.lineTo(-3, 0); cx.lineTo(-8, 10); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); }
function hud(surCarte){ const e = E(), x = 14, y = 14;
  cx.textAlign = 'left'; cx.fillStyle = 'rgba(5,10,20,.8)'; cx.beginPath(); cx.roundRect(x - 6, y - 6, 210, 98, 12); cx.fill();
  const barre = (yy, val, coul, lab)=>{ cx.fillStyle = '#fff'; cx.font = '700 12px system-ui'; cx.fillText(lab, x, yy + 10); cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fillRect(x + 48, yy, 140, 12); cx.fillStyle = coul; cx.fillRect(x + 48, yy, 140 * val / 100, 12); };
  barre(y, e.carb, e.carb < 20 ? '#ff5a3d' : '#ffb21e', 'CARB'); barre(y + 20, V.boucl, '#4fd3ff', 'BOUCL');
  let xx = x; for (const [k, m] of Object.entries(MINERAIS)){ cx.fillStyle = m.coul; cx.beginPath(); cx.moveTo(xx + 5, y + 40); cx.lineTo(xx + 10, y + 48); cx.lineTo(xx + 5, y + 56); cx.lineTo(xx, y + 48); cx.fill();
    cx.fillStyle = '#fff'; cx.font = '800 14px system-ui'; cx.fillText(e.soute[k], xx + 14, y + 53); xx += 52; }
  cx.fillStyle = '#ffd65a'; cx.font = '800 15px system-ui'; cx.fillText(argent() + ' cr', x, y + 80);
  cx.fillStyle = '#b8c4d8'; cx.font = '700 13px system-ui'; cx.fillText(SYS(e.sys).nom, x + 110, y + 80);
  if (surCarte) return;
  const ob = objectif(); if (ob){ cx.font = '800 14px system-ui'; const w = cx.measureText(ob.texte).width + 24;
    cx.fillStyle = 'rgba(255,255,255,.95)'; cx.beginPath(); cx.roundRect(x - 6, y + 100, w, 30, 10); cx.fill(); cx.fillStyle = '#111'; cx.fillText(ob.texte, x + 6, y + 120); }
  const R = 56, mx = W - R - 14, my = R + 14; cx.fillStyle = 'rgba(5,10,20,.8)'; cx.beginPath(); cx.arc(mx, my, R + 4, 0, 6.28); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 2; cx.stroke();
  const pt = (o, r, c)=>{ cx.fillStyle = c; cx.beginPath(); cx.arc(mx + (o.x / MONDE - .5) * 2 * R * .95, my + (o.y / MONDE - .5) * 2 * R * .95, r, 0, 6.28); cx.fill(); };
  pt(soleil, 5, soleil.coul); pt(planete, 6, planete.c[0]); if (station) pt(station, 4, '#fff');
  for (const p of pirates) if (p.vivant) pt(p, p.nom ? 4 : 3, p.nom ? '#c86bff' : '#ff3d5e');
  for (const r of rocs){ cx.fillStyle = MINERAIS[r.type].coul + '99'; cx.fillRect(mx + (r.x / MONDE - .5) * 2 * R * .95, my + (r.y / MONDE - .5) * 2 * R * .95, 1.5, 1.5); }
  pt(V, 3.5, '#7dff7d'); }
function dCarte(){ cx.fillStyle = 'rgba(3,5,12,.96)'; cx.fillRect(0, 0, W, H);
  const e = E(), ici = SYS(e.sys), pi = carteVersEcran(ici), r = PORTEE_SAUT / 1000 * pi.m;
  cx.fillStyle = 'rgba(80,180,255,.07)'; cx.strokeStyle = 'rgba(120,200,255,.5)'; cx.setLineDash([6, 6]); cx.lineWidth = 1.5; cx.beginPath(); cx.arc(pi.x, pi.y, r, 0, 6.28); cx.fill(); cx.stroke(); cx.setLineDash([]);
  cx.strokeStyle = 'rgba(255,255,255,.12)'; cx.lineWidth = 1;
  for (const a of SYSTEMES) for (const b of SYSTEMES) if (a.id < b.id && Math.hypot(a.x - b.x, a.y - b.y) <= PORTEE_SAUT && (vu(a.id) || vu(b.id))){ const p = carteVersEcran(a), q = carteVersEcran(b); cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); }
  for (const s of SYSTEMES){ const p = carteVersEcran(s), connu = vu(s.id), g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 22);
    g.addColorStop(0, connu ? s.soleil : 'rgba(180,180,200,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, 22, 0, 6.28); cx.fill();
    cx.fillStyle = connu ? '#fff' : '#8890a0'; cx.beginPath(); cx.arc(p.x, p.y, 5, 0, 6.28); cx.fill();
    cx.font = '700 13px system-ui'; cx.textAlign = 'center'; cx.fillText(connu ? s.nom : '?', p.x, p.y + 24);
    e.missions.filter(m=> m.sys === s.id).forEach((m, i)=>{ cx.fillStyle = m.type === 'prime' ? '#ff3d5e' : m.type === 'livraison' ? '#ffb21e' : '#4fd3ff'; cx.beginPath(); cx.arc(p.x + 12 + i * 9, p.y - 12, 4.5, 0, 6.28); cx.fill(); });
    if (choixCarte === s){ cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(p.x, p.y, 14, 0, 6.28); cx.stroke(); } }
  const t = performance.now() / 300; cx.strokeStyle = '#7dff7d'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(pi.x, pi.y, 10 + Math.sin(t) * 2, 0, 6.28); cx.stroke();
  cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.font = '800 18px system-ui'; cx.fillText('Galaxie', W / 2, H - 70);
  cx.font = '600 13px system-ui'; cx.fillStyle = '#b8c4d8'; cx.fillText('Touche un système pour y sauter.', W / 2, H - 48); cx.textAlign = 'left';
  hud(true);
  // en panne sèche, loin d'une station : le remorqueur
  if (!station && !panneauOuvert && !SYSTEMES.some(o=> o.id !== ici.id && Math.hypot(o.x - ici.x, o.y - ici.y) <= PORTEE_SAUT && e.carb >= coutSaut(o, ici))) panneauPanne(); }
function dessiner(){
  if (carteOuverte){ dCarte(); return; }
  const e = E(), z = ZOOM(), s = SYS(e.sys);
  cx.fillStyle = '#05070f'; cx.fillRect(0, 0, W, H);
  const neb = nebuleuse(s), nf = .08, ns = Math.max(W, H) * 1.6, ox = -((V.x * nf) % ns + ns) % ns, oy = -((V.y * nf) % ns + ns) % ns;
  for (const [a, b] of [[0, 0], [ns, 0], [0, ns], [ns, ns]]) cx.drawImage(neb, ox + a, oy + b, ns, ns);
  const vit = saut ? Math.min(1, saut.t < 1.3 ? saut.t / 1.3 : (1.9 - saut.t) / .6) : 0;
  for (const c of couches) for (const st of c.e){ const sx = ((st.x * W * 3 - V.x * c.f) % W + W) % W, sy = ((st.y * H * 3 - V.y * c.f) % H + H) % H; cx.globalAlpha = st.l; cx.fillStyle = '#fff';
    if (vit > 0){ const l = vit * c.f * 480; cx.strokeStyle = '#cfe8ff'; cx.lineWidth = st.t; cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(sx + (sx - W / 2) / W * l, sy + (sy - H / 2) / H * l); cx.stroke(); }
    else cx.fillRect(sx, sy, st.t, st.t); }
  cx.globalAlpha = 1;
  cx.save(); cx.translate(W / 2, H / 2); cx.scale(z, z); cx.translate(-V.x, -V.y);
  dSoleil(soleil); dPlanete(planete, s.planeteNom || null); if (station) dStation(station);
  const vue = 900 / z; for (const r of rocs) if (Math.abs(r.x - V.x) < vue && Math.abs(r.y - V.y) < vue) dRoc(r);
  for (const c of cristaux){ cx.save(); cx.translate(c.x, c.y); cx.rotate(c.t * 2); cx.shadowColor = MINERAIS[c.type].coul; cx.shadowBlur = 12; cx.fillStyle = MINERAIS[c.type].coul; cx.beginPath(); cx.moveTo(0, -7); cx.lineTo(5, 0); cx.lineTo(0, 7); cx.lineTo(-5, 0); cx.fill(); cx.restore(); }
  for (const t of tirs){ cx.fillStyle = '#ff5a5a'; cx.shadowColor = '#ff2a2a'; cx.shadowBlur = 12; cx.beginPath(); cx.arc(t.x, t.y, 5, 0, 6.28); cx.fill(); } cx.shadowBlur = 0;
  for (const p of parts){ cx.globalAlpha = Math.max(0, p.vie / p.v0); cx.fillStyle = p.coul; cx.fillRect(p.x - p.t / 2, p.y - p.t / 2, p.t, p.t); } cx.globalAlpha = 1;
  for (const p of pirates) if (p.vivant) dPirate(p);
  if (cibleVivante()){ const rr = (cible.pvMax !== undefined ? 30 : cible.r) + 12, t = performance.now() / 500, loin = dist(V, cible) - rr + 12 > PORTEE;
    cx.strokeStyle = loin ? 'rgba(255,255,255,.7)' : '#ff3d6a'; cx.lineWidth = 3; for (let k = 0; k < 4; k++){ const a = t + k * Math.PI / 2; cx.beginPath(); cx.arc(cible.x, cible.y, rr, a, a + .8); cx.stroke(); } }
  if (laserFin){ const a = Math.atan2(laserFin.y - V.y, laserFin.x - V.x), nx = V.x + Math.cos(a) * 24, ny = V.y + Math.sin(a) * 24;
    cx.strokeStyle = 'rgba(255,60,110,.45)'; cx.lineWidth = 9; cx.beginPath(); cx.moveTo(nx, ny); cx.lineTo(laserFin.x, laserFin.y); cx.stroke();
    cx.strokeStyle = '#ffe0ea'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(nx, ny); cx.lineTo(laserFin.x, laserFin.y); cx.stroke(); }
  dVaisseau(V.x, V.y, V.a);
  if (V.boucl < 99){ cx.strokeStyle = 'rgba(79,211,255,' + (.15 + .25 * (1 - V.boucl / 100)) + ')'; cx.lineWidth = 3; cx.beginPath(); cx.arc(V.x, V.y, 32, 0, 6.28); cx.stroke(); }
  cx.restore();
  if (station) fleche(station, '#ffffff'); if (s.pose) fleche(planete, s.planete[0]);
  for (const p of pirates) if (p.vivant && (p.nom || dist(p, V) < 1600)) fleche(p, p.nom ? '#c86bff' : '#ff3d5e');
  const ob = objectif(); if (ob && ob.vers && (ob.vers !== station)) fleche(ob.vers, '#ffffff');
  if (manche.actif && manche.id !== 'm'){ cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(manche.ox, manche.oy, 60, 0, 6.28); cx.stroke();
    const l = Math.min(60, Math.hypot(manche.dx, manche.dy)), a = Math.atan2(manche.dy, manche.dx); cx.fillStyle = 'rgba(255,255,255,.85)'; cx.beginPath(); cx.arc(manche.ox + Math.cos(a) * l, manche.oy + Math.sin(a) * l, 24, 0, 6.28); cx.fill(); }
  hud(); }
function boucle(t){
  if (!actif) return;
  const dt = Math.min(.05, (t - avant) / 1000); avant = t;
  try { maj(dt); dessiner(); btnCarte.textContent = carteOuverte ? 'FERMER' : 'CARTE'; btnViser.style.display = carteOuverte ? 'none' : 'flex'; if (carteOuverte) btnAmarrer.style.display = 'none'; }
  catch (err){ console.error(err); }
  requestAnimationFrame(boucle); }

return { decoller, reprendre, panneauStation, E, SYS, get actif(){ return actif; }, _t:{ V, get rocs(){ return rocs; }, get pirates(){ return pirates; }, get station(){ return station; }, get planete(){ return planete; }, accoster, cibler:(c)=> cible = c, construireSysteme, placer, get carte(){ return carteOuverte; }, set carte(v){ carteOuverte = v; }, toucherCarte, carteVersEcran } };
})();

/* =====================================================================================
   AU SOL : la pilote d'Aurum, la station Halo-7, la planète Halo IV
   ===================================================================================== */
// la pilote Aya, au ponton des navettes d'Aurum, après la fin de l'histoire
ZONES.aurum.pnj.push({ id:'pilote', x:15, y:17, coul:'aviatrice', dir:'gauche', visible: ()=> !!D.drapeaux.fin, parler: async ()=>{
  if (!D.drapeaux.vaisseau){
    await parle(['Aya : C\'est toi qui as éteint la Couronne ? Les champions m\'ont parlé de toi.',
      'Aya : Le Consortium a laissé ses navettes au sol. Moi, je les pilotais. Celle-ci, la plus rapide, la Libellule, ils ont voté pour te la confier.',
      'Aya : Là-haut, il y a toute une galaxie. Des stations, des pirates, des mineurs, des planètes que personne n\'a revues depuis l\'arrivée des colons.',
      'Aya : Commence par Halo, le système voisin. Sa station, Halo-7, a une guilde de chasseurs : on y trouve toujours du travail.',
      'Tu reçois la Libellule !']);
    D.drapeaux.vaisseau = true; sauver(); sfx('soin'); }
  const e = ESPACE.E(), plein = e.carb < 100;
  const c = await question('Aya : On décolle ?', ['Décoller', plein ? 'Faire le plein' : 'Pas maintenant'].concat(plein ? ['Pas maintenant'] : []));
  if (plein && c === 1){ e.carb = 100; sauver(); await parle('Aya : Le plein est offert par la colonie. Bon vol !'); return; }
  if (c !== 0) return;
  await parle('Aya : Moteurs chauds. Bon vol !');
  await ESPACE.decoller('colonie', 'planete');
} });
// Kael, au Sommet, parle du spatioport
{ const k = ZONES.citadelle3.pnj.find(p=> p.id === 'kaelSommet'), avant = k.parler;
  k.parler = ()=> D.drapeaux.fin && !D.drapeaux.vaisseau
    ? ['Kael : C\'est fini. Bizarre, hein ? J\'ai l\'impression qu\'on vient juste de commencer.', 'Kael : Au fait, la pilote du Consortium te cherche. Elle attend au ponton des navettes, à Aurum.']
    : (typeof avant === 'function' ? avant() : avant); }

/* ---------- Halo-7 : la station, à pied ---------- */
async function soignerStation(){
  await parle('Infirmière : Bienvenue à l\'infirmerie de Halo-7. Je m\'occupe de tes robots.');
  const f = document.getElementById('flash'); for (let i = 0; i < 3; i++){ f.style.opacity = '0.8'; await attendre(110); f.style.opacity = '0'; await attendre(110); }
  soignerEquipe(); D.soin = { zone:'stationHalo', x:3, y:11 }; sauver(); sfx('soin');
  await parle('Voilà, ils sont en pleine forme. Bon voyage, pilote.');
}
ZONES.stationHalo = {
  nom:'Station Halo-7', bord:' ', musique:'ville', fond:'tour',
  plan:[ 'K'.repeat(20), 'k'.repeat(20), ...Array(11).fill(':'.repeat(20)), ':'.repeat(9) + 'xx' + ':'.repeat(9) ],
  sorties:[],
  meubles:[
    { d:'comptoir', x:2, y:4, l:3, h:1, action: ()=> ESPACE.panneauStation('halo', ['guilde'], true) },
    { d:'holo', x:0, y:2, l:1, h:1, anime:true, lire:['Tableau de la guilde : « Recherchés, morts ou vifs. Surtout morts. »'] },
    { d:'comptoir', x:15, y:4, l:3, h:1, action: ()=> ESPACE.panneauStation('halo', ['commerce'], true) },
    { d:'machine', x:19, y:2, l:1, h:2, anime:true },
    { d:'comptoir', x:15, y:10, l:3, h:1, action: ()=> ouvrirBoutique(['supercapsule', 'hypercapsule', 'superhuile', 'totalsoin', 'ether', 'rappel', 'restes'].filter(k=> OBJETS[k])) },
    { d:'comptoirSoin', x:2, y:10, l:3, h:1, action: soignerStation },
    { d:'table', x:8, y:5, l:1, h:1, lire:['Une table de bar. Quelqu\'un y a gravé : « Abysse = or. Et la mort. »'] },
    { d:'table', x:11, y:5, l:1, h:1 },
    { d:'plante', x:7, y:12, l:1, h:1 }, { d:'plante', x:12, y:12, l:1, h:1 },
    { d:'tele', x:9, y:2, l:2, h:1, anime:true, lire:['« Prochain départ : Givre, Braise, Voile. Vérifiez votre carburant avant le saut. »'] },
    { d:'porteVerre', x:9, y:13, l:2, h:1, action: async ()=>{ if (await question('Retourner à la Libellule ?', ['Décoller', 'Rester']) === 0) await ESPACE.decoller('halo', 'station'); } },
  ],
  pnj:[
    { id:'guildeHalo', x:3, y:3, coul:'hector', dir:'bas', parler:['Approche du comptoir : la guilde a toujours des contrats.'] },
    { id:'minerai', x:16, y:3, coul:'marchand', dir:'bas', parler:['Je rachète le minerai. Fer, cristal, or : chaque station a ses prix.'] },
    { id:'vendeuseHalo', x:16, y:9, coul:'leo', dir:'bas', parler:['Capsules et soins, au prix de la station.'] },
    { id:'infirmiereHalo', x:3, y:9, coul:'iris', dir:'bas', parler:['Approche du comptoir, je soigne tes robots.'] },
    { id:'barHalo1', x:8, y:4, coul:'rando', dir:'bas', bouge:[1, 1], parler:['Tu viens de la Colonie ? Vous êtes restés coupés du reste pendant cent ans.', 'Ici, on vous croyait morts de froid. Content de s\'être trompé.'] },
    { id:'barHalo2', x:12, y:6, coul:'nageur', dir:'gauche', parler:['Ombre, c\'est le repaire des pirates. Ils ont même une station, et ils y vendent.', 'Mais l\'or y paie mal : ils en ont déjà trop.'] },
    { id:'barHalo3', x:10, y:7, coul:'gaston', dir:'haut', parler: ()=> D.drapeaux.haloRuines
      ? ['Tu as vu les ruines de Halo IV ? Alors c\'est vrai… les colons se sont arrêtés là, avant ta planète.']
      : ['Sur Halo IV, en bas, il y a des ruines plus vieilles que la station.', 'Personne ne sait qui les a construites. Les robots qui vivent là-bas sont… différents.'] },
    { id:'chasseurHalo', x:13, y:9, coul:'pyro', dir:'gauche', dresseur:{ nom:'Chasseur de primes Dax', drapeau:'dax',
        avant:['Dax : Un nouveau ? La guilde n\'aime pas les touristes.', 'Dax : Montre-moi tes robots. Si tu perds, tu me laisses tes contrats.'],
        perdu:['Dax : … D\'accord. Tu n\'es pas un touriste.'], gain:{ argent:9000, totalsoin:2 },
        apres:['Dax : Les primes violettes sont les pires : des chefs pirates, plus coriaces. Vise-les de loin.'],
        robots:[['capitaine', 54], ['detrousseur', 54], ['artilleur', 55], ['sentence', 56]] } },
  ],
};

/* ---------- Halo IV : la planète, ses ruines, ses robots ---------- */
const PLAN_HALO4 = (()=>{ const L = 30, p = ['R'.repeat(L)];
  for (let y = 1; y < 21; y++){ let l = 'R' + 'n'.repeat(L - 2) + 'R'; p.push(l); }
  p.push('R'.repeat(L));
  const pose = (x, y, c)=>{ p[y] = p[y].slice(0, x) + c + p[y].slice(x + 1); };
  // des prairies de givre (où vivent les robots) et des plaques de glace
  for (let y = 2; y <= 7; y++) for (let x = 3; x <= 10; x++) pose(x, y, '¨');
  for (let y = 12; y <= 18; y++) for (let x = 20; x <= 27; x++) pose(x, y, '¨');
  for (let y = 9; y <= 12; y++) for (let x = 3; x <= 7; x++) pose(x, y, '*');
  for (let y = 3; y <= 6; y++) for (let x = 22; x <= 26; x++) pose(x, y, '*');
  // les ruines : une enceinte de piliers, ouverte au sud
  for (let x = 12; x <= 18; x++){ pose(x, 8, '|'); }
  for (let y = 9; y <= 13; y++){ pose(12, y, '|'); pose(18, y, '|'); }
  pose(13, 13, '|'); pose(17, 13, '|');
  for (let y = 9; y <= 12; y++) for (let x = 13; x <= 17; x++) pose(x, y, ':');
  // des rochers
  [[2, 15], [9, 19], [27, 9], [16, 3], [6, 14]].forEach(([x, y])=> pose(x, y, 'o'));
  return p; })();
ZONES.haloIV = {
  nom:'Halo IV', bord:'R', exterieur:true, musique:'route', fond:'neige',
  plan: PLAN_HALO4, sorties:[],
  accessoires:[ ['rocher', 25, 19], ['rocher', 2, 3], ['sapin', 27, 2], ['sapin', 26, 11] ],
  meubles:[
    { d:'epave', x:3, y:17, l:3, h:1, action: async ()=>{ if (await question('Remonter dans la Libellule ?', ['Décoller', 'Rester']) === 0) await ESPACE.decoller('halo', 'planete'); } },
    { d:'statue', x:15, y:9, l:1, h:1, lire: ()=>{ D.drapeaux.haloRuines = true; sauver();
        return ['Une stèle couverte de givre. On y devine une carte : neuf soleils, et une flèche vers le plus petit.',
          'En dessous, gravé dans la langue des colons : « Halo IV n\'a pas voulu de nous. Nous repartons vers le froid. Que nos enfants nous pardonnent. »',
          'Ta colonie. Ils se sont arrêtés ici, avant elle.']; } },
    { d:'machine', x:13, y:9, l:1, h:2, anime:true, lire:['Une machine des colons. Elle ronronne encore, après cent ans.'] },
    { d:'cuve', x:17, y:9, l:1, h:2, lire:['Une cuve vide. Sur la vitre, l\'empreinte d\'une petite main de robot.'] },
  ],
  objets:[ { id:'h4-a', x:14, y:11, quoi:'totalsoin', n:3 }, { id:'h4-b', x:26, y:5, quoi:'rappel', n:2 }, { id:'h4-c', x:4, y:10, quoi:'ether', n:3 } ],
  rencontres:{ taux:0.12, liste:[['detrousseur', 50, 54, 22], ['capitaine', 50, 54, 18], ['amante', 50, 54, 18], ['affame', 50, 54, 18], ['sentence', 52, 55, 14], ['envouteuse', 52, 55, 10]] },
  pnj:[
    { id:'xeno', x:20, y:10, coul:'rando', dir:'gauche', bouge:[2, 1], parler: ()=> D.drapeaux.haloRuines
        ? ['Xénologue : Tu as lu la stèle ? Neuf soleils… Ta colonie n\'était pas le but du voyage, seulement le dernier arrêt.', 'Xénologue : Les autres systèmes doivent garder d\'autres traces.']
        : ['Xénologue : J\'étudie les robots d\'ici. Aucun n\'existe ailleurs.', 'Xénologue : Et les ruines, au centre… va voir la stèle.'] },
  ],
};

/* ---------- reprendre un vol interrompu (rechargement en plein vol) ---------- */
{ const avantVol = deduireLieuxVus;
  deduireLieuxVus = function(...a){ const r = avantVol.apply(this, a);
    if (D.espace && D.espace.vol){ const attendreJeu = ()=>{ if (typeof partieLancee !== 'undefined' && partieLancee && mode === 'monde' && !occupe) ESPACE.reprendre(); else setTimeout(attendreJeu, 300); }; setTimeout(attendreJeu, 300); }
    return r; }; }
