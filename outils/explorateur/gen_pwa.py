"""Rend le mini-jeu installable comme une appli à part, qui garde TOUT dans le téléphone.
   - manifest.json + icônes ;
   - sw.js : la liste de tous les fichiers avec leur empreinte. À l'installation, il télécharge tout ;
     à chaque mise à jour, il ne retélécharge QUE les fichiers qui ont changé."""
import hashlib, json, os
from PIL import Image, ImageDraw
RAC = '/home/claude/mascotto/explorateur'
# --- l'icône : un robot-capsule sur un dégradé nuit
def icone(n):
    im = Image.new('RGBA', (n, n)); d = ImageDraw.Draw(im)
    for y in range(n):
        k = y / n; d.line([(0, y), (n, y)], fill=(int(36 + 54 * k), int(53 - 11 * k), int(126 + 8 * k), 255))
    c = n / 2; r = n * 0.3
    d.ellipse([c - r, c - r * 0.95, c + r, c + r * 1.05], fill=(232, 236, 244, 255))
    d.chord([c - r, c - r * 0.95, c + r, c + r * 1.05], 180, 360, fill=(232, 64, 96, 255))
    d.rectangle([c - r, c - n * 0.018, c + r, c + n * 0.018], fill=(30, 30, 46, 255))
    rr = n * 0.075; d.ellipse([c - rr, c - rr, c + rr, c + rr], fill=(30, 30, 46, 255)); rr2 = n * 0.045; d.ellipse([c - rr2, c - rr2, c + rr2, c + rr2], fill=(128, 232, 255, 255))
    d.ellipse([c - r * 0.55, c - r * 0.75, c - r * 0.2, c - r * 0.45], fill=(255, 255, 255, 160))
    return im
for n in (192, 512): icone(n).save(f'{RAC}/icone-{n}.png')
json.dump({ 'name':'Explorateur', 'short_name':'Explorateur', 'start_url':'./index.html', 'scope':'./', 'display':'fullscreen', 'orientation':'portrait',
  'background_color':'#24357e', 'theme_color':'#24357e', 'icons':[{ 'src':'icone-192.png', 'sizes':'192x192', 'type':'image/png' }, { 'src':'icone-512.png', 'sizes':'512x512', 'type':'image/png', 'purpose':'any maskable' }] },
  open(f'{RAC}/manifest.json', 'w'), ensure_ascii=False, indent=1)
# --- la liste des fichiers et leurs empreintes
fichiers = {}
for base, _, noms in os.walk(RAC):
    for nm in noms:
        p = os.path.join(base, nm); rel = os.path.relpath(p, RAC).replace(os.sep, '/')
        if rel == 'sw.js' or rel.startswith('img/r/'): continue   # img/r : les originaux, le jeu prend les carrés de img/c
        fichiers[rel] = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10]
version = hashlib.sha1(json.dumps(fichiers, sort_keys=True).encode()).hexdigest()[:10]
sw = '''/* Explorateur — tout le jeu gardé dans le téléphone (fabriqué par gen_pwa.py, ne pas modifier à la main).
   Installation : on télécharge chaque fichier ; ceux qui n'ont pas changé depuis la version d'avant sont repris
   du téléphone au lieu d'être retéléchargés. Ensuite, tout est servi depuis le téléphone, même hors ligne. */
const VERSION = '%s';
const FICHIERS = %s;
const CACHE = 'explorateur-' + VERSION;
self.addEventListener('install', (ev)=>{
  ev.waitUntil((async ()=>{
    const neuf = await caches.open(CACHE);
    const ancienNom = (await caches.keys()).filter(k=> k.startsWith('explorateur-') && k !== CACHE).pop();
    const ancien = ancienNom ? await caches.open(ancienNom) : null;
    let empreintes = {};
    try { const r = await caches.match('empreintes.json', { cacheName:'explorateur-meta' }); if (r) empreintes = await r.json(); } catch(e){}
    for (const [f, h] of Object.entries(FICHIERS)){
      const url = new URL(f, self.registration.scope).href;
      if (ancien && empreintes[f] === h){ const r = await ancien.match(url); if (r){ await neuf.put(url, r); continue; } }
      for (let essai = 0; essai < 3; essai++){ try { const r = await fetch(url, { cache:'no-store' }); if (r.ok){ await neuf.put(url, r); break; } } catch(e){} }
    }
    const meta = await caches.open('explorateur-meta'); await meta.put('empreintes.json', new Response(JSON.stringify(FICHIERS)));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', (ev)=>{
  ev.waitUntil((async ()=>{ for (const k of await caches.keys()) if (k.startsWith('explorateur-') && k !== CACHE && k !== 'explorateur-meta' && k !== 'explorateur-mascotto') await caches.delete(k); await self.clients.claim(); })());
});
self.addEventListener('fetch', (ev)=>{
  if (ev.request.method !== 'GET') return;
  ev.respondWith((async ()=>{
    const c = await caches.open(CACHE);
    const url = ev.request.url.split('?')[0].split('#')[0];
    // la page du jeu : celle du téléphone, tout de suite (démarrage instantané) ;
    // la nouvelle version, s'il y en a une, arrive par l'installation d'un nouveau sw.js
    const page = ev.request.mode === 'navigate' || url.endsWith('/index.html') || url.endsWith('/');
    if (page){
      const cle = url.endsWith('/') ? url + 'index.html' : url;
      const enCache = await c.match(cle); if (enCache) return enCache;
      try { return await fetch(cle); } catch(e){ return new Response('', { status:504 }); }
    }
    const r = await c.match(url);
    if (r) return r;
    try { return await fetch(ev.request); } catch(e){ return new Response('', { status:504 }); }
  })());
});
''' % (version, json.dumps(fichiers, ensure_ascii=False))
open(f'{RAC}/sw.js', 'w').write(sw)
print('sw.js', version, len(fichiers), 'fichiers')
