/* =====================================================================================
   LE DÉPLACEMENT AU TRACÉ (option du MENU) : on dessine le chemin du doigt, le héros le suit.
   Un simple toucher garde le comportement habituel (aller, parler, entrer).
   Le trait passe par des cases ; entre deux cases du trait, le héros prend le plus court
   (il contourne un petit obstacle). La dernière case compte comme un toucher : parler, entrer…
   ===================================================================================== */
let modeTrace = false, trace = [], traceEnCours = false;
try { modeTrace = localStorage.getItem('explorateur-trace') === 'oui'; } catch(e){}
function basculerTrace(){ modeTrace = !modeTrace; try { localStorage.setItem('explorateur-trace', modeTrace ? 'oui' : 'non'); } catch(e){} }
function traceDebut(c){ trace = [{ x:c.x, y:c.y }]; traceEnCours = true; }
function traceAjoute(c){
  if (!traceEnCours) return;
  let d = trace[trace.length - 1];
  if (d.x === c.x && d.y === c.y) return;
  // le doigt va vite : on bouche les trous case par case (d'abord le plus grand écart)
  while (d.x !== c.x || d.y !== c.y){
    const dx = c.x - d.x, dy = c.y - d.y;
    d = Math.abs(dx) >= Math.abs(dy) ? { x:d.x + Math.sign(dx), y:d.y } : { x:d.x, y:d.y + Math.sign(dy) };
    const i = trace.findIndex(p=> p.x === d.x && p.y === d.y);
    if (i >= 0 && i === trace.length - 2) trace.pop();   // on revient sur ses pas : on efface le bout
    else trace.push(d);
  }
}
function traceFin(){
  if (!traceEnCours) return; traceEnCours = false;
  if (mode !== 'monde' || occupe || dialogue || pile.length){ trace = []; return; }
  if (trace.length < 3){ const c = trace[trace.length - 1]; trace = []; planifier(c); return; }   // un toucher (ou presque)
  const fin = trace[trace.length - 1];
  // les cases du trait où l'on peut marcher ; le trait peut partir d'ailleurs que du héros
  const pts = trace.filter((p, i)=> i < trace.length - 1 && passable(p.x, p.y));
  let [px, py] = origine(); const dirs = [];
  for (const p of pts){
    if (p.x === px && p.y === py) continue;
    const ch = cheminVers([[p.x, p.y]], [px, py]);
    if (ch === null || ch.length > 12) continue;            // case hors d'atteinte : on la saute
    ch.forEach(d=>{ dirs.push(d); px += DIRS[d][0]; py += DIRS[d][1]; });
  }
  chemin = dirs; cheminCourse = dirs.length > 6; viser = fin;
  auBout = { toucher:{ x:fin.x, y:fin.y } };
  trace = trace.slice();   // on garde le trait affiché pendant la marche ; il s'efface case par case
}
/* le trait, dessiné sur le sol : lumineux pendant qu'on dessine, puis il s'efface derrière le héros */
function dessinerTrace(temps, camX, camY){
  if (!trace.length) return;
  if (!traceEnCours){   // on retire les cases déjà parcourues
    const i = trace.findIndex(p=> p.x === joueur.cx && p.y === joueur.cy);
    if (i >= 0) trace.splice(0, i + 1);
    if (!chemin.length && !auBout){ trace = []; return; }
  }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pt = (p)=> [p.x * T + T / 2 - camX, p.y * T + T / 2 - camY];
  [[7, 'rgba(40,200,255,0.25)'], [3, 'rgba(160,240,255,0.9)']].forEach(([l, c])=>{
    ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath();
    trace.forEach((p, i)=>{ const [x, y] = pt(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); if (trace.length === 1){ const [x, y] = pt(trace[0]); ctx.lineTo(x + 0.1, y); } ctx.stroke(); });
  const [fx, fy] = pt(trace[trace.length - 1]), k = (Math.sin(temps / 150) + 1) / 2;
  ctx.fillStyle = 'rgba(255,255,255,' + (0.6 + 0.4 * k) + ')'; ctx.beginPath(); ctx.arc(fx, fy, 3 + k * 1.5, 0, 7); ctx.fill();
  ctx.restore();
}
