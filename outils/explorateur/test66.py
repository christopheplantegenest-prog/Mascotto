# Lot 2 de la galaxie : chaque nouvelle zone se charge, tout y est atteignable depuis l'arrivée
import asyncio, json
from playwright.async_api import async_playwright
ZONES_N = ['stationHalo','stationHaloGuilde','stationHaloMarche','stationHaloBar','haloIV','haloIVGrotte','forgeQuai','forgeGuilde','forgeFonderie','braiseIII']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); logs=[]
        pg.on('pageerror', lambda e: logs.append(str(e)))
        await pg.goto('http://localhost:8765/explorateur/index.html'); await pg.wait_for_function("typeof partieLancee!=='undefined' && partieLancee", timeout=60000)
        E = pg.evaluate; ok = True
        print('objets inconnus :', await E("""Object.values(ZONES).flatMap(z=>(z.objets||[]).map(o=>o.quoi)).filter(q=>!OBJETS[q]).join(',')"""))
        print('décors inconnus :', await E(f"""{json.dumps(ZONES_N)}.flatMap(id=>(ZONES[id].meubles||[]).map(m=>m.d)).filter(d=>!DECORS[d]).join(',')"""))
        print('robots inconnus :', await E(f"""{json.dumps(ZONES_N)}.flatMap(id=>[...((ZONES[id].rencontres||{{}}).liste||[]).map(l=>l[0]), ...(ZONES[id].pnj||[]).flatMap(p=>p.dresseur?p.dresseur.robots.map(r=>r[0]):[])]).filter(e=>!ESPECES[e]).join(',')"""))
        print('gains inconnus :', await E(f"""{json.dumps(ZONES_N)}.flatMap(id=>(ZONES[id].pnj||[]).flatMap(p=>p.dresseur?Object.keys(p.dresseur.gain||{{}}):[])).filter(k=>k!=='argent'&&!OBJETS[k]).join(',')"""))
        # arrivées : d'où on entre dans chaque zone
        arr = await E("""(()=>{ const a={}; const add=(z,x,y)=>{(a[z]=a[z]||[]).push([x,y])};
          for(const [id,z] of Object.entries(ZONES)) for(const s of (z.sorties||[])) add(s.vers,s.ax,s.ay);
          for(const s of ['halo','braise','colonie']){ const S=ESPACE.SYS(s); if(S.amarre) add(S.amarre.zone,S.amarre.x,S.amarre.y); if(S.pose) add(S.pose.zone,S.pose.x,S.pose.y); }
          return a; })()""")
        for z in ZONES_N:
            res = await E(f"""(()=>{{ entrerZone('{z}', {arr[z][0][0]}, {arr[z][0][1]}, 'haut'); const L=zone.L,H=zone.H, vu=new Set(), f=[[joueur.cx,joueur.cy]];
              const k=(x,y)=>x+','+y; vu.add(k(joueur.cx,joueur.cy));
              while(f.length){{ const [x,y]=f.shift(); if(sortieEn(x,y)) continue; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){{ const nx=x+dx,ny=y+dy,c=k(nx,ny); if(vu.has(c)) continue;
                if(sortieEn(nx,ny) || (!estBloque(nx,ny) || persoEn(nx,ny))){{ if(persoEn(nx,ny)&&!sortieEn(nx,ny)) {{ vu.add(c); continue; }} vu.add(c); f.push([nx,ny]); }} }} }}
              const proche=(x,y,l=1,h=1)=>{{ for(let i=x-1;i<=x+l;i++) for(let j=y-1;j<=y+h;j++) if(vu.has(k(i,j)) && !persoEn(i,j)) return true; return false; }};
              const pb=[];
              (zone.sorties||[]).forEach(s=>{{ if(!vu.has(k(s.x,s.y))) pb.push('sortie '+s.vers); }});
              (zone.meubles||[]).forEach(m=>{{ if((m.action||m.lire) && !proche(m.x,m.y,m.l,m.h)) pb.push('meuble '+m.d+'@'+m.x+','+m.y); }});
              (zone.objets||[]).forEach(o=>{{ if(estBloque(o.x,o.y)&&!objetEn(o.x,o.y)) pb.push('objet sur obstacle '+o.id); if(!proche(o.x,o.y)) pb.push('objet '+o.id); }});
              (zone.pnj||[]).forEach(p=>{{ if(!proche(p.x,p.y)) pb.push('pnj '+p.id); if('TF~#oPWwVvRKkYy%|Q '.includes(tuile(p.x,p.y))) pb.push('pnj sur obstacle '+p.id); }});
              return [zone.L+'x'+zone.H, vu.size, pb]; }})()""")
            print(z, res); ok &= not res[2]
        print('OK' if ok else 'ÉCHEC', logs); await b.close()
asyncio.run(main())
