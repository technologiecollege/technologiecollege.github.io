// Textes, programmes et essais des trois niveaux du feu tricolore. Même format que ../portail/contenu.js et ../mbot/contenu.js.
// depart : état de la rue (voir Monde dans monde.js). m: 1 rend un bloc réglable, m: 'coul' seulement sa couleur.
const allume = (c, m) => ({t: 'led', v: 'allumer', coul: c, ...(m && {m})}), eteint = (c, m) => ({t: 'led', v: 'eteindre', coul: c, ...(m && {m})});
const temoin = v => ({t: 'temoin', v}), repeter = (n, ...b) => ({t: 'repeter', n, b});
const si = (c, b, e) => ({t: 'si', c, b, ...(e && {e})}), compare = (s, o, v) => ({l: [{s, o, v}]});
// Une phase complète : allumer, attendre, éteindre.
const phase = (c, s) => [allume(c), att(s), eteint(c)];

const CAPTEURS = {
  bouton: {nom: 'bouton piéton appuyé', py: 'bouton_appuye()'},
  voiture: {nom: 'voiture détectée', py: 'voiture_detectee()'},
  passage: {nom: 'piéton sur le passage', py: 'pieton_sur_le_passage()'},
  lumiere: {nom: 'luminosité', py: 'luminosite()', nombre: 20, signe: '<', unite: '%'},
  radar: {nom: 'voiture au radar', py: 'voiture_au_radar()'},
  vitesse: {nom: 'vitesse mesurée', py: 'vitesse()', nombre: 30, signe: '>', unite: 'km/h'},
  compteur: {nom: 'compteur', py: 'compteur', nombre: 3}
};

// ---------- Vérifications : elles jugent ce que fait le feu, pas la façon d'écrire le programme ----------
const secondes = x => String(Math.round(x * 10) / 10).replace('.', ',') + ' s';
const demande = t => [t, m => { m.arriver(); m.appuyer(); }];
const LEDS = ['rouge', 'orange', 'vert'];
// Les états successifs du feu : e = LED allumées, d = durée, t = début.
const phases = m => { const l = []; for (const h of m.hist) { const e = LEDS.filter(k => h[k]).join(' + '); if (l.at(-1)?.e === e) l.at(-1).d += PAS; else l.push({e, t: h.t, d: PAS}); } return l.filter(p => p.e || p.d > .3); };
const SUITE = {vert: 'orange', orange: 'rouge', rouge: 'vert'}, LE = {vert: 'le vert', orange: 'l’orange', rouge: 'le rouge'};
// L'ordre vert, orange, rouge est-il respecté ? Une seule LED à la fois, sans trou.
function ordreDuFeu(m) {
  const l = phases(m); if (!l.some(p => p.e)) return 'Aucune LED ne s’allume.';
  for (let i = 0; i < l.length; i++) {
    if (l[i].e.includes('+')) return `Deux LED sont allumées en même temps : ${l[i].e}.`;
    if (!l[i].e) return `Le feu reste éteint pendant ${secondes(l[i].d)}.`;
    if (i && SUITE[l[i - 1].e] !== l[i].e) return `Après ${LE[l[i - 1].e]}, c’est ${LE[l[i].e]} qui s’allume. Il faudrait ${LE[SUITE[l[i - 1].e]]}.`;
  }
  return '';
}
// Les phases terminées durent-elles le temps prévu ? durees : {vert: 6, …}
function durees(m, d) {
  for (const p of phases(m).slice(0, -1)) if (d[p.e] && Math.abs(p.d - d[p.e]) > .35) return `${{rouge: 'Le rouge', orange: 'L’orange', vert: 'Le vert'}[p.e]} dure ${secondes(p.d)} au lieu de ${secondes(d[p.e])}.`;
  return '';
}
const tours = m => phases(m).filter(p => p.e === 'rouge').length;
const cycle = d => m => ordreDuFeu(m) || (tours(m) < 2 ? 'Le feu ne recommence pas.' : durees(m, d));
const coupe = m => m.hist.some(h => h.pieton && h.vert) ? 'Le feu passe au vert alors que le piéton est encore au milieu.' : '';

const TRAFIC = {trafic: {p: 4, d: 0}};
const aLaDemande = (rouge = 8) => ({main: [allume('verte'), toujours(jus('bouton'), eteint('verte'), ...phase('orange', 3), allume('rouge'), att(rouge, typeof rouge === 'number' && rouge < 8 ? 1 : 0), eteint('rouge'), allume('verte'))]});
const RECOMPENSE = 'À l’entrée d’un village, une rue est limitée à 30 km/h. Le feu est rouge quand il n’y a personne. Un radar mesure la vitesse de chaque voiture. Si elle dépasse 30 km/h, le programme ajoute 1 au compteur et attend 6 secondes de plus. Ensuite, le feu passe au vert pendant 7 secondes, à l’orange pendant 3 secondes, puis revient au rouge.';
const laisserPasser = () => [eteint('rouge'), ...phase('verte', 7), ...phase('orange', 3), allume('rouge')];
const jour = () => [...phase('verte', 6), ...phase('orange', 3), ...phase('rouge', 8)];

const PARCOURS = {
  '5e': {verbe: 'Lire et régler', texte: 'Le programme est fourni. Tu l’observes, tu l’expliques avec des phrases, puis tu changes ses réglages.',
    reperes: ['Identifier les données utilisées et produites par le programme associé à une fonctionnalité.', 'Comprendre et traduire en un algorithme en langage naturel un programme existant.', 'Modifier les paramètres d’un programme et évaluer ses effets.', 'Analyser un programme simple fourni, tester s’il répond au besoin, puis le modifier.'],
    missions: [
      {nom: 'Observer', repere: 0, texte: 'Devant le collège, ce feu reste vert tant que personne ne veut traverser. Une carte Arduino commande ses trois LED. Le bloc en cours d’exécution est entouré en jaune.', commandes: ['bouton'], depart: TRAFIC, prog: aLaDemande(), capteurs: ['bouton'],
       cycle: ['Pour commencer, fais venir un piéton : il appuie sur le bouton. Regarde le feu et les voitures jusqu’à ce qu’il ait traversé.', 'Tu as vu le piéton traverser pendant le feu rouge.'], parties: ['schema', 'cycle', 'prog', 'tri'],
       tri: {consigne: 'Pour chaque information, dis si le programme la reçoit (elle vient d’un capteur ou d’un bouton) ou s’il l’envoie (c’est un ordre).', cases: ['Reçue', 'Envoyée'],
         items: [['L’appui sur le bouton du piéton', 0], ['L’ordre d’allumer la LED rouge', 1], ['L’ordre d’éteindre la LED verte', 1]]},
       indice: 'Le bloc « attendre jusqu’à » lit une information. Les blocs « allumer » et « éteindre » donnent un ordre.',
       bravo: 'Les données reçues sont les entrées du programme. Les données envoyées sont ses sorties.'},
      {nom: 'Expliquer', repere: 1, texte: 'Un algorithme décrit le programme avec des phrases, dans l’ordre. Reconstitue celui du feu.', consigne: 'Le décalage montre ce qui est à l’intérieur du « répéter ».', commandes: ['bouton'], depart: TRAFIC, prog: aLaDemande(), capteurs: ['bouton'], parties: ['prog', 'ordre', 'questions'],
       ordre: {lignes: ['Allumer le vert.', 'Répéter indéfiniment :', 'Attendre qu’un piéton appuie sur le bouton.', 'Éteindre le vert et passer à l’orange pendant 3 secondes.', 'Passer au rouge pendant 8 secondes.', 'Éteindre le rouge et rallumer le vert.'], retraits: [0, 0, 1, 1, 1, 1], pieges: []},
       questions: [{q: 'Que fait le feu si aucun piéton n’appuie sur le bouton ?', choix: ['Il reste vert.', 'Il passe au rouge après 8 secondes.', 'Il s’éteint.'], bon: 0, dit: 'Le programme est bloqué sur « attendre jusqu’à ». La LED verte reste allumée, car aucun bloc ne l’éteint.'}],
       indice: 'Lis le programme de haut en bas. Un premier bloc est placé avant la boucle « répéter indéfiniment ».',
       bravo: 'Un programme et son algorithme disent la même chose : l’un pour la machine, l’autre pour les humains.'},
      {nom: 'Régler le rouge', repere: 2, texte: 'Besoin : le piéton met 5 secondes pour traverser. Il doit avoir fini avant le retour du vert, sans faire attendre les voitures plus de 12 secondes.', consigne: 'Fais des essais en changeant la durée entourée, et compare tes mesures.', commandes: ['bouton'], depart: TRAFIC, capteurs: ['bouton'],
       prog: aLaDemande(3), solution: aLaDemande(7),
       releve: {colonnes: ['Durée du rouge', 'Résultat'], vide: 'Fais venir un piéton : chaque traversée s’ajoute ici.'}, parties: ['prog', 'tests', 'releve', 'questions'],
       essais: [{nom: 'Le piéton traverse en sécurité', duree: 40, actions: [demande(5)], ok: m => coupe(m) || (m.traversees ? '' : 'Le piéton n’a pas pu traverser.')},
         {nom: 'Les voitures attendent 12 secondes au plus', duree: 60, actions: [demande(5)], ok: m => { const r = phases(m).find(p => p.e === 'rouge'); return !r ? 'Le feu ne passe pas au rouge.' : r.d > 12.2 ? `Le rouge dure ${secondes(r.d)}.` : ''; }}],
       questions: [{q: 'Une personne âgée marche deux fois moins vite. Quelle durée de rouge lui faut-il ?', choix: ['La même durée', 'Environ 3 secondes', 'Au moins 11 secondes'], bon: 2, dit: 'Il lui faut 10 secondes pour traverser, et un petit temps pour démarrer. Un bon réglage pense à tous les usagers.'}],
       indice: 'Le piéton attend un court instant avant de partir. Avec 5 secondes tout juste, a-t-il fini ?',
       bravo: 'Tu as changé un paramètre et mesuré son effet : ici, il protège le piéton.'},
      {nom: 'Corriger l’ordre', repere: 3, texte: 'Besoin : le feu passe du vert à l’orange, puis au rouge, et recommence. L’installateur s’est trompé de couleurs.', consigne: 'Vérifie d’abord le programme, puis corrige les couleurs.', commandes: [], depart: TRAFIC,
       prog: {main: [toujours(...phase('verte', 6), allume('rouge', 'coul'), att(3), eteint('rouge', 'coul'), allume('orange', 'coul'), att(8), eteint('orange', 'coul'))]}, solution: {main: [toujours(...phase('verte', 6), allume('orange', 'coul'), att(3), eteint('orange', 'coul'), allume('rouge', 'coul'), att(8), eteint('rouge', 'coul'))]}, parties: ['prog', 'tests'],
       essais: [{nom: 'Vert, orange, rouge, puis le feu recommence', duree: 45, ok: cycle({vert: 6, orange: 3, rouge: 8})}],
       indice: 'L’orange annonce le rouge : il vient avant lui et dure moins longtemps. Pour chaque couleur, il faut allumer puis éteindre la même LED.',
       bravo: 'Tu as testé un programme, trouvé ce qui ne répondait pas au besoin, puis corrigé.'},
      {nom: 'Régler l’orange', repere: 3, texte: 'Besoin : aucune voiture ne doit passer au rouge. Un orange trop long ferait perdre du temps : il ne doit pas dépasser 5 secondes.', consigne: 'Sers-toi du tableau pour régler la durée entourée.', commandes: [], depart: {trafic: {p: 4.3, d: 0}},
       mesures: {titres: ['Voiture à 30 km/h', 'Valeur'], lignes: [['Distance pour s’arrêter', '17 m'], ['Temps pour parcourir 17 m', '2,2 s']]},
       prog: {main: [toujours(...phase('verte', 6), allume('orange'), att(1, 1), eteint('orange'), ...phase('rouge', 8))]}, solution: {main: [toujours(...phase('verte', 6), allume('orange'), att(3, 1), eteint('orange'), ...phase('rouge', 8))]}, parties: ['mesures', 'prog', 'tests', 'questions'],
       essais: [{nom: 'Pendant 3 minutes, aucune voiture ne passe au rouge', duree: 180, ok: m => m.grilles ? `${m.grilles} voiture${m.grilles > 1 ? 's sont passées' : ' est passée'} au rouge.` : ''}, {nom: 'L’orange dure 5 secondes au plus', duree: 40, ok: m => { const o = phases(m).find(p => p.e === 'orange'); return !o ? 'Le feu ne passe pas à l’orange.' : o.d > 5.2 ? `L’orange dure ${secondes(o.d)}.` : ''; }}],
       questions: [{q: 'Pourquoi ne pas passer directement du vert au rouge ?', choix: ['Pour économiser les LED.', 'Parce qu’une voiture trop proche ne peut pas s’arrêter à temps.', 'Parce que la carte Arduino a besoin de temps.'], bon: 1, dit: 'Le conducteur doit réagir, puis freiner. En ville, l’orange dure généralement 3 secondes.'}],
       indice: 'Une voiture à moins de 17 m du feu ne peut plus s’arrêter. L’orange doit durer assez longtemps pour qu’elle passe.',
       bravo: 'Tu as choisi un réglage à partir de mesures : la sécurité dépend de ce nombre.'}
    ]},
  '4e': {verbe: 'Compléter et tester', texte: 'Le programme est incomplet. Tu analyses les données, tu ajoutes les blocs qui manquent, puis tu valides avec des essais.',
    reperes: ['Analyser les données et en déduire des modifications à apporter au programme.', 'Traduire un algorithme répondant à un problème simple en un programme.', 'Compléter un programme pour répondre à une fonctionnalité, puis tester et valider la modification dans un environnement simulé.', 'Mettre au point un programme incluant une interaction entre un humain et une machine.'],
    missions: [
      {nom: 'Analyser l’incident', repere: 0, texte: 'Un piéton a appuyé sur le bouton. Quand il a commencé à traverser, une voiture est passée. Le graphique montre les données enregistrées.', commandes: [], depart: TRAFIC, prog: {main: [allume('verte'), toujours(jus('bouton'), eteint('verte'), ...phase('rouge', 8), allume('verte'))]}, parties: ['incident', 'prog', 'questions'],
       incident: {duree: 20, lignes: ['bouton', 'vert', 'orange', 'rouge', 'pieton', 'passe'], fin: 9, depart: {trafic: {p: 9, d: 0}}, actions: [demande(5)]},
       questions: [
         {q: 'Que se passe-t-il juste après l’appui sur le bouton ?', choix: ['Le feu reste vert.', 'Le feu passe du vert au rouge.', 'Le feu passe à l’orange.'], bon: 1, dit: 'La barre verte s’arrête et la barre rouge commence au même moment. La ligne « LED orange » reste vide.'},
         {q: 'Pourquoi la voiture ne s’est-elle pas arrêtée ?', choix: ['Elle était trop proche pour freiner à temps.', 'Le feu était vert.', 'Le piéton n’avait pas appuyé.'], bon: 0, dit: 'La voiture arrivait au feu au moment du changement. Il faut du temps pour réagir et pour freiner.'},
         {q: 'Quelle modification faut-il apporter ?', choix: ['Allonger le rouge.', 'Supprimer le bouton.', 'Allumer l’orange pendant 3 secondes avant le rouge.'], bon: 2, dit: 'L’orange prévient les conducteurs : ceux qui sont trop proches passent, les autres s’arrêtent.'}],
       indice: 'Compare la fin de la barre « LED verte » et le début de la barre « LED rouge ». Que manque-t-il entre les deux ?',
       bravo: 'Les données montrent une étape oubliée. Tu l’ajouteras à la mission 2.'},
      {nom: 'Traduire l’algorithme', repere: 1, texte: 'Complète la zone vide pour que le programme suive l’algorithme.', commandes: [], depart: TRAFIC, palette: ['led', 'attendre'], capteurs: ['bouton'],
       algo: [[0, 'Répéter indéfiniment :'], [1, 'Mettre le feu au vert pendant 6 secondes.'], [1, 'Mettre le feu à l’orange pendant 3 secondes.'], [1, 'Mettre le feu au rouge pendant 8 secondes.']],
       prog: {main: [toujours(...phase('verte', 6), trou())]}, solution: {main: [toujours(...phase('verte', 6), trou(...phase('orange', 3), ...phase('rouge', 8)))]}, parties: ['algo', 'prog', 'tests'],
       essais: [{nom: 'Le feu respecte l’ordre et recommence', duree: 45, ok: m => cycle({})(m)}, {nom: 'Chaque couleur dure le temps prévu', duree: 45, ok: m => !phases(m).some(p => p.e === 'orange') ? 'Le feu ne passe pas à l’orange.' : durees(m, {vert: 6, orange: 3, rouge: 8})}],
       indice: 'Regarde les trois blocs déjà placés pour le vert : allumer, attendre, éteindre. Il faut les mêmes pour l’orange, puis pour le rouge.',
       bravo: 'Une phrase de l’algorithme devient trois blocs : la machine a besoin de chaque détail.'},
      {nom: 'Détecter les voitures', repere: 2, texte: 'Besoin : dans une petite rue, le feu reste rouge quand il n’y a personne. Un capteur sous la route détecte les voitures. Quand une voiture arrive, le feu passe au vert pendant 5 secondes, à l’orange pendant 3 secondes, puis revient au rouge.', consigne: 'Complète la condition et la zone vide.', commandes: ['voiture'], depart: {}, palette: ['led', 'attendre'], capteurs: ['voiture', 'bouton', 'passage'],
       prog: {main: [allume('rouge'), toujours(jus({l: [{s: ''}], m: 1, fixe: 1}), eteint('rouge'), trou(), ...phase('orange', 3), allume('rouge'))]}, solution: {main: [allume('rouge'), toujours(jus({l: [{s: 'voiture'}], m: 1, fixe: 1}), eteint('rouge'), trou(...phase('verte', 5)), ...phase('orange', 3), allume('rouge'))]}, parties: ['prog', 'tests'],
       essais: [{nom: 'Aucune voiture : le feu reste rouge', duree: 20, ok: m => phases(m).some(p => p.e !== 'rouge') ? 'Le feu quitte le rouge alors qu’il n’y a personne.' : ''},
         {nom: 'Une voiture arrive : vert, orange, puis rouge', duree: 40, actions: [[1, m => m.venir()]], ok: m => phases(m).length < 2 ? 'Le feu reste rouge : la voiture attend toujours.' : ordreDuFeu(m) || durees({hist: m.hist.filter(h => h.t > 2)}, {vert: 5, orange: 3})},
         {nom: 'Une deuxième voiture, plus tard, passe aussi', duree: 60, actions: [[1, m => m.venir()], [28, m => m.venir()]], ok: m => m.autos.length ? 'Une voiture est encore bloquée au feu.' : phases(m).filter(p => p.e === 'vert').length < 2 ? 'Le feu ne repasse pas au vert pour la deuxième voiture.' : ''}],
       indice: 'Pour la condition, cherche l’information donnée par le capteur sous la route. Dans la zone vide, il manque toute la phase verte.',
       bravo: 'Le feu s’adapte à la circulation : personne n’attend pour rien.'},
      {nom: 'Protéger un piéton lent', repere: 2, texte: 'Besoin : le feu est rouge et des piétons traversent. Il passe au vert si une voiture est détectée et s’il n’y a aucun piéton sur le passage.', consigne: 'Complète la condition. « NON » inverse une information.', commandes: ['voiture', 'lent'], depart: {libre: true}, capteurs: ['voiture', 'passage', 'bouton'],
       prog: {main: [allume('rouge'), toujours(jus({l: [{s: ''}, {s: ''}], op: 'ou', m: 1}), eteint('rouge'), ...phase('verte', 5), ...phase('orange', 3), allume('rouge'), att(3))]}, solution: {main: [allume('rouge'), toujours(jus({l: [{s: 'voiture'}, {s: 'passage', n: true}], op: 'et', m: 1}), eteint('rouge'), ...phase('verte', 5), ...phase('orange', 3), allume('rouge'), att(3))]}, parties: ['prog', 'tests', 'questions'],
       essais: [{nom: 'Une voiture seule : le feu passe au vert', duree: 14, actions: [[1, m => m.venir()]], ok: m => m.hist.some(h => h.vert && h.t < 3) ? 'Le feu passe au vert avant l’arrivée de la voiture.' : m.hist.some(h => h.vert) ? '' : 'Le feu reste rouge : la voiture attend pour rien.'},
         {nom: 'Un piéton lent et une voiture : le feu attend', duree: 40, actions: [[1, m => m.arriver(12)], [3, m => m.venir()]], ok: m => coupe(m) || (m.hist.some(h => h.vert) ? '' : 'Le feu ne passe jamais au vert.')},
         {nom: 'Personne : le feu reste rouge', duree: 20, ok: m => m.hist.some(h => h.vert) ? 'Le feu passe au vert alors qu’il n’y a personne.' : ''}],
       questions: [{q: 'Que ferait le feu avec « ou » à la place de « et » ?', choix: ['Il passerait au vert dès qu’une des deux conditions est vraie.', 'Il ne passerait jamais au vert.', 'Rien ne changerait.'], bon: 0, dit: 'Sans piéton, « NON piéton sur le passage » est vrai : le feu passerait au vert même sans voiture. Et une voiture suffirait, même avec un piéton au milieu.'}],
       indice: 'Écris le besoin avec des mots : « voiture détectée ET NON piéton sur le passage ».',
       bravo: 'Avec « et », toutes les conditions doivent être vraies en même temps.'},
      {nom: 'Répondre au piéton', repere: 3, texte: 'Besoin : quand un piéton appuie, un témoin s’allume aussitôt sur le bouton pour lui dire que sa demande est prise en compte. Le feu attend encore 2 secondes, puis passe à l’orange pendant 3 secondes. Le témoin s’éteint quand le rouge s’allume.', consigne: 'Complète la condition et la zone vide.', commandes: ['bouton'], depart: TRAFIC, palette: ['temoin', 'led', 'attendre'], capteurs: ['bouton', 'voiture', 'passage'],
       prog: {main: [allume('verte'), toujours(jus({l: [{s: ''}], m: 1, fixe: 1}), trou(), allume('rouge'), temoin('eteindre'), att(8), eteint('rouge'), allume('verte'), att(6))]},
       solution: {main: [allume('verte'), toujours(jus({l: [{s: 'bouton'}], m: 1, fixe: 1}), trou(temoin('allumer'), att(2), eteint('verte'), ...phase('orange', 3)), allume('rouge'), temoin('eteindre'), att(8), eteint('rouge'), allume('verte'), att(6))]}, parties: ['prog', 'tests', 'questions'],
       essais: [{nom: 'Le témoin s’allume aussitôt, jusqu’au rouge', duree: 25, actions: [demande(5)], ok: m => m.hist.some(h => h.temoin && h.t < 4.9) ? 'Le témoin s’allume avant l’appui.' : !m.hist.some(h => h.temoin && h.t < 5.5) ? 'Le témoin ne s’allume pas à l’appui.' : m.hist.some(h => h.t > 5.5 && h.orange && !h.temoin) ? 'Le témoin s’éteint trop tôt.' : ''},
         {nom: 'Le feu passe au rouge dans le bon ordre', duree: 25, actions: [demande(5)], ok: m => ordreDuFeu(m) || (m.traversees ? '' : 'Le piéton n’a pas pu traverser.') || durees(m, {vert: 7, orange: 3})},
         {nom: 'Personne n’appuie : le feu reste vert', duree: 20, ok: m => phases(m).some(p => p.e !== 'vert') ? 'Le feu change sans demande.' : ''}],
       questions: [{q: 'À quoi sert le témoin d’appel ?', choix: ['À éclairer le passage.', 'À prévenir les voitures.', 'À dire au piéton que la machine a reçu sa demande.'], bon: 2, dit: 'Sans réponse, le piéton pense que le bouton ne marche pas. Il appuie encore, ou il traverse trop tôt.'}],
       indice: 'Dans l’ordre : allumer le témoin, attendre 2 secondes, éteindre le vert, puis toute la phase orange.',
       bravo: 'La machine reçoit la demande de l’humain et lui répond : c’est une interaction.'}
    ]},
  '3e': {verbe: 'Concevoir et programmer', texte: 'Le feu reçoit de nouvelles fonctionnalités. Tu détermines les données, tu conçois l’algorithme, puis tu écris un programme structuré.',
    reperes: ['Traduire un algorithme en un programme structuré, avec des appels de sous-programmes.', 'Modifier, tester et mettre au point le programme associé à une fonctionnalité.', 'Déterminer les données utilisées et produites par un programme associé à une fonctionnalité.', 'Concevoir un algorithme répondant au besoin visé.', 'Programmer un algorithme lié à une nouvelle fonctionnalité, avec une interaction entre un humain et une machine.', 'Faire le lien entre la programmation par blocs et la programmation textuelle.'],
    missions: [
      {nom: 'Créer des sous-programmes', repere: 0, texte: 'Un sous-programme est une suite de blocs qui porte un nom. Le programme principal est déjà écrit : il appelle « Vert », « Orange » et « Rouge ». Le premier est écrit, les deux autres sont vides.', consigne: 'Écris les sous-programmes : 3 secondes d’orange, puis 8 secondes de rouge.', commandes: [], depart: TRAFIC, palette: ['led', 'attendre', 'repeter'], capteurs: ['bouton'],
       prog: {main: [toujours(app('Vert'), app('Orange'), app('Rouge'))], defs: {Vert: phase('verte', 6), Orange: [trou()], Rouge: [trou()]}}, solution: {main: [toujours(app('Vert'), app('Orange'), app('Rouge'))], defs: {Vert: phase('verte', 6), Orange: [trou(...phase('orange', 3))], Rouge: [trou(...phase('rouge', 8))]}}, parties: ['prog', 'tests'],
       essais: [{nom: 'Le feu respecte l’ordre et recommence', duree: 45, ok: m => cycle({})(m)}, {nom: 'Chaque couleur dure le temps prévu', duree: 45, ok: m => !['orange', 'rouge'].every(k => phases(m).some(p => p.e === k)) ? 'Il manque une couleur.' : durees(m, {vert: 6, orange: 3, rouge: 8})}],
       python: true, indice: 'Chaque sous-programme contient trois blocs, comme « Vert » : allumer, attendre, éteindre.',
       bravo: 'Le programme principal se lit comme une phrase : vert, orange, rouge.'},
      {nom: 'Ajouter le mode nuit', repere: 1, texte: 'Besoin : la nuit, quand la luminosité est inférieure à 20 %, le feu clignote à l’orange : allumé 0,5 seconde, éteint 0,5 seconde. Le jour, il fonctionne normalement.', consigne: 'Seul le sous-programme « Nuit » est à modifier. Pour l’instant, il laisse le feu éteint.', commandes: ['nuit'], depart: TRAFIC, palette: ['led', 'attendre', 'repeter'], capteurs: ['lumiere', 'bouton', 'voiture'],
       prog: {main: [toujours(si(compare('lumiere', '<', 20), [app('Nuit')], [app('Jour')]))], defs: {Nuit: [trou(att(1))], Jour: jour()}}, solution: {main: [toujours(si(compare('lumiere', '<', 20), [app('Nuit')], [app('Jour')]))], defs: {Nuit: [trou(allume('orange'), att(.5), eteint('orange'), att(.5))], Jour: jour()}}, parties: ['prog', 'tests'],
       essais: [{nom: 'La nuit : l’orange clignote', duree: 12, depart: {trafic: {p: 4, d: 0}, lum: 5}, ok: m => { if (m.hist.some(h => h.rouge || h.vert)) return 'Une autre LED que l’orange s’allume la nuit.'; const on = m.hist.filter((h, i) => h.orange && !m.hist[i - 1]?.orange).length; return !on ? 'Le feu reste éteint la nuit.' : on < 4 || on > 14 || m.hist.filter(h => h.orange).length / m.hist.length > .7 ? 'L’orange ne clignote pas au bon rythme.' : ''; }},
         {nom: 'Le jour : le feu fonctionne normalement', duree: 45, ok: m => cycle({vert: 6, orange: 3, rouge: 8})(m)},
         {nom: 'Au lever du jour, le feu reprend son cycle', duree: 50, depart: {trafic: {p: 4, d: 0}, lum: 5}, actions: [[10, m => { m.lum = 80; }]], ok: m => { const h = m.hist.filter(x => x.t > 16); return h.some(x => x.orange && (x.vert || x.rouge)) ? 'La LED orange reste allumée avec une autre.' : h.some(x => x.vert) && h.some(x => x.rouge) ? '' : 'Le feu ne reprend pas son cycle.'; }}],
       python: true, indice: 'Pour clignoter, il faut deux attentes : une avec la LED allumée, une avec la LED éteinte. La boucle du programme principal répète déjà « Nuit ».',
       bravo: 'Tu as amélioré un sous-programme sans toucher au reste du programme.'},
      {nom: 'Feu récompense : les données', repere: 2, texte: 'Nouvelle fonctionnalité. ' + RECOMPENSE, commandes: [], depart: {passage: false}, prog: null, capteurs: ['radar', 'vitesse'], parties: ['tri'],
       tri: {consigne: 'Avant de programmer, détermine le rôle de chaque donnée pour cette fonctionnalité.', cases: ['Reçue', 'Mémorisée', 'Envoyée', 'Inutile ici'], aide: 'Reçue : elle vient d’un capteur ou d’un bouton. Mémorisée : le programme la garde dans une variable. Envoyée : c’est un ordre donné par le programme.',
         items: [['La vitesse de la voiture', 0], ['Le nombre de voitures trop rapides', 1], ['L’ordre d’allumer la LED verte', 2], ['La couleur de la voiture', 3], ['Le signal « voiture au radar »', 0], ['L’ordre d’éteindre la LED rouge', 2], ['La température', 3]]},
       indice: 'Le radar mesure une vitesse, mais il ne compte pas les voitures trop rapides : c’est le programme qui doit s’en souvenir.',
       bravo: 'Le nombre de voitures trop rapides n’est donné par aucun capteur : il faudra une variable.'},
      {nom: 'Feu récompense : l’algorithme', repere: 3, texte: RECOMPENSE, consigne: 'Construis l’algorithme. Deux phrases sont en trop. Le décalage montre ce qui est à l’intérieur d’un « répéter » ou d’un « si ».', commandes: [], depart: {passage: false}, prog: null, capteurs: ['radar', 'vitesse'], parties: ['ordre'],
       ordre: {lignes: ['Allumer le rouge.', 'Répéter indéfiniment :', 'Attendre qu’une voiture passe devant le radar.', 'Si sa vitesse dépasse 30 km/h :', 'Ajouter 1 au compteur.', 'Attendre 6 secondes.', 'Éteindre le rouge, puis vert pendant 7 secondes.', 'Passer à l’orange pendant 3 secondes.', 'Rallumer le rouge.'], retraits: [0, 0, 1, 1, 2, 2, 1, 1, 1], echanges: [[4, 5]], pieges: ['Attendre qu’un piéton appuie sur le bouton.', 'Mettre le compteur à 0.']},
       indice: 'Toutes les voitures finissent par avoir le vert. Seules les voitures trop rapides ajoutent deux étapes avant.',
       bravo: 'Ton algorithme est prêt à être traduit en programme.'},
      {nom: 'Feu récompense : le programme', repere: 4, texte: RECOMPENSE, consigne: 'Traduis ton algorithme en blocs. Le sous-programme « Laisser passer » est déjà écrit : il fait vert, orange, puis revient au rouge.', commandes: ['voiture', 'rapide', 'compteur'], depart: {passage: false}, palette: ['jusqua', 'si', 'sisinon', 'Laisser passer', 'attendre', 'changer', 'mettre', 'led', 'repeter'], capteurs: ['radar', 'vitesse', 'compteur', 'lumiere', 'bouton'],
       rappel: 3, prog: {main: [allume('rouge'), toujours(trou())], defs: {'Laisser passer': laisserPasser()}},
       solution: {main: [allume('rouge'), toujours(trou(jus('radar'), si(compare('vitesse', '>', 30), [{t: 'changer', v: 1}, att(6)]), app('Laisser passer')))], defs: {'Laisser passer': laisserPasser()}}, parties: ['prog', 'tests'],
       essais: [{nom: 'Sans voiture, le feu reste rouge', duree: 15, ok: m => phases(m).some(p => p.e !== 'rouge') ? 'Le feu quitte le rouge alors qu’il n’y a personne.' : ''},
         {nom: 'Une voiture à 29 km/h : vert tout de suite, sans s’arrêter', duree: 25, actions: [[1, m => m.venir(NORMALE)]], ok: m => m.compteur ? 'Le compteur augmente alors que la voiture respecte la limite.' : !m.hist.some(h => h.vert) ? 'Le feu ne passe pas au vert.' : m.hist.some(h => h.lente < 6) ? 'La voiture a dû freiner alors qu’elle respecte la limite.' : ''},
         {nom: 'Une voiture à 43 km/h : elle doit s’arrêter, compteur à 1', duree: 30, actions: [[1, m => m.venir(RAPIDE)]], ok: m => m.compteur !== 1 ? `Le compteur est à ${m.compteur} au lieu de 1.` : !m.hist.some(h => h.vert) ? 'Le feu ne passe jamais au vert.' : !m.hist.some(h => h.lente < 1) ? 'Le feu passe au vert trop tôt : la voiture ne s’arrête pas.' : ''},
         {nom: 'Deux voitures trop rapides : compteur à 2', duree: 60, actions: [[1, m => m.venir(RAPIDE)], [30, m => m.venir(RAPIDE)]], ok: m => m.compteur === 2 ? ordreDuFeu(m) : `Le compteur est à ${m.compteur} au lieu de 2.`}],
       python: true, indice: 'Structure : attendre « voiture au radar », puis un « si vitesse > 30 » qui compte et attend, puis « Laisser passer » pour tout le monde, en dehors du « si ».',
       bravo: 'Tu as conçu et programmé une fonctionnalité complète, avec une variable et un sous-programme.'},
      {nom: 'Des blocs au Python', repere: 5, texte: 'Le même programme peut s’écrire avec du texte, ici en Python. À la mise en marche, le feu clignote quatre fois à l’orange. Il passe ensuite au vert et attend un piéton.', consigne: 'Compare les blocs et le texte, puis complète le programme en Python. C’est lui qui pilote le feu.', commandes: ['bouton'], depart: {}, capteurs: ['bouton', 'voiture', 'passage'],
       modele: {main: [app('Démarrage'), allume('verte'), jus('bouton'), eteint('verte'), ...phase('orange', 3), allume('rouge')], defs: {'Démarrage': [repeter(4, allume('orange'), att(.5), eteint('orange'), att(.5))]}},
       prog: {main: [app('Démarrage'), allume('verte'), jus({l: [{s: ''}], m: 1}), eteint('verte'), allume('orange'), att('', 1), eteint('orange'), allume('', 'coul')], defs: {'Démarrage': [{...repeter('', allume('orange'), att(.5), eteint('', 'coul'), att(.5)), m: 1}]}},
       solution: {main: [app('Démarrage'), allume('verte'), jus({l: [{s: 'bouton'}], m: 1}), eteint('verte'), allume('orange'), att(3, 1), eteint('orange'), allume('rouge', 'coul')], defs: {'Démarrage': [{...repeter(4, allume('orange'), att(.5), eteint('orange', 'coul'), att(.5)), m: 1}]}},
       parties: ['modele', 'texte', 'tests', 'questions'],
       essais: [{nom: 'Au démarrage, l’orange clignote quatre fois, puis vert', duree: 10, ok: m => { const n = m.hist.filter((h, i) => h.orange && !m.hist[i - 1]?.orange).length; return m.hist.some(h => h.orange && h.vert) ? 'L’orange et le vert sont allumés en même temps.' : n !== 4 ? `L’orange s’allume ${n} fois au lieu de 4.` : m.hist.at(-1).vert ? '' : 'Le feu ne passe pas au vert.'; }},
         {nom: 'Un piéton appuie : orange 3 secondes, puis rouge', duree: 25, actions: [demande(8)], ok: m => { const h = m.hist.filter(x => x.t > 7.5); return !h.some(x => x.orange) ? 'Le feu ne passe pas à l’orange.' : h.some(x => x.t < 7.9 && x.orange) ? 'Le feu change avant l’appui.' : ordreDuFeu({hist: h}) || durees({hist: h}, {orange: 3}) || (m.hist.at(-1).rouge ? '' : 'Le feu ne passe pas au rouge.'); }}],
       questions: [{q: 'Comment Python sait-il quelles lignes sont à l’intérieur d’une boucle ?', choix: ['Grâce à la couleur des mots.', 'Grâce au nombre de lignes.', 'Grâce au décalage au début des lignes.'], bon: 2, dit: 'Ce décalage s’appelle l’indentation. Il joue le même rôle que la forme en « C » des blocs.'},
         {q: 'À quoi correspond « def demarrage(): » ?', choix: ['Au bloc « définir Démarrage ».', 'À l’appel du sous-programme.', 'Au bloc « quand la carte démarre ».'], bon: 0, dit: '« def » définit le sous-programme, qui s’appelle « fonction » en Python. La ligne « demarrage() » l’appelle.'}],
       indice: 'Pour chaque trou, trouve le bloc qui correspond. « Attendre jusqu’à » devient « tant que… ne pas » : while not.',
       bravo: 'Les blocs et le texte ont la même structure. Seule l’écriture change.'},
      {nom: 'Programme libre', libre: true, texte: 'Invente ta propre fonctionnalité : un feu pour les cyclistes, un feu qui compte les piétons, un carrefour qui dort la nuit… Tous les blocs sont disponibles.', commandes: ['bouton', 'lent', 'voiture', 'rapide', 'nuit', 'compteur'], depart: {libre: true}, palette: ['led', 'temoin', 'attendre', 'jusqua', 'si', 'sisinon', 'repeter', 'repjusqua', 'mettre', 'changer', 'Orange'], capteurs: Object.keys(CAPTEURS),
       prog: {main: [toujours(trou(allume('verte'), jus('bouton'), eteint('verte'), app('Orange'), ...phase('rouge', 8)))], defs: {Orange: [trou(...phase('orange', 3))]}}, parties: ['prog'], python: true}
    ]}
};
