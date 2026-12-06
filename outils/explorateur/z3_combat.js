/* =====================================================================================
   LES COMBATS (graphismes, lot 3)
   - les robots respirent au repos, et deviennent blancs un instant quand ils sont touchés ;
   - un anneau de la couleur du péché au point d'impact ; des effets propres à la Gourmandise
     (des mâchoires qui se referment) et à l'Envie (des yeux verts et des lianes) ;
   - les dégâts s'affichent en chiffres qui sautent (rouge si c'est fort, gris si c'est faible,
     vert pour un soin) ;
   - des barres de vie plus belles : brillantes, graduées, avec une trace rouge des dégâts.
   ===================================================================================== */
const blancCache = new Map();
function silhouetteBlanche(img){
  let c = blancCache.get(img); if (c) return c;
  c = canevas(img.width, img.height); const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
  blancCache.set(img, c); return c;
}
/* un robot posé par les pieds en (x, y) : il respire doucement, et flashe blanc quand il est touché */
function dessinerRobotCombat(img, x, y, l, blanc, t, phase, respire){
  const s = respire ? Math.sin(t / 420 + phase) : 0, h = l * (1 + 0.03 * s), w = l * (1 - 0.015 * s);
  ctx.imageSmoothingEnabled = !!img.hd;
  ctx.drawImage(img, Math.round(x - w / 2), Math.round(y - h), w, h);
  if (blanc){ ctx.globalAlpha = 0.85; ctx.drawImage(silhouetteBlanche(img), Math.round(x - w / 2), Math.round(y - h), w, h); ctx.globalAlpha = 1; }
  ctx.imageSmoothingEnabled = false;
}
function anneauImpact(type, cx, cy, k, sc, fort){
  if (k > 0.45) return;
  const q = k / 0.45, c = COULEUR_TYPE[type] || '#ffffff';
  ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = c; ctx.lineWidth = (fort ? 4 : 2.5) * (1 - q) + 0.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, (8 + q * (fort ? 46 : 34)) * sc, (6 + q * (fort ? 30 : 22)) * sc, 0, 0, 7); ctx.stroke();
  ctx.globalAlpha = (1 - q) * 0.6; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, (10 - q * 8) * sc, 0, 7); ctx.fill(); ctx.restore();
}
function particulesPeche(type, cx, cy, k, n, sc, t){
  if (type === 'Gourmandise'){   // deux rangées de crocs qui se referment, et des miettes
    const o = Math.max(0, 1 - Math.min(1, k * 2.4)) * 18 * sc, larg = 26 * sc;
    ctx.fillStyle = '#f4f0e8'; ctx.strokeStyle = '#a02040'; ctx.lineWidth = 1.5;
    for (const sens of [-1, 1]){ ctx.beginPath(); const y0 = cy + sens * (o + 4 * sc);
      ctx.moveTo(cx - larg, y0); for (let i = 0; i <= 6; i++){ const x = cx - larg + i * larg / 3; ctx.lineTo(x + larg / 6, y0 - sens * 7 * sc); ctx.lineTo(x + larg / 3, y0); } ctx.lineTo(cx + larg, y0 + sens * 6 * sc); ctx.lineTo(cx - larg, y0 + sens * 6 * sc); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (k > 0.4) for (let i = 0; i < 10 * n; i++){ const r = hasard(i * 29 + 3), a = r() * 6.28, d = (k - 0.4) * 60 * sc * (0.5 + r());
      ctx.fillStyle = i % 2 ? '#e0a040' : '#c06a30'; ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d + (k - 0.4) * 20, 2 * sc, 2 * sc); }
  } else {   // l'Envie : des lianes vertes qui enserrent, et des yeux jaloux qui s'ouvrent
    ctx.strokeStyle = 'rgba(90,200,90,0.9)'; ctx.lineWidth = 2.5 * sc;
    for (let b = 0; b < 4; b++){ const a0 = b / 4 * 6.28 + 0.4; ctx.beginPath();
      for (let s = 0; s <= 12; s++){ const p = s / 12, a = a0 + p * 3.2 * Math.min(1, k * 1.8), rr = (34 - p * 26) * sc; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.75); } ctx.stroke(); }
    for (let i = 0; i < 3 * n; i++){ const r = hasard(i * 41 + 7), x = cx + (r() - 0.5) * 50 * sc, y = cy + (r() - 0.5) * 34 * sc, o = Math.sin(Math.min(1, k * 1.5) * Math.PI) * 4 * sc;
      ctx.fillStyle = '#f0f8e0'; ctx.beginPath(); ctx.ellipse(x, y, 6 * sc, o, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#40c040'; ctx.beginPath(); ctx.arc(x, y, Math.min(o, 2.5 * sc), 0, 7); ctx.fill(); ctx.fillStyle = '#102010'; ctx.fillRect(x - 0.5, y - Math.min(o, 2 * sc), 1, Math.min(o, 2 * sc) * 2); }
  }
}
/* les chiffres de dégâts (et de soin) qui sautent au-dessus du robot */
function chiffre(v, surE, genre){ if (!combat || !v) return; (combat.nombres = combat.nombres || []).push({ v, surE, genre, debut: performance.now() }); }
function dessinerNombres(t, ex, ey, jx, jy){
  if (!combat || !combat.nombres) return;
  combat.nombres = combat.nombres.filter(n=> t - n.debut < 1100);
  ctx.save(); ctx.textAlign = 'center';
  for (const n of combat.nombres){
    const k = Math.max(0, (t - n.debut) / 1100), x = (n.surE ? ex : jx) + (n.surE ? 18 : 22), base = n.surE ? ey - 58 : jy - 86;
    const saut = k < 0.25 ? Math.sin(k / 0.25 * Math.PI) * 10 : 0, y = base - k * 14 - saut;
    const taille = n.genre === 'fort' ? 15 : n.genre === 'faible' ? 10 : 12;
    ctx.font = 'bold ' + taille + 'px system-ui, sans-serif'; ctx.globalAlpha = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
    const txt = (n.genre === 'soin' ? '+' : '-') + n.v;
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,16,40,0.85)'; ctx.strokeText(txt, x, y);
    ctx.fillStyle = n.genre === 'soin' ? '#70f090' : n.genre === 'fort' ? '#ffd040' : n.genre === 'faible' ? '#c8ccd8' : '#ffffff'; ctx.fillText(txt, x, y);
  }
  ctx.restore();
}
/* les barres de vie : brillantes, graduées tous les dixièmes, avec la trace rouge des dégâts */
(function(){ const st = document.createElement('style'); st.textContent = `
  .barre { position:relative; isolation:isolate; height:10px; background:#1c2028; border:2px solid #14171d; border-radius:7px; overflow:hidden; margin-top:4px; padding-left:0; }
  .barre .pvl { position:absolute; left:3px; top:50%; transform:translateY(-50%); font-size:7px; font-weight:800; color:#ffd060; z-index:3; letter-spacing:.5px; text-shadow:0 1px 0 #000; }
  .barre b { position:absolute; left:0; top:0; bottom:0; background:#ff5a6a; border-radius:5px; z-index:1; }
  .barre i { position:absolute; left:0; top:0; bottom:0; border-radius:5px; z-index:2; background:linear-gradient(#9cf8b8 0%, #40d070 45%, #20a050 100%); box-shadow:inset 0 -2px 0 rgba(0,0,0,.18); }
  .barre i.moyen { background:linear-gradient(#ffe890 0%, #f0c020 45%, #c89010 100%); }
  .barre i.bas { background:linear-gradient(#ffa0a0 0%, #e84040 45%, #b02028 100%); animation:pvClignote .6s ease-in-out infinite alternate; }
  .barre::after { content:''; position:absolute; inset:0; z-index:4; pointer-events:none;
    background:repeating-linear-gradient(90deg, transparent 0 calc(10% - 1px), rgba(0,0,0,.28) calc(10% - 1px) 10%), linear-gradient(rgba(255,255,255,.35), rgba(255,255,255,0) 50%); }
  @keyframes pvClignote { from { filter:brightness(1); } to { filter:brightness(1.35); } }
  .xp { height:5px; background:#1c2028; border:1px solid #14171d; } .xp i { background:linear-gradient(#a0e0ff, #40a0f0); }
`; document.head.appendChild(st); })();
