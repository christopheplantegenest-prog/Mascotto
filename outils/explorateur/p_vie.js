/* ---------- De la vie dans les centres de soin : des gens qui attendent, et qui parlent de la colonie ---------- */
Object.assign(HD_BATIMENT, { centre3:'centre', boutique3:'boutique', maisonAurum:'maison' });
ZONES.centre.pnj.push(
  { id:'cs1-tech', x:1, y:5, coul:'aviatrice', dir:'droite', parler: ['Ici, on répare les coques et on recharge les cristaux. Gratuitement.', 'Tant que ça dure. Il paraît que le Consortium voudrait faire payer les soins.'] },
  { id:'cs1-vieux', x:7, y:4, coul:'gaston', dir:'gauche', parler: ['Mon premier robot avait un cristal de Paresse.', 'Il dormait plus que moi. Le meilleur compagnon que j\'aie jamais eu.'] },
  { id:'cs1-ado', x:6, y:6, coul:'leo', dir:'haut', bouge:[1, 1], parler: () => D.drapeaux.volta
      ? ['Tu as battu Volta ? Sans rire ?', 'Moi, mon Copieur a copié son Envoûtement… et il s\'est endormi tout seul.']
      : ['Volta, le champion d\'ici, joue la Luxure : charme, confusion, paralysie.', 'Un robot de la Paresse s\'en moque. Il est trop fatigué pour être séduit.'] },
);
ZONES.centre2.pnj.push(
  { id:'cs2-marin', x:1, y:5, coul:'rando', dir:'droite', parler: ['Les marins disent que la mer, la nuit, brille des cristaux tombés des vieux vaisseaux de colons.', 'Ceux qui plongent pour les chercher ne remontent pas toujours.'] },
  { id:'cs2-mere', x:7, y:5, coul:'nina', dir:'gauche', parler: () => extracteursPartis()
      ? ['Mon frère a démissionné du Consortium la semaine dernière.', 'Il dit qu\'à la Tour Halcyon, à Aurum, on ne récolte plus seulement les cristaux des robots abandonnés.']
      : ['Tu as vu ces gens en noir sur le ponton ? Des Extracteurs.', 'Ils « récoltent » les cristaux. Ce qu\'ils laissent derrière eux, ce sont des coques vides.'] },
);
ZONES.centre3.pnj.push(
  { id:'cs3-coque', x:1, y:5, coul:'courtier', dir:'droite', parler: ['Mon robot est là-bas, dans la machine. Une coque vide.', 'J\'avais une dette. Le Consortium a pris son cristal pour la payer. On me dit qu\'il ne souffre pas.', 'Alors pourquoi il me suit encore des yeux ?'] },
  { id:'cs3-soin', x:7, y:4, coul:'aviatrice', dir:'gauche', parler: () => D.drapeaux.orsolya
      ? ['Orsolya a refusé de vendre le cristal de son arène. Toute la ville en parle.', 'À Aurum, refuser de l\'argent, c\'est presque une révolution.']
      : ['À Aurum, le soin est gratuit. C\'est bien la seule chose gratuite ici.', 'L\'arène d\'Orsolya joue l\'Avarice : des robots qui encaissent et qui volent tes forces. L\'Envie les fait tomber.'] },
);
