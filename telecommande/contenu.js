// Les pièces, les pannes et le multimètre. Tous les textes de l'enquête sont ici.
const PIECES = {
  piles: {nom: 'Les piles', role: 'Elles fournissent l’énergie : deux piles AAA de 1,5 V, l’une après l’autre, donnent 3 V.', fonction: 'Alimenter'},
  lame: {nom: 'La lame de contact', role: 'Cette petite pièce en métal touche la pile et conduit le courant jusqu’à la carte.', fonction: 'Conduire le courant'},
  carte: {nom: 'La carte électronique', role: 'Elle reconnaît la touche appuyée et fabrique le signal à envoyer.', fonction: 'Traiter l’information'},
  led: {nom: 'La LED infrarouge', role: 'Elle envoie le signal à la télévision avec une lumière que l’œil ne voit pas.', fonction: 'Communiquer'},
  membrane: {nom: 'La membrane des touches', role: 'Ce tapis en caoutchouc appuie sur la carte quand on enfonce une touche.', fonction: 'Acquérir la commande'}
};
const RAISONS = ['Sans cette pièce, plus rien ne peut fonctionner', 'Elle s’use ou se vide avec le temps', 'Elle a pu être abîmée par un choc ou par l’humidité'];
// Les réponses du catalogue : ok = la bonne réparation. non : l'explication quand elle ne convient pas.
const NEUVE = {nom: 'Une télécommande neuve', detail: 'Jeter l’ancienne', prix: 15, dessin: 'neuve', non: 'Elle fonctionnerait, mais elle coûte 15 € et l’ancienne deviendrait un déchet. Une réparation est possible.'};
const PILES_NEUVES = {nom: '2 piles AAA neuves', detail: 'Alcalines, 1,5 V', prix: 2, dessin: 'piles'};
const PANNES = [
  {client: 'Mamie Jeanne', couleur: '#f4b183', dit: 'Ma télécommande ne marche plus. Depuis une semaine, je devais m’approcher de la télé et appuyer plusieurs fois.', piece: 'piles',
    defaut: 'À l’œil comme à la loupe, une pile usée ressemble à une pile neuve. Seule la mesure le montre.', visible: false,
    catalogue: [{...PILES_NEUVES, ok: true}, {nom: '1 seule pile AAA neuve', detail: 'Alcaline, 1,5 V', prix: 1, dessin: 'pile', non: 'On ne mélange pas une pile neuve et une pile déjà utilisée : la plus faible se vide complètement et peut couler. On change toujours les deux.'}, {nom: '2 piles AA neuves', detail: 'Alcalines, 1,5 V', prix: 2, dessin: 'aa', non: 'La tension est bonne, mais ces piles sont trop grosses pour le logement.'}, {nom: '1 pile de 9 V', detail: 'Rectangulaire', prix: 4, dessin: 'neuf', non: 'La télécommande a besoin de 3 V. Avec 9 V, la carte pourrait griller, et la pile ne rentre pas.'}, NEUVE],
    cause: 'Une des deux piles était vide.', pourquoi: 'Les piles sont reliées l’une après l’autre : si une seule est vide, la carte ne reçoit plus assez de tension.', eviter: 'Dépose les piles usées dans un bac de collecte, jamais à la poubelle. Change toujours les deux piles en même temps.'},
  {client: 'Karim', couleur: '#9bc1e6', dit: 'J’ai retrouvé cette télécommande dans un tiroir, avec de vieilles piles dedans. J’ai mis des piles neuves, mais la télé ne réagit pas.', piece: 'lame',
    defaut: 'À la loupe, tu vois un dépôt blanc et vert sur le métal : une ancienne pile a coulé.', visible: 'loupe',
    catalogue: [{nom: 'Nettoyer la lame', detail: 'Coton-tige, vinaigre blanc, puis séchage', prix: 0, dessin: 'nettoyer', ok: true}, {...PILES_NEUVES, non: 'Tu as mesuré les piles : elles sont bonnes. Des piles neuves ne feraient pas passer le courant à travers le dépôt.'}, {nom: 'Mettre de l’huile', detail: 'Une goutte sur la lame', prix: 0, dessin: 'huile', non: 'L’huile ne conduit pas l’électricité : le contact serait encore plus mauvais.'}, {nom: 'Une carte électronique', detail: 'Pièce d’occasion', prix: 8, dessin: 'carte', non: 'La carte n’a rien : elle ne reçoit pas le courant. La panne est avant elle.'}, NEUVE],
    cause: 'Une ancienne pile a coulé et a laissé un dépôt sur la lame de contact.', pourquoi: 'Le dépôt ne conduit pas le courant : les piles sont bonnes, mais la carte n’est plus alimentée.', eviter: 'Enlève les piles d’un appareil que tu n’utilises pas pendant longtemps. Si une pile a coulé, mets des gants et lave-toi les mains.'},
  {client: 'Léa', couleur: '#e6a3c1', dit: 'Mon petit frère a fait tomber la télécommande dans l’escalier. Depuis, plus aucune touche ne marche. Les piles sont récentes.', piece: 'led',
    defaut: 'À la loupe, tu vois une fissure tout autour de la soudure : la patte de la LED ne touche plus la carte.', visible: 'loupe',
    catalogue: [{nom: 'Refaire la soudure', detail: 'Fer à souder, avec un adulte', prix: 0, dessin: 'souder', ok: true}, {nom: 'Une LED rouge ordinaire', detail: '5 mm', prix: 0.3, dessin: 'ledrouge', non: 'La télévision attend une lumière infrarouge. Une LED rouge ne lui envoie pas le bon signal.'}, {...PILES_NEUVES, non: 'Tu as mesuré les piles : elles sont bonnes. La panne est ailleurs.'}, {nom: 'Une membrane neuve', detail: 'Caoutchouc', prix: 5, dessin: 'membrane', non: 'La membrane est en bon état. Une membrane usée bloque une ou deux touches, rarement toutes.'}, NEUVE],
    cause: 'Le choc a cassé la soudure de la LED infrarouge.', pourquoi: 'La carte fonctionne, mais le courant n’arrive plus à la LED : aucun signal ne part vers la télévision.', eviter: 'Une coque de protection amortit les chutes. Astuce : beaucoup de téléphones montrent la lumière infrarouge. Filme la LED en appuyant sur une touche pour voir si elle s’allume.'}
];

// Le client de la panne mystère : il ne donne aucun indice.
const MYSTERE = {client: 'Un voisin', couleur: '#b9a8e6', dit: 'Ma télécommande ne fait plus rien du tout, et je ne sais pas ce qui s’est passé. Peux-tu trouver la panne ?'};

// Le sélecteur du multimètre : genre (vc : tension continue, va : tension alternative, ohm, bip), max en volts ou en ohms, décimales affichées.
const CALIBRES = [
  {id: 'off', nom: 'OFF', dit: 'éteint'},
  {id: 'vc200', nom: '200', genre: 'vc', max: 200, dec: 1, dit: 'tension continue, 200 V'},
  {id: 'vc20', nom: '20', genre: 'vc', max: 20, dec: 2, dit: 'tension continue, 20 V'},
  {id: 'vc2', nom: '2', genre: 'vc', max: 2, dec: 3, dit: 'tension continue, 2 V'},
  {id: 'vc02', nom: '200m', genre: 'vc', max: .2, dec: 1, dit: 'tension continue, 200 mV'},
  {id: 'va600', nom: '600', genre: 'va', max: 600, dec: 0, dit: 'tension alternative, 600 V'},
  {id: 'va200', nom: '200', genre: 'va', max: 200, dec: 1, dit: 'tension alternative, 200 V'},
  {id: 'ohm200', nom: '200', genre: 'ohm', max: 200, dec: 1, dit: 'résistance, 200 ohms'},
  {id: 'ohm2k', nom: '2k', genre: 'ohm', max: 2000, dec: 3, dit: 'résistance, 2 kilo-ohms'},
  {id: 'ohm20k', nom: '20k', genre: 'ohm', max: 20000, dec: 2, dit: 'résistance, 20 kilo-ohms'},
  {id: 'bip', nom: 'bip', genre: 'bip', dit: 'test de continuité, avec un bip'}
];
// Les points où l'on peut poser une sonde. pile : visible avec la trappe ouverte. carte : visible avec le boîtier ouvert. sorties : seulement quand les piles sont enlevées.
const POINTS = {
  p1m: {nom: 'Pile 1, borne −', pile: 1}, p1p: {nom: 'Pile 1, borne +', pile: 1},
  p2m: {nom: 'Pile 2, borne −', pile: 2}, p2p: {nom: 'Pile 2, borne +', pile: 2},
  lame: {nom: 'Lame de contact', sorties: true},
  bm: {nom: 'Carte, entrée −', carte: true}, bp: {nom: 'Carte, entrée +', carte: true},
  piste: {nom: 'Carte, piste de la LED', carte: true}, patte: {nom: 'Patte de la LED', carte: true}
};
