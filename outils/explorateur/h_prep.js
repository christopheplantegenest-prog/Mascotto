function preparerTuiles(){
  for (let v = 0; v < 4; v++) TUILES['herbe' + v] = tuileHerbe(100 + v * 31, false, 0);
  TUILES.fleurs0 = tuileHerbe(200, true, 0); TUILES.fleurs1 = tuileHerbe(200, true, 1);
  TUILES.haute0 = tuileHauteHerbe(0); TUILES.haute1 = tuileHauteHerbe(1);
  for (let v = 0; v < 3; v++) TUILES['chemin' + v] = tuileChemin(300 + v * 17);
  for (let f = 0; f < 8; f++) TUILES['eau' + f] = tuileEau(f);
  TUILES.arbre = tuileArbre(); TUILES.barriere = tuileBarriere(); TUILES.roche = tuileRoche(); TUILES.panneau = tuilePanneau();
  /* le haut des hautes herbes, redessiné PAR-DESSUS les pieds de celui qui y marche */
  const hh = canevas(T, T), g = hh.getContext('2d'); g.drawImage(TUILES.haute0, 0, 8, T, 8, 0, 8, T, 8); TUILES.hauteDessus = hh;
}

