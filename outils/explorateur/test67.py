# Braise : s'amarrer à Forge-Braise, se poser sur Braise III, lire l'Aube ; la piste des colons
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':393,'height':852})).new_page(); pg.set_default_timeout(8000); logs=[]
        pg.on('pageerror', lambda e: logs.append(str(e)))
        await pg.goto('http://localhost:8765/explorateur/index.html'); await pg.wait_for_function("typeof partieLancee!=='undefined' && partieLancee", timeout=60000)
        E = pg.evaluate; ok = True
        await E("dialogue=null; occupe=0; D.equipe=[nouveauRobot('banquier',60)]; D.drapeaux={fin:true,vaisseau:true}; entrerZone('aurum',14,16,'bas')")
        await E("void ESPACE.decoller('braise','station')"); await pg.wait_for_timeout(600)
        await pg.click('#eAmarrer'); await pg.wait_for_timeout(1500)
        r = await E("[zone.id, joueur.cx, joueur.cy]"); print('Forge-Braise :', r); ok &= r[0]=='forgeQuai'
        print('barman avant :', await E("ZONES.stationHaloBar.pnj.find(p=>p.id==='barman').parler()[0]"))
        await E("void zone.meubles[0].action()"); await pg.wait_for_timeout(300)
        for i in range(30):
            await pg.wait_for_timeout(150)
            if await E("pile.length>0"): break
            if await E("!!dialogue"): await E("entree.aAppui=true")
        await E("pile[pile.length-1].items[0].f()"); await pg.wait_for_timeout(700)
        await E("const t=ESPACE._t; t.V.x=t.planete.x-t.planete.r-100; t.V.y=t.planete.y; t.V.vx=t.V.vy=0"); await pg.wait_for_timeout(300)
        await pg.click('#eAmarrer'); await pg.wait_for_timeout(1500)
        r = await E("[zone.id, joueur.cx, joueur.cy]"); print('Braise III :', r); ok &= r[0]=='braiseIII'
        l = await E("zone.meubles.find(m=>m.d==='ordi').lire()"); print('Aube :', l[1][:60]); ok &= await E("D.drapeaux.braiseAube")
        print('barman après :', await E("ZONES.stationHaloBar.pnj.find(p=>p.id==='barman').parler()[0]"))
        print('OK' if ok else 'ÉCHEC', logs); await b.close()
asyncio.run(main())
