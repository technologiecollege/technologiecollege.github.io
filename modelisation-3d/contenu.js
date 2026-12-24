// Modéliser en 3D : textes du cours et exercices, à modifier ici.

const COULEURS = {jaune:'#ffd137', corail:'#ff6b4a', ciel:'#7fd0ff', blanc:'#e4e7ff', gris:'#a6abc9'};

// Les formes de base. plat : la figure dessinée à plat qui donne le volume. noms : ce que mesurent les dimensions.
const FORMES3D = {
  boite: {nom:'Boîte', plat:'un carré ou un rectangle', dessin:'<rect x="6" y="14" width="52" height="36"/>', texte:'Une figure à quatre angles droits, à laquelle on donne une hauteur.', exemples:'brique, téléphone, étagère'},
  cylindre: {nom:'Cylindre', plat:'un cercle', dessin:'<circle cx="32" cy="32" r="24"/>', texte:'Un cercle, auquel on donne une hauteur.', exemples:'canette, pièce de monnaie, trou de vis'},
  toit: {nom:'Toit', plat:'un triangle', dessin:'<path d="M32 10L60 52H4z"/>', texte:'Un triangle, auquel on donne une longueur.', exemples:'toit de maison, cale de porte'},
  sphere: {nom:'Sphère', plat:'un demi-cercle qui tourne', dessin:'<path d="M32 8a24 24 0 0 1 0 48z"/>', texte:'Un demi-cercle qui fait un tour complet autour de son côté droit.', exemples:'ballon, bille'},
  cone: {nom:'Cône', plat:'un triangle qui tourne', dessin:'<path d="M32 8v48h24z"/>', texte:'Un triangle rectangle qui fait un tour complet autour d’un côté.', exemples:'cornet de glace, plot de chantier'}
};

/* Une forme placée : [forme, [largeur, profondeur, hauteur], [x, y, bas], options]
   x et y donnent le centre, bas la hauteur du dessous. Tout est en millimètres.
   options : trou (perçage), couche (cylindre couché vers l'avant), couleur. */

// L'exemple du cours : une clé, étape par étape.
const CLE_EXEMPLE = [
  {forme:['cylindre', [40,40,10], [-35,0,0], {couleur:'jaune'}], signe:'', nom:'Cylindre', texte:'<strong>Étape 1.</strong> On pose un cylindre très plat : c’est la tête de la clé.'},
  {forme:['boite', [75,10,10], [15,0,0], {couleur:'ciel'}], signe:'+', nom:'Boîte', texte:'<strong>Étape 2, on ajoute.</strong> Une boîte longue et fine fait la tige. Elle entre un peu dans le cylindre, pour que les deux ne fassent plus qu’une seule pièce.'},
  {forme:['boite', [10,15,10], [45,-10,0], {couleur:'corail'}], signe:'+', nom:'Boîte', texte:'<strong>Étape 3, on ajoute.</strong> Une petite boîte fait une dent.'},
  {forme:['boite', [10,15,10], [25,-10,0], {couleur:'corail'}], signe:'+', nom:'Boîte', texte:'<strong>Étape 4, on ajoute.</strong> La même petite boîte, dupliquée, fait la deuxième dent.'},
  {forme:['cylindre', [15,15,20], [-42.5,0,-5], {trou:true}], signe:'−', nom:'Cylindre', texte:'<strong>Étape 5, on soustrait.</strong> Un cylindre réglé sur « Perçage » montre l’endroit où il faut enlever de la matière. Il dépasse dessus et dessous, pour traverser toute la clé.'},
  {forme:null, texte:'<strong>Étape 6, on regroupe.</strong> Les solides s’additionnent, le perçage est soustrait. La clé est terminée : trois additions et une soustraction, avec seulement deux formes de base.'}
];

// Les deux opérations du cours.
const OPERATIONS = [
  {id:'somme', titre:'Additionner', texte:'Deux formes réglées sur <strong>Solide</strong> se collent et ne font plus qu’une pièce. Ici, un manche et une tête donnent un <strong>marteau</strong>.', calcul:'Cylindre + Boîte',
   formes:[['cylindre', [20,20,70], [0,0,0], {couleur:'ciel'}], ['boite', [70,30,30], [0,0,60], {couleur:'corail'}]]},
  {id:'reste', titre:'Soustraire', texte:'Une forme réglée sur <strong>Perçage</strong> enlève la matière là où elle passe. Ici, un cylindre plus petit donne un <strong>rouleau de ruban adhésif</strong>.', calcul:'Cylindre − Cylindre',
   formes:[['cylindre', [90,90,30], [0,0,0], {couleur:'jaune'}], ['cylindre', [60,60,50], [0,0,-10], {trou:true}]]}
];

const LOGICIELS = [
  {nom:'Tinkercad', ou:'Dans le navigateur, gratuit', texte:'On pose des formes de base toutes prêtes, puis on les regroupe. C’est le plus simple pour débuter, et celui qu’on utilise le plus souvent au collège.', famille:'formes'},
  {nom:'SketchUp', ou:'Dans le navigateur, version gratuite pour les écoles', texte:'On dessine une surface, puis on la tire pour lui donner du volume. Très utilisé pour les maisons et l’aménagement.', famille:'esquisse'},
  {nom:'Onshape', ou:'Dans le navigateur, version gratuite pour l’enseignement', texte:'On dessine une esquisse avec ses cotes, puis on lui donne une épaisseur. Conçu pour les pièces mécaniques et le travail à plusieurs.', famille:'esquisse'},
  {nom:'FreeCAD', ou:'À installer, gratuit et libre', texte:'Le même principe que les logiciels d’ingénieur : si on change une cote, toute la pièce se met à jour.', famille:'esquisse'},
  {nom:'SolidWorks et Fusion', ou:'À installer, payants pour les entreprises', texte:'Des logiciels professionnels, utilisés dans les bureaux d’études pour concevoir des produits et préparer leur fabrication.', famille:'esquisse'},
  {nom:'Blender', ou:'À installer, gratuit et libre', texte:'On sculpte et on anime des formes libres. Il sert surtout aux films d’animation et aux jeux vidéo, moins aux pièces à fabriquer.', famille:'libre'}
];

/* Les exercices.
   solution : les formes qui fabriquent la pièce. Toute autre construction qui donne la même pièce est acceptée.
   palette : les formes proposées [forme, dimensions]. Certaines sont en trop.
   libre : l'élève règle lui-même les dimensions.
   reperes : les cotes à connaître. indice : donné après deux essais. retenir : affiché à la fin. */
const EXERCICES = [
  {cle:'marchepied', nom:'Le marchepied', texte:'Ce petit marchepied a deux marches. Il est fait en ajoutant des formes.',
   consigne:'Trouve les deux formes, puis pose l’une sur l’autre.', reperes:['Chaque marche fait 20 mm de haut.'],
   solution:[['boite', [80,60,20], [0,0,0]], ['boite', [80,30,20], [0,15,20]]],
   palette:[['boite', [80,60,20]], ['boite', [80,30,20]], ['cylindre', [30,30,20]]],
   indice:'La grande boîte reste sur le plan. Monte la petite de 20 mm, puis recule-la jusqu’au bord.',
   retenir:'Marchepied = Boîte + Boîte. Deux solides qui se touchent et que l’on regroupe ne font plus qu’une seule pièce.'},
  {cle:'pot', nom:'Le pot à crayons', texte:'Un pot rond et creux. Le fond, lui, n’est pas percé.',
   consigne:'Cette fois, il faut enlever de la matière. Passe une des formes sur « Perçage ».', reperes:['Le fond fait 5 mm d’épaisseur.', 'La paroi fait 5 mm d’épaisseur.'],
   solution:[['cylindre', [60,60,80], [0,0,0]], ['cylindre', [50,50,80], [0,0,5], {trou:true}]],
   palette:[['cylindre', [60,60,80]], ['cylindre', [50,50,80]], ['boite', [50,50,80]]],
   indice:'Le perçage doit être au centre du grand cylindre. Monte-le de 5 mm pour garder un fond.',
   retenir:'Pot = Cylindre − Cylindre. Le perçage dépasse en haut, ce n’est pas gênant : il n’enlève que la matière qu’il traverse.'},
  {cle:'porte-cles', nom:'Le porte-clés', texte:'Une plaque avec un bout arrondi et un trou pour passer l’anneau.',
   consigne:'Trouve quelles formes ajouter et quelle forme soustraire.', reperes:['La plaque fait 10 mm d’épaisseur.', 'Le trou est au centre de l’arrondi.'],
   solution:[['boite', [60,40,10], [-10,0,0]], ['cylindre', [40,40,10], [20,0,0]], ['cylindre', [20,20,30], [20,0,-10], {trou:true}]],
   palette:[['boite', [60,40,10]], ['cylindre', [40,40,10]], ['cylindre', [20,20,30]], ['sphere', [40,40,40]]],
   indice:'Le centre du grand cylindre se place juste au bout de la boîte. La moitié du cylindre est donc cachée dedans.',
   retenir:'Porte-clés = Boîte + Cylindre − Cylindre. Un bout arrondi, c’est souvent un cylindre à moitié caché dans une boîte.'},
  {cle:'brique', nom:'La brique de construction', texte:'Quatre plots dessus, et un grand creux dessous pour l’emboîter sur une autre brique. Tourne la pièce pour voir le dessous.',
   consigne:'Une même forme peut servir plusieurs fois : utilise « Dupliquer ».', reperes:['Les plots font 10 mm de haut.', 'Les côtés et le dessus du creux font 5 mm d’épaisseur.', 'Du centre d’un plot au centre du suivant : 30 mm.'],
   solution:[['boite', [60,60,25], [0,0,0]], ['cylindre', [20,20,10], [-15,-15,25]], ['cylindre', [20,20,10], [15,-15,25]], ['cylindre', [20,20,10], [-15,15,25]], ['cylindre', [20,20,10], [15,15,25]], ['boite', [50,50,20], [0,0,0], {trou:true}]],
   palette:[['boite', [60,60,25]], ['boite', [50,50,20]], ['cylindre', [20,20,10]], ['cylindre', [30,30,10]]],
   indice:'Le creux est une boîte réglée sur « Perçage », posée sur le plan, au centre de la grande. Chaque plot est à 5 mm des bords.',
   retenir:'Brique = Boîte + 4 Cylindres − Boîte. Dupliquer une forme évite de la refaire, et les copies sont toutes identiques.'},
  {cle:'cabane', nom:'La cabane à oiseaux', texte:'Une cabane avec un toit en pente et une entrée ronde sur la façade. L’entrée ne traverse pas toute la cabane.',
   consigne:'Attention, un cylindre arrive toujours debout. Il faut le basculer.', reperes:['Les murs font 60 mm de haut.', 'Le bas de l’entrée est à 20 mm du sol.', 'L’entrée fait 30 mm de profondeur.'],
   solution:[['boite', [60,60,60], [0,0,0]], ['toit', [80,60,30], [0,0,60]], ['cylindre', [30,30,40], [0,-20,20], {trou:true, couche:true}]],
   palette:[['boite', [60,60,60]], ['toit', [80,60,30]], ['cone', [80,80,30]], ['cylindre', [30,30,40]]],
   indice:'Le cylindre fait 40 mm de long et l’entrée 30 mm de profondeur : il doit donc dépasser de 10 mm devant la façade.',
   retenir:'Cabane = Boîte + Toit − Cylindre. La même forme donne un tout autre résultat selon son orientation.'},
  {cle:'tasse', nom:'La tasse', texte:'Dernier défi. Les formes ne sont plus à la bonne taille : à toi de lire les cotes et de régler les dimensions.',
   consigne:'Choisis tes formes, règle leurs dimensions, puis assemble la tasse et son anse.', libre:true,
   reperes:['Corps : 60 mm de diamètre et 70 mm de haut.', 'Paroi et fond : 5 mm d’épaisseur.', 'Anse : 10 mm de large et 40 mm de haut, son bas est à 15 mm du sol. Elle dépasse de 20 mm.', 'Trou de l’anse : 15 mm sur 20 mm, son bas est à 25 mm du sol. Il touche le corps.'],
   solution:[['cylindre', [60,60,70], [0,0,0]], ['boite', [25,10,40], [37.5,0,15]], ['cylindre', [50,50,80], [0,0,5], {trou:true}], ['boite', [15,20,20], [37.5,0,25], {trou:true}]],
   palette:[['boite', [20,20,20]], ['cylindre', [20,20,20]], ['toit', [20,20,20]], ['sphere', [20,20,20]], ['cone', [20,20,20]]],
   indice:'Quatre formes suffisent : deux solides (le corps et l’anse) et deux perçages (l’intérieur et le trou de l’anse). Fais entrer l’anse de 5 mm dans la paroi.',
   retenir:'Tasse = Cylindre + Boîte − Cylindre − Boîte. Tu sais maintenant décomposer un objet courant en formes de base : c’est la première étape avant d’ouvrir Tinkercad.'}
];
