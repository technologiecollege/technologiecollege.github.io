// Textes, programmes et essais des trois niveaux du robot mBot. Même format que ../portail/contenu.js.
// depart : terrain (monde.js), position du robot et cartons. m: 1 rend un bloc réglable, m: 's' seulement son réglage s.
const rouler = (d, p = 50) => ({t: 'rouler', d, p}), pendant = (d, s, p = 50) => ({t: 'roulerp', d, p, s});
const stop = () => ({t: 'stop'}), led = v => ({t: 'led', v}), bip = () => ({t: 'bip'});
const proche = d => ({l: [{s: 'distance', o: '<', v: d}]});
const si = (c, b, e) => ({t: 'si', c, b, ...(e && {e})}), jusque = (c, ...b) => ({t: 'repjusqua', c, b}), repeter = (n, ...b) => ({t: 'repeter', n, b});

const CAPTEURS = {
  distance: {nom: 'distance', py: 'distance()', nombre: 15, signe: '<', unite: 'cm'},
  lg: {nom: 'capteur gauche voit du noir', py: 'noir_a_gauche()'},
  ld: {nom: 'capteur droit voit du noir', py: 'noir_a_droite()'},
  bouton: {nom: 'bouton appuyé', py: 'bouton_appuye()'},
  haut: {nom: 'touche ↑ appuyée', py: 'touche("haut")'},
  bas: {nom: 'touche ↓ appuyée', py: 'touche("bas")'},
  gauche: {nom: 'touche ← appuyée', py: 'touche("gauche")'},
  droite: {nom: 'touche → appuyée', py: 'touche("droite")'},
  compteur: {nom: 'compteur', py: 'compteur', nombre: 4}
};

// ---------- Vérifications : elles jugent ce que fait le robot, pas la façon d'écrire le programme ----------
const secondes = x => x.toFixed(1).replace('.', ',') + ' s', cm = x => Math.round(x) + ' cm';
const appui = [1, m => m.appuyer()];
const fin = m => m.hist.at(-1);
const parcouru = m => m.hist.reduce((s, h, i) => i ? s + Math.hypot(h.x - m.hist[i - 1].x, h.y - m.hist[i - 1].y) : 0, 0);
const centre = m => m.point(2.5, 0);
const dansZone = m => { const z = TERRAINS[m.terrain].zone, [x, y] = centre(m); return x > z.x && x < z.x + z.l && y > z.y && y < z.y + z.h; };
// Nombre de fois où f devient vraie.
const fois = (m, f) => m.hist.filter((h, i) => f(h) && !(i && f(m.hist[i - 1]))).length;
const bouge = m => m.hist.some(h => h.mouvement) ? '' : 'Le robot ne bouge pas après l’appui sur le bouton.';
const arrive = m => bouge(m) || (fin(m).mouvement ? 'Le robot ne s’arrête pas.' : dansZone(m) ? '' : `Le robot s’arrête hors de la zone, après ${cm(parcouru(m))}.`);
const carton = (x, y = 42, l = 16, h = 16) => ({x, y, l, h});

// Un tour de piste : quatre points de passage, dans un sens ou dans l'autre.
const tourDePiste = m => {
  const P = [[90, 18], [155, 50], [90, 82], [25, 50]], vus = [];
  for (const h of m.hist) P.forEach(([x, y], i) => { if (Math.hypot(h.x - x, h.y - y) < 9 && vus.at(-1) !== i) vus.push(i); });
  return new Set(vus).size === 4 && vus.length >= 5 ? '' : fois(m, h => h.lg || h.ld) && m.t > 60 ? 'Le robot n’a pas terminé son tour de piste.' : 'Le robot a perdu la ligne.';
};
const PISTE = {terrain: 'piste', x: 70, y: 18, a: 0}, RETOUR = {terrain: 'piste', x: 110, y: 18, a: 180};
const lesDeux = () => ({l: [{s: 'lg'}, {s: 'ld'}], op: 'et'}), gaucheSeul = () => ({l: [{s: 'lg'}, {s: 'ld', n: true}], op: 'et'});
const suivreLigne = (...b) => toujours(si(lesDeux(), [rouler('avancer', 40)]), si(gaucheSeul(), [rouler('gauche', 30)]), ...b);

const feuStop = () => ({main: [jus('bouton'), toujours(si(proche(20), [stop(), led('rouge')], [led('verte'), rouler('avancer')]))]});
const CARREFOUR = {terrain: 'salle', x: 20, y: 50, a: 0, cartons: [carton(120, 34, 16, 32)]};
const ASPIRATEUR = 'Le robot aspirateur démarre quand on appuie sur le bouton, avec les LED vertes. À chaque obstacle à moins de 15 cm, il ajoute 1 au compteur, puis il recule et tourne. Au 4e obstacle, son bac est plein : il s’arrête, met les LED en rouge, remet le compteur à zéro et attend un nouvel appui.';
const eviter = () => [pendant('reculer', 1), pendant('droite', 1)];
const manoeuvres = m => fois(m, h => h.mouvement === 'recule');

const PARCOURS = {
  '5e': {verbe: 'Lire et régler', texte: 'Le programme est fourni. Tu l’observes, tu l’expliques avec des phrases, puis tu changes ses réglages.',
    reperes: ['Identifier les données utilisées et produites par le programme associé à une fonctionnalité.', 'Comprendre et traduire en un algorithme en langage naturel un programme existant.', 'Modifier les paramètres d’un programme et évaluer ses effets.', 'Analyser un programme simple fourni, tester s’il répond au besoin, puis le modifier.'],
    missions: [
      {nom: 'Observer', repere: 0, texte: 'Ce robot avance et s’arrête devant un obstacle, comme une voiture à freinage automatique. Son capteur envoie des ultrasons : plus le signal revient vite, plus l’obstacle est proche. Le bloc en cours d’exécution est entouré en jaune.', commandes: ['bouton', 'carton'], depart: {...CARREFOUR, ondes: true}, prog: feuStop(),
       cycle: ['Pour commencer, appuie sur le bouton du robot et regarde ce qu’il fait devant le carton. Retire ensuite le carton.', 'Tu as vu le robot s’arrêter devant un obstacle.'], parties: ['schema', 'cycle', 'prog', 'tri'],
       tri: {consigne: 'Pour chaque information, dis si le programme la reçoit (elle vient d’un capteur ou d’un bouton) ou s’il l’envoie (c’est un ordre).', cases: ['Reçue', 'Envoyée'],
         items: [['L’appui sur le bouton', 0], ['La distance jusqu’à l’obstacle', 0], ['L’ordre donné aux moteurs : avancer ou s’arrêter', 1], ['La couleur des LED', 1]]},
       indice: 'Les blocs « attendre jusqu’à » et « si » lisent une information. Les blocs « avancer », « arrêter » et « LED » donnent un ordre.',
       bravo: 'Les données reçues sont les entrées du programme. Les données envoyées sont ses sorties.'},
      {nom: 'Expliquer', repere: 1, texte: 'Un algorithme décrit le programme avec des phrases, dans l’ordre. Reconstitue celui du robot.', consigne: 'Le décalage montre ce qui est à l’intérieur d’un « répéter », d’un « si » ou d’un « sinon ».', commandes: ['bouton', 'carton'], depart: CARREFOUR, prog: feuStop(), parties: ['prog', 'ordre', 'questions'],
       ordre: {lignes: ['Attendre que quelqu’un appuie sur le bouton.', 'Répéter indéfiniment :', 'Si un obstacle est à moins de 20 cm :', 'S’arrêter et allumer les LED en rouge.', 'Sinon :', 'Allumer les LED en vert et avancer.'], retraits: [0, 0, 1, 2, 1, 2], pieges: []},
       questions: [{q: 'Le robot est arrêté devant un carton. Que se passe-t-il si on retire le carton ?', choix: ['Il reste arrêté pour toujours.', 'Il attend un nouvel appui sur le bouton.', 'Il repart tout seul.'], bon: 2, dit: 'Grâce à « répéter indéfiniment », le robot mesure la distance sans arrêt. Dès que la voie est libre, il exécute le « sinon ».'}],
       indice: 'Lis le programme de haut en bas. Le bloc « si » a deux parties : ce qu’il faut faire quand la condition est vraie, puis « sinon ».',
       bravo: 'Un programme et son algorithme disent la même chose : l’un pour la machine, l’autre pour les humains.'},
      {nom: 'Régler la distance', repere: 2, texte: 'Besoin : dans un restaurant, le robot doit apporter un plat et s’arrêter dans la zone « Table ».', consigne: 'Fais des essais en changeant la durée entourée, et compare tes mesures.', commandes: ['bouton'], depart: {terrain: 'table', x: 20, y: 50, a: 0},
       prog: {main: [jus('bouton'), {...pendant('avancer', 2), m: 's'}, led('verte')]}, solution: {main: [jus('bouton'), {...pendant('avancer', 6), m: 's'}, led('verte')]},
       releve: {colonnes: ['Durée réglée', 'Distance parcourue', 'Dans la zone ?'], vide: 'Chaque trajet s’ajoute ici : tu pourras comparer les réglages.'}, parties: ['prog', 'tests', 'releve', 'questions'],
       essais: [{nom: 'Le robot s’arrête dans la zone « Table »', duree: 30, actions: [appui], ok: arrive}],
       questions: [{q: 'Si on garde la même durée et qu’on passe la puissance de 50 à 100 %, que fait le robot ?', choix: ['Il s’arrête au même endroit, mais plus tôt.', 'Il va environ deux fois plus loin.', 'Il tourne.'], bon: 1, dit: 'Il roule deux fois plus vite pendant le même temps. Avec un vrai robot, la distance dépend aussi des piles et du sol : il faut toujours mesurer.'}],
       indice: 'Avec 2 secondes, quelle distance parcourt-il ? Combien en 1 seconde ? La table est à environ 60 cm.',
       bravo: 'Tu as changé un paramètre et mesuré son effet : la distance est proportionnelle à la durée.'},
      {nom: 'Corriger un virage', repere: 3, texte: 'Besoin : la table est au bout d’un couloir, après un virage. Le programme fourni ne convient pas.', consigne: 'Vérifie d’abord le programme, puis corrige le sens et la durée du virage.', commandes: ['bouton'], depart: {terrain: 'virage', x: 20, y: 25, a: 0},
       prog: {main: [jus('bouton'), pendant('avancer', 8), {...pendant('gauche', .5), m: 'ds'}, pendant('avancer', 4), led('verte')]}, solution: {main: [jus('bouton'), pendant('avancer', 8), {...pendant('droite', 1), m: 'ds'}, pendant('avancer', 4), led('verte')]}, parties: ['prog', 'tests'],
       essais: [{nom: 'Le robot prend le virage et s’arrête dans la zone « Table »', duree: 30, actions: [appui], ok: arrive}],
       indice: 'Mets-toi à la place du robot : la table est-elle à sa gauche ou à sa droite ? Pour un quart de tour, essaie une durée plus longue.',
       bravo: 'Tu as testé un programme, trouvé ce qui ne répondait pas au besoin, puis corrigé.'},
      {nom: 'S’arrêter à temps', repere: 3, texte: 'Besoin : le robot doit s’arrêter entre 10 et 20 cm de l’obstacle, où que soit cet obstacle.', consigne: 'Sers-toi du tableau pour régler le nombre entouré.', commandes: ['bouton'], depart: {terrain: 'salle', x: 20, y: 50, a: 0, cartons: [carton(140, 34, 16, 32)]},
       mesures: {titres: ['Capteur à ultrasons du mBot', 'Valeur'], lignes: [['Plus petite distance mesurable', '3 cm'], ['Plus grande distance mesurable', '400 cm']]},
       prog: {main: [jus('bouton'), rouler('avancer'), jus({l: [{s: 'distance', o: '<', v: 2, m: 1}]}), stop(), led('rouge')]}, solution: {main: [jus('bouton'), rouler('avancer'), jus({l: [{s: 'distance', o: '<', v: 15, m: 1}]}), stop(), led('rouge')]}, parties: ['mesures', 'prog', 'tests', 'questions'],
       essais: [[140, 'Obstacle loin'], [80, 'Obstacle plus près']].map(([x, nom]) => ({nom: nom + ' : arrêt entre 10 et 20 cm', duree: 25, depart: {terrain: 'salle', x: 20, y: 50, a: 0, cartons: [carton(x, 34, 16, 32)]}, actions: [appui], ok: m => bouge(m) || (fin(m).mouvement ? 'Le robot ne s’arrête pas.' : m.distance < 9.4 || m.distance > 20.4 ? `Le robot s’arrête à ${cm(m.distance)} de l’obstacle.` : '')})),
       questions: [{q: 'Pourquoi utiliser le capteur plutôt que « avancer pendant 10 secondes » ?', choix: ['Le robot roule plus vite avec un capteur.', 'Le robot s’adapte : l’obstacle peut être n’importe où.', 'Le programme est plus court.'], bon: 1, dit: 'Avec une durée fixe, il faudrait changer le programme chaque fois que l’obstacle change de place.'}],
       indice: 'En dessous de 3 cm, le capteur ne voit plus rien : le robot ne peut pas s’arrêter à 2 cm. Choisis un nombre entre 10 et 20.',
       bravo: 'Ce nombre s’appelle un seuil. Il se choisit selon le besoin et selon les limites du capteur.'}
    ]},
  '4e': {verbe: 'Compléter et tester', texte: 'Le programme est incomplet. Tu analyses les données, tu ajoutes les blocs qui manquent, puis tu valides avec des essais.',
    reperes: ['Analyser les données et en déduire des modifications à apporter au programme.', 'Traduire un algorithme répondant à un problème simple en un programme.', 'Compléter un programme pour répondre à une fonctionnalité, puis tester et valider la modification dans un environnement simulé.', 'Mettre au point un programme incluant une interaction entre un humain et une machine.'],
    missions: [
      {nom: 'Analyser la sortie de piste', repere: 0, texte: 'Ce robot doit suivre la ligne noire. Il est sorti dans le premier virage et a heurté un mur. Le graphique montre les données enregistrées. Ses deux capteurs, à l’avant et sous le robot, disent s’ils voient du noir.', commandes: [], depart: PISTE, prog: {main: [suivreLigne()]}, parties: ['incident', 'prog', 'questions'],
       incident: {duree: 30, lignes: ['lg', 'ld', 'mouvement'], fin: 14, depart: PISTE},
       questions: [
         {q: 'Dans le virage, quel capteur quitte la ligne en premier ?', choix: ['Le capteur gauche', 'Le capteur droit', 'Les deux en même temps'], bon: 0, dit: 'La ligne part vers la droite : le capteur gauche est le premier à ne plus voir de noir.'},
         {q: 'Que fait le robot à ce moment-là ?', choix: ['Il tourne à droite.', 'Il s’arrête.', 'Il continue tout droit.'], bon: 2, dit: 'Sur le graphique, la ligne « Mouvement » reste sur « avance ».'},
         {q: 'Quelle modification faut-il apporter ?', choix: ['Faire avancer le robot moins vite.', 'Tourner à droite quand seul le capteur droit voit du noir.', 'Tourner à gauche quand les deux capteurs voient du noir.'], bon: 1, dit: 'Le programme prévoit le cas « gauche seulement », mais rien pour le cas « droite seulement ».'}],
       indice: 'Repère sur le graphique le moment où une barre s’arrête avant l’autre, puis regarde la ligne « Mouvement » au même moment.',
       bravo: 'Les données montrent qu’un cas manque dans le programme. Tu l’ajouteras à la mission 3.'},
      {nom: 'Traduire l’algorithme', repere: 1, texte: 'Le robot patrouille dans une pièce, comme un robot tondeuse. Complète la condition et la zone vide pour que le programme suive l’algorithme.', commandes: ['carton'], depart: {terrain: 'salle', x: 40, y: 50, a: 0}, palette: ['rouler', 'roulerp', 'stop', 'bip', 'led', 'attendre'], capteurs: ['distance', 'lg', 'ld', 'bouton'],
       algo: [[0, 'Répéter indéfiniment :'], [1, 'Avancer.'], [1, 'Attendre qu’un obstacle soit à moins de 15 cm.'], [1, 'S’arrêter et jouer un bip.'], [1, 'Reculer pendant 1 seconde.'], [1, 'Tourner à droite pendant 1 seconde.']],
       prog: {main: [toujours(rouler('avancer'), jus({l: [{s: ''}], m: 1, fixe: 1}), trou())]}, solution: {main: [toujours(rouler('avancer'), jus({l: [{s: 'distance', o: '<', v: 15}], m: 1, fixe: 1}), trou(stop(), bip(), ...eviter()))]}, parties: ['algo', 'prog', 'tests'],
       essais: [['En partant vers la droite', 0], ['En partant vers la gauche', 180]].map(([nom, a]) => ({nom: nom + ' : 40 secondes sans choc', duree: 40, depart: {terrain: 'salle', x: a ? 130 : 40, y: 50, a}, ok: m => bouge(m) || (manoeuvres(m) < 3 ? 'Le robot ne recule pas devant chaque obstacle.' : fois(m, h => h.mouvement === 'droite') < 2 ? 'Le robot ne tourne pas à droite après avoir reculé.' : fois(m, h => h.bip) < 3 ? 'Il manque le bip devant l’obstacle.' : '')})),
       indice: 'La zone vide demande quatre blocs : arrêter, bip, rouler pendant (reculer), rouler pendant (tourner à droite).',
       bravo: 'Le robot se débrouille seul : il perçoit, il décide, il agit.'},
      {nom: 'Suivre la ligne', repere: 2, texte: 'Besoin : le robot doit faire un tour complet de la piste, dans les deux sens.', consigne: 'Complète la dernière condition et la zone vide. « NON » inverse une information.', commandes: ['sens'], depart: PISTE, palette: ['rouler', 'roulerp', 'stop'], capteurs: ['lg', 'ld', 'distance'],
       prog: {main: [suivreLigne(si({l: [{s: ''}, {s: ''}], op: 'ou', m: 1}, [trou()]))]}, solution: {main: [suivreLigne(si({l: [{s: 'lg', n: true}, {s: 'ld'}], op: 'et', m: 1}, [trou(rouler('droite', 30))]))]}, parties: ['prog', 'tests'],
       essais: [{nom: 'Un tour de piste, virages à droite', duree: 85, depart: PISTE, ok: tourDePiste}, {nom: 'Un tour de piste, virages à gauche', duree: 85, depart: RETOUR, ok: tourDePiste}],
       indice: 'Regarde le bloc « si » juste au-dessus : il traite le cas « gauche seulement ». Il te faut son symétrique, avec une puissance de 30 %.',
       bravo: 'Trois cas, trois réactions : le robot corrige sa route des dizaines de fois par seconde.'},
      {nom: 'Prévoir deux arrêts', repere: 2, texte: 'Besoin : le robot livreur doit s’arrêter si un obstacle est à moins de 15 cm, ou si quelqu’un appuie de nouveau sur son bouton.', consigne: 'Complète la condition d’arrêt.', commandes: ['bouton', 'carton'], depart: {terrain: 'salle', x: 20, y: 50, a: 0}, capteurs: ['distance', 'bouton', 'lg', 'ld'],
       prog: {main: [jus('bouton'), led('verte'), rouler('avancer'), att(1), jus({l: [{s: ''}, {s: ''}], op: 'et', m: 1}), stop(), led('rouge')]}, solution: {main: [jus('bouton'), led('verte'), rouler('avancer'), att(1), jus({l: [{s: 'distance', o: '<', v: 15}, {s: 'bouton'}], op: 'ou', m: 1}), stop(), led('rouge')]}, parties: ['prog', 'tests', 'questions'],
       essais: [
         {nom: 'Un carton sur la route : le robot s’arrête à temps', duree: 25, depart: {terrain: 'salle', x: 20, y: 50, a: 0, cartons: [carton(110)]}, actions: [appui], ok: m => bouge(m) || (fin(m).mouvement ? 'Le robot ne s’arrête pas.' : m.distance > 17 ? `Le robot s’arrête à ${cm(m.distance)} du carton : c’est trop tôt.` : m.distance < 12 ? 'Le robot s’arrête trop près du carton.' : '')},
         {nom: 'Un deuxième appui : le robot s’arrête aussitôt', duree: 14, actions: [appui, [6, m => m.appuyer()]], ok: m => bouge(m) || (m.hist.some(h => h.t > 6.3 && h.mouvement) ? 'Le robot continue malgré l’appui sur le bouton.' : m.hist.some(h => h.t > 2.5 && h.t < 5.9 && !h.mouvement) ? 'Le robot s’arrête sans raison.' : '')},
         {nom: 'Ni obstacle ni appui : le robot continue', duree: 11, actions: [appui], ok: m => bouge(m) || (fin(m).mouvement ? '' : 'Le robot s’arrête sans raison.')}],
       questions: [{q: 'Que ferait le robot avec « et » à la place de « ou » ?', choix: ['Il s’arrêterait seulement si on appuie devant un obstacle.', 'Il s’arrêterait plus tôt.', 'Il ne démarrerait pas.'], bon: 0, dit: 'Avec « et », les deux conditions doivent être vraies en même temps. Sans appui, le robot heurterait l’obstacle.'}],
       indice: 'Deux raisons de s’arrêter, et une seule suffit : quel opérateur choisir ? Pour la distance, le seuil est 15 cm.',
       bravo: 'Avec « ou », une seule condition vraie suffit.'},
      {nom: 'Piloter à la télécommande', repere: 3, texte: 'Besoin : le robot obéit aux touches tant qu’on les tient appuyées. Mais il refuse d’avancer si un obstacle est à moins de 15 cm.', consigne: 'Complète les conditions et la zone vide.', commandes: ['telecommande', 'carton'], depart: {terrain: 'salle', x: 40, y: 50, a: 0}, palette: ['rouler', 'roulerp', 'stop', 'led', 'bip'], capteurs: ['haut', 'bas', 'gauche', 'droite', 'distance'],
       prog: {main: [toujours(si({l: [{s: 'haut'}, {s: ''}], op: 'ou', m: 1}, [rouler('avancer')], [si(C('gauche'), [rouler('gauche', 30)], [si({l: [{s: ''}], m: 1, fixe: 1}, [trou()], [stop()])])]))]},
       solution: {main: [toujours(si({l: [{s: 'haut'}, {s: 'distance', o: '>', v: 15}], op: 'et', m: 1}, [rouler('avancer')], [si(C('gauche'), [rouler('gauche', 30)], [si({l: [{s: 'droite'}], m: 1, fixe: 1}, [trou(rouler('droite', 30))], [stop()])])]))]}, parties: ['prog', 'tests'],
       essais: [
         {nom: 'Touche ↑ : le robot avance, puis s’arrête quand on lâche', duree: 8, depart: {terrain: 'salle', x: 40, y: 50, a: 0}, actions: [[1, m => m.tenir('haut', 3)]], ok: m => m.hist.some(h => h.t < .9 && h.mouvement) ? 'Le robot avance alors qu’aucune touche n’est appuyée.' : bouge(m).replace('l’appui sur le bouton', 'l’appui sur ↑') || (fin(m).mouvement ? 'Le robot continue après avoir lâché la touche.' : '')},
         {nom: 'Touche → : le robot tourne à droite, puis s’arrête', duree: 6, depart: {terrain: 'salle', x: 40, y: 50, a: 0}, actions: [[1, m => m.tenir('droite', 1.5)]], ok: m => fin(m).mouvement ? 'Le robot continue après avoir lâché la touche.' : fin(m).a > 15 ? '' : 'Le robot ne tourne pas à droite.'},
         {nom: 'Touche ↑ tenue devant un mur : pas de choc', duree: 22, depart: {terrain: 'salle', x: 40, y: 50, a: 0}, actions: [[1, m => m.tenir('haut', 20)]], ok: m => m.distance < 12 ? 'Le robot s’approche trop du mur.' : m.distance > 20 ? 'Le robot s’arrête beaucoup trop loin du mur.' : ''}],
       indice: 'Pour avancer, il faut les deux : la touche ↑ ET une distance plus grande que 15. Attention au sens du signe.',
       bravo: 'L’humain commande, mais la machine garde une sécurité : c’est une interaction entre un humain et une machine.'}
    ]},
  '3e': {verbe: 'Concevoir et programmer', texte: 'Le robot reçoit de nouvelles fonctionnalités. Tu détermines les données, tu conçois l’algorithme, puis tu écris un programme structuré.',
    reperes: ['Traduire un algorithme en un programme structuré, avec des appels de sous-programmes.', 'Modifier, tester et mettre au point le programme associé à une fonctionnalité.', 'Déterminer les données utilisées et produites par un programme associé à une fonctionnalité.', 'Concevoir un algorithme répondant au besoin visé.', 'Programmer un algorithme lié à une nouvelle fonctionnalité, avec une interaction entre un humain et une machine.', 'Faire le lien entre la programmation par blocs et la programmation textuelle.'],
    missions: [
      {nom: 'Créer des sous-programmes', repere: 0, texte: 'Un sous-programme est une suite de blocs qui porte un nom. Le robot doit parcourir un carré de 40 cm de côté, en tournant à droite. Le programme principal est déjà écrit : il appelle « Côté » et « Virage », qui sont vides.', consigne: 'Écris les deux sous-programmes. À 50 %, le robot avance de 10 cm par seconde et tourne de 90° par seconde.', commandes: ['bouton'], depart: {terrain: 'carre', x: 70, y: 28, a: 0}, palette: ['rouler', 'roulerp', 'stop', 'attendre', 'led', 'bip'], capteurs: ['distance', 'bouton'],
       prog: {main: [jus('bouton'), repeter(4, app('Côté'), app('Virage')), led('verte')], defs: {'Côté': [trou()], Virage: [trou()]}}, solution: {main: [jus('bouton'), repeter(4, app('Côté'), app('Virage')), led('verte')], defs: {'Côté': [trou(pendant('avancer', 4))], Virage: [trou(pendant('droite', 1))]}}, parties: ['prog', 'tests'],
       essais: [
         {nom: 'Le robot passe par les quatre coins', duree: 60, actions: [appui], ok: m => { const n = TERRAINS.carre.reperes.filter(([x, y]) => m.hist.some(h => Math.hypot(h.x - x, h.y - y) < 3)).length; return bouge(m) || (n < 4 ? `Le robot ne passe que par ${n} coin${n > 1 ? 's' : ''} sur 4.` : ''); }},
         {nom: 'Le robot revient à son point de départ et s’arrête', duree: 60, actions: [appui], ok: m => bouge(m) || (fin(m).mouvement ? 'Le robot ne s’arrête pas.' : parcouru(m) < 100 || Math.hypot(m.x - 70, m.y - 28) > 5 ? 'Le robot ne termine pas au point de départ.' : '')}],
       python: true, indice: 'Un seul bloc « rouler pendant » suffit dans chaque sous-programme. Calcule la durée pour 40 cm, puis pour 90°.',
       bravo: 'Pour un carré plus grand, un seul nombre serait à changer : c’est l’intérêt des sous-programmes.'},
      {nom: 'Contourner un obstacle', repere: 1, texte: 'Besoin : le robot doit rejoindre la ligne d’arrivée noire. Si un carton lui barre la route, il le contourne, puis revient sur son trajet, dans la même direction.', consigne: 'Seul le sous-programme « Contourner » est à modifier. Pour l’instant, il arrête le robot. Le carton mesure 16 cm de côté.', commandes: ['bouton'], depart: {terrain: 'arrivee', x: 15, y: 50, a: 0, cartons: [carton(75)]}, palette: ['rouler', 'roulerp', 'stop', 'attendre', 'jusqua', 'led', 'bip', 'repeter'], capteurs: ['distance', 'lg', 'ld', 'bouton'],
       prog: {main: [jus('bouton'), jusque(C('lg'), si(proche(15), [app('Contourner')], [rouler('avancer')])), stop(), led('verte')], defs: {Contourner: [trou(stop(), led('rouge'))]}},
       solution: {main: [jus('bouton'), jusque(C('lg'), si(proche(15), [app('Contourner')], [rouler('avancer')])), stop(), led('verte')], defs: {Contourner: [trou(pendant('droite', 1), pendant('avancer', 2.5), pendant('gauche', 1), pendant('avancer', 5.5), pendant('gauche', 1), pendant('avancer', 2.5), pendant('droite', 1))]}}, parties: ['prog', 'tests'],
       essais: [['Un carton au milieu du trajet', [carton(75)]], ['Un carton placé plus tôt', [carton(58)]], ['Aucun carton', []]].map(([nom, cartons]) => ({nom, duree: 60, depart: {terrain: 'arrivee', x: 15, y: 50, a: 0, cartons}, actions: [appui], ok: m => { const e = ((m.a % 360) + 540) % 360 - 180; if (!m.lg && m.hist.some(h => h.x > 142 && Math.abs(h.y - 50) > 8)) return 'Le robot passe à côté de l’arrivée : il n’est pas revenu sur son trajet.'; return bouge(m) || (fin(m).mouvement || !m.lg ? 'Le robot n’atteint pas la ligne d’arrivée.' : Math.abs(e) > 20 ? 'Le robot arrive de travers : il n’a pas repris la même direction.' : ''); }})),
       python: true, indice: 'Dessine le trajet sur une feuille : un virage à droite, un bout de ligne droite, un virage à gauche pour longer le carton, puis le retour. À 50 %, compte 10 cm et 90° par seconde.',
       bravo: 'Tu as amélioré un sous-programme sans toucher au reste du programme.'},
      {nom: 'Aspirateur : les données', repere: 2, texte: 'Nouvelle fonctionnalité. ' + ASPIRATEUR, commandes: [], depart: {terrain: 'salle', x: 40, y: 50, a: 0}, prog: null, parties: ['tri'],
       tri: {consigne: 'Avant de programmer, détermine le rôle de chaque donnée pour cette fonctionnalité.', cases: ['Reçue', 'Mémorisée', 'Envoyée', 'Inutile ici'], aide: 'Reçue : elle vient d’un capteur ou d’un bouton. Mémorisée : le programme la garde dans une variable. Envoyée : c’est un ordre donné par le programme.',
         items: [['La distance jusqu’à l’obstacle', 0], ['Le nombre d’obstacles rencontrés', 1], ['L’ordre donné aux moteurs', 2], ['La couleur du sol', 3], ['L’appui sur le bouton', 0], ['La couleur des LED', 2], ['L’heure', 3]]},
       indice: 'Aucun capteur ne compte les obstacles : c’est le programme qui doit s’en souvenir.',
       bravo: 'Le nombre d’obstacles n’est donné par aucun capteur : il faudra une variable.'},
      {nom: 'Aspirateur : l’algorithme', repere: 3, texte: ASPIRATEUR, consigne: 'Construis l’algorithme. Deux phrases sont en trop. Le décalage montre ce qui est à l’intérieur d’un « répéter » ou d’un « si ».', commandes: [], depart: {terrain: 'salle', x: 40, y: 50, a: 0}, prog: null, parties: ['ordre'],
       ordre: {lignes: ['Répéter indéfiniment :', 'Attendre l’appui sur le bouton.', 'Allumer les LED en vert.', 'Répéter jusqu’à ce que le compteur soit à 4 :', 'Avancer.', 'Si un obstacle est à moins de 15 cm :', 'Ajouter 1 au compteur.', 'Reculer et tourner.', 'S’arrêter et allumer les LED en rouge.', 'Mettre le compteur à 0.'], retraits: [0, 1, 1, 1, 2, 2, 3, 3, 1, 1], echanges: [[6, 7], [8, 9]], pieges: ['Attendre 4 secondes.', 'Si la ligne est noire :']},
       indice: 'Il y a deux boucles : la grande recommence à chaque appui, la petite fait rouler le robot jusqu’au 4e obstacle.',
       bravo: 'Ton algorithme est prêt à être traduit en programme.'},
      {nom: 'Aspirateur : le programme', repere: 4, texte: ASPIRATEUR, consigne: 'Traduis ton algorithme en blocs. Le sous-programme « Éviter » est déjà écrit.', commandes: ['bouton', 'carton', 'compteur'], depart: {terrain: 'salle', x: 40, y: 50, a: 0}, palette: ['jusqua', 'repjusqua', 'si', 'sisinon', 'rouler', 'stop', 'Éviter', 'led', 'mettre', 'changer', 'attendre', 'bip'], capteurs: ['distance', 'bouton', 'compteur', 'lg', 'ld'],
       rappel: 3, prog: {main: [toujours(trou())], defs: {'Éviter': eviter()}},
       solution: {main: [toujours(trou(jus('bouton'), led('verte'), jusque({l: [{s: 'compteur', o: '=', v: 4}]}, rouler('avancer'), si(proche(15), [{t: 'changer', v: 1}, app('Éviter')])), stop(), led('rouge'), {t: 'mettre', v: 0}))], defs: {'Éviter': eviter()}}, parties: ['prog', 'tests'],
       essais: [
         {nom: 'Le robot attend l’appui sur le bouton', duree: 5, ok: m => m.hist.some(h => h.mouvement) ? 'Le robot démarre sans qu’on appuie sur le bouton.' : ''},
         {nom: 'Après l’appui, il roule avec les LED vertes', duree: 6, actions: [appui], ok: m => bouge(m) || (fin(m).led === 'verte' ? '' : 'Les LED ne sont pas vertes pendant le trajet.')},
         {nom: 'Au 4e obstacle, il s’arrête avec les LED rouges', duree: 90, actions: [appui], ok: m => { const n = manoeuvres(m); return bouge(m) || (fin(m).mouvement ? 'Le robot ne s’arrête jamais.' : n !== 4 && n !== 3 ? `Le robot s’arrête après ${n} obstacle${n > 1 ? 's' : ''}.` : n === 3 && m.distance > 16 ? 'Le robot s’arrête après 3 obstacles.' : fin(m).led !== 'rouge' ? 'Les LED ne passent pas au rouge à l’arrêt.' : ''); }},
         {nom: 'Un nouvel appui relance le robot pour 4 obstacles', duree: 170, actions: [appui, [80, m => m.appuyer()]], ok: m => { const s = m.hist.filter(h => h.t > 80), n = s.filter((h, i) => h.mouvement === 'recule' && s[i - 1]?.mouvement !== 'recule').length; return !s.some(h => h.mouvement) ? 'Le robot ne repart pas au deuxième appui.' : n < 3 || n > 4 ? 'Au deuxième départ, le compteur n’est pas reparti de zéro.' : ''; }}],
       python: true, indice: 'Structure : attendre le bouton, LED vertes, puis « répéter jusqu’à compteur = 4 ». À l’intérieur : avancer, et un « si distance < 15 » qui compte et appelle « Éviter ».',
       bravo: 'Tu as conçu et programmé une fonctionnalité complète, avec une variable et un sous-programme.'},
      {nom: 'Des blocs au Python', repere: 5, texte: 'Le même programme peut s’écrire avec du texte, ici en Python. Le robot avance, puis donne l’alerte devant un obstacle : LED rouges et trois bips.', consigne: 'Compare les blocs et le texte, puis complète le programme en Python. C’est lui qui pilote le robot.', commandes: ['bouton'], depart: CARREFOUR, capteurs: ['distance', 'bouton', 'lg', 'ld'],
       modele: {main: [jus('bouton'), jusque(proche(20), led('verte'), rouler('avancer')), app('Alerte')], defs: {Alerte: [stop(), led('rouge'), repeter(3, bip(), att(.3))]}},
       prog: {main: [jus('bouton'), jusque({l: [{s: 'distance', o: '', v: '', m: 1}]}, led('verte'), {...rouler(''), m: 'd'}), app('Alerte')], defs: {Alerte: [stop(), {...led(''), m: 1}, {...repeter('', bip(), att(.3)), m: 1}]}},
       solution: {main: [jus('bouton'), jusque({l: [{s: 'distance', o: '<', v: 20, m: 1}]}, led('verte'), {...rouler('avancer'), m: 'd'}), app('Alerte')], defs: {Alerte: [stop(), {...led('rouge'), m: 1}, {...repeter(3, bip(), att(.3)), m: 1}]}},
       parties: ['modele', 'texte', 'tests', 'questions'],
       essais: [
         {nom: 'Le robot avance et s’arrête à 20 cm du carton', duree: 20, actions: [appui], ok: m => bouge(m) || (fin(m).mouvement ? 'Le robot ne s’arrête pas.' : Math.abs(m.distance - 20) > 1.5 ? `Le robot s’arrête à ${cm(m.distance)} du carton.` : '')},
         {nom: 'L’alerte : LED rouges et trois bips', duree: 20, actions: [appui], ok: m => { const n = fois(m, h => h.bip); return fin(m).led !== 'rouge' ? 'Les LED ne sont pas rouges.' : n !== 3 ? `Le robot joue ${n} bip${n > 1 ? 's' : ''}.` : ''; }}],
       questions: [{q: 'Comment Python sait-il quelles lignes sont à l’intérieur d’une boucle ?', choix: ['Grâce au décalage au début des lignes.', 'Grâce à la couleur des mots.', 'Grâce au nombre de lignes.'], bon: 0, dit: 'Ce décalage s’appelle l’indentation. Il joue le même rôle que la forme en « C » des blocs.'},
         {q: 'Quelle ligne Python correspond au bloc « répéter 3 fois » ?', choix: ['while True:', 'if i == 3:', 'for i in range(3):'], bon: 2, dit: '« for » répète un nombre de fois connu à l’avance, « while » répète tant qu’une condition est vraie.'}],
       indice: 'Pour chaque trou, trouve le bloc qui correspond. « Répéter jusqu’à » devient « tant que… ne pas » : while not.',
       bravo: 'Les blocs et le texte ont la même structure. Seule l’écriture change.'},
      {nom: 'Programme libre', libre: true, texte: 'Choisis un terrain et invente ta propre fonctionnalité : gardien, livreur, danseur, suiveur de ligne avec arrêt d’urgence… Tous les blocs sont disponibles.', commandes: ['terrain', 'bouton', 'carton', 'telecommande', 'compteur'], depart: PISTE, palette: ['rouler', 'roulerp', 'stop', 'led', 'bip', 'attendre', 'jusqua', 'si', 'sisinon', 'repeter', 'repjusqua', 'mettre', 'changer', 'Éviter'], capteurs: Object.keys(CAPTEURS),
       prog: {main: [toujours(trou(si(proche(15), [stop(), led('rouge')], [led('verte'), rouler('avancer')])))], defs: {'Éviter': [trou(...eviter())]}}, parties: ['prog'], python: true}
    ]}
};
