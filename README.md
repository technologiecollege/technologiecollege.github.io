# Techno cycle 4

Site d'activités interactives de technologie pour le collège (5e, 4e, 3e) : exercices, simulations et escape games.

Adresse du site : https://technologiecollege.github.io

## Fonctionnement

- Le site est en HTML, CSS et JavaScript simples, sans étape de construction.
- GitHub Pages publie le contenu de la branche `main`. Toute modification de cette branche met le site à jour en quelques minutes.
- Le site n'a pas de compte élève et n'appelle aucun service extérieur. La progression reste dans l'onglet ouvert.

## Ajouter une activité

1. Ajouter un bloc dans `js/catalogue.js`.
2. Relier son adresse, par exemple `#reseau-local`, dans `js/navigation.js`.

Le dépôt est public : n'y mettre ni corrigé, ni donnée d'élève. Dans l'escape game « Alerte au collège », les réponses sont vérifiées par des empreintes (`EMPREINTES` dans `js/alerte-donnees.js`). Si une bonne réponse change, il faut recalculer son empreinte.

La police Lexend est incluse dans `polices/`, avec sa licence.
