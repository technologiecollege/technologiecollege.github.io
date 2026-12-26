// Ce qui est propre au feu tricolore dans la page : commandes, graphique et suivi. Le reste est dans ../blocs/atelier.js.
const oui = k => x => x[k] ? 'oui' : '';
const SIGNAUX = {
  bouton: {nom: 'Bouton appuyé', etat: oui('bouton')}, voiture: {nom: 'Voiture détectée', etat: oui('voiture')}, radar: {nom: 'Voiture au radar', etat: oui('radar')},
  pieton: {nom: 'Piéton traverse', etat: oui('pieton')}, passe: {nom: 'Voiture au passage', etat: oui('passe')}, nuit: {nom: 'Nuit', etat: oui('nuit')},
  rouge: {nom: 'LED rouge', etat: x => x.rouge ? 'rouge' : ''}, orange: {nom: 'LED orange', etat: x => x.orange ? 'orange' : ''}, vert: {nom: 'LED verte', etat: x => x.vert ? 'vert' : ''}, temoin: {nom: 'Témoin d’appel', etat: x => x.temoin ? 'marche' : ''}
};
const ACTIVITE = (() => {
  const $ = i => document.getElementById(i);
  const ACCUEIL = {trafic: {p: 4, d: 0}, promeneurs: 12};
  let nuit = false, derniere = null;
  const capteurs = X => X ? X.capteurs || [] : [];
  const utile = X => c => capteurs(X).includes(c);
  return {
    cle: 'techno-feu', version: 1, accroche: 'Un feu à programmer, trois niveaux', noms: false,
    demo: {main: [toujours(...jour())]},
    depart(X) {
      if (X !== derniere) { derniere = X; nuit = false; }
      Scene.equiper(X ? !X.libre ? capteurs(X).filter(c => c === 'radar' || JSON.stringify([X.prog, X.solution]).includes(`"s":"${c}"`)) : capteurs(X) : []);
      return {...(X ? X.depart : ACCUEIL), ...(nuit && {lum: 5})};
    },
    lignes(X) {
      const c = X?.commandes || [];
      return [...(c.includes('bouton') ? ['bouton'] : []), ...(c.includes('voiture') && !c.includes('rapide') ? ['voiture'] : []), ...(c.includes('rapide') ? ['radar'] : []), ...(c.includes('nuit') ? ['nuit'] : []), 'vert', 'orange', 'rouge', ...(X?.palette?.includes('temoin') ? ['temoin'] : []), ...(c.includes('bouton') || c.includes('lent') ? ['pieton'] : [])];
    },
    commandes(X, m) {
      const B = {bouton: '<button class="tele" data-c="bouton">Un piéton appuie sur le bouton</button>', lent: '<button data-c="lent">Un piéton lent traverse</button>',
        voiture: `<button data-c="voiture">Une voiture arrive${X?.commandes.includes('rapide') ? ' à 29 km/h' : ''}</button>`, rapide: '<button data-c="rapide">Une voiture arrive à 43 km/h</button>',
        nuit: `<button data-c="nuit">${(m ? m.lum < 20 : nuit) ? 'Passer au jour' : 'Passer à la nuit'}</button>`, compteur: '<span class="valeur">Variable compteur : <b id="v-compteur"></b></span>'};
      const u = utile(X), d = [['voiture', 'Voiture détectée'], ['passage', 'Piéton sur le passage'], ['lumiere', 'Luminosité'], ['vitesse', 'Vitesse mesurée']].filter(([k]) => u(k) && (X.libre || JSON.stringify([X.prog, X.solution]).includes(`"s":"${k}"`)));
      return (X ? X.commandes : []).map(k => B[k]).join('') + (d.length ? `<dl class="direct">${d.map(([k, t]) => `<div><dt>${t}</dt><dd id="v-${k}"></dd></div>`).join('')}</dl>` : '');
    },
    direct(m) {
      const mettre = (i, t) => { const e = $(i); if (e) e.textContent = t; };
      mettre('v-voiture', m.capteur('voiture') ? 'oui' : 'non'); mettre('v-passage', m.traverse ? 'oui' : 'non'); mettre('v-lumiere', m.lum + ' %'); mettre('v-vitesse', m.vitesse ? m.vitesse + ' km/h' : 'aucune'); mettre('v-compteur', m.compteur);
    },
    geste(d, {agir, dire, commandes, monde, redessiner}) {
      if (d.c === 'bouton') agir(m => { if (m.passage) m.arriver(); m.appuyer(); dire('Un piéton appuie sur le bouton.'); });
      else if (d.c === 'lent') agir(m => { m.arriver(12); dire('Une personne qui marche lentement veut traverser.'); });
      else if (d.c === 'voiture' || d.c === 'rapide') agir(m => { const v = m.venir(d.c === 'rapide' ? RAPIDE : NORMALE); dire(v ? 'Une voiture arrive.' : 'La rue est pleine : attends un peu.', !v); });
      else if (d.c === 'nuit') { const m = monde(); nuit = m.lum >= 20; m.lum = nuit ? 5 : 80; dire(nuit ? 'La nuit tombe.' : 'Le jour se lève.'); redessiner(); commandes(); }
    },
    suivre({m, essai}, o) {
      if (m.t % .3 < PAS) this.direct(m);
      if (m.pietons.some(p => !p.attend && p.p < 1) && m.vert) m.coupe = true;
      if (m.traversees) o.fait();
      if (o.mission?.releve && !essai && (m.panne ? !m.note : m.traversees > (m.note || 0))) {
        m.note = m.traversees || 1; let duree; parcourir(o.programme, b => { if (b.m) duree = b.s; });
        o.noter([duree + ' s', m.panne ? 'Danger : une voiture a démarré' : m.coupe ? 'Le vert est revenu trop tôt' : 'Traversée terminée avant le vert']); m.coupe = false;
      }
    },
    schema: () => `<svg class="schema" viewBox="0 0 640 420" role="img" aria-label="Le module à trois LED : rouge, orange et verte. La broche G commande la LED verte, Y la LED orange, R la LED rouge, et GND est la masse.">
      <g transform="translate(192 0)">${Scene.module(false)}</g>
      ${[['LED rouge', 520, 74, 350, 74], ['LED orange', 520, 156, 350, 156], ['LED verte', 520, 238, 350, 238]].map(([t, x, y, a, b]) => `<path d="M${x} ${y}L${a} ${b}" stroke="#e3120b" stroke-width="4"/><circle cx="${a}" cy="${b}" r="5" fill="#e3120b"/><rect x="${x - 85}" y="${y - 21}" width="180" height="42" rx="9" fill="#dcf0fd" stroke="#0b63b8" stroke-width="3"/><text x="${x + 5}" y="${y + 7}" class="fort">${t}</text>`).join('')}
      <path d="M190 300L284 372" stroke="#e3120b" stroke-width="4"/><circle cx="284" cy="374" r="5" fill="#e3120b"/><rect x="12" y="196" width="232" height="126" rx="9" fill="#dcf0fd" stroke="#0b63b8" stroke-width="3"/><text x="128" y="224" class="fort">Broches G, Y, R</text>${['reçoivent les ordres', 'G : vert, Y : orange,', 'R : rouge'].map((t, i) => `<text x="128" y="${250 + i * 24}">${t}</text>`).join('')}
      <path d="M470 352L354 380" stroke="#e3120b" stroke-width="4"/><circle cx="354" cy="380" r="5" fill="#e3120b"/><rect x="428" y="310" width="200" height="74" rx="9" fill="#dcf0fd" stroke="#0b63b8" stroke-width="3"/><text x="528" y="340" class="fort">Broche GND</text><text x="528" y="366">la masse (0 volt)</text></svg>`
  };
})();
