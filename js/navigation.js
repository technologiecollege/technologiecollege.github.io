// Une adresse par thème, par type et par activité : #theme-reseaux, #simuler, #reseau-local...
{
  const $ = i => document.getElementById(i);
  const aller = premier => {
    const h = location.hash.slice(1), sim = h === 'reseau-local';
    if (h === 'contenu') return;
    const ailleurs = premier || $('vue-accueil').hidden;
    $('vue-accueil').hidden = sim; $('vue-reseau').hidden = !sim;
    document.title = sim ? 'Le réseau local' : 'Techno cycle 4';
    if (sim) reseauVisible();
    if (h in RUBRIQUES) { $('filtres').reset(); $('f-rubrique').value = h; choisirTheme(''); setTimeout(() => $('t-cat').scrollIntoView()); }
    else if (h === 'themes' || h.startsWith('theme-')) { choisirTheme(h.slice(6)); if (ailleurs) setTimeout(() => $('t-cat').scrollIntoView()); }
    else if (!premier) { choisirTheme(''); scrollTo(0, 0); $('contenu').focus({preventScroll: true}); }
  };
  $('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
  addEventListener('hashchange', () => aller(false));
  afficherCatalogue();
  aller(true);
}
