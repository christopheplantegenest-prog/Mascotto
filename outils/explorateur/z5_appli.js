/* =====================================================================================
   LE MINI-JEU COMME UNE APPLI À PART
   Le service (sw.js) garde tous les fichiers du jeu dans le téléphone : après le premier
   lancement, tout s'ouvre sans rien télécharger, même sans internet. Une mise à jour ne
   retélécharge que les fichiers qui ont changé.
   « INSTALLER LE JEU » apparaît dans le MENU quand le téléphone propose l'installation.
   ===================================================================================== */
let invitationInstall = null;
window.addEventListener('beforeinstallprompt', (e)=>{ e.preventDefault(); invitationInstall = e; });
window.addEventListener('appinstalled', ()=>{ invitationInstall = null; });
const jeuInstalle = ()=> matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const dansMascotto = ()=> { try { return window.top !== window; } catch(e){ return true; } };
function peutInstaller(){ return dansMascotto() || !jeuInstalle(); }
async function installerJeu(){
  // ouvert dans Mascotto : l'installation n'est possible que dans Chrome, sur la page du jeu
  if (dansMascotto()){
    await parle(['Le jeu va s\'ouvrir dans Chrome.', 'Là, touche INSTALLER, ou le menu ⋮ puis « Installer l\'application ».']);
    const url = new URL('index.html', location.href).href;
    try { await navigator.clipboard.writeText(url); } catch(e){}
    // Android : on force l'ouverture dans Chrome (sinon l'appli Mascotto l'ouvrirait chez elle)
    const cible = /Android/i.test(navigator.userAgent) ? 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end' : url;
    window.open(cible, '_blank'); return; }
  if (invitationInstall){
    const e = invitationInstall; invitationInstall = null;
    e.prompt(); const choix = await e.userChoice.catch(()=> null);
    if (choix && choix.outcome === 'accepted'){ await parle(['Explorateur est installé ! Son icône est sur ton écran d\'accueil.']); return; }
  }
  await parle(['Dans Chrome : touche le menu ⋮ en haut à droite,', 'puis « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».']);
}
if ('serviceWorker' in navigator) window.addEventListener('load', ()=> navigator.serviceWorker.register('sw.js').catch(()=>{}));

/* LES IMAGES POSÉES DANS MASCOTTO, GARDÉES POUR L'APPLI INSTALLÉE
   Quand le jeu est ouvert depuis Mascotto, les images que les fichiers du jeu n'ont pas encore
   (planches posées depuis le dernier export) sont rangées dans le téléphone. L'appli installée,
   qui n'a pas accès à Mascotto, les reprend de là au démarrage : il suffit d'avoir ouvert le jeu
   une fois depuis Mascotto. */
const CACHE_MASCOTTO = 'explorateur-mascotto';
const cleGardee = (genre, k)=> new URL('mascotto/' + genre + '/' + encodeURIComponent(k), location.href).href;
async function garderImage(genre, k, src){
  try { const r = await fetch(src); if (!r.ok) return; const c = await caches.open(CACHE_MASCOTTO);
    await c.put(cleGardee(genre, k), new Response(await r.blob(), { headers:{ 'content-type': r.headers.get('content-type') || 'image/png' } })); } catch(e){}
}
function poserPersoHD(k, src){ const im = new Image(); im.onload = ()=>{ const c = canevas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); PERSO_HD[k] = c; }; im.src = src; }
async function reprendreImagesGardees(){
  try {
    if (!('caches' in window)) return;
    const c = await caches.open(CACHE_MASCOTTO);
    for (const req of await c.keys()){
      const m = req.url.match(/\/mascotto\/(d|p)\/([^/?#]+)$/); if (!m) continue;
      const genre = m[1], k = decodeURIComponent(m[2]);
      if (genre === 'd' ? FICHIERS_DECOR[k] : FICHIERS_PERSOS[k]){ c.delete(req); continue; }   // l'export l'a rangée dans les fichiers : plus besoin
      const r = await c.match(req); if (!r) continue;
      const url = URL.createObjectURL(await r.blob());
      if (genre === 'd') poserImageDecor(k, url); else poserPersoHD(k, url);
    }
  } catch(e){}
}
const chargerRobotsHDSeul = chargerRobotsHD;
chargerRobotsHD = async function(){
  let P = null; try { P = window.parent !== window ? window.parent : null; } catch(e){}
  if (!P) return;   // les images gardées sont déjà posées pendant l'écran de chargement
  if (typeof P.explorateurRefsDecor === 'function' && typeof P.internalizeSceneImage === 'function'){
    try { await synchroImages({ refs: async ()=> ({ decors: await P.explorateurRefsDecor(), persos: typeof P.explorateurRefsPersos === 'function' ? await P.explorateurRefsPersos() : {} }),
      image: (ref)=> P.internalizeSceneImage(ref) }); } catch(e){}
    return; }
  try {
    if (typeof P.explorateurImagesDecor === 'function'){ const dec = await P.explorateurImagesDecor();
      for (const [k, src] of Object.entries(dec || {})){ if (FICHIERS_DECOR[k] || !src) continue; poserImageDecor(k, src); garderImage('d', k, src); } }
    if (typeof P.explorateurImagesPersos === 'function'){ const ps = await P.explorateurImagesPersos();
      for (const [k, src] of Object.entries(ps || {})){ if (FICHIERS_PERSOS[k] || !src) continue; poserPersoHD(k, src); garderImage('p', k, src); } }
  } catch(e){ await reprendreImagesGardees(); }
};

/* REPRENDRE LÀ OÙ ON EN ÉTAIT
   Quand on quitte l'appli (autre appli, écran éteint), la partie est notée tout de suite : si le
   téléphone ferme le jeu en arrière-plan, il repart exactement au même endroit. */
const noterEnPartant = ()=>{ try { if (D && joueur && mode === 'monde') sauver(); } catch(e){} };
document.addEventListener('visibilitychange', ()=>{ if (document.hidden) noterEnPartant(); });
window.addEventListener('pagehide', noterEnPartant);
/* une nouvelle version arrivée pendant l'écran de chargement : on la prend tout de suite ;
   plus tard, elle attend le prochain lancement (jamais de rechargement en pleine partie) */
let partieLancee = false;
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('controllerchange', ()=>{ if (!partieLancee && navigator.serviceWorker.controller) location.reload(); });

/* L'APPLI INSTALLÉE VA CHERCHER ELLE-MÊME LES IMAGES DANS LA BASE DE MASCOTTO
   (planches posées dans 🧰 À finir et pas encore rangées dans les fichiers du jeu).
   Au premier lancement en ligne, elles arrivent en quelques secondes ; ensuite elles sont dans
   le téléphone et s'affichent tout de suite, même sans réseau. Une planche reposée est reprise. */
const CONFIG_MASCOTTO = { apiKey:'AIzaSyDYZ24YFOuL9s2TmgAyiEwCf1PtZeeSgTc', authDomain:'mascotto-a2afc.firebaseapp.com', projectId:'mascotto-a2afc',
  storageBucket:'mascotto-a2afc.firebasestorage.app', messagingSenderId:'467516847674', appId:'1:467516847674:web:f8ad795768ea6757d92703' };
const CLE_REFS_MASCOTTO = 'explorateur-refs-mascotto';
function chargerScript(src){ return new Promise((ok, ko)=>{ const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }
/* une source d'images : refs() → { decors:{clé:ref}, persos:{clé:ref} } ; image(ref) → dataURL
   On ne redemande QUE les images nouvelles ou reposées (on garde la référence de chacune),
   six à la fois, et chacune s'affiche dès qu'elle arrive. */
async function synchroImages(source){
  const tout = await source.refs(); let connus = {}; try { connus = JSON.parse(localStorage.getItem(CLE_REFS_MASCOTTO) || '{}'); } catch(e){}
  const cache = await caches.open(CACHE_MASCOTTO), travail = [];
  for (const [genre, liste, fichiers] of [['d', tout.decors || {}, FICHIERS_DECOR], ['p', tout.persos || {}, FICHIERS_PERSOS]])
    for (const [k, ref] of Object.entries(liste)){ if (fichiers[k] || !ref) continue;
      const deja = connus[genre + ':' + k] === ref && (genre === 'd' ? DECOR_HD[k] && DECOR_HD[k].hd : PERSO_HD[k]);
      if (!deja) travail.push([genre, k, ref]); }
  let n = 0;
  const ouvrier = async ()=>{ while (travail.length){ const [genre, k, ref] = travail.shift();
    try { const src = await source.image(ref); if (!src) continue;
      if (genre === 'd') poserImageDecor(k, src); else poserPersoHD(k, src);
      await garderImage(genre, k, src); connus[genre + ':' + k] = ref; n++;
      try { localStorage.setItem(CLE_REFS_MASCOTTO, JSON.stringify(connus)); } catch(e){}
    } catch(e){} } };
  await Promise.all([1, 2, 3, 4, 5, 6].map(ouvrier));
  return n;
}
async function synchroMascotto(){
  if (navigator.onLine === false) return 0;
  const V = 'https://www.gstatic.com/firebasejs/10.14.1/';
  await chargerScript(V + 'firebase-app-compat.js'); await chargerScript(V + 'firebase-firestore-compat.js'); await chargerScript(V + 'firebase-auth-compat.js');
  if (!firebase.apps.length) firebase.initializeApp(CONFIG_MASCOTTO);
  try { await new Promise(ok=>{ const fin = firebase.auth().onAuthStateChanged(()=>{ fin(); ok(); }); setTimeout(ok, 4000); }); } catch(e){}
  const base = firebase.firestore().collection('scene_images');
  return synchroImages({ refs: async ()=>{ const d = await base.doc('explorateur_robots').get(); return d.exists ? d.data() || {} : {}; },
    image: async (ref)=>{ const im = await base.doc(ref).get(); return im.exists ? im.data().dataUrl : ''; } });
}
const chargerRobotsHDAvecMascotto = chargerRobotsHD;
chargerRobotsHD = async function(){
  await chargerRobotsHDAvecMascotto();
  let seul = true; try { seul = window.parent === window; } catch(e){ seul = false; }
  if (seul) synchroMascotto().catch(()=>{});
};

/* AU DÉMARRAGE : les images gardées dans le téléphone (planches posées dans Mascotto) sont chargées
   PENDANT l'écran de chargement, comme celles des fichiers : on ne voit jamais un bonhomme dessiné
   en attendant. (Avant, elles arrivaient après le début de la partie.) */
function imageAttendue(url){ const im = new Image(); im.src = url; return im.decode().then(()=> im, ()=> null); }
reprendreImagesGardees = async function(){
  try {
    if (!('caches' in window)) return;
    const c = await caches.open(CACHE_MASCOTTO), taches = [];
    for (const req of await c.keys()){
      const m = req.url.match(/\/mascotto\/(d|p)\/([^/?#]+)$/); if (!m) continue;
      const genre = m[1], k = decodeURIComponent(m[2]);
      if (genre === 'd' ? FICHIERS_DECOR[k] : FICHIERS_PERSOS[k]){ c.delete(req); continue; }
      taches.push(c.match(req).then(r=> r && r.blob()).then(b=> b && imageAttendue(URL.createObjectURL(b))).then(im=>{ if (!im) return;
        if (genre === 'd'){ im.hd = true; DECOR_HD[k] = im; } else PERSO_HD[k] = im; }).catch(()=>{}));
    }
    await Promise.all(taches);
  } catch(e){}
};
{ const chargerFichiersSeuls = chargerImagesFichiers;
  chargerImagesFichiers = function(){ return Promise.all([chargerFichiersSeuls(), Promise.race([reprendreImagesGardees(), new Promise(r=> setTimeout(r, 8000))])]); }; }
