// Une adresse par rubrique et par activité : #simuler, #reseau-local...
{
  const $ = i => document.getElementById(i);
  const aller = premier => {
    const h = location.hash.slice(1), sim = h === 'reseau-local';
    if (h === 'contenu') return;
    $('vue-accueil').hidden = sim; $('vue-reseau').hidden = !sim;
    document.title = sim ? 'Le réseau local' : 'Techno cycle 4';
    if (sim) reseauVisible();
    if (h in RUBRIQUES) { $('filtres').reset(); $('f-rubrique').value = h; setTimeout(() => { afficherCatalogue(); $('t-cat').scrollIntoView(); }); }
    else if (!premier) { scrollTo(0, 0); $('contenu').focus({preventScroll: true}); }
  };
  $('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
  addEventListener('hashchange', () => aller(false));
  aller(true);
}
