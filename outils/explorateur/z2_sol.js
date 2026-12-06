/* =====================================================================================
   LE SOL (graphismes, lot 2)
   Un « habillage » du sol, calculé une fois par zone puis posé sous tout le reste :
   - des bords naturels : l'herbe, la neige ou la cendre débordent un peu sur les chemins ;
   - une bande d'eau claire le long des rives ;
   - de l'ombre au pied des murs, des falaises et des arbres ;
   - de la variété : touffes d'herbe, petites fleurs, cailloux sur les chemins.
   Et, à chaque image : l'écume qui va et vient le long des rives, des reflets sur l'eau.
   ===================================================================================== */
const SOLS_HERBE = '.,';
const HAUTS = 'TFRVvKkYyWw';
/* la couleur moyenne d'une tuile : le débord se fond dans le sol voisin */
function couleurTuile(nom){ const t = TUILES[nom]; if (!t) return '#3aa07a'; const d = t.getContext('2d').getImageData(0, 0, T, T).data; let r = 0, v = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4){ if (d[i + 3] < 200) continue; r += d[i]; v += d[i + 1]; b += d[i + 2]; n++; } return 'rgb(' + Math.round(r / n) + ',' + Math.round(v / n) + ',' + Math.round(b / n) + ')'; }
let COULEURS_SOL = null;
function couleursSol(){
  if (COULEURS_SOL) return COULEURS_SOL;
  COULEURS_SOL = { herbe: couleurTuile('herbe0'), neige: couleurTuile('neige0'), cendre: couleurTuile('solGrotte0') };
  return COULEURS_SOL;
}
function habillage(z){
  if (z._habit) return z._habit;
  const L = z.L, H = z.H, c = canevas(L * T, H * T), g = c.getContext('2d');
  const t = (x, y)=> (x < 0 || y < 0 || x >= L || y >= H) ? z.bord : z.plan[y][x];
  const C = couleursSol();
  const debord = (ch)=> SOLS_HERBE.includes(ch) || ch === '"' ? C.herbe : ch === 'n' || ch === '¨' ? C.neige : ch === 'g' && z.exterieur ? C.cendre : null;
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++){
    const ch = t(x, y), sx = x * T, sy = y * T, h = hasard(x * 7919 + y * 104729 + 3);
    // 1. le chemin : la végétation (ou la neige) déborde un peu sur ses bords
    if (ch === '='){
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]){ const col = debord(t(x + dx, y + dy)); if (!col) continue;
        g.fillStyle = col;
        for (let i = 0; i < T; i += 2){ const p = 1 + Math.floor(h() * 2.4);
          if (dy === -1) g.fillRect(sx + i, sy, 2, p); else if (dy === 1) g.fillRect(sx + i, sy + T - p, 2, p);
          else if (dx === -1) g.fillRect(sx, sy + i, p, 2); else g.fillRect(sx + T - p, sy + i, p, 2); } }
      if (h() < 0.07){ g.fillStyle = 'rgba(90,90,110,0.55)'; g.fillRect(sx + 3 + Math.floor(h() * 9), sy + 3 + Math.floor(h() * 9), 2, 1); }
    }
    // 2. l'eau : une bande claire le long de la rive
    if (ch === '~'){
      g.fillStyle = 'rgba(170,240,255,0.35)';
      if (t(x, y - 1) !== '~' && t(x, y - 1) !== ' ') g.fillRect(sx, sy, T, 3);
      if (t(x - 1, y) !== '~' && t(x - 1, y) !== ' ') g.fillRect(sx, sy, 2, T);
      if (t(x + 1, y) !== '~' && t(x + 1, y) !== ' ') g.fillRect(sx + T - 2, sy, 2, T);
      if (t(x, y + 1) !== '~' && t(x, y + 1) !== ' ') g.fillRect(sx, sy + T - 2, T, 2);
    }
    // 3. l'ombre au pied de ce qui est haut (arbres, falaises, murs)
    if (!HAUTS.includes(ch) && ch !== ' ' && ch !== '~' && ch !== '%'){
      if (HAUTS.includes(t(x, y - 1))){ const gr = g.createLinearGradient(0, sy, 0, sy + 6); gr.addColorStop(0, 'rgba(10,5,30,0.28)'); gr.addColorStop(1, 'rgba(10,5,30,0)'); g.fillStyle = gr; g.fillRect(sx, sy, T, 6); }
      if (HAUTS.includes(t(x - 1, y))){ const gr = g.createLinearGradient(sx, 0, sx + 4, 0); gr.addColorStop(0, 'rgba(10,5,30,0.16)'); gr.addColorStop(1, 'rgba(10,5,30,0)'); g.fillStyle = gr; g.fillRect(sx, sy, 4, T); }
    }
    // 4. de la vie dans l'herbe : touffes, petites fleurs
    if (ch === '.' && z.exterieur){
      const r = h();
      if (r < 0.16){ const bx = sx + 2 + Math.floor(h() * 11), by = sy + 4 + Math.floor(h() * 9);
        g.fillStyle = 'rgba(20,70,60,0.45)'; g.fillRect(bx, by, 1, 3); g.fillRect(bx + 2, by + 1, 1, 2);
        g.fillStyle = 'rgba(160,240,190,0.5)'; g.fillRect(bx + 1, by - 1, 1, 3); }
      else if (r < 0.2){ const bx = sx + 3 + Math.floor(h() * 10), by = sy + 3 + Math.floor(h() * 10);
        g.fillStyle = ['#ffd0f0', '#fff0a0', '#c0e8ff'][Math.floor(h() * 3)]; g.fillRect(bx, by, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(bx, by, 1, 1); }
      else if (r < 0.23){ g.fillStyle = 'rgba(80,90,100,0.5)'; g.fillRect(sx + 4 + Math.floor(h() * 8), sy + 6 + Math.floor(h() * 7), 2, 1); }
    }
    if (ch === 'n' && h() < 0.12){ g.fillStyle = 'rgba(140,160,200,0.4)'; const bx = sx + 3 + Math.floor(h() * 9), by = sy + 3 + Math.floor(h() * 9); g.fillRect(bx, by, 3, 1); g.fillStyle = '#ffffff'; g.fillRect(bx, by - 1, 3, 1); }
  }
  z._habit = c; return c;
}
const solPlusAvantSol = dessinerSolPlus;
dessinerSolPlus = function(temps, camX, camY){
  const c = habillage(zone);
  ctx.drawImage(c, -camX, -camY);
  // l'écume et les reflets, image par image, seulement sur ce qui se voit
  const x0 = Math.max(0, Math.floor(camX / T)), y0 = Math.max(0, Math.floor(camY / T)), x1 = Math.min(zone.L - 1, x0 + Math.ceil(LARG / T) + 1), y1 = Math.min(zone.H - 1, y0 + Math.ceil(HAUT / T) + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){
    if (zone.plan[y][x] !== '~') continue;
    const sx = x * T - camX, sy = y * T - camY, ph = (x * 13 + y * 7) % 10;
    const rive = (dx, dy)=>{ const c2 = tuile(x + dx, y + dy); return c2 !== '~' && c2 !== ' '; };
    const k = (Math.sin(temps / 520 + ph) + 1) / 2;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.4 * k) + ')';
    if (rive(0, -1)) for (let i = 0; i < T; i += 4) ctx.fillRect(sx + i + (Math.floor(temps / 300 + ph) % 2) * 2, sy + 1 + k * 2, 2, 1);
    if (rive(-1, 0)) for (let i = 0; i < T; i += 4) ctx.fillRect(sx + 1 + k * 2, sy + i, 1, 2);
    if (rive(1, 0)) for (let i = 0; i < T; i += 4) ctx.fillRect(sx + T - 2 - k * 2, sy + i, 1, 2);
    if (rive(0, 1)) for (let i = 0; i < T; i += 4) ctx.fillRect(sx + i, sy + T - 2 - k, 2, 1);
    // un reflet qui scintille
    const s = Math.sin(temps / 260 + x * 1.7 + y * 2.9);
    if (s > 0.93){ ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(sx + 4 + ph, sy + 5 + (ph % 5), 2, 1); ctx.fillRect(sx + 5 + ph, sy + 4 + (ph % 5), 1, 3); }
  }
  solPlusAvantSol(temps, camX, camY);
};
