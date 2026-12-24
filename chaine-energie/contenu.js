// La chaîne d'énergie : textes du cours et exercices, à modifier ici.

// Les cinq formes d'énergie du programme. icone : traits dans un carré de 24 x 24.
const ENERGIES = {
  electrique: {nom:'électrique', couleur:'#ffd137', texte:'Elle circule dans les fils, depuis une prise ou une batterie.', icone:'<path d="M13 2L4 14h7l-1 8 10-13h-7z"/>'},
  cinetique: {nom:'cinétique', couleur:'#7fd0ff', texte:'C’est l’énergie de ce qui bouge : une roue, le vent, l’eau qui coule. On dit parfois « mécanique ».', icone:'<path d="M20 12a8 8 0 1 1-2.5-5.8M18 2v5h-5"/>'},
  potentielle: {nom:'potentielle', couleur:'#c9b3ff', texte:'C’est l’énergie d’un objet placé en hauteur, prêt à redescendre, comme l’eau d’un barrage.', icone:'<path d="M12 21V8M7 13l5-5 5 5M5 3h14"/>'},
  thermique: {nom:'thermique', couleur:'#ff9c84', texte:'C’est la chaleur : un radiateur, un four, une plaque de cuisson.', icone:'<path d="M7 3c-3 4 3 6 0 10M12 3c-3 4 3 6 0 10M17 3c-3 4 3 6 0 10M4 19h16"/>'},
  lumineuse: {nom:'lumineuse', couleur:'#fff3b8', texte:'C’est la lumière du Soleil, d’une lampe ou d’un écran.', icone:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'}
};

// sens : utilisé pour aider l'élève quand il se trompe.
const FONCTIONS = {
  alimenter: {nom:'Alimenter', texte:'Fournir l’énergie dont l’objet a besoin.', exemples:'réseau électrique (la prise), pile, batterie', sens:'fournir l’énergie à tout l’objet'},
  stocker: {nom:'Stocker', texte:'Garder l’énergie pour plus tard. Ce bloc n’est pas toujours présent.', exemples:'batterie rechargée par un panneau solaire', sens:'garder l’énergie pour plus tard'},
  distribuer: {nom:'Distribuer', texte:'Laisser passer l’énergie ou la couper, selon l’ordre reçu.', exemples:'interrupteur, relais, variateur', sens:'laisser passer l’énergie ou la couper'},
  convertir: {nom:'Convertir', texte:'Changer la forme de l’énergie.', exemples:'moteur électrique, lampe, radiateur, génératrice, vérin', sens:'changer la forme de l’énergie'},
  transmettre: {nom:'Transmettre', texte:'Amener le mouvement, ou la chaleur, jusqu’à l’endroit où l’objet agit.', exemples:'engrenages, courroie, chaîne, plaque chauffée', sens:'amener le mouvement ou la chaleur là où l’objet agit'}
};

const CONVERSIONS = [
  ['Moteur électrique', 'electrique', 'cinetique'],
  ['Lampe', 'electrique', 'lumineuse'],
  ['Radiateur', 'electrique', 'thermique'],
  ['Vérin électrique', 'electrique', 'cinetique'],
  ['Génératrice', 'cinetique', 'electrique']
];

// L'exemple du cours. f : fonction, c : constituant, s : énergie qui sort du bloc.
const EXEMPLE = {
  blocs: [
    {f:'alimenter', c:'Batterie', s:'electrique', texte:'La batterie, cachée sous le plateau, contient l’énergie de la trottinette. Elle la fournit sous forme électrique.'},
    {f:'distribuer', c:'Variateur', s:'electrique', texte:'Le variateur reçoit l’ordre de la gâchette d’accélérateur. Il laisse alors passer plus ou moins d’énergie électrique vers le moteur, ou la coupe.'},
    {f:'convertir', c:'Moteur électrique', s:'cinetique', texte:'Le moteur est caché au centre de la roue arrière. Il reçoit de l’énergie électrique et se met à tourner : il donne de l’énergie cinétique. Il chauffe un peu, c’est une perte.'},
    {f:'transmettre', c:'Roue arrière', s:'cinetique', texte:'La roue arrière est entraînée par le moteur. En s’appuyant sur le sol, elle transmet le mouvement à toute la trottinette.'}
  ],
  action:'La trottinette avance'
};

// Le rôle de chaque étiquette « constituant », pour expliquer une erreur.
const ROLES = {
  'Piles':'Les piles fournissent l’énergie.',
  'Interrupteur':'L’interrupteur laisse passer l’énergie ou la coupe.',
  'Lampe à LED':'La lampe change la forme de l’énergie : elle éclaire.',
  'Réseau électrique':'Le réseau électrique, c’est la prise ou l’arrivée de courant : il fournit l’énergie.',
  'Relais':'Le relais est un interrupteur commandé : il laisse passer l’énergie ou la coupe.',
  'Résistance chauffante':'La résistance chauffante change la forme de l’énergie : elle chauffe.',
  'Résistances chauffantes':'Les résistances changent la forme de l’énergie : elles chauffent.',
  'Plaques':'Les plaques touchent les cheveux : elles leur amènent la chaleur des résistances.',
  'Capteur de température':'Le capteur mesure la température. Il donne une information, pas de l’énergie : il ne va pas dans la chaîne d’énergie.',
  'Moteur électrique':'Le moteur change la forme de l’énergie : il tourne.',
  'Pignon et crémaillère':'La roue dentée (le pignon) et la barre dentée (la crémaillère) amènent le mouvement jusqu’au portail.',
  'Télécommande':'La télécommande donne un ordre. C’est une information : elle ne va pas dans la chaîne d’énergie.',
  'Batterie':'La batterie fournit l’énergie.',
  'Gâchette':'La gâchette laisse passer l’énergie ou la coupe.',
  'Engrenages':'Les engrenages amènent le mouvement du moteur jusqu’au foret.',
  'Voyant de charge':'Le voyant montre si la batterie est chargée. C’est une information : il ne va pas dans la chaîne d’énergie.',
  'Pales':'Les pales captent l’énergie du vent : elles la fournissent à l’éolienne.',
  'Multiplicateur':'Le multiplicateur est un ensemble d’engrenages : il amène le mouvement jusqu’à la génératrice.',
  'Génératrice':'La génératrice change la forme de l’énergie : elle fait l’inverse d’un moteur.',
  'Disjoncteur':'Le disjoncteur laisse passer l’énergie électrique vers le réseau ou la coupe.',
  'Girouette':'La girouette indique la direction du vent. C’est une information : elle ne va pas dans la chaîne d’énergie.'
};

/* Les exercices.
   blocs : f fonction, c constituant, s énergie de sortie (la première est la réponse, une deuxième est aussi acceptée),
           aide : phrase affichée quand l'énergie de sortie est fausse.
   entree : énergie qui arrive de l'extérieur (Soleil, vent).
   trous : cases à compléter. c0 = constituant du bloc 1, f1 = fonction du bloc 2, s2 = énergie qui sort du bloc 3, e = entrée.
   pieges : constituants en trop.
   cycle : le dessin s'anime en boucle pendant l'exercice. */
const EXERCICES = [
  {cle:'lampe', nom:'La lampe de poche', texte:'On appuie sur l’interrupteur. Le courant des piles arrive alors à la lampe à LED, qui éclaire.',
   consigne:'Place les trois constituants, puis l’énergie qui sort de la lampe.',
   blocs:[{f:'alimenter', c:'Piles', s:['electrique']}, {f:'distribuer', c:'Interrupteur', s:['electrique']}, {f:'convertir', c:'Lampe à LED', s:['lumineuse'], aide:'Que veut-on obtenir avec une lampe de poche ? Si elle chauffe un peu, c’est une perte.'}],
   action:'La lampe éclaire', trous:['c0','c1','c2','s2'], pieges:[],
   retenir:'Pas de bloc « Transmettre » ici : la lampe éclaire directement, il n’y a rien à amener plus loin.'},
  {cle:'radiateur', nom:'Le radiateur électrique', texte:'Le radiateur est branché sur la prise. Quand la pièce est trop froide, le capteur prévient la carte électronique. Le relais laisse alors passer le courant vers la résistance, qui devient très chaude.',
   consigne:'Place les constituants et les énergies. Attention, une étiquette est en trop.',
   blocs:[{f:'alimenter', c:'Réseau électrique', s:['electrique'], aide:'Que fournit une prise ?'}, {f:'distribuer', c:'Relais', s:['electrique']}, {f:'convertir', c:'Résistance chauffante', s:['thermique'], aide:'Que veut-on obtenir avec un radiateur ?'}],
   action:'La pièce se réchauffe', trous:['c0','c1','c2','s0','s1','s2'], pieges:['Capteur de température'],
   retenir:'Le capteur de température appartient à la chaîne d’information : il aide à décider quand il faut chauffer.'},
  {cle:'lisseur', cycle:true, nom:'Le fer à lisser', texte:'Le fer est branché sur la prise. Quand on appuie sur le bouton, l’interrupteur laisse passer le courant vers les résistances, qui chauffent. Les plaques, posées contre les résistances, amènent la chaleur jusqu’aux cheveux. Un capteur surveille la température.',
   consigne:'La chaîne a maintenant quatre blocs. Une étiquette est en trop.',
   blocs:[{f:'alimenter', c:'Réseau électrique', s:['electrique'], aide:'Que fournit une prise ?'}, {f:'distribuer', c:'Interrupteur', s:['electrique']}, {f:'convertir', c:'Résistances chauffantes', s:['thermique'], aide:'Que donnent les résistances quand le courant passe ?'}, {f:'transmettre', c:'Plaques', s:['thermique']}],
   action:'Les cheveux sont lissés', trous:['c0','c1','c2','c3','s2','s3'], pieges:['Capteur de température'],
   retenir:'Ici, on ne transmet pas un mouvement mais de la chaleur. Le capteur évite de brûler les cheveux : il appartient à la chaîne d’information.'},
  {cle:'portail', nom:'Le portail coulissant', texte:'On appuie sur la télécommande. Le relais met le moteur en marche. Le moteur fait tourner une roue dentée, le pignon, qui pousse la barre dentée fixée au portail, la crémaillère.',
   consigne:'Cette fois, l’objet bouge. Une étiquette est en trop.',
   blocs:[{f:'alimenter', c:'Réseau électrique', s:['electrique'], aide:'Que fournit l’arrivée de courant ?'}, {f:'distribuer', c:'Relais', s:['electrique']}, {f:'convertir', c:'Moteur électrique', s:['cinetique'], aide:'Que fait un moteur quand il reçoit du courant ?'}, {f:'transmettre', c:'Pignon et crémaillère', s:['cinetique']}],
   action:'Le portail s’ouvre', trous:['c0','c1','c2','c3','s2','s3'], pieges:['Télécommande'],
   retenir:'Le pignon et la crémaillère changent une rotation en déplacement tout droit. Le mouvement change, mais l’énergie reste cinétique.'},
  {cle:'velo', nom:'Le vélo électrique', texte:'La batterie est fixée sur le cadre. Quand le cycliste pédale, le variateur laisse passer plus ou moins de courant vers le moteur, placé au pédalier. La chaîne entraîne la roue arrière.',
   consigne:'Les constituants sont déjà placés. Trouve leur fonction et les énergies.',
   blocs:[{f:'alimenter', c:'Batterie', s:['electrique'], aide:'Que fournit une batterie au moteur ?'}, {f:'distribuer', c:'Variateur', s:['electrique']}, {f:'convertir', c:'Moteur électrique', s:['cinetique'], aide:'Que fait un moteur quand il reçoit du courant ?'}, {f:'transmettre', c:'Chaîne et roue', s:['cinetique']}],
   action:'Le vélo avance', trous:['f0','f1','f2','f3','s0','s1','s2','s3'], pieges:[],
   retenir:'Le variateur ne se contente pas d’ouvrir ou de couper : il règle la quantité d’énergie qui passe. Le cycliste apporte aussi de l’énergie cinétique avec ses jambes.'},
  {cle:'perceuse', nom:'La perceuse sans fil', texte:'On appuie sur la gâchette, qui est un interrupteur. Le courant de la batterie arrive au moteur. Les engrenages transmettent la rotation du moteur au foret. Un voyant montre si la batterie est chargée.',
   consigne:'Place les constituants et toutes les énergies. Une étiquette est en trop.',
   blocs:[{f:'alimenter', c:'Batterie', s:['electrique'], aide:'Que fournit une batterie au moteur ?'}, {f:'distribuer', c:'Gâchette', s:['electrique']}, {f:'convertir', c:'Moteur électrique', s:['cinetique'], aide:'Que fait un moteur quand il reçoit du courant ?'}, {f:'transmettre', c:'Engrenages', s:['cinetique']}],
   action:'Le foret tourne et perce', trous:['c0','c1','c2','c3','s0','s1','s2','s3'], pieges:['Voyant de charge'],
   retenir:'Avec les engrenages, le foret tourne moins vite que le moteur, mais avec plus de force. L’énergie reste cinétique.'},
  {cle:'solaire', nom:'La lampe de jardin solaire', texte:'Le jour, le panneau solaire reçoit la lumière du Soleil et charge la batterie. La nuit, l’interrupteur électronique laisse passer le courant de la batterie vers la lampe à LED.',
   consigne:'Trouve les fonctions et toutes les énergies. Cette fois, il y a un bloc « Stocker ».',
   entree:'lumineuse', source:'Le Soleil', aideEntree:'Que reçoit le panneau solaire ?',
   blocs:[{f:'alimenter', c:'Panneau solaire', s:['electrique'], aide:'Que donne un panneau solaire pour charger une batterie ?'}, {f:'stocker', c:'Batterie', s:['electrique']}, {f:'distribuer', c:'Interrupteur électronique', s:['electrique']}, {f:'convertir', c:'Lampe à LED', s:['lumineuse'], aide:'Que veut-on obtenir la nuit dans le jardin ?'}],
   action:'Le jardin est éclairé', trous:['f1','f2','f3','e','s0','s1','s2','s3'], pieges:[],
   aidesF:{f1:{alimenter:'Ici, c’est le panneau solaire qui alimente. La batterie garde l’énergie du jour pour la nuit.'}},
   retenir:'Le panneau solaire alimente la lampe en convertissant la lumière en électricité. Un même constituant peut donc avoir deux fonctions.'},
  {cle:'eolienne', nom:'L’éolienne', texte:'Le vent fait tourner lentement les pales. Le multiplicateur, un ensemble d’engrenages, fait tourner la génératrice beaucoup plus vite. La génératrice produit du courant, et le disjoncteur le laisse passer vers les maisons.',
   consigne:'Le défi : presque tout est à trouver, et l’ordre des blocs n’est pas le même que d’habitude. Une étiquette est en trop.',
   entree:'cinetique', source:'Le vent', aideEntree:'Le vent, c’est de l’air qui bouge.',
   blocs:[{f:'alimenter', c:'Pales', s:['cinetique'], aide:'Les pales tournent.'}, {f:'transmettre', c:'Multiplicateur', s:['cinetique']}, {f:'convertir', c:'Génératrice', s:['electrique'], aide:'La génératrice fait l’inverse d’un moteur.'}, {f:'distribuer', c:'Disjoncteur', s:['electrique']}],
   action:'Les maisons reçoivent du courant', trous:['c0','c1','c2','c3','f1','f2','f3','e','s0','s1','s2','s3'], pieges:['Girouette'],
   retenir:'L’ordre des blocs dépend de l’objet. Ici, on transmet le mouvement avant de le convertir en électricité.'}
];
