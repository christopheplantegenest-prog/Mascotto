"""LE ROBOT-JOUEUR : lance une partie neuve du mini-jeu Explorateur, la fait jouer par sonde.js
(accéléré), et écrit le rapport de tout ce qui cloche dans robot/rapport.md (+ rapport.json).
   python3 joueur.py [minutes] [vitesse] [sauvegarde.json]"""
import asyncio, json, sys, time, os
from playwright.async_api import async_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
MINUTES = float(sys.argv[1]) if len(sys.argv) > 1 else 30
VITESSE = float(sys.argv[2]) if len(sys.argv) > 2 else 6
DEPART = sys.argv[3] if len(sys.argv) > 3 else None
ACCEL = """(()=>{ const K = %s; const pn = performance.now.bind(performance), t0 = pn();
  performance.now = ()=> t0 + (pn() - t0) * K;
  const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb)=> raf((t)=> cb(t0 + (t - t0) * K));
  const st = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a)=> st(f, (ms || 0) / K, ...a);
  const si = window.setInterval.bind(window); window.setInterval = (f, ms, ...a)=> si(f, Math.max(4, (ms || 0) / K), ...a);
  try { navigator.serviceWorker.register = ()=> Promise.reject(new Error('pas de sw pour le robot')); } catch(e){}
})();""" % VITESSE
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=1, has_touch=True)
        await ctx.add_init_script(ACCEL)
        if DEPART:
            await ctx.add_init_script("localStorage.setItem('explorateur-partie-1', %s);" % json.dumps(open(DEPART).read()))
        pg = await ctx.new_page(); externes = []
        pg.on('pageerror', lambda e: externes.append(str(e)))
        await pg.goto('http://localhost:8765/explorateur/index.html')
        await pg.wait_for_function("typeof partieLancee !== 'undefined' && partieLancee", timeout=60000)
        await pg.add_script_tag(path=os.path.join(ICI, 'sonde.js'))
        await pg.evaluate("ROBOT.lance = ROBOT.jouer(%s).then(f=> ROBOT.termine = true).catch(e=> { ROBOT.probleme('robot', 'le robot a planté : ' + e, e.stack); ROBOT.termine = true; }); 0" % MINUTES)
        t0 = time.time(); dernier = 0
        while True:
            await asyncio.sleep(10)
            etat = await pg.evaluate("[!!ROBOT.termine, ROBOT.journal.length, zone.id, Object.keys(D.drapeaux).filter(k=>D.drapeaux[k]).length, D.equipe.map(r=>r.esp+' '+r.niv).join(', '), ROBOT.problemes.length]")
            j = await pg.evaluate("ROBOT.journal.slice(%d)" % dernier); dernier += len(j)
            for l in j[-6:]: print('   ', l)
            print('[%4d s] zone %s · drapeaux %d · équipe %s · problèmes %d' % (time.time() - t0, etat[2], etat[3], etat[4], etat[5]), flush=True)
            sv = await pg.evaluate("localStorage.getItem(CLE_SAUVEGARDE)")
            if sv: open(os.path.join(ICI, 'sauvegarde-en-cours.json'), 'w').write(sv)
            if etat[0] or time.time() - t0 > MINUTES * 60 / VITESSE * 1.0 + 120: break
        r = await pg.evaluate("ROBOT.rapport()")
        r['externes'] = externes
        await pg.screenshot(path=os.path.join(ICI, 'fin.png'))
        sauvegarde = await pg.evaluate("localStorage.getItem(CLE_SAUVEGARDE)")
        if sauvegarde: open(os.path.join(ICI, 'sauvegarde-fin.json'), 'w').write(sauvegarde)
        json.dump(r, open(os.path.join(ICI, 'rapport.json'), 'w'), ensure_ascii=False, indent=1)
        ecrire_rapport(r)
        await b.close()
def ecrire_rapport(r):
    L = ['# Rapport du robot-joueur', '', 'Fin : %s · zone %s · drapeaux %d · pas %d · répliques lues %d · soins raccourcis %d' % ('GÉNÉRIQUE' if r['fini'] else 'non', r['zone'], r['drapeaux'], r['pas'], r['lignes'], r['soins']),
         'Équipe : ' + ', '.join(r['equipe']), '']
    par = {}
    for pb in r['problemes']: par.setdefault(pb['genre'], []).append(pb)
    for g, l in par.items():
        L.append('## %s (%d)' % (g, len(l)))
        for pb in l: L.append('- [%s, %d drap.] %s %s' % (pb['zone'], pb['drapeaux'], pb['texte'], ('— ' + pb['info'][:200].replace('\n', ' ')) if pb['info'] else ''))
        L.append('')
    if r['externes']: L += ['## erreurs vues par le navigateur'] + ['- ' + e for e in r['externes'][:30]] + ['']
    L.append('## combats contre des dresseurs')
    for c in r['combats']:
        L.append('- %s %s (%s) — équipe moy. %s, max %s — %s en %d tours' % (c['zone'], c['dresseur'] or 'sauvage', ', '.join(c['ennemis']), c['moyen'], c['max'], 'gagné' if c['gagne'] else 'PERDU', c['tours']))
    L += ['', '## personnages sans image dessinée', ', '.join(r['sansImage']), '', '## journal (fin)'] + ['- ' + l for l in r['journal'][-120:]]
    open(os.path.join(ICI, 'rapport.md'), 'w').write('\n'.join(L))
    print('\n'.join(L[:60]))
asyncio.run(main())
