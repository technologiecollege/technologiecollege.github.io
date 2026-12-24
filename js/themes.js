// Les thèmes, dans l'ordre d'affichage. Un thème n'apparaît sur le site que s'il contient au moins une activité.
// couleur : la couleur du thème sur tout le site. icone : traits dessinés dans un carré de 24 x 24.
const THEMES = {
  reseaux: {nom:'Réseaux', couleur:'#0b84c6', texte:'Relier des appareils, leur donner une adresse et choisir le chemin des messages.', icone:'<path d="M12 8v4M5 16v-4h14v4"/><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/>'},
  cybersecurite: {nom:'IA et cybersécurité', couleur:'#c026d3', texte:'Déjouer les pièges, protéger ses données et garder un œil critique.', icone:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'},
  fabrication: {nom:'Modélisation 3D et fabrication', couleur:'#d8372a', texte:'Mesurer, dessiner et contrôler une pièce avant de la fabriquer.', icone:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>'},
  informatique: {nom:'Informatique', couleur:'#2f6bf0', texte:'Ranger, coder et exploiter des données.', icone:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'},
  programmation: {nom:'Programmation', couleur:'#6c4ae0', texte:'Écrire et corriger le programme qui pilote un système.', icone:'<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>'},
  robotique: {nom:'Robotique', couleur:'#8f45e0', texte:'Faire percevoir, décider et agir une machine.', icone:'<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V3M9 13v1M15 13v1M9 17h6M1 12v4M23 12v4"/>'},
  energie: {nom:'Énergie', couleur:'#f0640f', texte:'Suivre l’énergie, de la source jusqu’à l’action.', icone:'<path d="M13 2L4 14h7l-1 8 10-13h-7z"/>'},
  mouvement: {nom:'Transmission du mouvement', couleur:'#0f93a8', texte:'Transmettre un mouvement ou le transformer.', icone:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 6V2M12 22v-4M6 12H2M22 12h-4M7.8 7.8L4.9 4.9M19.1 19.1l-2.9-2.9M7.8 16.2l-2.9 2.9M19.1 4.9l-2.9 2.9"/>'},
  materiaux: {nom:'Matériaux', couleur:'#b06a2c', texte:'Comparer les matériaux et choisir celui qui convient.', icone:'<path d="M12 3l10 5-10 5L2 8z"/><path d="M2 12l10 5 10-5M2 16l10 5 10-5"/>'},
  resistance: {nom:'Résistance des matériaux', couleur:'#e03a74', texte:'Charger une pièce et prévoir si elle tient.', icone:'<path d="M2 14q10 6 20 0M5 15v6M19 15v6M12 2v11M8 9l4 4 4-4"/>'},
  systemes: {nom:'Étude des OST', couleur:'#3f78ad', texte:'Comprendre comment un objet ou un système technique est organisé.', icone:'<rect x="2" y="3" width="8" height="6" rx="1"/><rect x="14" y="15" width="8" height="6" rx="1"/><path d="M10 6h8v9M6 9v9h8"/>'},
  reparation: {nom:'Réparation d’objets', couleur:'#1f9d61', texte:'Trouver la panne et remettre l’objet en service.', icone:'<path d="M15 3a6 6 0 0 0-6 8l-7 7 4 4 7-7a6 6 0 0 0 8-8l-4 4-4-1-1-4z"/>'},
  logique: {nom:'Logique combinatoire', couleur:'#e2a200', texte:'Combiner des conditions avec ET, OU et NON.', icone:'<path d="M7 5h5a7 7 0 0 1 0 14H7zM2 9h5M2 15h5M19 12h4"/>'},
  methodes: {nom:'Méthodes', couleur:'#6a9a10', texte:'Lire un tableau, un graphique ou un schéma, et calculer.', icone:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8v3H8zM8 13h1M12 13h1M16 13h.5M8 17h1M12 17h1M16 17h.5"/>'}
};
