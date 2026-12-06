"""Audit rapide sans jouer : toutes les zones, à plusieurs moments de l'histoire (sauvegardes du robot)."""
import asyncio, json, sys
from playwright.async_api import async_playwright
SAUVES = sys.argv[1:]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); tout = []
        for sv in SAUVES:
            ctx = await b.new_context(viewport={'width':393,'height':852})
            await ctx.add_init_script("localStorage.setItem('explorateur-partie-1', %s);" % json.dumps(open(sv).read()))
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://localhost:8765/explorateur/index.html'); await pg.wait_for_function("typeof partieLancee!=='undefined' && partieLancee", timeout=60000)
            await pg.add_script_tag(path='/home/claude/outils/expl/robot/sonde.js'); await pg.wait_for_timeout(500)
            r = await pg.evaluate("""(()=>{ dialogue=null; bulle.style.display='none'; occupe=0; const z0 = zone.id, x0 = joueur.cx, y0 = joueur.cy;
              for (const id of Object.keys(ZONES)){ try { entrerZone(id, 1, 1, 'bas'); ROBOT.verifierZoneTest(); } catch(e){ ROBOT.probleme('erreur', 'zone ' + id + ' : ' + e); } }
              ROBOT.verifierDoublons(); entrerZone(z0, x0, y0, 'bas'); return ROBOT.problemes; })()""")
            for x in r: x['sauvegarde'] = sv
            tout += r + [{'genre':'erreur', 'texte':e, 'sauvegarde':sv} for e in errs]
            await ctx.close()
        vus = set()
        for x in tout:
            k = x['genre'] + x['texte']
            if k in vus: continue
            vus.add(k); print('-', x['genre'], '·', x['texte'], '·', x.get('sauvegarde',''))
        await b.close()
asyncio.run(main())
