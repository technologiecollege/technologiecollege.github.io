# Techno cycle 4

Site d'activités interactives de technologie pour le collège : exercices, simulations et escape games.

Adresse du site : https://technologiecollege.github.io

## Fonctionnement

- Le site est en HTML, CSS et JavaScript simples, sans étape de construction.
- GitHub Pages publie le contenu de la branche `main`. Toute modification de cette branche met le site à jour en quelques minutes.
- Le site n'a pas de compte élève et n'appelle aucun service extérieur. La progression reste dans l'onglet ouvert.
- L'escape game « CyberEnquête » est une page autonome, dans `cyberenquete/`. Ses réponses sont chiffrées (bloc `COFFRES`) : ne pas les écrire en clair dans le dépôt.
- L'escape game « CyberEscape » est une page autonome, dans `cyberattaque/`. Ses réponses sont chiffrées de la même façon. Ses icônes (Font Awesome Free 6.0.0) sont incluses dans `cyberattaque/icones/`, avec leur licence.
- L'escape game « Tempête sur l'archipel » est une page autonome, dans `tempete-archipel/`. Ses réponses et ses indices sont encodés (ligne `SOLUTIONS`) : ne pas les écrire en clair dans le dépôt. La partie disparaît à la fermeture de l'onglet, sauf si l'élève clique sur « Enregistrer ma progression » : elle reste alors sur le poste (`localStorage`).
- La simulation « Les instruments de mesure » est dans `instruments-mesure/` et reprend `style.css`. `mesures.js` contient les pièces (tirées au hasard) et la correction, `dessins.js` les instruments, `atelier.js` la manipulation et le bilan.
- La simulation « L'atelier des machines » est dans `machines/` et reprend `style.css`. `fiches.js` contient tous les textes (machines de la salle, sécurité, objets à fabriquer), `dessins.js` les machines, `fabriquer.js` les réglages et l'animation, `atelier.js` la navigation et le bilan. Un lien direct par machine : `machines/#imprimante-3d`, `machines/#fraiseuse`, `machines/#decoupeuse-laser`.
- L'activité « La chaîne d'énergie » est dans `chaine-energie/` et reprend `style.css`. `contenu.js` contient les textes et les huit exercices (le format est expliqué en commentaire), `dessins.js` les dessins, `chaine.js` le cours animé, la correction et le bilan. Un lien direct par exercice : `chaine-energie/#exercice-1` à `chaine-energie/#exercice-8`.
- L'activité « Modéliser en 3D » est dans `modelisation-3d/` et reprend `style.css`. `contenu.js` contient les textes et les six exercices (le format est expliqué en commentaire), `rendu.js` le moteur 3D (WebGL, sans bibliothèque), `modeleur.js` le cours, le modeleur simulé, la correction et le bilan. Un lien direct par exercice : `modelisation-3d/#exercice-1` à `modelisation-3d/#exercice-6`.
- Le « Simulateur de serre Arduino » est une page autonome, dans `serre-arduino/`. Les valeurs de départ du programme en blocs sont dans la ligne `const P=`, les blocs affichés dans la seconde fonction `blocks()`.
- Les activités de programmation par blocs partagent le dossier `blocs/` : `moteur.js` exécute les programmes, `blocs.js` affiche et construit les blocs (et le Python), `graphique.js` trace les données, `atelier.js` gère les missions, les essais et le bilan. Une modification de `blocs/` touche toutes ces activités.
- La simulation « Le portail automatisé » est dans `portail/` : `contenu.js` contient les textes, les programmes et les essais des trois niveaux, `monde.js` le portail simulé et ses blocs, `scene.js` le dessin, `portail.js` les commandes. Un lien direct par niveau et par mission : `portail/#5e`, `portail/#4e-3`, `portail/#3e-5`.
- La simulation « Le robot mBot » est dans `mbot/`, avec les mêmes fichiers. Les terrains sont dans `monde.js`. Liens directs : `mbot/#5e`, `mbot/#4e-3`, `mbot/#3e-5`.
- La simulation « Le feu tricolore » est dans `feu-tricolore/`, avec les mêmes fichiers. La rue, les voitures et les piétons sont dans `monde.js`. Liens directs : `feu-tricolore/#5e`, `feu-tricolore/#4e-3`, `feu-tricolore/#3e-5`.
- La simulation « Le code binaire » est dans `binaire/` et reprend `style.css`. `contenu.js` contient le clavier AZERTY, les noms des commandes ASCII, les images de départ et les dix défis (tirés au hasard), `binaire.js` l'octet à allumer, les pages sur les touches du clavier et sur les images, la correction et le bilan. Liens directs : `binaire/#octet`, `binaire/#clavier`, `binaire/#images`, `binaire/#defi-1` à `binaire/#defi-10`.
- La simulation « Octets et débits » est dans `octets/` et reprend `style.css`. `contenu.js` contient les unités, les tailles de fichiers, les débits et portées des liaisons (`LIENS`) et les dix défis (tirés au hasard), `octets.js` les conversions, la course, la portée, la correction et le bilan. Liens directs : `octets/#unites`, `octets/#vitesse`, `octets/#portee`, `octets/#defi-1` à `octets/#defi-10`.
- La simulation « Réparer une télécommande » est dans `telecommande/` et reprend `style.css`. `contenu.js` contient les pièces, les trois pannes, le catalogue et les calibres du multimètre, `dessins.js` l'établi et les pièces, `atelier.js` l'enquête, les mesures (`lire`), le diagnostic et le bilan.
- La simulation « Réparer un robot mBot » est dans `reparer-mbot/`. Elle reprend `style.css`, ainsi que `telecommande/telecommande.css` et `telecommande/dessins.js` : un changement dans ces deux fichiers touche les deux ateliers. `contenu.js` contient les pièces, les quatre pannes, le catalogue, les tableaux de test croisé et les menus de mBlock, `dessins-mbot.js` l'établi, les robots et le panneau de droite, `atelier.js` l'enquête, les essais (`reaction`), mBlock et le bilan.
- Dans « Le portail automatisé », « Le robot mBot » et « Le feu tricolore », les niveaux restent visibles, car l'élève choisit le sien.

## Ajouter une activité

1. Ajouter un bloc dans `js/catalogue.js`, avec son `theme` (un des noms de `js/themes.js`).
2. Relier son adresse, par exemple `#reseau-local`, dans `js/navigation.js`.

## Thèmes

`js/themes.js` contient la liste des thèmes, dans l'ordre d'affichage, avec leur couleur et leur icône. Un thème apparaît sur l'accueil dès qu'une activité du catalogue y est rangée. Chaque thème a son adresse, par exemple `#theme-reseaux`.

## Afficher ou masquer les niveaux de classe

Les niveaux (5e, 4e, 3e) sont masqués pour l'instant. Tout ce qui les affiche porte la classe `niveau`. Pour les faire revenir, supprimer la règle `.niveau` de `style.css`. Garder le champ `niveaux` dans `js/catalogue.js`.

La police Lexend est incluse dans `polices/`, avec sa licence.
