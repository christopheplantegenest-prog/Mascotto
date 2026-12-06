
/* =====================================================================================
   LA MUSIQUE : synthés spatiaux, plus adultes (nappes, arpèges, basses, écho et réverbération)
   Toujours synthétisée en direct (rien à télécharger). Chaque piste = une suite d'accords,
   une nappe, un arpège, une basse, une batterie éventuelle et un motif mélodique.
   ===================================================================================== */
const PISTES = {
  // Le bourg : une colonie au petit matin, calme et un peu mélancolique
  bourg:   { tempo:84,  mesures:2, accords:[['D3','F3','A3','E4'], ['A#2','D3','F3','A3'], ['F3','A3','C4','E4'], ['C3','E3','G3','D4']],
             nappe:0.05, arpege:{ motif:[0, 2, 1, 3, 2, 1], vol:0.035, octave:1, forme:'triangle' }, basse:{ motif:[1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0], vol:0.08 },
             melodie:{ graine:3, vol:0.04, densite:0.25 } },
  // Les routes : on avance, une pulsation régulière sous un ciel immense
  route:   { tempo:104, mesures:1, accords:[['A2','C3','E3','B3'], ['F2','A2','C3','G3'], ['C3','E3','G3','D4'], ['G2','B2','D3','A3']],
             nappe:0.04, arpege:{ motif:[0, 1, 2, 3, 2, 1, 0, 2], vol:0.03, octave:2, forme:'square', filtre:1800 },
             basse:{ motif:[1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,1], vol:0.07 }, batterie:{ grosse:[1,0,0,0, 0,0,0,0, 1,0,1,0, 0,0,0,0], caisse:[0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0], charley:[0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0], vol:0.6 },
             melodie:{ graine:11, vol:0.045, densite:0.4 } },
  // Le bois : mystère, notes cristallines qui tombent comme des spores
  foret:   { tempo:72,  mesures:2, accords:[['E3','G3','B3','F#4'], ['C3','E3','G3','B3'], ['A2','C3','E3','B3'], ['B2','D#3','F#3','A3']],
             nappe:0.05, arpege:{ motif:[3, 1, 2, 0, 2, 3], vol:0.03, octave:2, forme:'sine', clairsemé:0.45 }, basse:{ motif:[1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0], vol:0.07 } },
  // Les villes : synthwave nocturne, des néons et du monde
  ville:   { tempo:96,  mesures:1, accords:[['F2','G#2','C3','D#3'], ['C#2','F2','G#2','C3'], ['G#2','C3','D#3','G3'], ['D#2','G2','A#2','D3']],
             nappe:0.045, arpege:{ motif:[0, 1, 2, 3, 2, 1, 2, 3], vol:0.03, octave:2, forme:'sawtooth', filtre:1400 },
             basse:{ motif:[1,0,1,1, 0,1,1,0, 1,0,1,1, 0,1,0,1], vol:0.075 }, batterie:{ grosse:[1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0], caisse:[0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0], charley:[0,1,0,1, 0,1,0,1, 0,1,0,1, 0,1,0,1], vol:0.55 },
             melodie:{ graine:23, vol:0.04, densite:0.35 } },
  // À la maison : une nappe chaude, presque rien
  maison:  { tempo:66,  mesures:2, accords:[['C3','E3','G3','B3'], ['A2','C3','E3','G3'], ['F2','A2','C3','E3'], ['G2','B2','D3','F#3']],
             nappe:0.055, arpege:{ motif:[0, 2, 3, 1], vol:0.025, octave:1, forme:'sine' } },
  // Le centre de réparation : apaisant, lumineux
  centre:  { tempo:76,  mesures:2, accords:[['C3','E3','G3','B3'], ['A2','C3','E3','G3'], ['F2','A2','C3','E3'], ['G2','B2','D3','A3']],
             nappe:0.05, arpege:{ motif:[0, 1, 2, 3, 2, 1, 2, 3], vol:0.03, octave:2, forme:'triangle' }, basse:{ motif:[1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0], vol:0.06 } },
  // La grotte : un bourdon grave, des tintements dissonants
  grotte:  { tempo:60,  mesures:4, accords:[['C2','G2','D#3','D4'], ['C#2','G#2','E3','D#4']],
             nappe:0.06, arpege:{ motif:[3, 0, 2], vol:0.03, octave:2, forme:'sine', clairsemé:0.7 } },
  // Les combats sauvages : tension, pulsation rapide
  combat:  { tempo:132, mesures:1, accords:[['A2','C3','E3'], ['F2','A2','C3'], ['G2','B2','D3'], ['E2','G#2','B2']],
             nappe:0.035, arpege:{ motif:[0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 2], vol:0.032, octave:2, forme:'sawtooth', filtre:2200, double:true },
             basse:{ motif:[1,1,0,1, 1,0,1,1, 1,1,0,1, 1,0,1,0], vol:0.085, forme:'sawtooth' }, batterie:{ grosse:[1,0,0,0, 1,0,0,1, 1,0,0,0, 1,0,1,0], caisse:[0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1], charley:[1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1], vol:0.7 },
             melodie:{ graine:41, vol:0.045, densite:0.5 } },
  // Les dresseurs : plus dur, plus sombre
  dresseur:{ tempo:140, mesures:1, accords:[['D2','F2','A2'], ['A#1','D2','F2'], ['C2','E2','G2'], ['A1','C#2','E2']],
             nappe:0.035, arpege:{ motif:[0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 3], vol:0.032, octave:3, forme:'sawtooth', filtre:2600, double:true },
             basse:{ motif:[1,0,1,1, 1,0,1,1, 1,0,1,1, 1,1,1,1], vol:0.09, forme:'sawtooth' }, batterie:{ grosse:[1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,1], caisse:[0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,0], charley:[1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1], vol:0.75 },
             melodie:{ graine:57, vol:0.05, densite:0.55 } },
  // Les arènes : solennel, un combat qui compte
  arene:   { tempo:88,  mesures:1, accords:[['D2','A2','D3','F3'], ['A#1','F2','A#2','D3'], ['G1','D2','G2','A#2'], ['A1','E2','A2','C#3']],
             nappe:0.05, arpege:{ motif:[0, 3, 2, 3, 1, 3, 2, 3], vol:0.028, octave:2, forme:'square', filtre:1600 },
             basse:{ motif:[1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0], vol:0.08 }, batterie:{ grosse:[1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0], caisse:[0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0], charley:[0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0], vol:0.7 },
             melodie:{ graine:71, vol:0.04, densite:0.3 } },
  // La victoire : une montée qui se résout, une seule fois
  victoire:{ tempo:110, mesures:1, unique:2, accords:[['C3','E3','G3','B3'], ['F3','A3','C4','E4']],
             nappe:0.05, arpege:{ motif:[0, 1, 2, 3, 2, 3, 3, 3], vol:0.04, octave:2, forme:'triangle' }, basse:{ motif:[1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0], vol:0.08 } },
};
/* l'écho et la réverbération : c'est eux qui donnent l'espace */
function effetsMusique(){
  const c = SON.ctx;
  if (SON.espace) return SON.espace;
  const entree = c.createGain(); entree.gain.value = 2.4;
  const ret = c.createDelay(1); ret.delayTime.value = 0.36;
  const retour = c.createGain(); retour.gain.value = 0.32;
  const filtreRet = c.createBiquadFilter(); filtreRet.type = 'lowpass'; filtreRet.frequency.value = 2400;
  const conv = c.createConvolver(), long = Math.floor(c.sampleRate * 2.6), imp = c.createBuffer(2, long, c.sampleRate);
  for (let k = 0; k < 2; k++){ const d = imp.getChannelData(k); for (let i = 0; i < long; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / long, 2.6); }
  conv.buffer = imp;
  const mouille = c.createGain(); mouille.gain.value = 0.42;
  entree.connect(SON.busMusique);
  entree.connect(ret); ret.connect(filtreRet); filtreRet.connect(retour); retour.connect(ret); retour.connect(SON.busMusique);
  entree.connect(conv); conv.connect(mouille); mouille.connect(SON.busMusique);
  return (SON.espace = entree);
}
function noteSynth(freq, t, duree, opts){
  const c = SON.ctx, o = opts || {}, g = c.createGain(), f = c.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.setValueAtTime(o.filtre || 1200, t);
  if (o.ouvre) f.frequency.linearRampToValueAtTime(o.ouvre, t + duree);
  const att = o.attaque || 0.005, rel = o.relache || 0.08, v = o.vol || 0.05;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att);
  if (o.pluck) g.gain.exponentialRampToValueAtTime(0.0008, t + duree + rel);
  else { g.gain.setValueAtTime(v, t + Math.max(att, duree)); g.gain.linearRampToValueAtTime(0, t + duree + rel); }
  const sorties = (o.desaccord ? [-o.desaccord, o.desaccord] : [0]).map(cents=>{
    const os = c.createOscillator(); os.type = o.forme || 'sawtooth'; os.frequency.setValueAtTime(freq, t); os.detune.value = cents;
    os.connect(f); os.start(t); os.stop(t + duree + rel + 0.05); return os; });
  f.connect(g); g.connect(o.sec ? SON.busMusique : effetsMusique());
  return sorties;
}
function grosseCaisse(t, v){ const c = SON.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.16);
  g.gain.setValueAtTime(0.32 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(g); g.connect(SON.busMusique); o.start(t); o.stop(t + 0.25); }
const hauteur = (n, oct)=> FREQ(n) * Math.pow(2, oct || 0);
/* La musique est maintenant PRÉ-ENREGISTRÉE : chaque piste est jouée une fois en silence (OfflineAudioContext),
   transformée en fichier son, puis lue en boucle par un lecteur <audio> — le même genre de lecteur que la musique
   de Mascotto, qui marche sur ton téléphone. Le direct (notes planifiées en continu) restait muet chez toi. */
const VOLUME_MUSIQUE = 0.22, TAUX = 32000;
const enregistrements = {};   // nom de piste → promesse d'une adresse de fichier son
function planifierPas(P, pas, t, mel, tours, doubleCroche, pasParAccord){
  const iAcc = Math.floor(pas / pasParAccord) % P.accords.length, acc = P.accords[iAcc], dansAcc = pas % pasParAccord, s = pas % 16;
  if (dansAcc === 0 && P.nappe) acc.forEach(n=> noteSynth(hauteur(n), t, doubleCroche * pasParAccord * 0.98, { vol:P.nappe / acc.length * 2, attaque:0.5, relache:0.9, filtre:1400, ouvre:2600, desaccord:9, forme:'sawtooth' }));
  const A = P.arpege;
  if (A && (!A.clairsemé || hasard(pas * 7 + tours * 131)() > A.clairsemé)){
    const n = acc[A.motif[s % A.motif.length] % acc.length];
    if (A.double || s % 2 === 0) noteSynth(hauteur(n, A.octave), t, doubleCroche * (A.double ? 0.9 : 1.8), { vol:A.vol * 1.7, forme:A.forme, filtre:(A.filtre || 3000) * 1.4, pluck:true, relache:0.12 });
  }
  const B = P.basse;
  if (B && B.motif[s]){ noteSynth(hauteur(acc[0], -1), t, doubleCroche * 1.6, { vol:B.vol * 1.4, forme:B.forme || 'triangle', filtre:B.forme === 'sawtooth' ? 900 : 1400, pluck:true, relache:0.06, sec:true });
    noteSynth(hauteur(acc[0]), t, doubleCroche * 1.2, { vol:B.vol * 0.6, forme:'square', filtre:1200, pluck:true, relache:0.05, sec:true }); }
  const D = P.batterie;
  if (D){ if (D.grosse[s]) grosseCaisse(t, D.vol); if (D.caisse[s]) bruit(t, 0.14, 0.11 * D.vol, 2600, SON.busMusique); if (D.charley[s]) bruit(t, 0.03, 0.035 * D.vol, 9000, SON.busMusique); }
  if (P.melodie && s % 2 === 0){ const m = mel[(pas / 2) % mel.length]; if (m >= 0) noteSynth(hauteur(acc[m % acc.length], 1), t, doubleCroche * 3, { vol:P.melodie.vol * 1.7, forme:'square', filtre:2600, attaque:0.02, relache:0.25, desaccord:5 }); }
}
function enWav(buf){
  const n = buf.length, nc = buf.numberOfChannels, octets = 44 + n * nc * 2, v = new DataView(new ArrayBuffer(octets));
  const ecr = (o, txt)=>{ for (let i = 0; i < txt.length; i++) v.setUint8(o + i, txt.charCodeAt(i)); };
  ecr(0, 'RIFF'); v.setUint32(4, octets - 8, true); ecr(8, 'WAVE'); ecr(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nc, true);
  v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true); ecr(36, 'data'); v.setUint32(40, n * nc * 2, true);
  const ch = []; for (let k = 0; k < nc; k++) ch.push(buf.getChannelData(k));
  let o = 44; for (let i = 0; i < n; i++) for (let k = 0; k < nc; k++){ const x = Math.max(-1, Math.min(1, ch[k][i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
  return new Blob([v], { type:'audio/wav' });
}
function enregistrer(nom){
  if (enregistrements[nom]) return enregistrements[nom];
  return (enregistrements[nom] = (async ()=>{
    const P = PISTES[nom]; if (!P) return null;
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!Off) return null;
    const dc = 60 / P.tempo / 4, pasParAccord = 16 * P.mesures, total = pasParAccord * (P.unique || P.accords.length), duree = total * dc, queue = 3;
    const off = new Off(2, Math.ceil((duree + queue) * TAUX), TAUX);
    const garde = { ctx:SON.ctx, bus:SON.busMusique, espace:SON.espace, tampon:tamponBruit };
    try {
      SON.ctx = off; SON.espace = null; tamponBruit = null;
      SON.busMusique = off.createGain(); SON.busMusique.gain.value = VOLUME_MUSIQUE; SON.busMusique.connect(off.destination);
      const mel = []; if (P.melodie){ const r = hasard(P.melodie.graine); for (let i = 0; i < 32; i++) mel.push(r() < P.melodie.densite ? Math.floor(r() * 4) : -1); }
      for (let pas = 0; pas < total; pas++) planifierPas(P, pas, pas * dc, mel, 0, dc, pasParAccord);
    } finally { SON.ctx = garde.ctx; SON.busMusique = garde.bus; SON.espace = garde.espace; tamponBruit = garde.tampon; }
    const buf = await off.startRendering();
    let sortie = buf;
    if (!P.unique){   // la queue (écho, réverbération) revient sur le début : la boucle ne s'entend pas
      const n = Math.floor(duree * TAUX); sortie = new AudioBuffer({ length:n, numberOfChannels:2, sampleRate:TAUX });
      for (let k = 0; k < 2; k++){ const src = buf.getChannelData(k), dst = sortie.getChannelData(k); dst.set(src.subarray(0, n)); for (let i = 0; i < buf.length - n && i < n; i++) dst[i] += src[n + i]; }
    }
    // toutes les pistes au même niveau : les calmes ne disparaissent plus sur un haut-parleur de téléphone
    let pic = 0; for (let k = 0; k < 2; k++){ const d = sortie.getChannelData(k); for (let i = 0; i < d.length; i++){ const x = Math.abs(d[i]); if (x > pic) pic = x; } }
    const k = pic > 0 ? Math.min(4, 0.38 / pic) : 1;
    if (k !== 1) for (let c2 = 0; c2 < 2; c2++){ const d = sortie.getChannelData(c2); for (let i = 0; i < d.length; i++) d[i] *= k; }
    return URL.createObjectURL(enWav(sortie));
  })());
}
const lecteur = new Audio(); lecteur.preload = 'auto';
function etatSon(){
  if (!SON.actif) return 'coupé';
  if (SON.erreur) return 'erreur : ' + SON.erreur.slice(0, 40);
  if (!SON.piste) return 'silence';
  if (!enregistrements[SON.piste]) return 'préparation…';
  return lecteur.paused ? (SON.aJouer ? 'touche l\'écran pour la musique' : 'en attente') : 'musique « ' + SON.piste + ' »';
}
async function musique(nom, force){
  if (!force && SON.piste === nom) return;
  SON.piste = nom;
  if (SON.minuterie){ clearInterval(SON.minuterie); SON.minuterie = null; }
  lecteur.pause();
  if (!nom || !PISTES[nom]) return;
  audio();   // les bruitages restent en direct
  let url = null;
  try { url = await enregistrer(nom); } catch(e){ SON.erreur = (e && e.message) || String(e); return; }
  if (!url || SON.piste !== nom) return;
  if (lecteur.src !== url) lecteur.src = url;
  lecteur.loop = !PISTES[nom].unique; lecteur.volume = 1; lecteur.muted = !SON.actif;
  try { lecteur.currentTime = 0; } catch(e){}
  lecteur.play().then(()=>{ SON.aJouer = null; }).catch(()=>{ SON.aJouer = nom; });
}
/* à chaque toucher : si la musique attend un geste, elle part */
['pointerup', 'touchend', 'click', 'keydown'].forEach(ev=> document.addEventListener(ev, ()=>{
  if (SON.aJouer && SON.aJouer === SON.piste && lecteur.paused){ lecteur.play().then(()=>{ SON.aJouer = null; }).catch(()=>{}); }
}, { capture:true }));
document.addEventListener('visibilitychange', ()=>{ if (document.hidden) lecteur.pause(); else if (SON.piste && SON.actif && PISTES[SON.piste] && !PISTES[SON.piste].unique) lecteur.play().catch(()=>{ SON.aJouer = SON.piste; }); });
/* les musiques de combat sont préparées à l'avance, pour que le combat démarre en musique */
setTimeout(()=> ['combat', 'dresseur', 'victoire'].reduce((p, n)=> p.then(()=> enregistrer(n)).catch(()=>{}), Promise.resolve()), 4000);
