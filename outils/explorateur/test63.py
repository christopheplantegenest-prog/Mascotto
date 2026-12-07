import asyncio
from playwright.async_api import async_playwright
async def clics(pg, n=12):
    for i in range(n):
        await pg.wait_for_timeout(200)
        if await pg.evaluate("!!dialogue"): await pg.evaluate("entree.aAppui=true")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':393,'height':852})).new_page(); logs=[]
        pg.on('pageerror', lambda e: logs.append(str(e)))
        await pg.goto('http://localhost:8765/explorateur/index.html'); await pg.wait_for_function("typeof partieLancee!=='undefined' && partieLancee", timeout=60000)
        E = pg.evaluate
        await E("dialogue=null; bulle.style.display='none'; occupe=0; D.equipe=[nouveauRobot('banquier',40)]; D.drapeaux={}")
        # 1) Marine donne l'hydroglisseur
        await E("void ZONES.arene2.pnj.find(p=>p.id==='marine').dresseur.ensuite()"); await clics(pg, 15)
        print('module hydro :', await E("aModule('hydro')"))
        # 2) glisser sur l'eau de la baie
        await E("zone.rencontresEau=null; entrerZone('port', 20, 16, 'bas'); ZONES.port.rencontresEau.taux=0")
        await E("essayerPas('bas')"); await pg.wait_for_timeout(600); await clics(pg, 6); await E("essayerPas('bas')"); await pg.wait_for_timeout(600)
        print('sur l\'eau :', await E("[joueur.cx, joueur.cy, tuile(joueur.cx, joueur.cy)]"))
        await pg.screenshot(path='/tmp/m_surf.png')
        # 3) le rocher fissuré
        await E("D.drapeaux.mod_briseRoc=true; entrerZone('route1', 2, 15, 'gauche')")
        await E("void zone.meubles.find(m=>m.d==='rocFissure').action()"); await clics(pg, 10)
        print('rocher :', await E("[D.drapeaux.roc_route1, passable(1,15)]"))
        # 4) grappin
        await E("D.drapeaux.mod_grappin=true; entrerZone('mine', 1, 6, 'bas')")
        await E("void zone.meubles.find(m=>m.d==='pylone' && m.x===1).action()"); await pg.wait_for_timeout(1500)
        print('grappin :', await E("[zone.id, joueur.cx, joueur.cy]"))
        await pg.screenshot(path='/tmp/m_grappin.png')
        # 5) balise : MENU → MODULES → Balise → Port-Galet
        await E("D.drapeaux.mod_balise=true; D.drapeaux.marine=true; entrerZone('bourg', 18, 8, 'bas')")
        await E("void ouvrirMenuPrincipal()"); await pg.wait_for_timeout(400)
        print('menu :', await E("pile[pile.length-1].items.map(i=>i.t||i.html||'').join(' | ').replace(/<[^>]+>/g,'')"))
        await E("pile[pile.length-1].items[2].f()"); await pg.wait_for_timeout(400)
        print('modules :', await E("pile[pile.length-1].items.map(i=>(i.t||i.html||'')).join(' | ').replace(/<[^>]+>/g,' ')"))
        await E("(()=>{ const it = pile[pile.length-1].items; it[it.findIndex(i=>/Balise/.test(i.html||''))].f(); })()"); await pg.wait_for_timeout(400)
        print('villes :', await E("pile[pile.length-1].items.map(i=>i.t||i.html).join(' | ')"))
        await E("(()=>{ const it = pile[pile.length-1].items; it[it.findIndex(i=>/Port/.test(i.t||i.html))].f(); })()"); await pg.wait_for_timeout(2500)
        print('balise :', await E("[zone.id, joueur.cx, joueur.cy, occupe, pile.length]"))
        # 6) scanner
        await E("D.drapeaux.mod_scanner=true; entrerZone('grotte', 18, 6, 'haut')"); await pg.wait_for_timeout(700); await pg.screenshot(path='/tmp/m_scanner.png')
        print(logs); await b.close()
asyncio.run(main())
