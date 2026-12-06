/* =====================================================================================
   COHÉRENCE (trouvé par le robot-joueur) : une personne n'est qu'à un endroit à la fois.
   ===================================================================================== */
// la Commandante Sable : à l'usine, puis à la Cime, puis à la Citadelle — jamais deux fois
(function(){
  const s1 = ZONES.usine.pnj.find(p=> p.id === 'sable'); s1.visible = ()=> !D.drapeaux.sable; s1.passant = true;
  const s2 = ZONES.hautecime.pnj.find(p=> p.id === 'sable2'); if (s2) s2.passant = true;
  const s3 = ZONES.citadelle2.pnj.find(p=> p.id === 'sable3'); s3.visible = ()=> !!D.drapeaux.sable2 && !D.drapeaux.sable3; s3.passant = true;
})();
// le capitaine Loïc voyage avec sa navette : il est au ponton d'où elle repart
(function(){
  const port = ZONES.port.pnj.find(p=> p.id === 'loic'), aurum = ZONES.aurum.pnj.find(p=> p.id === 'loicAurum');
  port.visible = ()=> !D.drapeaux.navetteAurum; aurum.visible = ()=> !!D.drapeaux.navetteAurum;
  const allerPort = port.parler, allerAurum = aurum.parler;
  port.parler = async ()=>{ const z = zone.id; await allerPort(); if (zone.id !== z){ D.drapeaux.navetteAurum = true; sauver(); majPersonnages(); } };
  aurum.parler = async ()=>{ const z = zone.id; await allerAurum(); if (zone.id !== z){ D.drapeaux.navetteAurum = false; sauver(); majPersonnages(); } };
})();
// parties déjà commencées : si on est à Aurum, la navette (et Loïc) y sont aussi
if (typeof deduireLieuxVus === 'function'){ const avant = deduireLieuxVus; deduireLieuxVus = function(){ avant(); if (D.drapeaux.navetteAurum === undefined && D.zone === 'aurum') D.drapeaux.navetteAurum = true; }; }
// BUG trouvé par le robot : la nouvelle arène de Volta (s_arenes) avait perdu la CS Éclate-Roc qu'il donne,
// et sans elle on reste bloqué devant le rocher de la Grotte Grondante.
(function(){
  const v = ZONES.arene.pnj.find(p=> p.id === 'volta').dresseur;
  v.gain.cs_eclateroc = 1;
  v.cadeauApres = async ()=>{ if (D.sac.cs_eclateroc) return; D.sac.cs_eclateroc = 1; sauver(); sfx('ramasse');
    await parle(['Volta : Ah, j\'oubliais ! Prends ceci.', 'Tu reçois la CS Éclate-Roc !', 'Apprends-la à un robot : il pourra briser les gros rochers, même hors combat.']); };
  if (!v.apres.some(l=> /Éclate-Roc/.test(l))) v.apres = v.apres.concat(['Éclate-Roc brise le rocher de la Grotte Grondante. Derrière, il y a la mer… et Port-Galet.']);
})();
// les parties où Volta est battu sans la CS : on la remet dans le sac
{ const avantCS = deduireLieuxVus; deduireLieuxVus = function(){ avantCS(); if (D.drapeaux.volta && !D.sac.cs_eclateroc) D.sac.cs_eclateroc = 1; }; }
// BUG trouvé par le robot : dans l'arène de Marine, les courants ne redescendent jamais.
// Une fois Marine battue, on restait coincé en haut. Un téléporteur s'allume alors près d'elle
// et ramène à l'entrée (dans les deux sens : on peut aussi remonter la saluer).
Object.defineProperty(ZONES.arene2, 'pads', { get: ()=> D.drapeaux.marine ? [[4, 3, 7, 13]] : [], configurable:true });
(function(){ const m = ZONES.arene2.pnj.find(p=> p.id === 'marine').dresseur; const avant = m.ensuite;
  m.ensuite = async ()=>{ if (avant) await avant(); await parle(['Marine : Le courant ne remonte jamais, tu sais.', 'Marine : Le téléporteur à côté de moi te ramène à l\'entrée.']); }; })();
// …et quand on perd un combat, on se réveille au dernier centre de soin : la navette (et Loïc) t'y a ramené.
// Sinon, perdu côté Port-Galet avec la navette restée à Aurum, on ne pouvait plus repartir.
const COTE_AURUM = (()=>{ const vu = new Set(['aurum']), file = ['aurum'];
  while (file.length){ const z = ZONES[file.shift()]; for (const s of (z.sorties || []).concat((z.batiments || []).map(b=> ({ vers:b.vers })))){ if (!ZONES[s.vers] || vu.has(s.vers)) continue; vu.add(s.vers); file.push(s.vers); } }
  return vu; })();
{ const defaiteAvantNavette = defaite;
  defaite = async function(){ await defaiteAvantNavette(); D.drapeaux.navetteAurum = COTE_AURUM.has(zone.id); sauver(); majPersonnages(); }; }
// au chargement : la navette est du côté où l'on se trouve
{ const avantCote = deduireLieuxVus; deduireLieuxVus = function(){ avantCote(); if (D.drapeaux.marine) D.drapeaux.navetteAurum = COTE_AURUM.has(D.zone); }; }
// à la fin, les champions montent au Sommet : ils n'y restent que le temps de la scène, puis retournent dans leur arène
(function(){
  const auSommet = ()=> !!D.drapeaux.fin && !D.drapeaux.kaelSommetQuitte;
  for (const [fin, zone, id] of [['tamsinFin', 'arene4', 'tamsin'], ['valereFin', 'arene6', 'valere'], ['celesteFin', 'arene5', 'celeste']]){
    const f = ZONES.citadelle3.pnj.find(p=> p.id === fin); if (f){ f.visible = auSommet; f.passant = true; }
    const a = (ZONES[zone] && ZONES[zone].pnj || []).find(p=> p.id === id); if (a){ const avant = a.visible; a.visible = ()=> !auSommet() && (!avant || avant()); }
  }
})();
// BUG (signalé par Christophe, confirmé par l'audit) : des dresseurs regardaient le mur, on pouvait les éviter sans combat.
// Chacun se tourne vers le côté où il voit le plus loin. On revérifie aussi les regards en arrivant dans une zone.
(function(){
  const fixe = (z, x, y)=> x < 0 || y < 0 || x >= z.L || y >= z.H || 'TF~#oPWwVvRKkYy%|Q '.includes((z.plan[y] || '')[x] || ' ');
  for (const z of Object.values(ZONES)){ if (!z.plan) continue;
    for (const p of (z.pnj || [])){ if (!p.dresseur || !p.vue || p.sentinelle) continue;
      const vise = (d)=>{ const [dx, dy] = DIRS[d]; let n = 0; for (let k = 1; k <= p.vue; k++){ if (fixe(z, p.x + dx * k, p.y + dy * k)) break; n++; } return n; };
      if (vise(p.dir || 'bas') >= Math.min(2, p.vue)) continue;
      const mieux = Object.keys(DIRS).sort((a, b)=> vise(b) - vise(a))[0];
      if (vise(mieux) > vise(p.dir || 'bas')) p.dir = mieux; } }
})();
{ const changerZoneRegard = changerZone; changerZone = async function(s){ await changerZoneRegard(s); regardAVerifier = true; }; }
ZONES.ville.pnj.find(p=> p.id === 'nina').dir = 'haut';   // elle regardait un lampadaire
