// Les trois machines de la salle : textes à modifier ici.
// Sources : fiches de sécurité de technologie de l'académie de Bordeaux, manuel Charlyrobot CRA4, pages Bambu Lab P1S et xTool M2.
const MACHINES = {
  imprimante: {
    adresse: 'imprimante-3d', nom: 'L’imprimante 3D', court: 'Imprimante 3D', modele: 'Bambu Lab P1S',
    principe: 'Elle ajoute de la matière', texte: 'Elle fait fondre un fil de plastique et le dépose couche après couche, du bas vers le haut.',
    pieces: [
      ['ams', 'L’AMS et ses bobines', 'Ce boîtier contient jusqu’à quatre bobines de fil. Il envoie automatiquement la bonne couleur à la tête.'],
      ['tete', 'La tête d’impression', 'Elle pousse le fil dans une buse très chaude qui le fait fondre et le dépose.'],
      ['plateau', 'Le plateau chauffant', 'Il porte la pièce et l’empêche de se décoller. Il descend un peu après chaque couche.'],
      ['axes', 'Les axes et les courroies', 'Ils déplacent la tête à gauche, à droite, en avant et en arrière.'],
      ['ecran', 'L’écran et ses boutons', 'Il sert à lancer l’impression, à la suivre et à l’arrêter.'],
      ['porte', 'La porte vitrée', 'Elle laisse voir la fabrication et empêche de toucher les parties chaudes ou en mouvement.'],
      ['ordinateur', 'L’ordinateur', 'Avec un logiciel, le trancheur, il découpe le modèle 3D en couches, puis il envoie le fichier à l’imprimante.']
    ],
    fiche: [
      ['Fichier de départ', 'Un modèle 3D (STL ou 3MF). Un logiciel, le trancheur, le découpe en couches.'],
      ['Matériaux', 'Du plastique en fil. Au collège, surtout du PLA.'],
      ['Dimensions', 'Des pièces de 256 × 256 × 256 mm au maximum.'],
      ['Idéale pour', 'Les formes en volume, creuses ou compliquées, en un seul exemplaire.'],
      ['Sa limite', 'Elle est lente : une petite pièce demande souvent une heure ou plus.'],
      ['Son petit plus', 'Avec l’AMS, elle imprime en plusieurs couleurs. À chaque changement de couleur, elle jette un peu de plastique.']
    ],
    danger: 'Buse à plus de 200 °C, plateau chaud, pièces en mouvement, fumées et particules.',
    regles: ['Garde la porte fermée et la salle aérée.', 'Ne mets jamais la main dans la machine en marche.', 'Attends que le plateau refroidisse avant de retirer la pièce.', 'Fil emmêlé, bruit ou odeur : appuie sur pause ou stop et appelle le professeur.']
  },
  fraiseuse: {
    adresse: 'fraiseuse', nom: 'La fraiseuse à commande numérique', court: 'Fraiseuse', modele: 'Charlyrobot CRA4',
    principe: 'Elle enlève de la matière', texte: 'Un outil coupant, la fraise, tourne très vite et creuse un bloc ou une plaque en suivant un trajet programmé.',
    pieces: [
      ['broche', 'La broche', 'C’est le moteur qui fait tourner l’outil, de 8 000 à 24 000 tours par minute.'],
      ['fraise', 'La fraise', 'C’est l’outil coupant. Elle enlève la matière sous forme de copeaux.'],
      ['martyr', 'Le plateau martyr', 'C’est une plaque que l’on accepte d’abîmer. La pièce est fixée dessus et la fraise peut l’entamer un peu.'],
      ['axes', 'Les axes X, Y et Z', 'Des moteurs et des vis règlent la position de l’outil par rapport à la pièce, dans les trois directions.'],
      ['capot', 'Le capot transparent', 'Il retient les copeaux et réduit le bruit. La machine refuse de démarrer s’il est ouvert.'],
      ['urgence', 'L’arrêt d’urgence', 'Ce gros bouton rouge coupe tout de suite les moteurs et la broche.'],
      ['ordinateur', 'L’ordinateur', 'Avec un logiciel de FAO, il calcule le trajet de l’outil, puis il pilote la machine pendant l’usinage.']
    ],
    fiche: [
      ['Fichier de départ', 'Un dessin de la pièce (DXF par exemple). Un logiciel de FAO calcule le trajet de l’outil.'],
      ['Matériaux', 'Bois, plastiques, aluminium. Jamais d’acier.'],
      ['Dimensions', 'Déplacements de 300 × 210 mm, et 100 mm en hauteur.'],
      ['Idéale pour', 'Les plaques épaisses, les perçages, les rainures à une profondeur précise.'],
      ['Sa limite', 'Un outil rond ne peut pas creuser un coin intérieur parfaitement pointu.']
    ],
    danger: 'Outil coupant en rotation, projection de copeaux, bruit, poussières.',
    regles: ['Attache tes cheveux. Pas d’écharpe ni de manches flottantes.', 'Ne porte pas de gants : l’outil pourrait les happer.', 'Simule toujours le programme avant de lancer l’usinage.', 'Bruit anormal ou pièce qui bouge : arrêt d’urgence, puis appelle le professeur.']
  },
  laser: {
    adresse: 'decoupeuse-laser', nom: 'La découpeuse laser', court: 'Découpeuse laser', modele: 'xTool M2',
    principe: 'Elle coupe avec de la lumière', texte: 'Un rayon de lumière très concentré brûle la matière sur une ligne très fine. Il peut couper une plaque ou graver sa surface.',
    pieces: [
      ['module', 'Le module laser', 'Il produit le rayon de lumière bleue et le concentre en un point minuscule sur la plaque.'],
      ['axes', 'Les rails et les moteurs', 'Ils déplacent le module au-dessus de la plaque, en X et en Y.'],
      ['plateau', 'Le plateau', 'La plaque à couper y est posée bien à plat.'],
      ['camera', 'Les caméras', 'Elles filment la plaque pour placer le dessin au bon endroit depuis l’ordinateur.'],
      ['fumees', 'L’évacuation des fumées', 'Un ventilateur envoie les fumées dehors ou dans un purificateur d’air.'],
      ['capot', 'Le capot de protection', 'Il bloque la lumière du laser. Si on l’ouvre, le laser s’arrête.'],
      ['ordinateur', 'L’ordinateur', 'On y place le dessin sur l’image de la plaque, on règle la puissance et la vitesse, puis on envoie le travail à la machine.']
    ],
    fiche: [
      ['Fichier de départ', 'Un dessin en 2D (SVG ou DXF), ou une image pour graver.'],
      ['Matériaux', 'Contreplaqué, carton, papier, acrylique opaque. Pas d’acrylique transparent : la lumière bleue le traverse.'],
      ['Dimensions', 'Des plaques fines, sur une zone de 426 × 320 mm.'],
      ['Idéale pour', 'Les pièces plates et précises, les gravures, les petites séries.'],
      ['Son petit plus', 'Avec un module en option, elle imprime aussi en couleurs avant de découper.']
    ],
    danger: 'Rayonnement laser, incendie, fumées toxiques, pièces chaudes.',
    regles: ['Jamais de PVC, de vinyle ni de matériau inconnu.', 'Vérifie que l’évacuation des fumées fonctionne.', 'Reste devant la machine pendant toute la découpe.', 'Une flamme qui ne s’éteint pas : arrêt, capot fermé, et appelle le professeur.']
  }
};

// Étape 2. Préparer : [phrase, faut-il la cocher ?, explication si l'élève se trompe]
const PREPARER = {
  imprimante: [
    ['Vérifier que le plateau est propre et vide', true, 'Un plateau sale ou encombré fait décoller la pièce.'],
    ['Faire valider mon fichier par le professeur', true, 'Le professeur doit valider le fichier avant l’impression.'],
    ['Toucher la buse pour savoir si elle est chaude', false, 'La buse dépasse 200 °C : on ne la touche jamais.'],
    ['Fermer la porte', true, 'La porte fermée protège des parties chaudes et en mouvement.'],
    ['Surveiller les premières couches à travers la vitre', true, 'Si la première couche se décolle, toute la pièce est ratée.'],
    ['Me pencher au-dessus de la machine en marche', false, 'On ne se penche pas au-dessus de la machine : pièces mobiles et fumées.']
  ],
  fraiseuse: [
    ['Attacher mes cheveux et retirer mon écharpe', true, 'L’outil en rotation peut les attraper.'],
    ['Mettre des gants pour me protéger de la fraise', false, 'Pas de gants : l’outil pourrait les happer et entraîner la main.'],
    ['Vérifier l’origine de la pièce avec le professeur', true, 'Sans la bonne origine, la fraise démarre au mauvais endroit.'],
    ['Simuler le programme à l’écran', true, 'La simulation montre les erreurs de trajet sans rien casser.'],
    ['Fermer le capot', true, 'Le capot arrête les copeaux. La machine ne démarre pas sans lui.'],
    ['Retirer les copeaux à la main pendant l’usinage', false, 'Jamais la main près de l’outil. On aspire les copeaux après l’arrêt complet.']
  ],
  laser: [
    ['Vérifier que ma plaque est sur la liste des matériaux autorisés', true, 'Certains matériaux dégagent des gaz toxiques.'],
    ['Vérifier que l’évacuation des fumées fonctionne', true, 'Les fumées de découpe sont dangereuses à respirer.'],
    ['Laisser le capot entrouvert pour mieux voir', false, 'Le capot reste fermé : il protège les yeux du laser.'],
    ['Poser la plaque bien à plat', true, 'Sur une plaque bombée, le rayon n’est plus concentré au bon endroit.'],
    ['Rester devant la machine pendant la découpe', true, 'Une flamme peut apparaître : quelqu’un doit pouvoir réagir.'],
    ['Lancer la découpe puis aller ranger mes affaires', false, 'On ne laisse jamais une découpe laser sans surveillance.']
  ]
};

// Étape 3. Choisir : la bonne machine, pourquoi pas les autres, puis la justification (la première est la bonne, elles sont mélangées à l'écran).
const OBJETS = [
  {nom: 'Une tour de jeu d’échecs', texte: 'La tour est creuse, avec un petit escalier qui tourne à l’intérieur.', machine: 'imprimante',
   non: {fraiseuse: 'La fraise vient du dessus : elle ne peut pas creuser un escalier à l’intérieur de la tour.', laser: 'La découpeuse laser fait des pièces plates, pas une tour en volume.'},
   raisons: ['Elle construit l’intérieur et l’extérieur en même temps, couche par couche.', 'C’est la machine la plus rapide pour toutes les pièces.', 'Elle enlève la matière à l’intérieur de la tour.']},
  {nom: 'Une roue dentée gravée', texte: 'Elle est en contreplaqué de 3 mm, avec des dents très fines et un numéro gravé.', machine: 'laser',
   non: {imprimante: 'L’imprimante 3D dépose du plastique : elle ne travaille pas une plaque de contreplaqué.', fraiseuse: 'La fraise est ronde et plus large que le rayon laser : elle arrondirait le creux des dents très fines.'},
   raisons: ['Son rayon très fin peut couper et graver une plaque mince.', 'Elle dépose du bois couche par couche.', 'Elle peut couper n’importe quel matériau.']},
  {nom: 'La façade d’un boîtier', texte: 'Il faut découper et percer une plaque de PVC expansé de 5 mm.', machine: 'fraiseuse',
   non: {laser: 'Stop ! Le PVC est interdit au laser : il dégage un gaz toxique et corrosif.', imprimante: 'L’imprimante 3D ne découpe pas une plaque qui existe déjà.'},
   raisons: ['Elle coupe la plaque avec un outil, sans la brûler.', 'Elle fait fondre la plaque pour la mouler.', 'C’est la seule machine pilotée par ordinateur.']},
  {nom: 'Un support de tablette', texte: 'Il faut creuser une rainure de 6 mm de profondeur dans une planche de bois de 18 mm.', machine: 'fraiseuse',
   non: {laser: 'La planche est très épaisse, et le laser règle mal la profondeur d’une rainure.', imprimante: 'L’imprimante 3D ajoute du plastique : elle ne creuse pas une planche.'},
   raisons: ['On peut régler exactement la profondeur de l’outil.', 'Elle ne fait aucun bruit ni aucune poussière.', 'Elle ajoute de la matière au fond de la rainure.']},
  {nom: 'Trente boîtes en carton', texte: 'Chaque boîte est découpée à plat dans du carton fin, puis pliée.', machine: 'laser',
   non: {fraiseuse: 'Le carton fin se déchirerait sous l’outil et il est difficile à fixer.', imprimante: 'L’imprimante 3D utilise du plastique, et trente boîtes prendraient des jours.'},
   raisons: ['Elle découpe vite des feuilles fines, sans les toucher.', 'Elle plie le carton toute seule.', 'Elle fabrique directement des objets en volume.']},
  {nom: 'Le boîtier d’un capteur', texte: 'La forme est arrondie, sur mesure, avec des clips pour le fermer. Il en faut un seul.', machine: 'imprimante',
   non: {laser: 'Une forme arrondie en volume ne peut pas sortir d’une plaque coupée à plat.', fraiseuse: 'Creuser cette forme et ses clips demanderait beaucoup de matière perdue et plusieurs retournements.'},
   raisons: ['Elle réalise des formes en volume compliquées, à l’unité.', 'Elle est la seule à fabriquer des pièces solides.', 'Elle n’a pas besoin de fichier numérique.']}
];
