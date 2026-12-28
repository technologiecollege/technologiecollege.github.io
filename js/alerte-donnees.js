// Escape game « Alerte au collège » : textes, documents et énigmes.
// Aucune solution n'est écrite ici. Les réponses sont comparées à des empreintes (voir EMPREINTES en bas).
// Personnages et adresses inventés : « .exemple » n'existe pas sur internet, et les adresses IP sont réservées à la documentation.
const ALERTE = {};
{
const coche = (partie, valeur, nom) => `<input type="checkbox" data-partie="${partie}" value="${valeur}" id="${partie}-${valeur}" aria-label="${nom}">`;
const doc = (titre, corps, classe = '') => `<section class="doc ${classe}"><h3>${titre}</h3>${corps}</section>`;

// ---------- Énigme 1 : la boîte de réception ----------
const COURRIELS = [
  ['a', 'Sophie Arnaud', 's.arnaud@college-tilleuls.exemple', 'URGENT réunion avancée !!', 'Lundi 15 h 20', 'Karim, la réunion de ce soir est avancée à 17 h 30, en salle B12. Préviens les délégués tout de suite s’il te plaît, c’est très urgent !'],
  ['b', 'Assistance ENT', 'assistance@ent-regional.connexion-verif.exemple', 'Votre compte sera fermé ce soir', 'Lundi 16 h 52', 'Bonjour, votre espace de stockage est plein. Sans action de votre part, votre compte sera supprimé à minuit. Confirmez votre identifiant et votre mot de passe pour le garder.', 'Le bouton « Garder mon compte » ouvre : <b>https://ent-regional.connexion-verif.exemple/session</b>'],
  ['c', 'ENT régional', 'ne-pas-repondre@ent-regional.exemple', 'Maintenance mercredi soir', 'Lundi 11 h 05', 'L’ENT sera indisponible mercredi de 20 h à 22 h. Vous n’avez rien à faire. Rappel : nous ne demandons jamais votre mot de passe.', 'Le lien « En savoir plus » ouvre : <b>https://ent-regional.exemple/infos</b>'],
  ['d', 'Papeterie Lorme', 'compta@papeterie-lorme-factures.exemple', 'Facture impayée, dernier rappel', 'Lundi 10 h 41', 'Madame, Monsieur, votre facture n’est toujours pas réglée. Ouvrez la pièce jointe aujourd’hui pour éviter des poursuites.', 'Pièce jointe : <b>facture_decembre.pdf.exe</b>'],
  ['e', 'Papeterie Lorme', 'contact@papeterie-lorme.exemple', 'Devis cahier de textes', 'Lundi 9 h 12', 'Bonjour, vous trouverai si-joint le devis que vous avez demander par téléphone vendredi. Bonne journée, Paul Lorme', 'Pièce jointe : <b>devis_cahiers.pdf</b>'],
  ['f', 'Sophie Arnaud, principale', 'sophie.arnaud.principale@boitemail.exemple', 'Petit service', 'Lundi 14 h 33', 'Karim, je suis en rendez-vous et je ne peux pas téléphoner. Achète quatre cartes cadeaux et envoie-moi les codes par retour de mail. N’en parle à personne, c’est une surprise pour l’équipe.'],
  ['g', 'Nadia Martel', 'nadia.martel@boitemail.exemple', 'Absence de Léo jeudi', 'Lundi 8 h 02', 'Bonjour, Léo (4e B) sera absent jeudi matin pour un rendez-vous chez le dentiste. Je signerai son carnet. Cordialement, Nadia Martel']
];

// ---------- Énigme 2 : le journal de connexion ----------
const COLLEGE = '192.0.2.10';
const JOURNAL = [
  ['a', 'Lundi 16 h 55', 'k.bastien', 'Connexion réussie', COLLEGE],
  ['b', 'Lundi 17 h 20', 'i.diallo', 'Mot de passe refusé', '198.51.100.61'],
  ['c', 'Lundi 17 h 21', 'i.diallo', 'Mot de passe refusé', '198.51.100.61'],
  ['d', 'Lundi 17 h 22', 'i.diallo', 'Connexion réussie', '198.51.100.61'],
  ['e', 'Lundi 18 h 10', 'l.martel', 'Connexion réussie', '198.51.100.140'],
  ['f', 'Lundi 18 h 48', 'k.bastien', 'Connexion réussie', '198.51.100.23'],
  ['g', 'Lundi 20 h 02', 'n.roussel', 'Connexion réussie', '203.0.113.8'],
  ['h', 'Lundi 20 h 05', 'n.roussel', 'Document déposé pour la 4e B', '203.0.113.8'],
  ['i', 'Lundi 21 h 14', 'k.bastien', 'Connexion réussie', '203.0.113.57'],
  ['j', 'Lundi 21 h 16', 'k.bastien', 'Mot de passe modifié', '203.0.113.57'],
  ['k', 'Lundi 21 h 31', 'l.martel', 'Compte ouvert avec les questions secrètes', '203.0.113.57'],
  ['l', 'Lundi 21 h 40', 's.arnaud', 'Connexion réussie', '198.51.100.77'],
  ['m', 'Mardi 7 h 15', 't.nguyen', 'Connexion réussie', COLLEGE],
  ['n', 'Mardi 7 h 40', 'k.bastien', 'Message envoyé à toutes les familles', '203.0.113.57'],
  ['o', 'Mardi 7 h 43', 'k.bastien', 'Message programmé pour 9 h 00', '203.0.113.57'],
  ['p', 'Mardi 7 h 46', 'l.martel', 'Message publié sur le forum de la 4e B', '203.0.113.57'],
  ['q', 'Mardi 7 h 52', 'l.martel', 'Mot de passe refusé', '198.51.100.140'],
  ['r', 'Mardi 8 h 02', 'k.bastien', 'Mot de passe refusé', COLLEGE]
];

// ---------- Énigme 3 : les mots de passe ----------
const PASSES = [
  ['a', 'Pixel-1984-Rugby!', 'Facile à retenir pour lui.'],
  ['b', 'Azerty123456!', 'Il l’a tapé en deux secondes.'],
  ['c', 'Vt7!mQ2z', 'Tiré au hasard.'],
  ['d', '4Girafes?Dansent-Tard', 'Une phrase absurde inventée ce matin.'],
  ['e', 'tulipewagonorage', 'Trois mots tirés au hasard.'],
  ['f', 'Nuage&Cactus72Velo', 'Il s’en sert déjà sur un site de vente.'],
  ['g', 'Loutre!57-Tunnel-Kiwi', 'Trois mots, un nombre et des signes tirés au hasard.']
];

// ---------- Énigme 4 : les publications de Léo ----------
const photo = (fond, d) => `<svg viewBox="0 0 200 110" aria-hidden="true"><rect width="200" height="110" fill="${fond}"/>${d}</svg>`;
const POSTS = [
  ['12 décembre 2026', 'Biscotte a encore dormi sur mon cahier de techno. Meilleur chat du monde.', 'un chat roux couché sur un cahier', 'Position : désactivée',
    photo('#2b3fe0', '<path d="M30 74l120-8 24 28-130 10z" fill="#fff"/><path d="M52 82c4-34 74-40 88-10 8 18-86 24-88 10z" fill="#ff6b4a"/><circle cx="136" cy="56" r="17" fill="#ff6b4a"/><path d="M121 48l1-18 13 10zM151 48l1-18-14 10z" fill="#ff6b4a"/><path d="M126 56h7M139 56h7" stroke="#14183d" stroke-width="3" stroke-linecap="round"/><path d="M54 82c-20-4-18-26-4-28" stroke="#ff6b4a" stroke-width="8" fill="none" stroke-linecap="round"/>')],
  ['9 décembre 2026', 'Entraînement du mercredi, on ne lâche rien !', 'un ballon et un but, sans panneau ni nom de lieu', 'Position : 40,0324 N, 12,4187 E',
    photo('#aeb6ea', '<path d="M0 72h200v38H0z" fill="#0b6b3a"/><path d="M50 76V26h100v50" fill="none" stroke="#fff" stroke-width="6"/><path d="M66 28v46M84 28v46M102 28v46M120 28v46M136 28v46M52 44h96M52 60h96" stroke="#fff" stroke-width="1.5"/><circle cx="104" cy="90" r="11" fill="#fff"/><path d="M104 84l6 4-2 7h-8l-2-7z" fill="#14183d"/>')],
  ['28 novembre 2026', 'Samedi à la piscine avec les cousins.', 'un bassin et un plongeoir', 'Position : 40,0457 N, 12,4312 E',
    photo('#dfe3ff', '<path d="M0 56h200v54H0z" fill="#2b3fe0"/><path d="M0 72q12-8 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0M0 92q12-8 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0" stroke="#aeb6ea" stroke-width="4" fill="none"/><path d="M20 20h12v40H20zM20 24h70v7H20z" fill="#ff6b4a"/>')],
  ['24 octobre 2026', 'Nougat, le chien de mon cousin, a mangé ma chaussure.', 'un chien à côté d’une chaussure', 'Position : désactivée',
    photo('#ffd137', '<path d="M54 92V62q0-12 14-12h46q14 0 14 14v28h-12V76H66v16z" fill="#14183d"/><circle cx="134" cy="46" r="17" fill="#14183d"/><path d="M146 46h14v9h-14zM122 34l-8 20 12 2z" fill="#14183d"/><circle cx="138" cy="42" r="3" fill="#fff"/><path d="M56 56L42 40" stroke="#14183d" stroke-width="7" stroke-linecap="round"/><path d="M150 82h14l18 6v8h-32z" fill="#ff6b4a"/>')],
  ['15 mars 2026', '13 ans hier ! Merci à tous pour vos messages.', 'un gâteau avec des bougies', 'Position : désactivée',
    photo('#ff6b4a', '<rect x="52" y="54" width="96" height="40" rx="6" fill="#fff"/><path d="M52 66q12 14 24 0t24 0 24 0 24 0V60a6 6 0 0 0-6-6H58a6 6 0 0 0-6 6z" fill="#2b3fe0"/><path d="M76 54V36M100 54V36M124 54V36" stroke="#14183d" stroke-width="5"/><circle cx="76" cy="29" r="5" fill="#ffd137"/><circle cx="100" cy="29" r="5" fill="#ffd137"/><circle cx="124" cy="29" r="5" fill="#ffd137"/>')]
];
const LIEUX = [['a', 'Gymnase Curie', 12.4324, 40.0318], ['b', 'Skatepark', 12.4187, 40.0437], ['c', 'Collège des Tilleuls', 12.4255, 40.0375], ['d', 'Stade des Peupliers', 12.4187, 40.0324], ['e', 'Piscine du Port', 12.4312, 40.0457], ['f', 'Parc de la Dune', 12.4065, 40.0272]];
const plan = () => {
  const X = v => 70 + (v - 12.4) / .04 * 540, Y = v => 20 + (40.05 - v) / .03 * 330, t = (v, n) => v.toFixed(n).replace('.', ',');
  const lon = [12.4, 12.41, 12.42, 12.43, 12.44], lat = [40.02, 40.03, 40.04, 40.05];
  return `<div class="scroll"><svg class="plan-ville" viewBox="0 0 640 390" role="img" aria-label="Plan de Port-Tilleul, quadrillé en latitude et longitude"><rect x="70" y="20" width="540" height="330" fill="#eceefc"/>
    <path d="M610 20v330H545Q500 280 540 200T560 20z" fill="#aeb6ea"/><path d="M70 262Q250 220 400 262T540 230M250 20Q300 150 285 350M70 120Q220 150 545 90" stroke="#fff" stroke-width="13" fill="none"/>
    ${lon.map(v => `<path d="M${X(v)} 20v330" stroke="#7d83ad"/><text x="${X(v)}" y="372" text-anchor="middle">${t(v, 2)} E</text>`).join('')}${lat.map(v => `<path d="M70 ${Y(v)}h540" stroke="#7d83ad"/><text x="62" y="${Y(v) + 5}" text-anchor="end">${t(v, 2)} N</text>`).join('')}
    ${LIEUX.map(([, n, x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="8" fill="#ff6b4a" stroke="#14183d" stroke-width="3"/><text class="lieu" x="${X(x)}" y="${Y(y) + 27}" text-anchor="middle">${n}</text>`).join('')}</svg></div>`;
};

// ---------- Énigme 5 : le forum et l'affiche ----------
const FORUM = [['Mardi 7 h 46', 'Léo M.', 'C’est moi qui ai fermé le collège, bande de nuls.'], ['Mardi 7 h 55', 'pseudo_4B', 'T’es vraiment un malade'], ['Mardi 7 h 58', 'zed', 'Personne ne lui parle aujourd’hui, faites passer'], ['Mardi 8 h 06', 'pseudo_4B', 'Je partage à tout le collège'], ['Mardi 8 h 11', 'Imane D.', 'Et si ce n’était pas lui ?']];
const IMAGES = [['Cadenas ouvert', 'Trouvée avec un moteur de recherche. Auteur non indiqué.'], ['Porte et clé', 'Inès Caron. Licence CC BY-ND.'], ['Clé sur un clavier', 'Omar Vidal. Licence CC BY-NC.'], ['La 4e B en salle informatique', 'Photo d’un élève. Visages reconnaissables, aucune autorisation signée.'], ['Bouclier bleu', 'Agence Pixalys. Tous droits réservés, image payante.']];
const table = (tetes, lignes) => `<table><thead><tr>${tetes.map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${lignes.map(l => `<tr>${l.map((c, i) => `<td data-l="${tetes[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

ALERTE.etapes = [
  {id: 'courriel', titre: 'Le message piégé', notion: 'Hameçonnage',
    texte: 'M. Bastien, le CPE, ne peut plus ouvrir son compte. Tout a commencé hier, dans sa boîte de réception. Certains messages sont des pièges.',
    docs: () => doc('Boîte de réception de M. Bastien', `<p>Touche un message pour l’ouvrir. Coche ceux qui sont des pièges.</p><ul class="courriels">${COURRIELS.map(([id, nom, adr, objet, date, corps, plus]) => `<li>${coche('pieges', id, `Piège : ${objet}`)}<details><summary><b>${nom}</b><span>${objet}</span><small>${date}</small></summary><div class="lettre"><p class="adr">De : ${adr}</p><p>${corps}</p>${plus ? `<p class="adr">${plus}</p>` : ''}</div></details></li>`).join('')}</ul>`, 'large') +
      doc('Témoignage de M. Bastien', '<p>« Hier, à 17 h 05, j’ai eu peur de perdre mon compte. J’ai cliqué, et la page ressemblait tout à fait à celle de l’ENT. J’ai tapé mon mot de passe, puis plus rien. »</p>') +
      doc('Adresses officielles', '<dl><dt>Collège</dt><dd>college-tilleuls.exemple</dd><dt>ENT</dt><dd>ent-regional.exemple</dd><dt>Papeterie</dt><dd>papeterie-lorme.exemple</dd></dl><p>Dans une adresse de site, le nom du propriétaire se trouve juste avant la dernière extension (ici, « .exemple »). Ce qui est écrit plus à gauche peut être inventé par n’importe qui.</p>'),
    parties: [{id: 'pieges', type: 'coches', texte: 'Quels messages sont des pièges ? Coche-les dans la boîte de réception.'},
      {id: 'domaine', type: 'texte', texte: 'M. Bastien a cliqué sur un lien. À quel site appartenait-il vraiment ? Écris le nom du propriétaire et l’extension.', exemple: 'nom-du-site.exemple'}],
    indices: ['Ne te fie ni au ton ni aux fautes d’orthographe. Compare l’adresse complète de l’expéditeur avec les adresses officielles.', 'Il y a trois pièges. L’un veut un mot de passe, un autre veut faire ouvrir un fichier, le dernier veut de l’argent.', 'Pour le lien, repère la première barre « / » après « https:// ». Garde seulement les deux morceaux séparés par un point qui se trouvent juste avant.'],
    retenir: 'Un hameçonnage joue sur l’urgence, la peur ou le secret. On vérifie l’adresse complète, et on ne donne jamais son mot de passe après avoir cliqué sur un lien reçu.'},

  {id: 'journal', titre: 'Les traces', notion: 'Traces numériques',
    texte: 'Chaque action sur l’ENT laisse une trace : l’heure, le compte et l’adresse IP. L’intrus a donc laissé les siennes. Retrouve-les toutes.',
    docs: () => doc('Journal de l’ENT', `<label class="filtre-journal" for="j-compte">Afficher le compte<select id="j-compte"><option value="">Tous</option>${[...new Set(JOURNAL.map(l => l[2]))].sort().map(c => `<option>${c}</option>`).join('')}</select></label><table class="journal"><thead><tr><th scope="col">Intrus</th><th scope="col">Quand</th><th scope="col">Compte</th><th scope="col">Action</th><th scope="col">Adresse IP</th></tr></thead><tbody>${JOURNAL.map(([id, q, c, a, ip]) => `<tr data-compte="${c}"><td>${coche('lignes', id, `${q}, ${c}, ${a}, ${ip}`)}</td><td>${q}</td><td>${c}</td><td>${a}</td><td>${ip}</td></tr>`).join('')}</tbody></table>`, 'large') +
      doc('Adresses IP connues', `<dl><dt>Collège</dt><dd>${COLLEGE}</dd><dt>Chez Mme Arnaud, principale</dt><dd>198.51.100.77</dd><dt>Chez M. Bastien, CPE</dt><dd>198.51.100.23</dd><dt>Chez Imane Diallo, élève</dt><dd>198.51.100.61</dd><dt>Chez Léo Martel, élève</dt><dd>198.51.100.140</dd></dl>`) +
      doc('Agenda de l’équipe', '<p><b>Mme Roussel</b>, professeure : en sortie scolaire lundi et mardi. Elle travaille le soir depuis l’hôtel.</p><p><b>M. Bastien</b> : au collège lundi jusqu’à 18 h, puis chez lui.</p><p><b>M. Nguyen</b>, gestionnaire : ouvre le collège à 7 h.</p>'),
    parties: [{id: 'lignes', type: 'coches', texte: 'Quelles lignes ont été laissées par l’intrus ? Coche-les dans le journal.'},
      {id: 'auteur', type: 'choix', texte: 'Qui a publié le message du forum de la 4e B, mardi à 7 h 46 ?', options: [['a', 'Léo, depuis chez lui'], ['b', 'Léo, depuis le collège'], ['c', 'L’intrus, avec le compte de Léo'], ['d', 'M. Bastien, avec le compte de Léo']]}],
    indices: ['Une adresse IP inconnue n’est pas toujours suspecte. Vérifie dans l’agenda si quelqu’un avait une bonne raison de se connecter d’ailleurs.', 'L’intrus travaille toujours depuis la même adresse IP, mais il se sert de plusieurs comptes.', 'Commence par la modification du mot de passe de M. Bastien, note son adresse IP, puis coche toutes les lignes qui portent cette adresse. Il y en a six.'],
    retenir: 'Nos connexions laissent des traces : date, compte, adresse IP. Un compte n’est pas une personne : quelqu’un peut agir sous le nom d’un autre. C’est une usurpation d’identité.'},

  {id: 'verrou', titre: 'Le nouveau verrou', notion: 'Authentification',
    texte: 'L’assistance de l’ENT rend son compte à M. Bastien. Il doit choisir un nouveau mot de passe et ajouter une seconde protection, sinon l’intrus reviendra.',
    docs: () => doc('Les idées de M. Bastien', `<p>Coche les mots de passe qui respectent toutes les règles. Ils sont inventés pour le jeu : un vrai mot de passe ne se montre à personne.</p><ul class="passes">${PASSES.map(([id, p, n]) => `<li><label>${coche('passes', id, p)}<span><code>${p}</code><small>${n}</small></span></label></li>`).join('')}</ul>`, 'large') +
      doc('Règles du collège', '<ul><li>12 caractères au minimum.</li><li>Des minuscules, des majuscules, des chiffres et des signes.</li><li>Aucune information personnelle.</li><li>Aucune suite connue du clavier ou des nombres.</li><li>Un mot de passe différent pour chaque site.</li></ul>') +
      doc('Profil public de M. Bastien', '<p><b>Karim Bastien</b>, né en 1984 à Tours. Joue au rugby le dimanche. Maître de Pixel, un épagneul très gourmand.</p>') +
      doc('Trois sortes de preuves', '<dl><dt>Ce que je sais</dt><dd>un mot de passe, un code secret, une réponse</dd><dt>Ce que je possède</dt><dd>un téléphone, un badge, une clé</dd><dt>Ce que je suis</dt><dd>une empreinte, un visage</dd></dl><p>La double authentification demande deux preuves de sortes différentes.</p>', 'large'),
    parties: [{id: 'passes', type: 'coches', texte: 'Quels mots de passe respectent toutes les règles ?'},
      {id: 'double', type: 'plusieurs', texte: 'Quelles combinaisons sont de vraies doubles authentifications ?', options: [['a', 'Mot de passe et question secrète'], ['b', 'Mot de passe et code reçu sur son téléphone'], ['c', 'Empreinte du doigt et visage'], ['d', 'Badge et code secret'], ['e', 'Mot de passe et second mot de passe']]}],
    indices: ['Prends les règles une par une et barre les mots de passe qui n’en respectent pas une. Compare aussi avec le profil public.', 'Deux mots de passe seulement passent toutes les règles. Lis bien la remarque sous chacun.', 'Pour les combinaisons, écris « sais », « possède » ou « suis » à côté de chaque preuve. Si le même mot revient deux fois, ce n’est pas une double authentification. Deux combinaisons sont bonnes.'],
    retenir: 'Un bon mot de passe est long, varié, sans lien avec sa vie et utilisé sur un seul site. La double authentification protège encore le compte quand le mot de passe a été volé.'},

  {id: 'profil', titre: 'Le puzzle de Léo', notion: 'Données personnelles',
    texte: 'L’intrus a ouvert le compte de Léo sans mot de passe : il a trouvé la réponse aux trois questions secrètes. Refais son chemin pour comprendre ce que Léo a laissé échapper.',
    docs: () => doc('Profil public de Léo, élève de 4e B', `<ul class="posts">${POSTS.map(([d, t, alt, pos, svg]) => `<li>${svg}<p>${t}</p><small>${d}. Photo : ${alt}.</small><details><summary>Informations du fichier</summary><p>Appareil : téléphone<br>${pos}</p></details></li>`).join('')}</ul>`, 'large') +
      doc('Plan de Port-Tilleul', `<p>Ville imaginaire. Les coordonnées augmentent vers le nord (en haut) et vers l’est (à droite).</p>${plan()}`, 'large'),
    parties: [{id: 'animal', type: 'texte', texte: 'Quel est le nom de ton animal ?'},
      {id: 'naissance', type: 'date', texte: 'Quelle est ta date de naissance ?', exemple: 'jj/mm/aaaa'},
      {id: 'sport', type: 'choix', texte: 'Où t’entraînes-tu ?', options: LIEUX.map(([id, n]) => [id, n])}],
    indices: ['Chaque réponse se trouve dans une publication différente. Lis bien les mots « hier » et « mon ».', 'Une photo peut contenir des informations invisibles. Ouvre « Informations du fichier » sous chaque publication.', 'Pour la date, enlève un jour à la publication et retire l’âge de l’année. Pour le lieu, cherche d’abord sur le plan entre 12,41 E et 12,42 E, puis juste au-dessus de 40,03 N.'],
    retenir: 'Chaque publication semble sans danger, mais elles se complètent. On limite qui peut voir son profil, on coupe la localisation des photos, et on évite les questions secrètes dont la réponse est publique.'},

  {id: 'reponse', titre: 'Aider et réparer', notion: 'Cyberviolence et droit d’auteur',
    texte: 'À cause du faux message, des élèves s’en prennent à Léo. Il faut réagir, puis publier un démenti illustré sur le site du collège.',
    docs: () => doc('Forum de la 4e B', `<ul class="forum">${FORUM.map(([q, n, t]) => `<li><b>${n}</b><small>${q}</small><p>${t}</p></li>`).join('')}</ul>`) +
      doc('Commande de Mme Arnaud', '<p>« Il me faut une image pour l’affiche du démenti. On va la recadrer, écrire dessus et la publier sur le site du collège. On ne vend rien. Je veux que tout soit en règle. »</p>') +
      doc('Images trouvées', table(['Titre', 'Origine'], IMAGES)) +
      doc('Lire une licence Creative Commons', '<dl><dt>BY</dt><dd>Citer l’auteur et la licence, et signaler ses modifications.</dd><dt>NC</dt><dd>Pas d’utilisation commerciale.</dd><dt>ND</dt><dd>Pas de version modifiée.</dd></dl><p>Sans indication, une image appartient à son auteur : il faut son accord.</p>'),
    parties: [{id: 'gestes', type: 'plusieurs', texte: 'Tu es témoin des messages contre Léo. Quels sont les bons gestes ?', options: [['a', 'Répondre aux insultes par des insultes'], ['b', 'Faire des captures d’écran avec la date et les pseudos'], ['c', 'Partager les messages pour montrer que c’est grave'], ['d', 'Prévenir un adulte de confiance'], ['e', 'Écrire à Léo pour le soutenir'], ['f', 'Effacer la conversation avant d’en parler'], ['g', 'Signaler les messages, et contacter le 3018 si besoin'], ['h', 'Attendre que ça se calme']]},
      {id: 'image', type: 'choix', texte: 'Quelle image peut-on utiliser ?', options: IMAGES.map(([t], i) => ['abcde'[i], t])},
      {id: 'credit', type: 'choix', texte: 'Que faut-il écrire sous l’image ?', options: [['a', 'Source : internet'], ['b', '© Collège des Tilleuls'], ['c', '« Image libre de droits »'], ['d', 'D’après une image de son auteur (nom et titre cités), avec sa licence, image recadrée']]}],
    indices: ['Pour chaque geste, demande-toi : est-ce que cela aide Léo, garde une preuve ou prévient quelqu’un ? Ou est-ce que cela fait circuler les insultes ?', 'Quatre gestes sont bons. Garder les preuves passe avant tout effacement.', 'Mme Arnaud veut modifier l’image, sans rien vendre. Écarte les images sans accord, puis compare les lettres des deux licences Creative Commons.'],
    retenir: 'Face à la cyberviolence : garder des preuves, soutenir la victime, prévenir un adulte, signaler. Relayer, même pour dénoncer, aggrave les choses. Une image trouvée en ligne n’est pas libre : on vérifie la licence et on cite l’auteur.'},

  {id: 'final', titre: 'Le rapport', notion: 'Bilan de l’enquête',
    texte: 'Pour annuler le message de 9 h, l’assistance de l’ENT exige un rapport exact. Remets l’attaque dans l’ordre. Tu peux rouvrir les énigmes précédentes avec les boutons du haut.',
    docs: () => doc('Ce qui s’est passé', '<p>Place les événements du plus ancien au plus récent.</p><ol id="ordre"></ol>', 'large'),
    parties: [{id: 'ordre', type: 'ordre', texte: 'Range les sept événements dans l’ordre.', options: [['a', 'L’intrus répond aux questions secrètes de Léo'], ['b', 'Un faux message arrive chez les familles'], ['c', 'M. Bastien tape son mot de passe sur une fausse page'], ['d', 'Des élèves insultent Léo'], ['e', 'M. Bastien reçoit un message de la fausse assistance'], ['f', 'Le forum de la 4e B affiche un message signé Léo'], ['g', 'L’intrus entre dans le compte de M. Bastien']]},
      {id: 'parade', type: 'choix', texte: 'Le mot de passe de M. Bastien est déjà volé. Quelle protection aurait empêché l’intrus d’entrer dans son compte ?', options: [['a', 'Un mot de passe plus long'], ['b', 'La double authentification'], ['c', 'Un profil privé pour Léo'], ['d', 'Un écran plus récent']]}],
    indices: ['Les heures se trouvent dans la boîte de réception, le témoignage, le journal et le forum.', 'Trois événements ont lieu avant 21 h 30, un seul juste après, et trois le mardi matin.', 'Un mot de passe volé reste volé, même s’il est très long. Relis « Trois sortes de preuves » dans l’énigme 3.'],
    retenir: 'Une attaque est une suite d’étapes. Un seul bon réflexe, à n’importe quelle étape, peut l’arrêter.'}
];
ALERTE.programme = ['Appliquer les règles pour un usage raisonné des environnements numériques : propriété intellectuelle, identité numérique, géolocalisation.', 'Identifier des règles permettant de sécuriser un environnement numérique : hameçonnage, authentification, traces.', 'Appréhender la responsabilité de chacun dans les dérives : cyberviolence, atteinte aux données personnelles, usurpation d’identité.'];

// Empreintes des bonnes réponses. Elles permettent de vérifier une réponse, pas de la lire.
ALERTE.EMPREINTES = /*DEBUT*/{
 "courriel/pieges": "y4ysw3y0ap",
 "courriel/domaine": "pij84uaxl7",
 "code/courriel": "tjhsyzd5x6",
 "journal/lignes": "ybfjidxfy",
 "journal/auteur": "14fgg9l9slw",
 "code/journal": "erolu6wmke",
 "verrou/passes": "1tgyxikemx5",
 "verrou/double": "11a2rl7o196",
 "code/verrou": "8telrj0krr",
 "profil/animal": "x8j7a7fmw",
 "profil/naissance": "pmvs4pjjgq",
 "profil/sport": "1poqzefle2i",
 "code/profil": "2h8mo18zdh",
 "reponse/gestes": "14rlqjf8681",
 "reponse/image": "2bupvlth0ix",
 "reponse/credit": "19iiebzi3f4",
 "code/reponse": "12rg2h72kni",
 "final/ordre": "1pxdqv4nruf",
 "final/parade": "2cfzbe75wp7"
}/*FIN*/;
}
