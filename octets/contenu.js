// Les unités, les fichiers, les liaisons et les dix défis. Pour changer un débit ou une portée, modifier LIENS.
const UNITES = [['o', 'octet', 'une lettre'], ['ko', 'kilooctet', 'une demi-page de texte'], ['Mo', 'mégaoctet', 'une minute de musique'], ['Go', 'gigaoctet', 'une dizaine de minutes de vidéo HD'], ['To', 'téraoctet', '250 films HD']];
const nb = (x, d = 12) => x.toLocaleString('fr-FR', {maximumFractionDigits: d});
// taille en octets
const FICHIERS = [['Un message de 140 lettres', 140, 'messages'], ['Une photo de téléphone', 4e6, 'photos'], ['Une chanson de 4 minutes', 4e6, 'chansons'], ['Une minute de vidéo HD', 1e8, 'minutes'], ['Un film HD', 4e9, 'films'], ['Un gros jeu vidéo', 5e10, 'jeux']];
const SUPPORTS = [['Clé USB de 32 Go', 32e9], ['Téléphone de 128 Go', 128e9], ['Disque dur de 1 To', 1e12]];
const COLIS = [['La photo', 4e6], ['La minute de vidéo', 1e8], ['Le film', 4e9], ['Le jeu vidéo', 5e10]];
// debit en Mbit/s, portee en mètres, fil : le mur ne gêne pas.
const LIENS = {
  fibre: {nom: 'Fibre optique', la: 'la fibre', debit: 2000, portee: 20000, fil: true, couleur: '#ffd137', voie: 'De la lumière dans un fil de verre très fin', pour: 'Relier une maison ou un collège à Internet, ou deux bâtiments éloignés', limite: 'Fragile si on la plie trop, et il faut un boîtier pour la convertir', icone: '<path d="M3 19c6 0 5-9 11-9h2M3 14c5 0 5-7 11-7h2"/><circle cx="19" cy="10" r="2"/><circle cx="19" cy="5" r="2"/>'},
  ethernet: {nom: 'Câble Ethernet', la: 'le câble Ethernet', debit: 1000, portee: 100, fil: true, couleur: '#ffffff', voie: 'Un signal électrique dans des fils de cuivre', pour: 'Un ordinateur fixe, une console ou une télévision près de la box', limite: 'Il faut un câble, et 100 m au maximum', icone: '<path d="M5 9h14v11H5zM8 9V4h8v5M9 13v3M12 13v3M15 13v3"/>'},
  wifi: {nom: 'Wi-Fi', la: 'le Wi-Fi', debit: 400, portee: 30, couleur: '#5be39b', voie: 'Des ondes radio dans l’air', pour: 'Un téléphone, une tablette ou un ordinateur portable dans la maison', limite: 'Les murs, la distance et les voisins le ralentissent', icone: '<path d="M2 9a15 15 0 0 1 20 0M5.5 13a10 10 0 0 1 13 0M9 16.5a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r="1"/>'},
  bluetooth: {nom: 'Bluetooth', la: 'le Bluetooth', debit: 2, portee: 10, couleur: '#ff9f85', voie: 'Des ondes radio dans l’air, très peu puissantes', pour: 'Des écouteurs, une montre, une manette ou un clavier', limite: 'Trop lent pour les gros fichiers', icone: '<path d="M7 7l10 10-5 5V2l5 5L7 17"/>'}
};
const LIEUX = [['Sur la table', 1], ['Dans la pièce voisine', 7], ['Au fond du jardin', 25], ['À l’autre bout du collège', 80], ['Dans la ville voisine', 8000]];
const metres = m => m >= 1000 ? nb(m / 1000, m < 10000 ? 1 : 0) + ' km' : nb(m, 0) + ' m';
const debitTexte = d => nb(d) + ' Mbit/s';
function duree(s) {
  if (s < 1) return nb(s, s < .1 ? 3 : 2) + ' s';
  if (s < 60) return nb(s, 1) + ' s';
  const m = Math.round(s / 60), h = Math.floor(s / 3600);
  if (s < 3600) { const r = Math.round(s); return `${Math.floor(r / 60)} min${r % 60 ? ' ' + r % 60 + ' s' : ''}`; }
  return h < 48 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}` : `${nb(s / 86400, 1)} jours`;
}
const tailleTexte = o => { let i = 0; while (o >= 1000 && i < 4) { o /= 1000; i++; } return `${nb(o, 2)} ${UNITES[i][0]}`; };

// ---------- Les défis ----------
// nombre : écrire un nombre (n, unité u). qcm : choisir. aide : 'unites' ou 'liens', avec un conseil. pieges : réponse fausse fréquente et son explication.
const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const parmi = l => l[hasard(0, l.length - 1)];
const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = hasard(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const TITRES = ['Trouver le plus gros fichier', 'Passer des Go aux Mo', 'Passer des ko aux Mo', 'Remplir une clé USB', 'Passer des octets aux bits', 'Lire un débit', 'Calculer une durée', 'Trouver le maillon lent', 'Choisir une liaison', 'Choisir une autre liaison'];
const SITUATIONS = [
  ['Tu veux relier deux bâtiments séparés de 2 km.', 'fibre', 'Seule la fibre dépasse largement 100 m : elle porte à une vingtaine de kilomètres.'],
  ['Tu veux écouter de la musique avec des écouteurs dont la batterie est minuscule.', 'bluetooth', 'Le Bluetooth consomme très peu, et la musique demande peu de débit.'],
  ['Ta console est à 3 m de la box. Tu veux le débit le plus régulier pour jouer en ligne, sans que les ondes des voisins te gênent.', 'ethernet', 'Un câble Ethernet court guide le signal : les ondes des voisins ne le ralentissent pas.'],
  ['Tu regardes une vidéo sur ta tablette, en te déplaçant dans la maison.', 'wifi', 'Le Wi-Fi laisse bouger dans toute la maison, avec un débit suffisant pour la vidéo.'],
  ['Tu veux connecter une manette sans fil à ton téléphone, posé juste à côté.', 'bluetooth', 'Quelques mètres et très peu de données : c’est le rôle du Bluetooth.'],
  ['Dans la salle de technologie, un ordinateur fixe est à 40 m du commutateur, derrière deux murs en béton.', 'ethernet', 'À 40 m, le câble Ethernet passe sans problème, et les murs ne gênent pas le signal qu’il guide.']
];
const tirer = () => {
  const go = hasard(2, 9), ko = parmi([1500, 2500, 3500, 4500, 6500, 7200]), cle = parmi([8, 16, 32]), mo = parmi([3, 5, 6, 7, 9, 12]), d = parmi([80, 160, 240, 400, 800]);
  const [g, l] = parmi([[2, 'wifi'], [3, 'wifi'], [5, 'wifi'], [3, 'ethernet'], [6, 'ethernet'], [4, 'fibre'], [7, 'fibre']]), L = LIENS[l], w = parmi([50, 100, 200]);
  const gros = parmi([['0,9 Go', '45 Mo', '8 000 ko', '700 000 octets'], ['2 Go', '950 Mo', '90 000 ko', '5 000 000 octets'], ['30 Mo', '9 000 ko', '850 000 octets', '2 ko']]);
  const s = melange(SITUATIONS), autre = s.find(x => x[1] !== s[0][1]), noms = Object.values(LIENS).map(x => x.nom);
  const situation = ([q, k, pourquoi]) => ({t: 'qcm', q: `${q} Quelle liaison choisis-tu ?`, choix: noms, bon: LIENS[k].nom, non: 'Compare la distance, le débit et le besoin de bouger. Le tableau de l’aide donne ces informations.', aide: 'liens', conseil: 'Pose-toi trois questions : quelle distance ? combien de données ? faut-il pouvoir bouger ?', bravo: pourquoi});
  return [
    {t: 'qcm', q: 'Un seul de ces fichiers est le plus lourd. Lequel ?', choix: melange(gros), bon: gros[0], non: 'Ne regarde pas seulement le nombre : regarde d’abord l’unité.', aide: 'unites', conseil: 'Mets toutes les tailles dans la même unité avant de comparer.', bravo: `Le fichier de ${gros[0]} est le plus lourd.`},
    {t: 'nombre', q: `Un jeu pèse ${go} Go. Combien cela fait-il de Mo ?`, n: go * 1000, u: 'Mo', pieges: [[go / 1000, 'Tu as divisé. Le Mo est plus petit que le Go : il en faut donc davantage.'], [go * 1024, 'Dans cette activité, on compte par 1 000.']], aide: 'unites', conseil: 'Pour descendre d’une marche, on multiplie par 1 000.', bravo: `${go} × 1 000 = ${nb(go * 1000)} Mo.`},
    {t: 'nombre', q: `Une chanson pèse ${nb(ko)} ko. Combien cela fait-il de Mo ?`, n: ko / 1000, u: 'Mo', pieges: [[ko * 1000, 'Tu as multiplié. Le Mo est plus grand que le ko : il en faut donc moins.']], aide: 'unites', conseil: 'Pour monter d’une marche, on divise par 1 000. Tu peux écrire un nombre à virgule.', bravo: `${nb(ko)} ÷ 1 000 = ${nb(ko / 1000)} Mo.`},
    {t: 'nombre', q: `Combien de photos de 4 Mo tiennent sur une clé USB de ${cle} Go ?`, n: cle * 250, u: 'photos', pieges: [[cle / 4, 'Attention : la clé est en Go et la photo en Mo. Convertis d’abord la clé en Mo.'], [cle * 1000, 'C’est la taille de la clé en Mo. Il reste à diviser par la taille d’une photo.']], aide: 'unites', conseil: 'Étape 1 : la taille de la clé en Mo. Étape 2 : divise par la taille d’une photo.', bravo: `${cle} Go = ${nb(cle * 1000)} Mo, et ${nb(cle * 1000)} ÷ 4 = ${nb(cle * 250)} photos.`},
    {t: 'nombre', q: `Une image pèse ${mo} Mo. Combien cela fait-il de mégabits (Mbit) ?`, n: mo * 8, u: 'Mbit', pieges: [[mo * 1000, 'Ici, « méga » ne change pas. C’est l’octet qui devient des bits.'], [mo / 8, 'Tu as divisé par 8. Un octet contient 8 bits : il y a donc plus de bits que d’octets.']], aide: 'unites', conseil: 'Un octet vaut 8 bits.', bravo: `${mo} × 8 = ${mo * 8} Mbit.`},
    {t: 'nombre', q: `Un test affiche un débit de ${d} Mbit/s. Combien de mégaoctets (Mo) reçois-tu chaque seconde ?`, n: d / 8, u: 'Mo', pieges: [[d * 8, 'Tu as multiplié par 8. Il faut 8 bits pour faire un seul octet : il y a donc moins d’octets que de bits.'], [d, 'Le débit est en bits, la réponse doit être en octets.']], aide: 'unites', conseil: 'Il faut 8 bits pour faire un octet.', bravo: `${d} ÷ 8 = ${d / 8} Mo chaque seconde.`},
    {t: 'nombre', q: `Tu télécharges un fichier de ${g} Go par ${L.la}, à ${debitTexte(L.debit)}. Combien de secondes faut-il ?`, n: g * 8000 / L.debit, u: 's', pieges: [[g * 1000 / L.debit, 'Tu as oublié de passer des octets aux bits : il faut multiplier la taille par 8.'], [g * 8000, 'C’est la taille en Mbit. Il reste à la diviser par le débit.']], aide: 'unites', conseil: 'Étape 1 : la taille en Mo (× 1 000). Étape 2 : en Mbit (× 8). Étape 3 : divise par le débit.', bravo: `${g} Go = ${nb(g * 1000)} Mo = ${nb(g * 8000)} Mbit, et ${nb(g * 8000)} ÷ ${nb(L.debit)} = ${g * 8000 / L.debit} s.`},
    {t: 'qcm', q: `La fibre apporte 2 000 Mbit/s à la box. Dans ta chambre, le Wi-Fi ne passe que ${w} Mbit/s. Quel débit reçoit ton téléphone, au maximum ?`, choix: [w, 2000 - w, 2000, 2000 + w].map(debitTexte), bon: debitTexte(w), non: 'Les données passent d’abord par la fibre, puis par le Wi-Fi. Laquelle des deux liaisons les ralentit ?', aide: 'liens', conseil: 'Imagine de l’eau qui passe dans un gros tuyau, puis dans un petit : c’est le petit qui limite.', bravo: `Le maillon le plus lent décide : ici, le Wi-Fi, avec ${w} Mbit/s.`},
    situation(s[0]), situation(autre)
  ];
};
