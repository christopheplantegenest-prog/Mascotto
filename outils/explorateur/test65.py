# Phase spatiale, lot 1 : décollage d'Aurum, vol, Halo-7 à pied, Halo IV, retour, reprise du vol
import asyncio, json
from playwright.async_api import async_playwright
async def clics(pg, n=12):
    for i in range(n):
        await pg.wait_for_timeout(180)
        if await pg.evaluate("!!dialogue"): await pg.evaluate("entree.aAppui=true")
async def choisir(pg, motif):
    for i in range(60):
        await pg.wait_for_timeout(150)
        if await pg.evaluate("pile.length>0"): break
        if await pg.evaluate("!!dialogue"): await pg.evaluate("entree.aAppui=true")
    return await pg.evaluate(f"(()=>{{const o=pile[pile.length-1]; if(!o) return 'pas de menu'; const i=o.items.findIndex(i=>/{motif}/.test(i.t||i.html||'')); if(i<0) return 'absent'; o.items[i].f(); return 'ok'}})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':393,'height':852}); pg = await ctx.new_page(); pg.set_default_timeout(8000); logs=[]
        pg.on('pageerror', lambda e: logs.append(str(e))); pg.on('console', lambda m: m.type=='error' and logs.append(m.text))
        await pg.goto('http://localhost:8765/explorateur/index.html'); await pg.wait_for_function("typeof partieLancee!=='undefined' && partieLancee", timeout=60000)
        E = pg.evaluate; ok = True
        await E("dialogue=null; bulle.style.display='none'; occupe=0; D.equipe=[nouveauRobot('banquier',60),nouveauRobot('souverain',60)]; D.drapeaux={fin:true,marine:true,navetteAurum:true}; D.argent=5000; entrerZone('aurum', 15, 18, 'haut'); majPersonnages()")
        print('pilote visible :', await E("!!persoEn(15,17)"))
        # parler à Aya
        await E("joueur.dir='haut'; interagir()"); await clics(pg, 8)
        print('  question :', await choisir(pg, 'Décoller')); await clics(pg, 3); await pg.wait_for_timeout(500)
        r = await E("[mode, ESPACE.actif, D.drapeaux.vaisseau, ESPACE.E().sys]"); print('en vol :', r); ok &= r[1]
        await pg.screenshot(path='/tmp/s1.png')
        # saut vers Halo par la carte
        await E("ESPACE._t.carte=true"); await pg.wait_for_timeout(200)
        px,py = await E("(()=>{const p=ESPACE._t.carteVersEcran(ESPACE.SYS('halo'));return [p.x,p.y]})()")
        await pg.mouse.click(px, py); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/s2.png')
        await pg.click('#espacePanneau [data-oui]'); await pg.wait_for_timeout(2200)
        r = await E("[ESPACE.E().sys, Math.round(ESPACE.E().carb)]"); print('saut :', r); ok &= r[0]=='halo'
        # miner un astéroïde, viser au doigt
        await E("const t=ESPACE._t, V=t.V; t.rocs.length=0; t.pirates.forEach(p=>{p.x=p.patrX=4900;p.y=p.patrY=4900}); 0")
        await E("(()=>{const t=ESPACE._t,V=t.V; ESPACE._t.rocs.push({x:V.x+130,y:V.y-60,r:40,vx:0,vy:0,rot:0,vr:0,pv:56,forme:[[40,0],[0,40],[-40,0],[0,-40]],type:'or'}); })()")
        sx,sy = await E("(()=>{const t=ESPACE._t,V=t.V,r=t.rocs[0],z=Math.min(1,Math.max(.62,Math.min(innerWidth,innerHeight)/620));return [(r.x-V.x)*z+innerWidth/2,(r.y-V.y)*z+innerHeight/2]})()")
        await pg.mouse.click(sx, sy); await pg.wait_for_timeout(3500)
        r = await E("JSON.stringify(ESPACE.E().soute)"); print('soute :', r)
        await pg.screenshot(path='/tmp/s3.png')
        # s'amarrer : on entre à pied dans Halo-7
        await E("const t=ESPACE._t; t.V.x=t.station.x; t.V.y=t.station.y+200; t.V.vx=t.V.vy=0"); await pg.wait_for_timeout(300)
        print('bouton :', await E("document.getElementById('eAmarrer').textContent"), await pg.is_visible('#eAmarrer'))
        await pg.click('#eAmarrer'); await pg.wait_for_timeout(1500)
        r = await E("[zone.id, joueur.cx, joueur.cy, mode, ESPACE.actif, occupe]"); print('station :', r); ok &= r[0]=='stationHalo'
        await pg.screenshot(path='/tmp/s4.png')
        # guichet de la guilde (comptoir), prendre un contrat
        await E("entrerZone('stationHaloGuilde', 8, 10, 'haut')"); await pg.wait_for_timeout(300)
        await E("void zone.meubles.find(m=>m.d==='comptoir').action()"); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/s5.png')
        await pg.click('#espacePanneau [data-prendre="0"]'); await pg.click('#espacePanneau [data-fin]')
        print('contrats :', await E("ESPACE.E().missions.map(m=>m.type+':'+m.sys).join(' ')"))
        # comptoir du minerai : vendre
        await E("entrerZone('stationHaloMarche', 11, 12, 'haut')"); await pg.wait_for_timeout(300)
        av = await E("D.argent"); await E("void zone.meubles[0].action()"); await pg.wait_for_timeout(300)
        if await E("ESPACE.E().soute.or>0"): await pg.click('#espacePanneau [data-vendre="or"]')
        await pg.click('#espacePanneau [data-fin]'); print('vente :', av, '→', await E("D.argent"))
        # infirmerie et boutique
        await E("void zone.meubles.find(m=>m.d==='comptoirSoin').action()"); await clics(pg, 10); print('soin :', await E("D.soin && D.soin.zone"))
        await E("void zone.meubles[1].action()"); await pg.wait_for_timeout(300)
        print('boutique :', await choisir(pg, 'Capsule'), await E("pile.length? pile[pile.length-1].items.length : 0"))
        for i in range(4):
            await E("pile.length && pile[pile.length-1].annuler && pile[pile.length-1].annuler()"); await clics(pg, 3)
        # le chasseur de primes est un dresseur
        print('Dax :', await E("JSON.stringify(ZONES.stationHaloGuilde.pnj.find(p=>p.id==='chasseurHalo').dresseur.robots)"))
        await E("dialogue=null; bulle.style.display='none'; occupe=0; pile.length=0; entrerZone('stationHalo', 10, 12, 'haut')"); await pg.wait_for_timeout(300)
        # repartir par la porte
        await E("dialogue=null; bulle.style.display='none'; occupe=0; pile.length=0")
        await E("void zone.meubles.find(m=>m.d==='porteVerre').action()"); await pg.wait_for_timeout(300); print('  porte :', await choisir(pg, 'Décoller')); await pg.wait_for_timeout(700)
        r = await E("[ESPACE.actif, ESPACE.E().sys]"); print('redécollé :', r); ok &= r[0]
        # se poser sur Halo IV
        await E("const t=ESPACE._t; t.V.x=t.planete.x-t.planete.r-100; t.V.y=t.planete.y; t.V.vx=t.V.vy=0"); await pg.wait_for_timeout(300)
        print('bouton :', await E("document.getElementById('eAmarrer').textContent"))
        await pg.click('#eAmarrer'); await pg.wait_for_timeout(1500)
        r = await E("[zone.id, joueur.cx, joueur.cy, mode]"); print('Halo IV :', r); ok &= r[0]=='haloIV'
        await pg.screenshot(path='/tmp/s6.png')
        await E("void zone.meubles.find(m=>m.d==='statue').lire && 0"); 
        await E("void (async()=>{ const l=zone.meubles.find(m=>m.d==='statue').lire(); await parle(l); })()"); await clics(pg, 8)
        print('ruines lues :', await E("D.drapeaux.haloRuines"))
        # reprise après rechargement en plein vol
        await E("dialogue=null; occupe=0; pile.length=0; void zone.meubles.find(m=>m.d==='epave').action()"); await pg.wait_for_timeout(300); await choisir(pg, 'Décoller'); await pg.wait_for_timeout(5000)
        print('vol sauvé :', await E("JSON.stringify(ESPACE.E().vol)"))
        await pg.reload(); await pg.wait_for_function("typeof partieLancee!=='undefined' && partieLancee", timeout=60000); await pg.wait_for_timeout(2500)
        r = await E("[ESPACE.actif, ESPACE.E().sys, mode]"); print('après rechargement :', r); ok &= r[0]
        # retour à la Colonie : Aurum
        await E("ESPACE._t.construireSysteme('colonie'); ESPACE._t.placer('planete')"); await pg.wait_for_timeout(300)
        await pg.click('#eAmarrer'); await pg.wait_for_timeout(1500)
        r = await E("[zone.id, joueur.cx, joueur.cy, ESPACE.actif]"); print('retour Aurum :', r); ok &= r[0]=='aurum'
        print('OK' if ok else 'ÉCHEC', logs); await b.close()
asyncio.run(main())
