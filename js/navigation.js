// Une adresse par rubrique et par activité : #simuler, #reseau-local...
// Pour ajouter une activité : adresse, vue de index.html, titre de l'onglet et fonction appelée à l'ouverture.
{
  const VUES = {
    'reseau-local': {vue: 'vue-reseau', titre: 'Le réseau local', ouvrir: () => reseauVisible()},
    'alerte-college': {vue: 'vue-alerte', titre: 'Alerte au collège', ouvrir: () => alerteVisible()}
  };
  const $ = i => document.getElementById(i);
  const aller = premier => {
    const h = location.hash.slice(1), v = Object.hasOwn(VUES, h) ? VUES[h] : null;
    if (h === 'contenu') return;
    $('vue-accueil').hidden = !!v;
    for (const x of Object.values(VUES)) $(x.vue).hidden = x !== v;
    document.title = v ? v.titre : 'Techno cycle 4';
    if (v) v.ouvrir();
    if (h in RUBRIQUES) { $('filtres').reset(); $('f-rubrique').value = h; setTimeout(() => { afficherCatalogue(); $('t-cat').scrollIntoView(); }); }
    else if (!premier) { scrollTo(0, 0); $('contenu').focus({preventScroll: true}); }
  };
  $('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
  addEventListener('hashchange', () => aller(false));
  aller(true);
}
