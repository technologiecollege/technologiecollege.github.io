// Les pièces, les pannes, le catalogue et les menus de mBlock. Tous les textes de l'enquête sont ici.
const PIECES = {
  pile: {nom: 'La pile de la télécommande', role: 'Cette pile bouton CR2025 de 3 V fournit l’énergie à la télécommande.', fonction: 'Alimenter la télécommande'},
  telecommande: {nom: 'La télécommande', role: 'Elle envoie les ordres au robot avec une lumière infrarouge que l’œil ne voit pas.', fonction: 'Communiquer les ordres'},
  programme: {nom: 'Le programme du robot', role: 'Il est enregistré dans la carte du robot (le firmware). Il dit au robot quoi faire quand il reçoit un ordre.', fonction: 'Traiter l’information'},
  ligne: {nom: 'Le suiveur de ligne', role: 'Sous l’avant du robot, il fait la différence entre le blanc et le noir. Ses voyants bleus s’allument sur du blanc et s’éteignent sur du noir.', fonction: 'Acquérir la position de la ligne'},
  son: {nom: 'Le capteur à ultrasons', role: 'À l’avant du robot, il mesure la distance jusqu’à l’obstacle. Un petit voyant rouge, au dos, montre qu’il est alimenté.', fonction: 'Acquérir la distance'},
  moteurs: {nom: 'Les moteurs', role: 'Ils font tourner les deux roues. Chaque roue a son moteur.', fonction: 'Convertir l’énergie'}
};
const RAISONS = ['Sans cette pièce, le robot ne peut pas réagir comme prévu', 'Elle s’use ou se vide avec le temps', 'Quelqu’un a pu l’abîmer ou la modifier'];

// Les touches qui servent aux tests. croix : le tableau rempli dans les pannes de capteur.
const TOUCHES = {
  avant: {signe: '▲', nom: 'Flèche', dit: 'avancer', croix: null},
  B: {signe: 'B', nom: 'B', dit: 'éviter les obstacles', croix: 'son'},
  C: {signe: 'C', nom: 'C', dit: 'suivre la ligne', croix: 'ligne'}
};

// Le test croisé : les deux lignes du tableau, puis les conclusions possibles.
const CROIX = {
  tele: {lignes: ['Télécommande 1', 'Télécommande 2'], conclusions: [
    ['tele', 'La panne suit la télécommande 1, avec les deux robots'], ['robot1', 'La panne reste sur le robot 1, avec les deux télécommandes'], ['robot2', 'La panne vient du robot 2'], ['tele2', 'La panne vient de la télécommande 2']]},
  ligne: {lignes: ['Capteur du robot 1', 'Un autre capteur'], conclusions: [
    ['capteur', 'La panne suit le suiveur de ligne du robot 1'], ['robot1', 'La panne reste sur le robot 1, même avec un autre capteur'], ['robot2', 'La panne vient du robot 2'], ['tele', 'La panne vient de la télécommande']]},
  son: {lignes: ['Capteur du robot 1', 'Un autre capteur'], conclusions: [
    ['capteur', 'La panne suit le capteur à ultrasons du robot 1'], ['robot1', 'La panne reste sur le robot 1, même avec un autre capteur'], ['robot2', 'La panne vient du robot 2'], ['tele', 'La panne vient de la télécommande']]}
};

// Le catalogue. ok = la bonne réparation. non : l'explication quand elle ne convient pas.
const PILE = {nom: '1 pile CR2025', detail: 'Pile bouton, 3 V', prix: 2, dessin: 'pile'};
const TELE = {nom: 'Une télécommande neuve', detail: 'Pour mBot', prix: 6, dessin: 'telecommande'};
const LIGNE = {nom: 'Un suiveur de ligne', detail: 'Capteur de rechange', prix: 10, dessin: 'ligne'};
const SON = {nom: 'Un capteur à ultrasons', detail: 'Capteur de rechange', prix: 15, dessin: 'son'};
const MOTEUR = {nom: 'Un moteur', detail: 'Pièce de rechange', prix: 8, dessin: 'moteurs'};
const RESET = {nom: 'Réinitialiser le robot', detail: 'Ordinateur, câble USB et mBlock', prix: 0, dessin: 'reset'};
const ROBOT = {nom: 'Un robot neuf', detail: 'Remplacer le robot 1', prix: 90, dessin: 'robot', non: 'Il fonctionnerait, mais il coûte 90 € et un robot réparable deviendrait un déchet.'};

// croix : le tableau à remplir. touche : celle qui montre la panne. suite : ce que dit le guide après la conclusion.
const PANNES = [
  {nom: 'Robot immobile', client: 'Inès', couleur: '#f4b183', dit: 'J’appuie sur les touches de la télécommande et le robot ne bouge pas. La semaine dernière, tout marchait encore.', piece: 'pile', croix: 'tele', touche: 'avant', conclusion: 'tele', plausibles: ['pile', 'telecommande', 'programme'],
    suite: 'La panne vient de la télécommande 1. <b>Ouvre le tiroir</b> de sa pile, puis <b>échange les piles</b> des deux télécommandes et refais un essai avec la télécommande 1.',
    catalogue: [{nom: '1 pile CR2032', detail: 'Pile bouton, 3 V', prix: 2, dessin: 'cr2032', non: 'La tension est bonne, mais cette pile est plus épaisse : 3,2 mm au lieu de 2,5 mm. Elle ne rentre pas dans le tiroir.'}, {...PILE, ok: true}, {nom: '1 pile LR44', detail: 'Pile bouton, 1,5 V', prix: 1, dessin: 'lr44', non: 'Elle est trop petite et ne donne que 1,5 V. La télécommande a besoin de 3 V.'}, {...TELE, non: 'Elle marcherait, mais ta télécommande n’a rien : avec une bonne pile, elle fonctionne.'}, {...RESET, non: 'Le robot 1 obéit à la télécommande 2 : son programme est bon.'}],
    cause: 'La pile bouton de la télécommande 1 était vide.', pourquoi: 'Sans énergie, la télécommande n’envoie plus de signal infrarouge. Le robot est en bon état, mais il ne reçoit aucun ordre.', eviter: 'Dépose la pile usée dans un bac de collecte. Une pile bouton est très dangereuse si on l’avale : ne la laisse jamais à la portée d’un jeune enfant.'},
  {nom: 'Robot qui n’obéit plus', client: 'Noé', couleur: '#9bc1e6', dit: 'La télécommande ne marche plus : le robot est allumé, mais il ne réagit à aucune touche. Hier, un autre groupe s’est entraîné à programmer avec ce robot.', piece: 'programme', croix: 'tele', touche: 'avant', conclusion: 'robot1', plausibles: ['pile', 'telecommande', 'programme'],
    suite: 'Les deux télécommandes marchent : la panne vient du robot 1. Prends la <b>loupe</b> et compare ses pièces avec celles du robot 2.',
    defaut: 'Sur le robot 2, un appui sur le bouton change de mode et la couleur des LED change. Sur le robot 1, le bouton ne fait rien : le programme d’origine n’est plus dans la carte.',
    catalogue: [{...PILE, non: 'La télécommande 1 commande bien le robot 2 : sa pile est bonne.'}, {...TELE, non: 'Tes essais montrent que les deux télécommandes fonctionnent.'}, {...RESET, ok: true}, {...MOTEUR, non: 'Un moteur en panne n’empêche pas le bouton du robot de changer la couleur des LED.'}, ROBOT],
    cause: 'Le programme d’origine du robot avait été remplacé par celui d’un autre groupe.', pourquoi: 'La télécommande envoie bien ses ordres, mais le nouveau programme ne contient aucune instruction pour les lire. La panne est dans le logiciel, pas dans le matériel.', eviter: 'Après une séance de programmation, réinitialise le robot avec mBlock pour que le groupe suivant puisse utiliser la télécommande.'},
  {nom: 'Ligne perdue', client: 'Maëlle', couleur: '#e6a3c1', dit: 'Avec la touche C, le robot devrait suivre la ligne noire. Il démarre, mais il continue tout droit et il sort de la piste.', piece: 'ligne', croix: 'ligne', touche: 'C', conclusion: 'capteur', plausibles: ['ligne', 'programme'],
    suite: 'La panne suit le capteur. Prends la <b>loupe</b> et observe le suiveur de ligne du robot 1.',
    defaut: 'Tu glisses une feuille blanche sous les deux capteurs. Les voyants du bon capteur s’allument en bleu. Ceux du capteur du robot 1 restent éteints : il ne voit plus le blanc.',
    catalogue: [{...SON, non: 'Ce capteur mesure une distance. Il ne voit pas la ligne.'}, {...RESET, non: 'Avec un autre capteur, le robot 1 suit la ligne : son programme est bon.'}, {...LIGNE, ok: true}, {...PILE, non: 'Le robot démarre quand tu appuies : la télécommande fonctionne.'}, ROBOT],
    cause: 'Le suiveur de ligne du robot 1 ne fonctionnait plus.', pourquoi: 'Le capteur ne voyait plus le blanc. Pour le robot, il était toujours sur la ligne noire : il continuait donc tout droit.', eviter: 'Le suiveur est placé très près du sol. Évite de faire rouler le robot sur des câbles ou des petits objets, et garde le capteur propre.'},
  {nom: 'Obstacle non vu', client: 'Yanis', couleur: '#a9d6a0', dit: 'Avec la touche B, le robot devrait éviter les obstacles. Maintenant, il fonce dedans. Hier, il est tombé de la table.', piece: 'son', croix: 'son', touche: 'B', conclusion: 'capteur', plausibles: ['son', 'programme'],
    suite: 'La panne suit le capteur. Prends la <b>loupe</b> et observe le capteur à ultrasons du robot 1.',
    defaut: 'Au dos du bon capteur, le voyant rouge est allumé. Sur celui du robot 1, il reste éteint, même avec un câble qui marche : ce capteur ne fonctionne plus.',
    catalogue: [{...LIGNE, non: 'Ce capteur voit le noir et le blanc sous le robot. Il ne mesure pas la distance.'}, {...SON, ok: true}, {...MOTEUR, non: 'Le robot roule normalement : ses deux moteurs fonctionnent.'}, {...RESET, non: 'Avec un autre capteur, le robot 1 évite l’obstacle : son programme est bon.'}, ROBOT],
    cause: 'Le capteur à ultrasons du robot 1 ne fonctionnait plus depuis la chute.', pourquoi: 'Le robot ne reçoit plus la distance jusqu’à l’obstacle. Il croit que la voie est libre et il continue.', eviter: 'Fais rouler le robot au sol, jamais sur une table sans bords, et porte-le par le châssis, pas par ses capteurs.'}
];
// Le camarade de la panne mystère donne peu d'indices : un texte pour les pannes de commande, un pour les pannes de capteur.
const MYSTERE = {client: 'Un autre groupe', couleur: '#b9a8e6'};
const MYSTERE_DIT = {tele: 'J’appuie et rien ne se passe. Je ne sais pas si cela vient de la télécommande ou du robot.', capteur: 'Le robot obéit aux flèches, mais un de ses modes automatiques ne marche plus. Essaie les touches B et C.'};

// Les menus de mBlock. Chaque choix a un nom, une action et parfois un sous-menu.
const MENUS = {
  Fichier: [['Nouveau projet'], ['Ouvrir un projet'], ['Enregistrer le projet']],
  'Éditer': [['Annuler'], ['Mode Arduino']],
  Connecter: [
    ['par port série (COM)', null, 'ports'],
    ['par Bluetooth', 'bluetooth'],
    ['par réseau sans fil', 'reseau'],
    ['Mise à jour du firmware', 'firmware'],
    ['Réinitialiser le programme par défaut', null, [['mBot', 'reset'], ['mBot Ranger', 'mauvais'], ['Starter', 'mauvais']]]
  ],
  'Choix de la carte': [['mBot ✓'], ['mBot Ranger'], ['Arduino Uno']],
  Aide: [['Réinitialiser un robot', 'aide'], ['À propos']]
};
// L'aide de l'ordinateur, étape par étape (masquée dans la panne mystère).
const AIDE = [
  ['Brancher', 'Clique sur <b>Brancher le câble USB</b> pour relier le robot 1 à l’ordinateur.'],
  ['Connecter', 'Ouvre le menu <b>Connecter</b>, puis <b>par port série (COM)</b>, et choisis <b>COM4</b>.'],
  ['Réinitialiser', 'Ouvre de nouveau <b>Connecter</b>, puis <b>Réinitialiser le programme par défaut</b>, et choisis <b>mBot</b>.'],
  ['Attendre', 'Laisse la barre aller jusqu’à <b>100 %</b>, sans débrancher. Ensuite, débranche le robot.']
];
