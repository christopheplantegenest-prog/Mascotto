/* =====================================================================================
   LES TRANSITIONS (graphismes, lot 4) : plus jamais d'écran noir.
   - une porte : un cercle de couleur se referme sur toi, puis se rouvre dans la nouvelle pièce ;
   - un bord de carte : un balayage coloré dans le sens de la marche ;
   - l'entrée en combat : des bandes bleues et violettes (au lieu de noires) ;
   - la sortie de combat : le cercle se rouvre sur toi.
   Les fondus qui restent (cinématiques, défaite) passent du noir à un dégradé bleu-violet.
   ===================================================================================== */
let voile = null;
const DUREE_VOILE = 230;
function voiler(genre, sens){ return new Promise(r=>{ voile = { genre, sens, debut: performance.now(), duree: DUREE_VOILE, ferme: true, fin: r }; }); }
function devoiler(genre, sens){ voile = { genre, sens: sens || 'bas', debut: performance.now(), duree: DUREE_VOILE + 60, ferme: false }; }
function dessinerVoile(t){
  if (!voile) return;
  let k = Math.max(0, Math.min(1, (t - voile.debut) / voile.duree));
  const fini = k >= 1;
  k = voile.ferme ? k : 1 - k;                    // k = part de l'écran couverte
  const e = k * k * (3 - 2 * k), W = LARG, H = HAUT;
  const grad = ctx.createLinearGradient(0, 0, W, H); grad.addColorStop(0, '#24357e'); grad.addColorStop(1, '#5a2a86');
  ctx.save();
  if (voile.genre === 'iris'){
    const pj = positionPixel(joueur), cx = pj.x + T / 2 - cam.x, cy = pj.y + T / 2 - cam.y, R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 8;
    const r = Math.max(0, R * (1 - e));
    ctx.fillStyle = grad; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, r, 0, Math.PI * 2, true); ctx.fill('evenodd');
    if (r > 1){ ctx.strokeStyle = 'rgba(140,230,255,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,140,230,0.4)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 7); ctx.stroke(); }
  } else {
    const s = voile.sens, horiz = s === 'gauche' || s === 'droite', L = (horiz ? W : H) * e;
    // en fermant, le voile arrive par le côté vers lequel on marche ; en ouvrant, il repart de l'autre côté
    const depuisDebut = voile.ferme ? (s === 'gauche' || s === 'haut') : (s === 'droite' || s === 'bas');
    ctx.fillStyle = grad;
    if (horiz){ const x = depuisDebut ? 0 : W - L; ctx.fillRect(x, 0, L, H); ctx.fillStyle = 'rgba(140,230,255,0.85)'; ctx.fillRect(depuisDebut ? x + L - 2 : x, 0, 2, H); }
    else { const y = depuisDebut ? 0 : H - L; ctx.fillRect(0, y, W, L); ctx.fillStyle = 'rgba(140,230,255,0.85)'; ctx.fillRect(0, depuisDebut ? y + L - 2 : y, W, 2); }
  }
  ctx.restore();
  if (fini){ const f = voile.fin; if (voile.ferme){ voile.debut = t; voile.duree = 1e9; voile.fin = null; voile.tenu = true; } else voile = null; if (f) f(); }
}
/* le voile fermé reste affiché (couvrant tout) jusqu'à ce qu'on l'ouvre */
const dessinerVoileBase = dessinerVoile;
dessinerVoile = function(t){
  if (voile && voile.tenu){ const grad = ctx.createLinearGradient(0, 0, LARG, HAUT); grad.addColorStop(0, '#24357e'); grad.addColorStop(1, '#5a2a86'); ctx.fillStyle = grad; ctx.fillRect(0, 0, LARG, HAUT); return; }
  dessinerVoileBase(t);
};
(function(){ const f = document.getElementById('fondu'); if (f) f.style.background = 'linear-gradient(135deg, #24357e, #5a2a86)'; })();
