/* =====================================================================================
   LES PLANCHES DES BÂTIMENTS (lot 1) : chaque ville a ses propres bâtiments dessinés
   (centre, boutique, deux maisons, arène) et les grands bâtiments ont leur vraie image.
   Tant qu'une planche n'est pas posée dans Mascotto, on garde l'image teintée d'avant :
   rien ne disparaît. Une image posée remplace d'elle-même celle de secours.
   ===================================================================================== */
const copieHD = (s)=> s;
Object.assign(VARIANTES_HD, {
  centrePort:['centre', copieHD], boutiquePort:['boutique', copieHD], arenePort:['arene', copieHD],
  maisonPort:['maison', copieHD], maisonPort2:['maison', copieHD],
});
['Or', 'Forge', 'Mirage', 'Cime', 'Festin'].forEach(v=>{ const m = VARIANTES_HD['maison' + v]; if (m) VARIANTES_HD['maison' + v + '2'] = [m[0], m[1]]; });
CADRE_HD.usineForge = [7.6, 7];
(function relancerPlanches(){ let reste = 0; for (const [cle, [src, f]] of Object.entries(VARIANTES_HD)){ if (DECOR_HD[cle]) continue; if (DECOR_HD[src]) DECOR_HD[cle] = f(DECOR_HD[src]); else reste++; } if (reste) setTimeout(relancerPlanches, 400); })();
