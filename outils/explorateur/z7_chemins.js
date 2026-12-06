/* =====================================================================================
   LES CHEMINS QUI NE MÈNENT NULLE PART
   Une route qui finit dans les arbres ou dans la lave fait croire à un passage : on les
   raccourcit. Une sortie cachée dans les arbres (Mirage → Ascension) reçoit sa route.
   ===================================================================================== */
function retoucherPlan(id, cases, ch){
  const z = ZONES[id]; if (!z) return;
  cases.forEach(([x, y])=>{ const r = z.plan[y]; if (r && x >= 0 && x < r.length) z.plan[y] = r.slice(0, x) + ch + r.slice(x + 1); });
}
const colonne = (x, y0, y1)=> Array.from({ length:y1 - y0 + 1 }, (_, i)=> [x, y0 + i]);
const rangee  = (y, x0, x1)=> Array.from({ length:x1 - x0 + 1 }, (_, i)=> [x0 + i, y]);
// Mirage : la route monte vers l'Ascension entre la boutique et la Galerie, puis passe la barricade ;
// plus de route au sud
retoucherPlan('mirage', colonne(13, 1, 6), '=');
retoucherPlan('mirage', [[12, 1], [11, 1], [11, 0]], '=');
retoucherPlan('mirage', colonne(11, 8, 17), '.');
retoucherPlan('mirage', rangee(7, 32, 34), '.');
// Aurum, Hautecime : la grande rue s'arrête à la première maison au lieu de buter contre le bord
retoucherPlan('aurum', rangee(7, 1, 3), '.');
retoucherPlan('hautecime', rangee(12, 1, 3), 'n');
// Route 4 : la route tourne vers l'entrée de la mine au lieu de finir dans les arbres
retoucherPlan('route4', rangee(7, 17, 18), '.');
retoucherPlan('route4', colonne(16, 5, 6), '=');
// Hauts-Fourneaux, Festin : la rue du sud finissait dans la lave ou dans les arbres
retoucherPlan('hautsFourneaux', colonne(12, 8, 18), 'g');
retoucherPlan('festin', colonne(11, 9, 18), '.');
// Route 3 : la trouée dans les arbres du nord ne menait nulle part
retoucherPlan('route3', rangee(1, 13, 17), 'T');
// le lampadaire qui gênait la nouvelle route de Mirage se range au coin de la boutique
(ZONES.mirage.accessoires || []).forEach(a=>{ if (a[0] === 'lampadaire' && a[1] === 13 && a[2] === 6) a[1] = 12; });
// un trajet tracé (toucher l'écran) ne passe jamais par une porte ou une sortie qu'on n'a pas visée :
// sinon on ressortait d'une arène en voulant aller au fond de la salle
const eviterAvantSorties = eviterEn;
eviterEn = function(x, y){ return eviterAvantSorties(x, y) || !!sortieEn(x, y); };
