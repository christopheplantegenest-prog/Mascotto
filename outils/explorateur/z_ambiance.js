/* =====================================================================================
   L'AMBIANCE SUR LA CARTE (graphismes, lot 1)
   - la lumière suit l'heure du téléphone : matin doré, soir orangé (la nuit existait déjà),
     et la nuit, les portes des maisons s'éclairent ;
   - des particules propres à chaque lieu : flocons, braises, éclats holographiques,
     poussière d'or, feuilles, poussière de grotte, lucioles la nuit ;
   - une ombre douce sous les bâtiments, les arbres et les meubles, qui tourne avec le soleil.
   Tout est dessiné en code, sans image en plus.
   ===================================================================================== */
const heureJeu = ()=>{ const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
function climat(){
  if (zone.fond === 'neige') return 'neige';
  if (zone.fond === 'forge' && zone.exterieur) return 'braises';
  if (zone.id === 'mirage') return 'holo';
  if (zone.id === 'aurum') return 'or';
  if (zone.obscur || zone.fond === 'grotte') return 'poussiere';
  if (zone.exterieur && /route|foret|bois/.test(zone.id)) return 'feuilles';
  return zone.exterieur ? 'air' : null;
}
/* le soleil : l'ombre part à l'opposé, plus longue le matin et le soir */
function soleil(){ const h = heureJeu(); const k = Math.max(-1, Math.min(1, (h - 13) / 6)); return { dx: -k * 5, long: 1 + Math.abs(k) * 0.6 }; }

const PLATS = new Set(['laserRouge', 'laserBleu', 'laserCarte', 'laserRose', 'porteVerre', 'trou', 'vapeur', 'tapisLabo']);
const solPlusAvantAmbiance = dessinerSolPlus;
dessinerSolPlus = function(temps, camX, camY){
  // les ombres d'abord, sous tout le reste
  const s = soleil(), nuit = zone.exterieur && estNuit();
  ctx.save(); ctx.fillStyle = nuit ? 'rgba(0,0,20,0.18)' : 'rgba(20,10,40,0.2)';
  for (const d of (zone.decors || [])){
    if ((d.visible && !d.visible()) || PLATS.has(d.d)) continue;
    const l = d.l * T, cx = d.x * T + l / 2 - camX + (nuit ? 0 : s.dx), cy = (d.y + d.h) * T - camY - 1;
    if (cx < -l || cx > LARG + l || cy < -T || cy > HAUT + T * 4) continue;
    ctx.beginPath(); ctx.ellipse(cx, cy, l * 0.5 * (nuit ? 0.9 : s.long), Math.max(2.5, Math.min(T * 0.45, l * 0.16)), 0, 0, 7); ctx.fill();
  }
  ctx.restore();
  solPlusAvantAmbiance(temps, camX, camY);
};

function dessinerAmbiance(temps, camX, camY){
  const W = LARG, H = HAUT;
  // la teinte de l'heure, dehors (la nuit est déjà gérée plus haut)
  if (zone.exterieur && !estNuit()){
    const h = heureJeu();
    let c = null;
    if (h < 9) c = 'rgba(255,190,110,' + (0.16 * (9 - h) / 3) + ')';
    else if (h >= 17) c = 'rgba(255,110,70,' + Math.min(0.2, 0.2 * (h - 17) / 3) + ')';
    if (c){ ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = c.replace(/[\d.]+\)$/, m=> Math.min(1, parseFloat(m) * 3) + ')'); ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); }
  }
  // la nuit : les portes et les fenêtres s'allument
  if (zone.exterieur && estNuit()){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const so of (zone.sorties || [])){ if (!so.porte) continue;
      const x = so.x * T + T / 2 - camX, y = so.y * T + T / 2 - camY; if (x < -T * 3 || x > W + T * 3 || y < -T * 3 || y > H + T * 3) continue;
      const g = ctx.createRadialGradient(x, y + 4, 1, x, y + 4, T * 1.8); g.addColorStop(0, 'rgba(255,200,110,0.55)'); g.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = g; ctx.fillRect(x - T * 2, y - T * 2, T * 4, T * 4); }
    ctx.restore();
  }
  // les particules du lieu
  const cl = climat(); if (!cl) return;
  const nuit = zone.exterieur && estNuit();
  const N = { neige:70, braises:46, holo:34, or:30, poussiere:24, feuilles:16, air:0 }[cl] + (nuit && cl !== 'poussiere' ? 10 : 0);
  ctx.save();
  for (let i = 0; i < N; i++){
    const r = hasard(i * 131 + cl.length * 7), b1 = r(), b2 = r(), b3 = r(), lu = nuit && i >= N - 10;
    const px_ = (v, m)=> ((v % m) + m) % m;
    if (lu){   // des lucioles, la nuit
      const x = px_(b1 * W * 1.4 - camX * 0.5 + Math.sin(temps / 900 + i) * 14, W), y = px_(b2 * H * 1.4 - camY * 0.5 + Math.cos(temps / 1100 + i) * 10, H);
      if (Math.sin(temps / 380 + i * 2.3) > 0.1){ ctx.fillStyle = 'rgba(200,255,140,0.9)'; ctx.fillRect(x, y, 1.5, 1.5); ctx.fillStyle = 'rgba(200,255,140,0.25)'; ctx.fillRect(x - 1.5, y - 1.5, 4.5, 4.5); }
      continue; }
    if (cl === 'neige'){
      const v = 14 + b3 * 22, x = px_(b1 * W * 2 - camX * 0.9 + Math.sin(temps / 800 + i) * 12 + temps / 90, W), y = px_(b2 * H * 2 - camY * 0.9 + temps / 1000 * v, H), s = b3 > 0.7 ? 2 : 1;
      ctx.fillStyle = 'rgba(90,110,150,0.35)'; ctx.fillRect(x + 0.5, y + 1, s, s);   // une ombre fine : la neige se voit sur la neige
      ctx.fillStyle = 'rgba(255,255,255,' + (0.7 + b3 * 0.3) + ')'; ctx.fillRect(x, y, s, s);
    } else if (cl === 'braises'){
      const x = px_(b1 * W * 2 - camX * 0.9 + Math.sin(temps / 500 + i * 3) * 6, W), y = px_(b2 * H * 2 - camY * 0.9 - temps / 1000 * (18 + b3 * 20), H);
      if (i % 3){ const a = 0.55 + 0.45 * Math.sin(temps / 120 + i); ctx.fillStyle = 'rgba(255,120,30,' + a * 0.3 + ')'; ctx.fillRect(x - 1, y - 1, 4, 4); ctx.fillStyle = 'rgba(255,200,80,' + a + ')'; ctx.fillRect(x, y, 2, 2); }
      else { ctx.fillStyle = 'rgba(90,80,80,0.55)'; ctx.fillRect(x, y, 2, 2); }
    } else if (cl === 'holo'){
      const x = px_(b1 * W * 2 - camX * 0.9, W), y = px_(b2 * H * 2 - camY * 0.9 - temps / 1000 * (6 + b3 * 8), H), a = Math.max(0, Math.sin(temps / 500 + i * 1.7));
      ctx.fillStyle = (i % 2 ? 'rgba(120,240,255,' : 'rgba(220,120,255,') + a + ')'; ctx.fillRect(x, y - 1, 1, 5); ctx.fillRect(x - 2, y + 1, 5, 1);
    } else if (cl === 'or'){
      const x = px_(b1 * W * 2 - camX * 0.9 + Math.sin(temps / 1300 + i) * 10, W), y = px_(b2 * H * 2 - camY * 0.9 + Math.cos(temps / 1500 + i) * 8, H), a = 0.4 + 0.5 * Math.max(0, Math.sin(temps / 600 + i * 2));
      ctx.fillStyle = 'rgba(255,220,110,' + a + ')'; ctx.fillRect(x, y, 2, 2); ctx.fillStyle = 'rgba(255,240,180,' + a * 0.4 + ')'; ctx.fillRect(x - 1, y + 0.5, 4, 1);
    } else if (cl === 'poussiere'){
      const x = px_(b1 * W * 2 - camX * 0.9 + Math.sin(temps / 2000 + i) * 8, W), y = px_(b2 * H * 2 - camY * 0.9 + temps / 1000 * 3, H);
      ctx.fillStyle = 'rgba(220,210,200,' + (0.15 + b3 * 0.25) + ')'; ctx.fillRect(x, y, 1, 1);
    } else if (cl === 'feuilles'){
      const t = temps / 1000, x = px_(b1 * W * 2 - camX * 0.9 + t * (10 + b3 * 10) + Math.sin(t * 2 + i) * 8, W), y = px_(b2 * H * 2 - camY * 0.9 + t * (8 + b3 * 6), H);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3 + i) * 1.2); ctx.fillStyle = ['#e0a040', '#c06a30', '#80b050', '#e06a80'][i % 4]; ctx.fillRect(-1.5, -1, 3, 2); ctx.restore();
    }
  }
  ctx.restore();
}
