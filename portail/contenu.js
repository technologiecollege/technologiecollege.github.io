// Textes, programmes et essais des trois niveaux.
// Un programme : {main: [blocs], defs: {Ouvrir: [blocs], Fermer: [blocs]}}. Un bloc « trou » est une zone où l'élève construit ;
// ailleurs le programme est verrouillé, sauf les réglages marqués m: 1.
const mot = v => ({t: 'moteur', v}), feu = v => ({t: 'feu', v}), lampe = v => ({t: 'lampe', v}), alarme = v => ({t: 'alarme', v});
const ouvrir = () => [mot('ouvrir'), jus('ouvert'), mot('arreter')], fermer = () => [mot('fermer'), jus('ferme'), mot('arreter')];
const simple = (delai = 5) => ({main: [toujours(jus('telecommande'), feu('clignoter'), ...ouvrir(), att(delai), ...fermer(), feu('eteindre'))]});
const surveiller = (...b) => ({t: 'repjusqua', c: C('ferme'), b: [{t: 'si', c: C('occupe'), b}]});
const fermerSur = () => [mot('fermer'), surveiller(mot('ouvrir'), jus('ouvert'), mot('arreter'), att(3), mot('fermer')), mot('arreter')];
// Le feu clignote dès l'appui sur la télécommande et jusqu'à la fermeture complète : « Ouvrir » le met en marche, « Fermer » l'éteint.
const fermerFeu = () => [mot('fermer'), jus('ferme'), mot('arreter'), feu('eteindre')];
const ouvrirFeu = () => [feu('clignoter'), mot('ouvrir'), jus('ouvert'), mot('arreter')];
const fermerFeuSur = () => [mot('fermer'), surveiller(app('Ouvrir'), att(3), mot('fermer')), mot('arreter'), feu('eteindre')];

const CAPTEURS = {
  telecommande: {nom: 'télécommande appuyée', py: 'telecommande_appuyee()'},
  pieton: {nom: 'bouton piéton appuyé', py: 'bouton_pieton_appuye()'},
  ouvert: {nom: 'portail ouvert', py: 'portail_ouvert()'},
  ferme: {nom: 'portail fermé', py: 'portail_ferme()'},
  occupe: {nom: 'passage occupé', py: 'passage_occupe()'},
  code: {nom: 'code tapé', py: 'code_tape()'},
  codeval: {nom: 'valeur du code', py: 'valeur_code()', nombre: 2580},
  lumiere: {nom: 'luminosité', py: 'luminosite()', nombre: 30, signe: '<', unite: '%'},
  chrono: {nom: 'chronomètre', py: 'chronometre()', nombre: 5, signe: '>', unite: 's'},
  erreurs: {nom: 'erreurs', py: 'erreurs', nombre: 3}
};

// ---------- Vérifications : elles jugent ce que fait le portail, pas la façon d'écrire le programme ----------
const instant = (m, f, t0 = 0) => m.hist.find(h => h.t >= t0 && f(h))?.t;
const secondes = x => x.toFixed(1).replace('.', ',') + ' s';
function cycle(m, t0 = 0) {
  const debut = instant(m, h => h.moteur === 'ouvrir', t0);
  if (debut === undefined) return 'Le portail ne s’ouvre pas après l’appui.';
  const ouvert = instant(m, h => h.ouvert, debut);
  if (ouvert === undefined) return 'Le portail ne s’ouvre pas complètement.';
  const ferme = instant(m, h => h.moteur === 'fermer', ouvert);
  if (ferme === undefined) return 'Le portail reste ouvert : il ne se referme jamais.';
  const fin = instant(m, h => h.ferme && h.moteur === 'arreter', ferme);
  if (fin === undefined) return 'Le portail ne se referme pas complètement.';
  return {debut, ouvert, ferme, fin};
}
const bonCycle = m => { const c = cycle(m); return typeof c === 'string' ? c : ''; };
const appui = [1, m => m.appuyer()];
const pendantFermeture = m => m.moteur === 'fermer' && m.pos < 85;
const essaiCycle = {nom: 'Un appui : le portail s’ouvre, attend, puis se referme', duree: 45, actions: [appui], ok: bonCycle};
const essaiVelo = {nom: 'Un vélo s’arrête dans le passage pendant la fermeture', duree: 70, actions: [appui, [pendantFermeture, m => m.poser(3)]], ok: m => {
  const c = instant(m, h => h.occupe);
  if (c === undefined) return 'Le portail ne s’est pas refermé : impossible de tester la sécurité.';
  if (instant(m, h => h.ouvert, c) === undefined) return 'Le vélo est détecté, mais le portail ne se rouvre pas complètement.';
  return instant(m, h => h.ferme && h.moteur === 'arreter', c) === undefined ? 'Le vélo est parti, mais le portail ne se referme pas.' : '';
}};
const essaiVelos = {nom: 'Deux vélos coupent le faisceau, l’un après l’autre', duree: 90, actions: [appui, [pendantFermeture, m => m.poser(3)], [m => !m.occupe && pendantFermeture(m), m => m.poser(3)]], ok: m => {
  const f = m.hist.filter((h, i) => h.occupe && !m.hist[i - 1]?.occupe);
  if (f.length < 2) return 'Le portail ne s’est pas refermé après le premier vélo.';
  return instant(m, h => h.ouvert, f[1].t) === undefined ? 'Le portail ne réagit pas au deuxième vélo.' : instant(m, h => h.ferme && h.moteur === 'arreter', f[1].t) === undefined ? 'Le portail ne se referme pas à la fin.' : '';
}};
// Le feu doit clignoter sans interruption, de l'appui à la dernière fermeture.
function feuContinu(m) {
  const c = cycle(m); if (typeof c === 'string') return c;
  const appui = instant(m, h => h.telecommande), fin = m.hist.findLast(h => h.moteur === 'fermer').t;
  if (m.hist.find(h => h.t > appui + .1).feu !== 'clignoter') return 'Le feu ne clignote pas dès l’appui sur la télécommande.';
  if (m.hist.some(h => h.t > appui + .1 && h.t < fin && h.feu !== 'clignoter')) return 'Le feu s’éteint avant la fermeture complète.';
  return m.hist.at(-1).feu === 'clignoter' ? 'Le feu clignote encore après la fermeture.' : '';
}
const essaiFeu = {nom: 'Le feu clignote dès l’appui et jusqu’à la fermeture complète', duree: 45, actions: [appui], ok: feuContinu};
const eclaire = (lum, nom, veut) => ({nom, duree: 40, depart: {lum}, actions: [appui], ok: m => {
  const c = cycle(m); if (typeof c === 'string') return c;
  const l = m.hist.find(h => h.t > c.debut + 1).lampe === 'allumer';
  if (l !== veut) return l ? `Luminosité ${lum} % : la lampe s’allume alors qu’il fait assez clair.` : `Luminosité ${lum} % : la lampe reste éteinte.`;
  return m.hist.at(-1).lampe === 'allumer' ? 'La lampe reste allumée après la fermeture.' : '';
}});
const taper = (t, c) => [t, m => m.taper(c)];

const DIGICODE = 'Le visiteur tape un code à 4 chiffres. Si le code est 2580, le portail s’ouvre, attend 5 secondes et se referme. Sinon, le programme compte une erreur. À la 3e erreur, l’alarme sonne pendant 5 secondes et le compte repart à zéro. Un bon code remet aussi le compte à zéro.';
const SECURITE = [jus('telecommande'), feu('clignoter'), ...ouvrir(), att(5)];

const PARCOURS = {
  '5e': {verbe: 'Lire et régler', texte: 'Le programme est fourni. Tu l’observes, tu l’expliques avec des phrases, puis tu changes ses réglages.',
    reperes: ['Identifier les données utilisées et produites par le programme associé à une fonctionnalité.', 'Comprendre et traduire en un algorithme en langage naturel un programme existant.', 'Modifier les paramètres d’un programme et évaluer ses effets.', 'Analyser un programme simple fourni, tester s’il répond au besoin, puis le modifier.'],
    missions: [
      {nom: 'Observer', repere: 0, texte: 'Voici le programme d’un portail coulissant. Le bloc en cours d’exécution est entouré en jaune.', commandes: ['tele', 'voiture'], prog: simple(), cycle: ['Pour commencer, appuie sur « Télécommande » et observe un cycle complet, jusqu’à la fermeture.', 'Cycle complet observé.'], parties: ['cycle', 'prog', 'tri'],
       tri: {consigne: 'Pour chaque information, dis si le programme l’utilise (elle vient d’un capteur ou d’un bouton) ou s’il la produit (c’est un ordre envoyé).', cases: ['Utilisée', 'Produite'],
         items: [['L’appui sur la télécommande', 0], ['L’ordre donné au moteur : ouvrir, fermer ou arrêter', 1], ['L’ordre donné au feu : clignoter ou s’éteindre', 1], ['Le signal « portail ouvert »', 0], ['Le signal « portail fermé »', 0]]},
       indice: 'Cherche dans le programme : après « attendre jusqu’à », le programme lit une information. Dans un bloc bleu « moteur » ou « feu », il donne un ordre.',
       bravo: 'Les données utilisées sont les entrées du programme. Les données produites sont ses sorties.'},
      {nom: 'Expliquer', repere: 1, texte: 'Un algorithme décrit le programme avec des phrases, dans l’ordre. Reconstitue celui du portail.', commandes: ['tele', 'voiture'], prog: simple(), parties: ['prog', 'ordre', 'questions'],
       ordre: {lignes: ['Attendre que quelqu’un appuie sur la télécommande.', 'Faire clignoter le feu et tourner le moteur pour ouvrir.', 'Quand le portail est ouvert, arrêter le moteur.', 'Attendre 5 secondes.', 'Faire tourner le moteur pour fermer.', 'Quand le portail est fermé, arrêter le moteur et éteindre le feu.'], retraits: [0, 0, 0, 0, 0, 0], pieges: []},
       questions: [{q: 'Que fait le programme après la dernière ligne ?', choix: ['Il s’arrête pour toujours.', 'Il recommence et attend un nouvel appui.', 'Il rouvre aussitôt le portail.'], bon: 1, dit: 'Le bloc « répéter indéfiniment » fait recommencer le programme au début.'}],
       indice: 'Lance le programme, appuie sur la télécommande et suis le bloc entouré en jaune : lis les phrases dans le même ordre.',
       bravo: 'Un programme et son algorithme disent la même chose : l’un pour la machine, l’autre pour les humains.'},
      {nom: 'Régler l’attente', repere: 2, texte: 'Besoin : une personne avec une poussette doit avoir le temps de passer, mais le portail ne doit pas rester ouvert plus de 20 secondes.', consigne: 'Teste le programme avec la poussette, puis change le nombre entouré.', commandes: ['tele', 'poussette', 'voiture'],
       prog: {main: [toujours(jus('telecommande'), feu('clignoter'), ...ouvrir(), att(2, 1), ...fermer(), feu('eteindre'))]}, solution: {main: [toujours(jus('telecommande'), feu('clignoter'), ...ouvrir(), att(12, 1), ...fermer(), feu('eteindre'))]}, releve: {colonnes: ['Attente réglée', 'Temps ouvert', 'Poussette passée ?'], vide: 'Chaque cycle complet s’ajoute ici : tu pourras comparer les réglages.'}, parties: ['prog', 'tests', 'releve', 'questions'],
       essais: [
         {nom: 'La personne avec la poussette a le temps de passer', duree: 60, actions: [[0, m => m.arriver('poussette')], appui], ok: m => m.hist.some(h => h.moteur === 'fermer' && h.occupe) ? 'Le portail commence à se fermer alors que la poussette est encore dans le passage.' : !m.sortis.includes('poussette') ? 'Le portail se referme avant que la poussette ait pu passer.' : ''},
         {nom: 'Le portail ne reste pas ouvert plus de 20 secondes', duree: 100, actions: [appui], ok: m => { const c = cycle(m); if (typeof c === 'string') return 'Le portail reste ouvert beaucoup trop longtemps.'; return c.ferme - c.ouvert > 20.2 ? `Le portail reste ouvert ${secondes(c.ferme - c.ouvert)}.` : ''; }}],
       questions: [{q: 'Si on règle l’attente sur 60 secondes, que se passe-t-il ?', choix: ['Le portail s’ouvre plus lentement.', 'Le portail reste ouvert une minute : n’importe qui peut entrer.', 'Le portail ne s’ouvre plus.'], bon: 1, dit: 'Ce réglage change seulement la durée pendant laquelle le portail reste ouvert.'}],
       indice: 'Compte le temps que met la poussette pour traverser après l’ouverture, puis choisis une attente un peu plus longue.',
       bravo: 'Tu as changé un paramètre, et le comportement du portail a changé. Le reste du programme est resté le même.'},
      {nom: 'Prévenir', repere: 3, texte: 'Besoin : le feu doit clignoter dès l’appui sur la télécommande, de 2 à 5 secondes avant que le portail bouge, et jusqu’à la fermeture complète.', consigne: 'Vérifie d’abord si le programme répond au besoin. Corrige ensuite les réglages entourés.', commandes: ['tele', 'voiture'],
       prog: {main: [toujours(jus('telecommande'), {...feu('eteindre'), m: 1}, att(0, 1), ...ouvrir(), att(5), ...fermer(), feu('eteindre'))]}, solution: {main: [toujours(jus('telecommande'), {...feu('clignoter'), m: 1}, att(3, 1), ...ouvrir(), att(5), ...fermer(), feu('eteindre'))]}, parties: ['prog', 'tests'],
       essais: [
         {nom: 'Le feu clignote de 2 à 5 secondes avant l’ouverture', duree: 60, actions: [appui], ok: m => { const c = cycle(m); if (typeof c === 'string') return c; const f = instant(m, h => h.feu === 'clignoter'); if (f === undefined || f > c.debut) return 'Le portail bouge sans que le feu ait prévenu.'; const d = c.debut - f; return d < 1.9 ? `Le feu ne prévient que ${secondes(d)} avant.` : d > 5.2 ? `Le feu clignote ${secondes(d)} avant : c’est trop long.` : ''; }},
         {nom: 'Le feu clignote dès l’appui et jusqu’à la fermeture complète', duree: 60, actions: [appui], ok: feuContinu},
         {nom: 'Le feu est éteint quand le portail est refermé', duree: 60, actions: [appui], ok: m => { const c = cycle(m); return typeof c === 'string' ? c : m.hist.at(-1).feu === 'clignoter' ? 'Le feu clignote encore.' : ''; }}],
       indice: 'Il y a deux réglages à changer : l’ordre donné au feu, et la durée juste après.',
       bravo: 'Tu as testé un programme, trouvé ce qui ne répondait pas au besoin, puis corrigé.'},
      {nom: 'Éclairer la nuit', repere: 3, texte: 'Besoin : la lampe doit s’allumer la nuit et à la tombée de la nuit, mais pas sous un ciel gris ni au soleil.', consigne: 'Le capteur a mesuré la luminosité à quatre moments. Sers-toi de ces mesures pour régler le nombre entouré.', commandes: ['tele', 'lumiere'],
       mesures: {titres: ['Moment', 'Luminosité mesurée'], lignes: [['Nuit', '10 %'], ['Tombée de la nuit', '25 %'], ['Ciel gris', '50 %'], ['Plein soleil', '90 %']]},
       prog: {main: [toujours(jus('telecommande'), feu('clignoter'), {t: 'si', c: {l: [{s: 'lumiere', o: '<', v: 80, m: 1}]}, b: [lampe('allumer')]}, ...ouvrir(), att(5), ...fermer(), feu('eteindre'), lampe('eteindre'))]}, solution: {main: [toujours(jus('telecommande'), feu('clignoter'), {t: 'si', c: {l: [{s: 'lumiere', o: '<', v: 35, m: 1}]}, b: [lampe('allumer')]}, ...ouvrir(), att(5), ...fermer(), feu('eteindre'), lampe('eteindre'))]}, parties: ['mesures', 'prog', 'tests', 'questions'],
       essais: [eclaire(10, 'Nuit : la lampe s’allume', true), eclaire(25, 'Tombée de la nuit : la lampe s’allume', true), eclaire(50, 'Ciel gris : la lampe reste éteinte', false), eclaire(90, 'Plein soleil : la lampe reste éteinte', false)],
       questions: [{q: 'Si on règle le nombre sur 5, que fait la lampe la nuit ?', choix: ['Elle s’allume, car il fait nuit.', 'Elle reste éteinte, car 10 n’est pas plus petit que 5.', 'Elle clignote.'], bon: 1, dit: 'Le programme ne sait pas qu’il fait nuit : il compare seulement la mesure au nombre choisi, appelé seuil.'}],
       indice: 'Le nombre doit être plus grand que 25, pour allumer à la tombée de la nuit, sans dépasser 50.',
       bravo: 'Ce nombre s’appelle un seuil. Il se choisit à partir de mesures.'}
    ]},
  '4e': {verbe: 'Compléter et tester', texte: 'Le programme est incomplet. Tu analyses les données, tu ajoutes les blocs qui manquent, puis tu valides avec des essais.',
    reperes: ['Analyser les données et en déduire des modifications à apporter au programme.', 'Traduire un algorithme répondant à un problème simple en un programme.', 'Compléter un programme pour répondre à une fonctionnalité, puis tester et valider la modification dans un environnement simulé.', 'Mettre au point un programme incluant une interaction entre un humain et une machine.'],
    missions: [
      {nom: 'Analyser l’incident', repere: 0, texte: 'Un portail a heurté un vélo. La carte électronique a enregistré ses données : ce graphique montre ce qui s’est passé, seconde après seconde.', commandes: ['tele', 'velo'], prog: simple(), parties: ['incident', 'prog', 'questions'],
       incident: {lignes: ['telecommande', 'occupe', 'ouvert', 'ferme', 'moteur', 'feu'], fin: 20, duree: 40, actions: [appui, [pendantFermeture, m => m.poser(9)]]},
       questions: [
         {q: 'Que fait le moteur quand le vélo coupe le faisceau ?', choix: ['Il s’arrête.', 'Il ouvre le portail.', 'Il continue à fermer.'], bon: 2, dit: 'Sur le graphique, la ligne « moteur » reste sur « ferme » alors que le passage est occupé.'},
         {q: 'Quelle donnée le programme n’utilise-t-il jamais ?', choix: ['Portail ouvert', 'Passage occupé', 'Télécommande appuyée'], bon: 1, dit: 'Le capteur a bien détecté le vélo, mais aucun bloc du programme ne lit cette donnée.'},
         {q: 'Quelle modification faut-il apporter ?', choix: ['Attendre plus longtemps avant de fermer.', 'Arrêter le moteur quand le portail est fermé.', 'Pendant la fermeture, rouvrir si le passage est occupé.'], bon: 2, dit: 'Attendre plus longtemps rend l’accident moins fréquent, mais ne l’empêche pas.'}],
       indice: 'Repère sur le graphique le moment où « passage occupé » s’allume, puis regarde la ligne « moteur » au même moment.',
       bravo: 'Les données montrent que le capteur marche : c’est le programme qu’il faut modifier. Tu le feras à la mission 3.'},
      {nom: 'Traduire l’algorithme', repere: 1, texte: 'Voici l’algorithme. Complète les deux zones vides pour que le programme fasse la même chose.', commandes: ['tele', 'voiture'], palette: ['moteur', 'attendre', 'jusqua'], capteurs: ['telecommande', 'ouvert', 'ferme'],
       algo: [[0, 'Répéter indéfiniment :'], [1, 'Attendre l’appui sur la télécommande.'], [1, 'Faire clignoter le feu.'], [1, 'Ouvrir le portail, et arrêter le moteur quand il est ouvert.'], [1, 'Attendre 5 secondes.'], [1, 'Fermer le portail, et arrêter le moteur quand il est fermé.'], [1, 'Éteindre le feu.']],
       prog: {main: [toujours(jus('telecommande'), feu('clignoter'), trou(), att(5), trou(), feu('eteindre'))]}, solution: {main: [toujours(jus('telecommande'), feu('clignoter'), trou(...ouvrir()), att(5), trou(...fermer()), feu('eteindre'))]}, parties: ['algo', 'prog', 'tests'],
       essais: [essaiCycle, {nom: 'Un deuxième appui relance un cycle complet', duree: 80, actions: [appui, [35, m => m.appuyer()]], ok: m => { const c = cycle(m, 35); return typeof c === 'string' ? 'Deuxième appui. ' + c : ''; }},
         {nom: 'La voiture a le temps de sortir', duree: 45, actions: [[0, m => m.arriver('voiture')], appui], ok: m => bonCycle(m) || (m.sortis.includes('voiture') ? '' : 'La voiture n’a pas pu sortir.')}],
       indice: 'Chaque zone demande trois blocs : lancer le moteur, attendre jusqu’à ce qu’un capteur réponde, arrêter le moteur.',
       bravo: 'Une phrase de l’algorithme peut demander plusieurs blocs.'},
      {nom: 'Éviter les chocs', repere: 2, texte: 'Besoin : si quelqu’un passe pendant la fermeture, le portail doit se rouvrir complètement, puis se refermer quand la voie est libre.', consigne: 'Choisis la condition et complète la zone vide.', commandes: ['tele', 'velo', 'voiture'], palette: ['moteur', 'attendre', 'jusqua'], capteurs: ['telecommande', 'ouvert', 'ferme', 'occupe'],
       prog: {main: [toujours(...SECURITE, mot('fermer'), {t: 'repjusqua', c: C('ferme'), b: [{t: 'si', c: {l: [{s: ''}], m: 1, fixe: 1}, b: [trou()]}]}, mot('arreter'), feu('eteindre'))]},
       solution: {main: [toujours(...SECURITE, mot('fermer'), {t: 'repjusqua', c: C('ferme'), b: [{t: 'si', c: {l: [{s: 'occupe'}], m: 1, fixe: 1}, b: [trou(mot('ouvrir'), jus('ouvert'), mot('arreter'), att(3), mot('fermer'))]}]}, mot('arreter'), feu('eteindre'))]}, parties: ['prog', 'tests'],
       essais: [essaiCycle, essaiVelo, essaiVelos],
       indice: 'Dans la zone vide : rouvrir complètement, attendre un peu, puis redonner l’ordre de fermer. Sans ce dernier bloc, le portail reste ouvert.',
       bravo: 'La boucle « répéter jusqu’à » lit le capteur sans arrêt pendant la fermeture. C’est ce qui rend le portail sûr.'},
      {nom: 'Attendre le bon moment', repere: 2, texte: 'Besoin : le portail reste ouvert au moins 5 secondes, et il ne commence pas à se fermer tant que le passage est occupé.', consigne: 'Complète la condition du bloc entouré. « NON » inverse une information.', commandes: ['tele', 'velo', 'voiture'], capteurs: ['telecommande', 'ouvert', 'ferme', 'occupe', 'chrono'],
       prog: {main: [toujours(jus('telecommande'), feu('clignoter'), ...ouvrir(), {t: 'chrono0'}, jus({l: [{s: ''}, {s: ''}], op: 'ou', m: 1}), ...fermerSur(), feu('eteindre'))]},
       solution: {main: [toujours(jus('telecommande'), feu('clignoter'), ...ouvrir(), {t: 'chrono0'}, jus({l: [{s: 'occupe', n: true}, {s: 'chrono', o: '>', v: 5}], op: 'et', m: 1}), ...fermerSur(), feu('eteindre'))]}, parties: ['prog', 'tests', 'questions'],
       essais: [
         {nom: 'Sans passage : ouvert au moins 5 secondes, puis fermeture', duree: 60, actions: [appui], ok: m => { const c = cycle(m); if (typeof c === 'string') return c; const d = c.ferme - c.ouvert; return d < 4.8 ? `Le portail ne reste ouvert que ${secondes(d)}.` : d > 20 ? `Le portail reste ouvert ${secondes(d)} : c’est trop long.` : ''; }},
         {nom: 'Un vélo reste 12 secondes dans le passage : le portail attend', duree: 70, actions: [appui, [m => m.pos >= 100, m => m.poser(12)]], ok: m => { const x = m.hist.find(h => h.moteur === 'fermer' && h.occupe); if (x) return 'Le portail commence à se fermer alors que le vélo est encore là.'; return bonCycle(m); }}],
       questions: [{q: 'Pourquoi « ou » ne convient-il pas ici ?', choix: ['Une seule des deux conditions suffirait pour lancer la fermeture.', 'Il faudrait trois conditions.', '« ou » ne marche qu’avec des nombres.'], bon: 0, dit: 'Avec « et », les deux conditions doivent être vraies en même temps.'}],
       indice: 'Écris les deux conditions du besoin : le passage n’est PAS occupé, le chronomètre dépasse 5. Faut-il les deux, ou une seule ?',
       bravo: 'Tu as combiné un capteur et un chronomètre avec les opérateurs « et » et « non ».'},
      {nom: 'Ajouter le mode piéton', repere: 3, texte: 'Besoin : la télécommande a maintenant deux boutons. « Voiture » ouvre tout le portail. « Piéton » l’ouvre seulement d’un tiers à la moitié. L’ouverture complète dure 6 secondes.', consigne: 'Complète les conditions et la zone vide.', commandes: ['tele', 'bpieton', 'pieton', 'voiture', 'velo'], palette: ['moteur', 'attendre', 'jusqua'], capteurs: ['telecommande', 'pieton', 'ouvert', 'ferme', 'occupe'],
       prog: {main: [toujours(jus({l: [{s: 'telecommande'}, {s: ''}], op: 'et', m: 1, fixe: 1}), feu('clignoter'), {t: 'si', c: {l: [{s: ''}], m: 1, fixe: 1}, b: [trou()], e: ouvrir()}, att(8), mot('fermer'), surveiller(mot('ouvrir'), jus({l: [{s: 'occupe', n: true}]}), mot('fermer')), mot('arreter'), feu('eteindre'))]},
       solution: {main: [toujours(jus({l: [{s: 'telecommande'}, {s: 'pieton'}], op: 'ou', m: 1, fixe: 1}), feu('clignoter'), {t: 'si', c: {l: [{s: 'pieton'}], m: 1, fixe: 1}, b: [trou(mot('ouvrir'), att(2.5), mot('arreter'))], e: ouvrir()}, att(8), mot('fermer'), surveiller(mot('ouvrir'), jus({l: [{s: 'occupe', n: true}]}), mot('fermer')), mot('arreter'), feu('eteindre'))]}, parties: ['prog', 'tests'],
       essais: [
         {nom: 'Bouton « Voiture » : ouverture complète, puis fermeture', duree: 50, actions: [[0, m => m.arriver('voiture')], appui], ok: m => bonCycle(m) || (m.sortis.includes('voiture') ? '' : 'La voiture n’a pas pu sortir.')},
         {nom: 'Bouton « Piéton » : ouverture d’un tiers à la moitié', duree: 50, actions: [[1, m => m.appuyerPieton()]], ok: m => { const max = Math.max(...m.hist.map(h => h.pos)); if (!max) return 'Le portail ne s’ouvre pas avec le bouton « Piéton ».'; if (max < 30) return `Le portail ne s’ouvre qu’à ${Math.round(max)} %.`; if (max > 55) return `Le portail s’ouvre à ${Math.round(max)} % : c’est trop pour un piéton.`; return m.hist.at(-1).ferme ? '' : 'Le portail ne se referme pas après le passage.'; }},
         {nom: 'Un piéton a le temps de passer', duree: 50, actions: [[0, m => m.arriver('pieton')], [1, m => m.appuyerPieton()]], ok: m => m.sortis.includes('pieton') ? m.hist.at(-1).ferme ? '' : 'Le portail ne se referme pas après le passage.' : 'Le piéton n’a pas pu passer.'}],
       indice: 'Pour une ouverture partielle, aucun capteur ne répond : c’est la durée qui compte. En 6 secondes le portail s’ouvre à 100 %, donc en combien de temps à 40 % ?',
       bravo: 'L’utilisateur choisit avec deux boutons, et la machine s’adapte : c’est une interaction entre un humain et une machine.'}
    ]},
  '3e': {verbe: 'Concevoir et programmer', texte: 'Le portail reçoit de nouvelles fonctionnalités. Tu détermines les données, tu conçois l’algorithme, puis tu écris un programme structuré.',
    reperes: ['Traduire un algorithme en un programme structuré, avec des appels de sous-programmes.', 'Modifier, tester et mettre au point le programme associé à une fonctionnalité.', 'Déterminer les données utilisées et produites par un programme associé à une fonctionnalité.', 'Concevoir un algorithme répondant au besoin visé.', 'Programmer un algorithme lié à une nouvelle fonctionnalité, avec une interaction entre un humain et une machine.', 'Faire le lien entre la programmation par blocs et la programmation textuelle.'],
    missions: [
      {nom: 'Créer des sous-programmes', repere: 0, texte: 'Un sous-programme est une suite de blocs qui porte un nom. Le programme principal est déjà écrit : il appelle « Ouvrir » et « Fermer », qui sont vides.', consigne: 'Écris les deux sous-programmes. Le feu doit clignoter dès l’appui sur la télécommande et s’éteindre quand le portail est refermé.', commandes: ['tele', 'voiture'], palette: ['moteur', 'feu', 'attendre', 'jusqua', 'si', 'repjusqua'], capteurs: ['telecommande', 'ouvert', 'ferme', 'occupe'],
       prog: {main: [toujours(jus('telecommande'), app('Ouvrir'), att(5), app('Fermer'))], defs: {Ouvrir: [trou()], Fermer: [trou()]}}, solution: {main: [toujours(jus('telecommande'), app('Ouvrir'), att(5), app('Fermer'))], defs: {Ouvrir: [trou(...ouvrirFeu())], Fermer: [trou(...fermerFeu())]}}, parties: ['prog', 'tests'],
       essais: [essaiCycle, essaiFeu], python: true,
       indice: '« Ouvrir » : faire clignoter le feu, lancer le moteur, attendre le bon capteur, arrêter le moteur. « Fermer » : lancer le moteur, attendre l’autre capteur, arrêter le moteur, éteindre le feu.',
       bravo: 'Le programme principal tient en quatre lignes et se lit comme une phrase : c’est l’intérêt des sous-programmes.'},
      {nom: 'Sécuriser « Fermer »', repere: 1, texte: 'Besoin : si quelqu’un passe pendant la fermeture, le portail se rouvre complètement, puis se referme. Le feu clignote jusqu’à la fermeture complète.', consigne: 'Seul le sous-programme « Fermer » est à modifier. Tu peux y appeler « Ouvrir ».', commandes: ['tele', 'velo', 'voiture'], palette: ['moteur', 'feu', 'attendre', 'jusqua', 'si', 'repjusqua', 'Ouvrir', 'Fermer'], capteurs: ['telecommande', 'ouvert', 'ferme', 'occupe'],
       prog: {main: [toujours(jus('telecommande'), app('Ouvrir'), att(5), app('Fermer'))], defs: {Fermer: [trou(...fermerFeu())], Ouvrir: ouvrirFeu()}}, solution: {main: [toujours(jus('telecommande'), app('Ouvrir'), att(5), app('Fermer'))], defs: {Fermer: [trou(...fermerFeuSur())], Ouvrir: ouvrirFeu()}}, parties: ['prog', 'tests'],
       essais: [essaiCycle, essaiVelo, essaiVelos, {...essaiVelo, nom: 'Avec un vélo, le feu clignote dès l’appui et jusqu’à la fermeture complète', ok: m => essaiVelo.ok(m) || feuContinu(m)}], python: true,
       indice: 'Le bloc « attendre jusqu’à portail fermé » ne surveille rien d’autre. Remplace-le par « répéter jusqu’à portail fermé », avec un « si passage occupé » à l’intérieur.',
       bravo: 'Tu as amélioré un sous-programme sans toucher au reste du programme.'},
      {nom: 'Digicode : les données', repere: 2, texte: 'Nouvelle fonctionnalité. ' + DIGICODE, commandes: ['digicode'], prog: null, parties: ['tri'],
       tri: {consigne: 'Avant de programmer, détermine le rôle de chaque donnée pour cette fonctionnalité.', cases: ['Utilisée', 'Mémorisée', 'Produite', 'Inutile ici'], aide: 'Utilisée : elle vient d’un capteur ou d’un clavier. Mémorisée : le programme la garde dans une variable. Produite : c’est un ordre envoyé.',
         items: [['Le code tapé sur le clavier', 0], ['Le nombre d’erreurs', 1], ['L’ordre donné au moteur', 2], ['La luminosité', 3], ['L’ordre donné à l’alarme', 2], ['Le signal « portail fermé »', 0], ['La couleur de la voiture', 3]]},
       indice: 'Le clavier ne compte pas les erreurs : c’est le programme qui doit s’en souvenir. Et pour arrêter le moteur, il lui faut un signal.',
       bravo: 'Le nombre d’erreurs n’est donné par aucun capteur : il faudra une variable.'},
      {nom: 'Digicode : l’algorithme', repere: 3, texte: DIGICODE, consigne: 'Construis l’algorithme. Deux phrases sont en trop. Le décalage montre ce qui est à l’intérieur d’un « si » ou d’un « répéter ».', commandes: ['digicode'], prog: null, parties: ['ordre'],
       ordre: {lignes: ['Répéter indéfiniment :', 'Attendre qu’un code soit tapé.', 'Si le code tapé est 2580 :', 'Mettre le nombre d’erreurs à 0.', 'Ouvrir, attendre 5 secondes, fermer.', 'Sinon :', 'Ajouter 1 au nombre d’erreurs.', 'Si le nombre d’erreurs est 3 :', 'Faire sonner l’alarme pendant 5 secondes.', 'Mettre le nombre d’erreurs à 0.'], retraits: [0, 1, 1, 2, 2, 1, 2, 2, 3, 3], echanges: [[3, 4], [8, 9]], pieges: ['Attendre l’appui sur la télécommande.', 'Si le portail est ouvert :']},
       indice: 'Commence par la boucle et l’attente du code. Ensuite, deux cas : le code est juste, ou il est faux.',
       bravo: 'Ton algorithme est prêt à être traduit en programme.'},
      {nom: 'Digicode : le programme', repere: 4, texte: DIGICODE, consigne: 'Traduis ton algorithme en blocs. « Ouvrir » et « Fermer » sont déjà écrits.', commandes: ['digicode', 'velo'], palette: ['si', 'sisinon', 'jusqua', 'attendre', 'mettre', 'changer', 'alarme', 'Ouvrir', 'Fermer', 'repeter'], capteurs: ['code', 'codeval', 'erreurs', 'ouvert', 'ferme', 'occupe'],
       rappel: 3, prog: {main: [toujours(trou())], defs: {Ouvrir: ouvrirFeu(), Fermer: fermerFeuSur()}},
       solution: {main: [toujours(trou(jus('code'), {t: 'si', c: {l: [{s: 'codeval', o: '=', v: 2580}]}, b: [{t: 'mettre', v: 0}, app('Ouvrir'), att(5), app('Fermer')], e: [{t: 'changer', v: 1}, {t: 'si', c: {l: [{s: 'erreurs', o: '=', v: 3}]}, b: [alarme('allumer'), att(5), alarme('eteindre'), {t: 'mettre', v: 0}]}]}))], defs: {Ouvrir: ouvrirFeu(), Fermer: fermerFeuSur()}}, parties: ['prog', 'tests'],
       essais: [
         {nom: 'Bon code : le portail s’ouvre puis se referme', duree: 50, actions: [taper(1, 2580)], ok: m => bonCycle(m) || (m.hist.some(h => h.alarme === 'allumer') ? 'L’alarme sonne alors que le code est bon.' : '')},
         {nom: 'Mauvais code : le portail reste fermé et l’alarme se tait', duree: 25, actions: [taper(1, 1234)], ok: m => m.hist.some(h => h.pos > 0) ? 'Le portail s’ouvre avec un mauvais code.' : m.hist.some(h => h.alarme === 'allumer') ? 'L’alarme sonne dès la première erreur.' : ''},
         {nom: 'Trois erreurs : l’alarme sonne 5 secondes', duree: 45, actions: [taper(1, 1111), taper(5, 2222), taper(9, 3333)], ok: m => { const a = instant(m, h => h.alarme === 'allumer'); if (a === undefined) return 'L’alarme ne sonne pas à la 3e erreur.'; if (a < 8.9) return 'L’alarme sonne avant la 3e erreur.'; const b = instant(m, h => h.alarme !== 'allumer', a); return b === undefined ? 'L’alarme ne s’arrête plus.' : Math.abs(b - a - 5) > .6 ? `L’alarme sonne ${secondes(b - a)}.` : ''; }},
         {nom: 'Deux erreurs, un bon code, puis une erreur : pas d’alarme', duree: 60, actions: [taper(1, 1111), taper(5, 2222), taper(9, 2580), taper(45, 3333)], ok: m => m.hist.some(h => h.alarme === 'allumer') ? 'Le bon code n’a pas remis le compte à zéro.' : m.hist.some(h => h.ouvert) ? '' : 'Le bon code n’ouvre pas le portail.'},
         {nom: 'Après l’alarme, le compte repart à zéro', duree: 65, actions: [taper(1, 1111), taper(5, 2222), taper(9, 3333), taper(30, 1111), taper(35, 2222), taper(40, 3333)], ok: m => { const n = m.hist.filter((h, i) => h.alarme === 'allumer' && m.hist[i - 1]?.alarme !== 'allumer'); return n.length === 2 && n[1].t > 39 ? '' : 'Après l’alarme, il faut de nouveau trois erreurs pour la faire sonner.'; }}],
       python: true, indice: 'Structure : attendre le code, puis un « si… sinon ». Dans « sinon », ajoute 1 à erreurs, puis un deuxième « si ». Le bloc « + » ajoute une condition si tu en as besoin.',
       bravo: 'Tu as conçu et programmé une fonctionnalité complète, avec une variable et des sous-programmes.'},
      {nom: 'Des blocs au Python', repere: 5, texte: 'Le même programme peut s’écrire avec du texte, ici en Python. Il ajoute l’éclairage : la lampe s’allume si la luminosité est inférieure à 30 %.', consigne: 'Compare les blocs et le texte, puis complète le programme en Python. C’est lui qui pilote le portail.', commandes: ['tele', 'lumiere'], capteurs: ['telecommande', 'ouvert', 'ferme', 'occupe', 'lumiere'],
       modele: {main: [toujours(jus('telecommande'), {t: 'si', c: {l: [{s: 'lumiere', o: '<', v: 30}]}, b: [lampe('allumer')]}, app('Ouvrir'), att(5), app('Fermer'), lampe('eteindre'))], defs: {Ouvrir: ouvrirFeu(), Fermer: fermerFeu()}},
       prog: {main: [toujours(jus('telecommande'), {t: 'si', c: {l: [{s: 'lumiere', o: '', v: '', m: 1}]}, b: [{...lampe(''), m: 1}]}, app('Ouvrir'), att(5), app('Fermer'), lampe('eteindre'))], defs: {Ouvrir: ouvrirFeu(), Fermer: [{...mot(''), m: 1}, jus({l: [{s: ''}], m: 1, fixe: 1}), mot('arreter'), feu('eteindre')]}},
       solution: {main: [toujours(jus('telecommande'), {t: 'si', c: {l: [{s: 'lumiere', o: '<', v: 30, m: 1}]}, b: [{...lampe('allumer'), m: 1}]}, app('Ouvrir'), att(5), app('Fermer'), lampe('eteindre'))], defs: {Ouvrir: ouvrirFeu(), Fermer: [{...mot('fermer'), m: 1}, jus({l: [{s: 'ferme'}], m: 1, fixe: 1}), mot('arreter'), feu('eteindre')]}},
       parties: ['modele', 'texte', 'tests', 'questions'],
       essais: [essaiCycle, eclaire(10, 'La nuit, la lampe s’allume', true), eclaire(29, 'À 29 %, la lampe s’allume', true), eclaire(60, 'En journée, la lampe reste éteinte', false)],
       questions: [{q: 'Comment Python sait-il quelles lignes sont à l’intérieur d’une boucle ?', choix: ['Grâce au décalage au début des lignes.', 'Grâce à la couleur des mots.', 'Grâce au nombre de lignes.'], bon: 0, dit: 'Ce décalage s’appelle l’indentation. Il joue le même rôle que la forme en « C » des blocs.'},
         {q: 'Quelle ligne Python correspond au bloc « répéter indéfiniment » ?', choix: ['if True:', 'while True:', 'def repeter():'], bon: 1, dit: '« while » veut dire « tant que ». « True », vrai, l’est toujours : la boucle ne s’arrête jamais.'}],
       indice: 'Pour chaque trou, trouve le bloc qui correspond. Attention : « attendre jusqu’à portail fermé » devient « tant que le portail n’est pas fermé, ne rien faire ».',
       bravo: 'Les blocs et le texte ont la même structure. Seule l’écriture change.'},
      {nom: 'Programme libre', libre: true, texte: 'Invente ta propre fonctionnalité : sonnette, arrêt d’urgence, éclairage, compteur… Tous les blocs sont disponibles.', commandes: ['tele', 'bpieton', 'digicode', 'voiture', 'pieton', 'velo', 'lumiere'], palette: ['moteur', 'feu', 'lampe', 'alarme', 'attendre', 'jusqua', 'si', 'sisinon', 'repeter', 'repjusqua', 'chrono0', 'mettre', 'changer', 'Ouvrir', 'Fermer'], capteurs: Object.keys(CAPTEURS),
       prog: {main: [toujours(trou(jus('telecommande'), app('Ouvrir'), att(5), app('Fermer')))], defs: {Ouvrir: [trou(...ouvrirFeu())], Fermer: [trou(...fermerFeuSur())]}}, parties: ['prog'], python: true}
    ]}
};
