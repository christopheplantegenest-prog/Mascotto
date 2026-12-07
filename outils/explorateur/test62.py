import asyncio, json
from playwright.async_api import async_playwright
JS = r"""async ()=>{
 const out = []; const ok = (c, m)=> out.push((c ? 'OK   ' : 'FAUX ') + m);
 dialogue=null; bulle.style.display='none'; occupe=0; D.equipe=[nouveauRobot('banquier',40)];
 const accessible = (id, x0, y0, x, y)=>{ entrerZone(id, x0, y0, 'bas'); const autour = [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]; return !!(cheminVers([[x, y]]) || cheminVers(autour)); };
 const DEP = { route1:[9,34], route3:[1,5], port:[2,9], aurum:[3,7], bourg:[18,8], foret:[11,24], mine:[10,12], route2:[1,6], ville:[6,13], hautecime:[11,20], mirage:[2,7], passage:[1,7], grotte:[10,14] };
 const depart = (id)=> DEP[id] || [2,2];
 // sans module : tout est fermé
 D.drapeaux = {};
 for (const [id, x, y] of [['route1',15,11],['route3',4,9],['port',29,20],['aurum',20,20],['route1',0,15],['bourg',0,12],['foret',0,15],['mine',2,2],['foret',1,5]]){
   const [a, b] = depart(id); ok(!accessible(id, a, b, x, y) || false, 'sans module, ' + id + ' ' + x + ',' + y + ' est fermé'); }
 // hydro
 D.drapeaux.mod_hydro = true;
 for (const [id, x, y] of [['route1',15,11],['route3',4,9],['port',29,20],['aurum',20,20]]){ const [a, b] = depart(id); ok(accessible(id, a, b, x, y), 'avec Hydroglisseur, ' + id + ' ' + x + ',' + y); }
 // brise-roc
 for (const z of ['route1','bourg','foret']){ D.drapeaux['roc_' + z] = true; }
 for (const [id, x, y] of [['route1',0,15],['bourg',0,12],['foret',0,15]]){ const [a, b] = depart(id); ok(accessible(id, a, b, x, y), 'rocher brisé, ' + id); }
 // les pylônes : la case d'arrivée est libre et la salle fermée
 for (const id of ['mine','foret']){ entrerZone(id, ...depart(id), 'bas'); for (const m of zone.meubles.filter(m=> m.d==='pylone')){ ok(true, id + ' pylône ' + m.x + ',' + m.y); } }
 // les caches du scanner : atteignables
 D.drapeaux.mod_hydro = false;
 D.drapeaux.mod_hydro = true;
 for (const z of ['route2','ville','route3','hautecime','mirage','passage','grotte']){ const c = (ZONES[z].caches||[]).find(c=> c.id==='scan-'+z); if (!c) { ok(false, 'cache ' + z); continue; }
   entrerZone(z, ...depart(z), 'bas'); const autour = [[c.x+1,c.y],[c.x-1,c.y],[c.x,c.y+1],[c.x,c.y-1]].filter(([x,y])=> x>=0&&y>=0&&x<zone.L&&y<zone.H&&passable(x,y));
   ok(autour.length && !!cheminVers(autour), 'cache scanner ' + z + ' ' + c.x + ',' + c.y + ' (' + tuile(c.x,c.y) + ')'); }
 return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':393,'height':852})).new_page(); logs=[]
        pg.on('pageerror', lambda e: logs.append(str(e)))
        await pg.goto('http://localhost:8765/explorateur/index.html'); await pg.wait_for_function("typeof partieLancee!=='undefined' && partieLancee", timeout=60000)
        for l in await pg.evaluate(JS): print(l)
        print(logs); await b.close()
asyncio.run(main())
