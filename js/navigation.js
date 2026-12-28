// Une adresse par thème, par type et par activité : #theme-reseaux, #simuler, #reseau-local...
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
    if (h in RUBRIQUES) { $('filtres').reset(); $('f-rubrique').value = h; choisirTheme(''); setTimeout(() => $('t-cat').scrollIntoView()); }
    else if (h === 'themes' || h.startsWith('theme-')) { choisirTheme(h.slice(6)); setTimeout(() => $(h !== 'themes' && getComputedStyle($('barre')).position !== 'sticky' ? 'resultats' : 't-cat').scrollIntoView()); }
    else if (!premier) { choisirTheme(''); scrollTo(0, 0); $('contenu').focus({preventScroll: true}); }
  };
  $('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
  // Un second clic sur le thème déjà choisi ramène aussi à ses activités.
  $('themes').addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash === location.hash) { e.preventDefault(); aller(false); } });
  addEventListener('hashchange', () => aller(false));
  afficherCatalogue();
  aller(true);
}
