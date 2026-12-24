// Une adresse par thème, par type et par activité : #theme-reseaux, #simuler, #reseau-local...
{
  const $ = i => document.getElementById(i);
  const aller = premier => {
    const h = location.hash.slice(1), sim = h === 'reseau-local';
    if (h === 'contenu') return;
    $('vue-accueil').hidden = sim; $('vue-reseau').hidden = !sim;
    document.title = sim ? 'Le réseau local' : 'Techno cycle 4';
    if (sim) reseauVisible();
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
