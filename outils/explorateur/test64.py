# Retours du 07/12 : toucher réel de l'écran (eau, îlot, pylône), ration sur un robot
import asyncio
from playwright.async_api import async_playwright
async def clics(pg, n=12):
    for i in range(n):
        await pg.wait_for_timeout(200)
        if await pg.evaluate("!!dialogue"): await pg.evaluate("entree.aAppui=true")
async def toucher(pg, x, y):
    # touche la case (x,y) comme un doigt
    px, py = await pg.evaluate(f"""(()=>{{const r=cv.getBoundingClientRect(),k=LARG/r.width;
      return [r.left+(({x}*T+8)-cam.x)/k, r.top+(({y}*T+8)-cam.y)/k];}})()""")
    await pg.mouse.move(px, py); await pg.mouse.down(); await pg.wait_for_timeout(60); await pg.mouse.up()
async def attendreArret(pg, ms=6000):
    for i in range(ms//150):
        await pg.wait_for_timeout(150)
        if await pg.evaluate("!chemin.length && joueur.t>=1 && !occupe"): return
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':393,'height':852})).new_page(); logs=[]
        pg.on('pageerror', lambda e: logs.append(str(e)))
        await pg.goto('http://localhost:8765/explorateur/index.html'); await pg.wait_for_function("typeof partieLancee!=='undefined' && partieLancee", timeout=60000)
        E = pg.evaluate; ok = True
        await E("dialogue=null; bulle.style.display='none'; occupe=0; D.equipe=[nouveauRobot('banquier',40)]; D.drapeaux={mod_hydro:true,vuSurf:true}; D.sac.canne=1")
        # 1) route 1 : l'objet sur l'îlot (15,11), atteint en touchant l'objet
        await E("entrerZone('route1', 12, 9, 'bas'); zone.rencontres=null; ZONES.route1.rencontresEau=null"); await pg.wait_for_timeout(500)
        print('îlot route1 :', await E("[tuile(15,11), objetEn(15,11)&&objetEn(15,11).quoi]"))
        await toucher(pg, 15, 11); await attendreArret(pg); await clics(pg, 6)
        r = await E("[joueur.cx, joueur.cy, !!D.pris['mod-r1'], D.sac.ct_hydrocanon||0]"); print('  ramassé ?', r); ok &= r[2]
        # 2) toucher l'eau avec la canne dans le sac : on glisse, pas de pêche
        await E("entrerZone('port', 20, 16, 'bas'); ZONES.port.rencontresEau.taux=0"); await pg.wait_for_timeout(500)
        eau = await E("(()=>{for(let y=17;y<zone.H;y++) if(tuile(20,y)==='~') return y; return -1})()")
        await toucher(pg, 20, eau+1); await attendreArret(pg); await clics(pg, 4)
        r = await E("[joueur.cx, joueur.cy, tuile(joueur.cx,joueur.cy), combat?'combat':'']"); print('eau du port :', eau, r); ok &= r[2]=='~'
        # l'îlot de l'épave
        await toucher(pg, 25, 19); await attendreArret(pg, 9000); await clics(pg, 4)
        await toucher(pg, 29, 20); await attendreArret(pg, 9000); await clics(pg, 6)
        r = await E("[joueur.cx, joueur.cy, !!D.pris['mod-p1']]"); print('épave :', r); ok &= r[2]
        # 3) pylônes : sans grappin (message), avec grappin (on traverse)
        for z, x0, y0 in [('mine', 1, 6), ('foret', 5, 6)]:
            await E(f"D.drapeaux.mod_grappin=false; entrerZone('{z}', {x0}, {y0}, 'bas'); zone.rencontres=null"); await pg.wait_for_timeout(500)
            pyl = await E("zone.meubles.filter(m=>m.d==='pylone').map(m=>[m.x,m.y])"); print(z, 'pylônes', pyl)
            for (px, py) in pyl:
                await E(f"D.drapeaux.mod_grappin=true; joueur.cx=joueur.vx={x0}; joueur.cy=joueur.vy={y0}")
                await toucher(pg, px, py); await attendreArret(pg, 8000); await pg.wait_for_timeout(1500); await clics(pg, 4)
                print('   toucher', (px, py), '→', await E("[joueur.cx, joueur.cy]"))
        # 4) la ration sur un robot : refusée, le robot reste intact
        await E("D.sac.ration=1; entrerZone('bourg', 18, 8, 'bas')")
        await E("void menuSac(false)"); await pg.wait_for_timeout(300)
        await E("(()=>{const it=pile[pile.length-1].items; it[it.findIndex(i=>/Ration/.test(i.html||''))].f();})()"); await clics(pg, 4)
        r = await E("[D.sac.ration, D.equipe[0].pv, pile.length]"); print('ration :', r); ok &= r[0]==1 and r[1]>0
        print('combat (ration absente) :', await E("Object.keys(OBJETS).filter(k=>D.sac[k]>0 && !(OBJETS[k].ct||OBJETS[k].cle||tenuSeul(OBJETS[k])||sansEffet(OBJETS[k]))).includes('ration')"))
        # 5) un robot déjà cassé (PV NaN) est réparé au chargement
        await E("D.equipe[0].pv=NaN; sauver(); charger(); deduireLieuxVus()")
        r = await E("[D.equipe[0].pv, D.equipe[0].pvAff]"); print('réparé :', r)
        print('OK' if ok else 'ÉCHEC', logs); await b.close()
asyncio.run(main())
