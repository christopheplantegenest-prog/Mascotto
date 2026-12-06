function dessinerPerso(coul){
  const poses = {};
  ['bas','haut','gauche','droite'].forEach(dir=>{
    poses[dir] = [0, 1, 2].map(pose=>{
      const s = canevas(16, 20), g = s.getContext('2d');
      const marche = pose === 0 ? 0 : (pose === 1 ? 1 : -1);
      const yb = pose === 0 ? 0 : -1;          // le corps monte d'un pixel quand on fait un pas
      if (dir === 'bas' || dir === 'haut'){
        // jambes
        const lg = marche === 1 ? 2 : 0, ld = marche === -1 ? 2 : 0;
        px(g, 5, 15 + yb, 2, 4 - lg, coul.pantalon); px(g, 9, 15 + yb, 2, 4 - ld, coul.pantalon);
        px(g, 5, 18 + yb - lg, 2, 1, coul.chaussure); px(g, 9, 18 + yb - ld, 2, 1, coul.chaussure);
        // corps et bras
        px(g, 4, 10 + yb, 8, 6, coul.haut); px(g, 4, 14 + yb, 8, 1, coul.haut2);
        px(g, 3, 10 + yb + (marche === -1 ? 1 : 0), 1, 4, coul.peau); px(g, 12, 10 + yb + (marche === 1 ? 1 : 0), 1, 4, coul.peau);
        // tête
        px(g, 4, 3 + yb, 8, 7, coul.peau);
        if (dir === 'bas'){
          px(g, 3, 1 + yb, 10, 3, coul.casquette); px(g, 3, 4 + yb, 10, 1, coul.visiere);
          px(g, 3, 4 + yb, 1, 4, coul.cheveux); px(g, 12, 4 + yb, 1, 4, coul.cheveux);
          px(g, 5, 6 + yb, 1, 2, P.contour); px(g, 10, 6 + yb, 1, 2, P.contour); px(g, 7, 8 + yb, 2, 1, coul.peau2);
        } else {
          px(g, 3, 1 + yb, 10, 4, coul.casquette); px(g, 3, 5 + yb, 10, 4, coul.cheveux); px(g, 6, 2 + yb, 4, 1, coul.blanc);
        }
      } else {
        // profil (dessiné vers la gauche, retourné pour la droite)
        const av = marche !== 0 ? 2 : 0;
        px(g, 6 - av, 15 + yb, 2, 4, coul.pantalon); px(g, 8 + av, 15 + yb, 2, 4, coul.pantalon);
        px(g, 6 - av, 18 + yb, 2, 1, coul.chaussure); px(g, 8 + av, 18 + yb, 2, 1, coul.chaussure);
        px(g, 5, 10 + yb, 6, 6, coul.haut); px(g, 5, 14 + yb, 6, 1, coul.haut2);
        px(g, 7 + (marche ? 1 : 0), 11 + yb, 2, 4, coul.peau);
        px(g, 4, 3 + yb, 8, 7, coul.peau); px(g, 4, 1 + yb, 9, 3, coul.casquette); px(g, 2, 4 + yb, 5, 1, coul.visiere);
        px(g, 8, 4 + yb, 4, 5, coul.cheveux); px(g, 5, 6 + yb, 1, 2, P.contour);
      }
      let c = avecContour(s);
      if (dir === 'droite'){ const m = canevas(16, 20), mg = m.getContext('2d'); mg.translate(16, 0); mg.scale(-1, 1); mg.drawImage(c, 0, 0); c = m; }
      return c;
    });
  });
  // ombre au sol
  const o = canevas(16, 6), og = o.getContext('2d'); og.fillStyle = 'rgba(0,0,0,.22)';
  og.beginPath(); og.ellipse(8, 3, 6, 2.5, 0, 0, Math.PI * 2); og.fill(); poses.ombre = o;
  return poses;
}

