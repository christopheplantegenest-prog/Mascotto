
/* ---------- Le son : bruitages et musiques synthétisés (Web Audio, rien à télécharger) ----------
   Le son démarre au premier toucher (les téléphones l'exigent). MENU → SON pour le couper. */
const SON = { ctx:null, maitre:null, busMusique:null, piste:null, minuterie:null, actif:true, aJouer:null };
try { SON.actif = localStorage.getItem('explorateur-son') !== 'non'; } catch(e){}
function audio(){
  if (!SON.ctx){
    try {
      SON.ctx = new (window.AudioContext || window.webkitAudioContext)();
      SON.maitre = SON.ctx.createGain(); SON.maitre.gain.value = SON.actif ? 0.32 : 0; SON.maitre.connect(SON.ctx.destination);
      SON.busMusique = SON.ctx.createGain(); SON.busMusique.gain.value = 0.55; SON.busMusique.connect(SON.maitre);
    } catch(e){ return null; }
  }
  if (SON.ctx.state === 'suspended') SON.ctx.resume();
  return SON.ctx;
}
/* le premier toucher réveille le son ; la musique repart dès que c'est fait (pas au toucher suivant) */
function reveillerSon(){
  const c = audio(); if (!c) return;
  const relancer = ()=>{ const p = SON.aJouer || SON.piste; SON.aJouer = null; if (p) musique(p, true); };
  if (c.state === 'running'){ if (SON.aJouer) relancer(); return; }
  c.resume().then(relancer).catch(()=>{});
}
['pointerdown', 'pointerup', 'touchend', 'click'].forEach(ev=> document.addEventListener(ev, reveillerSon, { capture:true }));
/* un seul son à la fois : on rend le son au téléphone quand le mini-jeu se ferme (sinon, après plusieurs ouvertures, plus de son) */
window.addEventListener('pagehide', ()=>{ try { if (SON.ctx) SON.ctx.close(); } catch(e){} });
document.addEventListener('keydown', reveillerSon, { capture:true });
document.addEventListener('visibilitychange', ()=>{ if (!document.hidden && SON.ctx && SON.ctx.state !== 'running') SON.ctx.resume().then(()=>{ if (SON.piste) musique(SON.piste, true); }).catch(()=>{}); });
function basculerSon(){
  SON.actif = !SON.actif;
  try { localStorage.setItem('explorateur-son', SON.actif ? 'oui' : 'non'); } catch(e){}
  if (SON.maitre) SON.maitre.gain.value = SON.actif ? 0.32 : 0;
  if (!SON.actif && SON.minuterie){ clearInterval(SON.minuterie); SON.minuterie = null; }
  if (typeof lecteur !== 'undefined') lecteur.muted = !SON.actif;
}
const FREQ = (n)=>{ // « C4 », « F#5 », « Bb3 »
  const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) return 0;
  const base = { C:-9, D:-7, E:-5, F:-4, G:-2, A:0, B:2 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, (base + (parseInt(m[3]) - 4) * 12) / 12);
};
function bip(freq, t, duree, type, vol, dest, glisse){
  const c = SON.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
  if (glisse) o.frequency.exponentialRampToValueAtTime(Math.max(20, glisse), t + duree);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.setValueAtTime(vol, t + duree * 0.7); g.gain.linearRampToValueAtTime(0, t + duree);
  o.connect(g); g.connect(dest || SON.maitre); o.start(t); o.stop(t + duree + 0.02);
}
let tamponBruit = null;
function bruit(t, duree, vol, coupe, dest){
  const c = SON.ctx;
  if (!tamponBruit){ tamponBruit = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = tamponBruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = tamponBruit; f.type = 'lowpass'; f.frequency.value = coupe || 3000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + duree);
  s.connect(f); f.connect(g); g.connect(dest || SON.maitre); s.start(t); s.stop(t + duree + 0.02);
}
const arpege = (notes, t, pas, type, vol)=> notes.forEach((n, i)=> bip(FREQ(n), t + i * pas, pas * 1.1, type, vol));
const BRUITAGES = {
  texte: (t)=> bip(1320, t, 0.025, 'square', 0.025),
  menu:  (t)=> bip(1760, t, 0.04, 'square', 0.05),
  choix: (t)=>{ bip(1320, t, 0.04, 'square', 0.06); bip(1760, t + 0.045, 0.06, 'square', 0.06); },
  retour:(t)=>{ bip(1320, t, 0.04, 'square', 0.05); bip(880, t + 0.045, 0.06, 'square', 0.05); },
  bloque:(t)=> bip(140, t, 0.08, 'square', 0.06),
  porte: (t)=>{ bruit(t, 0.12, 0.25, 900); bip(220, t + 0.05, 0.12, 'triangle', 0.15, null, 160); },
  ramasse:(t)=> arpege(['C5','E5','G5','C6'], t, 0.07, 'square', 0.07),
  rencontre:(t)=>{ for (let i = 0; i < 6; i++) bip(i % 2 ? 660 : 990, t + i * 0.06, 0.05, 'square', 0.07); },
  coup:  (t)=>{ bruit(t, 0.18, 0.5, 2200); bip(160, t, 0.12, 'square', 0.12, null, 60); },
  coupFort:(t)=>{ bruit(t, 0.3, 0.6, 4000); bip(220, t, 0.2, 'sawtooth', 0.14, null, 50); bip(880, t, 0.08, 'square', 0.06, null, 220); },
  coupFaible:(t)=>{ bruit(t, 0.1, 0.3, 1200); },
  soutien:(t)=> arpege(['C5','E5','G5','C6','E6'], t, 0.05, 'triangle', 0.1),
  baisse:(t)=> arpege(['E6','C6','G5','E5','C5'], t, 0.05, 'triangle', 0.1),
  statut:(t)=>{ for (let i = 0; i < 4; i++) bip(400 + i * 60, t + i * 0.07, 0.06, 'square', 0.06, null, 300); },
  ko:    (t)=> bip(880, t, 0.6, 'square', 0.1, null, 80),
  lancer:(t)=> bip(300, t, 0.35, 'triangle', 0.15, null, 1200),
  secousse:(t)=>{ bruit(t, 0.06, 0.25, 1500); bip(200, t, 0.05, 'square', 0.06); },
  capture:(t)=> arpege(['G4','C5','E5','G5','E5','G5','C6'], t, 0.09, 'square', 0.08),
  niveau:(t)=> arpege(['C5','E5','G5','C6','G5','C6'], t, 0.08, 'square', 0.08),
  soin:  (t)=> arpege(['E5','G5','E5','C5','D5','E5','G5','C6'], t, 0.12, 'triangle', 0.13),
  evolution:(t)=>{ for (let i = 0; i < 16; i++) bip(400 + i * 40, t + i * 0.09, 0.08, 'triangle', 0.08); },
  achat: (t)=> arpege(['B5','E6'], t, 0.07, 'square', 0.07),
  exclamation:(t)=>{ bip(1200, t, 0.06, 'square', 0.08); bip(1500, t + 0.07, 0.12, 'square', 0.08); },
  peche: (t)=>{ bruit(t, 0.25, 0.3, 600); },
  mord:  (t)=>{ bip(1400, t, 0.05, 'square', 0.08); bip(1400, t + 0.1, 0.05, 'square', 0.08); },
  brillant:(t)=>{ for (let i = 0; i < 5; i++) bip(2000 + i * 300, t + i * 0.05, 0.05, 'triangle', 0.06); },
};
let dernierTexte = 0;
function sfx(nom){
  if (!SON.actif) return;
  const c = audio(); if (!c || c.state !== 'running') return;
  if (nom === 'texte'){ const n = performance.now(); if (n - dernierTexte < 55) return; dernierTexte = n; }
  try { BRUITAGES[nom](c.currentTime + 0.005); } catch(e){}
}

/* ---------- Les musiques : mélodie + basse + rythme, en boucle ----------
   Écriture : « E5 2 » = note mi5 sur 2 croches ; « - 1 » = silence d'une croche. */
function pisteDe(txt){ return txt.trim().split(/\s+/).reduce((l, x, i, a)=>{ if (i % 2 === 0) l.push([x, parseFloat(a[i + 1])]); return l; }, []); }
const MUSIQUES = {
  bourg: { tempo:112, lead:'square', basse:'triangle',
    m: pisteDe('E5 2 G5 2 A5 2 G5 2 E5 3 D5 1 C5 2 D5 2 E5 2 G5 2 D5 4 - 2 G4 2 C5 2 E5 2 D5 2 C5 2 A4 3 C5 1 D5 2 E5 2 C5 4 - 2 E5 2 G5 2 A5 2 C6 2 B5 2 A5 2 G5 2 E5 2 F5 2 E5 2 D5 2 E5 2 C5 6 - 2'),
    b: pisteDe('C3 4 G3 4 A2 4 E3 4 F2 4 C3 4 G2 4 G3 4 C3 4 G3 4 A2 4 E3 4 F2 4 G2 4 C3 8') },
  route: { tempo:138, lead:'square', basse:'triangle',
    m: pisteDe('G4 1 C5 1 E5 2 G5 2 E5 1 G5 1 A5 2 G5 2 E5 2 C5 2 D5 2 E5 1 D5 1 C5 2 A4 2 G4 4 A4 1 C5 1 F5 2 A5 2 G5 2 F5 2 E5 2 D5 2 E5 2 G5 2 C6 4 - 4'),
    b: pisteDe('C3 2 C3 2 G2 2 G2 2 A2 2 A2 2 E2 2 E2 2 F2 2 F2 2 C3 2 C3 2 G2 2 G2 2 G2 2 G2 2 F2 2 F2 2 F2 2 F2 2 C3 2 C3 2 G2 2 G2 2 C3 4 G2 4') },
  foret: { tempo:92, lead:'triangle', basse:'triangle',
    m: pisteDe('A4 2 C5 2 E5 4 D5 2 C5 2 B4 4 A4 2 B4 2 C5 2 E5 2 D5 6 - 2 F5 2 E5 2 D5 2 C5 2 B4 2 C5 2 D5 4 E5 2 C5 2 B4 2 G4 2 A4 6 - 2'),
    b: pisteDe('A2 8 E2 8 F2 8 G2 8 D2 8 E2 8 F2 4 G2 4 A2 8') },
  ville: { tempo:124, lead:'square', basse:'triangle',
    m: pisteDe('C5 1 D5 1 E5 2 E5 1 F5 1 G5 2 G5 1 A5 1 G5 2 E5 2 C5 2 D5 1 E5 1 F5 2 F5 1 E5 1 D5 2 B4 2 G4 2 - 2 C5 1 D5 1 E5 2 G5 2 C6 2 B5 1 A5 1 G5 2 E5 2 F5 2 D5 2 C5 4 - 2'),
    b: pisteDe('C3 2 G3 2 C3 2 G3 2 C3 2 G3 2 A2 2 E3 2 F2 2 C3 2 F2 2 C3 2 G2 2 D3 2 G2 2 D3 2 C3 2 G3 2 E3 2 G3 2 F2 2 C3 2 G2 2 B2 2 C3 4 G2 4') },
  maison: { tempo:100, lead:'triangle', basse:'triangle',
    m: pisteDe('C5 2 E5 2 G5 2 E5 2 F5 2 A5 2 G5 4 E5 2 C5 2 D5 2 B4 2 C5 6 - 2'),
    b: pisteDe('C3 4 C3 4 F2 4 C3 4 C3 4 G2 4 C3 8') },
  centre: { tempo:96, lead:'triangle', basse:'triangle',
    m: pisteDe('E5 2 C5 2 G4 2 C5 2 D5 2 E5 2 D5 4 C5 2 E5 2 G5 2 E5 2 D5 4 - 4'),
    b: pisteDe('C3 4 E3 4 G2 4 G2 4 C3 4 E3 4 G2 8') },
  grotte: { tempo:84, lead:'triangle', basse:'triangle',
    m: pisteDe('E4 2 - 2 G4 2 - 2 F#4 2 - 2 D4 4 E4 2 - 2 B4 2 A4 2 G4 6 - 2'),
    b: pisteDe('E2 8 D2 8 E2 8 B1 8') },
  combat: { tempo:168, lead:'square', basse:'sawtooth', rythme:true,
    m: pisteDe('A4 1 A4 1 E5 1 A4 1 G5 1 A4 1 F5 1 E5 1 A4 1 A4 1 E5 1 A4 1 C6 1 B5 1 A5 1 G5 1 F5 2 E5 2 D5 2 C5 2 D5 2 E5 2 F5 2 G#5 2'),
    b: pisteDe('A2 1 A3 1 A2 1 A3 1 A2 1 A3 1 A2 1 A3 1 G2 1 G3 1 G2 1 G3 1 G2 1 G3 1 G2 1 G3 1 F2 1 F3 1 F2 1 F3 1 F2 1 F3 1 F2 1 F3 1 E2 1 E3 1 E2 1 E3 1 E2 1 E3 1 E2 1 E3 1') },
  dresseur: { tempo:176, lead:'square', basse:'sawtooth', rythme:true,
    m: pisteDe('D5 1 F5 1 A5 1 D6 1 C6 1 A5 1 F5 1 A5 1 Bb5 2 A5 2 G5 2 F5 2 E5 1 G5 1 Bb5 1 E6 1 D6 1 Bb5 1 G5 1 Bb5 1 A5 4 C#6 4'),
    b: pisteDe('D2 1 D3 1 D2 1 D3 1 D2 1 D3 1 D2 1 D3 1 Bb1 1 Bb2 1 Bb1 1 Bb2 1 Bb1 1 Bb2 1 Bb1 1 Bb2 1 C2 1 C3 1 C2 1 C3 1 C2 1 C3 1 C2 1 C3 1 A1 1 A2 1 A1 1 A2 1 A1 1 A2 1 A1 1 A2 1') },
  victoire: { tempo:150, lead:'square', basse:'triangle', unique:true,
    m: pisteDe('G5 1 G5 1 G5 1 G5 3 D#5 3 F5 3 G5 2 F5 1 G5 6'),
    b: pisteDe('C3 3 C3 3 G#2 3 A#2 3 C3 8') },
};
function musique(nom, force){
  if (!force && SON.piste === nom) return;
  SON.piste = nom;
  if (SON.minuterie){ clearInterval(SON.minuterie); SON.minuterie = null; }
  if (!nom || !SON.actif) return;   // son coupé : aucune minuterie qui tourne pour rien
  const c = audio();
  if (!c || c.state !== 'running'){ SON.aJouer = nom; return; }
  const P = MUSIQUES[nom]; if (!P) return;
  const nuit = typeof estNuit === 'function' && estNuit() && ['bourg','route','ville'].includes(nom);
  const croche = 60 / (P.tempo * (nuit ? 0.85 : 1)) / 2;
  const voix = [{ notes:P.m, i:0, t:c.currentTime + 0.1, type: nuit ? 'triangle' : P.lead, vol:0.09 },
                { notes:P.b, i:0, t:c.currentTime + 0.1, type:P.basse, vol:0.1 }];
  if (P.rythme) voix.push({ notes:Array.from({ length:16 }, (_, i)=> [i % 4 === 0 ? 'K' : i % 4 === 2 ? 'S' : 'H', 1]), i:0, t:c.currentTime + 0.1, rythme:true });
  const piste = nom;
  SON.minuterie = setInterval(()=>{
    if (SON.piste !== piste) return;
    const fin = c.currentTime + 0.6;   // on prévoit large : moins de réveils, pas de craquements quand le jeu est chargé
    for (const v of voix){
      while (v.t < fin){
        if (v.i >= v.notes.length){ if (P.unique){ clearInterval(SON.minuterie); SON.minuterie = null; return; } v.i = 0; }
        const [n, d] = v.notes[v.i++], duree = d * croche;
        if (v.rythme){ if (n === 'K') bip(110, v.t, 0.09, 'sine', 0.25, SON.busMusique, 40); else if (n === 'S') bruit(v.t, 0.08, 0.12, 3500, SON.busMusique); else bruit(v.t, 0.03, 0.05, 8000, SON.busMusique); }
        else if (n !== '-') bip(FREQ(n), v.t, duree * 0.92, v.type, v.vol, SON.busMusique);
        v.t += duree;
      }
    }
  }, 180);
}
