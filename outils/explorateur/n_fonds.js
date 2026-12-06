
/* =====================================================================================
   LES FONDS DE COMBAT : un décor par lieu, en plusieurs couches (planète-colonie futuriste)
   La partie fixe est peinte une fois (à la résolution de l'écran) ; les étoiles, les spores,
   les cristaux et les néons s'animent par-dessus.
   ===================================================================================== */
function lieuCombat(){
  if (zone.fond) return zone.fond;
  if (/^arene/.test(zone.id)) return 'arene';
  if (/^tour/.test(zone.id)) return 'tour';
  if (zone.exterieur && (zone.batiments || []).length >= 3) return estNuit() ? 'villeNuit' : 'ville';
  if (zone.obscur) return 'grotte';
  if (zone.sombre) return 'bois';
  if (!zone.exterieur) return 'interieur';
  return estNuit() ? 'nuit' : 'dehors';
}
/* couleurs des deux plateaux (bord, dessus) pour chaque lieu — les indices 4 et 5 comme avant */
const PLATEAUX = {
  dehors:   [0, 0, 0, 0, '#6a7494', '#c4cde0'], nuit:  [0, 0, 0, 0, '#3e4664', '#7c86a8'],
  bois:     [0, 0, 0, 0, '#3c5a52', '#6e9a88'], grotte:[0, 0, 0, 0, '#3a3052', '#6a5e8a'],
  interieur:[0, 0, 0, 0, '#7c86a2', '#dde3ee'], arene: [0, 0, 0, 0, '#2c2650', '#4a4280'],
  forge:    [0, 0, 0, 0, '#4a2a22', '#8a5040'],
  neige:    [0, 0, 0, 0, '#8aa0c0', '#f4f8ff'],
  ville:    [0, 0, 0, 0, '#5a6488', '#c8d2e6'], villeNuit:[0, 0, 0, 0, '#2e3656', '#6c7898'], tour:[0, 0, 0, 0, '#3a1a24', '#7a3040'],
};
const CRISTAUX = ['#f0c030', '#48d060', '#a060f0', '#f04838', '#f09030', '#f060b0', '#5890f0'];
const fondsCaches = {};
function peindreFond(lieu, W, H){
  const k = ECHELLE, c = canevas(Math.round(W * k), Math.round(H * k)), g = c.getContext('2d');
  g.scale(k, k);
  const r = hasard(lieu.length * 977 + 13), hz = Math.round(H * 0.33);
  const degrade = (y0, y1, stops)=>{ const d = g.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i)=> d.addColorStop(i / (stops.length - 1), s)); return d; };
  const halo = (x, y, rr, coul, a)=>{ const d = g.createRadialGradient(x, y, 0, x, y, rr); d.addColorStop(0, coul.replace('A', a)); d.addColorStop(1, coul.replace('A', 0)); g.fillStyle = d; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); };
  const crete = (yBase, haut, pas, coul, seed)=>{ const rr = hasard(seed); g.fillStyle = coul; g.beginPath(); g.moveTo(-2, hz + 1); let y = yBase;
    for (let x = -2; x <= W + pas; x += pas){ y = Math.max(yBase - haut, Math.min(yBase, y + (rr() - 0.5) * haut * 0.9)); g.lineTo(x, y); } g.lineTo(W + 2, hz + 1); g.closePath(); g.fill(); };
  const cristal = (x, y, h, coul)=>{ g.fillStyle = coul; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.28, y - h * 0.35); g.lineTo(x, y); g.lineTo(x - h * 0.28, y - h * 0.35); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.1, y - h * 0.4); g.lineTo(x, y - h * 0.2); g.closePath(); g.fill(); };
  const sol = (c1, c2, grille)=>{
    g.fillStyle = degrade(hz, H, [c1, c2]); g.fillRect(0, hz, W, H - hz);
    if (grille){   // des lignes qui fuient vers l'horizon : une plaine immense
      g.strokeStyle = grille; g.lineWidth = 0.6;
      for (let i = -8; i <= 8; i++){ g.beginPath(); g.moveTo(W / 2 + i * 6, hz); g.lineTo(W / 2 + i * W * 0.32, H); g.stroke(); }
      for (let j = 1; j < 9; j++){ const y = hz + (H - hz) * Math.pow(j / 9, 1.8); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    }
  };
  if (lieu === 'dehors' || lieu === 'nuit'){
    const nuit = lieu === 'nuit';
    g.fillStyle = degrade(0, hz, nuit ? ['#03041a', '#140f42', '#33246a'] : ['#1e2a74', '#5a46b4', '#c98ed6', '#f2c4d8']); g.fillRect(0, 0, W, hz + 1);
    // une nébuleuse
    halo(W * 0.72, H * 0.14, W * 0.42, 'rgba(240,110,200,A)', nuit ? 0.28 : 0.18); halo(W * 0.32, H * 0.24, W * 0.36, 'rgba(90,210,255,A)', nuit ? 0.22 : 0.14);
    // une planète à anneau et une lune
    g.save(); g.translate(W * 0.8, H * 0.1);
    g.fillStyle = nuit ? '#d8c8f8' : 'rgba(236,222,255,0.92)'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill();
    g.fillStyle = 'rgba(160,130,210,0.45)'; g.beginPath(); g.arc(-4, -3, 6, 0, 7); g.fill(); g.beginPath(); g.arc(6, 5, 3.5, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,220,250,0.75)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 1, 26, 6, -0.25, 0.15, Math.PI - 0.15); g.stroke(); g.restore();
    g.fillStyle = nuit ? '#ffd0ec' : 'rgba(255,214,236,0.9)'; g.beginPath(); g.arc(W * 0.55, H * 0.19, 5, 0, 7); g.fill();
    // les montagnes, de la plus lointaine à la plus proche
    crete(hz - 26, 22, 7, nuit ? '#2a2058' : '#8a6ac8', 3); crete(hz - 12, 16, 5, nuit ? '#1e1846' : '#6a4ea6', 7);
    // la colonie au loin : des dômes et une tour
    const domes = [[0.08, 7], [0.16, 10], [0.62, 8], [0.7, 12], [0.8, 6]];
    domes.forEach(([x, rr])=>{ g.fillStyle = nuit ? '#2c3a6a' : '#e4e8f4'; g.beginPath(); g.arc(W * x, hz - 3, rr, Math.PI, 0); g.fill();
      g.fillStyle = nuit ? '#ffe27a' : '#7ad8f0'; g.fillRect(W * x - 1, hz - 3 - rr * 0.5, 2, 1.5); });
    g.fillStyle = nuit ? '#2c3a6a' : '#d4d9e8'; g.fillRect(W * 0.745, hz - 34, 3, 32); g.fillRect(W * 0.735, hz - 36, 7, 3);
    crete(hz - 2, 6, 4, nuit ? '#174a44' : '#2f8c78', 11);
    sol(nuit ? '#1c5a50' : '#3fae94', nuit ? '#0e2e2a' : '#257462', nuit ? 'rgba(90,240,255,0.18)' : 'rgba(255,255,255,0.12)');
    // des cristaux plantés dans la plaine
    for (let i = 0; i < 7; i++){ const x = 8 + r() * (W - 16), y = hz + 6 + r() * 20; if (Math.abs(x - W * 0.7) < 30 && y < hz + 22) continue; cristal(x, y, 5 + r() * 6, CRISTAUX[i]); }
  } else if (lieu === 'bois'){
    g.fillStyle = degrade(0, hz, ['#120c30', '#2c2066', '#4a3a8a']); g.fillRect(0, 0, W, hz + 1);
    halo(W * 0.5, H * 0.3, W * 0.5, 'rgba(120,230,220,A)', 0.18);
    // deux rangées de troncs mauves et leurs feuillages
    [[0.55, '#2a1e52', '#4a2e86'], [1, '#3a2870', '#7a4ac8']].forEach(([prof, tronc, feuille], n)=>{
      const rr = hasard(40 + n);
      for (let i = 0; i < 6; i++){ const x = rr() * W, l = (6 + rr() * 6) * prof + 3;
        g.fillStyle = tronc; g.fillRect(x - l / 2, 0, l, hz + 4 + n * 6);
        g.fillStyle = feuille; g.beginPath(); g.ellipse(x, 6 + rr() * 14, 24 * prof + 10, 14 * prof + 6, 0, 0, 7); g.fill(); }
    });
    // des rayons de lumière
    g.fillStyle = 'rgba(200,255,250,0.07)';
    for (let i = 0; i < 3; i++){ const x = W * (0.2 + i * 0.3); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 10, 0); g.lineTo(x + 40, hz); g.lineTo(x + 18, hz); g.closePath(); g.fill(); }
    sol('#2e7868', '#163c34', null);
    for (let i = 0; i < 40; i++){ const x = r() * W, y = hz + r() * (H - hz); g.fillStyle = i % 3 ? '#6a44b8' : '#8a5ad8'; g.fillRect(x, y - 3, 1, 3); g.fillRect(x + 2, y - 4, 1, 4); }
  } else if (lieu === 'grotte'){
    g.fillStyle = degrade(0, H, ['#0c0818', '#1e1636', '#2a2044']); g.fillRect(0, 0, W, H);
    crete(hz + 4, 40, 8, '#1a1430', 21); crete(hz + 2, 24, 6, '#241c3e', 23);
    // les stalactites
    g.fillStyle = '#16102a';
    for (let i = 0; i < 14; i++){ const x = r() * W, l = 4 + r() * 6, h = 10 + r() * 34; g.beginPath(); g.moveTo(x - l, 0); g.lineTo(x + l, 0); g.lineTo(x, h); g.closePath(); g.fill(); }
    sol('#2c2442', '#151022', 'rgba(170,120,255,0.1)');
    // des grappes de cristaux sur les parois
    [[0.1, 0.42], [0.88, 0.36], [0.5, 0.47], [0.3, 0.86], [0.78, 0.9]].forEach(([x, y], i)=>{
      halo(W * x, H * y - 6, 26, (['rgba(160,96,240,A)', 'rgba(88,144,240,A)', 'rgba(240,96,176,A)', 'rgba(72,208,96,A)', 'rgba(240,192,48,A)'])[i], 0.35);
      for (let j = 0; j < 4; j++) cristal(W * x + (j - 1.5) * 5, H * y, 7 + (j % 2) * 6, CRISTAUX[(i * 2 + j) % 7]); });
  } else if (lieu === 'interieur'){
    g.fillStyle = degrade(0, hz, ['#c4ccde', '#e6ebf4']); g.fillRect(0, 0, W, hz + 1);
    // une grande baie sur l'espace
    const bx = W * 0.12, bw = W * 0.76, by = H * 0.08, bh = H * 0.24;
    g.fillStyle = degrade(by, by + bh, ['#0a0c2c', '#2a1c5c']); g.fillRect(bx, by, bw, bh);
    g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect(bx + r() * bw, by + r() * bh, 0.8, 0.8);
    g.fillStyle = '#d8c8f8'; g.beginPath(); g.arc(bx + bw * 0.75, by + bh * 0.45, 9, 0, 7); g.fill();
    g.strokeStyle = '#a2acc4'; g.lineWidth = 2; g.strokeRect(bx, by, bw, bh); for (let i = 1; i < 4; i++){ g.beginPath(); g.moveTo(bx + bw * i / 4, by); g.lineTo(bx + bw * i / 4, by + bh); g.stroke(); }
    // des panneaux et des écrans
    g.fillStyle = 'rgba(120,130,160,0.25)'; for (let x = 0; x < W; x += 22) g.fillRect(x, by + bh + 8, 1, hz - by - bh - 8);
    g.fillStyle = '#5ae6ff'; g.fillRect(W * 0.08, hz - 22, 18, 10); g.fillRect(W * 0.8, hz - 26, 14, 14);
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(0, 2, W, 2);
    sol('#b4bdd2', '#8a94ae', 'rgba(255,255,255,0.35)');
  } else if (lieu === 'ville' || lieu === 'villeNuit'){
    const nuit = lieu === 'villeNuit';
    g.fillStyle = degrade(0, hz, nuit ? ['#04051c', '#16124a', '#3a2a78'] : ['#2a3a8c', '#6a5ac4', '#e0a0d0', '#ffd8c8']); g.fillRect(0, 0, W, hz + 1);
    halo(W * 0.25, H * 0.12, W * 0.4, 'rgba(120,200,255,A)', nuit ? 0.2 : 0.14);
    g.fillStyle = nuit ? '#e8dcff' : 'rgba(255,240,250,0.9)'; g.beginPath(); g.arc(W * 0.18, H * 0.1, 10, 0, 7); g.fill();
    // trois rangées de tours, de la plus lointaine à la plus proche, fenêtres allumées
    [[0.55, nuit ? '#1c1848' : '#9a88d0', 26, 60], [0.8, nuit ? '#141038' : '#6e5cae', 18, 44], [1, nuit ? '#0e0c2a' : '#4a3c86', 12, 30]].forEach(([prof, coul, larg, haut], n)=>{
      const rr = hasard(90 + n); let x = -rr() * 10;
      while (x < W){ const l = larg * (0.6 + rr() * 0.8), h = haut * (0.4 + rr()) * prof + 6, y = hz - h + n * 2;
        g.fillStyle = coul; g.fillRect(x, y, l, h + 2);
        if (rr() < 0.4){ g.fillRect(x + l / 2 - 0.5, y - 8, 1, 8); g.fillStyle = '#ff5070'; g.fillRect(x + l / 2 - 1, y - 9, 2, 2); }
        for (let fy = y + 3; fy < hz - 2; fy += 4) for (let fx = x + 2; fx < x + l - 2; fx += 3)
          if (rr() < (nuit ? 0.45 : 0.18)){ g.fillStyle = nuit ? (rr() < 0.8 ? '#ffe08a' : '#7ae8ff') : 'rgba(200,240,255,0.7)'; g.fillRect(fx, fy, 1.2, 1.6); }
        x += l + 2 + rr() * 6; }
    });
    sol(nuit ? '#2a3050' : '#8890b0', nuit ? '#141830' : '#5a6286', nuit ? 'rgba(120,220,255,0.22)' : 'rgba(255,255,255,0.22)');
    // une route lumineuse qui file vers l'horizon
    g.fillStyle = nuit ? 'rgba(120,230,255,0.25)' : 'rgba(255,255,255,0.25)';
    g.beginPath(); g.moveTo(W * 0.47, hz); g.lineTo(W * 0.53, hz); g.lineTo(W * 0.75, H); g.lineTo(W * 0.25, H); g.closePath(); g.fill();
  } else if (lieu === 'neige'){
    g.fillStyle = degrade(0, hz, ['#5a78b8', '#a8c0e8', '#e8f0ff']); g.fillRect(0, 0, W, hz + 1);
    halo(W * 0.7, H * 0.12, W * 0.4, 'rgba(255,255,255,A)', 0.3);
    crete(hz - 40, 40, 14, '#b8c8e4', 61); crete(hz - 18, 26, 10, '#8aa0c8', 62);
    // les neiges éternelles sur les sommets
    g.fillStyle = 'rgba(255,255,255,0.85)'; const rn = hasard(63); for (let i = 0; i < 6; i++){ const x = rn() * W; g.beginPath(); g.moveTo(x - 10, hz - 34); g.lineTo(x, hz - 52 - rn() * 10); g.lineTo(x + 10, hz - 34); g.fill(); }
    sol('#e8eef8', '#a8b8d0', 'rgba(255,255,255,0.4)');
  } else if (lieu === 'forge'){
    g.fillStyle = degrade(0, hz, ['#1a0806', '#4a140a', '#a03a14', '#f08a30']); g.fillRect(0, 0, W, hz + 1);
    halo(W * 0.5, hz, W * 0.6, 'rgba(255,120,40,A)', 0.35);
    // les cheminées des usines, et leur fumée
    const rr = hasard(77);
    for (let i = 0; i < 7; i++){ const x = rr() * W, l = 6 + rr() * 6, h = 30 + rr() * 50;
      g.fillStyle = '#1c0a08'; g.fillRect(x, hz - h, l, h + 2); g.fillStyle = '#ff7020'; g.fillRect(x, hz - h, l, 2);
      g.fillStyle = 'rgba(40,20,20,0.45)'; for (let k = 0; k < 5; k++){ g.beginPath(); g.arc(x + l / 2 + k * 5, hz - h - 8 - k * 9, 6 + k * 2, 0, 7); g.fill(); } }
    crete(hz - 4, 14, 6, '#2a0e0a', 51);
    sol('#3a1a12', '#140806', 'rgba(255,120,40,0.18)');
    // des coulées de lave dans le sol
    g.strokeStyle = 'rgba(255,110,30,0.7)'; g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++){ g.beginPath(); let x = rr() * W, y = hz + 4; g.moveTo(x, y); for (let k = 0; k < 8; k++){ x += (rr() - 0.5) * 30; y += (H - hz) / 8; g.lineTo(x, y); } g.stroke(); }
  } else if (lieu === 'tour'){
    g.fillStyle = degrade(0, hz, ['#14060c', '#2a0c18', '#401424']); g.fillRect(0, 0, W, hz + 1);
    // les cuves d'extraction : des robots qui flottent dans le liquide
    for (let i = 0; i < 5; i++){ const x = W * (0.1 + i * 0.2), y = hz - 6, l = 20, h = hz * 0.62;
      halo(x, y - h / 2, 30, 'rgba(255,60,90,A)', 0.25);
      g.fillStyle = 'rgba(255,90,120,0.18)'; g.fillRect(x - l / 2, y - h, l, h);
      g.strokeStyle = '#8a2a3c'; g.lineWidth = 1.5; g.strokeRect(x - l / 2, y - h, l, h);
      g.fillStyle = '#5a1828'; g.fillRect(x - l / 2 - 2, y - h - 5, l + 4, 5); g.fillRect(x - l / 2 - 2, y, l + 4, 5);
      g.fillStyle = 'rgba(30,10,16,0.75)'; g.beginPath(); g.arc(x, y - h * 0.55, 5, 0, 7); g.fill(); g.fillRect(x - 4, y - h * 0.5, 8, 10); }
    g.fillStyle = 'rgba(255,60,90,0.6)'; g.fillRect(0, hz - 2, W, 1);
    sol('#3a1624', '#160810', 'rgba(255,80,110,0.2)');
  } else {   // arène
    g.fillStyle = degrade(0, hz, ['#08061c', '#1c1446', '#2e2268']); g.fillRect(0, 0, W, hz + 1);
    // les gradins, pleins de petites lumières
    for (let n = 0; n < 3; n++){ const y = hz - 14 - n * 14; g.fillStyle = ['#2a2258', '#221c4a', '#1a163c'][n]; g.fillRect(0, y, W, 13);
      for (let i = 0; i < 40; i++){ g.fillStyle = CRISTAUX[(i + n) % 7]; g.globalAlpha = 0.6; g.fillRect(r() * W, y + 3 + r() * 7, 1, 1); } g.globalAlpha = 1; }
    // l'emblème des sept cristaux
    const ex = W * 0.74, ey = H * 0.13;
    halo(ex, ey, 40, 'rgba(255,255,255,A)', 0.2);
    for (let i = 0; i < 7; i++){ const a = i / 7 * Math.PI * 2 - Math.PI / 2; cristal(ex + Math.cos(a) * 15, ey + Math.sin(a) * 15 + 5, 9, CRISTAUX[i]); }
    sol('#262050', '#120e2a', 'rgba(255,90,200,0.22)');
  }
  // la finition commune : une brume à l'horizon, des éclats au premier plan, et un léger vignettage
  const brume = g.createLinearGradient(0, hz - 14, 0, hz + 18); brume.addColorStop(0, 'rgba(255,255,255,0)'); brume.addColorStop(0.5, lieu === 'grotte' || lieu === 'tour' ? 'rgba(120,60,140,0.18)' : 'rgba(255,255,255,0.16)'); brume.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = brume; g.fillRect(0, hz - 14, W, 32);
  const rp = hasard(lieu.length * 31 + 5);
  if (lieu !== 'interieur' && lieu !== 'arene') for (let i = 0; i < 5; i++){   // gros cristaux flous tout près de l'écran
    const x = (i % 2 ? W - rp() * W * 0.3 : rp() * W * 0.3), y = H * (0.86 + rp() * 0.12);
    g.save(); g.globalAlpha = 0.55; g.filter = 'blur(1.5px)'; cristal(x, y, 14 + rp() * 16, CRISTAUX[(i * 3 + lieu.length) % 7]); g.restore(); }
  const v = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.45, Math.max(W, H) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,4,20,0.45)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}
function fondCombat(t, W, H, lieu){
  const cle = lieu + ':' + W + 'x' + H + ':' + ECHELLE;
  const c = fondsCaches[cle] || (fondsCaches[cle] = peindreFond(lieu, W, H));
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(c, -6, -6, W + 12, H + 12); ctx.restore();
  const hz = Math.round(H * 0.33);
  // ce qui bouge
  if (lieu === 'dehors' || lieu === 'nuit'){
    const nuit = lieu === 'nuit';
    for (let i = 0; i < (nuit ? 40 : 16); i++){ const r = hasard(i * 29 + 7), x = r() * W, y = r() * hz * 0.85, s = Math.sin(t / 500 + i * 1.7);
      if (s > -0.4){ ctx.fillStyle = 'rgba(255,255,255,' + ((nuit ? 0.6 : 0.35) + 0.3 * s) + ')'; ctx.fillRect(x, y, s > 0.8 ? 1.5 : 1, s > 0.8 ? 1.5 : 1); } }
    if (nuit){   // une aurore qui ondule
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let b = 0; b < 2; b++){ ctx.strokeStyle = b ? 'rgba(255,90,200,0.12)' : 'rgba(90,255,200,0.16)'; ctx.lineWidth = 8; ctx.beginPath();
        for (let x = 0; x <= W; x += 6) ctx.lineTo(x, H * (0.17 + b * 0.05) + Math.sin(x / 22 + t / 1400 + b) * 6); ctx.stroke(); }
      ctx.restore();
    }
    // une navette qui traverse le ciel de temps en temps
    const p = (t / 9000) % 1; if (p < 0.4){ const x = -10 + p / 0.4 * (W + 20), y = H * 0.3 - p * 20;
      ctx.fillStyle = nuit ? '#ffe27a' : '#ffffff'; ctx.fillRect(x, y, 3, 1); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - 8, y, 8, 1); }
  } else if (lieu === 'bois'){
    for (let i = 0; i < 18; i++){ const r = hasard(i * 61 + 3), ph = r() * 6, x = (r() * W + Math.sin(t / 1300 + ph) * 12), y = (r() * H - t / 60 * (0.3 + r() * 0.4)) % H;
      const yy = y < 0 ? y + H : y; ctx.fillStyle = i % 2 ? 'rgba(122,244,255,0.85)' : 'rgba(255,138,224,0.85)'; ctx.fillRect(x, yy, 1.5, 1.5);
      ctx.fillStyle = i % 2 ? 'rgba(122,244,255,0.2)' : 'rgba(255,138,224,0.2)'; ctx.fillRect(x - 1, yy - 1, 3.5, 3.5); }
  } else if (lieu === 'grotte'){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    [[0.1, 0.42], [0.88, 0.36], [0.5, 0.47]].forEach(([x, y], i)=>{ const a = 0.08 + 0.07 * Math.sin(t / 700 + i * 2);
      const d = ctx.createRadialGradient(W * x, H * y - 6, 0, W * x, H * y - 6, 30); d.addColorStop(0, 'rgba(200,160,255,' + a + ')'); d.addColorStop(1, 'rgba(200,160,255,0)');
      ctx.fillStyle = d; ctx.fillRect(W * x - 30, H * y - 36, 60, 60); });
    ctx.restore();
    for (let i = 0; i < 12; i++){ const r = hasard(i * 43 + 9), x = r() * W, y = (r() * H + t / 90) % H; ctx.fillStyle = 'rgba(210,190,255,0.35)'; ctx.fillRect(x, y, 1, 1); }
  } else if (lieu === 'neige'){
    for (let i = 0; i < 40; i++){ const r = hasard(i * 23 + 9), x = (r() * W + Math.sin(t / 700 + i) * 10 + t / 60) % W, y = (t / (25 + r() * 25) + r() * H) % H;
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x, y, 1.5, 1.5); }
  } else if (lieu === 'forge'){
    for (let i = 0; i < 26; i++){ const r = hasard(i * 19 + 4), x = (r() * W + Math.sin(t / 900 + i) * 8), y = H - ((t / (20 + r() * 30) + r() * H) % H);
      ctx.fillStyle = i % 3 ? 'rgba(255,150,40,0.8)' : 'rgba(255,220,120,0.9)'; ctx.fillRect(x, y, 1.2, 1.2); }
  } else if (lieu === 'arene'){
    // des projecteurs qui balaient l'arène
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    [0.15, 0.85].forEach((x, i)=>{ const a = Math.sin(t / 1500 + i * 2) * 0.35;
      ctx.fillStyle = i ? 'rgba(255,90,200,0.08)' : 'rgba(90,220,255,0.08)';
      ctx.beginPath(); ctx.moveTo(W * x, 0); ctx.lineTo(W * (0.5 + a) - 30, H * 0.9); ctx.lineTo(W * (0.5 + a) + 30, H * 0.9); ctx.closePath(); ctx.fill(); });
    ctx.restore();
  }
}
